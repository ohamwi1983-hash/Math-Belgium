import type { Galerie } from '../types'

/**
 * Galerie élève « Lire plus facilement » (`/guide/eleve/galerie/lecture`) : chaque réglage du panneau « Aa » montré
 * APPLIQUÉ sur la même page du cours (5e (4h) « Suites », point 1, sur téléphone). Noms recopiés de
 * `lib/reglagesLecture.ts` (`PREREGLAGES`) et de `components/lecture/PanneauLecture.tsx`. Tutoiement, français facile.
 */
const galerie: Galerie = {
  public: 'eleve',
  id: 'lecture',
  titre: 'Lire plus facilement : chaque réglage en image',
  quoi: 'réglages',
  domaine: 'lire',
  intro:
    'Le bouton « Aa » change la façon dont le cours s’affiche. Ici, la même page du cours, avec un seul réglage à chaque fois. Choisis ce qui t’aide. Tout reste sur ton téléphone.',
  ouvrir: [
    'Ouvre un point du cours.',
    'Touche **Aa** en haut de l’écran.',
    'Choisis un réglage dans **Texte**, **Couleurs** ou **Aides**. La page change tout de suite.',
  ],
  filtres: ['En un clic', 'Police', 'Couleurs', 'Aides'],
  rapport: 1.7,
  telephone: true,
  fiche: 'lire-facilement',
  cartes: [
    { capture: 'ga-lec-site', nom: 'Réglage du site', filtre: 'En un clic', texte: 'La page comme tout le monde la voit, avec la police Andika.' },
    { capture: 'ga-lec-confort', nom: 'Lecture confortable', filtre: 'En un clic', texte: 'Un peu plus grand, plus aéré.' },
    { capture: 'ga-lec-dys', nom: 'Dys', filtre: 'En un clic', texte: 'Police Atkinson, lignes courtes, très aéré.' },
    { capture: 'ga-lec-grand', nom: 'Grand texte', filtre: 'En un clic', texte: 'Le texte bien plus grand : 145 %.' },
    { capture: 'ga-lec-site', nom: 'Andika', filtre: 'Police', texte: 'La police du site. Les lettres I, l et 1 sont bien différentes.' },
    { capture: 'ga-lec-atkinson', nom: 'Atkinson Hyperlegible', filtre: 'Police', texte: 'Faite pour bien voir les lettres. C’est aussi la police des feuilles « version aménagée ».' },
    { capture: 'ga-lec-opendyslexic', nom: 'OpenDyslexic', filtre: 'Police', texte: 'Des lettres plus lourdes en bas. Certains élèves s’y sentent mieux.' },
    { capture: 'ga-lec-site', nom: 'Clair', filtre: 'Couleurs', texte: 'Le thème clair. « Auto » suit le réglage de ton téléphone.' },
    { capture: 'ga-lec-sombre', nom: 'Sombre', filtre: 'Couleurs', texte: 'Texte clair sur fond sombre. Moins de lumière le soir.' },
    { capture: 'ga-lec-creme', nom: 'Crème', filtre: 'Couleurs', texte: 'Un fond crème, plus doux que le blanc.' },
    { capture: 'ga-lec-contraste', nom: 'Contraste élevé', filtre: 'Couleurs', texte: 'Noir sur blanc, traits épais, liens soulignés.' },
    { capture: 'ga-lec-regle', nom: 'Règle', filtre: 'Aides', texte: 'Une bande claire suit la ligne que tu lis. Elle suit ton doigt.' },
    { capture: 'ga-lec-masque', nom: 'Masque', filtre: 'Aides', texte: 'Le reste de l’écran est assombri. Seules tes lignes restent claires.' },
    { capture: 'ga-lec-unbloc', nom: 'Un bloc à la fois', filtre: 'Aides', texte: 'Le bloc en cours est net et entouré. Les autres pâlissent. « Bloc suivant » pour avancer.' },
    { capture: 'ga-lec-guides', nom: 'Exemples résolus guidés', filtre: 'Aides', texte: 'Déjà activé. L’étape en cours est entourée. « Écouter l’étape » la lit.' },
    { capture: 'ga-lec-loupe', nom: 'Agrandir les formules au toucher', filtre: 'Aides', texte: 'Touche une formule : elle s’ouvre en grand. Tu lis aussi comment elle se dit.' },
    { capture: 'ga-lec-signes', nom: 'Plus d’air autour des signes', filtre: 'Aides', texte: 'Un peu plus d’espace autour de =, +, − et ×.' },
    { capture: 'ga-lec-correspondances', nom: 'Couleurs et soulignés qui se correspondent', filtre: 'Aides', texte: 'Dans quelques exemples, ce qu’on remplace garde la même couleur et le même trait.' },
    { capture: 'ga-lec-voix', nom: 'Lecture à voix haute', filtre: 'Aides', texte: '« Écouter le point » lit la page. La phrase lue est surlignée. Tu peux faire pause ou changer la vitesse.' },
  ],
  voirAussi: [
    { lien: '/guide/eleve/lire-facilement', libelle: 'Fiche « Lire plus facilement (Aa) »', icone: 'aa', ton: 'plan' },
    { lien: '/guide/eleve/ecouter', libelle: 'Fiche « Écouter le cours »', icone: 'haut-parleur', ton: 'plan' },
    { lien: '/guide/eleve#lire', libelle: 'Lire plus facilement, dans le guide', icone: 'aa', ton: 'good' },
  ],
}

export default galerie
