import type { Galerie } from '../types'

/**
 * Galerie des instruments de la projection (`/guide/professeur/galerie/instruments`) : chacun montré EN SERVICE sur la
 * même diapo (« L'essentiel » de 4e « Étudier une parabole »). Libellés recopiés de `BarreOutils.tsx`, `Pastilles.tsx`
 * (`COULEURS_STYLO`, `COULEURS_FLUO`, `EPAISSEURS`), `lib/projection/posees.ts` (`NOMS_FORMES`), `Posees.tsx`, `Copier.tsx`.
 */
const galerie: Galerie = {
  public: 'professeur',
  id: 'instruments',
  titre: 'Les instruments de la projection',
  quoi: 'instruments',
  domaine: 'projeter',
  intro:
    'La barre du bas de la projection rassemble vos outils : stylo, surligneur, formes, texte, équerre, compas, calculatrice… Chaque image montre un outil en service sur la même diapo. Tout s’annule (Ctrl+Z), se voit sur les deux écrans et part dans le PowerPoint ou le PDF annoté.',
  ouvrir: [
    'Pendant la projection, bougez la souris (ou touchez l’écran) : la **barre du bas** apparaît.',
    'Touchez un outil, ou sa touche : [[S]] stylo, [[H]] surligneur, [[T]] texte, [[Q]] équerre, [[C]] compas, [[K]] calculatrice, [[X]] copier.',
    'La pastille du stylo, en bas à gauche, ouvre la **palette** : couleurs, épaisseurs, gomme, formes, nuancier.',
  ],
  filtres: ['Écrire', 'Tracer', 'Calculer et montrer'],
  rapport: 0.5625,
  fiche: 'instruments',
  cartes: [
    { capture: 'ga-ins-stylo', nom: 'Stylo — cinq couleurs', filtre: 'Écrire', texte: 'Rouge, bleu, vert, noir, jaune : un trait de chaque, palette ouverte.' },
    { capture: 'ga-ins-surligneur', nom: 'Surligneur — quatre couleurs', filtre: 'Écrire', texte: 'Jaune, vert, rose, bleu, posés en transparence : le texte reste lisible dessous.' },
    { capture: 'ga-ins-epaisseurs', nom: 'Trois épaisseurs', filtre: 'Écrire', texte: 'Trait fin, moyen, épais ; elles valent aussi pour le compas et les formes.' },
    { capture: 'ga-ins-nuancier', nom: 'Nuancier', filtre: 'Écrire', texte: 'Une grille de teintes pour le stylo ou le fluo, et un réglage fin (teinte, clarté) ; « Prendre cette couleur » l’ajoute à la palette.' },
    { capture: 'ga-ins-gomme', nom: 'Gomme', filtre: 'Écrire', texte: 'Elle efface ce qu’elle touche (ici, le milieu du second trait) ; à côté, annuler, rétablir et « Tout effacer sur cette page ».' },
    { capture: 'ga-ins-texte', nom: 'Texte ou formule', filtre: 'Écrire', texte: 'Tapez une phrase (formules entre $…$) ou une formule : aperçu en direct, couleur, taille, police, page des symboles (αβ…) ; « Poser ».' },
    { capture: 'ga-ins-formes', nom: 'Formes', filtre: 'Tracer', texte: 'Trait droit, flèche, rectangle, ellipse, posés au glisser ; Maj (ou le bouton) donne carré, cercle, angle de 45°.' },
    { capture: 'ga-ins-equerre', nom: 'Équerre', filtre: 'Tracer', texte: 'Une équerre Aristo transparente : hypoténuse graduée et rapporteur ; elle se déplace et tourne, le stylo la suit.' },
    { capture: 'ga-ins-compas', nom: 'Compas', filtre: 'Tracer', texte: 'Pointe, écartement, puis l’arc ; le rayon s’affiche (en carreaux sur un quadrillage).' },
    { capture: 'ga-ins-calculatrice', nom: 'Calculatrice', filtre: 'Calculer et montrer', texte: 'Calculs exacts ou approchés, degrés ou radians ; « Épingler le résultat » le laisse sur la diapo.' },
    { capture: 'ga-ins-copier', nom: 'Copier un morceau', filtre: 'Calculer et montrer', texte: 'Entourez une partie de la diapo (rectangle ou lasso), puis « Coller sur une page blanche » ou « Copier ».' },
    { capture: 'ga-ins-minuteur', nom: 'Minuteur', filtre: 'Calculer et montrer', texte: '1, 2, 3, 5 ou 10 minutes : le temps qui reste s’affiche en haut de la diapo, visible de la classe.' },
  ],
  voirAussi: [
    { lien: '/guide/professeur/galerie/gabarits', libelle: 'Les 23 gabarits de l’écran blanc', icone: 'tableau', ton: 'accent' },
    { lien: '/guide/professeur/galerie/fonds', libelle: 'Les fonds de la page blanche', icone: 'ecran', ton: 'accent' },
    { lien: '/guide/professeur/instruments', libelle: 'Fiche « Écrire et utiliser les instruments »', icone: 'fiche', ton: 'plan' },
  ],
}

export default galerie
