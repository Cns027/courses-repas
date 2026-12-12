// Idées de repas fournies avec l'app. slot : 'diner' (midi), 'souper' (soir) ou 'tous'.
// t : minutes de préparation environ. tags : rapide (20 min ou moins), congélo (se congèle bien), végé.
// Les ingrédients de base (sel, poivre, huile, beurre, eau…) ne sont pas listés : voir BASE.
window.IDEES = [
  // ---------- Dîners (midi) ----------
  { id: 'croque', title: 'Croque-monsieur et salade', slot: 'diner', t: 15, tags: ['rapide'], ing: ['Pain de mie', 'Jambon', 'Fromage râpé', 'Salade'] },
  { id: 'quiche-lorraine', title: 'Quiche lorraine', slot: 'tous', t: 45, tags: ['congélo'], ing: ['Pâte brisée', 'Lardons', 'Œufs', 'Crème fraîche', 'Fromage râpé'] },
  { id: 'salade-pates', title: 'Salade de pâtes thon et tomates', slot: 'diner', t: 20, tags: ['rapide'], ing: ['Pâtes', 'Thon en boîte', 'Tomates', 'Maïs', 'Mayonnaise'] },
  { id: 'wraps-poulet', title: 'Wraps au poulet', slot: 'diner', t: 20, tags: ['rapide'], ing: ['Tortillas', 'Blanc de poulet', 'Salade', 'Tomates', 'Fromage râpé', 'Sauce yaourt'] },
  { id: 'soupe-tartines', title: 'Potage aux légumes et tartines', slot: 'diner', t: 35, tags: ['congélo', 'végé'], ing: ['Poireaux', 'Carottes', 'Pommes de terre', 'Oignon', 'Bouillon', 'Pain'] },
  { id: 'omelette', title: 'Omelette aux champignons', slot: 'diner', t: 15, tags: ['rapide', 'végé'], ing: ['Œufs', 'Champignons', 'Fromage râpé', 'Salade'] },
  { id: 'nicoise', title: 'Salade niçoise', slot: 'diner', t: 20, tags: ['rapide'], ing: ['Salade', 'Thon en boîte', 'Œufs', 'Tomates', 'Haricots verts', 'Olives', 'Pommes de terre'] },
  { id: 'bowl-thon', title: 'Bowl riz, thon et avocat', slot: 'diner', t: 20, tags: ['rapide'], ing: ['Riz', 'Thon en boîte', 'Avocat', 'Concombre', 'Maïs', 'Sauce soja'] },
  { id: 'tartines-avocat', title: 'Tartines avocat et œuf', slot: 'diner', t: 10, tags: ['rapide', 'végé'], ing: ['Pain', 'Avocat', 'Œufs', 'Citron'] },
  { id: 'pates-pesto', title: 'Pâtes au pesto et tomates cerises', slot: 'tous', t: 15, tags: ['rapide', 'végé'], ing: ['Pâtes', 'Pesto', 'Tomates cerises', 'Parmesan'] },
  { id: 'taboule', title: 'Taboulé et poulet froid', slot: 'diner', t: 20, tags: ['rapide'], ing: ['Semoule', 'Tomates', 'Concombre', 'Menthe', 'Citron', 'Blanc de poulet'] },
  { id: 'pita-falafel', title: 'Pitas falafels et crudités', slot: 'diner', t: 20, tags: ['rapide', 'végé'], ing: ['Pitas', 'Falafels', 'Salade', 'Tomates', 'Concombre', 'Sauce yaourt'] },
  { id: 'salade-lentilles', title: 'Salade de lentilles et feta', slot: 'diner', t: 15, tags: ['rapide', 'végé'], ing: ['Lentilles en boîte', 'Feta', 'Tomates', 'Oignon rouge', 'Persil'] },
  { id: 'club', title: 'Club sandwich poulet', slot: 'diner', t: 15, tags: ['rapide'], ing: ['Pain de mie', 'Blanc de poulet', 'Bacon', 'Salade', 'Tomates', 'Mayonnaise'] },
  { id: 'veloute-potiron', title: 'Velouté de potiron et croûtons', slot: 'diner', t: 35, tags: ['congélo', 'végé'], ing: ['Potiron', 'Oignon', 'Pommes de terre', 'Bouillon', 'Crème fraîche', 'Pain'] },
  { id: 'oeufs-saumon', title: 'Œufs brouillés au saumon fumé', slot: 'diner', t: 10, tags: ['rapide'], ing: ['Œufs', 'Saumon fumé', 'Pain', 'Ciboulette'] },
  { id: 'riz-cantonais', title: 'Riz cantonais (avec les restes)', slot: 'diner', t: 20, tags: ['rapide'], ing: ['Riz', 'Œufs', 'Jambon', 'Petits pois', 'Sauce soja'] },
  { id: 'pizza', title: 'Pizza maison', slot: 'tous', t: 30, tags: [], ing: ['Pâte à pizza', 'Coulis de tomates', 'Mozzarella', 'Jambon', 'Champignons'] },
  { id: 'americain', title: 'Américain préparé et frites', slot: 'diner', t: 25, tags: [], ing: ['Américain préparé', 'Frites', 'Salade', 'Câpres'] },
  { id: 'tomates-crevettes', title: 'Tomates-crevettes', slot: 'diner', t: 20, tags: ['rapide'], ing: ['Tomates', 'Crevettes grises', 'Mayonnaise', 'Salade', 'Pain'] },
  { id: 'quiche-poireaux', title: 'Quiche aux poireaux', slot: 'tous', t: 50, tags: ['congélo', 'végé'], ing: ['Pâte brisée', 'Poireaux', 'Œufs', 'Crème fraîche', 'Fromage râpé'] },
  { id: 'couscous-legumes', title: 'Couscous de légumes', slot: 'tous', t: 40, tags: ['congélo', 'végé'], ing: ['Semoule', 'Courgettes', 'Carottes', 'Pois chiches', 'Oignon', 'Bouillon', 'Épices couscous'] },
  { id: 'croque-veggie', title: 'Croques tomate-mozzarella', slot: 'diner', t: 15, tags: ['rapide', 'végé'], ing: ['Pain de mie', 'Mozzarella', 'Tomates', 'Pesto'] },
  { id: 'gnocchis', title: 'Gnocchis poêlés, épinards et parmesan', slot: 'diner', t: 15, tags: ['rapide', 'végé'], ing: ['Gnocchis', 'Épinards', 'Parmesan', 'Ail'] },

  // ---------- Soupers (soir) ----------
  { id: 'bolo', title: 'Spaghetti bolognaise', slot: 'souper', t: 40, tags: ['congélo'], ing: ['Spaghetti', 'Haché', 'Coulis de tomates', 'Oignon', 'Carottes', 'Ail', 'Fromage râpé'] },
  { id: 'stoemp', title: 'Stoemp carottes et saucisses', slot: 'souper', t: 35, tags: [], ing: ['Pommes de terre', 'Carottes', 'Oignon', 'Saucisses', 'Lait'] },
  { id: 'boulets', title: 'Boulets sauce lapin et frites', slot: 'souper', t: 60, tags: ['congélo'], ing: ['Haché', 'Oignon', 'Sirop de Liège', 'Bière brune', 'Œufs', 'Chapelure', 'Frites'] },
  { id: 'chicons', title: 'Chicons au gratin', slot: 'souper', t: 60, tags: [], ing: ['Chicons', 'Jambon', 'Lait', 'Farine', 'Fromage râpé', 'Pommes de terre'] },
  { id: 'carbonnade', title: 'Carbonnade flamande', slot: 'souper', t: 150, tags: ['congélo'], ing: ['Viande de bœuf à mijoter', 'Oignon', 'Bière brune', 'Pain d\'épices', 'Moutarde', 'Frites'] },
  { id: 'vol-au-vent', title: 'Vol-au-vent', slot: 'souper', t: 50, tags: ['congélo'], ing: ['Blanc de poulet', 'Champignons', 'Boulettes', 'Bouillon', 'Farine', 'Crème fraîche', 'Bouchées feuilletées'] },
  { id: 'waterzooi', title: 'Waterzooi de poulet', slot: 'souper', t: 50, tags: [], ing: ['Blanc de poulet', 'Poireaux', 'Carottes', 'Céleri', 'Pommes de terre', 'Bouillon', 'Crème fraîche'] },
  { id: 'moules', title: 'Moules-frites', slot: 'souper', t: 30, tags: [], ing: ['Moules', 'Céleri', 'Oignon', 'Frites'] },
  { id: 'hachis', title: 'Hachis parmentier', slot: 'souper', t: 50, tags: ['congélo'], ing: ['Haché', 'Pommes de terre', 'Oignon', 'Lait', 'Fromage râpé'] },
  { id: 'curry-poulet', title: 'Curry de poulet au lait de coco', slot: 'souper', t: 30, tags: ['congélo'], ing: ['Blanc de poulet', 'Lait de coco', 'Pâte de curry', 'Oignon', 'Poivrons', 'Riz'] },
  { id: 'saumon-papillote', title: 'Saumon en papillote, riz et brocolis', slot: 'souper', t: 25, tags: [], ing: ['Saumon', 'Citron', 'Brocolis', 'Riz'] },
  { id: 'lasagnes', title: 'Lasagnes', slot: 'souper', t: 75, tags: ['congélo'], ing: ['Feuilles de lasagne', 'Haché', 'Coulis de tomates', 'Oignon', 'Lait', 'Farine', 'Fromage râpé'] },
  { id: 'chili', title: 'Chili con carne', slot: 'souper', t: 45, tags: ['congélo'], ing: ['Haché', 'Haricots rouges', 'Tomates pelées', 'Oignon', 'Poivrons', 'Maïs', 'Riz'] },
  { id: 'poulet-roti', title: 'Poulet rôti et pommes de terre au four', slot: 'souper', t: 75, tags: [], ing: ['Poulet entier', 'Pommes de terre', 'Ail', 'Thym', 'Salade'] },
  { id: 'risotto', title: 'Risotto aux champignons', slot: 'souper', t: 35, tags: ['végé'], ing: ['Riz arborio', 'Champignons', 'Oignon', 'Bouillon', 'Parmesan'] },
  { id: 'cabillaud-epinards', title: 'Cabillaud, purée et épinards', slot: 'souper', t: 30, tags: [], ing: ['Cabillaud', 'Pommes de terre', 'Épinards', 'Lait', 'Citron'] },
  { id: 'tartiflette', title: 'Tartiflette', slot: 'souper', t: 50, tags: [], ing: ['Pommes de terre', 'Reblochon', 'Lardons', 'Oignon', 'Crème fraîche'] },
  { id: 'fajitas', title: 'Fajitas au poulet', slot: 'souper', t: 25, tags: [], ing: ['Tortillas', 'Blanc de poulet', 'Poivrons', 'Oignon', 'Épices fajitas', 'Crème fraîche', 'Fromage râpé'] },
  { id: 'wok', title: 'Wok de nouilles, légumes et poulet', slot: 'souper', t: 20, tags: ['rapide'], ing: ['Nouilles', 'Blanc de poulet', 'Poivrons', 'Carottes', 'Courgettes', 'Sauce soja'] },
  { id: 'carbonara', title: 'Pâtes carbonara', slot: 'souper', t: 20, tags: ['rapide'], ing: ['Spaghetti', 'Lardons', 'Œufs', 'Parmesan'] },
  { id: 'ratatouille', title: 'Ratatouille, riz et œuf', slot: 'souper', t: 45, tags: ['congélo', 'végé'], ing: ['Courgettes', 'Aubergine', 'Poivrons', 'Tomates', 'Oignon', 'Riz', 'Œufs'] },
  { id: 'pain-viande', title: 'Pain de viande, purée et compote', slot: 'souper', t: 70, tags: ['congélo'], ing: ['Haché', 'Œufs', 'Chapelure', 'Oignon', 'Pommes de terre', 'Compote de pommes'] },
  { id: 'dahl', title: 'Dahl de lentilles corail', slot: 'souper', t: 30, tags: ['congélo', 'végé'], ing: ['Lentilles corail', 'Lait de coco', 'Tomates pelées', 'Oignon', 'Curry en poudre', 'Riz'] },
  { id: 'raclette', title: 'Raclette', slot: 'souper', t: 15, tags: [], ing: ['Fromage à raclette', 'Pommes de terre', 'Charcuterie', 'Cornichons'] },
  { id: 'saucisse-compote', title: 'Saucisse, compote et purée', slot: 'souper', t: 30, tags: [], ing: ['Saucisses', 'Pommes de terre', 'Compote de pommes', 'Lait'] },
  { id: 'gratin-pates', title: 'Gratin de pâtes jambon-fromage', slot: 'souper', t: 35, tags: ['congélo'], ing: ['Pâtes', 'Jambon', 'Lait', 'Farine', 'Fromage râpé'] },
  { id: 'soupe-croque', title: 'Soupe tomate et croques', slot: 'souper', t: 25, tags: [], ing: ['Tomates pelées', 'Oignon', 'Bouillon', 'Pain de mie', 'Jambon', 'Fromage râpé'] },
  { id: 'filet-pur', title: 'Filet de porc, haricots et pommes de terre', slot: 'souper', t: 35, tags: [], ing: ['Filet de porc', 'Haricots verts', 'Pommes de terre', 'Moutarde'] },
  { id: 'galettes', title: 'Galettes jambon-œuf-fromage', slot: 'souper', t: 25, tags: [], ing: ['Galettes de sarrasin', 'Jambon', 'Œufs', 'Fromage râpé', 'Salade'] },
  { id: 'scampis', title: 'Scampis à l\'ail et riz', slot: 'souper', t: 20, tags: ['rapide'], ing: ['Scampis', 'Ail', 'Crème fraîche', 'Persil', 'Riz'] },
  { id: 'poelee-legumes', title: 'Poêlée de légumes et œufs au plat', slot: 'souper', t: 20, tags: ['rapide', 'végé'], ing: ['Courgettes', 'Poivrons', 'Champignons', 'Oignon', 'Œufs', 'Pain'] },

  // ---------- Soupers rapides (20 min ou moins) ----------
  { id: 'pates-saumon', title: 'Tagliatelles au saumon fumé et citron', slot: 'souper', t: 15, tags: ['rapide'], ing: ['Tagliatelles', 'Saumon fumé', 'Crème fraîche', 'Citron'] },
  { id: 'quesadillas', title: 'Quesadillas poulet-fromage', slot: 'souper', t: 15, tags: ['rapide'], ing: ['Tortillas', 'Blanc de poulet', 'Fromage râpé', 'Poivrons', 'Maïs'] },
  { id: 'omelette-paysanne', title: 'Omelette paysanne (pommes de terre, lardons)', slot: 'souper', t: 20, tags: ['rapide'], ing: ['Œufs', 'Pommes de terre', 'Lardons', 'Oignon', 'Salade'] },
  { id: 'nouilles-scampis', title: 'Nouilles sautées aux scampis et brocolis', slot: 'souper', t: 15, tags: ['rapide'], ing: ['Nouilles', 'Scampis', 'Brocolis', 'Sauce soja', 'Ail'] },
  { id: 'tortellini', title: 'Tortellini sauce tomate et parmesan', slot: 'souper', t: 12, tags: ['rapide', 'végé'], ing: ['Tortellini', 'Coulis de tomates', 'Parmesan'] },
  { id: 'burgers', title: 'Burgers maison', slot: 'souper', t: 20, tags: ['rapide'], ing: ['Pains à burger', 'Haché', 'Fromage en tranches', 'Salade', 'Tomates', 'Oignon'] },
  { id: 'hot-dogs', title: 'Hot-dogs et crudités', slot: 'souper', t: 15, tags: ['rapide'], ing: ['Pains à hot-dog', 'Saucisses de Francfort', 'Oignons frits', 'Moutarde', 'Cornichons', 'Carottes'] },
  { id: 'riz-frit-poulet', title: 'Riz frit au poulet et légumes', slot: 'souper', t: 20, tags: ['rapide'], ing: ['Riz', 'Blanc de poulet', 'Légumes surgelés', 'Œufs', 'Sauce soja'] },
  { id: 'pates-brocolis', title: 'Pâtes brocolis, ail et parmesan', slot: 'souper', t: 15, tags: ['rapide', 'végé'], ing: ['Pâtes', 'Brocolis', 'Ail', 'Parmesan'] },
  { id: 'saumon-couscous', title: 'Saumon poêlé, semoule et courgettes', slot: 'souper', t: 20, tags: ['rapide'], ing: ['Saumon', 'Semoule', 'Courgettes', 'Citron'] },
  { id: 'dinde-creme', title: 'Escalopes de dinde à la crème et champignons, riz', slot: 'souper', t: 20, tags: ['rapide'], ing: ['Escalopes de dinde', 'Champignons', 'Crème fraîche', 'Riz'] },
  { id: 'gnocchis-tomate', title: 'Gnocchis tomate-mozzarella au four', slot: 'souper', t: 20, tags: ['rapide', 'végé'], ing: ['Gnocchis', 'Coulis de tomates', 'Mozzarella', 'Basilic'] },
  { id: 'poisson-pane', title: 'Poisson pané, purée et petits pois', slot: 'souper', t: 15, tags: ['rapide'], ing: ['Poisson pané', 'Purée en flocons', 'Lait', 'Petits pois'] },
  { id: 'curry-pois-chiches', title: 'Curry express de pois chiches et épinards', slot: 'souper', t: 20, tags: ['rapide', 'végé'], ing: ['Pois chiches', 'Lait de coco', 'Pâte de curry', 'Épinards', 'Riz'] },
  { id: 'pita-poulet', title: 'Pitas au poulet façon kebab', slot: 'souper', t: 20, tags: ['rapide'], ing: ['Pitas', 'Blanc de poulet', 'Épices kebab', 'Salade', 'Tomates', 'Oignon rouge', 'Sauce yaourt'] },
  { id: 'shakshuka', title: 'Shakshuka (œufs à la tomate et poivrons)', slot: 'souper', t: 20, tags: ['rapide', 'végé'], ing: ['Œufs', 'Tomates pelées', 'Poivrons', 'Oignon', 'Pain'] },
  { id: 'pates-thon', title: 'Pâtes thon-tomate', slot: 'souper', t: 15, tags: ['rapide'], ing: ['Pâtes', 'Thon en boîte', 'Coulis de tomates', 'Oignon', 'Fromage râpé'] },
  { id: 'croque-madame', title: 'Croque-madame et salade', slot: 'souper', t: 15, tags: ['rapide'], ing: ['Pain de mie', 'Jambon', 'Fromage râpé', 'Œufs', 'Salade'] },
  { id: 'tartines-gratinees', title: 'Tartines gratinées champignons-jambon', slot: 'souper', t: 15, tags: ['rapide'], ing: ['Pain', 'Champignons', 'Jambon', 'Fromage râpé', 'Salade'] },
  { id: 'chili-sin-carne', title: 'Chili sin carne express', slot: 'souper', t: 20, tags: ['rapide', 'végé', 'congélo'], ing: ['Haricots rouges', 'Maïs', 'Tomates pelées', 'Oignon', 'Épices fajitas', 'Riz'] }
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
  fruits: ['Basilic', 'Salade', 'Tomates', 'Tomates cerises', 'Concombre', 'Avocat', 'Citron', 'Menthe', 'Persil', 'Ciboulette', 'Thym', 'Poireaux', 'Carottes', 'Pommes de terre', 'Oignon', 'Oignon rouge', 'Ail', 'Champignons', 'Haricots verts', 'Potiron', 'Courgettes', 'Aubergine', 'Poivrons', 'Brocolis', 'Épinards', 'Chicons', 'Céleri', 'Pommes', 'Bananes', 'Poires', 'Oranges', 'Fruits'],
  viande: ['Escalopes de dinde', 'Saucisses de Francfort', 'Haché', 'Jambon', 'Lardons', 'Bacon', 'Blanc de poulet', 'Poulet entier', 'Saucisses', 'Boulettes', 'Viande de bœuf à mijoter', 'Filet de porc', 'Américain préparé', 'Saumon', 'Cabillaud', 'Moules', 'Scampis', 'Crevettes grises', 'Saumon fumé', 'Charcuterie'],
  frais: ['Tortellini', 'Fromage en tranches', 'Œufs', 'Lait', 'Crème fraîche', 'Fromage râpé', 'Mozzarella', 'Parmesan', 'Feta', 'Reblochon', 'Fromage à raclette', 'Yaourts', 'Sauce yaourt', 'Pâte brisée', 'Pâte à pizza', 'Gnocchis', 'Falafels', 'Pesto', 'Fromage'],
  epicerie: ['Tagliatelles', 'Oignons frits', 'Purée en flocons', 'Épices kebab', 'Pâtes', 'Spaghetti', 'Riz', 'Riz arborio', 'Semoule', 'Nouilles', 'Feuilles de lasagne', 'Lentilles corail', 'Lentilles en boîte', 'Pois chiches', 'Haricots rouges', 'Maïs', 'Petits pois', 'Thon en boîte', 'Coulis de tomates', 'Tomates pelées', 'Lait de coco', 'Pâte de curry', 'Curry en poudre', 'Épices couscous', 'Épices fajitas', 'Bouillon', 'Farine', 'Chapelure', 'Mayonnaise', 'Moutarde', 'Sauce soja', 'Sirop de Liège', 'Câpres', 'Olives', 'Cornichons', 'Compote de pommes', 'Tortillas', 'Bouchées feuilletées', 'Galettes de sarrasin', 'Café', 'Thé', 'Céréales', 'Confiture', 'Choco'],
  surgeles: ['Légumes surgelés', 'Poisson pané', 'Frites', 'Glace'],
  pain: ['Pains à burger', 'Pains à hot-dog', 'Pain', 'Pain de mie', 'Pitas', 'Pain d\'épices', 'Pistolets'],
  boissons: ['Bière brune', 'Eau pétillante', 'Jus d\'orange', 'Lait'],
  bebe: ['Lait en poudre', 'Langes', 'Lingettes', 'Petits pots'],
  maison: ['Papier toilette', 'Essuie-tout', 'Liquide vaisselle', 'Lessive', 'Sacs poubelle', 'Pastilles lave-vaisselle']
};
