// Courses & repas : liste de courses, ce qu'il y a à la maison, repas de la semaine (dîner = midi, souper = soir),
// ce qu'il manque pour les repas prévus et idées de repas. Données partagées avec la famille (Supabase, projet « courses-repas »).
'use strict';
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const cfg = window.CR_CONFIG;
const APP_URL = location.origin + location.pathname;
const sb = window.supabase.createClient(cfg.url, cfg.key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });

const SLOTS = [{ id: 'diner', label: 'Dîner', when: 'midi' }, { id: 'souper', label: 'Souper', when: 'soir' }];
const slotLabel = id => (SLOTS.find(s => s.id === id) || { label: 'Les deux' }).label;
const S = {
  user: null, fams: [], fid: null, tab: 'repas', weekOff: 0,
  items: [], meals: [], recipes: [], trips: [],
  ideeSlot: 'souper', ideeQ: '', ideeF: '', channel: null
};
const HORIZON = () => +(localStorage.getItem('cr:horizon') || 7);

/* ---------- noms d'ingrédients : « Œufs » et « oeuf » sont le même article ---------- */
const norm = s => String(s || '').toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae').normalize('NFD').replace(/[̀-ͯ]/g, '')
  .replace(/[^a-z0-9' -]/g, ' ').replace(/\s+/g, ' ').trim().split(' ').map(w => w.length > 3 && /[sx]$/.test(w) && !/ss$/.test(w) ? w.slice(0, -1) : w).join(' ');
const cap = s => { s = String(s || '').trim().replace(/\s+/g, ' '); return s.charAt(0).toUpperCase() + s.slice(1) };
const BASE = new Set(window.BASE.map(norm));
const RAYON = {}; for (const [r, names] of Object.entries(window.RAYON_DE)) for (const n of names) if (!RAYON[norm(n)]) RAYON[norm(n)] = r;
const rayonOf = name => RAYON[norm(name)] || 'autre';
const rayonLabel = id => (window.RAYONS.find(r => r.id === id) || { label: 'Autre' }).label;
const itemOf = name => S.items.find(i => i.key === norm(name));
const hasHome = name => BASE.has(norm(name)) || !!(itemOf(name) || {}).home;

/* ---------- dates ---------- */
const ymd = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const dayAt = o => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + o); return d };
const today = () => ymd(dayAt(0));
const parseDay = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12) };
const diffDays = s => Math.round((parseDay(s) - dayAt(0)) / 864e5);
const dayName = s => { const o = diffDays(s); if (o === 0) return "Aujourd'hui"; if (o === 1) return 'Demain'; if (o === -1) return 'Hier'; return cap(parseDay(s).toLocaleDateString('fr-BE', { weekday: 'long' })) };
const dayShort = s => parseDay(s).toLocaleDateString('fr-BE', { day: 'numeric', month: 'short' });
const dayTiny = s => { const o = diffDays(s); if (o === 0) return "aujourd'hui"; if (o === 1) return 'demain'; return parseDay(s).toLocaleDateString('fr-BE', { weekday: 'short' }) };

/* ---------- messages ---------- */
let toastT;
function toast(text, action, fn) {
  const t = $('#toast'); t.innerHTML = '<span>' + esc(text) + '</span>' + (action ? '<button type="button">' + esc(action) + '</button>' : '');
  t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => t.hidden = true, action ? 5000 : 2600);
  if (action) t.querySelector('button').onclick = () => { t.hidden = true; fn() };
}
function frErr(e) {
  const m = (e && (e.message || e.error_description)) || String(e);
  if (/Invalid login credentials/i.test(m)) return 'E-mail ou mot de passe incorrect.';
  if (/Email not confirmed/i.test(m)) return 'Adresse e-mail pas encore confirmée : cliquez sur le lien reçu par e-mail.';
  if (/already registered/i.test(m)) return 'Un compte existe déjà avec cette adresse : connectez-vous.';
  if (/Password should be/i.test(m)) return 'Le mot de passe doit faire au moins 6 caractères.';
  if (/rate limit/i.test(m)) return 'Trop de tentatives, réessayez dans quelques minutes.';
  if (/Failed to fetch|NetworkError|Load failed/i.test(m)) return 'Pas de connexion internet.';
  return m;
}
// Chaque écriture : l'écran est mis à jour tout de suite, la base ensuite ; en cas d'échec on recharge.
async function save(p) {
  try { const { error } = await p; if (error) throw error }
  catch (e) { toast(frErr(e)); load() }
}

/* ---------- écrans ---------- */
function show(id) { for (const s of document.querySelectorAll('.screen')) s.hidden = s.id !== id }
const msg = (el, text, kind = 'err') => { const m = $(el); m.textContent = text || ''; m.className = 'msg ' + kind };
let signup = false;
function setMode(on) {
  signup = on;
  $('#authTitle').textContent = on ? 'Créer un compte' : 'Connexion';
  $('#authBtn').textContent = on ? 'Créer mon compte' : 'Se connecter';
  $('#toggleMode').textContent = on ? 'Déjà un compte ? Se connecter' : 'Pas encore de compte ? Créer un compte';
  $('#pw').autocomplete = on ? 'new-password' : 'current-password';
  $('#consentWrap').hidden = !on; $('#consent').required = on; $('#forgot').hidden = on;
  msg('#authMsg', '');
}
$('#toggleMode').onclick = () => setMode(!signup);
$('#authForm').onsubmit = async e => {
  e.preventDefault(); $('#authBtn').disabled = true; msg('#authMsg', '');
  const email = $('#email').value.trim(), password = $('#pw').value;
  try {
    if (signup) {
      const { data, error } = await sb.auth.signUp({ email, password, options: { emailRedirectTo: APP_URL } });
      if (error) throw error;
      if (!data.session) { setMode(false); msg('#authMsg', 'Compte créé. Ouvrez l\'e-mail de confirmation et cliquez sur le lien, puis connectez-vous ici.', 'info') }
      else await route();
    } else {
      const { error } = await sb.auth.signInWithPassword({ email, password }); if (error) throw error; await route();
    }
  } catch (err) { msg('#authMsg', frErr(err)) }
  $('#authBtn').disabled = false;
};
$('#forgot').onclick = async () => {
  const email = $('#email').value.trim();
  if (!email) return msg('#authMsg', 'Entrez d\'abord votre adresse e-mail ci-dessus.');
  const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: APP_URL });
  msg('#authMsg', error ? frErr(error) : 'E-mail envoyé : ouvrez le lien pour choisir un nouveau mot de passe.', error ? 'err' : 'info');
};
$('#resetForm').onsubmit = async e => {
  e.preventDefault();
  const { error } = await sb.auth.updateUser({ password: $('#newPw').value });
  if (error) return msg('#resetMsg', frErr(error));
  msg('#resetMsg', 'Mot de passe changé.', 'info'); setTimeout(route, 1200);
};
document.addEventListener('click', async e => { if (e.target.closest('[data-logout]')) { await sb.auth.signOut(); location.reload() } });

/* ---------- famille : créer ou rejoindre avec le code ---------- */
$('#createForm').onsubmit = async e => {
  e.preventDefault(); msg('#famMsg', '');
  const { error } = await sb.rpc('creer_famille', { p_name: $('#famName').value.trim() || null });
  if (error) return msg('#famMsg', frErr(error));
  await route(); toast('Famille créée : partagez le code dans les réglages ⚙');
};
$('#joinForm').onsubmit = async e => {
  e.preventDefault(); msg('#famMsg', '');
  const { error } = await sb.rpc('rejoindre_famille', { p_code: $('#famCode').value.trim() });
  if (error) return msg('#famMsg', frErr(error));
  await route(); toast('Bienvenue dans la famille !');
};

async function route() {
  const { data } = await sb.auth.getSession();
  S.user = data.session && data.session.user;
  if (!S.user) return show('auth');
  let offline = false;
  try {
    const { data: fams, error } = await sb.from('familles').select('id,name,code').order('id');
    if (error) throw error;
    S.fams = fams || [];
  } catch (e) {
    offline = true;
    if (!readCache()) { show('auth'); msg('#authMsg', frErr(e)); return }
  }
  if (!offline && !S.fams.length) return show('nofam');
  const want = +localStorage.getItem('cr:fid');
  S.fid = (S.fams.find(f => f.id === want) || S.fams[0] || { id: want }).id;
  show('app'); readCache(); render(); await load(); listen();
}
sb.auth.onAuthStateChange(ev => { if (ev === 'SIGNED_OUT') show('auth'); if (ev === 'PASSWORD_RECOVERY') show('reset') });

