# Courses & repas

App iPhone (web installable) pour la liste de courses et les repas de la semaine, partagés entre les membres de la famille.

- **Repas** : dîner (midi) et souper (soir) des 7 prochains jours, case « Mangé » (l'app propose ensuite de noter ce qui est
  fini), bouton « Proposer des repas » qui remplit les cases vides en privilégiant ce qu'on a à la maison, sans répéter.
- **Ce qui manque** : les ingrédients des repas prévus qui ne sont pas à la maison, ajoutés à la liste en un geste.
- **Courses** : liste rangée par rayon ; on coche ce qui est dans le caddie ; « Terminer les courses » (magasin et montant
  facultatifs) met les articles dans « À la maison » et garde l'historique avec le total du mois.
- **À la maison** : ce qu'on a dans le frigo et les armoires ; « Fini » remet l'article sur la liste.
- **Recettes** : vignettes illustrées (couleur de la catégorie et icône du plat), rangées par catégorie (plats belges, pâtes, viande, poisson, œufs, végé, soupes, salades…).
  On coche les recettes qui tentent, puis « Planifier » les place sur les prochaines cases libres de la semaine
  et « Courses » ajoute ce qui manque à la liste. Touchez un plat pour voir ses ingrédients.
  Dans la fiche, « Voir une photo du plat » affiche une photo du plat si on le souhaite.
  57 dîners et soupers tirés des recettes de [Delhaize](https://www.delhaize.be/fr/recettes) (`idees.js`,
  dont des plats belges) et les recettes de la famille, classés par ce qu'il reste à acheter ; filtres rapide
  (30 min ou moins), se congèle, végé, presque tout à la maison. L'app ne reprend que le nom du plat et ses
  ingrédients : chaque idée renvoie vers la page Delhaize pour les quantités et la préparation.

## Mettre en ligne (GitHub Pages)
1. Sur GitHub : **Settings → General → Danger Zone → Change visibility → Public** (GitHub Pages gratuit demande un dépôt
   public ; le code ne contient aucun secret, les données sont protégées par la connexion).
2. **Settings → Pages → Source : Deploy from a branch → main / (root) → Save**. Adresse : `https://cns027.github.io/courses-repas/`.
3. Sur Supabase (projet `courses-repas`) : **Authentication → URL Configuration** : mettre cette adresse dans **Site URL** et
   dans **Redirect URLs**, pour que les liens de confirmation et de mot de passe oublié reviennent dans l'app.

## Installer sur iPhone
1. Ouvrir l'adresse dans **Safari** → **Partager** → **Sur l'écran d'accueil**.
2. Créer son compte, cliquer sur le lien reçu par e-mail, se connecter.
3. Première personne : **Créer la famille**. Le code s'affiche dans les réglages ⚙ (bouton « Partager le code »).
4. Les autres : créer leur compte, puis **Rejoindre avec un code**.

## Technique
- Page statique : `index.html`, `app.js`, `idees.js`, `style.css`, `sw.js` (hors connexion), `manifest.webmanifest`.
- Données : Supabase, projet `courses-repas` (UE, Paris), migration `familles_et_cuisine` :
  - `familles` (nom, code) et `membres` (un compte = une famille). `ma_famille()` sert à toutes les règles d'accès (RLS) :
    chaque famille ne voit que ses données.
  - Fonctions : `creer_famille(p_name)`, `rejoindre_famille(p_code)` (10 essais par heure, table `essais_code`),
    `changer_code()`, `quitter_famille()` (efface la famille si plus personne), `supprimer_mon_compte()`.
  - `cuisine_items` (un article par nom simplifié : `home` à la maison, `list` sur la liste, `cart` dans le caddie),
    `cuisine_meals` (famille + jour + `diner`/`souper`, ingrédients, `done`), `cuisine_recipes`, `cuisine_trips`.
    Effacées avec la famille, en temps réel entre les téléphones.
- Tests : `tests/run.sh` ouvre l'app dans Chromium (Playwright) avec une fausse base (`tests/fake-supabase.js`) et
  parcourt tous les écrans ; aucune donnée réelle n'est utilisée.
- Polices Nunito et Baloo 2 incluses (licence SIL OFL, `fonts/`).

## Photos

Les 57 photos de plats viennent de [Wikimedia Commons](https://commons.wikimedia.org) et sont sous licence libre
(CC0, domaine public, CC BY ou CC BY-SA). Elles sont recadrées et hébergées avec l'app (`photos/`), donc aucune
requête ne part vers un autre site. L'auteur, la licence et le lien vers le fichier d'origine sont dans `photos.js`
et s'affichent sous la photo quand on l'ouvre dans la fiche de la recette.

