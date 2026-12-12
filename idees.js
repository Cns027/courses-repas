// Idées de repas fournies avec l'app, d'après les recettes de Delhaize (delhaize.be/fr/recettes).
// On reprend le nom du plat et la liste des ingrédients ; la préparation reste sur la page source (src).
// slot : 'diner' (midi), 'souper' (soir) ou 'tous'. cat : catégorie (voir CATEGORIES). t : minutes environ.
// tags : rapide (30 min ou moins, comme le classement de Delhaize), congélo (se congèle bien), végé.
// Les ingrédients de base (sel, poivre, huile, beurre, eau, sucre, vinaigre) ne sont pas listés : voir BASE.
const delhaize = path => 'https://www.delhaize.be/fr/recettes/recetteDetails/' + path;
window.SOURCE = 'Delhaize';
// Catégories de la page Recettes, dans l'ordre d'affichage (les recettes de la famille passent en premier).
window.CATEGORIES = [
  { id: 'belge', label: 'Plats belges' },
  { id: 'pates', label: 'Pâtes, riz et nouilles' },
  { id: 'viande', label: 'Viande et volaille' },
  { id: 'poisson', label: 'Poisson et fruits de mer' },
  { id: 'oeufs', label: 'Œufs, quiches et crêpes' },
  { id: 'legumes', label: 'Légumes et végé' },
  { id: 'sandwich', label: 'Pizzas, croques, wraps et burgers' },
  { id: 'soupe', label: 'Soupes' },
  { id: 'salade', label: 'Salades et bowls' }
];
window.IDEES = [
  // ---------- Dîners (midi) ----------
  { id: 'croque', cat: 'sandwich', title: 'Croque-monsieur aux épinards et au Maredsous', slot: 'diner', t: 20, tags: ['rapide'], ing: ['Pain de mie', 'Jambon', 'Épinards', 'Échalote', 'Maredsous'], src: delhaize('Croque-monsieur-aux-epinards-et-au-Maredsous/r/R00035801') },
  { id: 'quiche-lorraine', cat: 'oeufs', title: 'Quiche lorraine classique', slot: 'tous', t: 50, tags: ['congélo'], ing: ['Pâte brisée', 'Lardons', 'Œufs', 'Crème fraîche', 'Lait', 'Gruyère râpé', 'Parmesan', 'Muscade'], src: delhaize('Quiche-lorraine-classique/r/caec507e90c04568beee6ca98f615f21') },
  { id: 'salade-pates', cat: 'salade', title: 'Salade de pâtes à la niçoise', slot: 'diner', t: 25, tags: ['rapide'], ing: ['Penne', 'Haricots verts', 'Thon en boîte', 'Câpres', 'Œufs'], src: delhaize('Salade-de-pates-a-la-nicoise/r/f06cc4bfbd1c432b8ff0cab8afb3140e') },
  { id: 'wraps-poulet', cat: 'sandwich', title: 'Wraps au poulet et au fromage de chèvre', slot: 'diner', t: 25, tags: ['rapide'], ing: ['Tortillas', 'Blanc de poulet', 'Tomates', 'Poivrons', 'Salade', 'Oignon rouge', 'Carottes', 'Chèvre frais'], src: delhaize('Wraps-au-poulet-et-au-fromage-de-chevre/r/129ae5fc4b6a4d45b63c8ec5875a3a29') },
  { id: 'soupe-tartines', cat: 'soupe', title: 'Potage aux légumes et chorizo', slot: 'diner', t: 50, tags: ['congélo'], ing: ['Chorizo', 'Poireaux', 'Navets', 'Carottes', 'Céleri', 'Tomates', 'Petits pois surgelés', 'Haricots verts', 'Oignon', 'Ail', 'Bouillon', 'Thym', 'Basilic', 'Laurier'], src: delhaize('Potage-aux-legumes-et-chorizo/r/e1a8d0653cf8468896fd66c8f6cd7dd6') },
  { id: 'omelette', cat: 'oeufs', title: 'Omelette aux champignons', slot: 'diner', t: 15, tags: ['rapide', 'végé'], ing: ['Œufs', 'Champignons', 'Ail', 'Persil'], src: delhaize('Omelette-aux-champignons/r/R00011006') },
  { id: 'nicoise', cat: 'salade', title: 'Salade niçoise', slot: 'diner', t: 30, tags: ['rapide'], ing: ['Thon en boîte', 'Œufs', 'Tomates cerises', 'Haricots verts', 'Pommes de terre grenaille', 'Olives noires'], src: delhaize('Salade-nicoise/r/33404d9f10a644a180c541565796264d') },
  { id: 'bowl-thon', cat: 'salade', title: 'Poke bowl façon salade niçoise', slot: 'diner', t: 25, tags: ['rapide'], ing: ['Riz basmati', 'Thon en boîte', 'Œufs', 'Tomates cerises', 'Haricots verts', 'Olives noires'], src: delhaize('Poke-bowl-facon-salade-nicoise/r/R00061210') },
  { id: 'pates-pesto', cat: 'pates', title: 'Pâtes complètes au pesto maison', slot: 'tous', t: 25, tags: ['rapide', 'végé'], ing: ['Spaghetti complets', 'Roquette', 'Basilic', 'Pignons de pin', 'Parmesan', 'Ail'], src: delhaize('Pates-au-ble-complet-et-au-pesto/r/ff49145a3abd4d51b3bc492318bb26d6') },
  { id: 'taboule', cat: 'salade', title: 'Taboulé', slot: 'diner', t: 25, tags: ['rapide', 'végé'], ing: ['Semoule', 'Tomates cerises', 'Citron', 'Persil plat'], src: delhaize('Taboule/r/de09e28b3b50468cb4f6d81c5ff37a23') },
  { id: 'pita-falafel', cat: 'sandwich', title: 'Pitas aux falafels, salade de choux et sauce au yaourt', slot: 'diner', t: 25, tags: ['rapide', 'végé'], ing: ['Pitas', 'Falafels', 'Chou blanc', 'Chou rouge', 'Menthe', 'Yaourt nature', 'Graines de courge'], src: delhaize('Pitas-aux-falafels-et-salade-de-choux-sauce-au-yaourt-/r/R00038802') },
  { id: 'salade-lentilles', cat: 'salade', title: 'Salade de lentilles, feta et pois chiches', slot: 'diner', t: 15, tags: ['rapide', 'végé'], ing: ['Lentilles en boîte', 'Pois chiches', 'Feta', 'Oignon rouge', 'Tahini', 'Citron', 'Cumin', 'Coriandre moulue'], src: delhaize('Salade-de-lentilles/r/acdd379f21104472815504c92877af02') },
  { id: 'veloute-potiron', cat: 'soupe', title: 'Soupe de potiron à l\'indienne', slot: 'diner', t: 40, tags: ['congélo', 'végé'], ing: ['Potiron', 'Oignon', 'Tomates pelées', 'Lait de coco', 'Curry en poudre', 'Curcuma'], src: delhaize('Soupe-de-potiron-a-l-indienne/r/73219b7eb8974bab853b6e5605a70991') },
  { id: 'oeufs-saumon', cat: 'oeufs', title: 'Œufs brouillés à la truite et au saumon fumé', slot: 'diner', t: 20, tags: ['rapide'], ing: ['Œufs', 'Saumon fumé', 'Truite fumée', 'Crème fraîche', 'Ciboulette', 'Cerfeuil', 'Œufs de truite'], src: delhaize('OEufs-brouilles-a-la-truite-et-au-saumon-fume/r/5ffb5ef7bd504c95bb988ebfb2b9a33a') },
  { id: 'riz-cantonais', cat: 'pates', title: 'Riz sauté cantonais', slot: 'diner', t: 25, tags: ['rapide'], ing: ['Riz basmati', 'Crevettes', 'Lardons', 'Petits pois', 'Œufs', 'Oignons jeunes', 'Sauce soja'], src: delhaize('Riz-saute-cantonnais/r/b215230ccda6422c8db598b00ee742f5') },
  { id: 'pizza', cat: 'sandwich', title: 'Pizza Regina (pâte maison)', slot: 'tous', t: 75, tags: [], ing: ['Farine', 'Levure sèche', 'Tomates', 'Échalote', 'Ail', 'Thym', 'Laurier', 'Jambon', 'Champignons', 'Mozzarella râpée', 'Basilic', 'Origan'], src: delhaize('Pizza-Regina/r/R00002429') },
  { id: 'tomates-crevettes', cat: 'belge', title: 'Tomates aux crevettes', slot: 'diner', t: 25, tags: ['rapide'], ing: ['Tomates', 'Crevettes grises', 'Œufs', 'Radis', 'Concombre', 'Salade', 'Sauce cocktail'], src: delhaize('Tomates-aux-crevettes/r/R00026817') },
  { id: 'quiche-poireaux', cat: 'oeufs', title: 'Quiche aux poireaux et aux lardons', slot: 'tous', t: 45, tags: ['congélo'], ing: ['Pâte feuilletée', 'Poireaux', 'Lardons', 'Œufs', 'Crème fraîche', 'Gruyère râpé', 'Muscade'], src: delhaize('Quiche-aux-poireaux-et-aux-lardons/r/R00015401') },
  { id: 'couscous-legumes', cat: 'legumes', title: 'Couscous de légumes', slot: 'tous', t: 30, tags: ['rapide', 'congélo', 'végé'], ing: ['Semoule', 'Oignon', 'Tomates pelées', 'Courgettes', 'Carottes', 'Potiron', 'Pois chiches', 'Raisins secs', 'Ras-el-hanout', 'Bouillon', 'Harissa'], src: delhaize('Couscous-de-legumes/r/67b543d992474ecfb8060383b7af7379') },

  // ---------- Soupers (soir) ----------
  { id: 'bolo', cat: 'pates', title: 'Spaghetti bolognaise', slot: 'souper', t: 30, tags: ['rapide', 'congélo'], ing: ['Spaghetti', 'Haché', 'Tomates en dés', 'Oignon', 'Carottes', 'Parmesan'], src: delhaize('Spaghetti-bolognaise/r/R00013800') },
  { id: 'stoemp', cat: 'belge', title: 'Stoemp aux poireaux et carottes, saucisse de campagne', slot: 'souper', t: 30, tags: ['rapide'], ing: ['Saucisses', 'Pommes de terre', 'Poireaux', 'Carottes', 'Bouillon', 'Muscade'], src: delhaize('Stoemp-classique-aux-poireaux-et-aux-carottes-avec-saucisse-de-campagne/r/32c22cd935964f8fa525c496b0ae2f9a') },
  { id: 'boulets', cat: 'belge', title: 'Boulets sauce lapin', slot: 'souper', t: 75, tags: ['congélo'], ing: ['Haché', 'Pain', 'Lait', 'Œufs', 'Persil', 'Oignon', 'Sirop de Liège', 'Bouquet garni', 'Clous de girofle', 'Bouillon', 'Frites'], src: delhaize('Boulets-sauce-lapin/r/7e7907d9550f48cb997bcfea94a1857e') },
  { id: 'chicons', cat: 'belge', title: 'Chicons au gratin classiques', slot: 'souper', t: 60, tags: [], ing: ['Chicons', 'Jambon', 'Gruyère râpé', 'Lait', 'Farine', 'Muscade'], src: delhaize('Chicons-au-gratin-classiques/r/R00048001') },
  { id: 'carbonnade', cat: 'belge', title: 'Carbonnades flamandes au pain d\'épices', slot: 'souper', t: 180, tags: ['congélo'], ing: ['Viande de bœuf à mijoter', 'Bière brune', 'Oignon', 'Moutarde', 'Pain d\'épices', 'Carottes', 'Bouillon', 'Bouquet garni'], src: delhaize('Carbonnades-flamandes-au-pain-d-epices/r/113d542960104866ad435e91c655f03b') },
  { id: 'vol-au-vent', cat: 'belge', title: 'Vol-au-vent express', slot: 'souper', t: 30, tags: ['rapide', 'congélo'], ing: ['Blanc de poulet', 'Boulettes', 'Champignons', 'Farine', 'Crème fraîche', 'Citron', 'Bouchées feuilletées'], src: delhaize('Vol-au-vent-express/r/R00024204') },
  { id: 'waterzooi', cat: 'belge', title: 'Waterzooi de poulet', slot: 'souper', t: 30, tags: ['rapide'], ing: ['Blanc de poulet', 'Pommes de terre', 'Crème fraîche', 'Bouillon', 'Persil'], src: delhaize('Waterzooi-de-poulet/r/R00010606') },
  { id: 'moules', cat: 'belge', title: 'Moules marinières et frites', slot: 'souper', t: 30, tags: [], ing: ['Moules', 'Échalote', 'Céleri', 'Vin blanc', 'Persil', 'Frites'], src: delhaize('Moules-marinieres/r/R00003834') },
  { id: 'hachis', cat: 'viande', title: 'Hachis parmentier', slot: 'souper', t: 60, tags: ['congélo'], ing: ['Haché', 'Pommes de terre', 'Lait', 'Tomates en dés', 'Oignon', 'Ail', 'Thym', 'Fromage râpé'], src: delhaize('Hachis-parmentier/r/3551676496064d7ea4b63c000ebcf808') },
  { id: 'curry-poulet', cat: 'viande', title: 'Curry de poulet aux pommes et aux carottes', slot: 'souper', t: 35, tags: ['congélo'], ing: ['Blanc de poulet', 'Pommes', 'Carottes', 'Curry en poudre', 'Lait de coco', 'Riz basmati'], src: delhaize('Curry-de-poulet-aux-pommes-et-aux-carottes/r/R00044418') },
  { id: 'saumon-papillote', cat: 'poisson', title: 'Papillotes de saumon à la caprese', slot: 'souper', t: 30, tags: [], ing: ['Saumon', 'Tomates', 'Mozzarella', 'Basilic', 'Riz'], src: delhaize('Papillotes-de-saumon-a-la-caprese/r/afc4432be8fe4d189c6facf49bad96f2') },
  { id: 'lasagnes', cat: 'pates', title: 'Lasagne classique', slot: 'souper', t: 60, tags: ['congélo'], ing: ['Feuilles de lasagne', 'Haché', 'Purée de tomates', 'Jambon', 'Fromage râpé', 'Échalote', 'Ail', 'Lait', 'Farine', 'Muscade'], src: delhaize('Lasagne-classique/r/1a1aa244935649078de93b138a80fa00') },
  { id: 'chili', cat: 'viande', title: 'Chili con carne facile', slot: 'souper', t: 40, tags: ['congélo'], ing: ['Haché', 'Oignon rouge', 'Haricots rouges', 'Tomates concassées', 'Maïs', 'Épices chili', 'Coriandre'], src: delhaize('Chili-con-carne-facile/r/R00056405') },
  { id: 'poulet-roti', cat: 'viande', title: 'Le poulet rôti parfait', slot: 'souper', t: 90, tags: [], ing: ['Poulet entier', 'Pommes de terre grenaille', 'Échalote', 'Épices poulet', 'Laurier', 'Romarin'], src: delhaize('Le-poulet-roti-parfait/r/f14f50288c8448c5bbcd44e12b7fb78b') },
  { id: 'risotto', cat: 'pates', title: 'Risotto aux champignons et au butternut', slot: 'souper', t: 40, tags: ['végé'], ing: ['Riz arborio', 'Champignons', 'Butternut', 'Parmesan', 'Vin blanc', 'Bouillon'], src: delhaize('Risotto-facile-aux-champignons-et-au-butternut/r/R00034633') },
  { id: 'cabillaud-epinards', cat: 'poisson', title: 'Loup de mer et purée aux épinards', slot: 'souper', t: 20, tags: ['rapide'], ing: ['Loup de mer', 'Purée aux épinards', 'Sauce mousseline'], src: delhaize('Loup-de-mer-et-puree-aux-epinards-en-20-minutes/r/R00028203') },
  { id: 'tartiflette', cat: 'viande', title: 'Tartiflette savoyarde', slot: 'souper', t: 60, tags: [], ing: ['Pommes de terre', 'Reblochon', 'Lardons', 'Vin blanc'], src: delhaize('Tartiflette-savoyarde/r/R00066606') },
  { id: 'fajitas', cat: 'sandwich', title: 'Fajitas au poulet', slot: 'souper', t: 25, tags: ['rapide'], ing: ['Gyros de poulet', 'Tortillas', 'Cheddar râpé', 'Avocat', 'Tomates', 'Salade', 'Yaourt grec'], src: delhaize('Fajitas-au-poulet/r/dd18b7f154ed4764b2a836d68ab35a84') },
  { id: 'wok', cat: 'pates', title: 'Nouilles sautées au poulet et au curry', slot: 'souper', t: 30, tags: [], ing: ['Cuisses de poulet', 'Nouilles', 'Shiitakés', 'Pois mange-tout', 'Poivrons', 'Carottes', 'Gingembre', 'Coriandre', 'Sauce soja', 'Curry en poudre'], src: delhaize('Nouilles-sautees-au-poulet-et-au-curry/r/R00037616') },
  { id: 'carbonara', cat: 'pates', title: 'Spaghetti alla carbonara', slot: 'souper', t: 20, tags: ['rapide'], ing: ['Spaghetti', 'Lardons', 'Œufs', 'Ail', 'Parmesan'], src: delhaize('Spaghetti-alla-carbonara/r/R00015008') },
  { id: 'ratatouille', cat: 'legumes', title: 'Ratatouille classique', slot: 'souper', t: 50, tags: ['congélo', 'végé'], ing: ['Aubergine', 'Courgettes', 'Poivrons', 'Tomates', 'Tomates en dés', 'Oignon', 'Ail', 'Herbes de Provence'], src: delhaize('Ratatouille-classique/r/627b05e0f638417b9a069ed80a485d2d') },
  { id: 'pain-viande', cat: 'viande', title: 'Pain de viande, haricots et purée', slot: 'souper', t: 25, tags: ['rapide'], ing: ['Pain de viande', 'Purée', 'Haricots verts surgelés', 'Edamame', 'Échalote', 'Moutarde'], src: delhaize('Pain-de-viande-haricots-et-puree-A-l-aise/r/R00039205') },
  { id: 'dahl', cat: 'viande', title: 'Dhal de lentilles au poulet rôti', slot: 'souper', t: 45, tags: ['congélo'], ing: ['Lentilles corail', 'Pilons de poulet', 'Tomates concassées', 'Lait de coco', 'Curry en poudre', 'Riz'], src: delhaize('Dhal-de-lentilles-au-poulet-roti-et-epices-indiennes/r/R00055613') },
  { id: 'gratin-pates', cat: 'belge', title: 'Macaronis jambon-fromage', slot: 'souper', t: 30, tags: ['rapide', 'congélo'], ing: ['Macaronis', 'Jambon', 'Lait', 'Farine', 'Fromage râpé', 'Muscade'], src: delhaize('Macaronis-jambon-fromage-Plat-National/r/R00018805') },
  { id: 'soupe-chili', cat: 'soupe', title: 'Soupe-repas au chili', slot: 'souper', t: 40, tags: ['congélo'], ing: ['Américain nature', 'Haricots rouges', 'Tomates', 'Oignon'], src: delhaize('Soupe-repas-au-chili/r/46a3966cc70047ed86337fe530486796') },
  { id: 'filet-pur', cat: 'viande', title: 'Côtelettes de porc, haricots verts et purée', slot: 'souper', t: 30, tags: ['rapide'], ing: ['Côtelettes de porc', 'Haricots verts', 'Échalote', 'Pommes de terre', 'Lait'], src: delhaize('Cotelettes-de-porc-Blackwell-haricots-verts-et-puree/r/R00021800') },
  { id: 'galettes', cat: 'oeufs', title: 'Crêpes à cheval (sarrasin, jambon, œuf)', slot: 'souper', t: 30, tags: [], ing: ['Farine de sarrasin', 'Jambon', 'Gruyère râpé', 'Œufs'], src: delhaize('Crepes-a-cheval/r/868f4b2921344e0386cc5ef0fe5eb587') },
  { id: 'scampis', cat: 'poisson', title: 'Pâtes aux scampis', slot: 'souper', t: 30, tags: ['rapide'], ing: ['Spirelli', 'Scampis', 'Mini poivrons', 'Asperges vertes', 'Champignons', 'Échalote', 'Ail', 'Citron vert', 'Basilic', 'Piment de Cayenne'], src: delhaize('Pates-aux-scampis/r/R00054200') },

  // ---------- Soupers rapides (30 min ou moins) ----------
  { id: 'pates-saumon', cat: 'poisson', title: 'Tagliatelles au saumon fumé', slot: 'souper', t: 20, tags: ['rapide'], ing: ['Tagliatelles', 'Saumon fumé', 'Crème fraîche', 'Aneth'], src: delhaize('Tagliatelles-au-saumon-fume/r/fcd8a4db5bd8442d891c5f11af7f4d54') },
  { id: 'quesadillas', cat: 'sandwich', title: 'Quesadillas au poulet, carottes et gouda', slot: 'souper', t: 25, tags: ['rapide'], ing: ['Tortillas', 'Blanc de poulet', 'Gouda', 'Carottes', 'Épices cajun'], src: delhaize('Quesadillas-au-poulet-carottes-et-gouda/r/R00055713') },
  { id: 'omelette-paysanne', cat: 'oeufs', title: 'Omelette aux pommes de terre et au chorizo', slot: 'souper', t: 25, tags: ['rapide'], ing: ['Œufs', 'Pommes de terre', 'Chorizo', 'Oignons jeunes'], src: delhaize('Omelette-aux-pommes-de-terre-et-au-chorizo/r/R00067415') },
  { id: 'nouilles-scampis', cat: 'poisson', title: 'Nouilles sautées aux crevettes', slot: 'souper', t: 25, tags: ['rapide'], ing: ['Linguine', 'Scampis', 'Brocolis', 'Champignons', 'Oignon', 'Ail', 'Sauce soja', 'Ketchup', 'Bouillon de poisson'], src: delhaize('Nouilles-sautees-aux-crevettes/r/d10a67f264c242b5b96674e397e511d3') },
  { id: 'burgers', cat: 'sandwich', title: 'Hamburger classique', slot: 'souper', t: 25, tags: ['rapide'], ing: ['Pains à burger', 'Hamburgers de bœuf', 'Cheddar', 'Tomates', 'Salade', 'Cornichons', 'Ketchup'], src: delhaize('Hamburger-classique/r/Klassieke-hamburger') },
  { id: 'curry-pois-chiches', cat: 'legumes', title: 'Curry de légumes aux pois chiches', slot: 'souper', t: 25, tags: ['rapide', 'végé'], ing: ['Pois chiches', 'Lait de coco', 'Épinards', 'Tomates cerises', 'Oignon', 'Gingembre', 'Curry en poudre', 'Yaourt nature', 'Coriandre'], src: delhaize('Curry-de-legumes-aux-pois-chiches/r/R00005204') },
  { id: 'pita-poulet', cat: 'sandwich', title: 'Pitas au poulet et aux poivrons', slot: 'souper', t: 25, tags: ['rapide'], ing: ['Pitas', 'Blanc de poulet', 'Poivrons', 'Yaourt nature', 'Salade'], src: delhaize('Pita-aux-poivrons/r/ab9c9a50d0bb458baace1bef8abfdfca') },
  { id: 'shakshuka', cat: 'oeufs', title: 'Shakshuka', slot: 'souper', t: 25, tags: ['rapide', 'végé'], ing: ['Œufs', 'Tomates cerises en boîte', 'Poivrons', 'Oignon', 'Edamame', 'Thym', 'Persil'], src: delhaize('Shakshuka/r/R00009820') },
  { id: 'pates-thon', cat: 'pates', title: 'Spaghetti au thon et aux tomates cerises', slot: 'souper', t: 25, tags: ['rapide'], ing: ['Spaghetti', 'Thon en boîte', 'Tomates cerises', 'Câpres', 'Basilic', 'Ail'], src: delhaize('Spaghetti-au-thon-et-aux-tomates-cerises/r/4d3011beb0d24a9d96719903a3e4e734') },
  { id: 'chili-sin-carne', cat: 'legumes', title: 'Chili sin carne en 20 minutes', slot: 'souper', t: 20, tags: ['rapide', 'végé', 'congélo'], ing: ['Haricots chili', 'Tomates en dés', 'Poivrons surgelés', 'Chips tortilla', 'Coriandre'], src: delhaize('Chili-sin-carne-a-l-aise-en-20-minutes/r/R00028200') }
];