/* ---------- données ---------- */
function readCache() {
  try {
    const c = JSON.parse(localStorage.getItem('cr:data:' + (S.fid || localStorage.getItem('cr:fid'))) || 'null');
    if (c) { Object.assign(S, { items: c.items, meals: c.meals, recipes: c.recipes, trips: c.trips }); return true }
  } catch { }
  return false;
}
function writeCache() {
  try { localStorage.setItem('cr:fid', S.fid); localStorage.setItem('cr:data:' + S.fid, JSON.stringify({ items: S.items, meals: S.meals, recipes: S.recipes, trips: S.trips })) } catch { }
}
async function load() {
  const f = S.fid, since = ymd(dayAt(-35));
  try {
    const [a, b, c, d] = await Promise.all([
      sb.from('cuisine_items').select('*').eq('family_id', f),
      sb.from('cuisine_meals').select('*').eq('family_id', f).gte('day', since),
      sb.from('cuisine_recipes').select('*').eq('family_id', f).order('title'),
      sb.from('cuisine_trips').select('*').eq('family_id', f).order('done_at', { ascending: false }).limit(60)
    ]);
    for (const r of [a, b, c, d]) if (r.error) throw r.error;
    S.items = a.data || []; S.meals = b.data || []; S.recipes = c.data || []; S.trips = d.data || [];
    $('#offline').hidden = true; writeCache();
  } catch (e) { if (/fetch|network|load failed/i.test(String(e && e.message))) $('#offline').hidden = false; else toast(frErr(e)) }
  render();
}
let reloadT;
const reloadSoon = () => { clearTimeout(reloadT); reloadT = setTimeout(() => { if (!$('#dlg').open) load(); else reloadSoon() }, 400) };
function listen() {
  if (S.channel) sb.removeChannel && sb.removeChannel(S.channel);
  let ch = sb.channel('cuisine-' + S.fid);
  for (const t of ['cuisine_items', 'cuisine_meals', 'cuisine_recipes', 'cuisine_trips'])
    ch = ch.on('postgres_changes', { event: '*', schema: 'public', table: t, filter: 'family_id=eq.' + S.fid }, reloadSoon);
  S.channel = ch.subscribe();
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && S.fid && !$('#app').hidden) load() });
addEventListener('online', () => S.fid && load());
addEventListener('offline', () => $('#offline').hidden = false);

/* Articles : un seul par nom dans la famille (clé = nom simplifié). */
function setItem(name, patch) {
  name = cap(name); if (!name) return;
  const key = norm(name); let it = S.items.find(i => i.key === key);
  if (it) {
    Object.assign(it, patch, { updated_at: new Date().toISOString() });
    save(sb.from('cuisine_items').update({ ...patch, updated_at: it.updated_at, updated_by: S.user.id }).eq('id', it.id));
  } else {
    it = { id: 'tmp' + Math.random().toString(36).slice(2), family_id: S.fid, key, name, rayon: rayonOf(name), qty: null, home: false, list: false, cart: false, ...patch };
    S.items.push(it);
    const row = { family_id: S.fid, key, name, rayon: it.rayon, qty: it.qty, home: it.home, list: it.list, cart: it.cart };
    sb.from('cuisine_items').insert(row).select().single().then(({ data, error }) => {
      if (error) { if (/duplicate|unique/i.test(error.message)) return load(); toast(frErr(error)); return load() }
      if (data) Object.assign(it, data);
      writeCache();
    }, e => { toast(frErr(e)); load() });
  }
  writeCache(); render();
  return it;
}
function delItem(it) {
  S.items = S.items.filter(x => x !== it); render(); writeCache();
  save(sb.from('cuisine_items').delete().eq('id', it.id));
}

/* Repas prévus */
const mealAt = (day, slot) => S.meals.find(m => m.day === day && m.slot === slot);
function setMeal(day, slot, m) {
  const ex = mealAt(day, slot);
  const row = { family_id: S.fid, day, slot, title: m.title, recipe: m.recipe || null, ingredients: m.ingredients || [], done: !!m.done, updated_at: new Date().toISOString(), updated_by: S.user.id };
  if (ex) Object.assign(ex, row); else S.meals.push(row);
  render(); writeCache();
  return save(sb.from('cuisine_meals').upsert(row, { onConflict: 'family_id,day,slot' }));
}
function delMeal(day, slot) {
  S.meals = S.meals.filter(m => !(m.day === day && m.slot === slot)); render(); writeCache();
  save(sb.from('cuisine_meals').delete().eq('family_id', S.fid).eq('day', day).eq('slot', slot));
}

/* Ce qu'il manque pour les repas prévus des prochains jours (pas encore mangés). */
function missing() {
  const from = today(), to = ymd(dayAt(HORIZON() - 1)), out = new Map();
  const meals = S.meals.filter(m => m.day >= from && m.day <= to && !m.done).sort((a, b) => (a.day + a.slot).localeCompare(b.day + b.slot));
  for (const m of meals) for (const ing of m.ingredients || []) {
    if (hasHome(ing)) continue;
    const k = norm(ing); if (!k) continue;
    if (!out.has(k)) out.set(k, { name: cap(ing), key: k, meals: [], onList: !!(itemOf(ing) || {}).list });
    const e = out.get(k); if (!e.meals.some(x => x.title === m.title && x.day === m.day)) e.meals.push(m);
  }
  return [...out.values()];
}
const needFor = key => { const e = missing().find(x => x.key === key); return e ? e.meals : [] };

/* Idées : catalogue + recettes de la famille, avec ce qu'on a déjà à la maison. */
function allIdeas() {
  const mine = S.recipes.map(r => ({ id: 'r:' + r.id, rid: r.id, title: r.title, slot: r.slot, ing: r.ingredients || [], note: r.note, tags: [], mine: true }));
  return [...mine, ...window.IDEES.map(i => ({ ...i, id: 'i:' + i.id }))];
}
const ideaById = id => allIdeas().find(i => i.id === id);
function scoreOf(idea) { const ing = idea.ing.filter(n => !BASE.has(norm(n))); const have = ing.filter(hasHome).length; return { have, total: ing.length, miss: ing.filter(n => !hasHome(n)), ratio: ing.length ? have / ing.length : 1 } }
// Combien de jours depuis la dernière fois (pour ne pas proposer toujours la même chose).
function lastEaten(title) { const ds = S.meals.filter(m => m.title === title && m.day <= today()).map(m => m.day).sort(); return ds.length ? -diffDays(ds[ds.length - 1]) : 999 }
function rankIdeas(slot) {
  return allIdeas().filter(i => !slot || i.slot === slot || i.slot === 'tous')
    .map(i => ({ i, s: scoreOf(i) }))
    .sort((a, b) => (a.s.miss.length - b.s.miss.length) || (b.s.ratio - a.s.ratio) || (Math.min(lastEaten(b.i.title), 30) - Math.min(lastEaten(a.i.title), 30)) || (!!b.i.mine - !!a.i.mine));
}

