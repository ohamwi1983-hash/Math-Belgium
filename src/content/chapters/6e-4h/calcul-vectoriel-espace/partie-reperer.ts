import type { ChapterSection } from '../../../types'
import { figPlans, figLirePoint, figDeuxPoints, figPaveRepere, figPythagore } from './figures'

/**
 * 6e (4h) — Calcul vectoriel dans l'espace, partie « Se repérer dans l'espace » (points 1 et 2).
 * Manuel 4h, explorations 1 et 2 (se repérer dans la classe, cube et trièdre), synthèses 1 (repère orthonormé, trois
 * plans, coordonnées, représenter un point) et 2 (distance d'un point à l'origine, démontrée par Pythagore deux fois),
 * exercice 1 (repris avec d'autres nombres sauf 1 d). Démonstration gardée : celle du manuel (distance à l'origine).
 * Repris de `5e-6h/geometrie-vectorielle` (point « Se repérer dans l'espace », inchangé) : textes en français facile,
 * figures, atelier `repere-espace-widget`. Carte : 64gen28. Nombres recalculés : `scratchpad/6e4h/ch3/cours/calculs.py`.
 */

const R = String.raw

export const sectionsReperer: ChapterSection[] = [
  {
    id: 'repere',
    number: 1,
    title: 'Comment repérer un point dans l’espace ?',
    kicker: 'trois axes perpendiculaires, trois plans, trois coordonnées (x ; y ; z)',
    titreCourt: 'Repérer un point',
    partie: 'Se repérer dans l’espace',
    essentiel: [
      R`Un **repère orthonormé de l'espace** a trois axes $Ox$, $Oy$, $Oz$ perpendiculaires deux à deux, de même origine $O$ et de même unité. Ils forment trois plans : $xOy$ (horizontal), $yOz$ (frontal) et $zOx$ (vertical).`,
      R`Un point $P$ a trois coordonnées $(x_P\,;y_P\,;z_P)$ : son abscisse, son ordonnée et sa **cote**. On les lit en projetant $P$ sur le plan $xOy$, puis sur les axes.`,
      R`Pour placer $A(x_A\,;y_A\,;z_A)$ : on place $A'(x_A\,;y_A\,;0)$ sur le sol, puis on monte (ou on descend) de $z_A$.`,
    ],
    enTroisPhrases: [
      R`Dans l'espace, trois nombres repèrent un point.`,
      R`On les lit sur trois axes perpendiculaires $Ox$, $Oy$ et $Oz$ : abscisse, ordonnée et **cote**.`,
      R`Pour placer $A(x\,;y\,;z)$, place d'abord $A'(x\,;y\,;0)$ sur le sol, puis monte de $z$.`,
    ],
    cartes: [
      { question: R`Comment s'appelle la troisième coordonnée d'un point de l'espace ?`, reponse: R`La **cote** (sa « hauteur » au-dessus du plan $xOy$).` },
      { question: R`Quelles sont les coordonnées d'un point de l'axe $Oz$ ?`, reponse: R`$(0\,;0\,;z)$ : abscisse et ordonnée nulles.` },
      { question: R`Un point est dans le plan $xOy$. Que vaut sa cote ?`, reponse: R`$0$.` },
      { question: R`Quels sont les trois plans de coordonnées ?`, reponse: R`$xOy$ (horizontal), $yOz$ (frontal) et $zOx$ (vertical), perpendiculaires deux à deux.` },
    ],
    blocks: [
      {
        kind: 'intuition',
        label: 'Un téléphone posé sur une table',
        text: R`Ton téléphone est posé sur une table de la classe. Pour dire où il est, deux nombres ne suffisent pas. Il est à 1,5 m du mur du fond et à 2 m du mur de gauche. Mais à quelle hauteur ? Il faut un troisième nombre : 0,75 m au-dessus du sol. Les deux murs et le sol se coupent en un seul point, le coin de la classe. Ce coin sert d'origine.`,
      },
      {
        kind: 'para',
        text: R`Dans le plan, deux nombres suffisaient : l'abscisse et l'ordonnée. Le monde réel a trois dimensions. On ajoute donc un troisième axe, celui des **cotes**, qui monte.`,
      },
      {
        kind: 'definition',
        label: 'Repère orthonormé de l’espace',
        items: [
          R`Un **repère orthonormé de l'espace** est formé de trois axes gradués avec la même unité. Ils ont la même origine $O$ et ils sont perpendiculaires deux à deux.`,
          R`L'axe $Ox$ porte les **abscisses**, l'axe $Oy$ les **ordonnées** et l'axe $Oz$ les **cotes**.`,
          R`Deux axes déterminent un plan. On obtient trois **plans de coordonnées**, perpendiculaires deux à deux : le plan horizontal $xOy$, le plan frontal $yOz$ et le plan vertical $zOx$.`,
        ],
      },
      { kind: 'illustration', illustration: figPlans },
      {
        kind: 'para',
        text: R`Dans ce chapitre, tous les repères sont orthonormés. Sur le dessin, l'axe $Ox$ vient vers toi, en oblique. C'est une fuyante de la perspective cavalière, vue en 4e ([[4e/geometrie-dans-espace#cavaliere]]). Les longueurs y sont réduites de moitié.`,
      },
      { kind: 'subheading', text: 'Les coordonnées d’un point' },
      {
        kind: 'methode',
        label: 'Lire les coordonnées d’un point P',
        items: [
          R`Projette $P$ sur le plan $xOy$, parallèlement à l'axe $Oz$ (on « descend » tout droit). Tu obtiens le point $P'$.`,
          R`Projette $P'$ sur l'axe $Ox$, parallèlement à $Oy$ : tu lis l'abscisse $x_P$. Projette $P'$ sur l'axe $Oy$, parallèlement à $Ox$ : tu lis l'ordonnée $y_P$.`,
          R`Par $P$, mène la parallèle à $(P'O)$ : elle coupe l'axe $Oz$ à la cote $z_P$. La cote est négative si $P$ est sous le plan $xOy$.`,
          R`On écrit $P(x_P\,;y_P\,;z_P)$, toujours dans cet ordre : abscisse, ordonnée, cote. C'est le **triplet** des coordonnées de $P$.`,
        ],
      },
      { kind: 'illustration', illustration: figLirePoint },
      {
        kind: 'para',
        text: R`Si les trois coordonnées de $P$ sont non nulles, $P$ est un sommet d'un parallélépipède rectangle. Ce pavé a $O$ pour sommet opposé. Ses arêtes sur les axes mesurent $|x_P|$, $|y_P|$ et $|z_P|$. On l'appelle le parallélépipède construit sur les coordonnées de $P$.`,
      },
      {
        kind: 'exemple',
        badge: 'représenter le point A(2 ; 3 ; 1)',
        formula: R`Représente le point $A(2\,;3\,;1)$ dans un repère orthonormé de l'espace.`,
        steps: [
          { tag: 'sur le sol', text: R`Place $A'(2\,;3\,;0)$ dans le plan $xOy$ : avance de $2$ sur $Ox$, puis de $3$ parallèlement à $Oy$.` },
          { tag: 'sur l’axe Oz', text: R`Place $A''(0\,;0\,;1)$ sur l'axe des cotes.` },
          { tag: 'compléter', text: R`$A$ est le quatrième sommet du parallélogramme de sommets $A'$, $O$ et $A''$ : monte de $1$ à partir de $A'$.` },
        ],
        result: { tag: 'résultat', text: R`$A$ est le sommet du pavé construit sur $2$, $3$ et $1$, opposé à $O$` },
      },
      {
        kind: 'attention',
        label: 'Un rectangle dessiné en parallélogramme',
        text: R`Dans la réalité, $A'OA''A$ est un rectangle : $(A'A)$ est verticale et $(OA')$ est horizontale. En perspective cavalière, ce rectangle se dessine comme un parallélogramme. Ne mesure donc pas les angles sur le dessin.`,
      },
      {
        kind: 'exemple',
        badge: 'un point au-dessus, un point en dessous',
        formula: R`Représente $A(2\,;3\,;1)$ et $B(-2\,;1\,;-2)$ dans le même repère.`,
        steps: [
          { tag: 'A', text: R`Comme dans l'exemple précédent : $A'(2\,;3\,;0)$, puis on monte de $1$.` },
          { tag: 'B', text: R`$B'(-2\,;1\,;0)$ a une abscisse négative : il est derrière le plan $yOz$. Puis on descend de $2$ : la cote est négative.` },
        ],
        result: { tag: 'résultat', text: R`$A$ est au-dessus du sol, $B$ en dessous` },
        illustration: figDeuxPoints,
      },
      {
        kind: 'astuce',
        label: 'Des points sur les axes et sur les plans',
        text: R`Sur chacun des plans de coordonnées, une coordonnée est nulle. Un point du plan $xOy$ a une cote nulle : $(x\,;y\,;0)$. Un point du plan $yOz$ a une abscisse nulle, un point de $zOx$ une ordonnée nulle. Sur l'axe $Oz$, il reste seulement la cote : $(0\,;0\,;z)$.`,
      },
      {
        kind: 'exemple',
        badge: 'les sommets d’un parallélépipède',
        formula: R`Le parallélépipède rectangle $OABCDEFG$ a $O$ pour sommet. $A$ est sur $Ox$, $C$ sur $Oy$ et $D$ sur $Oz$, avec $|OA| = 2$, $|OC| = 4$ et $|OD| = 3$. $E$, $F$ et $G$ sont au-dessus de $A$, $B$ et $C$. Donne les coordonnées des huit sommets.`,
        steps: [
          { tag: 'la base, sur le sol', text: R`$O(0\,;0\,;0)$, $A(2\,;0\,;0)$, $B(2\,;4\,;0)$, $C(0\,;4\,;0)$` },
          { tag: 'le dessus, à la cote 3', text: R`$D(0\,;0\,;3)$, $E(2\,;0\,;3)$, $F(2\,;4\,;3)$, $G(0\,;4\,;3)$` },
        ],
        result: { tag: 'résultat', text: R`chaque sommet du dessus a la même abscisse et la même ordonnée que le sommet du dessous, avec une cote de $3$` },
        illustration: figPaveRepere,
      },
      {
        kind: 'atelier',
        tag: 'repere-espace-widget',
        label: 'Manipule toi-même : placer un point dans l’espace',
        caption:
          'Choisis l\'abscisse, l\'ordonnée et la cote du point P avec les curseurs. Le point P′ se place sur le sol, puis P monte ou descend. ' +
          'Le parallélépipède construit sur les coordonnées apparaît. Fais tourner la figure au doigt, avec les flèches ou les boutons. ' +
          'La vue cavalière revient avec « C ». Essaie une coordonnée nulle : le pavé s\'aplatit.',
      },
      {
        kind: 'historique',
        titre: 'Une mouche, un plafond et trois nombres',
        text: R`On raconte que **René Descartes** a eu l'idée des coordonnées en regardant une mouche marcher au plafond. C'est sans doute une légende. Mais sa **Géométrie** de 1637 repère bien les points d'un plan par deux nombres. Pour l'espace, il faut attendre **Alexis Clairaut**. En 1731, à 18 ans à peine, il publie un des premiers livres qui décrivent des courbes de l'espace avec trois coordonnées.`,
        image: {
          src: '/images/historique/descartes.jpg',
          alt: 'Portrait de René Descartes',
          caption: "René Descartes (1596–1650), portrait d'après Frans Hals, vers 1649.",
        },
      },
      {
        kind: 'application',
        titre: 'Les écrans de la tour de contrôle',
        text: R`Dans une tour de contrôle, les écrans suivent chaque avion. Le radar mesure sa distance et sa direction. L'ordinateur en tire trois nombres : la distance vers l'est, la distance vers le nord et l'altitude. C'est un repère de l'espace, dont l'origine est la tour. Les aiguilleurs du ciel lisent ainsi la position de chaque avion d'un coup d'œil.`,
        domaines: ['Aviation', 'Radar'],
        image: {
          src: '/images/application/radar.jpg',
          alt: 'Antenne radar de poursuite longue portée',
          caption: 'Antenne du radar ALTAIR, atoll de Kwajalein. US Army, domaine public.',
        },
      },
      {
        kind: 'entrainement',
        title: "Coordonnées d'un point de l'espace",
        generatorId: '64gen28',
        description: ["Lis les coordonnées d'un point ou d'un sommet sur la figure du repère."],
        chantier: '6e-4h',
        whereLabel: "6e (4h) → « 3. Calcul vectoriel dans l'espace »",
      },
    ],
  },

  {
    id: 'distance-origine',
    number: 2,
    title: 'Comment calculer la distance d’un point à l’origine ?',
    kicker: '|OA| = √(x² + y² + z²) — Pythagore deux fois',
    titreCourt: 'Distance à l’origine',
    partie: 'Se repérer dans l’espace',
    essentiel: [
      R`La distance du point $A(x_A\,;y_A\,;z_A)$ à l'origine du repère vaut $|OA| = \sqrt{x_A^2 + y_A^2 + z_A^2}$.`,
      R`On le démontre avec le théorème de Pythagore, deux fois : d'abord sur le sol, puis dans un triangle « debout ».`,
    ],
    enTroisPhrases: [
      R`On cherche la longueur du segment qui va de l'origine $O$ au point $A$.`,
      R`On additionne les carrés des trois coordonnées, puis on prend la racine carrée.`,
      R`La formule vient de Pythagore : le repère doit être orthonormé.`,
    ],
    cartes: [
      { question: R`Distance de l'origine au point $A(1\,;2\,;2)$ ?`, reponse: R`$\sqrt{1 + 4 + 4} = 3$.` },
      { question: R`Distance de l'origine au point $P(-2\,;-3\,;4)$ ?`, reponse: R`$\sqrt{4 + 9 + 16} = \sqrt{29}$ : les carrés effacent les signes « − ».` },
      { question: R`Pourquoi le repère doit-il être orthonormé ?`, reponse: R`La formule vient de Pythagore : il faut des axes perpendiculaires et la même unité sur les trois axes.` },
    ],
    blocks: [
      {
        kind: 'rappel',
        label: 'Ce que tu sais déjà',
        items: [
          R`Dans un triangle rectangle, le carré de l'hypoténuse est la somme des carrés des deux autres segments : c'est le théorème de Pythagore.`,
          R`Dans un repère orthonormé du plan, la distance de l'origine au point $(x\,;y)$ vaut $\sqrt{x^2 + y^2}$ ([[4e/calcul-vectoriel#norme]]).`,
        ],
      },
      {
        kind: 'definition',
        label: 'Distance d’un point à l’origine du repère',
        items: [R`Dans un repère orthonormé de l'espace, la distance du point $A(x_A\,;y_A\,;z_A)$ à l'origine $O$ vaut $|OA| = \sqrt{x_A^2 + y_A^2 + z_A^2}$.`],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — la distance à l’origine, par Pythagore deux fois',
        blocks: [
          {
            kind: 'para',
            text: R`Soit $A(x_A\,;y_A\,;z_A)$ et $A'(x_A\,;y_A\,;0)$ sa projection sur le plan $xOy$. La droite $(A'A)$ est parallèle à $Oz$ : elle est donc perpendiculaire au sol.`,
          },
          {
            kind: 'para',
            text: R`**Étape 1 — debout.** Le triangle $OA'A$ est rectangle en $A'$. Pythagore donne $|OA|^2 = |OA'|^2 + |A'A|^2$.`,
          },
          {
            kind: 'para',
            text: R`**Étape 2 — sur le sol.** Dans le plan $xOy$, $[OA']$ est l'hypoténuse d'un triangle rectangle. Les deux segments qui forment l'angle droit mesurent $|x_A|$ et $|y_A|$. On met des valeurs absolues, car les coordonnées peuvent être négatives. Donc $|OA'|^2 = x_A^2 + y_A^2$.`,
          },
          {
            kind: 'para',
            text: R`**Étape 3 — conclure.** Comme $|A'A| = |z_A|$, on obtient $|OA|^2 = x_A^2 + y_A^2 + z_A^2$. Une distance est positive : $|OA| = \sqrt{x_A^2 + y_A^2 + z_A^2}$.`,
          },
          { kind: 'illustration', illustration: figPythagore },
        ],
      },
      {
        kind: 'exemple',
        badge: 'les diagonales d’un parallélépipède',
        formula: R`Dans le parallélépipède $OABCDEFG$ du point [[#repere]], calcule $|OE|$ et $|OF|$, avec $E(2\,;0\,;3)$ et $F(2\,;4\,;3)$.`,
        steps: [
          { tag: 'OE', text: R`$|OE| = \sqrt{2^2 + 0^2 + 3^2}$ $= \sqrt{13}$ $\approx 3{,}61$` },
          { tag: 'OF', text: R`$|OF| = \sqrt{2^2 + 4^2 + 3^2}$ $= \sqrt{29}$ $\approx 5{,}39$` },
        ],
        result: { tag: 'résultat', text: R`$|OE| = \sqrt{13}$ (diagonale d'une face) et $|OF| = \sqrt{29}$ (diagonale du pavé)` },
      },
      {
        kind: 'exemple',
        badge: 'des coordonnées négatives',
        formula: R`Calcule la distance à l'origine des points $P(-2\,;-3\,;4)$ et $Q(3\,;2\,;-2)$.`,
        steps: [
          { tag: 'P', text: R`$|OP| = \sqrt{(-2)^2 + (-3)^2 + 4^2}$ $= \sqrt{4 + 9 + 16}$ $= \sqrt{29}$ $\approx 5{,}39$` },
          { tag: 'Q', text: R`$|OQ| = \sqrt{3^2 + 2^2 + (-2)^2}$ $= \sqrt{9 + 4 + 4}$ $= \sqrt{17}$ $\approx 4{,}12$` },
        ],
        result: { tag: 'résultat', text: R`$|OP| = \sqrt{29}$ et $|OQ| = \sqrt{17}$ : $P$ est plus loin de l'origine que $Q$` },
      },
      {
        kind: 'exemple',
        badge: 'le téléphone et le coin de la classe',
        formula: R`Le téléphone de l'introduction est au point $T(1{,}5\,;2\,;0{,}75)$, en mètres, l'origine étant le coin de la classe. À quelle distance du coin est-il ?`,
        steps: [
          { tag: 'carrés', text: R`$1{,}5^2 + 2^2 + 0{,}75^2$ $= 2{,}25 + 4 + 0{,}5625$ $= 6{,}8125$` },
          { tag: 'racine', text: R`$|OT| = \sqrt{6{,}8125}$ $\approx 2{,}61$` },
        ],
        result: { tag: 'résultat', text: R`le téléphone est à environ $2{,}61$ m du coin de la classe` },
      },
      {
        kind: 'piege',
        label: 'Les carrés d’abord, la racine ensuite',
        text: R`$\sqrt{4 + 9 + 16}$ n'est pas égal à $\sqrt{4} + \sqrt{9} + \sqrt{16} = 9$. On additionne d'abord les trois carrés. On prend ensuite **une seule** racine carrée, sur toute la somme : $\sqrt{29} \approx 5{,}39$.`,
      },
      {
        kind: 'application',
        titre: 'Le plus long parapluie dans une valise',
        text: R`Une valise mesure $70$ cm sur $45$ cm sur $25$ cm. Quel est le plus long parapluie qu'on peut y glisser bien droit ? Mets un coin de la valise à l'origine. Le coin opposé est le point $(70\,;45\,;25)$. La plus grande longueur est la diagonale de la valise : $\sqrt{70^2 + 45^2 + 25^2} = \sqrt{7\,550} \approx 86{,}9$ cm. C'est bien plus que les $70$ cm de la plus longue arête.`,
        domaines: ['Vie quotidienne', 'Emballage'],
      },
    ],
  },
]
