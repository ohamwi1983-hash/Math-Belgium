import type { ChapterContent } from '../../types'
import { lexiqueGeometrieAnalytiquePlane } from '../../lexiques/4e/geometrie-analytique-plane'

const R = String.raw

export const geometrieAnalytiquePlane: ChapterContent = {
  level: '4e',
  levelSlug: '4e',
  chapterNumber: 7,
  title: 'Géométrie analytique plane',
  slug: 'geometrie-analytique-plane',
  lede:
    "Dans ce chapitre, tu vas décrire une figure géométrique avec des nombres, et pas seulement avec un dessin. Une droite devient une équation à deux inconnues. Un cercle devient une relation entre x et y. Une parabole devient l'ensemble des points situés à la même distance d'un point et d'une droite. Ensuite, tu n'as plus besoin de dessiner « à l'œil ». Tu trouves par le calcul une intersection (là où deux figures se coupent), une distance ou un lien entre deux figures.",

  sections: [
    {
      id: 'vectorielle-parametriques',
      number: 1,
      title: R`Équation vectorielle et équations paramétriques`,
      kicker: R`un point A + un vecteur directeur u → AM = t·u → une équation pour x, une pour y`,
      titreCourt: R`Vectorielle et paramétriques`,
      partie: R`Écrire, lire et tracer une droite`,
      // Redécoupage du 17/12/2026 (synthèses du manuel) : héritier principal de l'ancien point « reperer ».
      anciensIds: ['reperer'],
      essentiel: [
        R`Une droite est fixée par **un point** A et **un vecteur directeur** $\vec{u}$ non nul. Deux points A et B donnent $\vec{u} = \vec{AB}$.`,
        R`Équation vectorielle : M est sur la droite quand $\vec{AM} = t \cdot \vec{u}$, pour un réel t.`,
        R`Avec $\vec{u} = \begin{pmatrix} \alpha \\ \beta \end{pmatrix}$, les équations paramétriques sont $\begin{cases} x = x_A+t \cdot \alpha \\ y = y_A+t \cdot \beta \end{cases}$. Chaque valeur de t donne un point de la droite.`,
      ],
      enTroisPhrases: [
        R`Une droite est fixée par un point et un **vecteur directeur** non nul.`,
        R`M est sur la droite quand $\vec{AM} = t \cdot \vec{u}$ : c'est l'équation vectorielle.`,
        R`Les équations paramétriques donnent x et y avec le même paramètre t.`,
      ],
      cartes: [
        { question: 'Écris la paramétrique de la droite par A(1 ; 1), de vecteur directeur $\\begin{pmatrix} 2 \\\\ 1 \\end{pmatrix}$.', reponse: '$\\begin{cases} x = 1+2t \\\\ y = 1+t \\end{cases}$' },
        { question: R`Écris l'équation vectorielle de la droite qui passe par A et a pour vecteur directeur $\vec{u}$.`, reponse: R`$\vec{AM} = t \cdot \vec{u}$, avec t réel.` },
        { question: R`La droite $\begin{cases} x = -1+2t \\ y = 4-t \end{cases}$ coupe l'axe Ox en quel point ?`, reponse: R`$y = 0$ pour $t = 4$, donc en $(7\,;0)$.` },
      ],
      origineCartes: ['reperer:3', null, null],
      utilise: [
        { cible: '4e/calcul-vectoriel#directeur', poids: 'indispensable', rappel: 'Un **vecteur directeur** de d est un vecteur défini par deux points distincts de d : une droite en a une infinité, tous colinéaires entre eux. La droite $y = mx + p$ a pour vecteur directeur $\\begin{pmatrix} 1 \\\\ m \\end{pmatrix}$ ; une droite horizontale $\\begin{pmatrix} k \\\\ 0 \\end{pmatrix}$, une droite verticale $\\begin{pmatrix} 0 \\\\ k \\end{pmatrix}$, avec $k \\neq 0$.' },
        { cible: '4e/calcul-vectoriel#colinearite', poids: 'indispensable', rappel: 'Critère de colinéarité : $\\vec{u}$ et $\\vec{v}$ sont colinéaires ⟺ $x_u \\cdot y_v - y_u \\cdot x_v = 0$ : les produits en croix sont égaux.' },
      ],
      origineBlocs: ['reperer:0', 'reperer:1', 'reperer:2', 'reperer:3', null, 'reperer:10', null, 'reperer:18', null],
      blocks: [
        { kind: 'video', title: 'Équation vectorielle et équations paramétriques d\'une droite', youtubeId: '4if5-w7pXTw' },
        {
          kind: 'para',
          text:
            "Une droite est entièrement fixée par deux choses : **un point qu'elle traverse** et **une direction**. Cette direction est donnée par un vecteur directeur $\\vec{u}$ : une flèche non nulle, posée sur la droite. L'énoncé peut te donner ces informations de plusieurs façons. Ce sera deux points, un point et un vecteur, un point et un angle, ou un point et une pente. La pente dit de combien la droite monte quand on avance de 1. Peu importe le point de départ ! La première étape est toujours la même : ramener ça à un point et un vecteur directeur. C'est ce qui décrit vraiment la droite.",
        },
        {
          kind: 'intuition',
          label: 'Tu connais déjà ça',
          text:
            "Ce vecteur directeur $\\vec{u}$, c'est exactement celui du chapitre sur le calcul vectoriel. C'est une flèche qui porte une direction, rien de plus. Tu ne réapprends rien ici. Tu l'utilises pour une seule chose : dire dans quel sens la droite s'étire. Un point de départ et une direction suffisent pour reconstruire toute la droite. C'est comme un trajet bien droit : deux repères suffisent pour le refaire.",
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'vectorPlane',
            xMin: -2.5,
            xMax: 8,
            yMin: -0.7,
            yMax: 4,
            showAxes: false,
            vectors: [
              { from: { x: -2, y: 0 }, to: { x: 7.6, y: 3.2 }, tone: 'faint', dashed: true, arrow: false },
              { from: { x: 1, y: 1 }, to: { x: 3.4, y: 1.8 }, tone: 'accent' },
            ],
            points: [
              { x: 1, y: 1, label: 'A', tone: 'ink', labelPos: 'below' },
              { x: 3.6, y: 2, vectorLabel: [{ text: 'u', vector: true }], tone: 'accent', node: false },
              { x: 7.7, y: 3.3, label: 'd', tone: 'ink', node: false },
            ],
            caption:
              "la droite d (pointillés) est fixée par A et par la direction de $\\vec{u}$. Un multiple de $\\vec{u}$ reste posé sur d ; un vecteur non parallèle à d, jamais",
          },
        },
        {
          kind: 'definition',
          label: 'Équation vectorielle et équations paramétriques',
          items: [
            R`La droite d passe par le point A et a pour vecteur directeur $\vec{u}$. Un point M est sur d exactement quand $\vec{AM}$ est un multiple de $\vec{u}$ : $\vec{AM} = t \cdot \vec{u}$, pour un réel t. C'est l'**équation vectorielle** de d.`,
            R`On écrit cette égalité composante par composante. On obtient une équation pour x et une pour y : ce sont les équations paramétriques de d. Le nombre t est le paramètre.`,
            R`Si d passe par deux points A et B, on prend $\vec{u} = \vec{AB}$ : $\vec{AM} = t \cdot \vec{AB}$.`,
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — la forme paramétrique, depuis l\'équation vectorielle',
          blocks: [
            {
              kind: 'para',
              text:
                "Prends la droite d qui passe par $A(x_0\\,;\\,y_0)$ et qui a pour vecteur directeur $\\vec{u}\\begin{pmatrix} a \\\\ b \\end{pmatrix}$, non nul. Un point $M(x\\,;\\,y)$ est sur d exactement quand $\\vec{AM}$ et $\\vec{u}$ sont colinéaires. Deux vecteurs **colinéaires** ont la même direction : l'un est un multiple de l'autre. Il existe donc un réel t tel que $\\vec{AM} = t \\cdot \\vec{u}$. C'est l'**équation vectorielle** de la droite.",
            },
            {
              kind: 'para',
              text:
                'Composante par composante : $\\begin{pmatrix} x-x_0 \\\\ y-y_0 \\end{pmatrix} = ' +
                '\\begin{pmatrix} t \\cdot a \\\\ t \\cdot b \\end{pmatrix}$, donc $x - x_0 = t \\cdot a$ et ' +
                '$y - y_0 = t \\cdot b$.',
            },
            {
              kind: 'para',
              text:
                "On isole x et y (on les laisse seuls à gauche) : $\\begin{cases} x = x_0+t \\cdot a \\\\ y = y_0+t \\cdot b \\end{cases}$, avec le même paramètre t dans les deux équations. Un **paramètre** est un nombre qui peut varier. Chaque valeur de t donne un point de d. Et chaque point de d est obtenu pour une valeur de t.",
            },
          ],
        },
        {
          kind: 'exemple',
          badge: 'des paramétriques aux points de la droite',
          formula: R`La droite d passe par $A(-1\,;4)$ et $B(1\,;3)$. Écris ses équations paramétriques. Où coupe-t-elle l'axe Ox ? Pour quel nombre z le point $C(5\,;z)$ est-il sur d ? Le point $E(3\,;1)$ est-il sur d ?`,
          steps: [
            { tag: 'vecteur directeur', text: R`$\vec{AB} = \begin{pmatrix} 1-(-1) \\ 3-4 \end{pmatrix} = \begin{pmatrix} 2 \\ -1 \end{pmatrix}$` },
            { tag: 'paramétriques', text: R`$\begin{cases} x = -1+2t \\ y = 4-t \end{cases}$ ; pour $t = 1$, on retrouve bien $B(1\,;3)$` },
            { tag: 'axe Ox : y = 0', text: R`$4 - t = 0$, donc $t = 4$ et $x = -1 + 2 \cdot 4 = 7$ : d coupe Ox en $(7\,;0)$` },
            { tag: 'point C', text: R`$-1 + 2t = 5$ donne $t = 3$, puis $z = 4 - 3 = 1$` },
            { tag: 'point E', text: R`$-1 + 2t = 3$ donne $t = 2$, mais alors $y = 4 - 2 = 2$, et pas 1 : E n'est pas sur d` },
          ],
          result: { tag: 'résultat', text: R`d coupe Ox en $(7\,;0)$ ; $C(5\,;1)$ est sur d ; $E(3\,;1)$ n'y est pas` },
        },
        {
          kind: 'historique',
          titre: "Et si Descartes n'était pas seul ?",
          text:
            "René Descartes publie sa célèbre méthode des coordonnées en 1637. Au même moment, un autre Français a une idée presque identique, de son côté : **Pierre de Fermat**. Il est magistrat (une sorte de juge) à Toulouse, et mathématicien amateur. Vers 1636, avant Descartes, il écrit un texte en latin : Ad Locos Planos et Solidos Isagoge. Le titre veut dire « Introduction aux lieux plans et solides ». Ce texte n'est pas publié de son vivant. Fermat y part d'une équation à deux inconnues et en déduit la courbe qu'elle représente. C'est l'idée de ce chapitre, dans l'autre sens. Toi, tu pars d'un point et d'un vecteur directeur pour écrire une équation. Les deux hommes ont trouvé la même méthode, presque au même moment, sans se parler.",
          image: {
            src: '/images/historique/fermat.jpg',
            alt: 'Portrait de Pierre de Fermat',
            caption: 'Pierre de Fermat (1601–1665), portrait anonyme du 17e siècle.',
          },
        },
        {
          kind: 'application',
          titre: "Guider la buse d'une imprimante 3D",
          illustrations: [
            {
              kind: 'vectorPlane',
              xMin: -0.5,
              xMax: 8.5,
              yMin: -0.5,
              yMax: 5.5,
              grid: true,
              vectors: [{ from: { x: 1, y: 1 }, to: { x: 7, y: 4 }, tone: 'accent' }],
              points: [
                { x: 1, y: 1, label: 'A (t = 0)', tone: 'ink', labelPos: 'below' },
                { x: 3, y: 2, tone: 'good' },
                { x: 3.15, y: 1.55, label: 'M (t = 1/3)', tone: 'good', node: false, labelPos: 'right' },
                { x: 7, y: 4, label: 'B (t = 1)', tone: 'ink', labelPos: 'above' },
              ],
              caption: R`la buse suit le segment [AB] : $\vec{AM} = t \cdot \vec{AB}$, avec t qui va de 0 à 1`,
            },
          ],
          text: R`Une imprimante 3D dépose du plastique fondu par une buse qui se déplace au-dessus d'un plateau. Pour chaque couche, un logiciel découpe l'objet en petits trajets en ligne droite. Chaque trajet va d'un point A à un point B, repérés par leurs coordonnées. Pendant le trajet, la buse suit $\vec{AM} = t \cdot \vec{AB}$. Elle est en A pour $t = 0$, au milieu de [AB] pour $t = \dfrac{1}{2}$, et en B pour $t = 1$. Les machines qui découpent du bois ou du métal suivent leurs trajets de la même façon. Une troisième coordonnée, z, indique la couche.`,
          domaines: ['Fabrication', 'Informatique'],
        },
      ],
    },

    {
      id: 'equation-cartesienne',
      number: 2,
      title: R`Équation cartésienne d'une droite`,
      kicker: R`ax + by + c = 0, vecteur directeur (−b ; a) — et les autres écritures de la même droite`,
      titreCourt: R`Équation cartésienne`,
      partie: R`Écrire, lire et tracer une droite`,
      // Redécoupage du 17/12/2026 (synthèses du manuel) : point nouveau, fait de blocs d'anciens points.
      essentiel: [
        R`Toute droite a une **équation cartésienne** $ax + by + c = 0$, avec a et b non tous deux nuls. Le vecteur $\begin{pmatrix} -b \\ a \end{pmatrix}$ est un vecteur directeur.`,
        R`On l'obtient à partir des paramétriques : on isole t dans chaque équation, puis on égale les deux expressions.`,
        R`$a = 0$ : droite horizontale ; $b = 0$ : droite verticale ; $c = 0$ : elle passe par l'origine. Une verticale n'a pas de forme $y = mx + p$.`,
      ],
      enTroisPhrases: [
        R`Une **équation cartésienne** relie x et y sans paramètre : $ax + by + c = 0$.`,
        R`Son vecteur directeur est $\begin{pmatrix} -b \\ a \end{pmatrix}$, ou n'importe quel multiple non nul.`,
        R`Une verticale n'a pas de forme $y = mx + p$ ; la forme $ax + by + c = 0$ existe toujours.`,
      ],
      cartes: [
        { question: 'Donne un vecteur directeur de la droite $ax + by + c = 0$.', reponse: '$\\begin{pmatrix} -b \\\\ a \\end{pmatrix}$, ou n\'importe quel multiple non nul.' },
        { question: 'Quelles écritures existent toujours, même pour une droite verticale ?', reponse: 'L\'implicite et la paramétrique.' },
        { question: R`Que sais-tu de la droite $3x - 5y = 0$ ?`, reponse: R`$c = 0$ : elle passe par l'origine $(0\,;0)$.` },
      ],
      origineCartes: ['reperer:0', 'reperer:2', null],
      utilise: [
        { cible: '4e/calcul-vectoriel#colinearite', poids: 'indispensable', rappel: 'Critère de colinéarité : $\\vec{u}$ et $\\vec{v}$ sont colinéaires ⟺ $x_u \\cdot y_v - y_u \\cdot x_v = 0$ : les produits en croix sont égaux.' },
      ],
      origineBlocs: [null, 'reperer:8', 'reperer:9', 'reperer:11', 'reperer:12', 'reperer:13', 'reperer:14', 'reperer:15', 'reperer:16', 'reperer:17', null, null, null, null],
      blocks: [
        {
          kind: 'para',
          text: R`Les équations paramétriques décrivent la droite point par point, grâce au paramètre t. On peut aussi relier directement x et y, sans paramètre. On obtient une équation du type $ax + by + c = 0$ : c'est l'équation cartésienne de la droite. Dans ce cours, on l'appelle aussi la forme implicite.`,
        },
        { kind: 'subheading', text: '4 façons d\'écrire la même droite' },
        {
          kind: 'para',
          text:
            "Tu connais un point et le vecteur directeur ? Alors tu peux écrire la même droite de 4 façons différentes. Chacune est utile dans une situation différente.",
        },
        {
          kind: 'methode',
          label: 'Les 4 formes',
          items: [
            "**Implicite** — $a \\cdot x + b \\cdot y + c = 0$. Dans la forme implicite, tout est du même côté du signe =, et aucune lettre n'est seule. Le vecteur $\\begin{pmatrix} a \\\\ b \\end{pmatrix}$ est un vecteur **normal** : il est perpendiculaire au vecteur directeur $\\begin{pmatrix} \\alpha \\\\ \\beta \\end{pmatrix}$. Tu peux prendre $a=-\\beta$, $b=\\alpha$. Dans l'autre sens, la droite $ax+by+c=0$ a pour vecteur directeur $\\begin{pmatrix} -b \\\\ a \\end{pmatrix}$ (ou n'importe quel multiple non nul, comme $\\begin{pmatrix} b \\\\ -a \\end{pmatrix}$). Cette forme est **toujours possible**, pour n'importe quelle droite.",
            "**Explicite en y** — $y = m \\cdot x + p$ (m = pente, p = ordonnée à l'origine : la hauteur où la droite coupe l'axe Oy). Une forme explicite donne une lettre seule d'un côté du signe =. **Impossible** si la droite est verticale, donc si son vecteur directeur est $\\begin{pmatrix} 0 \\\\ \\beta \\end{pmatrix}$.",
            "**Explicite en x** — $x = n \\cdot y + q$. **Impossible** si la droite est horizontale, donc si son vecteur directeur est $\\begin{pmatrix} \\alpha \\\\ 0 \\end{pmatrix}$.",
            "**Paramétrique** — $\\begin{cases} x = x_0+t \\cdot \\alpha \\\\ y = y_0+t \\cdot \\beta \\end{cases}$. Dans la forme paramétrique, x et y dépendent tous les deux de t. Une équation par variable, avec le même paramètre t dans les deux. **Toujours possible**, même pour une verticale ou une horizontale.",
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — pourquoi (−b ; a) dirige la droite ax + by + c = 0',
          blocks: [
            {
              kind: 'para',
              text:
                "Prends $d : ax + by + c = 0$, avec a et b non tous deux nuls (sinon ce n'est pas une droite). Prends deux points différents de d, $M_1(x_1\\,;\\,y_1)$ et $M_2(x_2\\,;\\,y_2)$ : $ax_1 + by_1 + c = 0$ et $ax_2 + by_2 + c = 0$.",
            },
            {
              kind: 'para',
              text:
                'On soustrait ces deux égalités : c disparaît, et il reste $a(x_2-x_1) + b(y_2-y_1) = 0$.',
            },
            {
              kind: 'para',
              text:
                "Compare le vecteur directeur $\\vec{M_1M_2}\\begin{pmatrix} x_2-x_1 \\\\ y_2-y_1 \\end{pmatrix}$ au vecteur $\\begin{pmatrix} -b \\\\ a \\end{pmatrix}$ par le critère de colinéarité. Ce critère teste si deux vecteurs sont colinéaires : les produits en croix doivent être égaux. Ici : $(x_2-x_1) \\cdot a - (y_2-y_1) \\cdot (-b) = a(x_2-x_1) + b(y_2-y_1) = 0$.",
            },
            {
              kind: 'para',
              text:
                "Les deux vecteurs sont donc colinéaires, et $\\begin{pmatrix} -b \\\\ a \\end{pmatrix}$ n'est pas nul : c'est un vecteur directeur de d. Au passage, l'égalité de l'étape 2 dit aussi que $\\vec{M_1M_2}$ est orthogonal à $\\begin{pmatrix} a \\\\ b \\end{pmatrix}$. Orthogonal veut dire « à angle droit ». C'est pour cela qu'on appelle ce vecteur le vecteur **normal** de d.",
            },
          ],
        },
        {
          kind: 'attention',
          label: 'Verticale et horizontale — les deux cas particuliers',
          text:
            'Une droite **verticale** ($x = $ constante) n\'a pas de pente. Elle n\'a pas non ' +
            'plus de forme explicite en y. Une droite **horizontale** ($y = $ constante) n\'a ' +
            'pas de forme explicite en x. Mais dans les deux cas, l\'implicite et la ' +
            'paramétrique marchent toujours ! Ce sont les deux seules formes qui ne demandent ' +
            'jamais aucune condition.',
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'vectorPlane',
            xMin: -1,
            xMax: 5,
            yMin: -1,
            yMax: 4,
            grid: true,
            vectors: [{ from: { x: 1, y: 1 }, to: { x: 3, y: 2 }, tone: 'accent' }],
            points: [
              { x: 1, y: 1, label: 'A(1 ; 1)', tone: 'ink', labelPos: 'below' },
              { x: 3, y: 2, label: 'B(3 ; 2)', tone: 'ink', labelPos: 'above' },
              { x: 2.2, y: 1.75, vectorLabel: [{ text: 'u', vector: true }], tone: 'accent', node: false },
            ],
            caption:
              'B = A + $\\vec{u}$, avec $\\vec{u} = \\begin{pmatrix} 2 \\\\ 1 \\end{pmatrix}$ — ' +
              "c'est le point de départ de l'exemple ci-dessous",
          },
        },
        {
          kind: 'exemple',
          badge: 'point + vecteur → 4 formes',
          formula: 'A(1 ; 1), vecteur directeur $\\vec{u} = \\begin{pmatrix} 2 \\\\ 1 \\end{pmatrix}$. Écris les 4 formes.',
          steps: [
            { tag: 'vecteur normal', text: 'on tourne u de 90° : $\\begin{pmatrix} a \\\\ b \\end{pmatrix} = \\begin{pmatrix} -1 \\\\ 2 \\end{pmatrix}$' },
            { tag: 'implicite', text: '$-1 \\cdot (x-1) + 2 \\cdot (y-1) = 0 \\to -x+2y-1=0$, soit $x-2y+1=0$' },
            { tag: 'explicite en y', text: '$2y = x+1 \\to y = \\frac{1}{2}x + \\frac{1}{2}$' },
            { tag: 'explicite en x', text: '$x = 2y-1$' },
          ],
          result: { tag: 'paramétrique', text: '$\\begin{cases} x = 1+2t \\\\ y = 1+t \\end{cases}$' },
        },
        {
          kind: 'astuce',
          text:
            "Tu peux passer directement du paramétrique à l'implicite. Isole t dans chaque équation paramétrique, puis écris que les deux sont égales : $t = \\frac{x-1}{2} = \\frac{y-1}{1}$. Tu obtiens $1 \\cdot (x-1) = 2 \\cdot (y-1)$, soit $x-2y+1=0$. C'est le même résultat que par le vecteur normal, sans avoir besoin de le construire !",
        },
        {
          kind: 'atelier',
          tag: 'droite-formes-widget',
          label: 'Manipule toi-même : une droite, quatre écritures',
          caption:
            "Déplace le point A et le bout du vecteur directeur u. Les quatre écritures de la droite changent en direct. L'implicite et la paramétrique existent toujours. L'explicite en y devient impossible pour une droite verticale, l'explicite en x pour une droite horizontale. Fais glisser t : le point M = A + t·u parcourt toute la droite. C'est l'équation vectorielle AM = t·u. Le réglage de départ reproduit l'exemple ci-dessus.",
        },
        {
          kind: 'exemple',
          badge: "des paramétriques à l'équation cartésienne",
          formula: R`La droite d a pour équations paramétriques $\begin{cases} x = -1+2t \\ y = 4-t \end{cases}$. Écris une équation cartésienne de d.`,
          steps: [
            { tag: 'isoler t deux fois', text: R`$t = \dfrac{x+1}{2}$ et $t = \dfrac{y-4}{-1}$` },
            { tag: 'égaler', text: R`$\dfrac{x+1}{2} = \dfrac{y-4}{-1}$, donc $-(x+1) = 2(y-4)$` },
            { tag: 'tout du même côté', text: R`$-x - 1 = 2y - 8$, donc $-x - 2y + 7 = 0$` },
            { tag: 'contrôle', text: R`$a = -1$ est la deuxième composante de $\begin{pmatrix} 2 \\ -1 \end{pmatrix}$, et $b = -2$ est l'opposé de la première : $\begin{pmatrix} -b \\ a \end{pmatrix} = \begin{pmatrix} 2 \\ -1 \end{pmatrix}$` },
          ],
          result: { tag: 'résultat', text: R`$-x - 2y + 7 = 0$, ou $x + 2y - 7 = 0$ en multipliant par $-1$` },
        },
        {
          kind: 'para',
          text: R`Les nombres a, b et c d'une équation cartésienne disent tout de suite si la droite est particulière. Les nombres a et b ne sont jamais nuls tous les deux : sinon, ce n'est plus une droite.`,
        },
        {
          kind: 'featureTable',
          headers: ['Coefficients', 'La droite', 'Exemple'],
          rows: [
            [R`$a = 0$ (et $b \neq 0$)`, R`horizontale : $y = -\dfrac{c}{b}$`, R`$2y - 6 = 0$, soit $y = 3$`],
            [R`$b = 0$ (et $a \neq 0$)`, R`verticale : $x = -\dfrac{c}{a}$`, R`$3x + 6 = 0$, soit $x = -2$`],
            [R`$c = 0$`, R`passe par l'origine $(0\,;0)$`, R`$2x - y = 0$`],
            [R`$a$, $b$ et $c$ non nuls`, R`ni horizontale, ni verticale, ne passe pas par l'origine`, R`$x + 2y - 7 = 0$`],
          ],
        },
        { kind: 'video', title: 'Équation cartésienne d\'une droite', youtubeId: 'QK6iue8hk-8' },
      ],
    },

    {
      id: 'caracteristiques',
      number: 3,
      title: "Pente, angle avec les axes, ordonnée à l'origine",
      kicker: 'm = tan θ — trois façons de décrire la même inclinaison',
      titreCourt: 'Pente et angle',
      partie: 'Écrire, lire et tracer une droite',
      essentiel: [
        "Pente $m = \\dfrac{\\Delta y}{\\Delta x} = \\tan\\theta$, où θ est l'angle avec Ox, dans $[0^{\\circ};180^{\\circ}[$. Une pente négative donne un angle **obtus**, jamais un angle négatif.",
        'Angle avec Oy : $90^{\\circ} - \\theta_{Ox}$, ramené dans $[0^{\\circ};180^{\\circ}[$. L\'ordonnée à l\'origine p est la valeur de y en x = 0.',
        'Depuis $ax + by + c = 0$ : $m = -\\dfrac{a}{b}$ et $p = -\\dfrac{c}{b}$ ; une verticale n\'a ni pente ni ordonnée à l\'origine.',
      ],
      enTroisPhrases: [
        'La pente mesure combien une droite monte ou descend.',
        '$m = \\dfrac{\\Delta y}{\\Delta x} = \\tan\\theta$, où $\\theta$ est l\'angle de la droite avec Ox.',
        'Une pente négative donne un angle **obtus**, jamais un angle négatif.',
      ],
      cartes: [
        { question: '$m = \\sqrt{3}$ : quel angle avec Ox ?', reponse: '$\\tan\\theta = \\sqrt{3}$, donc θ = 60° (et 30° avec Oy).' },
        { question: 'La calculatrice donne $\\tan^{-1}(-1) = -45^{\\circ}$ : quel est l\'angle avec Ox ?', reponse: 'On ajoute 180° : θ = 135°, un angle obtus.' },
        { question: 'Pente et ordonnée à l\'origine de $2x + 2y - 3 = 0$ ?', reponse: '$y = -x + \\dfrac{3}{2}$ : $m = -1$ et $p = \\dfrac{3}{2}$.' },
        { question: 'Quelle droite n\'a pas de pente ?', reponse: 'Une verticale : son angle avec Ox vaut 90°, mais la pente n\'existe pas.' },
      ],
      utilise: [
        { cible: '4e/cercle-trigonometrique-triangles#cercle', poids: 'utile', rappel: 'Dans le quadrant II, la tangente est négative ; $\\tan(\\theta+180^{\\circ}) = \\tan\\theta$ : un angle et cet angle augmenté de $180^{\\circ}$ ont la même tangente.' },
      ],
      blocks: [
        {
          kind: 'para',
          text:
            "La pente, l'angle avec Ox et l'ordonnée à l'origine décrivent chacun un aspect de la même droite. Les deux premiers décrivent son inclinaison : de combien elle penche. Le troisième décrit sa position.",
        },
        {
          kind: 'intuition',
          label: 'Comme un escalier',
          text:
            "La pente m, c'est juste « de combien tu montes, pour un pas que tu avances ». Un escalier aux marches hautes et courtes a une pente élevée. Une route de montagne annoncée à 8% monte de 8 m tous les 100 m parcourus à l'horizontale. $m = \\dfrac{\\Delta y}{\\Delta x}$ ne dit rien d'autre, avec des lettres.",
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'vectorPlane',
            xMin: -2,
            xMax: 2.5,
            yMin: -1,
            yMax: 6,
            vectors: [{ from: { x: -1.6, y: -0.7713 }, to: { x: 2, y: 5.4641 }, tone: 'accent', arrow: false }],
            points: [{ x: 0, y: 2, label: 'p = 2', tone: 'tip', labelPos: 'left' }],
            angleArcs: [
              { cx: -1.1547, cy: 0, fromDeg: 0, toDeg: 60, radiusPx: 24, label: '60°', tone: 'attn' },
              { cx: 0, cy: 2, fromDeg: 60, toDeg: 90, radiusPx: 20, label: '30°', tone: 'good' },
            ],
            caption:
              "d : y = √3·x + 2. Pente m = √3, angle avec Ox = 60° (orange), angle avec Oy = 30° (vert), ordonnée à l'origine p = 2",
          },
        },
        {
          kind: 'methode',
          label: 'Méthode',
          items: [
            '**Pente** — $m = \\frac{\\Delta y}{\\Delta x}$. C\'est le rapport des composantes du vecteur directeur. Elle **n\'existe pas** pour une verticale.',
            '**Angle avec Ox** — $m = \\tan\\theta$, avec θ dans $[0°;180°[$. Pour une verticale, θ = 90° : la pente n\'existe pas, mais l\'angle si.',
            "**Angle avec Oy** — $\\theta_{Oy} = 90° - \\theta_{Ox}$, ramené dans $[0°;180°[$ : si le résultat est négatif, ajoute 180°. Une verticale fait donc 0° avec Oy, et une horizontale 90°. Une droite à 135° avec Ox fait 135° avec Oy.",
            "**Ordonnée à l'origine** — p, c'est la valeur de y quand x = 0. C'est le point où la droite coupe Oy. Elle n'existe pas pour une verticale.",
            '**Depuis l\'implicite** $ax+by+c=0$ (avec $b \\neq 0$) — isole y : $m = -\\frac{a}{b}$ et $p = -\\frac{c}{b}$.',
          ],
        },
        {
          kind: 'para',
          text:
            "**Comment se mesure l'angle avec Oy ?** L'angle avec Ox part du demi-axe positif de Ox. Le demi-axe positif est la moitié de l'axe du côté des nombres positifs. L'angle tourne dans le sens inverse des aiguilles d'une montre, vers le demi-axe positif de Oy, jusqu'à la droite. L'angle avec Oy fait le chemin dans l'autre sens. Il part du **demi-axe positif de Oy** et tourne dans le **sens des aiguilles d'une montre**, jusqu'à la droite. On le prend lui aussi dans $[0^{\\circ};180^{\\circ}[$ : c'est exactement $90^{\\circ} - \\theta_{Ox}$, ramené dans cet intervalle. Ce n'est donc pas toujours le plus petit angle entre la droite et l'axe. Une droite à $135^{\\circ}$ de Ox fait aussi $135^{\\circ}$ avec Oy. Pourtant, elle ne « penche » que de $45^{\\circ}$ par rapport à cet axe.",
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'vectorPlane',
            xMin: -1.5,
            xMax: 3.5,
            yMin: -1.2,
            yMax: 3.4875,
            vectors: [{ from: { x: -1.2, y: 3.2 }, to: { x: 3.2, y: -1.2 }, tone: 'accent', arrow: false }],
            points: [
              { x: 2, y: 0, tone: 'ink', node: true },
              { x: 0, y: 2, tone: 'ink', node: true },
              { x: -0.95, y: 2.6, label: 'd', tone: 'accent', node: false },
            ],
            angleArcs: [
              { cx: 2, cy: 0, fromDeg: 0, toDeg: 135, radiusPx: 22, label: '135°', tone: 'attn' },
              { cx: 0, cy: 2, fromDeg: -45, toDeg: 90, radiusPx: 30, label: '135°', tone: 'good' },
            ],
            caption:
              "d : $y = -x + 2$. L'angle avec $Ox$ (orange) part du demi-axe positif de $Ox$, dans le sens inverse des aiguilles d'une montre. L'angle avec $Oy$ (vert) part du demi-axe positif de $Oy$, dans le sens des aiguilles d'une montre. On calcule $90^{\\circ} - 135^{\\circ} = -45^{\\circ}$ ; plus $180^{\\circ}$, cela donne $135^{\\circ}$",
          },
        },
        {
          kind: 'exemple',
          badge: 'équation → pente, angles, p',
          formula: 'd : y = √3·x + 2',
          steps: [
            { tag: 'pente', text: 'm = √3' },
            { tag: 'angle avec Ox', text: '$\\tan\\theta = \\sqrt{3} \\to \\theta = 60°$' },
            { tag: 'angle avec Oy', text: '90° − 60° = 30°' },
          ],
          result: { tag: "ordonnée à l'origine", text: "p = 2 (le nombre seul de la forme explicite)" },
        },
        {
          kind: 'piege',
          label: "Piège — l'angle n'est pas toujours la pente",
          text:
            "Une pente négative correspond à un angle avec Ox **obtus** (entre 90° et 180°), jamais à un angle négatif ! Un angle obtus est plus grand qu'un angle droit. L'angle θ reste toujours mesuré dans $[0°;180°[$. On le mesure depuis le demi-axe positif de Ox, dans le sens inverse des aiguilles d'une montre.",
        },
        {
          kind: 'exemple',
          badge: 'pente négative',
          formula: 'd : 2x + 2y − 3 = 0',
          steps: [
            { tag: 'isoler y', text: '$2y = -2x + 3 \\to y = -x + \\frac{3}{2}$ : $m = -1$ et $p = \\frac{3}{2}$' },
            { tag: 'angle avec Ox', text: '$\\tan\\theta = -1$ ; la calculatrice donne $\\tan^{-1}(-1) = -45°$, hors de $[0°;180°[$ : on ajoute 180°, $\\theta = 135°$ (obtus)' },
            { tag: 'angle avec Oy', text: '90° − 135° = −45°, négatif : on ajoute 180°, soit 135°' },
          ],
          result: { tag: 'résultat', text: '$m = -1$, angle avec $Ox$ $135^\\circ$, angle avec $Oy$ $135^\\circ$, $p = \\dfrac{3}{2}$' },
        },
        {
          kind: 'exemple',
          badge: 'angle non remarquable',
          formula: 'd : y = 2x − 3',
          steps: [
            { tag: 'pente', text: 'm = 2' },
            { tag: 'angle avec Ox', text: '$\\tan\\theta = 2 \\to \\theta = \\tan^{-1}(2) \\approx 63{,}4°$ (calculatrice en degrés)' },
            { tag: 'angle avec Oy', text: '90° − 63,4° ≈ 26,6°' },
          ],
          result: { tag: "ordonnée à l'origine", text: 'p = −3' },
        },
        {
          kind: 'atelier',
          tag: 'pente-angle-widget',
          label: 'Manipule toi-même : pente et angle',
          caption:
            "Fais tourner la droite (angle θ avec Ox) et déplace-la (ordonnée à l'origine p). La pente m = tan θ se lit sur l'escalier : on avance de 1, on monte de m. Une pente négative donne un angle obtus, jamais un angle négatif. La calculatrice affiche alors tan⁻¹(m) < 0 : il faut ajouter 180°. À 90°, la droite est verticale et n'a plus de pente. Le réglage de départ reproduit le premier exemple du point (θ = 60°, p = 2).",
        },
        {
          kind: 'entrainement',
          title: "Caractéristiques d'une droite",
          generatorId: 'gen46',
          description: ["Pars de n'importe quelle forme d'équation. Retrouve la pente, un angle (arrondi au degré) ou l'ordonnée à l'origine."],
          chantier: '4e',
          whereLabel: "4e → « 46. Caractéristiques d'une droite »",
        },
        {
          kind: 'application',
          titre: 'Lire un panneau « 10 % » sur la route',
          domaines: ['Sécurité routière', 'Génie civil'],
          text:
            'Au bord d\'une route de montagne, un panneau annonce parfois une descente de « 10 % ». ' +
            'Ce nombre n\'est pas un angle : c\'est la pente $m$, écrite en pour cent. ' +
            'La route descend de 10 m pour 100 m parcourus à l\'horizontale. Donc $m = \\dfrac{10}{100} = 0{,}1$. ' +
            'Pour trouver l\'angle, on utilise $m = \\tan\\theta$. ' +
            'La calculatrice donne $\\theta \\approx 5{,}7^\\circ$, bien moins que $10^\\circ$. ' +
            'Une pente de 100 % n\'est pas un mur : c\'est un angle de $45^\\circ$, car $\\tan 45^\\circ = 1$. ' +
            'Les ingénieurs des routes donnent les pentes en pour cent, ceux des chemins de fer souvent en pour mille. ' +
            'C\'est pratique pour calculer les hauteurs : ' +
            'sur 2 km à 10 %, la route descend de $2\\,000 \\times 0{,}1 = 200$ m.',
        },
        {
          kind: 'exemple',
          badge: 'pente par deux points',
          formula: R`La droite d passe par $A(-2\,;5)$ et $B(4\,;1)$. Calcule sa pente et l'angle qu'elle forme avec Ox.`,
          steps: [
            { tag: 'pente', text: R`$m = \dfrac{y_B - y_A}{x_B - x_A} = \dfrac{1-5}{4-(-2)} = \dfrac{-4}{6} = -\dfrac{2}{3}$` },
            { tag: 'vecteur directeur', text: R`$\begin{pmatrix} 1 \\ m \end{pmatrix} = \begin{pmatrix} 1 \\ -\frac{2}{3} \end{pmatrix}$, ou $\begin{pmatrix} 3 \\ -2 \end{pmatrix}$ sans fraction` },
            { tag: 'angle avec Ox', text: R`la calculatrice donne $\tan^{-1}\left(-\dfrac{2}{3}\right) \approx -33{,}7^\circ$ ; on ajoute $180^\circ$ : $\theta \approx 146{,}3^\circ$` },
          ],
          result: { tag: 'résultat', text: R`$m = -\dfrac{2}{3}$ et $\theta \approx 146{,}3^\circ$ : un angle obtus, la droite descend` },
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — pourquoi la pente vaut tan θ',
          blocks: [
            {
              kind: 'para',
              text: R`Prends une droite d qui n'est pas verticale, et deux de ses points $A(x_A\,;y_A)$ et $B(x_B\,;y_B)$, avec $x_A < x_B$. Sa pente est le rapport des composantes de $\vec{AB}$ : $m = \dfrac{y_B - y_A}{x_B - x_A}$. On dit aussi le **coefficient angulaire** de d.`,
            },
            {
              kind: 'illustration',
              illustration: {
                kind: 'vectorPlane',
                xMin: -0.5,
                xMax: 6,
                yMin: -0.5,
                yMax: 5.6,
                grid: true,
                vectors: [
                  { from: { x: -0.2, y: 0.2 }, to: { x: 5.6, y: 4.0667 }, tone: 'accent', arrow: false },
                  { from: { x: 1, y: 1 }, to: { x: 4, y: 1 }, tone: 'faint', dashed: true, arrow: false },
                  { from: { x: 4, y: 1 }, to: { x: 4, y: 3 }, tone: 'faint', dashed: true, arrow: false },
                ],
                points: [
                  { x: 1, y: 1, label: 'A', tone: 'ink', labelPos: 'left' },
                  { x: 4, y: 3, label: 'B', tone: 'ink', labelPos: 'above' },
                  { x: 4, y: 1, label: 'C', tone: 'ink', labelPos: 'right' },
                  { x: 2.5, y: 1, label: 'xB − xA', tone: 'ink', node: false, labelPos: 'below' },
                  { x: 4, y: 2, label: 'yB − yA', tone: 'ink', node: false, labelPos: 'right' },
                ],
                angleArcs: [{ cx: 1, cy: 1, fromDeg: 0, toDeg: 33.69, radiusPx: 26, label: 'θ', tone: 'attn' }],
                rightAngleMarkers: [{ vertex: { x: 4, y: 1 }, arm1: { x: 1, y: 1 }, arm2: { x: 4, y: 3 } }],
                caption: R`le triangle ACB est rectangle en C : $\tan\theta = \dfrac{CB}{AC} = \dfrac{y_B - y_A}{x_B - x_A} = m$`,
              },
            },
            {
              kind: 'para',
              text: R`Place le point $C(x_B\,;y_A)$. Le triangle ACB est rectangle en C. Si la droite monte, l'angle en A est l'angle θ avec Ox. Alors $\tan\theta = \dfrac{CB}{AC} = \dfrac{y_B - y_A}{x_B - x_A} = m$.`,
            },
            {
              kind: 'para',
              text: R`Si la droite descend, l'angle en A vaut $180^\circ - \theta$. Cette fois, $CB = y_A - y_B$. Donc $\tan(180^\circ - \theta) = \dfrac{y_A - y_B}{x_B - x_A} = -m$. Or $\tan(180^\circ - \theta) = -\tan\theta$ (angles supplémentaires, [[4e/cercle-trigonometrique-triangles#associes]]). On retrouve $m = \tan\theta$.`,
            },
            {
              kind: 'para',
              text: R`Pour une horizontale, $m = 0$ et $\theta = 0^\circ$ : là aussi, $\tan 0^\circ = 0$.`,
            },
          ],
        },
        { kind: 'video', title: 'Pente, angle avec les axes, ordonnée à l\'origine', youtubeId: 'DynRBiFZ1bs' },
      ],
    },

    {
      id: 'ecrire-equation',
      number: 4,
      title: R`Écrire directement l'équation d'une droite`,
      kicker: R`deux points, un point et une pente, un point et un angle → y − yA = m(x − xA)`,
      titreCourt: R`Écrire l'équation`,
      partie: R`Écrire, lire et tracer une droite`,
      // Redécoupage du 17/12/2026 (synthèses du manuel) : point nouveau, fait de blocs d'anciens points.
      essentiel: [
        R`L'énoncé donne deux points, un point et un vecteur, un point et une pente, ou un point et un angle. On en tire un point et un vecteur directeur.`,
        R`Par un point A et une pente m : $y - y_A = m\,(x - x_A)$. Avec deux points, $m = \dfrac{y_B - y_A}{x_B - x_A}$.`,
        R`Deux points de même abscisse : droite verticale $x = x_A$. Deux points de même ordonnée : droite horizontale $y = y_A$.`,
      ],
      enTroisPhrases: [
        R`On écrit l'équation d'une droite à partir de ce que donne l'énoncé.`,
        R`Par un point et une pente : $y - y_A = m\,(x - x_A)$.`,
        R`Deux points de même abscisse donnent une verticale $x = x_A$, sans pente.`,
      ],
      cartes: [
        { question: 'Quel vecteur directeur pour une droite de pente m ?', reponse: '$\\begin{pmatrix} 1 \\\\ m \\end{pmatrix}$.' },
        { question: R`Écris l'équation de la droite qui passe par $A(-1\,;2)$ et a pour pente 4.`, reponse: R`$y - 2 = 4\,(x + 1)$, soit $y = 4x + 6$.` },
        { question: R`Quelle est l'équation de la droite qui passe par $A(2\,;5)$ et $B(2\,;-1)$ ?`, reponse: R`$x = 2$ : les deux points ont la même abscisse, la droite est verticale.` },
      ],
      origineCartes: ['reperer:1', null, null],
      utilise: [
        { cible: '4e/calcul-vectoriel#directeur', poids: 'indispensable', rappel: 'Un **vecteur directeur** de d est un vecteur défini par deux points distincts de d : une droite en a une infinité, tous colinéaires entre eux. La droite $y = mx + p$ a pour vecteur directeur $\\begin{pmatrix} 1 \\\\ m \\end{pmatrix}$ ; une droite horizontale $\\begin{pmatrix} k \\\\ 0 \\end{pmatrix}$, une droite verticale $\\begin{pmatrix} 0 \\\\ k \\end{pmatrix}$, avec $k \\neq 0$.' },
        { cible: '4e/cercle-trigonometrique-triangles#cercle', poids: 'utile', rappel: 'Sur le cercle trigonométrique, le point associé à θ a pour coordonnées $(\\cos\\theta\\,;\\sin\\theta)$ ; dans le quadrant II, seul le sinus est positif.' },
      ],
      origineBlocs: [null, 'reperer:4', 'reperer:5', 'reperer:6', null, null, 'reperer:7', 'reperer:19', null],
      blocks: [
        {
          kind: 'para',
          text: R`Pour écrire l'équation d'une droite, il faut un point et une direction. L'énoncé ne les donne pas toujours tels quels. Il peut donner deux points, un point et une pente, ou un point et un angle. On en tire d'abord un point et un vecteur directeur. Pour les cas courants, une formule fait ce travail en une ligne.`,
        },
        {
          kind: 'illustrationGroup',
          items: [
            {
              kind: 'vectorPlane',
              xMin: -0.5,
              xMax: 6.5,
              yMin: -0.5,
              yMax: 4,
              showAxes: false,
              vectors: [
                { from: { x: 0, y: 0.5 }, to: { x: 6, y: 3.5 }, tone: 'faint', dashed: true, arrow: false },
                { from: { x: 1, y: 1 }, to: { x: 5, y: 3 }, tone: 'accent' },
              ],
              points: [
                { x: 1, y: 1, label: 'A', tone: 'ink', labelPos: 'below' },
                { x: 5, y: 3, label: 'B', tone: 'ink', labelPos: 'above' },
              ],
              caption: 'deux points → $\\vec{AB}$',
            },
            {
              kind: 'vectorPlane',
              xMin: -0.5,
              xMax: 6,
              yMin: -0.5,
              yMax: 3.2,
              showAxes: false,
              vectors: [
                { from: { x: -0.3, y: 0 }, to: { x: 5.5, y: 0 }, tone: 'faint', arrow: false },
                { from: { x: 0.3, y: 0 }, to: { x: 3.58, y: 2.29 }, tone: 'accent' },
              ],
              points: [{ x: 0.3, y: 0, label: 'A', tone: 'ink', labelPos: 'below' }],
              angleArcs: [{ cx: 0.3, cy: 0, fromDeg: 0, toDeg: 35, radiusPx: 20, label: 'θ', tone: 'attn' }],
              caption: 'point + angle θ → $\\begin{pmatrix} \\cos\\theta \\\\ \\sin\\theta \\end{pmatrix}$',
            },
            {
              kind: 'vectorPlane',
              xMin: -0.3,
              xMax: 6,
              yMin: -0.3,
              yMax: 4,
              showAxes: false,
              vectors: [
                { from: { x: 0.3, y: 0.5 }, to: { x: 5.3, y: 3.5 }, tone: 'accent' },
                { from: { x: 2.8, y: 2 }, to: { x: 3.8, y: 2 }, tone: 'faint', dashed: true, arrow: false },
                { from: { x: 3.8, y: 2 }, to: { x: 3.8, y: 2.6 }, tone: 'faint', dashed: true, arrow: false },
              ],
              points: [
                { x: 0.3, y: 0.5, label: 'A', tone: 'ink', labelPos: 'below' },
                { x: 3.3, y: 1.8, label: '1', tone: 'ink', node: false, labelPos: 'below' },
                { x: 4.05, y: 2.3, label: 'm', tone: 'ink', node: false, labelPos: 'right' },
              ],
              caption: 'point + pente m → $\\begin{pmatrix} 1 \\\\ m \\end{pmatrix}$',
            },
          ],
        },
        { kind: 'subheading', text: '5 types de données de départ' },
        {
          kind: 'featureTable',
          headers: ['Donnée fournie', 'Vecteur directeur obtenu'],
          rows: [
            ['Deux points A, B', '$\\vec{AB} = \\begin{pmatrix} x_B-x_A \\\\ y_B-y_A \\end{pmatrix}$'],
            ['Un point et un vecteur', 'le vecteur donné, tel quel'],
            ['Un point et un angle avec Ox', '$(\\cos\\theta ; \\sin\\theta)$, ramené à des coordonnées exactes pour un angle remarquable'],
            ['Un point et un angle α avec Oy', "$(\\sin\\alpha ; \\cos\\alpha)$ — même principe, l'angle avec Ox valant alors 90° − α (α se mesure depuis le demi-axe positif de Oy, voir point [[#caracteristiques]])"],
            ['Un point et une pente m', '$\\begin{pmatrix} 1 \\\\ m \\end{pmatrix}$'],
          ],
        },
        {
          kind: 'methode',
          label: "Méthode — écrire directement l'équation",
          items: [
            R`**Par un point et une pente** m : $y - y_A = m\,(x - x_A)$. Un point $M(x\,;y)$ est sur la droite quand la pente de A vers M vaut m : $\dfrac{y - y_A}{x - x_A} = m$.`,
            R`**Par deux points** $A(x_A\,;y_A)$ et $B(x_B\,;y_B)$, avec $x_A \neq x_B$ : calcule la pente $m = \dfrac{y_B - y_A}{x_B - x_A}$, puis écris $y - y_A = m\,(x - x_A)$.`,
            R`**Deux points de même abscisse** ($x_A = x_B$) : la droite est verticale, d'équation $x = x_A$. Elle n'a pas de pente.`,
            R`**Deux points de même ordonnée** ($y_A = y_B$) : la droite est horizontale, d'équation $y = y_A$.`,
            R`**Par un point et un angle** θ avec Ox ($\theta \neq 90^\circ$) : la pente vaut $m = \tan\theta$. Puis on fait comme avec une pente.`,
          ],
        },
        {
          kind: 'exemple',
          badge: 'par deux points, puis deux points de même abscisse',
          formula: R`Écris une équation de la droite d qui passe par $A(1\,;-2)$ et $B(3\,;4)$. Fais de même pour la droite e qui passe par $C(3\,;-1)$ et $D(3\,;4)$.`,
          steps: [
            { tag: 'pente de d', text: R`$m = \dfrac{4-(-2)}{3-1} = \dfrac{6}{2} = 3$` },
            { tag: 'équation de d', text: R`$y - (-2) = 3\,(x - 1)$, donc $y + 2 = 3x - 3$ et $y = 3x - 5$` },
            { tag: 'contrôle avec B', text: R`$3 \cdot 3 - 5 = 4$ : B est bien sur d` },
            { tag: 'droite e', text: R`C et D ont la même abscisse 3 : e est verticale, elle n'a pas de pente` },
          ],
          result: { tag: 'résultat', text: R`$d : y = 3x - 5$, soit $3x - y - 5 = 0$ ; $e : x = 3$` },
        },
        {
          kind: 'exemple',
          badge: 'point et angle de 30° avec Oy',
          formula: 'La droite d passe par A(2 ; −1) et forme un angle de 30° avec Oy. Trouve un vecteur directeur à coordonnées exactes, puis une équation de d.',
          steps: [
            { tag: 'vecteur (sin α ; cos α)', text: '$\\alpha = 30^{\\circ}$ : $\\begin{pmatrix} \\sin 30^{\\circ} \\\\ \\cos 30^{\\circ} \\end{pmatrix} = \\begin{pmatrix} \\frac{1}{2} \\\\ \\frac{\\sqrt{3}}{2} \\end{pmatrix}$' },
            { tag: 'sans fraction', text: 'on multiplie par 2 : $\\vec{u} = \\begin{pmatrix} 1 \\\\ \\sqrt{3} \\end{pmatrix}$, donc la pente vaut $m = \\sqrt{3}$ — l\'angle avec Ox vaut bien $90^{\\circ} - 30^{\\circ} = 60^{\\circ}$, et $\\tan 60^{\\circ} = \\sqrt{3}$' },
            { tag: 'équation', text: '$y + 1 = \\sqrt{3}\\,(x - 2)$, soit $y = \\sqrt{3}\\,x - 2\\sqrt{3} - 1$' },
          ],
          result: { tag: 'implicite', text: '$\\sqrt{3}\\,x - y - 2\\sqrt{3} - 1 = 0$' },
        },
        {
          kind: 'entrainement',
          title: "Équation d'une droite",
          generatorId: 'gen42',
          description: [
            "Pars de l'un des 5 types de données. Extrais le point et le vecteur directeur. Puis écris la forme demandée.",
          ],
          chantier: '4e',
          whereLabel: "4e → « 42. Équation d'une droite »",
        },
        { kind: 'video', title: 'Écrire directement l\'équation d\'une droite', youtubeId: 'ibYzq7isLiE' },
      ],
    },

    {
      id: 'lire-tracer',
      number: 5,
      title: 'Lire une droite sur un graphe, la tracer depuis son équation',
      kicker: 'deux compétences réciproques, sur le même quadrillage',
      titreCourt: 'Lire et tracer',
      partie: 'Écrire, lire et tracer une droite',
      essentiel: [
        "Lire une droite : deux points à coordonnées entières, puis le vecteur directeur qui les relie. On le réduit à sa forme **primitive** : on divise ses composantes par leur PGCD.",
        "Sur $y = mx + p$ : p se lit là où la droite coupe Oy. Le nombre m se lit en « escalier » : on avance de 1, on monte de m.",
        'Tracer : deux points suffisent, souvent les intersections avec les axes ; en paramétrique, t = 0 puis t = 1.',
      ],
      enTroisPhrases: [
        'On lit l\'équation d\'une droite sur un graphique, ou on la trace depuis son équation.',
        'Sur $y = mx + p$, $p$ se lit sur l\'axe Oy ; on avance de 1, on monte de $m$.',
        'Pour tracer, deux points suffisent, souvent là où la droite coupe les axes.',
      ],
      cartes: [
        { question: 'Quelle est la forme primitive de $\\begin{pmatrix} 4 \\\\ 2 \\end{pmatrix}$ ?', reponse: '$\\begin{pmatrix} 2 \\\\ 1 \\end{pmatrix}$ : on divise par le PGCD, 2.' },
        { question: 'Comment lire la pente m sur un graphe ?', reponse: "On avance de 1 vers la droite. Puis on compte de combien la droite monte (m > 0) ou descend (m < 0)." },
        { question: 'Quels deux points pour tracer une droite donnée en paramétrique ?', reponse: "t = 0 donne le point de départ ; t = 1 donne le point de départ déplacé du vecteur directeur." },
      ],
      utilise: [
        { cible: '4e/calcul-vectoriel#composantes', poids: 'indispensable', rappel: 'Dans un repère, deux nombres suffisent à décrire un vecteur : ses **composantes**, « arrivée moins départ » : $\\vec{AB}\\begin{pmatrix} x_B-x_A \\\\ y_B-y_A \\end{pmatrix}$.' },
      ],
      blocks: [
        { kind: 'video', title: 'Lire une droite sur un graphe, la tracer depuis son équation', youtubeId: 'szvsSxeuazA' },
        {
          kind: 'para',
          text:
            "Il y a deux compétences, l'une à l'envers de l'autre. Tu peux partir d'un dessin pour en écrire l'équation. Ou partir d'une équation pour la dessiner. Dans les deux sens, tout repose sur deux points à coordonnées entières.",
        },
        { kind: 'subheading', text: 'Lire une droite sur un graphe' },
        {
          kind: 'para',
          text:
            "Repère deux points de la droite dont les coordonnées sont entières. Le quadrillage les rend faciles à voir. Calcule ensuite le vecteur directeur qui relie ces deux points. Pour garder de petits nombres, réduis-le toujours à sa forme **primitive**. Divise ses deux composantes par leur PGCD, leur plus grand diviseur commun.",
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'vectorPlane',
            xMin: -2.5,
            xMax: 4.5,
            yMin: -1,
            yMax: 3,
            grid: true,
            vectors: [
              { from: { x: -2, y: -0.5 }, to: { x: 4, y: 2.5 }, tone: 'faint', arrow: false },
              { from: { x: -1, y: 0 }, to: { x: 3, y: 2 }, tone: 'accent' },
            ],
            points: [
              { x: -1, y: 0, label: '(−1 ; 0)', tone: 'ink', labelPos: 'below' },
              { x: 3, y: 2, label: '(3 ; 2)', tone: 'ink', labelPos: 'above' },
              { x: 1.2, y: 1.4, vectorLabel: [{ text: 'u', vector: true }], tone: 'accent', node: false },
            ],
            caption:
              'vecteur directeur brut $\\begin{pmatrix} 4 \\\\ 2 \\end{pmatrix}$, réduit à sa forme ' +
              'primitive $\\begin{pmatrix} 2 \\\\ 1 \\end{pmatrix}$',
          },
        },
        {
          kind: 'para',
          text:
            "Si la droite n'est pas verticale, tu peux aussi lire directement son équation explicite $y = mx + p$. Le nombre p est l'ordonnée du point où elle coupe l'axe Oy. L'ordonnée d'un point est sa deuxième coordonnée : sa hauteur. Le nombre m se lit en « escalier ». Avance de 1 vers la droite, et compte de combien la droite monte (m > 0) ou descend (m < 0). Sur la figure : $p = \\frac{1}{2}$ et $m = \\frac{1}{2}$, donc $y = \\frac{1}{2}x + \\frac{1}{2}$.",
        },
        { kind: 'subheading', text: 'Tracer une droite depuis son équation' },
        { kind: 'para', text: "Dans l'autre sens, il suffit de trouver deux points, quelle que soit la forme de départ." },
        {
          kind: 'methode',
          label: 'Méthode',
          items: [
            "**Implicite ou explicite** — choisis une valeur de x (ou de y), calcule l'autre coordonnée. Répète avec une deuxième valeur. Les **intersections avec les axes** (x=0, puis y=0) sont les points où la droite coupe les axes. Ce sont souvent les deux points les plus simples à lire.",
            "**Paramétrique** — le point de départ s'obtient avec t=0. Pour un second point, prends n'importe quelle autre valeur de t. Avec t=1, tu obtiens directement le point de départ déplacé du vecteur directeur.",
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'vectorPlane',
            xMin: -1.5,
            xMax: 3,
            yMin: -4.5,
            yMax: 2.5,
            grid: true,
            vectors: [{ from: { x: -1, y: -4 }, to: { x: 2.5, y: 3 }, tone: 'accent', arrow: false }],
            points: [
              { x: 1, y: 0, label: '(1 ; 0)', tone: 'ink', labelPos: 'right' },
              { x: 0, y: -2, label: '(0 ; −2)', tone: 'ink', labelPos: 'left' },
              { x: 2, y: 2, label: 'd : y = 2x − 2', tone: 'ink', node: false },
            ],
            caption: 'les deux intersections avec les axes suffisent pour tracer la droite en entier',
          },
        },
        {
          kind: 'application',
          titre: 'Positionner un objet à l\'écran, pixel par pixel',
          illustrations: [
            {
              kind: 'vectorPlane',
              xMin: -0.5,
              xMax: 7,
              yMin: -0.5,
              yMax: 5,
              grid: true,
              vectors: [{ from: { x: 1, y: 1 }, to: { x: 6, y: 4 }, tone: 'accent' }],
              points: [
                { x: 1, y: 1, label: 'P₁ (1 ; 1)', tone: 'ink', labelPos: 'below' },
                { x: 6, y: 4, label: 'P₂ (6 ; 4)', tone: 'ink', labelPos: 'above' },
                { x: 2, y: 2, tone: 'good' },
                { x: 3, y: 2, tone: 'good' },
                { x: 4, y: 3, tone: 'good' },
                { x: 5, y: 3, tone: 'good' },
              ],
              caption:
                "Pour tracer un trait net de P₁ à P₂ sur un écran, le logiciel calcule l'équation de la droite (ici pente 0,6). Puis, pour chaque colonne x, il arrondit l'ordonnée que donne cette équation : ce sont les pixels allumés (points verts).",
            },
          ],
          text:
            "Un écran d'ordinateur, de téléphone ou de console est en fait un immense quadrillage de points : les pixels. Ils sont repérés comme dans ce chapitre, par une abscisse (la colonne) et une ordonnée (la ligne). L'origine (0 ; 0) est souvent dans le coin en haut à gauche, plutôt qu'au centre. Déplacer un personnage dans un jeu vidéo, dessiner une fenêtre, afficher un texte : tout cela revient à calculer une position (x ; y). Pour tracer un trait net entre deux points, on résout parfois une équation de droite. C'est la méthode que les logiciels de dessin utilisent pour relier deux pixels par une ligne droite.",
          domaines: ['Informatique', 'Jeux vidéo'],
        },
        {
          kind: 'entrainement',
          title: 'Lecture graphique',
          generatorId: 'gen43',
          description: [
            "Lis deux points entiers sur un graphe. Puis retrouve l'équation de la droite (cartésienne ou paramétrique).",
          ],
          chantier: '4e',
          whereLabel: "4e → « 43. Lecture graphique — équation d'une droite »",
        },
        {
          kind: 'entrainement',
          title: 'Construction graphique',
          generatorId: 'gen44',
          description: [
            "Pars d'une équation, sous l'une des 4 formes. Place les deux points qui permettent de la tracer.",
          ],
          chantier: '4e',
          whereLabel: '4e → « 44. Construction graphique — tracer une droite »',
        },
        {
          kind: 'entrainement',
          title: 'Lire une droite : associer droites et équations',
          generatorId: 'gen132',
          description: [
            "Quatre droites, quatre équations sous des formes différentes : associe-les. Puis lis une pente et une ordonnée à l'origine en escalier. Repère aussi l'écriture impossible pour une droite verticale ou horizontale.",
          ],
          chantier: '4e',
          whereLabel: '4e → « 132. Lire une droite : associer droites et équations »',
        },
      ],
    },

    {
      id: 'paralleles',
      number: 6,
      title: R`Droites parallèles`,
      kicker: R`vecteurs directeurs colinéaires ⟺ même pente m = m′`,
      titreCourt: R`Droites parallèles`,
      partie: R`Deux droites : position et distance`,
      // Redécoupage du 17/12/2026 (synthèses du manuel) : héritier principal de l'ancien point « relations ».
      anciensIds: ['relations'],
      essentiel: [
        '**Parallèles** ⟺ critère de colinéarité nul : $\\alpha \\cdot \\beta\' - \\beta \\cdot \\alpha\' = 0$ ; en pentes, $m = m\'$.',
        R`Deux droites parallèles $ax + by + c = 0$ ne diffèrent que par c. Pour la parallèle par un point, on garde a et b, puis on calcule c.`,
      ],
      enTroisPhrases: [
        R`Deux droites parallèles ont la même direction.`,
        R`Leurs vecteurs directeurs sont colinéaires ; en pentes, $m = m'$.`,
        R`Deux parallèles $ax + by + c = 0$ ne diffèrent que par le nombre c.`,
      ],
      cartes: [
        { question: 'Quel critère dit que deux droites sont parallèles ?', reponse: 'Le critère de colinéarité de leurs vecteurs directeurs est nul : $\\alpha \\cdot \\beta\' - \\beta \\cdot \\alpha\' = 0$.' },
        { question: 'Parallèle à $3x - y + 2 = 0$ passant par A(1 ; 4) ?', reponse: '$3x - y + c = 0$ avec $3 - 4 + c = 0$ : $3x - y + 1 = 0$.' },
        { question: R`$y = 2x + 1$ et $4x - 2y + 7 = 0$ : quelle relation ?`, reponse: R`La seconde s'écrit $y = 2x + \dfrac{7}{2}$ : même pente 2, ce sont des parallèles distinctes.` },
      ],
      origineCartes: ['relations:0', 'relations:2', null],
      utilise: [
        { cible: '4e/calcul-vectoriel#colinearite', poids: 'indispensable', rappel: 'Critère de colinéarité : $\\vec{u}$ et $\\vec{v}$ sont colinéaires ⟺ $x_u \\cdot y_v - y_u \\cdot x_v = 0$ : les produits en croix sont égaux.' },
      ],
      origineBlocs: ['relations:0', 'relations:1', 'relations:3', 'relations:4', null, 'relations:7', 'relations:8', null, 'relations:19'],
      blocks: [
        { kind: 'video', title: 'Droites parallèles', youtubeId: 'dycI7L_9Hbg' },
        {
          kind: 'para',
          text:
            "Il y a deux critères sur les vecteurs directeurs, à ne jamais confondre. Ce sont les mêmes que pour la colinéarité et l'orthogonalité de vecteurs, appliqués ici à des droites. Deux vecteurs orthogonaux sont perpendiculaires. Leur produit scalaire est nul. Pour calculer le produit scalaire, on multiplie les premières composantes, on multiplie les deuxièmes, puis on additionne.",
        },
        {
          kind: 'illustrationGroup',
          items: [
            {
              kind: 'vectorPlane',
              xMin: -1.5,
              xMax: 8,
              yMin: -1,
              yMax: 4,
              showAxes: false,
              vectors: [
                { from: { x: -0.9, y: -0.3 }, to: { x: 7.5, y: 2.5 }, tone: 'faint', arrow: false },
                { from: { x: -0.9, y: 0.7 }, to: { x: 7.5, y: 3.5 }, tone: 'faint', arrow: false },
                { from: { x: 1.8, y: 0.6 }, to: { x: 5.4, y: 1.8 }, tone: 'accent' },
                { from: { x: 1.8, y: 1.6 }, to: { x: 5.4, y: 2.8 }, tone: 'accent' },
              ],
              caption: 'parallèles — vecteurs directeurs colinéaires',
            },
            {
              kind: 'vectorPlane',
              xMin: -1.5,
              xMax: 7.5,
              yMin: -0.5,
              yMax: 4.5,
              showAxes: false,
              vectors: [
                { from: { x: -0.9, y: 0.7 }, to: { x: 6.9, y: 3.3 }, tone: 'faint', arrow: false },
                { from: { x: 3.7, y: -0.1 }, to: { x: 2.3, y: 4.1 }, tone: 'faint', arrow: false },
                { from: { x: 2.1, y: 1.7 }, to: { x: 5.4, y: 2.8 }, tone: 'good' },
                { from: { x: 3.3, y: 1.1 }, to: { x: 2.5, y: 3.5 }, tone: 'good' },
              ],
              rightAngleMarkers: [{ vertex: { x: 3, y: 2 }, arm1: { x: 6, y: 3 }, arm2: { x: 2, y: 5 }, size: 12 }],
              caption: 'perpendiculaires — vecteurs directeurs orthogonaux',
            },
            {
              kind: 'vectorPlane',
              xMin: -1.5,
              xMax: 6.5,
              yMin: -1.5,
              yMax: 4.5,
              showAxes: false,
              vectors: [
                { from: { x: -1, y: 3 }, to: { x: 6, y: -1 }, tone: 'bad', arrow: false },
                { from: { x: -0.5, y: -1 }, to: { x: 5, y: 4 }, tone: 'bad', arrow: false },
              ],
              caption: "ni l'un ni l'autre : sécantes, sans angle droit",
            },
          ],
        },
        {
          kind: 'methode',
          label: 'Méthode',
          items: [
            'Prends deux vecteurs directeurs $\\vec{u}\\begin{pmatrix} \\alpha \\\\ \\beta \\end{pmatrix}$ ' +
              "et $\\vec{v}\\begin{pmatrix} \\alpha' \\\\ \\beta' \\end{pmatrix}$ (pour $ax+by+c=0$, prends $\\begin{pmatrix} -b \\\\ a \\end{pmatrix}$) :",
            "**Parallèles** ⟺ critère de colinéarité nul : $\\alpha \\cdot \\beta' - \\beta \\cdot \\alpha' = 0$. En pentes (si les deux existent), ça donne $m = m'$.",
            "**Perpendiculaires** ⟺ produit scalaire nul : $\\alpha \\cdot \\alpha' + \\beta \\cdot \\beta' = 0$. En pentes (si les deux existent), ça donne $m \\cdot m' = -1$.",
          ],
        },
        {
          kind: 'para',
          text: R`Ce point travaille les droites parallèles. Les droites perpendiculaires et le critère du produit scalaire sont au point [[#perpendiculaires]].`,
        },
        {
          kind: 'exemple',
          badge: 'parallèle par un point',
          formula: 'd : 3x − y + 2 = 0. Trouve la parallèle d′ à d passant par A(1 ; 4).',
          steps: [
            { tag: 'même direction', text: 'd′ a le même vecteur directeur, donc les mêmes a et b : $d\' : 3x - y + c = 0$' },
            { tag: 'A appartient à d′', text: '$3 \\cdot 1 - 4 + c = 0 \\to c = 1$' },
          ],
          result: { tag: 'd′', text: '$3x - y + 1 = 0$ — deux parallèles ne diffèrent que par c' },
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — deux droites parallèles ne diffèrent que par c',
          blocks: [
            {
              kind: 'para',
              text:
                "Prends $d : ax + by + c = 0$, avec a et b non tous deux nuls, et $d' : a'x + b'y + c' = 0$ une droite parallèle à d. Leurs vecteurs directeurs $\\begin{pmatrix} -b \\\\ a \\end{pmatrix}$ et $\\begin{pmatrix} -b' \\\\ a' \\end{pmatrix}$ sont colinéaires et non nuls. Il existe donc un réel $k \\neq 0$ tel que $a' = k \\cdot a$ et $b' = k \\cdot b$.",
            },
            {
              kind: 'para',
              text:
                "L'équation de d′ s'écrit donc $k \\cdot a\\,x + k \\cdot b\\,y + c' = 0$. On la divise par $k \\neq 0$ : $ax + by + \\dfrac{c'}{k} = 0$. Les coefficients de x et de y sont ceux de d : seul le terme constant (le nombre seul) change.",
            },
            {
              kind: 'para',
              text:
                "Dans l'autre sens, une droite d'équation $ax + by + c'' = 0$ a le même vecteur directeur $\\begin{pmatrix} -b \\\\ a \\end{pmatrix}$ que d. Elle est donc parallèle à d, et même confondue avec d (c'est la même droite) si $c'' = c$.",
            },
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — deux droites parallèles ont la même pente',
          blocks: [
            {
              kind: 'para',
              text: R`Prends deux droites qui ne sont pas verticales, de pentes m et m′. Elles ont pour vecteurs directeurs $\begin{pmatrix} 1 \\ m \end{pmatrix}$ et $\begin{pmatrix} 1 \\ m' \end{pmatrix}$ (point [[#ecrire-equation]]).`,
            },
            {
              kind: 'para',
              text: R`Les droites sont parallèles exactement quand ces deux vecteurs sont colinéaires. Le critère de colinéarité donne $1 \cdot m' - m \cdot 1 = 0$, soit $m' = m$.`,
            },
            {
              kind: 'para',
              text: R`Dans l'autre sens, deux droites de même pente m ont le même vecteur directeur $\begin{pmatrix} 1 \\ m \end{pmatrix}$ : elles sont parallèles. Deux verticales sont aussi parallèles, mais elles n'ont pas de pente.`,
            },
          ],
        },
        {
          kind: 'historique',
          titre: 'Une seule parallèle : la règle qui a résisté 2000 ans',
          text:
            'Vers 300 avant J.-C., **Euclide** écrit les « Éléments ». ' +
            'Il part de cinq règles qu\'il demande d\'admettre sans preuve : les postulats. ' +
            'Le cinquième est plus long que les autres. On l\'enseigne souvent sous cette forme : ' +
            'par un point hors d\'une droite passe une seule parallèle à cette droite. ' +
            'Pendant près de 2000 ans, des savants essaient de le démontrer à partir des quatre autres. ' +
            'Ils échouent tous. ' +
            'Vers 1830, le Russe Nikolaï Lobatchevski (1829) et le Hongrois János Bolyai (1832) vont plus loin. ' +
            'Ils inventent des géométries où plusieurs parallèles passent par un même point. ' +
            'On montrera plus tard qu\'elles sont aussi solides que celle d\'Euclide. ' +
            'La géométrie de ce chapitre suit Euclide. Par un point $P$, une seule droite a la pente $m$ : ' +
            '$y - y_P = m(x - x_P)$.',
          image: {
            src: '/images/historique/euclid.jpg',
            alt: 'Détail de L\'École d\'Athènes représentant Euclide',
            caption:
              'Détail de L\'École d\'Athènes (1509–1511) de Raphaël, traditionnellement identifié comme Euclide. ' +
              'Domaine public.',
          },
        },
      ],
    },

    {
      id: 'perpendiculaires',
      number: 7,
      title: R`Droites perpendiculaires`,
      kicker: R`vecteurs directeurs orthogonaux ⟺ m·m′ = −1 si aucune droite n'est verticale`,
      titreCourt: R`Droites perpendiculaires`,
      partie: R`Deux droites : position et distance`,
      // Redécoupage du 17/12/2026 (synthèses du manuel) : point nouveau, fait de blocs d'anciens points.
      essentiel: [
        '**Perpendiculaires** ⟺ produit scalaire nul : $\\alpha \\cdot \\alpha\' + \\beta \\cdot \\beta\' = 0$ ; en pentes, $m \\cdot m\' = -1$ si les deux pentes existent.',
        R`$\begin{pmatrix} a \\ b \end{pmatrix}$ tourné de 90° donne $\begin{pmatrix} -b \\ a \end{pmatrix}$ : c'est la direction d'une perpendiculaire.`,
        R`Pour une droite qui dépend d'un paramètre m, on traduit la condition par une équation en m. Puis on rejette les valeurs qui annulent à la fois $a(m)$ et $b(m)$.`,
      ],
      enTroisPhrases: [
        R`Deux droites perpendiculaires se coupent à angle droit.`,
        R`Leurs vecteurs directeurs ont un produit scalaire nul ; en pentes, $m \cdot m' = -1$.`,
        R`Une horizontale et une verticale sont perpendiculaires, mais la verticale n'a pas de pente.`,
      ],
      cartes: [
        { question: '$m_1 = 2$ et $m_2 = -\\dfrac{1}{2}$ : quelle relation entre les droites ?', reponse: 'Perpendiculaires : $m_1 \\cdot m_2 = -1$.' },
        { question: 'Une horizontale et une verticale : pourquoi $m \\cdot m\' = -1$ ne marche-t-il pas ?', reponse: 'La verticale n\'a pas de pente ; le produit scalaire, lui, marche toujours.' },
        { question: R`Quelle est la pente d'une perpendiculaire à $y = -3x + 1$ ?`, reponse: R`$m' = \dfrac{1}{3}$, car $-3 \cdot \dfrac{1}{3} = -1$.` },
      ],
      origineCartes: ['relations:1', 'relations:3', null],
      utilise: [
        { cible: '4e/calcul-vectoriel#orthogonalite', poids: 'indispensable', rappel: 'Les vecteurs $\\vec{u}$ et $\\vec{v}$ sont **orthogonaux** si et seulement si $x_u x_v + y_u y_v = 0$.' },
        { cible: '4e/equations-inequations-second-degre#formule-discriminant', poids: 'utile', rappel: 'Pour $ax^2+bx+c=0$ : $\\Delta = b^2-4ac$ ; deux solutions $\\dfrac{-b\\pm\\sqrt{\\Delta}}{2a}$ si $\\Delta>0$, une si $\\Delta=0$, aucune si $\\Delta<0$.' },
      ],
      origineBlocs: [null, 'relations:2', 'relations:5', 'relations:6', 'relations:9', 'relations:10', 'relations:11', 'relations:12', 'relations:13', 'relations:14', 'relations:15', 'relations:16', 'relations:17', 'relations:18', null],
      blocks: [
        {
          kind: 'para',
          text: R`Deux droites sont perpendiculaires quand leurs vecteurs directeurs sont orthogonaux. Leur produit scalaire est alors nul : $\alpha \cdot \alpha' + \beta \cdot \beta' = 0$. Si aucune des deux droites n'est verticale, cela revient à $m \cdot m' = -1$ : le produit des pentes vaut $-1$.`,
        },
        {
          kind: 'intuition',
          label: 'Pour visualiser la perpendicularité',
          text:
            "Tourne un vecteur $\\begin{pmatrix} a \\\\ b \\end{pmatrix}$ d'un quart de tour (90°). Ses deux composantes s'échangent, et l'une d'elles change de signe : tu obtiens $\\begin{pmatrix} -b \\\\ a \\end{pmatrix}$. C'est tout ce qu'il y a derrière le critère du produit scalaire nul. Une droite perpendiculaire à une autre, c'est simplement sa direction tournée d'un quart de tour.",
        },
        {
          kind: 'exemple',
          badge: 'perpendiculaire par un point',
          formula:
            'd : x − 2y + 1 = 0 (vecteur directeur $\\begin{pmatrix} 2 \\\\ 1 \\end{pmatrix}$). ' +
            "Trouve d′, perpendiculaire à d, passant par C(3 ; −1).",
          steps: [
            {
              tag: 'vecteur directeur de d′',
              text: 'on tourne $\\begin{pmatrix} 2 \\\\ 1 \\end{pmatrix}$ de 90° : $\\begin{pmatrix} 1 \\\\ -2 \\end{pmatrix}$ — produit scalaire $2 \\cdot 1 + 1 \\cdot (-2) = 0$ ✓',
            },
            { tag: 'vecteur normal de d′', text: 'on tourne $\\begin{pmatrix} 1 \\\\ -2 \\end{pmatrix}$ de 90° : $\\begin{pmatrix} 2 \\\\ 1 \\end{pmatrix}$' },
            { tag: 'implicite', text: '$2 \\cdot (x-3) + 1 \\cdot (y+1) = 0 \\to 2x+y-5=0$' },
          ],
          result: {
            tag: 'd′',
            text: '$2x+y-5=0$, vecteur directeur $\\begin{pmatrix} 1 \\\\ -2 \\end{pmatrix}$, passe par C(3 ; −1)',
          },
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'vectorPlane',
            xMin: -1.5,
            xMax: 5.5,
            yMin: -3.5,
            yMax: 4,
            vectors: [
              { from: { x: -1, y: 0 }, to: { x: 5, y: 3 }, tone: 'accent', arrow: false },
              { from: { x: 0.6, y: 3.8 }, to: { x: 4, y: -3 }, tone: 'good', arrow: false },
            ],
            points: [{ x: 3, y: -1, label: 'C(3 ; −1)', tone: 'good', labelPos: 'right' }],
            rightAngleMarkers: [{ vertex: { x: 1.8, y: 1.4 }, arm1: { x: 3.8, y: 2.4 }, arm2: { x: 2.8, y: -0.6 } }],
            caption: 'd et d′ se coupent à angle droit — d′ passe bien par C',
          },
        },
        {
          kind: 'exemple',
          badge: 'reconnaître la relation',
          formula: 'd₁ : y = 2x + 1 et d₂ : x + 2y − 4 = 0 — parallèles, perpendiculaires, ou ni l\'un ni l\'autre ?',
          steps: [
            { tag: 'pentes', text: '$m_1 = 2$ ; $d_2 : y = -\\frac{1}{2}x + 2$, donc $m_2 = -\\frac{1}{2}$' },
            { tag: 'produit', text: '$m_1 \\cdot m_2 = 2 \\cdot \\left(-\\frac{1}{2}\\right) = -1$' },
            { tag: 'contrôle par les directeurs', text: '$\\begin{pmatrix} 1 \\\\ 2 \\end{pmatrix} \\cdot \\begin{pmatrix} -2 \\\\ 1 \\end{pmatrix} = -2 + 2 = 0$ ✓' },
          ],
          result: { tag: 'résultat', text: 'd₁ et d₂ sont perpendiculaires' },
        },
        {
          kind: 'atelier',
          tag: 'relations-droites-widget',
          label: 'Manipule toi-même : parallèles, perpendiculaires ou sécantes ?',
          caption:
            "Règle les coefficients de d₁ et d₂. L'atelier lit un vecteur directeur (−b ; a) de chaque droite. Puis il teste le critère de colinéarité (parallèles ?) et le produit scalaire (perpendiculaires ?). Quand les droites sont sécantes, il calcule leur point d'intersection pas à pas, par substitution ou par combinaison (point [[#intersection]]). En mode Défi, trouve la position de deux droites en un seul essai. Le réglage de départ reproduit les exemples des points [[#perpendiculaires,#intersection]].",
        },
        {
          kind: 'astuce',
          text:
            "$\\begin{pmatrix} a \\\\ b \\end{pmatrix}$ tourné de 90° donne $\\begin{pmatrix} -b \\\\ a \\end{pmatrix}$ ou $\\begin{pmatrix} b \\\\ -a \\end{pmatrix}$, selon le sens du tour. Les deux sont perpendiculaires à $\\begin{pmatrix} a \\\\ b \\end{pmatrix}$. L'un est simplement l'opposé de l'autre. N'importe lequel des deux convient pour construire une perpendiculaire.",
        },
        {
          kind: 'exempleLibre',
          label: "Démonstration — d'où vient m·m′ = −1 ?",
          blocks: [
            {
              kind: 'para',
              text:
                "Prends deux droites perpendiculaires, dont aucune n'est verticale, de vecteurs directeurs $\\vec{u}\\begin{pmatrix} \\alpha \\\\ \\beta \\end{pmatrix}$ et $\\vec{v}\\begin{pmatrix} \\alpha' \\\\ \\beta' \\end{pmatrix}$. Aucune n'est verticale, donc $\\alpha \\neq 0$ et $\\alpha' \\neq 0$. Leurs pentes valent $m = \\dfrac{\\beta}{\\alpha}$ et $m' = \\dfrac{\\beta'}{\\alpha'}$.",
            },
            {
              kind: 'para',
              text:
                "Les droites sont perpendiculaires, donc le produit scalaire de leurs vecteurs directeurs est nul : $\\alpha \\cdot \\alpha' + \\beta \\cdot \\beta' = 0$. Autrement dit, $\\beta \\cdot \\beta' = -\\alpha \\cdot \\alpha'$.",
            },
            {
              kind: 'para',
              text:
                'On en déduit $m \\cdot m\' = \\dfrac{\\beta \\cdot \\beta\'}{\\alpha \\cdot \\alpha\'} = ' +
                '\\dfrac{-\\alpha \\cdot \\alpha\'}{\\alpha \\cdot \\alpha\'} = -1$, puisque $\\alpha \\cdot \\alpha\' \\neq 0$.',
            },
            {
              kind: 'para',
              text:
                "La condition « aucune n'est verticale » est indispensable. En effet, la perpendiculaire à une horizontale est verticale, et sa pente n'existe pas (voir ci-dessous).",
            },
          ],
        },
        {
          kind: 'attention',
          label: 'Une horizontale et une verticale',
          text:
            "Une droite horizontale (m = 0) et une droite verticale (pas de pente) sont perpendiculaires. Mais « m · m′ = −1 » n'a alors aucun sens : l'une des deux pentes n'existe pas. Le critère du produit scalaire, lui, marche toujours : $\\begin{pmatrix} 1 \\\\ 0 \\end{pmatrix} \\cdot \\begin{pmatrix} 0 \\\\ 1 \\end{pmatrix} = 0$.",
        },
        {
          kind: 'entrainement',
          title: 'Relations entre droites',
          generatorId: 'gen45',
          description: ['Construis la droite parallèle ou perpendiculaire à une droite donnée. Elle doit passer par un point imposé. Ou bien reconnais toi-même la relation entre deux droites.'],
          chantier: '4e',
          whereLabel: '4e → « 45. Relations entre droites (parallèle/perpendiculaire) »',
        },
        { kind: 'subheading', text: "Pour aller plus loin — droites qui dépendent d'un paramètre" },
        {
          kind: 'methode',
          label: 'Méthode — une condition, une équation en m, puis un contrôle',
          items: [
            'Écris $d_m \\equiv a(m)x+b(m)y+c(m)=0$ : chaque coefficient dépend de m, et $\\begin{pmatrix} -b(m) \\\\ a(m) \\end{pmatrix}$ est un vecteur directeur.',
            "Traduis la question. **Parallèle** à d : critère de colinéarité nul. **Perpendiculaire** : produit scalaire nul. **Passe par P** : les coordonnées de P vérifient l'équation. **Horizontale** : $a(m)=0$. **Verticale** : $b(m)=0$.",
            'Résous l\'équation en m obtenue (premier ou second degré).',
            "Contrôle chaque solution. Si $a(m)$ et $b(m)$ sont tous les deux nuls, l'équation n'est plus celle d'une droite : la valeur est rejetée. Il peut donc y avoir 0, 1 ou 2 valeurs.",
          ],
        },
        {
          kind: 'exemple',
          badge: 'droite dépendant d\'un paramètre',
          formula: 'Pour quelle(s) valeur(s) de m la droite $d_m \\equiv (m^2-4)x+(m-2)y+3=0$ est-elle horizontale ?',
          steps: [
            { tag: 'condition', text: 'horizontale ⟺ coefficient de x nul : $m^2-4=0 \\to m=2$ ou $m=-2$' },
            { tag: 'contrôle m = 2', text: '$a(2)=0$ et $b(2)=0$ : il reste $3=0$, ce n\'est pas une droite → rejetée' },
            { tag: 'contrôle m = −2', text: '$a(-2)=0$ et $b(-2)=-4 \\neq 0$ : $d_{-2} \\equiv -4y+3=0$, soit $y=\\dfrac{3}{4}$ ✓' },
          ],
          result: { tag: 'résultat', text: 'une seule valeur : $m=-2$' },
        },
        {
          kind: 'entrainement',
          title: "Droites dépendant d'un paramètre",
          generatorId: 'gen95',
          description: ["Une famille de droites dₘ dépend de m. Trouve les valeurs de m pour lesquelles dₘ est parallèle ou perpendiculaire à une droite. Ou celles pour lesquelles dₘ passe par un point, est horizontale ou verticale. Pense à contrôler que dₘ reste une droite."],
          chantier: '4e',
          whereLabel: "4e → « 95. Droites dépendant d'un paramètre »",
        },
        { kind: 'video', title: 'Droites perpendiculaires', youtubeId: '7rECO9YA6Xw' },
      ],
    },

    {
      id: 'intersection',
      number: 8,
      title: 'Intersection de deux droites',
      kicker: 'sécantes (1 point) — parallèles distinctes (0 point) — confondues (une infinité)',
      titreCourt: 'Intersection de deux droites',
      partie: 'Deux droites : position et distance',
      essentiel: [
        "Compare d'abord les vecteurs directeurs. Non colinéaires : droites **sécantes**, un seul point commun. Colinéaires : droites **confondues** si un point de l'une est sur l'autre, sinon **parallèles distinctes**.",
        'Pour des sécantes, on résout le système des deux équations, par substitution ou par combinaison linéaire.',
        'Deux mobiles ne se rencontrent que s\'ils passent au point commun au même instant : $t_1 = t_2$.',
      ],
      enTroisPhrases: [
        'On cherche le point commun à deux droites.',
        'Vecteurs directeurs non colinéaires : les droites sont **sécantes**, on résout le système des deux équations.',
        'Colinéaires : droites **confondues** si elles ont un point commun, sinon **parallèles distinctes**.',
      ],
      cartes: [
        { question: 'Vecteurs directeurs colinéaires : quelles positions sont possibles ?', reponse: 'Confondues (une infinité de points communs) ou parallèles distinctes (aucun).' },
        { question: '$2x - 4y + 2 = 0$ et $x - 2y + 1 = 0$ : quelle position ?', reponse: 'Confondues : la première équation est le double de la seconde.' },
        { question: 'Point commun de $\\begin{cases} x = 1+2t \\\\ y = 3-t \\end{cases}$ et de $x + y - 6 = 0$ ?', reponse: '$(1+2t) + (3-t) - 6 = 0$ donne $t = 2$ : le point (5 ; 1).' },
        { question: 'Deux trajectoires se coupent : les mobiles se rencontrent-ils forcément ?', reponse: 'Non : il faut en plus le même instant, $t_1 = t_2$.' },
      ],
      utilise: [
        { cible: '4e/calcul-vectoriel#colinearite', poids: 'indispensable', rappel: 'Critère de colinéarité : $\\vec{u}$ et $\\vec{v}$ sont colinéaires ⟺ $x_u \\cdot y_v - y_u \\cdot x_v = 0$ : les produits en croix sont égaux.' },
      ],
      blocks: [
        { kind: 'para', text: "Il y a trois issues possibles. Distingue-les **avant** de te lancer dans un calcul inutile." },
        {
          kind: 'methode',
          label: 'Méthode',
          items: [
            "Compare les vecteurs directeurs. **Non colinéaires** → les droites sont **sécantes** : elles se coupent en un seul point d'intersection. Passe à l'étape 2.",
            "**Colinéaires** → vérifie si un point de l'une est sur l'autre. Si oui, elles sont **confondues** : c'est la même droite, avec une infinité de points communs. Sinon, elles sont **parallèles distinctes** : aucun point commun.",
            "Pour des sécantes, résous le système des deux équations. Un système, ce sont deux équations à vérifier en même temps. Par substitution, tu isoles une inconnue dans une équation et tu la remplaces dans l'autre. Par combinaison linéaire, tu additionnes des multiples des deux équations pour faire disparaître une inconnue. Tu obtiens les coordonnées du point commun.",
          ],
        },
        {
          kind: 'illustrationGroup',
          items: [
            {
              kind: 'vectorPlane',
              xMin: -1,
              xMax: 5.5,
              yMin: -1,
              yMax: 4.7,
              showAxes: false,
              vectors: [
                { from: { x: -0.3, y: 4.24 }, to: { x: 5.3, y: -0.24 }, tone: 'accent', arrow: false },
                { from: { x: -0.3, y: -0.3 }, to: { x: 4.3, y: 4.3 }, tone: 'good', arrow: false },
              ],
              points: [{ x: 2.222, y: 2.222, tone: 'ink', node: true }],
              caption: 'sécantes — 1 point commun',
            },
            {
              kind: 'vectorPlane',
              xMin: -0.5,
              xMax: 5.5,
              yMin: -0.5,
              yMax: 5,
              showAxes: false,
              vectors: [
                { from: { x: 0, y: 3 }, to: { x: 5, y: 2 }, tone: 'accent', arrow: false },
                { from: { x: 0, y: 4.3 }, to: { x: 5, y: 3.3 }, tone: 'good', arrow: false },
              ],
              caption: 'parallèles distinctes — 0 point',
            },
            {
              kind: 'vectorPlane',
              xMin: -0.5,
              xMax: 5.5,
              yMin: -0.5,
              yMax: 3,
              showAxes: false,
              vectors: [
                { from: { x: 0, y: 2 }, to: { x: 5, y: 1 }, tone: 'accent', arrow: false },
                { from: { x: 0, y: 2.08 }, to: { x: 5, y: 1.08 }, tone: 'good', dashed: true },
              ],
              points: [{ x: 2.5, y: 0.5, label: 'd₁ ≡ d₂', tone: 'ink', node: false }],
              caption: 'confondues — une infinité de points',
            },
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'vectorPlane',
            xMin: -1.5,
            xMax: 5.5,
            yMin: -3.5,
            yMax: 4,
            vectors: [
              { from: { x: -1, y: 0 }, to: { x: 5, y: 3 }, tone: 'accent', arrow: false },
              { from: { x: 0.6, y: 3.8 }, to: { x: 4, y: -3 }, tone: 'good', arrow: false },
              { from: { x: 1.8, y: 1.4 }, to: { x: 1.8, y: 0 }, tone: 'faint', dashed: true },
              { from: { x: 1.8, y: 1.4 }, to: { x: 0, y: 1.4 }, tone: 'faint', dashed: true },
            ],
            points: [{ x: 1.8, y: 1.4, label: '(9⁄5 ; 7⁄5)', tone: 'ink', labelPos: 'right' }],
            caption: 'd₁ ∩ d₂ — le point trouvé par le calcul, replacé sur le graphe',
          },
        },
        {
          kind: 'exemple',
          badge: 'résolution par substitution',
          formula: "d₁ : x − 2y + 1 = 0, d₂ : 2x + y − 5 = 0. Ce sont les deux droites de l'exemple « perpendiculaire par un point » (point [[#perpendiculaires]]).",
          steps: [
            {
              tag: 'directeurs non colinéaires',
              text: '$\\begin{pmatrix} 2 \\\\ 1 \\end{pmatrix}$ et $\\begin{pmatrix} 1 \\\\ -2 \\end{pmatrix}$ — critère de colinéarité $2 \\cdot (-2) - 1 \\cdot 1 = -5 \\neq 0$ → sécantes',
            },
            { tag: 'isoler x dans d₁', text: '$x = 2y-1$' },
            { tag: 'substituer dans d₂', text: '$2(2y-1) + y - 5 = 0 \\to 5y-7=0 \\to y = \\frac{7}{5}$' },
          ],
          result: { tag: "point d'intersection", text: '$x = 2 \\cdot \\frac{7}{5} - 1 = \\frac{9}{5}$ → $(\\frac{9}{5} ; \\frac{7}{5})$' },
        },
        {
          kind: 'exemple',
          badge: 'parallèles ou confondues ?',
          formula: 'd₁ : 2x − 4y + 2 = 0, d₂ : x − 2y + 1 = 0 et d₃ : x − 2y + 5 = 0.',
          steps: [
            { tag: 'directeurs', text: '$\\begin{pmatrix} 4 \\\\ 2 \\end{pmatrix}$, $\\begin{pmatrix} 2 \\\\ 1 \\end{pmatrix}$, $\\begin{pmatrix} 2 \\\\ 1 \\end{pmatrix}$ : tous colinéaires, les trois droites sont parallèles ou confondues' },
            { tag: 'd₁ et d₂', text: 'l\'équation de d₁ est exactement le double de celle de d₂ : mêmes points, droites **confondues**' },
            { tag: 'd₂ et d₃', text: 'A(1 ; 1) est sur d₂, mais $1 - 2 + 5 = 4 \\neq 0$ : A n\'est pas sur d₃' },
          ],
          result: { tag: 'résultat', text: 'd₁ et d₂ confondues ; d₃ parallèle distincte (aucun point commun)' },
        },
        {
          kind: 'exemple',
          badge: 'une droite sous forme paramétrique',
          formula: '$d_1 : \\begin{cases} x = 1+2t \\\\ y = 3-t \\end{cases}$ et $d_2 : x + y - 6 = 0$.',
          steps: [
            { tag: 'remplacer x et y dans d₂', text: '$(1+2t) + (3-t) - 6 = 0 \\to t - 2 = 0 \\to t = 2$' },
            { tag: 'revenir au point', text: '$x = 1 + 2 \\cdot 2 = 5$ et $y = 3 - 2 = 1$' },
          ],
          result: { tag: "point d'intersection", text: '(5 ; 1) — contrôle dans d₂ : 5 + 1 − 6 = 0 ✓' },
        },
        {
          kind: 'entrainement',
          title: 'Intersection entre deux droites',
          generatorId: 'gen48',
          description: ['Diagnostique le cas (sécantes, parallèles ou confondues). Puis calcule le point commun quand il existe.'],
          chantier: '4e',
          whereLabel: '4e → « 48. Intersection entre deux droites »',
        },
        {
          kind: 'attention',
          label: 'Deux mobiles : deux instants',
          text:
            "Parfois, chaque droite décrit le mouvement d'un mobile, un objet qui se déplace ($t$ = le temps). On cherche alors le point commun des **trajectoires**, les chemins suivis. On utilise deux paramètres différents : $t_1$ pour le premier, $t_2$ pour le second. Les mobiles ne se rencontrent (collision) que si, en plus, $t_1=t_2$. Des trajectoires qui se croisent ne suffisent pas.",
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'vectorPlane',
            xMin: -0.5,
            xMax: 9.5,
            yMin: -1,
            yMax: 8.375,
            grid: true,
            vectors: [
              { from: { x: -0.4, y: 0.3 }, to: { x: 9.4, y: 5.2 }, tone: 'accent', arrow: false },
              { from: { x: 9, y: -1 }, to: { x: -0.375, y: 8.375 }, tone: 'good', arrow: false },
            ],
            points: [
              { x: 1, y: 1, label: 'M₁', tone: 'accent', labelPos: 'above' },
              { x: 3, y: 2, label: 't = 1', tone: 'accent', labelPos: 'below' },
              { x: 7, y: 4, label: 't = 3', tone: 'accent', labelPos: 'below' },
              { x: 8, y: 0, tone: 'good' },
              { x: 7.6, y: -0.55, label: 'M₂', tone: 'good', node: false, labelPos: 'left' },
              { x: 7, y: 1, label: 't = 1', tone: 'good', labelPos: 'right' },
              { x: 6, y: 2, label: 't = 2', tone: 'good', labelPos: 'right' },
              { x: 5, y: 3, label: 'K', tone: 'ink', labelPos: 'above' },
            ],
            caption:
              "M₁ : $\\begin{cases} x = 1+2t \\\\ y = 1+t \\end{cases}$ et M₂ : $\\begin{cases} x = 8-t \\\\ y = t \\end{cases}$. Points marqués à t = 0, 1, 2, 3. Les trajectoires se coupent en K(5 ; 3). Mais M₁ y passe à $t_1 = 2$ et M₂ à $t_2 = 3$ : croisement sans collision",
          },
        },
        {
          kind: 'atelier',
          tag: 'deux-mobiles-widget',
          label: 'Manipule toi-même : deux mobiles',
          caption:
            "Fais avancer le temps t : les deux mobiles parcourent leurs trajectoires. L'atelier trouve le croisement K des trajectoires avec deux paramètres différents, t₁ et t₂. Collision si t₁ = t₂ ; sinon, les mobiles passent en K à des instants différents. Essaie les scénarios « collision » et « trajectoires parallèles ». Le réglage de départ reproduit la figure ci-dessus.",
        },
        {
          kind: 'entrainement',
          title: 'Trajectoires et rencontre',
          generatorId: 'gen97',
          description: ['Deux bateaux, deux drones ou deux joueurs en ligne droite : leurs trajectoires se coupent-elles ? Y passent-ils au même instant ? Collision, croisement sans rencontre ou trajectoires parallèles.'],
          chantier: '4e',
          whereLabel: '4e → « 97. Trajectoires et rencontre »',
        },
        { kind: 'video', title: 'Intersection de deux droites', youtubeId: 'fkXJkw8xByo' },
      ],
    },

    {
      id: 'distance',
      number: 9,
      title: 'Distance point-droite et droite-droite',
      kicker: 'construire la perpendiculaire, trouver le pied, mesurer — sans formule toute faite',
      titreCourt: 'Distance point-droite',
      partie: 'Deux droites : position et distance',
      essentiel: [
        "Distance d'un point à une droite, sans formule : la perpendiculaire par le point, puis son intersection avec la droite (le pied H). La distance est la norme du vecteur qui relie le point à H.",
        "Entre deux parallèles : n'importe quel point de l'une, puis la même méthode vers l'autre. Raccourcis : $|x_P - k|$ pour une verticale $x = k$, $|y_P - k|$ pour une horizontale $y = k$.",
        'Le symétrique A′ de A par rapport à d : H est le milieu de [AA′], donc $x_{A\'} = 2x_H - x_A$ et $y_{A\'} = 2y_H - y_A$.',
      ],
      enTroisPhrases: [
        'La distance d\'un point à une droite se mesure sur la perpendiculaire.',
        'Trace la perpendiculaire à la droite par le point ; elle coupe la droite au pied H.',
        'La distance est la norme du vecteur qui va du point à H.',
      ],
      cartes: [
        { question: 'Quelles sont les trois étapes de la distance d\'un point C à une droite d ?', reponse: 'La perpendiculaire à d par C, le pied H (intersection avec d), puis $\\|\\vec{CH}\\|$.' },
        { question: 'Distance d\'un point P à la droite verticale $x = k$ ?', reponse: '$|x_P - k|$, un simple écart d\'abscisses.' },
        { question: 'Comment obtenir le symétrique A′ de A par rapport à d ?', reponse: 'Projeté orthogonal H, puis $x_{A\'} = 2x_H - x_A$ et $y_{A\'} = 2y_H - y_A$.' },
        { question: 'Coordonnées du centre de gravité G du triangle ABC ?', reponse: '$G\\left(\\dfrac{x_A+x_B+x_C}{3}\\,;\\,\\dfrac{y_A+y_B+y_C}{3}\\right)$' },
      ],
      utilise: [
        { cible: '4e/calcul-vectoriel#norme', poids: 'indispensable', rappel: 'La **norme** est la longueur d\'un vecteur : $\\|\\vec{u}\\| = \\sqrt{x_u^2 + y_u^2}$ (Pythagore dans le repère). Elle est toujours positive ou nulle. La distance AB est la norme de $\\vec{AB}$. Après des déplacements successifs, on additionne les vecteurs puis on calcule la norme : jamais la somme des longueurs.' },
        { cible: '4e/calcul-vectoriel#relation', poids: 'indispensable', rappel: 'Le milieu de [AB] a pour coordonnées la **moyenne** des coordonnées de A et de B, jamais leur différence. $\\vec{AM} = k \\cdot \\vec{AB}$ place M sur la droite (AB) ; $k = \\frac{1}{2}$ donne le milieu.' },
        { cible: '4e/calcul-vectoriel#orthogonalite', poids: 'indispensable', rappel: 'Les vecteurs $\\vec{u}$ et $\\vec{v}$ sont **orthogonaux** si et seulement si $x_u x_v + y_u y_v = 0$.' },
      ],
      blocks: [
        { kind: 'video', title: 'Distance point-droite et droite-droite', youtubeId: 'gNf8vcLcnjE' },
        {
          kind: 'para',
          text:
            "La distance d'un point à une droite se construit. Elle ne se lit pas dans une " +
            "formule apprise par cœur ! C'est un enchaînement de trois compétences que tu as " +
            'déjà vues dans ce chapitre.',
        },
        {
          kind: 'methode',
          label: 'Méthode — point à une droite',
          items: [
            "Construis la droite **perpendiculaire** à d, passant par le point donné (point [[#perpendiculaires]]).",
            "Calcule son **intersection** avec d : c'est le pied de la perpendiculaire, le point où elle touche d (point [[#intersection]]).",
            "La distance cherchée, c'est la **norme** du vecteur qui relie le point de départ à ce pied. La norme d'un vecteur, c'est sa longueur.",
            "Pour la distance entre **deux droites parallèles**, même méthode. Choisis n'importe quel point sur l'une des deux, puis applique les 3 étapes vers l'autre.",
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'vectorPlane',
            xMin: -9,
            xMax: 4,
            yMin: -3,
            yMax: 8,
            showAxes: false,
            vectors: [
              { from: { x: -1.4, y: -2.2 }, to: { x: 3.4, y: 4.2 }, tone: 'accent', arrow: false },
              { from: { x: -7, y: 7 }, to: { x: 1, y: 1 }, tone: 'good', dashed: true },
            ],
            points: [
              { x: -7, y: 7, label: 'C', tone: 'good', labelPos: 'left' },
              { x: 1, y: 1, label: 'H', tone: 'ink', labelPos: 'right' },
              { x: 3.6, y: 4.5, label: 'd', tone: 'accent', node: false },
            ],
            rightAngleMarkers: [{ vertex: { x: 1, y: 1 }, arm1: { x: 3.4, y: 4.2 }, arm2: { x: -7, y: 7 } }],
            caption: 'CH ⟂ d, distance exacte de l\'exemple ci-dessous',
          },
        },
        {
          kind: 'exemple',
          badge: 'distance point-droite, sans formule',
          formula: 'd : 4x − 3y − 1 = 0 (vecteur directeur $\\begin{pmatrix} 3 \\\\ 4 \\end{pmatrix}$). Distance de C(−7 ; 7) à d.',
          steps: [
            {
              tag: 'perpendiculaire b, par C',
              text:
                'vecteur directeur $\\begin{pmatrix} 4 \\\\ -3 \\end{pmatrix}$ (produit scalaire ' +
                'avec $\\begin{pmatrix} 3 \\\\ 4 \\end{pmatrix}$ : $12-12=0$ ✓) → b : ' +
                '$\\begin{cases} x = -7+4t \\\\ y = 7-3t \\end{cases}$',
            },
            { tag: 'intersection b ∩ d', text: '$4(-7+4t) - 3(7-3t) - 1 = 0 \\to 25t-50=0 \\to t=2 \\to H(1 ; 1)$' },
            { tag: 'vecteur CH', text: '$\\vec{CH} = \\begin{pmatrix} 1-(-7) \\\\ 1-7 \\end{pmatrix} = \\begin{pmatrix} 8 \\\\ -6 \\end{pmatrix}$' },
          ],
          result: { tag: 'distance', text: '$\\|\\vec{CH}\\| = \\sqrt{8^2+6^2} = \\sqrt{100} = 10$' },
        },
        {
          kind: 'astuce',
          label: 'deux raccourcis, sans aucune construction',
          text:
            "Dans ces deux cas seulement, le pied de la perpendiculaire s'obtient sans aucun " +
            "calcul ! C'est déjà l'une des deux coordonnées du point de départ.",
          items: [
            'Distance d\'un point P à une droite **verticale** $x = k$ : $|x_P - k|$ — un simple écart d\'abscisses.',
            'Distance d\'un point P à une droite **horizontale** $y = k$ : $|y_P - k|$ — un simple écart d\'ordonnées.',
          ],
        },
        {
          kind: 'exemple',
          badge: 'distance entre deux droites parallèles',
          formula: 'd₁ : y = 2x + 1 et d₂ : y = 2x − 4 (même pente : parallèles).',
          steps: [
            { tag: 'un point de d₁', text: 'x = 0 donne A(0 ; 1)' },
            { tag: 'perpendiculaire par A', text: 'directeur de d₁ : $\\begin{pmatrix} 1 \\\\ 2 \\end{pmatrix}$, donc perpendiculaire $\\begin{cases} x = 2t \\\\ y = 1 - t \\end{cases}$' },
            { tag: 'pied H sur d₂', text: '$1 - t = 2 \\cdot 2t - 4 \\to 5t = 5 \\to t = 1$, H(2 ; 0)' },
          ],
          result: { tag: 'distance', text: '$\\|\\vec{AH}\\| = \\sqrt{2^2 + (-1)^2} = \\sqrt{5} \\approx 2{,}24$' },
        },
        {
          kind: 'atelier',
          tag: 'distance-droite-widget',
          label: 'Manipule toi-même : la plus courte distance',
          caption:
            "Déplace C, ou les points P et R qui fixent d. La perpendiculaire par C, le pied H et la distance CH se recalculent pas à pas, sans formule toute faite. Fais glisser Q sur d : CQ est toujours plus long que CH, sauf quand Q arrive en H. En mode « Deux parallèles », la distance entre d et d′ est celle d'un point de d′ à d. Le réglage de départ reproduit le premier exemple du point (distance 10).",
        },
        {
          kind: 'application',
          titre: 'Mesurer une distance sur un vrai terrain',
          image: {
            src: '/images/application/theodolite.jpg',
            alt: 'Un théodolite, instrument de mesure d\'angles utilisé en géométrie de terrain',
            caption: 'Théodolite utilisé en arpentage. Photo : Djat, CC BY-SA 3.0, via Wikimedia Commons.',
          },
          illustrations: [
            {
              kind: 'vectorPlane',
              xMin: -2,
              xMax: 12,
              yMin: -2,
              yMax: 11,
              vectors: [
                { from: { x: -1, y: -0.4 }, to: { x: 11, y: 4.4 }, tone: 'accent', arrow: false },
                { from: { x: 6, y: 9 }, to: { x: 8.28, y: 3.31 }, tone: 'good', dashed: true },
              ],
              points: [
                { x: 5, y: 2, label: 'limite de propriété (d)', tone: 'accent', labelPos: 'above', node: false },
                { x: 6, y: 9, label: 'M (coin du mur)', tone: 'good', labelPos: 'above' },
                { x: 8.28, y: 3.31, label: 'P', tone: 'ink', labelPos: 'right' },
              ],
              rightAngleMarkers: [{ vertex: { x: 8.28, y: 3.31 }, arm1: { x: 11, y: 4.4 }, arm2: { x: 6, y: 9 } }],
              caption:
                "Même méthode que l'exemple ci-dessus, sur un terrain. Le géomètre trace sur le sol la limite de propriété (d). Il construit la perpendiculaire par le point M à contrôler. Il mesure MP ≈ 6,1 m : le vrai recul, jamais une distance mesurée en diagonale.",
            },
          ],
          text:
            "Un géomètre-arpenteur fixe la limite exacte d'un terrain. Il vérifie aussi qu'une construction respecte le recul minimal demandé par rapport à la rue ou au terrain voisin. Pour cela, il applique exactement la méthode de ce point. Il trace sur le terrain une droite de référence (souvent la limite de propriété). Puis il mesure la distance **perpendiculaire** entre cette droite et le point à contrôler (un mur, une clôture). Jamais une distance mesurée « à vue » ou en diagonale : elle serait toujours trop grande. Des instruments comme le théodolite mesurent des angles avec une très grande précision. Ils servent à construire cette perpendiculaire sur le terrain, comme tu la construis ici sur le papier.",
          domaines: ['Géomètre', 'Urbanisme'],
        },
        {
          kind: 'entrainement',
          title: 'Distance point-droite et droite-droite',
          generatorId: 'gen47',
          description: ['Exercice de synthèse : construis la perpendiculaire, trouve le pied, mesure la distance. Sans jamais utiliser de formule directe.'],
          chantier: '4e',
          whereLabel: '4e → « 47. Distance point-droite et droite-droite »',
        },
        { kind: 'subheading', text: "Pour aller plus loin — droites remarquables d'un triangle" },
        {
          kind: 'para',
          text:
            "Les droites remarquables d'un triangle ABC se construisent avec les outils des points [[#paralleles..#distance]]. Il faut un point de passage, puis un vecteur directeur ou un vecteur normal. La médiatrice de [BC] est perpendiculaire à [BC] en son milieu. La hauteur issue de A passe par A et est perpendiculaire à (BC). La médiane issue de A relie A au milieu de [BC]. Deux droites de la même sorte suffisent : leur intersection (point [[#intersection]]) donne le point de concours, où les trois se croisent.",
        },
        {
          kind: 'featureTable',
          headers: ['Droite', 'Elle passe par', 'Son vecteur', 'Point de concours'],
          rows: [
            ['médiatrice de [BC]', 'le milieu M de [BC]', 'normal : $\\vec{BC}$', 'O, centre du cercle circonscrit'],
            ['hauteur issue de A', 'le sommet A', 'normal : $\\vec{BC}$', 'H, orthocentre'],
            ['médiane issue de A', 'A et le milieu M de [BC]', 'directeur : $\\vec{AM}$', 'G, centre de gravité : $\\left(\\dfrac{x_A+x_B+x_C}{3}\\,;\\dfrac{y_A+y_B+y_C}{3}\\right)$'],
          ],
        },
        {
          kind: 'exemple',
          badge: 'hauteurs et orthocentre',
          formula: 'Triangle A(0 ; 0), B(6 ; 0), C(2 ; 4) : hauteurs issues de A et de B, puis orthocentre H.',
          steps: [
            { tag: 'hauteur issue de A', text: 'vecteur normal $\\vec{BC}\\begin{pmatrix} -4 \\\\ 4 \\end{pmatrix}$, par A : $-4x+4y=0 \\to x-y=0$' },
            { tag: 'hauteur issue de B', text: 'vecteur normal $\\vec{CA}\\begin{pmatrix} -2 \\\\ -4 \\end{pmatrix}$, par B : $-2(x-6)-4y=0 \\to x+2y-6=0$' },
            { tag: 'intersection', text: '$x=y \\to 3y-6=0 \\to y=2$, puis $x=2$' },
          ],
          result: { tag: 'orthocentre', text: 'H(2 ; 2) — contrôle par la troisième hauteur : $\\vec{CH}\\cdot\\vec{AB}=0 \\cdot 6+(-2) \\cdot 0=0$ ✓' },
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'vectorPlane',
            xMin: -0.8,
            xMax: 6.8,
            yMin: -0.8,
            yMax: 6.325,
            grid: true,
            vectors: [
              { from: { x: 0, y: 0 }, to: { x: 6, y: 0 }, tone: 'ink', arrow: false },
              { from: { x: 6, y: 0 }, to: { x: 2, y: 4 }, tone: 'ink', arrow: false },
              { from: { x: 2, y: 4 }, to: { x: 0, y: 0 }, tone: 'ink', arrow: false },
              { from: { x: -0.6, y: -0.6 }, to: { x: 4.2, y: 4.2 }, tone: 'good', dashed: true, arrow: false },
              { from: { x: 6.6, y: -0.3 }, to: { x: 0.4, y: 2.8 }, tone: 'good', dashed: true, arrow: false },
              { from: { x: 2, y: -0.6 }, to: { x: 2, y: 5 }, tone: 'good', dashed: true, arrow: false },
            ],
            points: [
              { x: 0, y: 0, label: 'A', tone: 'ink', labelPos: 'left' },
              { x: 6, y: 0, label: 'B', tone: 'ink', labelPos: 'below' },
              { x: 2, y: 4, label: 'C', tone: 'ink', labelPos: 'left' },
              { x: 2, y: 2, label: 'H(2 ; 2)', tone: 'accent', labelPos: 'right' },
            ],
            rightAngleMarkers: [
              { vertex: { x: 3, y: 3 }, arm1: { x: 6, y: 0 }, arm2: { x: 0, y: 0 }, size: 9 },
              { vertex: { x: 1.2, y: 2.4 }, arm1: { x: 0, y: 0 }, arm2: { x: 6, y: 0 }, size: 9 },
              { vertex: { x: 2, y: 0 }, arm1: { x: 6, y: 0 }, arm2: { x: 2, y: 4 }, size: 9 },
            ],
            caption:
              'les trois hauteurs du triangle de l\'exemple (pointillés verts) : $x - y = 0$, $x + 2y - 6 = 0$ et ' +
              '$x = 2$ — elles se coupent toutes en l\'orthocentre H(2 ; 2)',
          },
        },
        {
          kind: 'atelier',
          tag: 'droites-remarquables-widget',
          label: 'Manipule toi-même : droites remarquables',
          caption:
            "Déplace A, B et C. Choisis les médiatrices, les hauteurs ou les médianes. Chaque droite est tracée avec son équation. Le point de concours O, H ou G est calculé en valeur exacte. Vérifie qu'il est aussi sur la troisième droite. Le réglage de départ reproduit l'exemple ci-dessus (orthocentre H(2 ; 2)).",
        },
        {
          kind: 'astuce',
          text:
            "Aire d'un triangle en repère : prends un côté comme base, par exemple [BC]. La hauteur est la distance de A à la droite (BC) : perpendiculaire par A, pied H, puis AH. Alors $\\mathcal{A}=\\dfrac{BC\\cdot AH}{2}$.",
        },
        {
          kind: 'entrainement',
          title: "Droites remarquables d'un triangle",
          generatorId: 'gen94',
          description: ["Écris les équations des médiatrices, des hauteurs ou des médianes d'un triangle. Trouve leur point de concours. Ou calcule son aire avec une base et la distance du sommet opposé à la droite de ce côté."],
          chantier: '4e',
          whereLabel: "4e → « 94. Droites remarquables d'un triangle »",
        },
        {
          kind: 'methode',
          label: 'Projeté orthogonal et symétrique d\'un point',
          items: [
            "Le pied H de la perpendiculaire à d passant par A s'appelle le **projeté orthogonal** de A sur d. On le trouve comme pour la distance : perpendiculaire par A, puis intersection avec d.",
            "Le **symétrique** A′ de A par rapport à d est le point tel que H soit le milieu de [AA′]. Alors $x_{A'}=2x_H-x_A$ et $y_{A'}=2y_H-y_A$.",
            'Attention au sens : c\'est H qui est au milieu, donc $2x_H-x_A$, et jamais $2x_A-x_H$.',
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'vectorPlane',
            xMin: -2.5,
            xMax: 4.5,
            yMin: -2,
            yMax: 4.5625,
            grid: true,
            vectors: [
              { from: { x: -2.5, y: 4.5 }, to: { x: 4, y: -2 }, tone: 'accent', arrow: false },
              { from: { x: 3, y: 3 }, to: { x: 1, y: 1 }, tone: 'good', tick: true, arrow: false },
              { from: { x: 1, y: 1 }, to: { x: -1, y: -1 }, tone: 'good', tick: true, arrow: false },
            ],
            points: [
              { x: 3, y: 3, label: 'A(3 ; 3)', tone: 'ink', labelPos: 'right' },
              { x: 1, y: 1, label: 'H(1 ; 1)', tone: 'accent', labelPos: 'right' },
              { x: -1, y: -1, label: 'A′(−1 ; −1)', tone: 'good', labelPos: 'right' },
              { x: -1.9, y: 3.3, label: 'd', tone: 'accent', node: false },
            ],
            rightAngleMarkers: [{ vertex: { x: 1, y: 1 }, arm1: { x: 3, y: 3 }, arm2: { x: 3, y: -1 } }],
            caption:
              'd : $x + y - 2 = 0$ — H est le projeté orthogonal de A sur d, et le milieu de [AA′] : ' +
              '$x_{A\'} = 2 \\cdot 1 - 3 = -1$, $y_{A\'} = 2 \\cdot 1 - 3 = -1$',
          },
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — les coordonnées du symétrique',
          blocks: [
            {
              kind: 'para',
              text:
                "Prends $H(x_H\\,;\\,y_H)$, le projeté orthogonal de $A(x_A\\,;\\,y_A)$ sur d. Par définition, H est le milieu de [AA′], où $A'(x_{A'}\\,;\\,y_{A'})$ est le symétrique de A par rapport à d.",
            },
            {
              kind: 'para',
              text:
                'Les coordonnées du milieu donnent $x_H = \\dfrac{x_A + x_{A\'}}{2}$ et ' +
                '$y_H = \\dfrac{y_A + y_{A\'}}{2}$.',
            },
            {
              kind: 'para',
              text:
                'On multiplie par 2 : $2x_H = x_A + x_{A\'}$, puis on isole $x_{A\'}$ : $x_{A\'} = 2x_H - x_A$. ' +
                'De même, $2y_H = y_A + y_{A\'}$ donne $y_{A\'} = 2y_H - y_A$.',
            },
            {
              kind: 'para',
              text:
                'Contrôle avec les vecteurs : H est le milieu de [AA′], donc $\\vec{AH} = \\vec{HA\'}$, soit ' +
                '$x_H - x_A = x_{A\'} - x_H$ : on retrouve $x_{A\'} = 2x_H - x_A$.',
            },
          ],
        },
        {
          kind: 'astuce',
          label: 'Réflexion : où viser ?',
          text:
            "Pense à une bille qui rebondit sur une bande, à un rayon de lumière sur un miroir, à un ballon contre un mur. Ils repartent comme s'ils venaient du **symétrique** A′ du point de départ A. Pour aller de A à B en touchant d, on vise donc le point I où la droite (A′B) coupe d. La symétrie garde les longueurs. Le trajet $AI+IB$ vaut donc exactement $A'B$.",
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'vectorPlane',
            xMin: -1.2,
            xMax: 7.3,
            yMin: -3.8,
            yMax: 4.17,
            vectors: [
              { from: { x: 1, y: 3 }, to: { x: 4, y: 0 }, tone: 'good', arrow: false },
              { from: { x: 4, y: 0 }, to: { x: 6, y: 2 }, tone: 'good' },
              { from: { x: 1, y: -3 }, to: { x: 4, y: 0 }, tone: 'faint', dashed: true },
              { from: { x: 1, y: 3 }, to: { x: 1, y: -3 }, tone: 'faint', dashed: true },
              { from: { x: 1, y: 3 }, to: { x: 2, y: 0 }, tone: 'bad', dashed: true },
              { from: { x: 2, y: 0 }, to: { x: 6, y: 2 }, tone: 'bad', dashed: true },
            ],
            points: [
              { x: 1, y: 3, label: 'A(1 ; 3)', tone: 'ink', labelPos: 'above' },
              { x: 6, y: 2, label: 'B(6 ; 2)', tone: 'ink', labelPos: 'above' },
              { x: 1, y: -3, label: 'A′(1 ; −3)', tone: 'ink', labelPos: 'right' },
              { x: 4, y: 0, tone: 'good' },
              { x: 4.15, y: -0.55, label: 'I(4 ; 0)', tone: 'good', node: false, labelPos: 'right' },
              { x: 2, y: 0, label: 'J', tone: 'bad', labelPos: 'below' },
            ],
            caption:
              "le mur d est l'axe Ox. A′ est le symétrique de A, et I le point où (A′B) coupe d. $AI + IB = A'B = \\sqrt{50} \\approx 7{,}07$, alors qu'en passant par J(2 ; 0) : $AJ + JB = \\sqrt{10} + \\sqrt{20} \\approx 7{,}63$, plus long",
          },
        },
        {
          kind: 'atelier',
          tag: 'reflexion-viser-widget',
          label: 'Manipule toi-même : réflexion, où viser ?',
          caption:
            "Déplace A, B et la droite d (fixée par D et E). L'atelier construit le projeté H de A, le symétrique A′, puis le point visé I, où (A′B) coupe d. Le trajet AI + IB vaut A′B. Fais glisser J le long de d. Le trajet AJ + JB est toujours plus long, sauf quand J arrive en I. Le réglage de départ reproduit la figure ci-dessus.",
        },
        {
          kind: 'entrainement',
          title: 'Projeté orthogonal, symétrique et réflexion',
          generatorId: 'gen96',
          description: ['Construis la perpendiculaire, trouve le projeté H puis le symétrique A′. En contexte (billard, miroir, mur) : où viser pour atteindre B après un rebond ?'],
          chantier: '4e',
          whereLabel: '4e → « 96. Projeté orthogonal, symétrique et réflexion »',
        },
      ],
    },

    {
      id: 'notion-lieu',
      number: 10,
      title: "Qu'est-ce qu'un lieu géométrique ?",
      kicker: 'propriété caractéristique — tous les points qui la partagent, et eux seuls',
      titreCourt: 'Lieu géométrique',
      partie: 'Lieux géométriques : cercle et parabole',
      essentiel: [
        "Un **lieu géométrique** est l'ensemble de tous les points qui ont une même propriété. Ce sont les seuls points à l'avoir.",
        "Équidistants de deux parallèles : la parallèle à mi-chemin. À une distance donnée d'une droite : la **réunion** de deux parallèles, une de chaque côté.",
        'Équidistants de A et B : on traduit $MA = MB$ par $MA^2 = MB^2$, ce qui donne la médiatrice de [AB].',
      ],
      enTroisPhrases: [
        'Un **lieu géométrique** est l\'ensemble des points qui ont une même propriété.',
        'Il contient tous ces points, et seulement eux.',
        'Les points à égale distance de A et de B forment la médiatrice de [AB].',
      ],
      cartes: [
        { question: 'Quel est le lieu des points situés à la distance r d\'une droite d ?', reponse: 'La réunion de deux droites parallèles à d, une de chaque côté.' },
        { question: 'Quel est le lieu des points équidistants de deux droites parallèles ?', reponse: 'La parallèle située exactement à mi-chemin.' },
        { question: 'Comment traduire « M est équidistant de A et de B » en équation ?', reponse: '$MA^2 = MB^2$ : on obtient la médiatrice de [AB].' },
      ],
      utilise: [
        { cible: '4e/calcul-vectoriel#norme', poids: 'indispensable', rappel: 'La distance AB est la norme de $\\vec{AB}$ : $AB = \\sqrt{(x_B-x_A)^2+(y_B-y_A)^2}$.' },
      ],
      blocks: [
        {
          kind: 'para',
          text:
            "Un **lieu géométrique** est un ensemble de points décrit par une phrase, et pas par une équation déjà donnée. La première étape est souvent la plus difficile. Il faut reconnaître de quelle figure il s'agit (droite, cercle ou parabole). Puis on en tire les paramètres : les nombres qui la décrivent.",
        },
        {
          kind: 'intuition',
          label: 'Pour se représenter un lieu',
          text:
            "Imagine que tout le monde, dans un parc, se place exactement à 5 mètres d'un arbre. Ensemble, ces personnes dessinent un cercle autour de l'arbre. Ce n'est pas **une** position, mais **toutes** celles qui vérifient la même condition, et elles seules. Un lieu géométrique, c'est exactement ça : tous les points qui obéissent à une règle donnée, rien de plus.",
        },
        {
          kind: 'definition',
          label: 'Définition formelle',
          items: [
            "Un lieu géométrique est un ensemble de points qui ont tous une **propriété commune**. Ce sont aussi les **seuls** points à l'avoir. Voici deux exemples classiques, à connaître avant même de traduire une phrase en équation :",
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'vectorPlane',
            xMin: -1,
            xMax: 8,
            yMin: -0.5,
            yMax: 2.5,
            showAxes: false,
            vectors: [
              { from: { x: -1, y: 2 }, to: { x: 7.5, y: 2 }, tone: 'ink', arrow: false },
              { from: { x: -1, y: 1 }, to: { x: 7.5, y: 1 }, tone: 'accent', arrow: false },
              { from: { x: -1, y: 0 }, to: { x: 7.5, y: 0 }, tone: 'ink', arrow: false },
              { from: { x: 3, y: 2.15 }, to: { x: 3, y: -0.15 }, tone: 'faint', dashed: true, arrow: false },
            ],
            points: [
              { x: 7.7, y: 2, label: 'a', tone: 'ink', node: false },
              { x: 7.7, y: 1, label: 'c', tone: 'accent', node: false },
              { x: 7.7, y: 0, label: 'b', tone: 'ink', node: false },
            ],
            caption: "c, équidistante de a et b. Le lieu des points équidistants de deux parallèles, c'est la parallèle médiane",
          },
        },
        {
          kind: 'list',
          items: [
            "**Équidistant de deux droites parallèles** — équidistant veut dire « à la même distance ». Le lieu, c'est la droite **parallèle** exactement à mi-chemin entre les deux.",
            "**À une distance donnée d'une droite** — le lieu, c'est la **réunion** de deux droites parallèles à celle-ci, une de chaque côté. La réunion, ce sont les deux droites ensemble. Jamais une seule des deux ! Chacune, seule, ne contient pas tous les points situés à cette distance.",
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'vectorPlane',
            xMin: -1,
            xMax: 7,
            yMin: -1.6,
            yMax: 1.6,
            showAxes: false,
            vectors: [
              { from: { x: -1, y: 0 }, to: { x: 6.6, y: 0 }, tone: 'ink', arrow: false },
              { from: { x: -1, y: 1 }, to: { x: 6.6, y: 1 }, tone: 'accent', arrow: false },
              { from: { x: -1, y: -1 }, to: { x: 6.6, y: -1 }, tone: 'accent', arrow: false },
              { from: { x: 3, y: 0 }, to: { x: 3, y: 1 }, tone: 'good' },
              { from: { x: 3, y: 0 }, to: { x: 3, y: -1 }, tone: 'good' },
            ],
            points: [
              { x: 6.8, y: 0, label: 'd', tone: 'ink', node: false },
              { x: 3.3, y: 0.5, label: 'r', tone: 'good', node: false },
              { x: 3.3, y: -0.5, label: 'r', tone: 'good', node: false },
            ],
            caption: 'les points à la distance r de d : la réunion des deux parallèles orange, une de chaque côté',
          },
        },
        { kind: 'subheading', text: 'Traduire une phrase en équation : la médiatrice' },
        {
          kind: 'exemple',
          badge: 'la médiatrice comme lieu',
          formula: 'Trouve l\'équation du lieu des points M(x ; y) équidistants de A(1 ; 2) et B(5 ; 4).',
          steps: [
            { tag: 'traduire', text: 'MA = MB ⟺ MA² = MB² : $(x-1)^2 + (y-2)^2 = (x-5)^2 + (y-4)^2$' },
            { tag: 'développer', text: '$x^2 - 2x + 1 + y^2 - 4y + 4 = x^2 - 10x + 25 + y^2 - 8y + 16$' },
            { tag: 'les carrés s\'éliminent', text: '$8x + 4y - 36 = 0$, soit $2x + y - 9 = 0$' },
          ],
          result: { tag: 'résultat', text: "une droite, $2x + y - 9 = 0$ : la médiatrice de [AB]. Elle passe par le milieu (3 ; 3) et elle est perpendiculaire à $\\vec{AB}\\begin{pmatrix} 4 \\\\ 2 \\end{pmatrix}$" },
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'vectorPlane',
            xMin: -0.5,
            xMax: 7,
            yMin: -1,
            yMax: 6,
            grid: true,
            vectors: [
              { from: { x: 1, y: 2 }, to: { x: 5, y: 4 }, tone: 'faint', dashed: true, arrow: false },
              { from: { x: 1.6, y: 5.8 }, to: { x: 4.8, y: -0.6 }, tone: 'accent', arrow: false },
            ],
            points: [
              { x: 1, y: 2, label: 'A', tone: 'ink', labelPos: 'left' },
              { x: 5, y: 4, label: 'B', tone: 'ink', labelPos: 'right' },
              { x: 3, y: 3, label: '(3 ; 3)', tone: 'good', labelPos: 'right' },
            ],
            rightAngleMarkers: [{ vertex: { x: 3, y: 3 }, arm1: { x: 5, y: 4 }, arm2: { x: 2.5, y: 4 } }],
            caption: 'tous les points de la droite orange sont à la même distance de A et de B — et eux seuls',
          },
        },
        { kind: 'subheading', text: 'Traduire les autres lieux en équation' },
        {
          kind: 'methode',
          label: 'Méthode — de la phrase à l\'équation',
          items: [
            "**À la distance r d'une droite d** — deux parallèles à d, de même vecteur normal $\\vec{n}$. Pars d'un point A de d. Avance de r le long de $\\vec{n}$, dans un sens puis dans l'autre : $B = A + \\dfrac{r}{\\|\\vec{n}\\|}\\,\\vec{n}$ et $B' = A - \\dfrac{r}{\\|\\vec{n}\\|}\\,\\vec{n}$. Chaque parallèle passe par l'un de ces points. Pour une horizontale $y = k$ : simplement $y = k + r$ et $y = k - r$.",
            "**Équidistant de deux parallèles** — écris d'abord les deux équations avec les **mêmes** coefficients de x et de y : $ax + by + c_1 = 0$ et $ax + by + c_2 = 0$. La parallèle médiane est $ax + by + \\dfrac{c_1 + c_2}{2} = 0$.",
            "**Équidistant d'un point F et d'une droite d** — c'est la parabole de foyer F et de directrice d (points [[#foyer-directrice,#equation-parabole]]). Sommet à mi-chemin, p signé, puis $(x - x_S)^2 = 2p(y - y_S)$.",
            "**À la distance r d'un point C** — le cercle de centre C et de rayon r (point [[#cercle]]), d'équation $(x - x_C)^2 + (y - y_C)^2 = r^2$",
          ],
        },
        {
          kind: 'exemple',
          badge: 'à une distance donnée d\'une droite',
          formula: 'Trouve les équations du lieu des points situés à la distance 10 de la droite $d \\equiv 3x + 4y - 12 = 0$.',
          steps: [
            { tag: 'un point et le vecteur normal', text: '$A(4\\,;\\,0)$ est sur d ; $\\vec{n}\\begin{pmatrix} 3 \\\\ 4 \\end{pmatrix}$, $\\|\\vec{n}\\| = \\sqrt{9 + 16} = 5$, donc $\\dfrac{10}{5}\\,\\vec{n} = \\begin{pmatrix} 6 \\\\ 8 \\end{pmatrix}$' },
            { tag: 'deux points du lieu', text: '$B = A + \\begin{pmatrix} 6 \\\\ 8 \\end{pmatrix} = (10\\,;\\,8)$ et $B\' = A - \\begin{pmatrix} 6 \\\\ 8 \\end{pmatrix} = (-2\\,;\\,-8)$' },
            { tag: 'les deux parallèles', text: '$3(x - 10) + 4(y - 8) = 0$, soit $3x + 4y - 62 = 0$ ; $3(x + 2) + 4(y + 8) = 0$, soit $3x + 4y + 38 = 0$' },
          ],
          result: { tag: 'résultat', text: 'la réunion des droites $3x + 4y - 62 = 0$ et $3x + 4y + 38 = 0$ — d est à mi-chemin : $\\dfrac{-62 + 38}{2} = -12$' },
        },
        {
          kind: 'piege',
          label: 'Piège — décaler le terme constant de r',
          text:
            "Prends $d \\equiv 3x + 4y - 12 = 0$ et $r = 10$. Les droites $3x + 4y - 22 = 0$ et $3x + 4y - 2 = 0$ ont leur terme constant décalé de 10. Elles ne sont **pas** à la distance 10 de d : elles n'en sont qu'à 2. En fait, le terme constant s'écarte de $r \\cdot \\|\\vec{n}\\|$. Passe toujours par les points B et B′.",
        },
        {
          kind: 'entrainement',
          title: 'Traduire un lieu géométrique en équation',
          generatorId: 'gen131',
          description: [
            'Médiatrice, deux parallèles, parallèle médiane, parabole ou cercle : reconnais le lieu décrit par une phrase, puis construis son équation.',
          ],
          chantier: '4e',
          whereLabel: '4e → « 131. Traduire un lieu géométrique en équation »',
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — la médiatrice, en coordonnées',
          blocks: [
            {
              kind: 'para',
              text:
                "Prends deux points différents $A(x_A\\,;\\,y_A)$ et $B(x_B\\,;\\,y_B)$, et un point $M(x\\,;\\,y)$. Les distances sont positives, donc $MA = MB \\iff MA^2 = MB^2$. Autrement dit : $(x-x_A)^2+(y-y_A)^2 = (x-x_B)^2+(y-y_B)^2$.",
            },
            {
              kind: 'para',
              text:
                'On développe : $x^2 - 2x_Ax + x_A^2 + y^2 - 2y_Ay + y_A^2 = x^2 - 2x_Bx + x_B^2 + y^2 - 2y_By + y_B^2$. ' +
                'Les termes $x^2$ et $y^2$ s\'éliminent, et il reste ' +
                '$2(x_B-x_A)\\,x + 2(y_B-y_A)\\,y + x_A^2+y_A^2-x_B^2-y_B^2 = 0$.',
            },
            {
              kind: 'para',
              text:
                "A et B sont différents, donc $x_B-x_A$ et $y_B-y_A$ ne sont pas tous deux nuls : c'est l'équation d'une **droite**. Son vecteur normal est $\\begin{pmatrix} 2(x_B-x_A) \\\\ 2(y_B-y_A) \\end{pmatrix} = 2\\vec{AB}$ : elle est perpendiculaire à (AB).",
            },
            {
              kind: 'para',
              text:
                "Le milieu I de [AB] vérifie $IA = IB$ : il est sur cette droite. Le lieu est donc la droite perpendiculaire à (AB) qui passe par le milieu de [AB]. C'est la médiatrice de [AB].",
            },
          ],
        },
        {
          kind: 'atelier',
          tag: 'lieu-trace-widget',
          label: 'Manipule toi-même : le lieu se dessine',
          caption:
            "Choisis une règle, puis déplace le point M. Chaque position laisse une trace verte si la règle est vérifiée, rouge sinon. Les traces vertes dessinent peu à peu le lieu. « Révéler le lieu » trace la médiatrice, les deux parallèles, la parallèle médiane, la parabole ou le cercle, avec son équation.",
        },
        { kind: 'video', title: 'Qu\'est-ce qu\'un lieu géométrique ?', youtubeId: '8Sg_e19s9hQ' },
      ],
    },

    {
      id: 'cercle',
      number: 11,
      title: 'Le cercle',
      kicker: "(x−x₀)² + (y−y₀)² = r² — depuis un graphe, ou depuis l'équation développée",
      titreCourt: 'Le cercle',
      partie: 'Lieux géométriques : cercle et parabole',
      essentiel: [
        'Cercle de centre $(x_0 ; y_0)$ et de rayon r : $(x-x_0)^2+(y-y_0)^2=r^2$ — c\'est Pythagore.',
        "Depuis $x^2 + y^2 + Dx + Ey + F = 0$ (même coefficient devant x² et y²), on complète les carrés. Côté droit positif : c'est r². Nul : un seul point. Négatif : aucun point.",
        'La tangente en P est perpendiculaire au rayon [CP]. Une droite est extérieure, tangente ou sécante selon que CH > r, CH = r ou CH < r.',
      ],
      enTroisPhrases: [
        'Un cercle est l\'ensemble des points à la distance $r$ de son centre.',
        'Son équation : $(x-x_0)^2+(y-y_0)^2=r^2$, c\'est Pythagore.',
        'Depuis $x^2 + y^2 + Dx + Ey + F = 0$, complète les carrés pour trouver le centre et le rayon.',
      ],
      cartes: [
        { question: 'Centre et rayon de $(x-2)^2+(y+3)^2=25$ ?', reponse: 'Centre (2 ; −3), rayon 5.' },
        { question: 'Centre C(1 ; 1) et point P(4 ; 5) du cercle : quelle équation ?', reponse: '$r = \\sqrt{3^2+4^2} = 5$ : $(x-1)^2+(y-1)^2=25$.' },
        { question: "Après avoir complété les carrés, le côté droit de l'égalité vaut −5. Conclusion ?", reponse: 'Aucun point : une somme de carrés n\'est jamais négative, ce n\'est pas un cercle.' },
        { question: 'Quand une droite est-elle tangente à un cercle ?', reponse: 'Quand la distance CH du centre à la droite est égale au rayon.' },
      ],
      utilise: [
        { cible: '4e/calcul-vectoriel#norme', poids: 'indispensable', rappel: 'La distance AB est la norme de $\\vec{AB}$ : $AB = \\sqrt{(x_B-x_A)^2+(y_B-y_A)^2}$.' },
        { cible: '4e/fonction-second-degre#forme-canonique', poids: 'utile', rappel: 'Compléter le carré : $x^2+Dx = \\left(x+\\dfrac{D}{2}\\right)^2-\\dfrac{D^2}{4}$ (c\'est ainsi qu\'on obtient la forme canonique).' },
        { cible: '4e/calcul-vectoriel#orthogonalite', poids: 'utile', rappel: 'Les vecteurs $\\vec{u}$ et $\\vec{v}$ sont **orthogonaux** si et seulement si $x_u x_v + y_u y_v = 0$.' },
      ],
      blocks: [
        { kind: 'video', title: 'Le cercle : équation, centre et rayon', youtubeId: 'cg0Ng9lKjNU' },
        {
          kind: 'para',
          text:
            "Un cercle de centre $(x_0 ; y_0)$ et de rayon r, c'est l'ensemble des points situés exactement à la distance r du centre. Cela donne directement son équation, par Pythagore.",
        },
        {
          kind: 'intuition',
          label: 'Comme un compas de jardinier',
          text:
            "Plante un piquet au centre et attache une corde de longueur r. Tends-la et tourne : tu traces exactement un cercle. En effet, chaque point du tracé reste à la même distance r du piquet, ni plus ni moins. L'équation du cercle ne dit rien d'autre, en langage algébrique.",
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — l\'équation du cercle, par Pythagore',
          blocks: [
            {
              kind: 'para',
              text:
                "Prends le cercle de centre $C(x_0\\,;\\,y_0)$ et de rayon $r > 0$. Un point $P(x\\,;\\,y)$ est sur le cercle exactement quand $CP = r$.",
            },
            {
              kind: 'para',
              text:
                'Le vecteur $\\vec{CP}\\begin{pmatrix} x - x_0 \\\\ y - y_0 \\end{pmatrix}$ a pour norme, par ' +
                'Pythagore, $CP = \\sqrt{(x-x_0)^2+(y-y_0)^2}$. La condition s\'écrit donc ' +
                '$\\sqrt{(x-x_0)^2+(y-y_0)^2} = r$.',
            },
            {
              kind: 'para',
              text:
                "Les deux côtés de l'égalité sont positifs : on peut les élever au carré sans perdre ni ajouter de solution. On obtient $(x-x_0)^2+(y-y_0)^2=r^2$.",
            },
            {
              kind: 'para',
              text: 'Cas particulier : le cercle centré à l\'origine a pour équation $x^2+y^2=r^2$.',
            },
          ],
        },
        {
          kind: 'historique',
          titre: 'Le théorème que tu croyais réservé aux triangles',
          text:
            "L'équation du cercle que tu viens d'obtenir, $(x-x_0)^2+(y-y_0)^2=r^2$, est en fait le théorème de **Pythagore** écrit avec des coordonnées. La distance entre deux points, $\\sqrt{(x-x_0)^2+(y-y_0)^2}$, est l'hypoténuse d'un triangle rectangle : son côté le plus long, en face de l'angle droit. Les deux autres côtés mesurent $|x-x_0|$ et $|y-y_0|$. Ce résultat est attribué à Pythagore et à son école, dans la Grèce antique, au 6e siècle avant J.-C. Ils le pensaient pour des triangles concrets, dessinés. Ils n'avaient ni coordonnées, ni algèbre, ni même de lettres pour les nombres inconnus. Il faudra attendre près de 2000 ans, et l'invention du repère par Fermat et Descartes. Alors ce théorème deviendra aussi l'équation d'un cercle.",
        },
        { kind: 'subheading', text: 'Équation depuis un graphe' },
        {
          kind: 'illustration',
          illustration: {
            kind: 'vectorPlane',
            xMin: -3,
            xMax: 3.2,
            yMin: -3,
            yMax: 3.2,
            showAxes: false,
            circle: { cx: 0, cy: 0, r: 2.5, tone: 'accent' },
            vectors: [{ from: { x: 0, y: 0 }, to: { x: 1.434, y: 2.048 }, tone: 'good' }],
            points: [
              { x: 0, y: 0, label: 'C(x₀ ; y₀)', tone: 'ink', labelPos: 'left' },
              { x: 1.434, y: 2.048, label: 'point marqué', tone: 'good', labelPos: 'right' },
              { x: 0.9, y: 1.2, label: 'r', tone: 'good', node: false },
            ],
            caption: "rayon lu directement si le point marqué est sur la même horizontale ou la même verticale que le centre. Sinon, il se calcule par Pythagore",
          },
        },
        {
          kind: 'exemple',
          badge: 'rayon indirect',
          formula: 'Centre C(1 ; 1), point marqué P(4 ; 5) sur le cercle (ni sur l\'horizontale ni sur la verticale de C).',
          steps: [{ tag: 'vecteur CP', text: '$\\begin{pmatrix} 4-1 \\\\ 5-1 \\end{pmatrix} = \\begin{pmatrix} 3 \\\\ 4 \\end{pmatrix}$' }],
          result: { tag: 'équation', text: '$r = \\|\\vec{CP}\\| = \\sqrt{3^2+4^2} = \\sqrt{25} = 5$ → $(x-1)^2+(y-1)^2=25$' },
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'vectorPlane',
            xMin: 0,
            xMax: 5,
            yMin: 0,
            yMax: 6,
            grid: true,
            vectors: [
              { from: { x: 1, y: 1 }, to: { x: 4, y: 1 }, tone: 'tip', dashed: true, arrow: false },
              { from: { x: 4, y: 1 }, to: { x: 4, y: 5 }, tone: 'tip', dashed: true, arrow: false },
              { from: { x: 1, y: 1 }, to: { x: 4, y: 5 }, tone: 'accent', arrow: false },
            ],
            points: [
              { x: 1, y: 1, label: 'C(1 ; 1)', tone: 'ink', labelPos: 'below' },
              { x: 4, y: 5, label: 'P(4 ; 5)', tone: 'ink', labelPos: 'above' },
              { x: 2.5, y: 0.7, label: '3', tone: 'tip', node: false },
              { x: 4.35, y: 3, label: '4', tone: 'tip', node: false },
              { x: 2.1, y: 3.4, label: 'r = 5', tone: 'accent', node: false },
            ],
            caption: 'le rayon est l\'hypoténuse d\'un triangle rectangle de côtés 3 et 4',
          },
        },
        { kind: 'subheading', text: "Centre et rayon depuis l'équation développée" },
        {
          kind: 'para',
          text:
            "En développant $(x-x_0)^2+(y-y_0)^2=r^2$, tu obtiens une équation de la forme $x^2 + y^2 + D \\cdot x + E \\cdot y + F = 0$. Elle est parfois multipliée par un nombre k : on a alors **le même coefficient k devant x² et devant y²**. Retrouver le centre et le rayon, c'est faire le chemin inverse. On divise par k, on regroupe, puis on complète le carré. Compléter le carré, c'est réécrire un morceau comme x² + Dx sous la forme d'un carré, moins un nombre.",
        },
        {
          kind: 'attention',
          label: 'Condition — même coefficient devant x² et y²',
          text:
            "Si les coefficients de x² et de y² sont **différents**, l'équation ne décrit pas un cercle. Ce peut être une ellipse, une hyperbole, une parabole, ou même aucun point. Tu verras ces courbes, les coniques, en 6e. Cette méthode ne marche que si le coefficient est le même sur les deux carrés.",
        },
        {
          kind: 'exemple',
          badge: 'compléter le carré',
          formula: '$2x^2+2y^2-8x+12y-24=0$',
          steps: [
            { tag: 'diviser par le coefficient commun (2)', text: '$x^2+y^2-4x+6y-12=0$' },
            { tag: 'regrouper x et y séparément', text: '$(x^2-4x)+(y^2+6y)=12$' },
            { tag: 'compléter chaque carré', text: '$(x-2)^2-4+(y+3)^2-9=12$' },
          ],
          result: { tag: 'forme centre-rayon', text: '$(x-2)^2+(y+3)^2=25$ → centre (2 ; −3), rayon 5' },
        },
        {
          kind: 'astuce',
          text:
            "Rayon rationnel ou irrationnel ? Après avoir complété le carré, le nombre du côté droit n'est pas toujours un carré parfait. Le rayon peut alors rester sous forme de racine (par exemple $r = \\sqrt{18} = 3\\sqrt{2}$), comme une norme de vecteur.",
        },
        {
          kind: 'attention',
          label: 'Toutes ces équations ne sont pas des cercles',
          text:
            "Après avoir complété le carré, regarde le côté droit de l'égalité. **Positif** : c'est r², tu as bien un cercle. **Nul** : un seul point, le centre. **Négatif** : aucun point du plan ne convient, car une somme de carrés ne peut jamais être négative.",
        },
        {
          kind: 'exemple',
          badge: 'un second membre négatif',
          formula: '$x^2+y^2-2x+4y+10=0$',
          steps: [
            { tag: 'regrouper', text: '$(x^2-2x)+(y^2+4y) = -10$' },
            { tag: 'compléter chaque carré', text: '$(x-1)^2 - 1 + (y+2)^2 - 4 = -10 \\to (x-1)^2+(y+2)^2 = -5$' },
          ],
          result: { tag: 'résultat', text: "impossible : une somme de carrés vaut au moins 0. Aucun point : ce n'est pas un cercle" },
        },
        { kind: 'subheading', text: 'Pour aller plus loin — la tangente en un point du cercle' },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — la tangente est perpendiculaire au rayon',
          blocks: [
            {
              kind: 'para',
              text:
                "Prends un cercle de centre C et de rayon r, et P un point de ce cercle. Soit t la droite qui passe par P, perpendiculaire à (CP). Montrons que t n'a que le point P en commun avec le cercle : c'est la tangente en P. Une tangente touche le cercle en un seul point, sans le traverser.",
            },
            {
              kind: 'para',
              text:
                "Prends un point M de t, différent de P. La droite (PM) est t, perpendiculaire à (CP) : le triangle CPM est rectangle en P. Par Pythagore, $CM^2 = CP^2 + PM^2 = r^2 + PM^2$.",
            },
            {
              kind: 'para',
              text:
                'Comme $M \\neq P$, $PM^2 > 0$, donc $CM^2 > r^2$ et $CM > r$ : M est à l\'extérieur du cercle. ' +
                'Le seul point commun de t et du cercle est P.',
            },
            {
              kind: 'para',
              text:
                "En coordonnées : la tangente en P a pour vecteur normal $\\vec{CP}$. Un point M est sur elle exactement quand $\\vec{CP} \\cdot \\vec{PM} = 0$ : c'est l'équation du formulaire.",
            },
          ],
        },
        {
          kind: 'exemple',
          badge: 'tangente en un point du cercle',
          formula: 'Écris l\'équation de la tangente au cercle $(x-1)^2+(y-1)^2=25$ au point P(4 ; 5).',
          steps: [
            { tag: 'propriété', text: 'la tangente en P est perpendiculaire au rayon [CP], avec C(1 ; 1)' },
            { tag: 'vecteur normal', text: '$\\vec{CP}\\begin{pmatrix} 3 \\\\ 4 \\end{pmatrix}$ est normal à la tangente : $3(x-4) + 4(y-5) = 0$' },
          ],
          result: { tag: 'tangente', text: '$3x + 4y - 32 = 0$ — contrôle : $3 \\cdot 4 + 4 \\cdot 5 - 32 = 0$ ✓' },
        },
        { kind: 'subheading', text: "Pour aller plus loin — position relative d'une droite et d'un cercle" },
        {
          kind: 'methode',
          label: 'Méthode — comparer la distance au rayon',
          items: [
            "Calcule la distance CH du centre C à la droite d, comme au point [[#distance]]. Trace la perpendiculaire à d par C, trouve le pied H, puis calcule la norme de $\\vec{CH}$.",
            'Compare-la au rayon r. **CH > r** : d est extérieure au cercle (aucun point commun). **CH = r** : d est tangente au cercle en H (un seul point commun). **CH < r** : d est sécante (deux points communs).',
            'Pour comparer deux racines, compare leurs carrés : $CH^2$ avec $r^2$, jamais $CH^2$ avec r.',
            'Même idée à l\'envers : le cercle de centre C tangent à une droite d a pour rayon $r = CH$.',
          ],
        },
        {
          kind: 'exemple',
          badge: 'droite et cercle : distance et rayon',
          formula: 'Position relative de la droite $d : x + 2y + 5 = 0$ et du cercle $\\Gamma : x^2+y^2-6x-2y-8=0$.',
          steps: [
            { tag: 'centre et rayon', text: '$(x-3)^2+(y-1)^2=18$ : centre C(3 ; 1), rayon $r=\\sqrt{18}=3\\sqrt{2}$' },
            {
              tag: 'pied H',
              text: 'perpendiculaire par C : $\\begin{cases} x = 3+t \\\\ y = 1+2t \\end{cases}$ ; $(3+t)+2(1+2t)+5=0 \\to 5t+10=0 \\to t=-2$ → H(1 ; −3)',
            },
            { tag: 'distance', text: '$CH=\\sqrt{(1-3)^2+(-3-1)^2}=\\sqrt{20}=2\\sqrt{5}$' },
          ],
          result: { tag: 'comparaison', text: '$CH^2=20>18=r^2$, donc $CH>r$ : d est extérieure à Γ, aucun point commun' },
        },
        { kind: 'subheading', text: 'Pour aller plus loin — déterminer un cercle par des conditions' },
        {
          kind: 'methode',
          label: 'Méthode — trouver d\'abord le centre Ω, puis le rayon',
          items: [
            '**Diamètre [AB]** : Ω est le milieu de [AB] et $r=\\dfrac{AB}{2}=\\Omega A$.',
            "**Trois points A, B, C** : Ω est à égale distance des trois points. Il est donc sur la médiatrice de [AB] et sur celle de [BC] (point [[#notion-lieu]]). Le centre Ω est l'intersection de ces deux médiatrices.",
            '**Deux points A, B et un centre sur une droite d** : Ω est l\'intersection de d et de la médiatrice de [AB].',
            'La médiatrice de [AB] passe par le milieu M de [AB] et a pour vecteur normal $\\vec{AB}$ : $a(x-x_M)+b(y-y_M)=0$. Le rayon vaut ensuite $r=\\Omega A$.',
          ],
        },
        {
          kind: 'exemple',
          badge: 'cercle passant par trois points',
          formula: 'Équation du cercle qui passe par A(4 ; 5), B(−2 ; 5) et C(6 ; 1).',
          steps: [
            { tag: 'médiatrice de [AB]', text: 'milieu (1 ; 5), vecteur normal $\\vec{AB}\\begin{pmatrix} -6 \\\\ 0 \\end{pmatrix}$ : $-6(x-1)=0$, soit $x=1$' },
            { tag: 'médiatrice de [AC]', text: 'milieu (5 ; 3), vecteur normal $\\vec{AC}\\begin{pmatrix} 2 \\\\ -4 \\end{pmatrix}$ : $2(x-5)-4(y-3)=0 \\to x-2y+1=0$' },
            { tag: 'centre Ω', text: '$x=1 \\to 1-2y+1=0 \\to y=1$ : Ω(1 ; 1)' },
          ],
          result: { tag: 'cercle', text: '$r=\\Omega A=\\sqrt{3^2+4^2}=5$ → $(x-1)^2+(y-1)^2=25$' },
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'vectorPlane',
            xMin: -4.8,
            xMax: 6.7,
            yMin: -4.6,
            yMax: 6.18,
            grid: true,
            circle: { cx: 1, cy: 1, r: 5, tone: 'accent' },
            vectors: [
              { from: { x: 4, y: 5 }, to: { x: -2, y: 5 }, tone: 'faint', arrow: false },
              { from: { x: 4, y: 5 }, to: { x: 6, y: 1 }, tone: 'faint', arrow: false },
              { from: { x: 1, y: -4.6 }, to: { x: 1, y: 6.18 }, tone: 'good', dashed: true, arrow: false },
              { from: { x: -4.8, y: -1.9 }, to: { x: 6.7, y: 3.85 }, tone: 'good', dashed: true, arrow: false },
            ],
            points: [
              { x: 4, y: 5, label: 'A', tone: 'ink', labelPos: 'above' },
              { x: -2, y: 5, label: 'B', tone: 'ink', labelPos: 'above' },
              { x: 6, y: 1, label: 'C', tone: 'ink', labelPos: 'right' },
              { x: 1, y: 1, tone: 'accent' },
              { x: 1.25, y: 0.35, label: 'Ω(1 ; 1)', tone: 'accent', node: false, labelPos: 'right' },
            ],
            caption:
              "médiatrices de [AB], $x = 1$, et de [AC], $x - 2y + 1 = 0$, en pointillés. Elles se coupent au centre Ω(1 ; 1), à la distance 5 des trois points",
          },
        },
        {
          kind: 'atelier',
          tag: 'cercle-equation-widget',
          label: 'Manipule toi-même : centre, rayon et équation',
          caption:
            "Règle le centre et le rayon, et regarde l'équation se développer. Ou pars d'une équation développée, et complète les carrés pour retrouver le centre et le rayon. Attention : si le côté droit de l'égalité est négatif, ce n'est pas un cercle. L'option « Tangente » trace en un point P la tangente, perpendiculaire au rayon [CP], avec son équation.",
        },
        {
          kind: 'application',
          titre: 'Trouver sa position grâce à trois cercles',
          image: {
            src: '/images/application/gps-satellite.jpg',
            alt: 'Illustration d\'un satellite GPS en orbite',
            caption: 'Satellite GPS en orbite. Photo : NASA, domaine public.',
          },
          illustrations: [
            {
              kind: 'vectorPlane',
              xMin: -6,
              xMax: 14,
              yMin: -6,
              yMax: 14,
              circles: [
                { cx: 0, cy: 0, r: 5, tone: 'accent' },
                { cx: 8, cy: 0, r: 5, tone: 'good' },
                { cx: 3, cy: 8, r: 5.1, tone: 'good' },
              ],
              points: [
                { x: 0, y: 0, label: 'satellite 1', tone: 'accent', labelPos: 'below' },
                { x: 8, y: 0, label: 'satellite 2', tone: 'good', labelPos: 'below' },
                { x: 3, y: 8, label: 'satellite 3', tone: 'good', labelPos: 'above' },
                { x: 4, y: 3, label: 'position calculée', tone: 'ink', labelPos: 'right' },
              ],
              caption:
                "Chaque cercle, c'est « être à la distance mesurée r de ce satellite ». Un seul cercle laisse une infinité de positions. Les trois cercles ensemble ne se coupent qu'en un seul point. C'est la trilatération qui donne la position GPS.",
            },
          ],
          text:
            "Un récepteur GPS ne « voit » jamais directement sa position : il la calcule. Chaque satellite envoie un signal qui contient l'heure de son départ. Le récepteur mesure le temps mis par ce signal pour arriver. Il en déduit sa distance exacte à ce satellite. Connaître sa distance à un satellite, c'est savoir qu'on est quelque part sur une sphère centrée sur ce satellite. Raisonnons **dans le plan**, où la sphère devient un cercle. C'est l'équation $(x-x_0)^2+(y-y_0)^2=r^2$ de ce point, avec r la distance mesurée. Avec un seul satellite, une infinité de positions sont possibles. Avec un deuxième, l'intersection des deux cercles réduit le choix à 2 points. Un troisième satellite permet de choisir entre les deux. C'est cette méthode, appelée **trilatération**, qui permet à ton téléphone d'afficher ta position à quelques mètres près. Dans l'espace, deux sphères se coupent en tout un cercle : il faut donc une sphère de plus. Et un vrai récepteur utilise encore un satellite de plus pour corriger l'erreur de sa propre horloge.",
          domaines: ['Navigation', 'Technologie'],
        },
        {
          kind: 'entrainement',
          title: 'Équation depuis un graphe',
          generatorId: 'gen49',
          description: ["Lis le centre et un point du cercle sur un graphe. Puis écris l'équation non développée."],
          chantier: '4e',
          whereLabel: "4e → « 49. Équation d'un cercle depuis un graphe »",
        },
        {
          kind: 'entrainement',
          title: 'Centre et rayon',
          generatorId: 'gen50',
          description: ["Pars de l'équation développée. Complète le carré et retrouve le centre et le rayon exacts."],
          chantier: '4e',
          whereLabel: "4e → « 50. Centre et rayon d'un cercle »",
        },
        {
          kind: 'entrainement',
          title: 'Tangente et position relative',
          generatorId: 'gen92',
          description: ["Écris la tangente en un point du cercle. Décide si une droite est extérieure, tangente ou sécante à un cercle en comparant la distance du centre au rayon. Ou trouve le cercle de centre donné tangent à une droite."],
          chantier: '4e',
          whereLabel: "4e → « 92. Tangente et position relative d'une droite et d'un cercle »",
        },
        {
          kind: 'entrainement',
          title: 'Déterminer un cercle par des conditions',
          generatorId: 'gen93',
          description: ["Trouve l'équation d'un cercle à partir de son diamètre ou de trois de ses points (médiatrices). Ou à partir de deux de ses points et d'une droite qui porte son centre."],
          chantier: '4e',
          whereLabel: '4e → « 93. Déterminer un cercle par des conditions »',
        },
      ],
    },

    {
      id: 'foyer-directrice',
      number: 12,
      title: R`La parabole : foyer, directrice et construction`,
      kicker: R`équidistance d'un point (foyer) et d'une droite (directrice) — construction au compas et à l'équerre`,
      titreCourt: R`Parabole : définition`,
      partie: R`Lieux géométriques : cercle et parabole`,
      // Redécoupage du 17/12/2026 (synthèses du manuel) : héritier principal de l'ancien point « parabole ».
      anciensIds: ['parabole'],
      essentiel: [
        "Une parabole est l'ensemble des points P à égale distance du **foyer** F et de la **directrice** d. Le sommet S est à mi-chemin entre F et d.",
        "Construction : on trace le cercle de centre F et de rayon r. Il coupe la parallèle à d située à la distance r en des points de la parabole.",
      ],
      enTroisPhrases: [
        'Une parabole est l\'ensemble des points à égale distance du **foyer** et de la **directrice**.',
        'Son sommet S est à mi-chemin entre le foyer F et la directrice d.',
        R`On la construit avec un cercle de centre F et une parallèle à d.`,
      ],
      cartes: [
        { question: 'Quelle propriété vérifie tout point P de la parabole ?', reponse: 'PF = distance(P, d) : P est à égale distance du foyer et de la directrice.' },
        { question: R`Où se trouve le sommet S d'une parabole ?`, reponse: R`Sur l'axe, au milieu du segment qui relie le foyer F à la directrice d.` },
        { question: R`Comment construire deux points de la parabole au compas ?`, reponse: R`On trace le cercle de centre F et de rayon r, et la parallèle à d à la distance r, du côté de F. Ils se coupent en deux points de la parabole.` },
      ],
      origineCartes: ['parabole:0', null, null],
      origineBlocs: ['parabole:0', 'parabole:1', 'parabole:2', 'parabole:3', 'parabole:4', 'parabole:5', 'parabole:17', 'parabole:18', 'parabole:19', 'parabole:20', 'parabole:21', 'parabole:22', 'parabole:23', 'parabole:24', 'parabole:25', 'parabole:26', 'parabole:29'],
      blocks: [
        { kind: 'video', title: 'La parabole : foyer, directrice et construction', youtubeId: 'iXDjw7AgRpc' },
        { kind: 'video', title: 'Construction d\'une parabole au compas et à l\'équerre', youtubeId: 'mmRHcf1ttrY' },
        {
          kind: 'para',
          text:
            "Une parabole, c'est l'ensemble des points P situés à la même distance de deux choses. D'abord un point fixe F, le **foyer**. Ensuite une droite fixe d, la **directrice**. Toujours $PF = \\text{dist}(P, d)$. Le **sommet** S de la parabole est le milieu du segment qui relie F au point de d le plus proche. Il est exactement à mi-chemin entre le foyer et la directrice.",
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'vectorPlane',
            xMin: -3.2,
            xMax: 3.2,
            yMin: -1.9,
            yMax: 3,
            showAxes: false,
            curves: [{ fn: (x) => (x * x) / 4, tone: 'accent', xMin: -3, xMax: 3 }],
            vectors: [
              { from: { x: -3.2, y: -1 }, to: { x: 3.2, y: -1 }, tone: 'faint', dashed: true, arrow: false },
              { from: { x: 2, y: 1 }, to: { x: 0, y: 1 }, tone: 'good', dashed: true },
              { from: { x: 2, y: 1 }, to: { x: 2, y: -1 }, tone: 'good', dashed: true },
            ],
            points: [
              { x: 0, y: 0, label: 'S', tone: 'ink', labelPos: 'below' },
              { x: 0, y: 1, label: 'F', tone: 'good', labelPos: 'above' },
              { x: 2, y: 1, label: 'P', tone: 'ink', labelPos: 'right' },
              { x: -2.6, y: -1.35, label: 'directrice d', tone: 'ink', node: false, labelPos: 'below' },
            ],
            caption: 'PF = distance(P, d) — vrai pour **tout** point P de la courbe : c\'est la définition même de la parabole',
          },
        },
        {
          kind: 'intuition',
          label: 'Une image physique',
          text:
            "C'est le même principe qu'une antenne parabolique ou que le miroir d'un phare de voiture. L'axe de la parabole est la droite qui la coupe en deux moitiés pareilles. Tous les rayons parallèles à l'axe rebondissent sur la courbe. Ils se rassemblent alors en un seul point : le foyer. Dans l'autre sens, une lampe placée exactement au foyer envoie des rayons parfaitement parallèles. Cette propriété n'est vraie **que** pour cette forme précise, celle de l'équidistance entre foyer et directrice.",
        },
        {
          kind: 'historique',
          titre: 'La parabole, trouvée en cherchant tout autre chose',
          text:
            "La parabole est découverte vers 350 avant J.-C. par le mathématicien grec **Ménechme**. Il est l'élève d'Eudoxe, et on le présente parfois comme le professeur privé d'Alexandre le Grand. Mais il ne cherchait pas du tout une courbe ! Il voulait résoudre un problème célèbre de l'Antiquité, la « duplication du cube ». Il s'agit de construire un cube de volume double d'un cube donné. C'est impossible à la règle et au compas. En coupant un cône par un plan de différentes façons, il obtient plusieurs courbes nouvelles, dont la parabole. Il montre qu'elles permettent de résoudre son problème. La définition par foyer et directrice viendra bien plus tard. On la trouve chez **Pappus d'Alexandrie**, au 4e siècle après J.-C., qui l'attribue à Euclide. Ménechme, lui, ne connaissait la parabole que comme une tranche de cône.",
        },
        { kind: 'subheading', text: "Construction géométrique, au compas et à l'équerre" },
        {
          kind: 'para',
          text:
            "La définition par équidistance te permet de construire la parabole point par point, sans lire ni écrire de coordonnées. Choisis un rayon r assez grand. Trace le **cercle de centre F et de rayon r**. Trace aussi la **droite parallèle à la directrice, à la distance r de celle-ci**. Ces deux lignes se coupent en 0, 1 ou 2 points. Chacun de ces points est à la distance r de F et à la distance r de la directrice. Il est donc exactement sur la parabole !",
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'vectorPlane',
            xMin: -3,
            xMax: 3,
            yMin: -2,
            yMax: 4,
            showAxes: false,
            circle: { cx: 0, cy: 1, r: 2.2, tone: 'accent' },
            vectors: [
              { from: { x: -3, y: -1 }, to: { x: 3, y: -1 }, tone: 'faint', dashed: true, arrow: false },
              { from: { x: -3, y: 1.2 }, to: { x: 3, y: 1.2 }, tone: 'attn', dashed: true, arrow: false },
            ],
            points: [
              { x: 0, y: 1, label: 'F', tone: 'good', labelPos: 'above' },
              { x: 2.19, y: 1.2, label: 'P₁', tone: 'ink', labelPos: 'above' },
              { x: -2.19, y: 1.2, label: 'P₂', tone: 'ink', labelPos: 'above' },
              { x: -2.4, y: -0.8, label: 'directrice d', tone: 'ink', node: false },
            ],
            caption:
              'cercle (centre F, rayon r) ∩ droite parallèle à d (distance r) — P₁ et P₂ appartiennent tous deux à la parabole',
          },
        },
        {
          kind: 'astuce',
          text:
            "Pour tracer toute la courbe, répète cette construction pour plusieurs valeurs de r. Prends toujours r plus grand que la moitié de la distance entre F et la directrice. Tu obtiens autant de points de la parabole : assez pour tracer son allure à main levée.",
        },
        {
          kind: 'para',
          text:
            "**En pratique, aux instruments.** Commence par l'**axe**. À l'équerre, trace la perpendiculaire à $d$ passant par $F$ ; elle coupe $d$ en $K$. Le **sommet** $S$ est le milieu de $[KF]$. Pour le trouver, trace sa **médiatrice** au compas. Trace deux arcs de même ouverture, centrés en $K$ puis en $F$. L'ouverture doit être plus grande que la moitié de $KF$. La droite qui joint les points où les deux arcs se coupent coupe l'axe en $S$. Ensuite, pour chaque ouverture $r$ : pointe en $K$. L'arc coupe l'axe en $A$, du côté de $F$, à la distance $r$ de $d$. À l'équerre, trace la parallèle à $d$ passant par $A$ (c'est la perpendiculaire à l'axe en $A$). Enfin, **sans changer l'ouverture**, pointe en $F$. Le cercle coupe cette parallèle en deux points de la parabole. La même ouverture sert deux fois : c'est elle qui garantit $PF = \\text{dist}(P, d)$.",
        },
        { kind: 'subheading', text: 'Deuxième méthode : la médiatrice' },
        {
          kind: 'para',
          text:
            "On peut aussi partir d'un point $H$ de la directrice. Le point $P$ de la parabole qui se projette en $H$ sur $d$ vérifie deux conditions. D'abord, sa distance à $d$ est $PH$. Donc $P$ est sur la **perpendiculaire** à $d$ en $H$, tracée à l'équerre. Ensuite, $PF = PH$ : $P$ est à égale distance de $F$ et de $H$. Il est donc sur la **médiatrice** de $[FH]$, tracée au compas. L'intersection de ces deux droites est le point $P$ cherché. Le sommet en est le cas particulier $H = K$ : c'est exactement la construction de $S$ ci-dessus.",
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'vectorPlane',
            xMin: -3,
            xMax: 3.6,
            yMin: -2,
            yMax: 3,
            showAxes: false,
            curves: [{ fn: (x: number) => (x * x) / 4, tone: 'faint', xMin: -3, xMax: 3.4 }],
            vectors: [
              { from: { x: -3, y: -1 }, to: { x: 3.6, y: -1 }, tone: 'ink', arrow: false },
              { from: { x: 2, y: -2 }, to: { x: 2, y: 3 }, tone: 'attn', arrow: false },
              { from: { x: -1, y: -2 }, to: { x: 3.6, y: 2.6 }, tone: 'accent', dashed: true, arrow: false },
              { from: { x: 2, y: 1 }, to: { x: 0, y: 1 }, tone: 'good', tick: true, arrow: false },
              { from: { x: 2, y: 1 }, to: { x: 2, y: -1 }, tone: 'good', tick: true, arrow: false },
            ],
            rightAngleMarkers: [{ vertex: { x: 2, y: -1 }, arm1: { x: 1, y: -1 }, arm2: { x: 2, y: 0 } }],
            points: [
              { x: 0, y: 1, label: 'F', tone: 'good', labelPos: 'left' },
              { x: 2, y: -1, label: 'H', tone: 'ink', labelPos: 'below' },
              { x: 2, y: 1, label: 'P', tone: 'accent', labelPos: 'right' },
              { x: 0, y: 0, label: 'S', tone: 'ink', labelPos: 'left' },
              { x: -2.6, y: -0.75, label: 'directrice d', tone: 'ink', node: false },
            ],
            caption:
              'perpendiculaire à d en H (trait plein) ∩ médiatrice de [FH] (pointillés) = P, avec PF = PH',
          },
        },
        {
          kind: 'astuce',
          text:
            "Chaque point $H$ de $d$ donne un point de la parabole. Son **symétrique par rapport à l'axe** en donne un second, sans nouvelle construction. Avantage : tu choisis où tombent les points ($H$ proche de $K$ : un point proche du sommet). Bonus : la médiatrice de $[FH]$ touche la parabole en $P$ sans la traverser. C'est la **tangente** en $P$.",
        },
        {
          kind: 'atelier',
          tag: 'parabole-foyer-widget',
          label: 'Manipule toi-même : foyer et directrice',
          caption:
            "Déplace le foyer F et la directrice. La parabole est l'ensemble des points P tels que PF = PH. Ici, H est le pied de la perpendiculaire menée de P à la directrice. Le sommet S est au milieu. Le nombre p, le double de l'écart entre S et F, est signé : négatif, la parabole s'ouvre de l'autre côté. Coche « Construction au compas » : un cercle de centre F et une parallèle à la directrice se coupent sur la parabole.",
        },
        {
          kind: 'entrainement',
          title: 'Construction graphique de la parabole',
          generatorId: 'gen53',
          description: ["Construis l'axe, le sommet, puis des points de la parabole avec une équerre et un compas. Utilise la méthode du cercle et de la parallèle, ou celle de la médiatrice. Aucune grille, aucune coordonnée."],
          chantier: '4e',
          whereLabel: '4e → « 53. Construction graphique de la parabole »',
        },
      ],
    },

    {
      id: 'equation-parabole',
      number: 13,
      title: R`L'équation de la parabole`,
      kicker: R`x² = 2py, puis (x − xS)² = 2p(y − yS) — p est signé`,
      titreCourt: R`Équation de la parabole`,
      partie: R`Lieux géométriques : cercle et parabole`,
      // Redécoupage du 17/12/2026 (synthèses du manuel) : point nouveau, fait de blocs d'anciens points.
      essentiel: [
        R`Foyer $F\left(0\,;\dfrac{p}{2}\right)$ et directrice $y = -\dfrac{p}{2}$ : la parabole a pour équation $x^2 = 2py$, avec son sommet à l'origine.`,
        "Axe vertical : $(x-x_S)^2=2p(y-y_S)$, avec $p = 2(y_F-y_S)$ **signé** et la directrice $y = y_S - \\dfrac{p}{2}$. Pour un axe horizontal, x et y échangent leurs rôles.",
      ],
      enTroisPhrases: [
        R`Dans un repère, la définition de la parabole devient une équation.`,
        'Axe vertical : $(x-x_S)^2=2p(y-y_S)$, avec $p = 2(y_F-y_S)$ signé.',
        R`Si la directrice est verticale, x et y échangent leurs rôles : $(y-y_S)^2=2p(x-x_S)$.`,
      ],
      cartes: [
        { question: 'Sommet S(1 ; −1) et foyer F(1 ; 1) : quels p et quelle équation ?', reponse: '$p = 2(1-(-1)) = 4$ : $(x-1)^2 = 8(y+1)$.' },
        { question: 'Axe vertical et p négatif : que se passe-t-il ?', reponse: 'Le foyer est sous le sommet : la parabole s\'ouvre vers le bas.' },
        { question: 'Sommet et p de $(y-3)^2 = 4(x+1)$ ?', reponse: 'S(−1 ; 3) et $2p = 4$, donc $p = 2$ (axe horizontal).' },
      ],
      origineCartes: ['parabole:1', 'parabole:2', 'parabole:3'],
      utilise: [
        { cible: '4e/fonction-second-degre#allure-parabole', poids: 'utile', rappel: 'Le signe de a donne l\'allure : si $a > 0$, la parabole est ouverte vers le haut et a un **minimum** ; si $a < 0$, elle est ouverte vers le bas et a un **maximum**. Le terme c est l\'ordonnée à l\'origine : $f(0) = c$.' },
      ],
      origineBlocs: [null, 'parabole:6', 'parabole:7', 'parabole:8', 'parabole:9', 'parabole:10', 'parabole:11', 'parabole:12', 'parabole:13', 'parabole:14', 'parabole:15', 'parabole:16', null, 'parabole:27', 'parabole:28', null],
      blocks: [
        {
          kind: 'para',
          text: R`Dans un repère orthonormé, la définition $PF = \text{dist}(P, d)$ devient une équation en x et y. Comme pour le cercle, on écrit les deux distances, puis on élève au carré. Le sommet est à mi-chemin entre le foyer et la directrice (point [[#foyer-directrice]]).`,
        },
        { kind: 'subheading', text: "L'équation" },
        {
          kind: 'para',
          text:
            "Attention : le paramètre **p est signé**. Ce n'est jamais une simple distance positive ! Il porte à la fois la taille et le sens de l'ouverture de la parabole. Signé veut dire que son signe, plus ou moins, a un sens.",
        },
        {
          kind: 'featureTable',
          headers: ['Axe', 'Équation', 'p', 'Directrice'],
          rows: [
            ['vertical (directrice horizontale)', '$(x-x_S)^2=2p(y-y_S)$', '$2(y_F-y_S)$', '$y=y_S-p/2$'],
            ['horizontal (directrice verticale)', '$(y-y_S)^2=2p(x-x_S)$', '$2(x_F-x_S)$', '$x=x_S-p/2$'],
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — l\'équation x² = 2py, sommet à l\'origine',
          blocks: [
            {
              kind: 'para',
              text:
                "Prends le foyer $F\\left(0\\,;\\,\\dfrac{p}{2}\\right)$ et la directrice $d : y = -\\dfrac{p}{2}$, avec $p \\neq 0$. Le sommet est l'origine, à mi-chemin entre F et d. Un point $P(x\\,;\\,y)$ est sur la parabole exactement quand $\\text{dist}(P,F) = \\text{dist}(P,d)$.",
            },
            {
              kind: 'para',
              text:
                "D'un côté, $\\text{dist}(P,F) = \\sqrt{x^2 + \\left(y - \\dfrac{p}{2}\\right)^2}$. De l'autre, la distance de P à l'horizontale $y = -\\dfrac{p}{2}$ est un écart d'ordonnées : $\\text{dist}(P,d) = \\left|y + \\dfrac{p}{2}\\right|$. Il faut une valeur absolue, car p est signé.",
            },
            {
              kind: 'para',
              text:
                "Les deux côtés de $\\sqrt{x^2 + \\left(y - \\dfrac{p}{2}\\right)^2} = \\left|y + \\dfrac{p}{2}\\right|$ sont positifs. On peut donc les élever au carré sans perdre ni ajouter de solution. On obtient $x^2 + y^2 - py + \\dfrac{p^2}{4} = y^2 + py + \\dfrac{p^2}{4}$.",
            },
            {
              kind: 'para',
              text: 'Les termes $y^2$ et $\\dfrac{p^2}{4}$ s\'éliminent : il reste $x^2 - py = py$, soit $x^2 = 2py$.',
            },
          ],
        },
        {
          kind: 'para',
          text:
            "Décale maintenant le sommet en $S(x_S ; y_S)$ plutôt qu'à l'origine. C'est une simple translation : tu fais glisser la courbe, sans la tourner. Tu obtiens directement la forme générale $(x-x_S)^2=2p(y-y_S)$ du tableau ci-dessus. L'axe horizontal s'obtient en échangeant les rôles de x et y.",
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — le foyer de la parabole y = ax², lien avec la fonction du second degré',
          blocks: [
            {
              kind: 'para',
              text:
                'Soit $a \\neq 0$. L\'équation $y = ax^2$ s\'écrit $x^2 = \\dfrac{1}{a}\\,y$ : c\'est la forme ' +
                '$x^2 = 2py$ d\'une parabole d\'axe vertical et de sommet O, avec $2p = \\dfrac{1}{a}$, soit ' +
                '$p = \\dfrac{1}{2a}$.',
            },
            {
              kind: 'para',
              text:
                'Son foyer est $F\\left(0\\,;\\,\\dfrac{p}{2}\\right)$, et $\\dfrac{p}{2} = \\dfrac{1}{4a}$ : ' +
                '$F\\left(0\\,;\\,\\dfrac{1}{4a}\\right)$. Sa directrice a pour équation $y = -\\dfrac{1}{4a}$.',
            },
            {
              kind: 'para',
              text:
                "Contrôle par la définition : pour $P(x\\,;\\,ax^2)$, $PF^2 = x^2 + \\left(ax^2 - \\dfrac{1}{4a}\\right)^2 = a^2x^4 + \\dfrac{x^2}{2} + \\dfrac{1}{16a^2} = \\left(ax^2 + \\dfrac{1}{4a}\\right)^2$. C'est le carré de la distance de P à la directrice.",
            },
            {
              kind: 'para',
              text:
                "Pour $y = \\dfrac{x^2}{4}$ (la figure du point [[#foyer-directrice]]), $a = \\dfrac{1}{4}$ donne $p = 2$ et $F(0\\,;\\,1)$ : c'est bien le foyer dessiné. Et si $a < 0$, p est négatif : la parabole s'ouvre vers le bas, comme pour la fonction du second degré ([[4e/fonction-second-degre#allure-parabole]]).",
            },
          ],
        },
        {
          kind: 'piege',
          label: 'Piège — un p négatif inverse foyer et directrice',
          text:
            'Un p positif place le foyer **au-dessus** du sommet (axe vertical), ou **à droite** ' +
            '(axe horizontal). Un p négatif les place de l\'autre côté. Si tu te trompes de ' +
            "signe, tu échanges purement et simplement les rôles du foyer et de la directrice !",
        },
        {
          kind: 'exemple',
          badge: 'graphe → équation, axe vertical',
          formula: 'Sommet S(1 ; −1), foyer F(1 ; 1), lus sur un graphe.',
          steps: [
            { tag: 'paramètre p', text: '$p = 2(y_F-y_S) = 2(1-(-1)) = 4$' },
            { tag: 'équation', text: '$(x-1)^2 = 2 \\cdot 4 \\cdot (y+1) = 8(y+1)$' },
          ],
          result: { tag: 'directrice', text: '$y = -1-4/2 = -3$' },
        },
        {
          kind: 'exemple',
          badge: 'parabole tournée vers le bas (p négatif)',
          formula: 'Sommet S(2 ; 1), foyer F(2 ; −1).',
          steps: [
            { tag: 'paramètre p', text: '$p = 2(y_F - y_S) = 2(-1-1) = -4$ : négatif, le foyer est sous le sommet, la parabole s\'ouvre vers le bas' },
            { tag: 'équation', text: '$(x-2)^2 = 2 \\cdot (-4) \\cdot (y-1) = -8(y-1)$' },
          ],
          result: { tag: 'directrice', text: '$y = y_S - p/2 = 1 + 2 = 3$, au-dessus du sommet' },
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'vectorPlane',
            xMin: -2,
            xMax: 3.5,
            yMin: -3.5,
            yMax: 3.5,
            showAxes: false,
            curvesOfY: [{ fn: (y) => (y * y) / 4, tone: 'accent', yMin: -3.2, yMax: 3.2 }],
            vectors: [{ from: { x: -1, y: -3.5 }, to: { x: -1, y: 3.5 }, tone: 'faint', dashed: true, arrow: false }],
            points: [
              { x: 0, y: 0, label: 'S', tone: 'ink', labelPos: 'below' },
              { x: 1, y: 0, label: 'F', tone: 'good', labelPos: 'above' },
              { x: -1.5, y: -3.1, label: 'd', tone: 'ink', node: false },
            ],
            caption: 'axe horizontal : $(y-y_S)^2=2p(x-x_S)$ — les mêmes rôles que ci-dessus, avec x et y échangés',
          },
        },
        {
          kind: 'exemple',
          badge: 'équation développée → S, F, p, directrice',
          formula: '$y^2-6y-4x+5=0$ (axe horizontal — c\'est y qui est au carré).',
          steps: [
            { tag: 'isoler le carré en y', text: '$y^2-6y = 4x-5$' },
            { tag: 'compléter le carré', text: '$(y-3)^2-9 = 4x-5 \\to (y-3)^2 = 4x+4 = 4(x+1)$' },
            { tag: 'identifier', text: 'sommet S(−1 ; 3), et $2p=4 \\to p=2$' },
          ],
          result: { tag: 'foyer et directrice', text: '$F(x_S+p/2 ; y_S) = F(0 ; 3)$, directrice $x = x_S-p/2 = -2$' },
        },
        {
          kind: 'exemple',
          badge: 'directrice verticale, points sur les axes',
          formula: R`Une parabole a pour foyer $F(3\,;-1)$ et pour directrice $d : x = -1$. Écris son équation. Où coupe-t-elle les axes ?`,
          steps: [
            { tag: 'axe et sommet', text: R`d est verticale, donc l'axe est horizontal : c'est la droite $y = -1$. Le sommet est à mi-chemin entre $x = -1$ et F : $S(1\,;-1)$` },
            { tag: 'paramètre p', text: R`$p = 2(x_F - x_S) = 2(3-1) = 4$ : positif, la parabole s'ouvre vers la droite` },
            { tag: 'équation', text: R`$(y+1)^2 = 2 \cdot 4 \cdot (x-1) = 8(x-1)$` },
            { tag: 'axe Ox : y = 0', text: R`$1 = 8(x-1)$, donc $x = \dfrac{9}{8}$ : le point $\left(\dfrac{9}{8}\,;0\right)$` },
            { tag: 'axe Oy : x = 0', text: R`$(y+1)^2 = -8$ : impossible, car un carré n'est jamais négatif. La parabole ne coupe pas Oy` },
          ],
          result: { tag: 'résultat', text: R`$(y+1)^2 = 8(x-1)$ ; un seul point sur les axes : $\left(\dfrac{9}{8}\,;0\right)$` },
        },
        {
          kind: 'entrainement',
          title: 'Équation depuis un graphe',
          generatorId: 'gen51',
          description: ['Lis le sommet et le foyer sur un graphe. Calcule p et écris l\'équation.'],
          chantier: '4e',
          whereLabel: "4e → « 51. Équation d'une parabole depuis un graphe »",
        },
        {
          kind: 'entrainement',
          title: 'Sommet, foyer, p, directrice',
          generatorId: 'gen52',
          description: ["Pars de l'équation développée. Retrouve tous les éléments caractéristiques de la parabole."],
          chantier: '4e',
          whereLabel: '4e → « 52. Sommet, foyer, p et directrice »',
        },
        { kind: 'video', title: 'L\'équation de la parabole', youtubeId: 'AVVBVFhW5pA' },
      ],
    },

    {
      id: 'lieux',
      number: 14,
      title: 'Lieux géométriques : intersection de deux courbes',
      kicker: 'traduire, écrire l\'équation, résoudre le système',
      titreCourt: 'Intersection de deux lieux',
      partie: 'Lieux géométriques : cercle et parabole',
      essentiel: [
        "Méthode : reconnaître chaque lieu, écrire son équation, résoudre le système par substitution, puis compter les solutions.",
        "Avec une droite et un cercle (ou une parabole), on obtient une équation du second degré au plus : 0, 1 ou 2 points communs. Une racine double veut dire que la droite est tangente.",
        'Une droite parallèle à l\'axe d\'une parabole donne une équation du **premier** degré : un seul point commun, sans être tangente.',
      ],
      enTroisPhrases: [
        'On cherche les points communs à deux courbes : droite, cercle ou parabole.',
        'On écrit l\'équation de chaque courbe, puis on résout le système par substitution.',
        'Une racine double veut dire que la droite est tangente.',
      ],
      cartes: [
        { question: '« Les points dont l\'ordonnée est le triple de l\'abscisse » : quel lieu ?', reponse: 'La droite $y = 3x$.' },
        { question: 'Points communs de $y = x$ et de $(x-1)^2+y^2=5$ ?', reponse: '$x^2 - x - 2 = 0$ : (2 ; 2) et (−1 ; −1).' },
        { question: 'Droite et parabole : la substitution donne $(x-2)^2 = 0$. Conclusion ?', reponse: 'Un seul point commun : la droite est tangente à la parabole.' },
        { question: 'Comment trouver les points communs de deux cercles ?', reponse: 'On soustrait leurs équations : les carrés disparaissent, il reste une droite ; puis on substitue.' },
      ],
      utilise: [
        { cible: '4e/equations-inequations-second-degre#formule-discriminant', poids: 'indispensable', rappel: 'Pour $ax^2+bx+c=0$ : $\\Delta = b^2-4ac$. Si $\\Delta>0$, deux solutions $\\dfrac{-b\\pm\\sqrt{\\Delta}}{2a}$ ; si $\\Delta=0$, une racine double ; si $\\Delta<0$, aucune solution réelle.' },
      ],
      blocks: [
        { kind: 'video', title: 'Lieux géométriques : intersection de deux courbes', youtubeId: 'eVs4FIHMO-4' },
        {
          kind: 'para',
          text:
            "Droite, cercle et parabole sont chacun des lieux géométriques particuliers. Tu as vu l'équation d'une droite plus tôt dans ce chapitre. Celles du cercle et de la parabole sont aux points [[#cercle,#equation-parabole]]. Reste à résoudre un problème où **deux** lieux, chacun décrit par une phrase, sont en jeu ensemble.",
        },
        {
          kind: 'featureTable',
          headers: ['Description verbale', 'Figure', 'Équation'],
          rows: [
            ['« les points dont l\'ordonnée est le triple de l\'abscisse »', 'droite', 'y = 3x'],
            ['« les points situés à 5 unités du point (2 ; −3) »', 'cercle', '(x−2)²+(y+3)²=25'],
            ['« les points équidistants de (−1 ; 0) et de la droite x=−3 »', 'parabole', 'y² = 4(x+2)'],
          ],
        },
        {
          kind: 'methode',
          label: 'Méthode',
          items: [
            "**Identifie** le type de chacun des deux lieux, puis trouve ses paramètres.",
            '**Écris** l\'équation de chaque lieu.',
            "**Résous** le système par substitution. Avec une droite et un cercle (ou une parabole), on arrive à une équation **du second degré au plus**, à une seule inconnue.",
            "**Compte** les solutions (0, 1 ou 2), puis calcule les coordonnées de chaque point d'intersection.",
          ],
        },
        {
          kind: 'attention',
          label: 'Pas toujours une équation du second degré',
          text:
            "La règle « au plus du second degré, donc 0, 1 ou 2 points » vaut quand l'un des deux lieux est une **droite**. Entre un cercle et une parabole, la substitution mène en général à une équation de degré 4. Elle peut avoir jusqu'à 4 solutions : ce cas sort du cadre de ce chapitre. Entre deux cercles, par contre, soustraire les deux équations fait disparaître les carrés. Il reste une droite (voir le dernier exemple).",
        },
        {
          kind: 'illustrationGroup',
          items: [
            {
              kind: 'vectorPlane',
              xMin: -2,
              xMax: 2,
              yMin: -2,
              yMax: 2,
              showAxes: false,
              circle: { cx: 0, cy: 0, r: 1.5, tone: 'accent' },
              vectors: [{ from: { x: -1.8, y: 1.8 }, to: { x: 1.8, y: 1.8 }, tone: 'bad', arrow: false }],
              caption: '0 point — équation sans solution',
            },
            {
              kind: 'vectorPlane',
              xMin: -2,
              xMax: 2,
              yMin: -2,
              yMax: 2,
              showAxes: false,
              circle: { cx: 0, cy: 0, r: 1.5, tone: 'accent' },
              vectors: [{ from: { x: -1.8, y: 1.5 }, to: { x: 1.8, y: 1.5 }, tone: 'attn', arrow: false }],
              points: [{ x: 0, y: 1.5, tone: 'ink', node: true }],
              caption: '1 point — tangence, solution double',
            },
            {
              kind: 'vectorPlane',
              xMin: -2,
              xMax: 2,
              yMin: -2,
              yMax: 2,
              showAxes: false,
              circle: { cx: 0, cy: 0, r: 1.5, tone: 'accent' },
              vectors: [{ from: { x: -1.8, y: -0.34 }, to: { x: 1.7, y: 0.71 }, tone: 'good', arrow: false }],
              points: [
                { x: 1.37, y: 0.611, tone: 'ink', node: true },
                { x: -1.48, y: -0.244, tone: 'ink', node: true },
              ],
              caption: '2 points — deux solutions distinctes',
            },
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'vectorPlane',
            xMin: -2.5,
            xMax: 3.5,
            yMin: -2.5,
            yMax: 3.5,
            grid: true,
            circle: { cx: 1, cy: 0, r: 2.236, tone: 'accent' },
            vectors: [{ from: { x: -2, y: -2 }, to: { x: 3, y: 3 }, tone: 'good', arrow: false }],
            points: [
              { x: 2, y: 2, label: '(2 ; 2)', tone: 'ink', labelPos: 'above' },
              { x: -1, y: -1, label: '(−1 ; −1)', tone: 'ink', labelPos: 'below' },
              { x: 2.6, y: -1.3, label: 'c', tone: 'accent', node: false },
              { x: -1.6, y: -1.9, label: 'd', tone: 'good', node: false },
            ],
            caption: 'd ∩ c — exactement les deux points trouvés par le calcul',
          },
        },
        {
          kind: 'exemple',
          badge: 'droite ∩ cercle',
          formula: 'droite d : y = x — cercle c : $(x-1)^2+y^2=5$',
          steps: [
            { tag: 'substituer y=x dans c', text: '$(x-1)^2+x^2=5 \\to x^2-2x+1+x^2=5$' },
            { tag: 'équation quadratique', text: '$2x^2-2x-4=0 \\to x^2-x-2=0 \\to (x-2)(x+1)=0$' },
            { tag: 'deux solutions', text: '$x=2$ ou $x=-1$, puis $y=x$ pour chacune' },
          ],
          result: { tag: "points d'intersection", text: '(2 ; 2) et (−1 ; −1)' },
        },
        {
          kind: 'atelier',
          tag: 'droite-cercle-widget',
          label: 'Manipule toi-même : droite et cercle',
          caption:
            "Règle le cercle et la droite. En remplaçant y par mx + p dans l'équation du cercle, on obtient une équation du second degré. Son discriminant Δ décide de tout : si Δ < 0, aucun point commun. Si Δ = 0, la droite est tangente. Si Δ > 0, deux points, dont on calcule les coordonnées. Le réglage de départ reproduit l'exemple ci-dessus.",
        },
        {
          kind: 'exemple',
          badge: 'droite et parabole tangentes',
          formula: 'Parabole $x^2 = 4y$ et droite $y = x - 1$.',
          steps: [
            { tag: 'remplacer y', text: '$x^2 = 4(x-1) \\to x^2 - 4x + 4 = 0 \\to (x-2)^2 = 0$' },
            { tag: 'une solution double', text: '$x = 2$, puis $y = 2 - 1 = 1$' },
          ],
          result: { tag: 'résultat', text: 'un seul point, (2 ; 1) : la droite est tangente à la parabole' },
        },
        {
          kind: 'exemple',
          badge: 'droite parallèle à l\'axe d\'une parabole',
          formula: 'Parabole $x^2 = 4y$ et droite $x = 2$.',
          steps: [
            { tag: 'remplacer x', text: '$2^2 = 4y \\to 4 = 4y$ : une équation du **premier** degré en y' },
            { tag: 'une seule solution', text: '$y = 1$ : un seul point commun, (2 ; 1)' },
          ],
          result: {
            tag: 'résultat',
            text: "un seul point, mais la droite $x = 2$, parallèle à l'axe de la parabole, la traverse : ce n'est pas une tangente. La tangente en (2 ; 1) est $y = x - 1$, l'exemple précédent",
          },
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'vectorPlane',
            xMin: -3,
            xMax: 5,
            yMin: -1.5,
            yMax: 6,
            curves: [{ fn: (x: number) => (x * x) / 4, tone: 'accent', xMin: -3, xMax: 4.8 }],
            vectors: [
              { from: { x: 2, y: -1.5 }, to: { x: 2, y: 6 }, tone: 'good', arrow: false },
              { from: { x: -0.5, y: -1.5 }, to: { x: 5, y: 4 }, tone: 'faint', dashed: true, arrow: false },
            ],
            points: [
              { x: 2, y: 1, label: '(2 ; 1)', tone: 'ink', labelPos: 'left' },
              { x: 2.15, y: 5.5, label: 'x = 2', tone: 'good', node: false, labelPos: 'right' },
              { x: 3.2, y: 1.1, label: 'y = x − 1', tone: 'ink', node: false, labelPos: 'right' },
            ],
            caption:
              "parabole $x^2 = 4y$ : la droite $x = 2$ (verte) la coupe en un seul point, en la traversant. La tangente $y = x - 1$ (pointillés) la touche au même point sans la traverser",
          },
        },
        {
          kind: 'piege',
          label: 'Piège — un seul point ne veut pas toujours dire « tangente »',
          text:
            "Une droite **parallèle à l'axe** d'une parabole la coupe en un seul point. Pour une parabole d'axe vertical, c'est une verticale $x = k$. Mais elle la **traverse** : ce n'est pas une tangente. La substitution donne alors une équation du **premier** degré, pas une racine double. Une racine double, c'est une seule solution, qui compte deux fois. La règle reste vraie : c'est la racine **double** d'une équation du second degré qui signale une tangente. Avoir un seul point ne suffit pas.",
        },
        {
          kind: 'exemple',
          badge: 'à partir de deux phrases',
          formula:
            '« Les points équidistants de A(0 ; 0) et B(4 ; 0) » et « les points situés à √13 de ' +
            'l\'origine ». Trouve leurs points communs.',
          steps: [
            { tag: '1er lieu : une médiatrice', text: 'la médiatrice de [AB] : la droite $x = 2$' },
            { tag: '2e lieu : un cercle', text: 'centre (0 ; 0), rayon √13 : $x^2 + y^2 = 13$' },
            { tag: 'résoudre', text: '$4 + y^2 = 13 \\to y^2 = 9 \\to y = 3$ ou $y = -3$' },
          ],
          result: { tag: 'points communs', text: '(2 ; 3) et (2 ; −3)' },
        },
        {
          kind: 'exemple',
          badge: 'pour aller plus loin — deux cercles (le GPS)',
          formula: "$x^2+y^2=25$ et $(x-8)^2+y^2=25$ : les satellites 1 et 2 de l'application GPS (point [[#cercle]]).",
          steps: [
            { tag: 'soustraire les équations', text: '$x^2 - (x-8)^2 = 0 \\to 16x - 64 = 0 \\to x = 4$ (les carrés disparaissent : une droite)' },
            { tag: 'revenir à un cercle', text: '$16 + y^2 = 25 \\to y = 3$ ou $y = -3$' },
          ],
          result: { tag: 'résultat', text: '(4 ; 3) et (4 ; −3). Le 3e satellite tranche : seul (4 ; 3) est à √26 ≈ 5,1 de (3 ; 8)' },
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'vectorPlane',
            xMin: -6,
            xMax: 14,
            yMin: -9.4,
            yMax: 9.35,
            circles: [
              { cx: 0, cy: 0, r: 5, tone: 'accent' },
              { cx: 8, cy: 0, r: 5, tone: 'good' },
            ],
            vectors: [{ from: { x: 4, y: -9.4 }, to: { x: 4, y: 9.35 }, tone: 'ink', dashed: true, arrow: false }],
            points: [
              { x: 0, y: 0, label: 'C₁', tone: 'accent', labelPos: 'below' },
              { x: 8, y: 0, label: 'C₂', tone: 'good', labelPos: 'below' },
              { x: 4, y: 3, label: '(4 ; 3)', tone: 'ink', labelPos: 'right' },
              { x: 4, y: -3, label: '(4 ; −3)', tone: 'ink', labelPos: 'right' },
              { x: 4.3, y: 8.3, label: 'x = 4', tone: 'ink', node: false, labelPos: 'right' },
            ],
            caption:
              "soustraire $x^2+y^2=25$ et $(x-8)^2+y^2=25$ donne la droite $x = 4$ (pointillés). Elle est perpendiculaire à la droite des centres et passe par les deux points communs",
          },
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — la soustraction de deux équations de cercles donne une droite',
          blocks: [
            {
              kind: 'para',
              text:
                "Prends deux cercles de centres différents $C_1(a_1\\,;\\,b_1)$ et $C_2(a_2\\,;\\,b_2)$, de rayons $r_1$ et $r_2$. Développées, leurs équations s'écrivent $x^2 + y^2 - 2a_1x - 2b_1y + a_1^2 + b_1^2 - r_1^2 = 0$ et $x^2 + y^2 - 2a_2x - 2b_2y + a_2^2 + b_2^2 - r_2^2 = 0$.",
            },
            {
              kind: 'para',
              text:
                "On soustrait la seconde de la première : $x^2$ et $y^2$ disparaissent. Il reste $2(a_2 - a_1)\\,x + 2(b_2 - b_1)\\,y + k = 0$, où $k = a_1^2 + b_1^2 - r_1^2 - a_2^2 - b_2^2 + r_2^2$ est un nombre.",
            },
            {
              kind: 'para',
              text:
                "Les centres sont différents, donc $a_2 - a_1$ et $b_2 - b_1$ ne sont pas tous deux nuls : c'est l'équation d'une droite. Son vecteur normal $\\begin{pmatrix} 2(a_2-a_1) \\\\ 2(b_2-b_1) \\end{pmatrix} = 2\\vec{C_1C_2}$ montre qu'elle est perpendiculaire à la droite des centres $(C_1C_2)$.",
            },
            {
              kind: 'para',
              text:
                "Un point vérifie les deux équations exactement quand il vérifie la première et leur différence. Les points communs aux deux cercles sont donc les points de cette droite qui sont sur le premier cercle. Si les centres étaient confondus, la soustraction ne laisserait que $r_2^2 - r_1^2 = 0$ : aucune droite.",
            },
          ],
        },
        {
          kind: 'atelier',
          tag: 'deux-cercles-widget',
          label: 'Manipule toi-même : deux cercles',
          caption:
            "Déplace les centres et règle les rayons. L'atelier écrit les deux équations développées et les soustrait. Les carrés disparaissent : il reste une droite, perpendiculaire à la droite des centres. Les points communs, 0, 1 ou 2, sont ceux de cette droite et du premier cercle. Place les deux centres au même endroit : plus de droite. Le réglage de départ reproduit l'exemple du GPS.",
        },
        {
          kind: 'entrainement',
          title: 'Lieux géométriques',
          generatorId: 'gen54',
          description: ['Reconnais deux lieux décrits par une phrase. Écris leurs équations. Puis trouve leur(s) point(s) commun(s).'],
          chantier: '4e',
          whereLabel: '4e → « 54. Lieux géométriques »',
        },
        {
          kind: 'astuce',
          label: 'Cercle et parabole : le cas du carré commun',
          text:
            "Parfois, le cercle est centré sur l'axe de la parabole, par exemple $(x-1)^2+(y-3)^2=10$ et $(x-1)^2=2(y+1)$. Le carré $(x-1)^2$ apparaît alors dans les deux équations. On le remplace par $2(y+1)$ dans celle du cercle : il reste une équation du **second degré** en y. Attention : une solution en y qui rend $(x-1)^2$ négatif ne donne aucun point. On la rejette.",
        },
        {
          kind: 'entrainement',
          title: 'Intersection de deux cercles',
          generatorId: 'gen98',
          description: ['Deux cercles : soustrais leurs équations pour obtenir une droite, puis substitue. Un cercle et une parabole : remplace le carré commun, et rejette les solutions qui ne donnent aucun point. 0, 1 ou 2 points communs.'],
          chantier: '4e',
          whereLabel: '4e → « 98. Intersection de deux cercles »',
        },
      ],
    },

    {
      id: 'revision',
      number: 15,
      title: 'Révision — quiz vrai/faux',
      kicker: '595 affirmations en 17 thèmes',
      titreCourt: 'Révision : vrai ou faux',
      partie: 'Lieux géométriques : cercle et parabole',
      essentiel: [
        "Le quiz vrai/faux reprend tout le chapitre en 17 thèmes, un par grande notion, dans l'ordre des points. Le détective d'erreurs cherche la ligne fausse d'une copie.",
      ],
      enTroisPhrases: [
        'Ce point reprend tout le chapitre de géométrie analytique.',
        'Tu révises les équations de droites, leurs positions, les distances, le cercle et la parabole.',
        'Le détective d\'erreurs t\'apprend à trouver la ligne fausse dans une copie.',
      ],
      cartes: [
        { question: 'Une copie lit un rayon de 25 dans $(x-1)^2+(y-1)^2=25$. Quelle est l\'erreur ?', reponse: '25 est r² : le rayon vaut 5.' },
        { question: 'Une copie lit le centre (−2 ; 3) dans $(x-2)^2+(y+3)^2=25$. Quelle est l\'erreur ?', reponse: 'Le signe : le centre est (2 ; −3).' },
      ],
      blocks: [
        {
          kind: 'para',
          text:
            "Un quiz vrai/faux couvre tout le chapitre : 17 thèmes de 35 affirmations, un par grande notion, dans l'ordre des points. Il va de l'équation d'une droite aux lieux et aux deux cercles. Il passe par les droites à paramètre, les mobiles, les droites remarquables, le projeté et la tangente. Le quiz se fait en ligne : sur la page du chapitre, onglet **Réviser**.",
        },
        {
          kind: 'entrainement',
          title: "Détective d'erreurs : géométrie analytique",
          generatorId: 'gen99',
          description: ["La copie d'un élève contient une ligne fausse. Par exemple : vecteur normal et directeur confondus, pente inversée, signe du centre, r² pris pour r, foyer deux fois trop loin du sommet… Trouve-la, explique l'erreur et corrige le résultat."],
          chantier: '4e',
          whereLabel: "4e → « 99. Détective d'erreurs : géométrie analytique »",
        },
      ],
    },
  ],

  formulaire: {
    groups: [
      {
        title: 'Droite : les 4 formes',
        formulas: [
          { text: '$\\vec{AM} = t \\cdot \\vec{u}$', condition: 'équation vectorielle : $M$ est sur la droite qui passe par $A$, de vecteur directeur $\\vec{u}$' },
          { text: '$a \\cdot x + b \\cdot y + c = 0$', condition: 'implicite — toujours possible ; vecteur directeur $\\begin{pmatrix} -b \\\\ a \\end{pmatrix}$' },
          { text: '$y = m \\cdot x + p$', condition: 'explicite en y — impossible si verticale' },
          { text: '$x = n \\cdot y + q$', condition: 'explicite en x — impossible si horizontale' },
          {
            text: '$\\begin{cases} x = x_0+t \\cdot \\alpha \\\\ y = y_0+t \\cdot \\beta \\end{cases}$',
            condition: 'paramétrique — toujours possible',
          },
        ],
      },
      {
        title: "Écrire l'équation directement",
        formulas: [
          { text: '$y - y_A = m\\,(x - x_A)$', condition: 'droite qui passe par $A$, de pente $m$' },
          { text: '$m = \\dfrac{y_B - y_A}{x_B - x_A}$', condition: 'pente de la droite $AB$ si $x_A \\neq x_B$ ; si $x_A = x_B$, verticale $x = x_A$' },
        ],
      },
      {
        title: 'Pente et angles',
        formulas: [
          { text: '$m = \\tan\\theta$', condition: '$\\theta \\in [0^\\circ;180^\\circ[$, angle avec $Ox$' },
          { text: '$m = -\\dfrac{a}{b}$, $p = -\\dfrac{c}{b}$', condition: 'depuis $ax+by+c=0$, $b \\neq 0$' },
          { text: '$\\theta_{Oy} = 90^\\circ - \\theta_{Ox}$', condition: 'ramené dans $[0^\\circ;180^\\circ[$ : $+180^\\circ$ si négatif ; mesuré depuis le demi-axe positif de $Oy$, dans le sens des aiguilles d\'une montre' },
          { text: '$\\begin{pmatrix} \\cos\\theta \\\\ \\sin\\theta \\end{pmatrix}$, $\\begin{pmatrix} \\sin\\alpha \\\\ \\cos\\alpha \\end{pmatrix}$', condition: 'vecteur directeur : angle $\\theta$ avec $Ox$, angle $\\alpha$ avec $Oy$' },
        ],
      },
      {
        title: 'Parallèles et perpendiculaires',
        formulas: [
          {
            text: '$\\alpha \\cdot \\beta\' - \\beta \\cdot \\alpha\' = 0$',
            condition: 'parallèles, critère de colinéarité nul — ou $m=m\'$',
          },
          {
            text: '$\\alpha \\cdot \\alpha\' + \\beta \\cdot \\beta\' = 0$',
            condition: 'perpendiculaires, produit scalaire nul — ou $m \\cdot m\' = -1$ si aucune droite n\'est verticale ni horizontale',
          },
          { text: '$ax + by + c\' = 0$', condition: 'parallèle à $ax + by + c = 0$ : seul $c$ change' },
          { text: '$a(m) = b(m) = 0$', condition: 'droite à paramètre : cette valeur de $m$ est rejetée, ce n\'est plus une droite' },
        ],
      },
      {
        title: 'Intersection, mobiles',
        formulas: [
          { text: '$t_1 = t_2$', condition: 'deux mobiles se rencontrent : même point des trajectoires au même instant' },
        ],
      },
      {
        title: 'Milieu, centre de gravité, aire',
        formulas: [
          { text: '$x_M=\\dfrac{x_A+x_B}{2}$, $y_M=\\dfrac{y_A+y_B}{2}$', condition: 'milieu $M$ de $[AB]$' },
          { text: '$x_G=\\dfrac{x_A+x_B+x_C}{3}$, $y_G=\\dfrac{y_A+y_B+y_C}{3}$', condition: 'centre de gravité $G$ du triangle $ABC$' },
          { text: '$\\mathcal{A}=\\dfrac{BC \\cdot AH}{2}$', condition: '$H$ pied de la perpendiculaire à $(BC)$ issue de $A$' },
        ],
      },
      {
        title: 'Droites remarquables',
        formulas: [
          { text: '$a(x-x_M)+b(y-y_M)=0$', condition: 'médiatrice de $[AB]$ : vecteur normal $\\vec{AB}\\begin{pmatrix} a \\\\ b \\end{pmatrix}$, passe par le milieu $M$' },
          { text: '$a(x-x_A)+b(y-y_A)=0$', condition: 'hauteur issue de $A$ : vecteur normal $\\vec{BC}\\begin{pmatrix} a \\\\ b \\end{pmatrix}$' },
          { text: '$\\vec{AM}$', condition: 'vecteur directeur de la médiane issue de $A$, $M$ milieu de $[BC]$' },
        ],
      },
      {
        title: 'Distance, projeté, symétrique',
        formulas: [
          { text: '$|x_P - k|$', condition: 'distance de $P$ à la verticale $x = k$' },
          { text: '$|y_P - k|$', condition: 'distance de $P$ à l\'horizontale $y = k$' },
          { text: '$x_{A\'}=2x_H-x_A$, $y_{A\'}=2y_H-y_A$', condition: 'symétrique $A\'$ de $A$ par rapport à $d$ ; $H$ projeté orthogonal de $A$ sur $d$' },
        ],
      },
      {
        title: 'Cercle',
        formulas: [
          { text: '$(x-x_0)^2+(y-y_0)^2=r^2$', condition: "centre $(x_0;y_0)$, rayon $r$ — côté droit nul ou négatif : pas de cercle" },
          { text: '$\\vec{CP} \\cdot \\vec{PM} = 0$', condition: 'tangente en $P$ : perpendiculaire au rayon $[CP]$' },
          { text: '$CH > r$, $CH = r$, $CH < r$', condition: 'droite extérieure, tangente, sécante — $CH$ : distance du centre à la droite' },
          { text: '$r = CH$', condition: 'cercle de centre $C$ tangent à la droite $d$' },
        ],
      },
      {
        title: 'Parabole',
        formulas: [
          { text: '$PF = \\text{dist}(P, d)$', condition: 'définition : $F$ foyer, $d$ directrice ; le sommet est à mi-chemin' },
          { text: '$(x-x_S)^2=2p(y-y_S)$', condition: 'axe vertical — $p=2(y_F-y_S)$' },
          { text: '$F\\left(x_S\\,;\\,y_S+\\dfrac{p}{2}\\right)$, $y=y_S-\\dfrac{p}{2}$', condition: 'axe vertical : foyer et directrice' },
          { text: '$(y-y_S)^2=2p(x-x_S)$', condition: 'axe horizontal — $p=2(x_F-x_S)$' },
          { text: '$F\\left(x_S+\\dfrac{p}{2}\\,;\\,y_S\\right)$, $x=x_S-\\dfrac{p}{2}$', condition: 'axe horizontal : foyer et directrice' },
          { text: '$p = \\dfrac{1}{2a}$', condition: 'pour la parabole $y = ax^2$' },
        ],
      },
      {
        title: 'Lieux géométriques',
        formulas: [
          { text: '$MA^2 = MB^2$', condition: 'médiatrice de [AB] — les carrés s\'éliminent, il reste une droite' },
          { text: 'Soustraire les deux équations', condition: 'deux cercles : les carrés disparaissent, il reste une droite' },
          { text: 'Racine double', condition: 'droite tangente au cercle ou à la parabole ; une droite parallèle à l\'axe d\'une parabole la coupe en un seul point sans être tangente' },
        ],
      },
    ],
  },

  recap: {
    items: [
      "Droite — un point + un vecteur directeur : c'est ce qui décrit vraiment la droite. 4 formes équivalentes (implicite, explicite en $y$, explicite en $x$, paramétrique). Les deux formes explicites sont parfois impossibles (verticale / horizontale).",
      "Pente et angle — $m=\\tan\\theta$, $\\theta \\in [0^\\circ\\,;180^\\circ[$. $\\text{Angle avec } Oy = 90^\\circ - \\text{angle avec } Ox$, ramené dans $[0^\\circ\\,;180^\\circ[$. La pente peut être négative (droite qui descend). Mais un angle ne l'est jamais : une pente négative donne un angle avec $Ox$ obtus.",
      "Écrire directement — par un point $A$ et une pente $m$ : $y - y_A = m\\,(x - x_A)$, avec $m = \\dfrac{y_B - y_A}{x_B - x_A}$ si l'on connaît deux points. Deux points de même abscisse donnent une verticale $x = x_A$.",
      'Parallèles / perpendiculaires — critère de colinéarité nul ↔ colinéaires ; produit scalaire nul ↔ ' +
        'orthogonaux. En pentes : $m=m\'$ ou $m \\cdot m\'=-1$.',
      "Intersection — compare d'abord les vecteurs directeurs (sécantes ou colinéaires), avant tout calcul de système.",
      "Paramètres et mobiles — une condition (parallèle, perpendiculaire, passe par un point…) donne une équation en $m$. On rejette toute valeur qui annule à la fois $a(m)$ et $b(m)$. Deux mobiles ne se rencontrent que si, en plus d'un point commun des trajectoires, $t_1 = t_2$.",
      'Distance — jamais de formule directe : perpendiculaire, intersection, puis norme du vecteur obtenu.',
      "Triangle, projeté, symétrique — médiatrice et hauteur ont pour vecteur normal un côté du triangle. Les coordonnées du centre de gravité $G$ sont les moyennes de celles des sommets. Le projeté $H$ est le pied de la perpendiculaire, et le symétrique vérifie $x_{A'} = 2x_H - x_A$.",
      "Cercle — $(x-x_0)^2+(y-y_0)^2=r^2$. Dans la forme développée, le coefficient de $x^2$ et celui de $y^2$ doivent être **identiques**. Puis tu complètes le carré pour retrouver centre et rayon.",
      "Cercle et droite — la tangente en $P$ est perpendiculaire au rayon $[CP]$. Une droite est extérieure, tangente ou sécante selon que $CH > r$, $CH = r$ ou $CH < r$. Pour trouver un cercle, on cherche d'abord son centre : milieu d'un diamètre, intersection de deux médiatrices.",
      'Parabole — $PF = \\text{distance}(P, \\text{directrice})$. $p$ est **signé**, le sommet est à ' +
        'mi-chemin entre foyer et directrice, et il y a 2 orientations symétriques.',
      "Lieux géométriques — traduis la phrase en équation. Résous le système par substitution (au plus du second degré quand l'un des deux lieux est une droite). Compte les solutions : 0, 1 ou 2. Une droite parallèle à l'axe d'une parabole la coupe en un seul point sans être tangente.",
      "Deux cercles — soustraire leurs équations fait disparaître les carrés. Il reste une droite, que l'on substitue dans l'une des deux équations.",
    ],
    checklist: {
      label: 'Avant de rendre ta copie',
      items: [
        "Ai-je bien vérifié qu'une droite verticale ou horizontale n'a pas les deux formes explicites ?",
        'Le $p$ de ma parabole est-il bien signé — jamais une distance donnée en positif par défaut ?',
        'Le coefficient de $x^2$ et de $y^2$ de mon cercle sont-ils bien identiques avant que je ' +
          'complète le carré ?',
        'Ai-je diagnostiqué le cas (sécantes / parallèles / confondues, 0, 1 ou 2 points) avant de ' +
          'me lancer dans un calcul ?',
        "Après avoir complété le carré, le côté droit de mon égalité est-il bien positif (sinon, ce n'est pas un cercle) ?",
        'Ai-je évité « $m \\cdot m\' = -1$ » quand l\'une des deux droites est verticale ou horizontale ?',
      ],
    },
    forward:
      "La parabole de ce chapitre est aussi celle de la fonction du second degré ([[4e/fonction-second-degre]]). En 6e, les lieux géométriques reviennent avec des paramètres. La parabole y retrouve deux cousines, définies elles aussi par des distances : l'ellipse et l'hyperbole (chapitre sur les coniques).",
    entrainement: {
      kind: 'entrainement',
      title: 'Géométrie analytique plane — quiz vrai/faux',
      generatorId: 'gen65',
      description: ['Choisis un thème et teste-toi : 595 affirmations pré-écrites réparties en 17 thèmes (35 par thème), qui reprennent tout le chapitre. Une seule tentative par question, justification toujours révélée.'],
      chantier: '4e',
      whereLabel: '4e → « 65. Géométrie analytique plane — quiz vrai/faux »',
    },
  },
  lexique: lexiqueGeometrieAnalytiquePlane,
}