/* ---------- rendu ---------- */
function render() {
  if ($('#app').hidden) return;
  const fam = S.fams.find(f => f.id === S.fid);
  $('#famLabel').textContent = fam && fam.name ? fam.name : '';
  const n = S.items.filter(i => i.list).length; $('#badge').hidden = !n; $('#badge').textContent = n;
  for (const b of document.querySelectorAll('.tabbar button')) { if (b.dataset.tab === S.tab) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current') }
  for (const v of ['repas', 'courses', 'placard', 'idees']) $('#v' + cap(v)).hidden = v !== S.tab;
  $('#title').textContent = { repas: 'Repas', courses: 'Courses', placard: 'À la maison', idees: 'Recettes' }[S.tab];
  ({ repas: renderRepas, courses: renderCourses, placard: renderPlacard, idees: renderIdees })[S.tab]();
}
document.querySelector('.tabbar').onclick = e => { const b = e.target.closest('[data-tab]'); if (!b) return; S.tab = b.dataset.tab; render(); scrollTo(0, 0) };

function missingCard(compact) {
  const ms = missing(), todo = ms.filter(m => !m.onList), planned = S.meals.some(m => m.day >= today() && m.day <= ymd(dayAt(HORIZON() - 1)) && !m.done);
  if (!planned) return compact ? '' : '<div class="alert ok"><h3>Rien de prévu pour les prochains jours</h3><p class="note">Choisissez vos dîners et soupers ci-dessous, ou laissez l\'app proposer des repas avec ce que vous avez.</p><button class="btn small" data-fill>Proposer des repas</button></div>';
  if (!ms.length) return '<div class="alert ok"><h3><svg><use href="#i-check"/></svg>Tout est là pour les ' + HORIZON() + ' prochains jours</h3></div>';
  const onList = ms.length - todo.length;
  return '<div class="alert"><h3>Il manque ' + ms.length + ' ingrédient' + (ms.length > 1 ? 's' : '') + ' pour les repas prévus</h3>'
    + '<div class="chips">' + ms.map(m => '<span class="chip ' + (m.onList ? 'list' : 'miss') + '" title="' + esc(m.meals.map(x => x.title).join(', ')) + '">' + esc(m.name) + (m.onList ? ' ✓' : '') + '</span>').join('') + '</div>'
    + (onList ? '<p class="note">✓ = déjà sur la liste de courses</p>' : '')
    + (todo.length ? '<button class="btn small" data-addmissing>Ajouter à la liste (' + todo.length + ')</button>' : '') + '</div>';
}
function addMissing() {
  const todo = missing().filter(m => !m.onList);
  for (const m of todo) setItem(m.name, { list: true, cart: false });
  toast(todo.length + ' article' + (todo.length > 1 ? 's' : '') + ' ajouté' + (todo.length > 1 ? 's' : '') + ' à la liste');
}
document.addEventListener('click', e => {
  if (e.target.closest('[data-addmissing]')) addMissing();
  if (e.target.closest('[data-fill]')) fillWeek();
});

/* ----- Repas ----- */
function renderRepas() {
  const start = S.weekOff * 7, days = Array.from({ length: 7 }, (_, i) => ymd(dayAt(start + i)));
  const label = S.weekOff === 0 ? 'Les 7 prochains jours' : S.weekOff === 1 ? 'La semaine suivante' : S.weekOff === -1 ? 'Les 7 jours d\'avant' : dayShort(days[0]) + ' – ' + dayShort(days[6]);
  const empties = days.filter(d => diffDays(d) >= 0).reduce((n, d) => n + SLOTS.filter(s => !mealAt(d, s.id)).length, 0);
  let h = (S.weekOff === 0 ? missingCard() : '')
    + '<div class="weeknav"><button class="icon" data-wk="-1" aria-label="Jours précédents"><svg><use href="#i-left"/></svg></button><b>' + label + '</b><button class="icon" data-wk="1" aria-label="Jours suivants"><svg><use href="#i-right"/></svg></button></div>';
  for (const d of days) {
    const o = diffDays(d);
    h += '<section class="day' + (o === 0 ? ' today' : '') + '"><h3>' + dayName(d) + ' <small>' + dayShort(d) + '</small></h3>';
    for (const s of SLOTS) {
      const m = mealAt(d, s.id);
      h += '<div class="slot' + (m && m.done ? ' done' : '') + '"><span class="lbl">' + s.label + '<small>' + s.when + '</small></span>';
      if (m) {
        const miss = (m.ingredients || []).filter(n => !hasHome(n)), st = m.done ? 'Mangé' : !m.ingredients || !m.ingredients.length ? '' : miss.length ? 'Il manque : ' + miss.slice(0, 3).join(', ') + (miss.length > 3 ? '…' : '') : 'Tout est à la maison';
        h += '<button class="meal" data-meal="' + d + '|' + s.id + '"><span class="nm">' + esc(m.title) + '</span>' + (st ? '<span class="st' + (miss.length && !m.done ? ' miss' : '') + '">' + esc(st) + '</span>' : '') + '</button>'
          + '<button class="eat" data-eat="' + d + '|' + s.id + '" aria-pressed="' + !!m.done + '" aria-label="Mangé"><svg><use href="#i-check"/></svg>' + (m.done ? 'Mangé' : '') + '</button>';
      } else if (o >= -1) h += '<button class="meal add" data-meal="' + d + '|' + s.id + '"><svg><use href="#i-plus"/></svg>Choisir</button>';
      else h += '<span class="meal note">—</span>';
      h += '</div>';
    }
    h += '</section>';
  }
  if (S.weekOff >= 0 && empties) h += '<button class="btn ghost wide" data-fill>Proposer des repas pour les ' + empties + ' cases vides</button>';
  $('#vRepas').innerHTML = h;
}
$('#vRepas').onclick = e => {
  const w = e.target.closest('[data-wk]'); if (w) { S.weekOff += +w.dataset.wk; return renderRepas() }
  const eat = e.target.closest('[data-eat]'); if (eat) { const [d, s] = eat.dataset.eat.split('|'), m = mealAt(d, s), was = m.done; setMeal(d, s, { ...m, done: !was }); if (!was) askFinished(m); return }
  const b = e.target.closest('[data-meal]'); if (b) { const [d, s] = b.dataset.meal.split('|'); mealAt(d, s) ? mealSheet(d, s) : pickSheet(d, s) }
};
// Après un repas : proposer de noter ce qui est fini (passe sur la liste de courses).
function askFinished(m) {
  const used = (m.ingredients || []).filter(n => !BASE.has(norm(n)) && (itemOf(n) || {}).home);
  if (!used.length) return;
  openSheet('<h2>Bon appétit !</h2><p class="note">Quelque chose est fini après ' + esc(m.title) + ' ? Cochez-le : il passe sur la liste de courses.</p>'
    + '<div class="chips">' + used.map(n => '<button type="button" class="chip" aria-pressed="false" data-fin="' + esc(n) + '">' + esc(n) + '</button>').join('') + '</div>'
    + '<div class="foot"><button class="btn ghost" value="cancel">Rien n\'est fini</button><button class="btn" value="ok">Valider</button></div>', {
    click: e => { const c = e.target.closest('[data-fin]'); if (c) c.setAttribute('aria-pressed', c.getAttribute('aria-pressed') !== 'true') },
    ok: f => { const fin = [...f.querySelectorAll('[data-fin][aria-pressed=true]')].map(c => c.dataset.fin); for (const n of fin) setItem(n, { home: false, list: true, cart: false }); if (fin.length) toast('Ajouté à la liste de courses') }
  });
}

/* Remplir les cases vides avec des idées : d'abord ce qu'on peut cuisiner avec ce qu'on a, sans répéter. */
function fillWeek() {
  const start = Math.max(S.weekOff, 0) * 7, used = new Set(S.meals.filter(m => diffDays(m.day) > -7).map(m => m.title)), plan = [];
  for (let i = 0; i < 7; i++) {
    const d = ymd(dayAt(start + i));
    for (const s of SLOTS) {
      if (mealAt(d, s.id)) continue;
      if (start + i === 0 && s.id === 'diner' && new Date().getHours() >= 14) continue;
      const r = rankIdeas(s.id).filter(x => !used.has(x.i.title));
      // Un peu de variété : on tire parmi les meilleures.
      const top = r.slice(0, Math.min(4, r.length)); const pick = top[Math.floor(Math.random() * top.length)];
      if (!pick) continue; used.add(pick.i.title); plan.push({ d, s: s.id, i: pick.i });
    }
  }
  if (!plan.length) return toast('Toutes les cases sont déjà remplies');
  openSheet('<h2>Proposition de repas</h2><p class="note">Avec ce que vous avez à la maison en priorité. Décochez ce qui ne vous tente pas.</p><div class="pick">'
    + plan.map((p, k) => '<button type="button" data-k="' + k + '" aria-pressed="true"><span><b>' + esc(p.i.title) + '</b><span>' + dayName(p.d) + ' · ' + slotLabel(p.s) + ' · ' + scoreOf(p.i).have + '/' + scoreOf(p.i).total + ' à la maison</span></span><span class="box"><svg><use href="#i-check"/></svg></span></button>').join('')
    + '</div><div class="foot"><button class="btn ghost" value="cancel">Annuler</button><button class="btn" value="ok">Ajouter</button></div>', {
    click: e => { const b = e.target.closest('[data-k]'); if (b) b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true') },
    ok: f => { const ks = [...f.querySelectorAll('[data-k][aria-pressed=true]')].map(b => +b.dataset.k); for (const k of ks) { const p = plan[k]; setMeal(p.d, p.s, { title: p.i.title, recipe: p.i.id, ingredients: p.i.ing }) } if (ks.length) toast(ks.length + ' repas ajouté' + (ks.length > 1 ? 's' : '')) }
  });
}

/* ----- Courses ----- */
function itemRow(it, mode) {
  const need = mode === 'list' ? needFor(it.key) : [];
  const meta = [it.qty, need.length ? 'pour ' + need.slice(0, 2).map(m => m.title + ' (' + dayTiny(m.day) + ')').join(', ') : ''].filter(Boolean).join(' · ');
  if (mode === 'list') return '<li class="row"><button class="tick" data-cart="' + it.id + '" aria-pressed="' + !!it.cart + '"><span class="box"><svg><use href="#i-check"/></svg></span><span><span class="nm">' + esc(it.name) + '</span>' + (meta ? '<span class="meta">' + esc(meta) + '</span>' : '') + '</span></button><button class="icon act" data-edit="' + it.id + '" aria-label="Modifier ' + esc(it.name) + '"><svg><use href="#i-more"/></svg></button></li>';
  return '<li class="row"><span class="tick" style="cursor:default"><span><span class="nm">' + esc(it.name) + '</span>' + (it.qty ? '<span class="meta">' + esc(it.qty) + '</span>' : '') + '</span></span><button class="btn small ghost" data-fini="' + it.id + '" style="background:var(--paper)">Fini</button><button class="icon act" data-edit="' + it.id + '" aria-label="Modifier ' + esc(it.name) + '"><svg><use href="#i-more"/></svg></button></li>';
}
function groups(items, mode) {
  let h = '';
  for (const r of window.RAYONS) {
    const g = items.filter(i => (i.rayon || 'autre') === r.id).sort((a, b) => (a.cart - b.cart) || a.name.localeCompare(b.name, 'fr'));
    if (g.length) h += '<section class="group"><h3>' + esc(r.label) + '</h3><ul class="rows">' + g.map(i => itemRow(i, mode)).join('') + '</ul></section>';
  }
  return h;
}
const suggestions = () => [...new Set([...S.items.map(i => i.name), ...Object.values(window.RAYON_DE).flat(), ...allIdeas().flatMap(i => i.ing)])].sort((a, b) => a.localeCompare(b, 'fr'));
const datalist = () => '<datalist id="sugg">' + suggestions().map(n => '<option value="' + esc(n) + '">').join('') + '</datalist>';
function renderCourses() {
  const list = S.items.filter(i => i.list), inCart = list.filter(i => i.cart).length;
  let h = '<form class="addrow" id="addList"><input id="addListIn" list="sugg" placeholder="Ajouter un article…" autocomplete="off" enterkeyhint="done" aria-label="Article à ajouter"><button class="btn" aria-label="Ajouter"><svg><use href="#i-plus"/></svg></button></form>' + datalist();
  h += missingCard(true);
  if (!list.length) h += '<div class="empty card"><b>La liste est vide</b>Ajoutez des articles ci-dessus, ou depuis vos repas prévus et « À la maison ».</div>';
  else h += '<p class="note">Touchez un article quand il est dans le caddie.</p>' + groups(list, 'list');
  h += tripsHtml();
  if (inCart) h += '<div class="spacer"></div><div class="done-bar"><button class="btn" id="finish">Terminer les courses (' + inCart + ' dans le caddie)</button></div>';
  $('#vCourses').innerHTML = h;
  $('#addList').onsubmit = e => { e.preventDefault(); const v = $('#addListIn').value.trim(); if (!v) return; setItem(v, { list: true, cart: false }); $('#addListIn').value = ''; $('#addListIn').focus() };
  const fb = $('#finish'); if (fb) fb.onclick = finishSheet;
}
function tripsHtml() {
  if (!S.trips.length) return '';
  const now = new Date(), mk = d => d.getFullYear() + '-' + d.getMonth();
  const month = S.trips.filter(t => mk(new Date(t.done_at)) === mk(now)), sum = month.reduce((a, t) => a + (+t.total || 0), 0);
  const money = v => (+v).toLocaleString('fr-BE', { style: 'currency', currency: 'EUR' });
  return '<details class="group" id="trips"><summary><span>Courses faites<span class="meta">' + month.length + ' ce mois-ci' + (sum ? ' · ' + money(sum) : '') + '</span></span></summary>'
    + S.trips.slice(0, 20).map(t => { const d = new Date(t.done_at); return '<div class="trip"><span><b>' + cap(d.toLocaleDateString('fr-BE', { weekday: 'long', day: 'numeric', month: 'long' })) + (t.store ? ' · ' + esc(t.store) : '') + '</b><span class="meta">' + (t.items || []).length + ' article' + ((t.items || []).length > 1 ? 's' : '') + ' : ' + esc((t.items || []).slice(0, 6).join(', ')) + ((t.items || []).length > 6 ? '…' : '') + '</span></span><span class="tot">' + (t.total != null ? money(t.total) : '') + '</span></div>' }).join('')
    + '</details>';
}
$('#vCourses').onclick = e => {
  const c = e.target.closest('[data-cart]'); if (c) { const it = S.items.find(i => i.id === c.dataset.cart); if (it) setItem(it.name, { cart: !it.cart }); return }
  const ed = e.target.closest('[data-edit]'); if (ed) itemSheet(S.items.find(i => i.id === ed.dataset.edit));
};
function finishSheet() {
  const cart = S.items.filter(i => i.list && i.cart), left = S.items.filter(i => i.list && !i.cart).length;
  openSheet('<h2>Courses terminées</h2><p class="note">' + cart.length + ' article' + (cart.length > 1 ? 's' : '') + ' passe' + (cart.length > 1 ? 'nt' : '') + ' dans « À la maison ».' + (left ? ' Les ' + left + ' autres restent sur la liste.' : '') + '</p>'
    + '<label>Magasin <input name="store" list="stores" placeholder="Delhaize, Colruyt, marché…" value="' + esc(localStorage.getItem('cr:store') || '') + '"></label><datalist id="stores">' + [...new Set(S.trips.map(t => t.store).filter(Boolean))].map(s => '<option value="' + esc(s) + '">').join('') + '</datalist>'
    + '<label>Montant du ticket (facultatif) <input name="total" inputmode="decimal" placeholder="0,00 €"></label>'
    + '<div class="foot"><button class="btn ghost" value="cancel">Pas encore</button><button class="btn" value="ok">C\'est fait</button></div>', {
    ok: f => {
      const store = f.store.value.trim(), tv = parseFloat(f.total.value.replace(',', '.').replace(/[^0-9.]/g, ''));
      localStorage.setItem('cr:store', store);
      const trip = { family_id: S.fid, store: store || null, total: isFinite(tv) ? Math.round(tv * 100) / 100 : null, items: cart.map(i => i.name), done_at: new Date().toISOString() };
      S.trips.unshift({ id: 'tmp', ...trip });
      for (const it of cart) setItem(it.name, { list: false, cart: false, home: true });
      save(sb.from('cuisine_trips').insert(trip)); toast('Courses enregistrées');
    }
  });
}

/* ----- À la maison ----- */
const STAPLES = ['Pâtes', 'Riz', 'Œufs', 'Lait', 'Pommes de terre', 'Oignon', 'Ail', 'Fromage râpé', 'Coulis de tomates', 'Farine', 'Bouillon', 'Pain', 'Carottes', 'Crème fraîche', 'Moutarde', 'Thon en boîte'];
function renderPlacard() {
  const home = S.items.filter(i => i.home);
  let h = '<form class="addrow" id="addHome"><input id="addHomeIn" list="sugg" placeholder="J\'ai à la maison…" autocomplete="off" enterkeyhint="done" aria-label="Article à la maison"><button class="btn" aria-label="Ajouter"><svg><use href="#i-plus"/></svg></button></form>' + datalist();
  const quick = STAPLES.filter(n => !hasHome(n));
  if (quick.length) h += '<div class="card"><p class="note" style="margin-bottom:8px">Vous en avez ? Touchez pour l\'ajouter :</p><div class="chips">' + quick.map(n => '<button class="chip" data-have="' + esc(n) + '">+ ' + esc(n) + '</button>').join('') + '</div></div>';
  if (!home.length) h += '<div class="empty card"><b>Rien encore</b>Notez ce que vous avez dans le frigo et les armoires : l\'app saura ce qui manque pour vos repas et quelles idées sont faisables tout de suite.</div>';
  else h += '<p class="note">« Fini » met l\'article sur la liste de courses.</p>' + groups(home, 'home');
  $('#vPlacard').innerHTML = h;
  $('#addHome').onsubmit = e => { e.preventDefault(); const v = $('#addHomeIn').value.trim(); if (!v) return; setItem(v, { home: true }); $('#addHomeIn').value = ''; $('#addHomeIn').focus() };
}
$('#vPlacard').onclick = e => {
  const hv = e.target.closest('[data-have]'); if (hv) return setItem(hv.dataset.have, { home: true });
  const fi = e.target.closest('[data-fini]'); if (fi) { const it = S.items.find(i => i.id === fi.dataset.fini); if (!it) return; setItem(it.name, { home: false, list: true, cart: false }); toast(it.name + ' : ajouté à la liste', 'Annuler', () => setItem(it.name, { home: true, list: false })); return }
  const ed = e.target.closest('[data-edit]'); if (ed) itemSheet(S.items.find(i => i.id === ed.dataset.edit));
};
function itemSheet(it) {
  if (!it) return;
  openSheet('<h2>' + esc(it.name) + '</h2>'
    + '<label>Quantité <input name="qty" value="' + esc(it.qty || '') + '" placeholder="ex. 500 g, 2 paquets" maxlength="40"></label>'
    + '<label>Rayon <select name="rayon">' + window.RAYONS.map(r => '<option value="' + r.id + '"' + (r.id === (it.rayon || 'autre') ? ' selected' : '') + '>' + esc(r.label) + '</option>').join('') + '</select></label>'
    + '<div class="chips"><button type="button" class="chip" data-t="home" aria-pressed="' + !!it.home + '">À la maison</button><button type="button" class="chip" data-t="list" aria-pressed="' + !!it.list + '">Sur la liste</button></div>'
    + '<div class="foot"><button class="btn ghost danger" value="del">Supprimer</button><button class="btn" value="ok">Enregistrer</button></div>', {
    click: e => { const c = e.target.closest('[data-t]'); if (c) c.setAttribute('aria-pressed', c.getAttribute('aria-pressed') !== 'true') },
    ok: f => { const p = { qty: f.qty.value.trim() || null, rayon: f.rayon.value, home: f.querySelector('[data-t=home]').getAttribute('aria-pressed') === 'true', list: f.querySelector('[data-t=list]').getAttribute('aria-pressed') === 'true' }; if (!p.list) p.cart = false; setItem(it.name, p) },
    del: () => delItem(it)
  });
}

/* ----- Recettes ----- */
// Lien vers la recette d'origine (préparation complète sur le site source).
const srcLink = i => i && i.src ? '<a class="src" href="' + esc(i.src) + '" target="_blank" rel="noopener">Voir la recette sur ' + esc(window.SOURCE || 'le site') + ' ↗</a>' : '';
S.sel = new Set(JSON.parse(localStorage.getItem('cr:sel') || '[]')); // recettes cochées
const saveSel = () => localStorage.setItem('cr:sel', JSON.stringify([...S.sel]));
const selIdeas = () => [...S.sel].map(ideaById).filter(Boolean);
// Photos des recettes (photos/<id>.webp et <id>-s.webp, crédits dans photos.js).
const photoOf = i => i && !i.mine && i.id && window.PHOTOS ? window.PHOTOS[i.id.slice(2)] : null;
// Illustration d'un plat : fond de la couleur de sa catégorie et grande icône.
const emojiOf = i => i && i.e || '🍽️';
const illus = (i, cls) => '<span class="' + cls + ' c-' + (i && !i.mine ? i.cat || 'autre' : 'mine') + '" aria-hidden="true"><span>' + emojiOf(i) + '</span></span>';
// Photo du plat, repliée : on l'ouvre si on veut voir à quoi ça ressemble (avec le crédit de l'auteur).
function photoHtml(i) {
  const p = photoOf(i); if (!p) return '';
  const lic = p.licUrl ? '<a href="' + esc(p.licUrl) + '" target="_blank" rel="noopener">' + esc(p.lic) + '</a>' : esc(p.lic);
  return '<details class="pic"><summary>Voir une photo du plat</summary><figure><img src="photos/' + esc(i.id.slice(2)) + '.webp" alt="' + esc(i.title) + '" width="640" height="400" loading="lazy" decoding="async">'
    + '<figcaption>Photo : <a href="https://commons.wikimedia.org/wiki/File:' + esc(encodeURIComponent(p.file.replace(/ /g, '_'))) + '" target="_blank" rel="noopener">' + esc(p.by) + '</a>, ' + lic + ', via Wikimedia Commons</figcaption></figure></details>';
}
const catLabel = id => (window.CATEGORIES.find(c => c.id === id) || { label: 'Autres' }).label;
const catOf = i => i.mine ? 'mine' : i.cat || 'autre';
const ingSt = n => hasHome(n) ? '<span class="ok">À la maison</span>' : (itemOf(n) || {}).list ? '<span class="on">Sur la liste</span>' : '<span class="no">Manque</span>';
// Une vignette : photo, nom, temps et ce qu'on a déjà ; case à cocher dans le coin de la photo.
function recipeTile({ i, s }) {
  const on = S.sel.has(i.id);
  const pic = illus(i, 'ill');
  return '<li class="tile' + (on ? ' on' : '') + '"><button class="open" data-open="' + esc(i.id) + '">' + pic + '<span class="tx"><span class="nm">' + esc(i.title) + '</span><span class="meta">'
    + (i.t ? i.t + ' min · ' : '') + (s.ratio === 1 ? '<span class="ok">tout est là</span>' : s.have + '/' + s.total + ' à la maison') + '</span></span></button>'
    + '<button class="sel" data-sel="' + esc(i.id) + '" aria-pressed="' + on + '" aria-label="Choisir : ' + esc(i.title) + '"><span class="box"><svg><use href="#i-check"/></svg></span></button></li>';
}
function renderIdees() {
  const q = norm(S.ideeQ), f = S.ideeF;
  let list = rankIdeas(S.ideeSlot === 'tous' ? null : S.ideeSlot).filter(x => !q || norm(x.i.title + ' ' + x.i.ing.join(' ')).includes(q));
  if (f === 'ok') list = list.filter(x => x.s.ratio >= .75); else if (f === 'mine') list = list.filter(x => x.i.mine); else if (f) list = list.filter(x => (x.i.tags || []).includes(f));
  const F = [['', 'Toutes'], ['ok', 'Presque tout à la maison'], ['rapide', 'Rapide'], ['congélo', 'Se congèle'], ['végé', 'Végé'], ['mine', 'Nos recettes']];
  const cats = [{ id: 'mine', label: 'Nos recettes' }, ...window.CATEGORIES, { id: 'autre', label: 'Autres' }].map(c => ({ ...c, xs: list.filter(x => catOf(x.i) === c.id) })).filter(c => c.xs.length);
  let h = '<div class="seg" role="group" aria-label="Moment">' + [['souper', 'Souper · soir'], ['diner', 'Dîner · midi'], ['tous', 'Tout']].map(([k, l]) => '<button data-is="' + k + '" aria-pressed="' + (S.ideeSlot === k) + '">' + l + '</button>').join('') + '</div>'
    + '<input id="ideeQ" type="search" placeholder="Chercher un plat, un ingrédient…" value="' + esc(S.ideeQ) + '" aria-label="Chercher">'
    + '<div class="filters">' + F.map(([k, l]) => '<button class="chip" data-if="' + k + '" aria-pressed="' + (f === k) + '">' + l + '</button>').join('') + '</div>'
    + (cats.length > 1 ? '<nav class="cats" aria-label="Catégories">' + cats.map(c => '<button class="chip" data-go="' + c.id + '">' + esc(c.label) + ' <small>' + c.xs.length + '</small></button>').join('') + '</nav>' : '')
    + '<p class="note">Cochez ✓ les plats qui vous tentent, puis planifiez-les ou ajoutez ce qui manque à la liste. Touchez un plat pour voir la recette.</p>';
  h += cats.length ? cats.map(c => '<section class="cat" id="cat-' + c.id + '"><h3>' + esc(c.label) + ' <small>' + c.xs.length + '</small></h3><ul class="tiles">' + c.xs.map(recipeTile).join('') + '</ul></section>').join('')
    : '<div class="empty card"><b>Aucune recette trouvée</b>Essayez un autre mot ou un autre filtre.</div>';
  h += '<button class="btn ghost wide" data-newrec><svg><use href="#i-plus"/></svg>Ajouter une recette à nous</button>';
  $('#vIdees').innerHTML = h;
  selBar();
  const qi = $('#ideeQ'); qi.oninput = () => { S.ideeQ = qi.value; clearTimeout(qi._t); qi._t = setTimeout(() => { const p = qi.selectionStart; renderIdees(); const n = $('#ideeQ'); n.focus(); n.setSelectionRange(p, p) }, 250) };
}
// Barre en bas de l'écran quand des recettes sont cochées.
function selBar() {
  const n = selIdeas().length; let bar = $('#selBar');
  if (!n) { if (bar) bar.remove(); return }
  if (!bar) { bar = document.createElement('div'); bar.id = 'selBar'; bar.className = 'selbar'; $('#vIdees').append(bar) }
  const miss = selMissing().length;
  bar.innerHTML = '<div><b>' + n + ' recette' + (n > 1 ? 's' : '') + '</b><button type="button" class="linkish" data-selclear>Tout décocher</button></div>'
    + '<div class="btns">' + (miss ? '<button class="btn small ghost" data-selshop>Courses (' + miss + ')</button>' : '') + '<button class="btn small" data-selplan>Planifier</button></div>';
}
function toggleSel(id) {
  if (S.sel.has(id)) S.sel.delete(id); else S.sel.add(id);
  saveSel();
  const b = document.querySelector('#vIdees [data-sel="' + CSS.escape(id) + '"]');
  if (b) { b.setAttribute('aria-pressed', S.sel.has(id)); b.closest('.tile').classList.toggle('on', S.sel.has(id)) }
  selBar();
}
// Ingrédients qui manquent pour les recettes cochées (pas encore sur la liste).
const selMissing = () => [...new Map(selIdeas().flatMap(i => scoreOf(i).miss).filter(n => !(itemOf(n) || {}).list).map(n => [norm(n), n])).values()];
function shopSel() {
  const miss = selMissing(); for (const n of miss) setItem(n, { list: true, cart: false });
  toast(miss.length + ' article' + (miss.length > 1 ? 's' : '') + ' ajouté' + (miss.length > 1 ? 's' : '') + ' à la liste', 'Voir', () => { S.tab = 'courses'; render(); scrollTo(0, 0) });
}
// Planifier toutes les recettes cochées : chacune sur la prochaine case libre, modifiable.
function planMany() {
  const ideas = selIdeas(); if (!ideas.length) return;
  const days = Array.from({ length: 14 }, (_, k) => ymd(dayAt(k))), late = new Date().getHours() >= 14;
  const taken = new Set(S.meals.map(m => m.day + '|' + m.slot));
  const plan = ideas.map(i => {
    const order = i.slot === 'diner' ? ['diner'] : i.slot === 'souper' ? ['souper'] : ['souper', 'diner'];
    for (const d of days) for (const s of order) if (!taken.has(d + '|' + s) && !(d === days[0] && s === 'diner' && late)) { taken.add(d + '|' + s); return { i, d, s } }
    return { i, d: days[0], s: order[0] };
  });
  const dayOpts = (sel, slot) => days.map(d => '<option value="' + d + '"' + (d === sel ? ' selected' : '') + '>' + dayName(d) + ' ' + dayShort(d) + '</option>').join('');
  openSheet('<h2>Planifier ' + ideas.length + ' recette' + (ideas.length > 1 ? 's' : '') + '</h2><p class="note">Chaque plat est mis sur la prochaine case libre. Changez le jour ou le moment si besoin.</p>'
    + '<div class="plan">' + plan.map((p, k) => '<div class="prow"><b>' + esc(p.i.title) + '</b><div class="two"><select name="d' + k + '" aria-label="Jour">' + dayOpts(p.d) + '</select><select name="s' + k + '" aria-label="Moment">' + SLOTS.map(s => '<option value="' + s.id + '"' + (s.id === p.s ? ' selected' : '') + '>' + s.label + '</option>').join('') + '</select></div><span class="meta" data-warn="' + k + '"></span></div>').join('') + '</div>'
    + '<label class="check"><input type="checkbox" name="shop" checked> Mettre ce qui manque sur la liste de courses</label>'
    + '<div class="foot"><button class="btn ghost" value="cancel">Annuler</button><button class="btn" value="ok">Planifier</button></div>', {
    init: f => {
      // Prévenir si une case est déjà prise (par un repas prévu ou une autre recette de la liste).
      const warn = () => plan.forEach((_, k) => {
        const d = f['d' + k].value, s = f['s' + k].value, m = mealAt(d, s), twin = plan.some((_, j) => j < k && f['d' + j].value === d && f['s' + j].value === s);
        f.querySelector('[data-warn="' + k + '"]').textContent = twin ? 'Même case qu\'un plat au-dessus : il sera remplacé.' : m ? 'Remplace « ' + m.title + ' »' : '';
      });
      f.onchange = warn; warn();
    },
    ok: f => {
      const all = [];
      plan.forEach((p, k) => { setMeal(f['d' + k].value, f['s' + k].value, { title: p.i.title, recipe: p.i.id, ingredients: p.i.ing }); all.push(...scoreOf(p.i).miss) });
      if (f.shop.checked) for (const n of new Set(all)) if (!(itemOf(n) || {}).list) setItem(n, { list: true, cart: false });
      S.sel.clear(); saveSel(); render();
      toast(plan.length + ' repas planifié' + (plan.length > 1 ? 's' : ''), 'Voir', () => { S.tab = 'repas'; S.weekOff = 0; render(); scrollTo(0, 0) });
    }
  });
}
// Fiche d'une recette : ingrédients, lien, actions.
function recipeView(i) {
  if (!i) return;
  const s = scoreOf(i), on = S.sel.has(i.id);
  const info = [i.t ? i.t + ' min' : '', i.slot === 'tous' ? 'Dîner ou souper' : slotLabel(i.slot), i.mine ? 'Nos recettes' : catLabel(i.cat)].filter(Boolean).join(' · ');
  openSheet(illus(i, 'band') + '<h2>' + esc(i.title) + '</h2><p class="note">' + esc(info) + (i.tags || []).map(t => '<span class="tag">' + t + '</span>').join('') + '</p>'
    + (i.ing.length ? '<ul class="ings">' + i.ing.map(n => '<li>' + esc(n) + ingSt(n) + '</li>').join('') + '</ul>' : '')
    + (i.note ? '<p class="note">' + esc(i.note) + '</p>' : '') + srcLink(i) + photoHtml(i)
    + (s.miss.some(n => !(itemOf(n) || {}).list) ? '<button class="btn ghost" value="shop">Ajouter ce qui manque à la liste</button>' : '')
    + '<div class="foot">' + (i.mine ? '<button class="btn ghost" value="edit">Modifier</button>' : '')
    + '<button class="btn ghost" value="sel">' + (on ? 'Retirer du choix' : 'Choisir') + '</button><button class="btn" value="plan">Planifier</button></div>', {
    sel: () => toggleSel(i.id),
    plan: () => setTimeout(() => planSheet(i), 50),
    shop: () => { const m = s.miss.filter(n => !(itemOf(n) || {}).list); for (const n of m) setItem(n, { list: true, cart: false }); toast(m.length + ' article' + (m.length > 1 ? 's' : '') + ' ajouté' + (m.length > 1 ? 's' : '') + ' à la liste') },
    edit: () => setTimeout(() => recipeSheet(S.recipes.find(r => r.id === i.rid)), 50)
  });
}
$('#vIdees').onclick = e => {
  const s = e.target.closest('[data-is]'); if (s) { S.ideeSlot = s.dataset.is; return renderIdees() }
  const f = e.target.closest('[data-if]'); if (f) { S.ideeF = f.dataset.if; return renderIdees() }
  const g = e.target.closest('[data-go]'); if (g) { const el = document.getElementById('cat-' + g.dataset.go); if (el) el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); return }
  const sl = e.target.closest('[data-sel]'); if (sl) return toggleSel(sl.dataset.sel);
  const o = e.target.closest('[data-open]'); if (o) return recipeView(ideaById(o.dataset.open));
  if (e.target.closest('[data-selclear]')) { S.sel.clear(); saveSel(); return renderIdees() }
  if (e.target.closest('[data-selshop]')) return shopSel();
  if (e.target.closest('[data-selplan]')) return planMany();
  if (e.target.closest('[data-newrec]')) return recipeSheet();
};
// Choisir le jour et le moment pour une idée.
function planSheet(idea) {
  if (!idea) return;
  const days = Array.from({ length: 14 }, (_, i) => ymd(dayAt(i)));
  const pref = idea.slot === 'diner' ? 'diner' : 'souper';
  const first = days.find(d => !mealAt(d, pref)) || days[0];
  openSheet('<h2>' + esc(idea.title) + '</h2>'
    + '<label>Jour <select name="day">' + days.map(d => '<option value="' + d + '"' + (d === first ? ' selected' : '') + '>' + dayName(d) + ' ' + dayShort(d) + (mealAt(d, pref) ? ' (' + esc(mealAt(d, pref).title) + ')' : '') + '</option>').join('') + '</select></label>'
    + '<div class="seg" role="group" aria-label="Moment">' + SLOTS.map(s => '<button type="button" data-ps="' + s.id + '" aria-pressed="' + (s.id === pref) + '">' + s.label + ' · ' + s.when + '</button>').join('') + '</div>'
    + '<label class="note" style="display:flex;gap:10px;align-items:center;font-weight:700"><input type="checkbox" name="shop" checked style="width:22px;min-height:22px"> Mettre ce qui manque sur la liste de courses</label>'
    + '<div class="foot"><button class="btn ghost" value="cancel">Annuler</button><button class="btn" value="ok">Planifier</button></div>', {
    click: e => { const b = e.target.closest('[data-ps]'); if (b) for (const x of b.parentNode.children) x.setAttribute('aria-pressed', x === b) },
    ok: f => {
      const slot = f.querySelector('[data-ps][aria-pressed=true]').dataset.ps, day = f.day.value;
      setMeal(day, slot, { title: idea.title, recipe: idea.id, ingredients: idea.ing });
      if (f.shop.checked) for (const n of scoreOf(idea).miss) if (!(itemOf(n) || {}).list) setItem(n, { list: true, cart: false });
      toast(slotLabel(slot) + ' de ' + dayName(day).toLowerCase() + ' : ' + idea.title);
    }
  });
}
function recipeSheet(r) {
  openSheet('<h2>' + (r ? 'Modifier la recette' : 'Nouvelle recette') + '</h2>'
    + '<label>Nom du plat <input name="title" required maxlength="120" value="' + esc(r ? r.title : '') + '" placeholder="ex. Lasagnes de mamie"></label>'
    + '<div class="seg" role="group" aria-label="Moment">' + [['souper', 'Souper'], ['diner', 'Dîner'], ['tous', 'Les deux']].map(([k, l]) => '<button type="button" data-rs="' + k + '" aria-pressed="' + ((r ? r.slot : 'souper') === k) + '">' + l + '</button>').join('') + '</div>'
    + '<label>Ingrédients (un par ligne) <textarea name="ing" placeholder="Haché&#10;Coulis de tomates&#10;Feuilles de lasagne">' + esc(r ? (r.ingredients || []).join('\n') : '') + '</textarea></label>'
    + '<label>Note (facultatif) <textarea name="note" style="min-height:70px" placeholder="Astuce, temps de cuisson, lien…">' + esc(r ? r.note || '' : '') + '</textarea></label>'
    + '<div class="foot">' + (r ? '<button class="btn ghost danger" value="del">Supprimer</button>' : '<button class="btn ghost" value="cancel">Annuler</button>') + '<button class="btn" value="ok">Enregistrer</button></div>', {
    click: e => { const b = e.target.closest('[data-rs]'); if (b) for (const x of b.parentNode.children) x.setAttribute('aria-pressed', x === b) },
    ok: f => {
      const row = { family_id: S.fid, title: cap(f.title.value), slot: f.querySelector('[data-rs][aria-pressed=true]').dataset.rs, ingredients: [...new Set(f.ing.value.split(/[\n,;]+/).map(cap).filter(Boolean))].slice(0, 40), note: f.note.value.trim() || null };
      if (!row.title) return;
      if (r) { Object.assign(r, row); save(sb.from('cuisine_recipes').update(row).eq('id', r.id)) }
      else { const t = { id: 'tmp' + Date.now(), ...row }; S.recipes.push(t); sb.from('cuisine_recipes').insert(row).select().single().then(({ data, error }) => { if (error) { toast(frErr(error)); return load() } Object.assign(t, data); writeCache() }) }
      S.ideeF = 'mine'; S.ideeSlot = 'tous'; writeCache(); render(); toast('Recette enregistrée');
    },
    del: () => { S.recipes = S.recipes.filter(x => x !== r); save(sb.from('cuisine_recipes').delete().eq('id', r.id)); render() }
  });
}

/* ----- feuilles des repas ----- */
function pickSheet(day, slot) {
  const ideas = rankIdeas(slot);
  const opt = x => '<button type="button" data-pick="' + esc(x.i.id) + '"><span><b>' + esc(x.i.title) + (x.i.mine ? ' <span class="tag mine">maison</span>' : '') + '</b><span>' + (x.s.ratio === 1 ? 'Tout est à la maison' : x.s.have + '/' + x.s.total + ' à la maison') + (x.i.t ? ' · ' + x.i.t + ' min' : '') + '</span></span></button>';
  openSheet('<h2>' + slotLabel(slot) + ' · ' + dayName(day).toLowerCase() + '</h2>'
    + '<input name="q" type="search" placeholder="Chercher une idée…" aria-label="Chercher une idée" autocomplete="off">'
    + '<div class="chips"><button type="button" class="chip" data-quick="Restes">Restes</button><button type="button" class="chip" data-quick="Resto / à emporter">Resto / à emporter</button><button type="button" class="chip" data-quick="Chez quelqu\'un">Chez quelqu\'un</button></div>'
    + '<div class="pick" id="pickList">' + ideas.map(opt).join('') + '</div>'
    + '<details><summary class="note" style="cursor:pointer;font-weight:700">Autre chose (écrire le plat)</summary><div style="display:grid;gap:10px;margin-top:10px"><input name="free" placeholder="Nom du plat" maxlength="120"><textarea name="fing" placeholder="Ingrédients, un par ligne (facultatif)" style="min-height:70px"></textarea><button class="btn" value="free">Ajouter ce plat</button></div></details>'
    + '<div class="foot"><button class="btn ghost" value="cancel">Fermer</button></div>', {
    init: f => { f.q.oninput = () => { const q = norm(f.q.value); for (const b of f.querySelectorAll('[data-pick]')) { const i = ideaById(b.dataset.pick); b.hidden = q && !norm(i.title + ' ' + i.ing.join(' ')).includes(q) } } },
    click: (e, close) => {
      const p = e.target.closest('[data-pick]'); if (p) { const i = ideaById(p.dataset.pick); setMeal(day, slot, { title: i.title, recipe: i.id, ingredients: i.ing }); close(); return }
      const qk = e.target.closest('[data-quick]'); if (qk) { setMeal(day, slot, { title: qk.dataset.quick, ingredients: [] }); close() }
    },
    free: f => { const t = cap(f.free.value); if (!t) return; setMeal(day, slot, { title: t, ingredients: [...new Set(f.fing.value.split(/[\n,;]+/).map(cap).filter(Boolean))] }) }
  });
}
function mealSheet(day, slot) {
  const m = mealAt(day, slot); if (!m) return;
  const ing = m.ingredients || [];
  const st = n => hasHome(n) ? '<span class="ok">À la maison</span>' : (itemOf(n) || {}).list ? '<span class="on">Sur la liste</span>' : '<span class="no">Manque</span>';
  const miss = ing.filter(n => !hasHome(n) && !(itemOf(n) || {}).list);
  const idea = m.recipe && ideaById(m.recipe);
  openSheet((idea ? illus(idea, 'band') : '') + '<h2>' + esc(m.title) + '</h2><p class="note">' + slotLabel(slot) + ' · ' + dayName(day) + ' ' + dayShort(day) + '</p>'
    + (ing.length ? '<ul class="ings">' + ing.map(n => '<li>' + esc(n) + st(n) + '</li>').join('') + '</ul>' : '<p class="note">Pas d\'ingrédients notés pour ce repas.</p>')
    + (idea && idea.note ? '<p class="note">' + esc(idea.note) + '</p>' : '')
    + srcLink(idea) + photoHtml(idea)
    + (miss.length ? '<button class="btn" value="shop">Ajouter ce qui manque à la liste (' + miss.length + ')</button>' : '')
    + '<label>Déplacer au <select name="day">' + Array.from({ length: 14 }, (_, i) => ymd(dayAt(i - 1))).map(d => '<option value="' + d + '"' + (d === day ? ' selected' : '') + '>' + dayName(d) + ' ' + dayShort(d) + '</option>').join('') + '</select></label>'
    + '<div class="seg" role="group" aria-label="Moment">' + SLOTS.map(s => '<button type="button" data-ps="' + s.id + '" aria-pressed="' + (s.id === slot) + '">' + s.label + '</button>').join('') + '</div>'
    + '<div class="foot"><button class="btn ghost danger" value="del">Retirer</button><button class="btn ghost" value="change">Changer de plat</button><button class="btn" value="ok">OK</button></div>', {
    click: e => { const b = e.target.closest('[data-ps]'); if (b) for (const x of b.parentNode.children) x.setAttribute('aria-pressed', x === b) },
    shop: () => { for (const n of miss) setItem(n, { list: true, cart: false }); toast('Ajouté à la liste de courses') },
    del: () => { delMeal(day, slot); toast(m.title + ' retiré', 'Annuler', () => setMeal(day, slot, m)) },
    change: () => setTimeout(() => pickSheet(day, slot), 50),
    ok: f => {
      const nd = f.day.value, ns = f.querySelector('[data-ps][aria-pressed=true]').dataset.ps;
      if (nd === day && ns === slot) return;
      const o = mealAt(nd, ns), other = o && { ...o }, moved = { ...m };
      if (other) { setMeal(nd, ns, moved); setMeal(day, slot, other) } // échange les deux repas
      else { delMeal(day, slot); setMeal(nd, ns, moved) }
    }
  });
}

/* ----- réglages ----- */
$('#gear').onclick = () => {
  const fam = S.fams.find(f => f.id === S.fid) || {}, mode = localStorage.getItem('cr:mode') || 'auto';
  openSheet('<h2>Réglages</h2>'
    + '<label>Nom de la famille <input name="fname" maxlength="60" value="' + esc(fam.name || '') + '" placeholder="ex. Famille Martin"></label>'
    + '<div><p class="note" style="margin-bottom:6px">Code à donner aux autres membres de la famille (ils le saisissent après avoir créé leur compte) :</p><div class="codebox" id="code">' + esc(fam.code || '—') + '</div>'
    + '<div class="addrow" style="margin-top:8px"><button type="button" class="btn small ghost" style="flex:1" data-share>Partager le code</button><button type="button" class="btn small ghost" style="flex:1" data-newcode>Nouveau code</button></div></div>'
    + '<label>« Ce qui manque » regarde les repas des <select name="hz">' + [3, 5, 7, 10, 14].map(n => '<option' + (n === HORIZON() ? ' selected' : '') + ' value="' + n + '">' + n + ' prochains jours</option>').join('') + '</select></label>'
    + '<label>Apparence <select name="mode">' + [['auto', 'Comme le téléphone'], ['light', 'Clair'], ['dark', 'Sombre']].map(([k, l]) => '<option value="' + k + '"' + (k === mode ? ' selected' : '') + '>' + l + '</option>').join('') + '</select></label>'
    + '<p class="note">Toujours considérés comme à la maison : ' + esc(window.BASE.join(', ')) + '.</p>'
    + '<button type="button" class="btn ghost" data-logout>Se déconnecter</button>'
    + '<details><summary class="note" style="cursor:pointer;font-weight:700">Compte et données</summary><div style="display:grid;gap:10px;margin-top:10px">'
    + '<a href="confidentialite.html" target="_blank">Politique de confidentialité</a>'
    + '<button type="button" class="btn ghost danger" data-leave>Quitter la famille</button>'
    + '<button type="button" class="btn ghost danger" data-delete>Supprimer mon compte</button></div></details>'
    + '<div class="foot"><button class="btn" value="ok">OK</button></div>', {
    click: async (e, close) => {
      if (e.target.closest('[data-share]')) {
        const text = 'Rejoins notre famille sur Courses & repas : ' + APP_URL + ' — code famille : ' + fam.code;
        if (navigator.share) navigator.share({ text }).catch(() => { }); else { navigator.clipboard && navigator.clipboard.writeText(text); toast('Code copié') }
      }
      if (e.target.closest('[data-newcode]')) {
        if (!confirm('Créer un nouveau code ? L\'ancien ne permettra plus de rejoindre la famille.')) return;
        const { data, error } = await sb.rpc('changer_code'); if (error) return toast(frErr(error));
        fam.code = data; $('#code').textContent = data;
      }
      if (e.target.closest('[data-leave]')) {
        if (!confirm('Quitter la famille ? Vous ne verrez plus sa liste ni ses repas. Si vous êtes la dernière personne, tout sera effacé.')) return;
        const { error } = await sb.rpc('quitter_famille'); if (error) return toast(frErr(error));
        close(); localStorage.removeItem('cr:data:' + S.fid); route();
      }
      if (e.target.closest('[data-delete]')) {
        if (!confirm('Supprimer définitivement votre compte ? Si vous êtes la dernière personne de la famille, sa liste, ses repas et ses recettes sont aussi effacés.')) return;
        const { error } = await sb.rpc('supprimer_mon_compte'); if (error) return toast(frErr(error));
        for (const k of Object.keys(localStorage)) if (k.startsWith('cr:')) localStorage.removeItem(k);
        await sb.auth.signOut(); location.reload();
      }
    },
    ok: f => {
      localStorage.setItem('cr:horizon', f.hz.value);
      localStorage.setItem('cr:mode', f.mode.value);
      if (f.mode.value === 'auto') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = f.mode.value;
      const nm = f.fname.value.trim();
      if (nm !== (fam.name || '')) { fam.name = nm || null; save(sb.from('familles').update({ name: fam.name }).eq('id', S.fid)) }
      render();
    }
  });
};

/* ---------- feuille générique ---------- */
// handlers : init(form), click(event, close), et une fonction par valeur de bouton (ok, del…) appelée avec le formulaire.
function openSheet(html, handlers = {}) {
  const dlg = $('#dlg'), f = $('#sheet');
  if (dlg.open) dlg.close();
  f.innerHTML = '<button type="button" class="icon x" aria-label="Fermer" data-x>✕</button>' + html;
  f.onchange = f.oninput = null; // une feuille ne garde pas les écouteurs de la précédente
  const close = () => dlg.close();
  f.onclick = e => { if (e.target.closest('[data-x]')) return close(); handlers.click && handlers.click(e, close) };
  const run = v => {
    if (v === 'ok' && !f.checkValidity()) return f.reportValidity();
    close(); if (v !== 'cancel' && handlers[v]) handlers[v](f);
  };
  f.onsubmit = e => { e.preventDefault(); run((e.submitter && e.submitter.value) || 'ok') };
  f.onkeydown = e => {
    if (e.key !== 'Enter' || !e.target.matches('input:not([type=checkbox])')) return;
    e.preventDefault();
    if (e.target.name === 'free') return run('free');
    if (e.target.type !== 'search' && f.querySelector('button[value=ok]')) run('ok');
  };
  dlg.showModal(); handlers.init && handlers.init(f);
  const first = f.querySelector('input:not([type=checkbox]):not([type=search]),textarea'); if (first && !first.value && matchMedia('(hover:hover)').matches) first.focus();
}
$('#dlg').addEventListener('click', e => { if (e.target === $('#dlg')) $('#dlg').close() });

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js', { scope: './' }).catch(() => { });
route();
