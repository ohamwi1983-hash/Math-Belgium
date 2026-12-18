import type { Fiche } from './types'

/**
 * Fiches pas à pas de l'élève : tutoiement, français facile (phrases courtes, mots de tous les jours), libellés des
 * boutons recopiés tels quels. Les pastilles renvoient aux étapes (repères de `scripts/guide/capturer.mjs`).
 */
const E = '/guide/eleve/'

export const FICHES_ELEVE: Fiche[] = [
  {
    slug: 'suivre-chapitre',
    public: 'eleve',
    titre: 'Suivre un chapitre',
    resume: 'Le cours point par point, un écran à la fois.',
    lieu: 'Mon cours',
    minutes: 2,
    intro: 'Un chapitre se lit point par point. Tu vois toujours où tu en es.',
    etapes: [
      'Ouvre ton chapitre. La carte montre les points à lire et le temps qu’il faut.',
      'Touche **Commencer**. Un seul point s’affiche à l’écran.',
      'Lis d’abord **L’essentiel** : c’est ce qu’il faut retenir. Les mots soulignés s’expliquent quand tu les touches.',
      'Les exemples se montrent une étape à la fois. Prends le temps de comprendre chaque étape.',
      'C’est clair ? Touche **J’ai compris**. Puis la flèche passe au point suivant. **Carte** te ramène à la liste des points.',
    ],
    captures: [
      { capture: 'el-carte', legende: 'La carte du chapitre.', pastilles: [{ n: 2, repere: 'continuer' }] },
      {
        capture: 'el-etape',
        legende: 'Un point du cours.',
        pastilles: [
          { n: 3, repere: 'essentiel' },
          { n: 5, repere: 'compris' },
        ],
      },
    ],
    astuce: 'Pas compris ? À la fin du point, dis ce qui coince : un mot, un passage, une chose d’avant.',
    voirAussi: [
      { lien: E + 'teste-toi', libelle: 'Réviser avec Teste-toi', icone: 'cartes', ton: 'plan' },
      { lien: E + 'faire-exercice', libelle: 'Faire un exercice', icone: 'crayon', ton: 'sky' },
      { lien: E + 'lire-facilement', libelle: 'Lire plus facilement', icone: 'aa', ton: 'tip' },
    ],
    motsCles: 'cours chapitre point j’ai compris l’essentiel carte',
  },
  {
    slug: 'teste-toi',
    public: 'eleve',
    titre: 'Réviser avec Teste-toi',
    resume: 'Des cartes : une question, puis la réponse.',
    lieu: 'Réviser',
    minutes: 1,
    intro: 'Teste-toi t’aide à vérifier ce que tu as retenu. Réponds dans ta tête avant de regarder.',
    etapes: [
      'Dans ton chapitre, touche l’onglet **Réviser**.',
      'Lis la question. Réponds dans ta tête.',
      'Touche **Voir la réponse**.',
      'Sois honnête : touche **Je savais** ou **À revoir**. Les cartes « à revoir » reviennent.',
    ],
    captures: [
      {
        capture: 'el-reviser',
        legende: 'Une carte Teste-toi.',
        pastilles: [
          { n: 1, repere: 'onglets' },
          { n: 3, repere: 'retourner' },
        ],
      },
    ],
    astuce: 'Plus bas, la fiche du chapitre rassemble ce qu’il faut retenir, les formules et les mots du cours.',
    voirAussi: [
      { lien: E + 'suivre-chapitre', libelle: 'Suivre un chapitre', icone: 'livre', ton: 'accent' },
      { lien: E + 'preparer-interro', libelle: 'Préparer mon interro', icone: 'calendrier', ton: 'rose' },
      { lien: E + 'faire-exercice', libelle: 'Faire un exercice', icone: 'crayon', ton: 'sky' },
    ],
    motsCles: 'réviser cartes question réponse je savais à revoir fiche',
  },
  {
    slug: 'faire-exercice',
    public: 'eleve',
    titre: 'Faire un exercice',
    resume: 'Des exercices corrigés tout de suite, avec de l’aide.',
    lieu: 'M’entraîner',
    minutes: 2,
    intro: 'Chaque exercice est tiré au hasard et corrigé tout de suite. Tu peux en refaire autant que tu veux.',
    etapes: [
      'Touche **M’entraîner** (en bas sur téléphone). Choisis ton chapitre.',
      'Commence par les exercices **à revoir**, puis les **nouveaux**. Les exercices **réussis** sont à la fin.',
      'Écris ta réponse, puis touche **Valider**. Tu hésites ? Touche **Aide** : elle rappelle la règle, sans donner la réponse.',
      'À la fin, tu vois ton bilan. Touche **Un autre exercice** pour continuer.',
      'Tu veux un type précis ? Touche **Type d’exercice**, choisis, puis **Nouvel exercice de ce type**. Les suivants restent de ce type.',
      'Tu préfères tout l’énoncé d’un coup ? En haut, touche **Énoncé complet** : c’est le même exercice. Résous sur papier, puis touche **Voir la résolution détaillée**.',
    ],
    captures: [
      {
        capture: 'el-exercice',
        legende: 'Un exercice sur téléphone.',
        pastilles: [
          { n: 3, repere: 'valider' },
          { n: 4, repere: 'aide' },
        ],
      },
      { capture: 'el-entrainer', legende: 'M’entraîner : les exercices du chapitre.', pastilles: [{ n: 1, repere: 'chapitre' }] },
    ],
    astuce: 'Rien n’est envoyé : tes essais restent sur ton appareil.',
    voirAussi: [
      { lien: E + 'je-bloque', libelle: 'Je bloque : que faire ?', icone: 'crayon', ton: 'sky' },
      { lien: E + 'preparer-interro', libelle: 'Préparer mon interro', icone: 'calendrier', ton: 'rose' },
      { lien: E + 'suivre-chapitre', libelle: 'Suivre un chapitre', icone: 'livre', ton: 'accent' },
    ],
    motsCles: 'exercice générateur valider aide corrigé m’entraîner type variante énoncé complet pas à pas résolution détaillée',
  },
  {
    slug: 'je-bloque',
    public: 'eleve',
    titre: 'Je bloque : que faire ?',
    resume: 'Dans l’ordre, ce qui t’aide quand tu bloques.',
    lieu: 'Exercices',
    minutes: 2,
    intro: 'C’est normal de bloquer. Voici, dans l’ordre, ce qui t’aide.',
    etapes: [
      'Touche **Aide**. Une aide s’ouvre : la règle du cours, puis comment l’utiliser ici. Elle ne donne pas la réponse.',
      'Lis le **message en rouge** sous ta réponse : il dit ce qui ne va pas. Une écriture que le site ne comprend pas ne compte pas comme un essai.',
      'Deux essais sans réussir ? **Je bloque** apparaît. Touche-le : tu revois l’exemple du cours, pas à pas. Ton exercice t’attend.',
      'Plus d’essai ? La bonne réponse et le **corrigé** s’affichent. Touche **Lire ligne par ligne** pour le suivre à ton rythme.',
      'À la fin, touche **Revoir le cours du point**, puis **Un autre exercice**.',
    ],
    captures: [
      {
        capture: 'el-jebloque',
        legende: 'Pendant l’exercice.',
        pastilles: [
          { n: 1, repere: 'aide' },
          { n: 2, repere: 'message' },
          { n: 3, repere: 'jebloque' },
        ],
      },
      { capture: 'el-jebloque-panneau', legende: 'Je bloque : l’exemple du cours.' },
    ],
    astuce: 'Perdu sur une page ? Touche **?** en haut : deux phrases te disent à quoi elle sert.',
    voirAussi: [
      { lien: E + 'faire-exercice', libelle: 'Faire un exercice', icone: 'crayon', ton: 'sky' },
      { lien: E + 'suivre-chapitre', libelle: 'Suivre un chapitre', icone: 'livre', ton: 'accent' },
      { lien: E + 'preparer-interro', libelle: 'Préparer mon interro', icone: 'calendrier', ton: 'rose' },
    ],
    motsCles: 'je bloque aide corrigé ligne par ligne erreur message rouge',
  },
  {
    slug: 'preparer-interro',
    public: 'eleve',
    titre: 'Préparer mon interro',
    resume: 'Un plan jour par jour, jusqu’à ton interro.',
    lieu: 'Préparer mon interro',
    minutes: 2,
    intro: 'Un peu chaque jour plutôt que tout la veille : le plan répartit le travail jusqu’à l’interro.',
    etapes: [
      'Sur l’accueil, touche **Préparer mon interro**.',
      'Réponds à trois questions : quand est ton interro, sur quel chapitre, combien de minutes par jour.',
      'Touche **Faire mon plan**. Chaque jour a ses tâches, avec un bouton **Go**.',
      'Fais les tâches du jour. Un jour raté ? Le plan se décale tout seul.',
    ],
    captures: [
      { capture: 'el-accueil', legende: 'L’accueil : « Préparer mon interro ».', pastilles: [{ n: 1, repere: 'interro' }] },
      { capture: 'el-plan', legende: 'Les trois questions du plan.', pastilles: [{ n: 2, repere: 'date' }] },
    ],
    astuce: 'Ton professeur a annoncé l’interro sur la page de ta classe ? Touche **Je prépare mon interro** : ton plan est déjà rempli.',
    voirAussi: [
      { lien: E + 'rejoindre-classe', libelle: 'Rejoindre ma classe avec un code', icone: 'qr', ton: 'good' },
      { lien: E + 'ma-progression', libelle: 'Voir ma progression', icone: 'liste', ton: 'good' },
      { lien: E + 'teste-toi', libelle: 'Réviser avec Teste-toi', icone: 'cartes', ton: 'plan' },
    ],
    motsCles: 'interro plan révision préparer jour go ma progression',
  },
  {
    slug: 'ma-progression',
    public: 'eleve',
    titre: 'Voir ma progression',
    resume: 'Ce que tu as compris, tes derniers essais, ce qui est à retravailler.',
    lieu: 'Ma progression',
    minutes: 2,
    intro: 'Ma progression se remplit toute seule : quand tu dis « J’ai compris », quand tu réponds aux cartes, quand tu finis un exercice.',
    etapes: [
      'À la fin d’un exercice ou dans **M’entraîner**, touche **Voir ma progression**.',
      'Choisis ton année, puis ton chapitre dans les onglets.',
      'En haut, **À retravailler** te dit ce qui coince et pourquoi. Touche **Revoir** pour relire le point, ou l’exercice proposé.',
      'Dessous, chaque point : ✓ s’il est compris, puis tes 5 derniers essais. Vert : réussi. Pointillés : réussi avec une aide. Croix rouge : raté.',
      'Une interro approche ? En bas, touche **Faire mon plan de révision**.',
    ],
    captures: [
      {
        capture: 'el-progression',
        legende: 'Ma progression dans un chapitre.',
        pastilles: [
          { n: 2, repere: 'onglets' },
          { n: 3, repere: 'retravailler' },
          { n: 4, repere: 'etapes' },
        ],
      },
    ],
    astuce: 'Tout reste sur ton téléphone : ton professeur ne le voit pas. **Effacer ma progression…** efface seulement ce que tu choisis.',
    voirAussi: [
      { lien: E + 'preparer-interro', libelle: 'Préparer mon interro', icone: 'calendrier', ton: 'rose' },
      { lien: E + 'faire-exercice', libelle: 'Faire un exercice', icone: 'crayon', ton: 'sky' },
      { lien: E + 'teste-toi', libelle: 'Réviser avec Teste-toi', icone: 'cartes', ton: 'plan' },
    ],
    motsCles: 'progression suivi retravailler essais réussi raté compris effacer',
  },
  {
    slug: 'rejoindre-classe',
    public: 'eleve',
    titre: 'Rejoindre ma classe avec un code',
    resume: 'Le code de ton professeur : tes interros, tes devoirs, ce qui a été vu.',
    lieu: 'Ma classe',
    minutes: 1,
    intro: 'Ton professeur t’a donné un code ou un QR code. Tu ne le tapes qu’une fois. Pas de nom, pas de compte.',
    etapes: [
      'Sur l’accueil, touche **Entre le code donné par ton professeur**.',
      'Tape le code dans **Code de la classe**, puis touche **Ouvrir la page de ma classe**. Tu as un QR code ? Scanne-le avec l’appareil photo de ton téléphone.',
      'Tu vois ta prochaine interro (dans combien de jours, sur quels points), tes devoirs et les séances.',
      'La prochaine fois, la page s’ouvre directement : le code reste sur ton appareil.',
    ],
    captures: [
      {
        capture: 'el-classe-code',
        legende: 'Taper le code.',
        pastilles: [{ n: 2, repere: 'champ' }],
      },
      { capture: 'el-classe', legende: 'La page de ta classe.' },
    ],
    astuce: 'Ton professeur a rangé les chapitres dans son ordre ? Avec le code, tu les vois dans son ordre, avec ses numéros.',
    voirAussi: [
      { lien: E + 'preparer-interro', libelle: 'Préparer mon interro', icone: 'calendrier', ton: 'rose' },
      { lien: E + 'suivre-chapitre', libelle: 'Suivre un chapitre', icone: 'livre', ton: 'accent' },
      { lien: '/guide/eleve#classe', libelle: 'Tout ce que permet Ma classe', icone: 'qr', ton: 'good' },
    ],
    motsCles: 'classe code qr professeur interro devoirs page',
  },
  {
    slug: 'lire-facilement',
    public: 'eleve',
    titre: 'Lire plus facilement (Aa)',
    resume: 'Plus grand, une autre police, d’autres couleurs, des aides de lecture.',
    lieu: 'Aa',
    minutes: 2,
    intro: 'Le bouton **Aa** change l’affichage du site pour toi. Le réglage reste sur ton appareil.',
    etapes: [
      'Touche **Aa** en haut de la page (ou dans la barre du point).',
      'Onglet **Texte** : en un clic « Lecture confortable », « Dys » ou « Grand texte » ; ou règle la taille, la police et l’espace.',
      'Onglet **Couleurs** : clair, sombre, crème ou très contrasté ; moins d’animations.',
      'Onglet **Aides** : une règle qui suit la ligne, un bloc à la fois, une loupe sur les formules, la lecture à voix haute.',
      'Pour tout remettre : **Revenir au réglage du site**.',
    ],
    captures: [
      {
        capture: 'el-aa',
        legende: 'Le panneau Aa, onglet Texte.',
        pastilles: [
          { n: 2, repere: 'texte' },
          { n: 3, repere: 'couleurs' },
          { n: 4, repere: 'aides' },
        ],
      },
      { capture: 'el-aides', legende: 'L’onglet Aides.' },
    ],
    voirAussi: [
      { lien: E + 'ecouter', libelle: 'Écouter le cours', icone: 'haut-parleur', ton: 'tip' },
      { lien: E + 'suivre-chapitre', libelle: 'Suivre un chapitre', icone: 'livre', ton: 'accent' },
      { lien: '/guide/eleve#lire', libelle: 'Tout pour lire plus facilement', icone: 'aa', ton: 'tip' },
    ],
    motsCles: 'aa lecture police dys taille couleurs sombre contraste règle loupe',
  },
  {
    slug: 'ecouter',
    public: 'eleve',
    titre: 'Écouter le cours',
    resume: 'Le cours, les exemples et les corrigés lus à voix haute.',
    lieu: 'Écouter',
    minutes: 1,
    intro: 'Le site peut te lire le cours à voix haute, formules comprises.',
    etapes: [
      'Dans un point du cours, touche **Écouter le point**.',
      'Une barre de lecture apparaît en bas : pause, phrase précédente, phrase suivante.',
      'Règle la **vitesse de la voix** dans la barre.',
      'Le bouton **Écouter** est aussi dans les exemples, la loupe, les énoncés, les aides et les corrigés.',
    ],
    captures: [{ capture: 'el-etape', legende: 'Le bouton « Écouter le point ».', pastilles: [{ n: 1, repere: 'ecouter' }] }],
    astuce: 'La voix vient de ton téléphone ou de ton ordinateur : rien n’est envoyé.',
    voirAussi: [
      { lien: E + 'lire-facilement', libelle: 'Lire plus facilement (Aa)', icone: 'aa', ton: 'tip' },
      { lien: E + 'suivre-chapitre', libelle: 'Suivre un chapitre', icone: 'livre', ton: 'accent' },
      { lien: E + 'je-bloque', libelle: 'Je bloque : que faire ?', icone: 'crayon', ton: 'sky' },
    ],
    motsCles: 'écouter voix haute lire lecture audio vitesse',
  },
]