// Toujours supposés à la maison : jamais signalés comme manquants.
window.BASE = ['Sel', 'Poivre', 'Huile', 'Huile d\'olive', 'Beurre', 'Eau', 'Sucre', 'Vinaigre'];

// Rayon par défaut des ingrédients courants (sinon « autre »).
window.RAYONS = [
  { id: 'fruits', label: 'Fruits et légumes' },
  { id: 'viande', label: 'Boucherie et poisson' },
  { id: 'frais', label: 'Frais et crèmerie' },
  { id: 'epicerie', label: 'Épicerie' },
  { id: 'surgeles', label: 'Surgelés' },
  { id: 'pain', label: 'Boulangerie' },
  { id: 'boissons', label: 'Boissons' },
  { id: 'bebe', label: 'Bébé' },
  { id: 'maison', label: 'Maison et hygiène' },
  { id: 'autre', label: 'Autre' }
];
window.RAYON_DE = {
  fruits: ['Échalote', 'Navets', 'Laurier', 'Pommes de terre grenaille', 'Roquette', 'Persil plat', 'Chou blanc', 'Chou rouge', 'Cerfeuil', 'Oignons jeunes', 'Radis', 'Coriandre', 'Romarin', 'Butternut', 'Shiitakés', 'Pois mange-tout', 'Gingembre', 'Mini poivrons', 'Asperges vertes', 'Citron vert', 'Aneth', 'Basilic', 'Salade', 'Tomates', 'Tomates cerises', 'Concombre', 'Avocat', 'Citron', 'Menthe', 'Persil', 'Ciboulette', 'Thym', 'Poireaux', 'Carottes', 'Pommes de terre', 'Oignon', 'Oignon rouge', 'Ail', 'Champignons', 'Haricots verts', 'Potiron', 'Courgettes', 'Aubergine', 'Poivrons', 'Brocolis', 'Épinards', 'Chicons', 'Céleri', 'Pommes', 'Bananes', 'Poires', 'Oranges', 'Fruits'],
  viande: ['Chorizo', 'Truite fumée', 'Crevettes', 'Gyros de poulet', 'Cuisses de poulet', 'Pain de viande', 'Pilons de poulet', 'Américain nature', 'Côtelettes de porc', 'Hamburgers de bœuf', 'Loup de mer', 'Escalopes de dinde', 'Saucisses de Francfort', 'Haché', 'Jambon', 'Lardons', 'Bacon', 'Blanc de poulet', 'Poulet entier', 'Saucisses', 'Boulettes', 'Viande de bœuf à mijoter', 'Filet de porc', 'Américain préparé', 'Saumon', 'Cabillaud', 'Moules', 'Scampis', 'Crevettes grises', 'Saumon fumé', 'Charcuterie'],
  frais: ['Maredsous', 'Gruyère râpé', 'Chèvre frais', 'Yaourt nature', 'Mozzarella râpée', 'Pâte feuilletée', 'Cheddar râpé', 'Yaourt grec', 'Gouda', 'Cheddar', 'Purée', 'Purée aux épinards', 'Œufs de truite', 'Tortellini', 'Fromage en tranches', 'Œufs', 'Lait', 'Crème fraîche', 'Fromage râpé', 'Mozzarella', 'Parmesan', 'Feta', 'Reblochon', 'Fromage à raclette', 'Yaourts', 'Sauce yaourt', 'Pâte brisée', 'Pâte à pizza', 'Gnocchis', 'Falafels', 'Pesto', 'Fromage'],
  epicerie: ['Muscade', 'Penne', 'Olives noires', 'Riz basmati', 'Spaghetti complets', 'Pignons de pin', 'Graines de courge', 'Tahini', 'Cumin', 'Coriandre moulue', 'Curcuma', 'Levure sèche', 'Origan', 'Sauce cocktail', 'Raisins secs', 'Ras-el-hanout', 'Harissa', 'Tomates en dés', 'Bouquet garni', 'Clous de girofle', 'Purée de tomates', 'Tomates concassées', 'Épices chili', 'Épices poulet', 'Herbes de Provence', 'Sauce mousseline', 'Macaronis', 'Farine de sarrasin', 'Spirelli', 'Piment de Cayenne', 'Épices cajun', 'Linguine', 'Ketchup', 'Bouillon de poisson', 'Tomates cerises en boîte', 'Haricots chili', 'Chips tortilla', 'Tagliatelles', 'Oignons frits', 'Purée en flocons', 'Épices kebab', 'Pâtes', 'Spaghetti', 'Riz', 'Riz arborio', 'Semoule', 'Nouilles', 'Feuilles de lasagne', 'Lentilles corail', 'Lentilles en boîte', 'Pois chiches', 'Haricots rouges', 'Maïs', 'Petits pois', 'Thon en boîte', 'Coulis de tomates', 'Tomates pelées', 'Lait de coco', 'Pâte de curry', 'Curry en poudre', 'Épices couscous', 'Épices fajitas', 'Bouillon', 'Farine', 'Chapelure', 'Mayonnaise', 'Moutarde', 'Sauce soja', 'Sirop de Liège', 'Câpres', 'Olives', 'Cornichons', 'Compote de pommes', 'Tortillas', 'Bouchées feuilletées', 'Galettes de sarrasin', 'Café', 'Thé', 'Céréales', 'Confiture', 'Choco'],
  surgeles: ['Edamame', 'Petits pois surgelés', 'Haricots verts surgelés', 'Poivrons surgelés', 'Légumes surgelés', 'Poisson pané', 'Frites', 'Glace'],
  pain: ['Pains à burger', 'Pains à hot-dog', 'Pain', 'Pain de mie', 'Pitas', 'Pain d\'épices', 'Pistolets'],
  boissons: ['Vin blanc', 'Bière brune', 'Eau pétillante', 'Jus d\'orange', 'Lait'],
  bebe: ['Lait en poudre', 'Langes', 'Lingettes', 'Petits pots'],
  maison: ['Papier toilette', 'Essuie-tout', 'Liquide vaisselle', 'Lessive', 'Sacs poubelle', 'Pastilles lave-vaisselle']
};
