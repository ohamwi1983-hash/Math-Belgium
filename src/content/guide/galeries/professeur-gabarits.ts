import type { Galerie } from '../types'

/**
 * Galerie des 23 gabarits de l'écran blanc (`/guide/professeur/galerie/gabarits`) : chacun posé sur une page blanche puis
 * PRÉ-REMPLI avec un exemple du cours (13/12/2026, demande du professeur : « sinon, on ne sait pas voir leur utilité »),
 * tapé case par case par l'interface réelle (`scripts/guide/scenes/galeries.mjs`, `EXEMPLES_GABARITS`) ; capture limitée au
 * gabarit. Chaque carte dit l'exemple montré (« Exemple : … »), calculs vérifiés. Noms et réglages recopiés de `src/lib/projection/gabarits.ts`
 * (`NOMS_GABARITS`, `GROUPES_MENU`) et du menu « Gabarit ▾ » (`ReglagesType` de `ObjetsPage.tsx`).
 */
const galerie: Galerie = {
  public: 'professeur',
  id: 'gabarits',
  titre: 'Les 23 gabarits de l’écran blanc',
  quoi: 'gabarits',
  domaine: 'projeter',
  intro:
    'Un gabarit est un tableau ou une figure vide, prêt à remplir avec la classe : vous touchez une case et vous tapez. Rien n’est calculé à votre place, sauf quelques aides annoncées : totaux du tableau à double entrée, probabilités du diagramme de Venn, polygone des effectifs cumulés, contrôle « Σ P = 1 ». Chaque image montre le gabarit pré-rempli avec un exemple du cours, tapé case par case comme devant la classe.',
  ouvrir: [
    'Pendant la projection, ouvrez l’**écran blanc** : touche [[B]].',
    'Touchez **Gabarit ▾** dans la petite barre en haut, puis choisissez un gabarit : ses réglages et un aperçu s’affichent à droite.',
    'Touchez **Poser sur la page**. Le gabarit se déplace, s’agrandit et se retire comme tout objet de la page.',
  ],
  note: 'Les gabarits suivent vos annotations : **annuler** (Ctrl+Z), **deux écrans**, **PowerPoint et PDF annotés**, gardés **pour chaque classe**.',
  filtres: ['Fonctions et algèbre', 'Statistique et probabilités', 'Géométrie et nombres', 'Autres'],
  rapport: 0.6,
  fiche: 'gabarits',
  cartes: [
    { capture: 'ga-gab-signes', nom: 'Tableau de signes', filtre: 'Fonctions et algèbre', texte: 'De 1 à 4 facteurs, de 1 à 4 valeurs qui annulent, la ligne du produit à cocher. Les cases hachurées attendent un signe. Exemple : (x + 3)(x − 1), nul en −3 et en 1, négatif entre les deux.' },
    { capture: 'ga-gab-variations', nom: 'Tableau de variations', filtre: 'Fonctions et algèbre', texte: 'De 1 à 4 intervalles ; ligne du signe de f′ et, en option, ligne du signe de f″ (concavité) avec un petit clavier ∪, ∩, « P.I. ». Exemple : f(x) = x² − 4x + 1, décroissante puis croissante, minimum −3 en 2.' },
    { capture: 'ga-gab-valeurs', nom: 'Tableau de valeurs', filtre: 'Fonctions et algèbre', texte: 'De 2 à 10 colonnes ; deux lignes (x, f) ou trois (x, f, g). Exemple : x² − 2x − 3 pour x de −1 à 3.' },
    { capture: 'ga-gab-horner', nom: 'Grille de Horner', filtre: 'Fonctions et algèbre', texte: 'Polynôme de degré 1 à 6 : coefficients, racine essayée, produits, sommes ; le reste est encadré. Exemple : 2x³ − 3x² − 3x + 2 divisé par x − 2 : reste 0, quotient 2x² + x − 1.' },
    { capture: 'ga-gab-composition', nom: 'Chaîne de composition', filtre: 'Fonctions et algèbre', texte: 'Deux machines g puis f (ou f puis g), trois en option, avec les cases des domaines. Exemple : g(x) = x − 1 puis f(x) = √x ; (f ∘ g)(x) = √(x − 1), sur [1 ; +∞[.' },
    { capture: 'ga-gab-dichotomie', nom: 'Tableau de dichotomie', filtre: 'Fonctions et algèbre', texte: 'De 1 à 12 étapes : a, b, m, f(m), signe, nouvel intervalle ; ligne « f(x) = … sur … » et colonne b − a en option. Exemple : x² − 2 = 0 sur [1 ; 2], quatre étapes vers √2 ≈ 1,414.' },
    { capture: 'ga-gab-statistique', nom: 'Tableau statistique', filtre: 'Statistique et probabilités', texte: 'Valeurs, effectifs, fréquences (cumulés en option), de 2 à 10 colonnes, à l’horizontale ou à la verticale. Exemple : nombre de frères et sœurs de 20 élèves.' },
    { capture: 'ga-gab-histogramme', nom: 'Histogramme / bâtons', filtre: 'Statistique et probabilités', texte: 'Les barres se dessinent à partir des effectifs tapés dans le tableau ; polygone des effectifs cumulés en option. Exemple : durée du trajet de 20 élèves (classes de 10 min), polygone des effectifs cumulés coché.' },
    { capture: 'ga-gab-deuxVariables', nom: 'Tableau à deux variables', filtre: 'Statistique et probabilités', texte: 'De 2 à 12 points (xᵢ ; yᵢ), colonnes xᵢ · yᵢ et xᵢ² au choix, ligne des sommes Σ. Exemple : heures de révision xᵢ et note yᵢ de cinq élèves, avec les sommes.' },
    { capture: 'ga-gab-moustaches', nom: 'Boîte à moustaches', filtre: 'Statistique et probabilités', texte: 'Min, Q₁, médiane, Q₃, max au-dessus d’un axe gradué ; la boîte se dessine dès que les cinq nombres sont tapés. Une ou deux séries. Exemple : notes sur 20 d’une classe, axe de 0 à 20.' },
    { capture: 'ga-gab-doubleEntree', nom: 'Tableau à double entrée', filtre: 'Statistique et probabilités', texte: 'De 2 à 6 lignes et colonnes ; les totaux sont calculés, écrits en gris et marqués « calculé ». Exemple : 25 élèves, fille ou garçon, sport ou non.' },
    { capture: 'ga-gab-loi', nom: 'Tableau de la loi de X', filtre: 'Statistique et probabilités', texte: 'Valeurs xᵢ et P(X = xᵢ), de 2 à 10 colonnes, et la case Σ ; contrôle « Σ P = 1 » en option. Exemple : gain à une roue de loterie, contrôle « Σ P = 1 » coché.' },
    { capture: 'ga-gab-arbre', nom: 'Arbre de probabilités', filtre: 'Statistique et probabilités', texte: 'De 2 à 4 niveaux, 2 ou 3 branches ; une case par probabilité et, en option, le produit au bout de chaque chemin. Exemple : P(A) = 0,3, puis B selon A ou non A ; les quatre produits font 1.' },
    { capture: 'ga-gab-venn', nom: 'Diagramme de Venn', filtre: 'Statistique et probabilités', texte: 'Deux ou trois ensembles dans l’univers Ω ; zones vides d’office. Vue « Probabilités » : chaque effectif tapé est divisé par N (fraction ou décimal). Exemple : 30 élèves ; effectifs tapés 12, 5, 8 et 5, montrés en vue « Probabilités ».' },
    { capture: 'ga-gab-pascal', nom: 'Triangle de Pascal', filtre: 'Statistique et probabilités', texte: 'De 1 à 10 lignes numérotées n = 0, 1, 2… ; une ligne mise en évidence en option. Exemple : lignes n = 0 à 5, la ligne n = 4 en évidence.' },
    { capture: 'ga-gab-multiplicatif', nom: 'Principe multiplicatif', filtre: 'Statistique et probabilités', texte: 'De 2 à 8 cases ; sous chacune, son nombre de choix, puis le produit. Exemple : codes de 3 chiffres tous différents, 10 × 9 × 8 = 720 (libellés des étapes cochés).' },
    { capture: 'ga-gab-droite', nom: 'Droite graduée', filtre: 'Géométrie et nombres', texte: 'Bornes et pas réglables ; intervalles gardés ou exclus, crochets ; jusqu’à trois droites l’une sous l’autre. Exemple : solutions de x² − x − 6 ≥ 0, soit ]−∞ ; −2] ∪ [3 ; +∞[.' },
    { capture: 'ga-gab-triangle', nom: 'Triangle annoté', filtre: 'Géométrie et nombres', texte: 'Acutangle, obtusangle ou rectangle : sommets, côtés et angles sont des cases dont les noms se changent. Exemple : triangle rectangle en A de côtés 3, 4 et 5 ; opposé et adjacent à l’angle B.' },
    { capture: 'ga-gab-cercle', nom: 'Cercle trigonométrique', filtre: 'Géométrie et nombres', texte: 'Graduations à 30° et 45° ; angle, cosinus, sinus, tangente et cotangente réglables ensuite à côté du cercle. Exemple : angle de 150°, valeurs exactes du cosinus et du sinus cochées.' },
    { capture: 'ga-gab-solutions', nom: 'Solutions sur le cercle', filtre: 'Géométrie et nombres', texte: 'sin x = sin α, cos x = cos α ou tan x = tan α : α tapé ou glissé, le second point est placé, les solutions restent à écrire. Exemple : sin x = 1/2, avec α = 30°.' },
    { capture: 'ga-gab-gauss', nom: 'Plan de Gauss', filtre: 'Géométrie et nombres', texte: 'Le point z = a + bi se place aux coordonnées tapées ; module, argument et conjugué en option, jamais calculés. Exemple : z = 2 + 2i, module 2√2 et argument 45° (arc coché).' },
    { capture: 'ga-gab-libre', nom: 'Tableau libre', filtre: 'Autres', texte: 'De 1 à 12 lignes et colonnes, première ligne et première colonne d’en-tête au choix. Exemple : sinus et cosinus de 30°, 45° et 60° (en-tête à gauche coché).' },
    { capture: 'ga-gab-cadre', nom: 'Cadre du cours', filtre: 'Autres', texte: 'Définition, propriété, méthode, attention ou exemple : les couleurs des encadrés du cours, avec le mot écrit. On y écrit comme dans une zone de texte : formules entre `$…$`, gras, ou ligne en « Formule ». Exemple : la définition d’une fonction croissante.' },
  ],
  voirAussi: [
    { lien: '/guide/professeur/galerie/fonds', libelle: 'Les fonds de la page blanche', icone: 'ecran', ton: 'accent' },
    { lien: '/guide/professeur/galerie/instruments', libelle: 'Les instruments de la projection', icone: 'crayon', ton: 'accent' },
    { lien: '/guide/professeur/gabarits', libelle: 'Fiche « Utiliser un gabarit »', icone: 'fiche', ton: 'plan' },
  ],
}

export default galerie
