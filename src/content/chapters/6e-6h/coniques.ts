import type { ChapterContent } from '../../types'
import { lexiqueConiques } from '../../lexiques/6e-6h/coniques'

// Excès de sécurité systématique pour toute expression sous une racine construite à partir d'une
// relation foyer-directrice ou d'une équation implicite (ellipse/hyperbole/parabole) : le
// sur-échantillonnage de VectorPlane (60 points par courbe) peut tomber tout près d'une borne de
// domaine où l'expression vaut 0 à l'erreur d'arrondi flottant près — sans ce garde-fou, un sqrt
// d'un nombre infinitésimalement négatif produit NaN et casse le tracé du path SVG.
const r = (x: number) => Math.sqrt(Math.max(0, x))

// Texte brut (sans échappement des barres obliques inverses) pour les champs RichText chargés de
// LaTeX : `R\`$\dfrac{x^2}{a^2}$\`` au lieu de `'$\\dfrac{x^2}{a^2}$'`.
const R = String.raw

// Figures : TOUTES isotropes (viewBox 320 × 300 → domaine au rapport 16/15 : un cercle reste rond,
// une asymptote garde sa pente), aucune courbe hors du cadre (les branches d'hyperbole sont tracées
// en x = f(y) sur la hauteur du cadre, `curvesOfY`), étiquettes jamais posées sur une courbe.
// Contrôle : `check.mjs` du dossier de travail `afd-6e10`.

export const coniques: ChapterContent = {
  level: '6e (6h)',
  levelSlug: '6e-6h',
  chapterNumber: 10,
  title: 'Les coniques',
  slug: 'coniques',
  lede:
    "Parabole, ellipse, hyperbole : trois courbes, mais un seul cône ! Coupe-le sous des angles différents, et tu obtiens l'une ou l'autre. Les trois ont aussi la même définition. On compare la distance à un point (le **foyer**) et la distance à une droite (la **directrice**). Leur rapport (la première divisée par la seconde) reste constant. Cette constante $e$, c'est l'**excentricité**. Dans ce chapitre, tu vas construire leurs équations. Tu vas apprendre à les reconnaître derrière une équation générale $mx^2+ny^2+qxy+rx+sy+t=0$. Tu vas les couper par une droite et leur mener une tangente. Et tu vas comprendre pourquoi un miroir parabolique concentre toute la lumière en un seul point.",
  sections: [
    {
      id: 'caracteriser-parabole',
      number: 1,
      title: 'La parabole : foyer, directrice et équation',
      kicker: 'Un foyer, une directrice : |PF| = dist(P ; d), puis y² = 2px.',
      titreCourt: 'La parabole',
      partie: 'Trois courbes, trois définitions',
      // Redécoupage du 16/12/2026 (synthèses du manuel) : héritier principal de l'ancien point « identifier ».
      anciensIds: ['identifier'],
      essentiel: [
        R`Parabole : $|PF|=\text{dist}(P\,;d)$, $p=\text{dist}(F\,;d)$, équation $y^2=2px$ avec $F\left(\frac{p}{2}\,;0\right)$ et $d\equiv x=-\frac{p}{2}$.`,
        R`Quatre positions simples : $y^2=\pm2px$ (axe focal horizontal) et $x^2=\pm2py$ (axe focal vertical). Le foyer est à $\frac{p}{2}$ du sommet, du côté de l'ouverture.`,
      ],
      enTroisPhrases: [
        R`Une **parabole** est faite des points à égale distance d'un foyer et d'une directrice.`,
        R`Dans un repère bien choisi, son équation est $y^2=2px$, avec $p=\text{dist}(F\,;d)$.`,
        R`Le foyer est à $\frac{p}{2}$ du sommet : le coefficient de $x$ vaut $2p$, pas $p$.`,
      ],
      cartes: [
        { question: R`Où sont le foyer et la directrice de la parabole $y^2=2px$ ?`, reponse: R`$F\left(\dfrac{p}{2}\,;0\right)$ et $d\equiv x=-\dfrac{p}{2}$ : le sommet est à mi-chemin, à la distance $\dfrac{p}{2}$ des deux.` },
        { question: R`Parabole $x^2=-6y$ : foyer et directrice ?`, reponse: R`$2p=6$, donc $p=3$. Elle s'ouvre vers les $y$ négatifs : $F\left(0\,;-\frac{3}{2}\right)$ et $d\equiv y=\frac{3}{2}$.` },
      ],
      origineCartes: ['identifier:0', null],
      utilise: [
        { cible: '6e-6h/lieux-geometriques#lieux-elimination', poids: 'utile', rappel: 'Démontrer un lieu, c\'est prouver les deux inclusions (réciproque comprise) et exclure les points où la condition n\'a pas de sens.' },
        { cible: '6e-6h/lieux-geometriques#points-droites-remarquables', poids: 'utile', rappel: 'Dans un repère dont les axes n\'ont pas la même unité, $x^2+y^2 = 4$ ne décrit plus un cercle : la formule de distance $\\sqrt{x^2+y^2}$ suppose un repère orthonormé.' },
      ],
      origineBlocs: ['identifier:0', 'identifier:5', 'identifier:6', 'identifier:7', 'identifier:8', 'identifier:9', 'identifier:10', 'identifier:11', 'identifier:12', 'identifier:13', 'identifier:14', 'identifier:15', 'identifier:16', 'identifier:17', 'identifier:18', 'identifier:19', 'identifier:20', 'identifier:21', 'identifier:22', 'identifier:23', 'identifier:24', 'identifier:25', 'identifier:26', 'identifier:27', 'identifier:28', 'identifier:29', 'identifier:30', 'identifier:31', null, null],
      blocks: [
        { kind: 'video', title: 'Identifier une conique (1/5) : la parabole — lampe de poche, foyer-directrice, construction', youtubeId: 'rvNL1CDMuNE' },
        {
          kind: 'para',
          text:
            "Chacune des trois coniques se définit par une condition de distance. Elle se construit point par point, à la règle et au compas. Et elle a une équation **simple**, à condition de bien choisir le repère ! Les points [[#caracteriser-parabole..#caracteriser-hyperbole]] les parcourent toutes les trois, toujours dans le même ordre : définition → construction → équation → caractéristiques → importance du repère.",
        },
        {
          kind: 'intuition',
          label: 'Pourquoi « coniques » ? La lampe de poche',
          text:
            "Pointe une lampe de poche bien droit vers un mur : tu obtiens un **cercle** de lumière. Incline-la un peu : le cercle s'étire en **ellipse**. Incline-la encore, jusqu'à ce que le bord du faisceau devienne parallèle au mur : tu obtiens une **parabole**. Incline-la plus loin : c'est une **hyperbole**. Le faisceau de la lampe, c'est un cône de lumière. Chaque forme est juste une **coupe** de ce cône, selon l'angle du mur. D'où le nom : sections **coniques**.",
        },
        {
          kind: 'historique',
          titre: 'Le mathématicien qui a nommé ces trois courbes il y a 2200 ans',
          text:
            'Le savant grec **Apollonius de Perga** (IIIᵉ–IIᵉ siècle av. J.-C.) écrit un traité ' +
            'en huit livres, intitulé **Coniques**. Pendant près de 2000 ans, ce traité reste la ' +
            "référence sur ces courbes. C'est lui qui invente les noms « ellipse », " +
            '« parabole » et « hyperbole » que tu utilises aujourd\'hui. Il les choisit d\'après des ' +
            'mots grecs : « ellipse » veut dire « défaut », « parabole » veut dire « égalité », « hyperbole » veut dire « excès ». ' +
            "Apollonius n'a aucun des outils modernes que tu connais (repère, équation, fonction). " +
            'Il obtient tous ses résultats par des raisonnements de géométrie pure. Il coupe un ' +
            "seul cône sous des angles différents : exactement l'idée de la lampe de poche ! " +
            'Sur les huit livres de son traité, quatre seulement nous sont parvenus en grec. ' +
            "Les trois suivants n'existent plus que grâce à une traduction arabe du IXᵉ siècle. " +
            'Le dernier est perdu pour toujours.',
          image: {
            src: '/images/historique/apollonius.jpg',
            alt: "Gravure imaginaire représentant Apollonius de Perga, édition de 1537",
            caption:
              "Apollonius de Perga, représentation imaginaire tirée d'une édition de 1537 de " +
              "son œuvre — aucun portrait contemporain d'Apollonius n'existe.",
          },
        },
        {
          kind: 'atelier',
          tag: 'trace-lieu-widget',
          label: 'Manipule toi-même : trace un lieu (rappel)',
          caption:
            'Rappel de [[6e-6h/lieux-geometriques#lieux-elimination]]. Choisis une condition et promène M. Il devient vert quand il la vérifie, et le lieu se dessine point par point. Les coniques de ce chapitre sont, elles aussi, des lieux définis par des distances. La parabole : distances à un point et à une droite. L’ellipse et l’hyperbole : distances à deux points (l’atelier « Le jardinier » les trace plus bas).',
        },
        { kind: 'subheading', text: 'A. La parabole' },
        {
          kind: 'intuition',
          label: 'Ce que tu sais déjà (4e)',
          text:
            R`En 4e ([[4e/geometrie-analytique-plane#parabole]]), tu as déjà rencontré la parabole. C'était le lieu des points situés à la même distance d'un foyer $F$ et d'une directrice $d$. Tu l'as construite au compas. Son équation était $x^2=2py$ quand le sommet est l'origine et l'axe vertical. Après translation, elle devenait $(x-x_S)^2=2p(y-y_S)$. Ici, on garde la même lettre et le même sens : $p=\text{dist}(F\,;d)$. Il y a une seule différence d'écriture : $p$ est toujours **positif**. C'est un signe dans l'équation ($y^2=-2px$, $x^2=-2py$) qui dit de quel côté la parabole s'ouvre. Cette partie va donc vite. La nouveauté du chapitre, ce sont l'ellipse, l'hyperbole et ce qui réunit les trois.`,
        },
        {
          kind: 'definition',
          label: 'Définition — la parabole',
          items: [
            "On appelle **parabole** le lieu des points situés à égale distance d'une droite et d'un point hors de cette droite. La droite est la **directrice** de la parabole. Le point est le **foyer** de la parabole.",
            R`On note $F$ le foyer, $d$ la directrice, et $p = \text{dist}(F\,;d) > 0$ — ce nombre $p$ est le **paramètre** de la parabole.`,
          ],
        },
        {
          kind: 'intuition',
          label: 'Tu connais déjà ce genre de définition',
          text:
            "« Le lieu des points qui vérifient telle condition de distance » : c'est la démarche du chapitre sur les lieux géométriques ! Un **lieu géométrique**, c'est l'ensemble de tous les points qui vérifient une condition. Une conique n'est rien d'autre qu'un lieu géométrique particulier, défini par une condition sur des distances. Pour la parabole, ce sont les distances à un point et à une droite. Pour l'ellipse et l'hyperbole (plus loin), ce sont les distances à deux points.",
        },
        {
          kind: 'methode',
          label: 'Méthode — construire la parabole point par point',
          items: [
            R`Tu cherches les points $A$ et $B$ de la parabole à distance $r$ de $F$ **et** de $d$ ? Ils se trouvent forcément sur le cercle de centre $F$ et de rayon $r$. Ils sont **aussi** sur la parallèle à $d$ située à distance $r$ de $d$, du même côté que $F$.`,
            R`(1) Choisis un réel $r \geq \frac{p}{2}$. (2) Trace le cercle de centre $F$ et de rayon $r$. Trace aussi la parallèle à $d$ à distance $r$. (3) Marque le ou les points d'intersection. (4) Recommence (2) et (3) avec d'autres valeurs de $r \geq \frac{p}{2}$.`,
          ],
        },
        {
          kind: 'piege',
          label: "La borne r ≥ p⁄2 n'est pas décorative",
          text:
            R`Pour $r < \frac{p}{2}$, le cercle et la parallèle ne se coupent **pas du tout** ! Aucun point de la parabole n'est jamais plus proche de $F$ que $\frac{p}{2}$. Pour $r = \frac{p}{2}$ pile, il n'y a qu'**un seul** point (le sommet). Pour $r > \frac{p}{2}$, il y en a exactement **deux**, symétriques par rapport à l'axe focal.`,
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'vectorPlane',
            xMin: -2, xMax: 6, yMin: -3.75, yMax: 3.75,
            showAxes: true,
            curvesOfY: [{ fn: (y) => (y * y) / 4, tone: 'accent' }],
            vectors: [
              { from: { x: -1, y: -3.75 }, to: { x: -1, y: 3.75 }, tone: 'ink', dashed: true },
              { from: { x: 2.25, y: 3 }, to: { x: 1, y: 0 }, tone: 'accent', dashed: true },
              { from: { x: 2.25, y: 3 }, to: { x: -1, y: 3 }, tone: 'accent', dashed: true },
            ],
            points: [
              { x: 1, y: 0, label: 'F', tone: 'good', labelPos: 'below' },
              { x: 2.25, y: 3, label: 'P', tone: 'ink', labelPos: 'above' },
              { x: -1, y: -3.1, label: 'd', tone: 'ink', node: false, labelPos: 'left' },
            ],
            caption:
              R`Parabole de foyer $F(1\,;0)$ et de directrice $d \equiv x=-1$ : $p=2$, équation $y^2=4x$. Pour tout point $P$ de la courbe, $|PF| = \text{dist}(P\,;d)$ — ici $3{,}25$ dans les deux cas.`,
          },
        },
        {
          kind: 'atelier',
          tag: 'parabole-foyer-widget',
          label: 'Manipule toi-même : la parabole, foyer et directrice (rappel)',
          caption:
            'Rappel de 4e. Déplace le foyer F et la directrice d. P parcourt la parabole, et |PF| reste égal à la distance de P à d. Le mode « compas » refait la construction ci-dessus : cercle de centre F et parallèle à d, au même rayon r. Essaie r < p/2. Même convention que ce chapitre : p = dist(F ; d), x² = 2py, ou y² = 2px quand l’axe est horizontal.',
        },
        { kind: 'subheading', text: 'Équation cartésienne de la parabole' },
        {
          kind: 'para',
          text:
            R`Choisis un repère **orthonormé** : axes perpendiculaires, même unité sur les deux axes. L'axe des abscisses est perpendiculaire à $d$ et passe par $F$. L'axe des ordonnées est parallèle à $d$, à égale distance de $F$ et de $d$. Dans ce repère, $F\left(\frac{p}{2}\,;0\right)$ et $d \equiv x = -\frac{p}{2}$.`,
        },
        {
          kind: 'exempleLibre',
          label: "Démonstration — équation de la parabole à partir du foyer et de la directrice",
          blocks: [
            { kind: 'para', text: R`Soit $P(x\,;y)$ un point du plan. **Définition** : $P \in \mathcal{P} \iff |FP| = \text{dist}(P\,;d)$.` },
            { kind: 'para', text: R`**Distances en coordonnées** : $\iff \sqrt{\left(x-\frac{p}{2}\right)^2+y^2} = \left|x+\frac{p}{2}\right|$.` },
            { kind: 'para', text: R`**Élévation au carré** (les deux côtés de l'égalité sont positifs : c'est une équivalence) : $\iff \left(x-\frac{p}{2}\right)^2+y^2 = \left(x+\frac{p}{2}\right)^2$.` },
            { kind: 'para', text: R`**Développement** : $\iff x^2-px+\frac{p^2}{4}+y^2 = x^2+px+\frac{p^2}{4}$.` },
            { kind: 'para', text: R`**Simplification** : $\iff y^2 = 2px$.` },
          ],
        },
        {
          kind: 'para',
          text:
            R`Tu peux aussi retrouver cette équation par la **méthode des génératrices**. Les points de la parabole sont les intersections de droites et de cercles qui varient. On élimine ensuite le paramètre de construction $r$ entre les deux équations.`,
        },
        {
          kind: 'definition',
          label: 'À retenir — équation cartésienne de la parabole',
          items: [
            R`La parabole $\mathcal{P}$ de foyer $F\left(\frac{p}{2}\,;0\right)$ et de directrice $d \equiv x = -\frac{p}{2}$ a pour équation : $y^2 = 2px$. Son excentricité vaut $e=1$ (rapport des distances au foyer et à la directrice).`,
          ],
        },
        { kind: 'subheading', text: 'Caractéristiques de la parabole' },
        {
          kind: 'para',
          text:
            R`Transforme l'équation : $y^2 = 2px \iff y = \pm\sqrt{2px}$. La parabole est donc l'union du graphique de $f(x) = \sqrt{2px}$ et de son symétrique par rapport à l'axe des abscisses. Étudie $f$, et tu obtiens :`,
        },
        {
          kind: 'methode',
          label: 'Étude de la fonction associée',
          items: [
            R`$\text{dom}\,f = [0\,;+\infty[$`,
            R`pas d'asymptote, car $\lim\limits_{x\to+\infty} f(x) = +\infty$ et $\lim\limits_{x\to+\infty} \dfrac{f(x)}{x} = 0$`,
            R`dérivée première : $\forall x \in \,]0\,;+\infty[$, $f'(x) = \dfrac{p}{\sqrt{2px}} > 0$ — $f$ est croissante, sans aucun palier`,
            R`en $0$, $f$ n'est pas dérivable : $\lim\limits_{x\to0^+} f'(x) = +\infty$ — la tangente au sommet est **verticale** (c'est l'axe des ordonnées, $x=0$)`,
            R`dérivée seconde : $\forall x \in \,]0\,;+\infty[$, $f''(x) = \dfrac{-p^2}{\sqrt{(2px)^3}} < 0$ — $f$ est concave`,
          ],
        },
        {
          kind: 'definition',
          label: 'Vocabulaire — axe focal et sommet',
          items: [
            R`La parabole a **un seul** axe de symétrie. Il passe par le foyer et il est perpendiculaire à la directrice : c'est l'**axe focal**. Le point où la parabole coupe cet axe est son **sommet**. C'est le point de la parabole le plus proche du foyer et de la directrice, à distance $\frac{p}{2}$ des deux.`,
          ],
        },
        { kind: 'subheading', text: 'Importance du choix du repère' },
        {
          kind: 'para',
          text:
            "La parabole a l'équation la plus simple quand l'origine est le **sommet** et qu'un axe est l'**axe focal**. Selon l'orientation choisie, tu obtiens l'une de ces quatre équations :",
        },
        {
          kind: 'illustrationGroup',
          items: [
            {
              kind: 'vectorPlane',
              xMin: -2.4, xMax: 2.4, yMin: -2.25, yMax: 2.25,
              curvesOfY: [{ fn: (y) => (y * y) / 4, tone: 'accent' }],
              vectors: [{ from: { x: -1, y: -2.25 }, to: { x: -1, y: 2.25 }, tone: 'ink', dashed: true }],
              points: [
                { x: 1, y: 0, label: 'F', tone: 'good', labelPos: 'below' },
                { x: -1, y: 1.7, label: 'd', tone: 'ink', node: false, labelPos: 'left' },
              ],
              caption: R`$F\left(\frac{p}{2}\,;0\right)$, $d \equiv x=-\frac{p}{2}$ → $y^2 = 2px$`,
            },
            {
              kind: 'vectorPlane',
              xMin: -2.4, xMax: 2.4, yMin: -2.25, yMax: 2.25,
              curvesOfY: [{ fn: (y) => -(y * y) / 4, tone: 'accent' }],
              vectors: [{ from: { x: 1, y: -2.25 }, to: { x: 1, y: 2.25 }, tone: 'ink', dashed: true }],
              points: [
                { x: -1, y: 0, label: 'F', tone: 'good', labelPos: 'below' },
                { x: 1, y: 1.7, label: 'd', tone: 'ink', node: false, labelPos: 'right' },
              ],
              caption: R`$F\left(-\frac{p}{2}\,;0\right)$, $d \equiv x=\frac{p}{2}$ → $y^2 = -2px$`,
            },
          ],
        },
        {
          kind: 'illustrationGroup',
          items: [
            {
              kind: 'vectorPlane',
              xMin: -2.4, xMax: 2.4, yMin: -2.25, yMax: 2.25,
              curves: [{ fn: (x) => (x * x) / 4, tone: 'accent' }],
              vectors: [{ from: { x: -2.4, y: -1 }, to: { x: 2.4, y: -1 }, tone: 'ink', dashed: true }],
              points: [
                { x: 0, y: 1, label: 'F', tone: 'good', labelPos: 'right' },
                { x: -1.9, y: -1, label: 'd', tone: 'ink', node: false, labelPos: 'below' },
              ],
              caption: R`$F\left(0\,;\frac{p}{2}\right)$, $d \equiv y=-\frac{p}{2}$ → $x^2 = 2py$`,
            },
            {
              kind: 'vectorPlane',
              xMin: -2.4, xMax: 2.4, yMin: -2.25, yMax: 2.25,
              curves: [{ fn: (x) => -(x * x) / 4, tone: 'accent' }],
              vectors: [{ from: { x: -2.4, y: 1 }, to: { x: 2.4, y: 1 }, tone: 'ink', dashed: true }],
              points: [
                { x: 0, y: -1, label: 'F', tone: 'good', labelPos: 'right' },
                { x: -1.9, y: 1, label: 'd', tone: 'ink', node: false, labelPos: 'above' },
              ],
              caption: R`$F\left(0\,;-\frac{p}{2}\right)$, $d \equiv y=\frac{p}{2}$ → $x^2 = -2py$`,
            },
          ],
        },
        {
          kind: 'astuce',
          label: "Lire l'orientation directement sur l'équation",
          text:
            R`La variable au **carré** te donne l'axe focal, la variable au premier degré te donne le sens d'ouverture. $y^2=2px$ → axe focal = axe des $x$, ouverture vers les $x$ positifs. $x^2=-2py$ → axe focal = axe des $y$, ouverture vers les $y$ négatifs. Dans tous les cas, le foyer est à distance $\frac{p}{2}$ du sommet, du côté de l'ouverture. La directrice est de l'autre côté, à la même distance.`,
        },
        {
          kind: 'piege',
          label: 'Le coefficient de x vaut 2p, pas p',
          text:
            R`Dans $y^2=8x$, le coefficient $8$ vaut $2p$ : $p=4$, le foyer est en $\left(\frac{p}{2}\,;0\right)=(2\,;0)$ et la directrice est $x=-2$. Prendre $p=8$ (foyer en $(4\,;0)$) donne un foyer faux. Prendre $p=2$ (foyer en $(1\,;0)$) aussi : c'est la convention de certains livres, qui écrivent $y^2=4px$. Dans ce cours, $p$ est **toujours** la distance du foyer à la directrice.`,
        },
        {
          kind: 'historique',
          titre: 'Deux paraboles pour doubler un cube',
          text: R`Le Grec **Ménechme** (vers −380 – vers −320) cherche à doubler un cube. Il faut trouver l'arête $x$ d'un cube dont le volume est le double de celui d'un cube d'arête $a$ : $x^3=2a^3$. On lui attribue la découverte de nouvelles courbes, obtenues en coupant un cône par un plan. Deux de ces courbes suffisent à résoudre le problème. En écriture moderne, ce sont les paraboles $x^2=ay$ et $y^2=2ax$. Leur point commun autre que l'origine vérifie $y=\frac{x^2}{a}$, donc $\frac{x^4}{a^2}=2ax$. On en tire $x^3=2a^3$ : c'est exactement l'arête cherchée ! C'est le plus ancien usage connu des coniques. Leurs noms ne viendront qu'avec Apollonius, plus d'un siècle après.`,
        },
        {
          kind: 'application',
          titre: "La trajectoire d'une balle lancée à l'horizontale",
          illustrations: [
            {
              kind: 'vectorPlane',
              xMin: -2, xMax: 22, yMin: -21.5, yMax: 1,
              curves: [{ fn: (x) => -(x * x) / 20, tone: 'accent', xMin: 0, xMax: 20 }],
              vectors: [
                { from: { x: -2, y: -20 }, to: { x: 22, y: -20 }, tone: 'ink', arrow: false },
                { from: { x: 0, y: 0 }, to: { x: 5, y: 0 }, tone: 'attn' },
              ],
              points: [
                { x: 0, y: 0, label: 'L', tone: 'ink', labelPos: 'left' },
                { x: 20, y: -20, label: 'C', tone: 'bad', labelPos: 'above' },
              ],
              caption: R`Lancer horizontal à $10$ m/s depuis $L(0\,;0)$, à $20$ m du sol (la droite $y=-20$). La parabole $x^2=-20y$ touche le sol en $C(20\,;-20)$. La flèche montre la vitesse de départ, horizontale.`,
            },
          ],
          text: R`Un objet est lancé **à l'horizontale**, à la vitesse $v_0$. On néglige le frottement de l'air. L'objet avance à vitesse constante : après $t$ secondes, $x=v_0t$. En même temps, il tombe comme un objet qu'on lâche : $y=-\frac{g}{2}t^2$, avec $g\approx10$ m/s². On remplace $t$ par $\frac{x}{v_0}$ : $y=-\frac{g}{2v_0^2}\,x^2$, autrement dit $x^2=-\frac{2v_0^2}{g}\,y$. C'est une parabole $x^2=-2py$, avec $p=\frac{v_0^2}{g}$, dont le sommet est le point de lancer. Exemple : une balle part à $10$ m/s depuis $20$ m de haut. Alors $p=10$ et $x^2=-20y$. Au sol, $y=-20$, donc $x^2=400$ et $x=20$. La balle touche le sol à $20$ m du pied du lanceur, après $\frac{20}{10}=2$ secondes. Le jet d'eau d'un tuyau tenu à l'horizontale dessine le même arc de parabole.`,
          domaines: ['Physique', 'Sport'],
        },
      ],
    },
    {
      id: 'caracteriser-ellipse',
      number: 2,
      title: "L'ellipse : deux foyers, une somme constante",
      kicker: '|PF| + |PF′| = 2a, puis x²/a² + y²/b² = 1 avec b² = a² − c².',
      titreCourt: "L'ellipse",
      partie: 'Trois courbes, trois définitions',
      essentiel: [
        R`Ellipse : $|PF|+|PF'|=2a$ ($a>c$), $\dfrac{x^2}{a^2}+\dfrac{y^2}{b^2}=1$ avec $b^2=a^2-c^2$ ; sommets $(\pm a\,;0)$ et $(0\,;\pm b)$.`,
        R`$a^2$ est toujours le plus grand dénominateur : il est sous le carré de l'axe focal. Toute ellipse est un cercle aplati du facteur $\frac{b}{a}$, et le cercle est le cas $c=0$.`,
      ],
      enTroisPhrases: [
        R`Une **ellipse** est faite des points dont la somme des distances aux deux foyers vaut $2a$.`,
        R`Son équation réduite est $\dfrac{x^2}{a^2}+\dfrac{y^2}{b^2}=1$, avec $b^2=a^2-c^2$.`,
        R`$a^2$ est le plus grand dénominateur : il donne l'axe focal.`,
      ],
      cartes: [
        { question: R`Ellipse $\dfrac{x^2}{9}+\dfrac{y^2}{25}=1$ : quel est son axe focal et où sont ses foyers ?`, reponse: R`$a^2=25$ est sous $y^2$ : axe focal vertical, $c^2=25-9=16$, foyers $(0\,;\pm4)$.` },
        { question: R`Ellipse de foyers $(\pm4\,;0)$ et de grand axe $10$ : son équation ?`, reponse: R`$a=5$, $c=4$, $b^2=25-16=9$ : $\dfrac{x^2}{25}+\dfrac{y^2}{9}=1$.` },
        { question: R`Que devient le lieu $|PF|+|PF'|=2a$ si $a=c$ ? Et si $a<c$ ?`, reponse: R`Si $a=c$ : le segment $[FF']$. Si $a<c$ : aucun point, le lieu est vide.` },
      ],
      origineCartes: ['identifier:1', null, null],
      origineBlocs: ['identifier:1', 'identifier:2', 'identifier:32', 'identifier:33', 'identifier:34', 'identifier:35', 'identifier:36', 'identifier:37', 'identifier:38', 'identifier:39', 'identifier:40', 'identifier:41', 'identifier:42', 'identifier:43', 'identifier:44', 'identifier:45', 'identifier:46', 'identifier:47', 'identifier:48', 'identifier:49', null, 'identifier:50', 'identifier:51'],
      blocks: [
        { kind: 'video', title: "Identifier une conique (2/5) : l'ellipse — définition, construction par deux cercles, équation", youtubeId: 'GnBXVzw0vKY' },
        { kind: 'video', title: "Identifier une conique (3/5) : l'ellipse — caractéristiques, axes, sommets, cercle aplati", youtubeId: 'g1CRzs4qeAk' },
        { kind: 'subheading', text: "B. L'ellipse" },
        {
          kind: 'definition',
          label: "Définition — l'ellipse",
          items: [
            R`Une **ellipse**, c'est le lieu des points du plan dont la **somme** des distances à deux points fixes reste **constante**. Ces deux points $F$ et $F'$ sont les **foyers** de l'ellipse.`,
            R`On note $|FF'| = 2c > 0$ la distance entre les foyers, et $2a > 0$ cette somme constante.`,
          ],
        },
        {
          kind: 'intuition',
          label: 'Le jardinier et ses deux piquets',
          text:
            "Un jardinier plante deux piquets et y noue une ficelle **lâche** (pas tendue). Il tend la ficelle avec la pointe d'un bâton, puis trace en faisant le tour. La courbe obtenue est une **ellipse** ! Ça marche parce que la longueur de la ficelle (fixe) est la somme des distances aux deux piquets. Ces deux piquets sont les deux foyers. C'est pour ça qu'une ellipse a **deux** foyers, alors que la parabole n'en a qu'un. Sa définition repose sur une somme de deux distances, pas sur une seule.",
        },
        {
          kind: 'methode',
          label: "Méthode — construire l'ellipse point par point",
          items: [
            R`Tu cherches un point de l'ellipse à distance $r$ de $F$ ? Il est forcément sur le cercle de centre $F$ et de rayon $r$. Il est **aussi** sur le cercle de centre $F'$ et de rayon $2a-r$ : la somme des deux rayons vaut bien $2a$.`,
            R`(1) Choisis $r$ avec $a-c \leq r \leq a+c$. (2) Trace les deux cercles. (3) Marque leurs points d'intersection. (4) Recommence avec d'autres valeurs de $r$.`,
          ],
        },
        {
          kind: 'piege',
          label: "L'ellipse n'existe que si a > c",
          text:
            R`Tout ça n'a de sens que si $a > c$ ! Si $a < c$, le lieu est **vide** : la somme des distances aux deux foyers vaut toujours au moins $|FF'| = 2c$. Si $a = c$, tu obtiens le **segment** $[FF']$, pas une ellipse. Vérifie toujours $a > c$ avant de te lancer dans un calcul.`,
        },
        {
          kind: 'atelier',
          tag: 'jardinier-coniques-widget',
          label: 'Manipule toi-même : le jardinier, somme ou différence',
          caption:
            'Fais glisser les piquets F et F′ et règle la longueur 2a de la ficelle. Lance ensuite le tour : P trace l’ellipse (|PF| + |PF′| = 2a). Bascule sur « Différence » pour l’hyperbole (point [[#caracteriser-hyperbole]]). Regarde les cas limites. Pour 2a = 2c, tu obtiens un segment, ou deux demi-droites. Pour la somme, 2a < 2c donne le vide. Pour la différence, 2a = 0 donne la médiatrice. Les nombres a, b et c s’affichent avec un triangle rectangle. Il donne a² = b² + c² (ellipse) ou c² = a² + b² (hyperbole).',
        },
        { kind: 'subheading', text: "Équation cartésienne de l'ellipse" },
        {
          kind: 'para',
          text:
            R`Prends un repère orthonormé : axe des abscisses passant par $F$ et $F'$, axe des ordonnées = médiatrice de $[FF']$. Dans ce repère, $F(c\,;0)$ et $F'(-c\,;0)$.`,
        },
        {
          kind: 'exempleLibre',
          label: "Démonstration — équation réduite de l'ellipse",
          blocks: [
            { kind: 'para', text: R`**Définition** : $P(x\,;y) \in \mathcal{E}$ $\iff \sqrt{(x-c)^2+y^2} + \sqrt{(x+c)^2+y^2}$ $= 2a$.` },
            { kind: 'para', text: R`**Élévation au carré** (les deux côtés sont positifs) : $\iff (x-c)^2+y^2+(x+c)^2+y^2$ $+\,2\sqrt{(x-c)^2+y^2}\,\sqrt{(x+c)^2+y^2}$ $= 4a^2$.` },
            { kind: 'para', text: R`**On isole le produit des racines et on divise par 2** : $\iff \sqrt{(x-c)^2+y^2}\,\sqrt{(x+c)^2+y^2}$ $= 2a^2-c^2-x^2-y^2$.` },
            { kind: 'para', text: R`**Nouvelle élévation au carré.** Le côté gauche est positif. L'équivalence n'est donc vraie que si le côté droit l'est aussi : il faut $x^2+y^2 \leq 2a^2-c^2$. Sous cette condition : $\iff \big((x-c)^2+y^2\big)\big((x+c)^2+y^2\big)$ $= (2a^2-c^2-x^2-y^2)^2$.` },
            { kind: 'para', text: R`**Regroupement en produit remarquable** : $\iff \big((x^2+y^2+c^2)-2cx\big)$ $\cdot\,\big((x^2+y^2+c^2)+2cx\big)$ $= \big(2a^2-(x^2+y^2+c^2)\big)^2$.` },
            { kind: 'para', text: R`**Termes semblables** : $\iff (a^2-c^2)x^2+a^2y^2$ $= a^2(a^2-c^2)$.` },
            { kind: 'para', text: R`**On pose** $b^2=a^2-c^2$, $b>0$ (possible car $a>c$) : $\iff b^2x^2+a^2y^2 = a^2b^2$ $\iff \dfrac{x^2}{a^2} + \dfrac{y^2}{b^2} = 1$.` },
            { kind: 'para', text: R`**La condition posée est automatique.** Avec $2a^2-c^2=a^2+b^2$, elle s'écrit $x^2+y^2 \leq a^2+b^2$ ; or tout point solution de l'équation finale vérifie $\frac{x^2}{a^2} \leq 1$ et $\frac{y^2}{b^2} \leq 1$, donc $x^2 \leq a^2$ et $y^2 \leq b^2$. Toutes les équivalences sont donc justifiées.` },
          ],
        },
        {
          kind: 'definition',
          label: "À retenir — équation cartésienne de l'ellipse",
          items: [
            R`Prends l'ellipse de foyers $F(c\,;0)$ et $F'(-c\,;0)$. Pour chacun de ses points, la somme des distances à $F$ et à $F'$ vaut $2a$, avec $a > c$. Son équation est : $\dfrac{x^2}{a^2} + \dfrac{y^2}{b^2} = 1$ avec $b^2 = a^2-c^2$ ($b>0$).`,
          ],
        },
        {
          kind: 'historique',
          titre: 'Comment Kepler a découvert que les planètes ne tournent pas en cercle',
          text:
            'Depuis l\'Antiquité, on décrit les mouvements des planètes par des cercles. ' +
            'D\'abord autour de la Terre, avec des cercles qui roulent sur d\'autres cercles (les ' +
            '« épicycles »). Puis, avec Copernic (1543), autour du Soleil. Au début du XVIIᵉ ' +
            "siècle, l'astronome allemand **Johannes Kepler** étudie les observations " +
            "de la planète Mars. Ce sont des décennies de mesures très précises, faites par Tycho " +
            "Brahe. Kepler constate que ça ne colle pas. Les positions " +
            'observées sont trop loin de celles que prédit un cercle : ce n\'est pas une erreur ' +
            'de mesure. Après des années de calculs à la main, il comprend vers 1605 que ' +
            "l'orbite de Mars est une **ellipse**. Le Soleil est placé en l'un de ses deux " +
            "foyers, jamais au centre. Kepler le publie en 1609 dans son livre « Astronomia nova ». " +
            "Cette découverte s'appelle aujourd'hui la première loi de Kepler. Elle vaut pour " +
            'toutes les planètes du Système solaire, y compris la Terre. Le point de ' +
            "l'orbite le plus proche du Soleil s'appelle le **périhélie** (distance $a-c$). " +
            "Le plus éloigné s'appelle l'**aphélie** (distance $a+c$).",
          image: {
            src: '/images/historique/kepler.jpg',
            alt: 'Portrait de Johannes Kepler',
            caption: "Johannes Kepler (1571–1630), portrait d'après un original de 1620.",
          },
        },
        { kind: 'subheading', text: "Caractéristiques de l'ellipse" },
        {
          kind: 'para',
          text:
            R`Même démarche : $\dfrac{x^2}{a^2}+\dfrac{y^2}{b^2}=1 \iff y = \pm\dfrac{b}{a}\sqrt{a^2-x^2}$. L'ellipse est donc l'union du graphique de $f(x) = \dfrac{b}{a}\sqrt{a^2-x^2}$ et de son symétrique par rapport à l'axe des abscisses.`,
        },
        {
          kind: 'methode',
          label: 'Étude de la fonction associée',
          items: [
            R`$\text{dom}\,f = [-a\,;a]$ — donc **pas d'asymptote** (domaine borné)`,
            R`dérivée première : $f'(x) = \dfrac{-bx}{a\sqrt{a^2-x^2}}$ — positive dans $]-a\,;0[$, nulle en $0$, négative dans $]0\,;a[$ ; en $\pm a$, $f$ n'est pas dérivable (tangente verticale)`,
            R`dérivée seconde : $\forall x \in \,]-a\,;a[$, $f''(x) = \dfrac{-ab}{\sqrt{(a^2-x^2)^3}} < 0$ — concave`,
          ],
        },
        {
          kind: 'definition',
          label: 'Vocabulaire — axes, centre, sommets, grand et petit axe',
          items: [
            R`L'ellipse a **deux** axes de symétrie. L'**axe focal** passe par les foyers. L'**axe non focal** est la médiatrice de $[FF']$ : la droite perpendiculaire à ce segment en son milieu. Leur point d'intersection est le **centre** de l'ellipse. Les points où l'ellipse coupe ses axes de symétrie sont ses **sommets**. Elle en a donc **quatre**.`,
            R`L'ellipse d'équation $\dfrac{x^2}{a^2}+\dfrac{y^2}{b^2}=1$ a pour sommets $(a\,;0)$, $(-a\,;0)$, $(0\,;b)$ et $(0\,;-b)$. Les nombres $2a$, $2b$ et $2c$ (tous positifs, jamais nuls) portent chacun un nom : **grand axe**, **petit axe** et **distance focale**.`,
          ],
        },
        {
          kind: 'illustrationGroup',
          items: [
            {
              kind: 'vectorPlane',
              xMin: -6.5, xMax: 6.5, yMin: -6.09375, yMax: 6.09375,
              curves: [
                { fn: (x) => 4 * r(1 - (x * x) / 25), tone: 'accent', xMin: -5, xMax: 5 },
                { fn: (x) => -4 * r(1 - (x * x) / 25), tone: 'accent', xMin: -5, xMax: 5 },
              ],
              vectors: [
                { from: { x: 3, y: 3.2 }, to: { x: 3, y: 0 }, tone: 'accent', dashed: true, arrow: false },
                { from: { x: 3, y: 3.2 }, to: { x: -3, y: 0 }, tone: 'accent', dashed: true, arrow: false },
              ],
              points: [
                { x: 3, y: 0, label: 'F', tone: 'good', labelPos: 'below' },
                { x: -3, y: 0, label: "F'", tone: 'good', labelPos: 'below' },
                { x: 3, y: 3.2, label: 'P', tone: 'ink', labelPos: 'right' },
              ],
              caption: R`Ellipse $\dfrac{x^2}{25}+\dfrac{y^2}{16}=1$ : $a=5$, $b=4$, $c=3$. Foyers $F(3\,;0)$ et $F'(-3\,;0)$, sommets $(\pm5\,;0)$ et $(0\,;\pm4)$. Pour tout point $P$ : $|PF|+|PF'| = 2a = 10$.`,
            },
            {
              kind: 'vectorPlane',
              xMin: -6.5, xMax: 6.5, yMin: -6.09375, yMax: 6.09375,
              circle: { cx: 0, cy: 0, r: 5, tone: 'faint' },
              curves: [
                { fn: (x) => 4 * r(1 - (x * x) / 25), tone: 'accent', xMin: -5, xMax: 5 },
                { fn: (x) => -4 * r(1 - (x * x) / 25), tone: 'accent', xMin: -5, xMax: 5 },
              ],
              vectors: [{ from: { x: 3, y: 4 }, to: { x: 3, y: 3.2 }, tone: 'attn', dashed: true, arrow: false }],
              points: [
                { x: 3, y: 4, label: '', tone: 'ink', node: true },
                { x: 3, y: 3.2, label: '', tone: 'ink', node: true },
              ],
              caption:
                R`Toute ellipse est un cercle « aplati ». Le graphique de $f(x)=\dfrac{b}{a}\sqrt{a^2-x^2}$ s'obtient à partir du cercle $g(x)=\sqrt{a^2-x^2}$ : on multiplie l'ordonnée de chaque point par $\dfrac{b}{a}$. Ici, c'est $\frac{4}{5}$ : le point $(3\,;4)$ du cercle devient $(3\,;3{,}2)$.`,
            },
          ],
        },
        {
          kind: 'atelier',
          tag: 'repere-affine-widget',
          label: 'Manipule toi-même : un cercle aplati par les unités (rappel)',
          caption:
            'Rappel de [[6e-6h/lieux-geometriques#points-droites-remarquables]]. Choisis le préréglage « Unités différentes » : les deux axes n’ont plus la même unité. Les points dont les coordonnées vérifient x² + y² = 4 ne forment plus un cercle. C’est une ellipse : le « cercle aplati » ci-dessus, vu autrement. Règle aussi l’angle entre les axes.',
        },
        {
          kind: 'exempleLibre',
          label: "Démonstration — l'ellipse est un cercle aplati",
          blocks: [
            { kind: 'para', text: R`Soit $\mathcal{C}$ le cercle $x^2+y^2=a^2$ et $0<b<a$. À tout point $M(x\,;y_M)$ du plan, associe le point $P\left(x\,;\frac{b}{a}\,y_M\right)$ : même abscisse, ordonnée multipliée par $\frac{b}{a}$. Inversement, $P(x\,;y)$ provient du point $M\left(x\,;\frac{a}{b}\,y\right)$.` },
            { kind: 'para', text: R`$P(x\,;y)$ provient d'un point du cercle $\iff x^2+\left(\frac{a}{b}\,y\right)^2 =a^2 \iff x^2+\frac{a^2y^2}{b^2}$ $=a^2$.` },
            { kind: 'para', text: R`En divisant par $a^2$ : $\iff \dfrac{x^2}{a^2}+\dfrac{y^2}{b^2}=1$. Les points obtenus sont exactement ceux de l'ellipse. L'ellipse est donc l'image du cercle de rayon $a$ par cet aplatissement vertical de rapport $\frac{b}{a}$.` },
          ],
        },
        {
          kind: 'astuce',
          label: "Et l'aire d'une ellipse ?",
          text: R`Le disque de rayon $a$ a pour aire $\pi a^2$. L'aplatissement garde la largeur de chaque mince bande verticale du disque, mais multiplie sa hauteur par $\frac{b}{a}$. L'aire de chaque bande, et donc l'aire totale, est multipliée par $\frac{b}{a}$. L'aire de l'ellipse vaut donc $\pi a^2\cdot\frac{b}{a}=\pi ab$. Exemple : l'ellipse $\frac{x^2}{25}+\frac{y^2}{16}=1$ a pour aire $20\pi\approx62{,}8$. Avec les intégrales ([[6e-6h/primitives-integrales]]), tu peux aussi le démontrer par un calcul.`,
        },
        {
          kind: 'astuce',
          label: "Le cercle est le cas c = 0 de l'ellipse",
          text:
            R`Si les deux foyers sont confondus ($c=0$), alors $b^2 = a^2-0 = a^2$, donc $b=a$. L'équation $\dfrac{x^2}{a^2}+\dfrac{y^2}{b^2}=1$ devient $x^2+y^2=a^2$ : l'équation d'un cercle de centre $(0\,;0)$ et de rayon $a$ ! Un cercle, c'est donc juste une ellipse dont les deux foyers sont tombés au même endroit — le centre.`,
        },
        {
          kind: 'piege',
          label: "a² n'est pas toujours sous x²",
          text:
            R`L'équation de l'ellipse n'est simple que dans un repère dont les axes sont ses axes de symétrie. Si l'axe focal est l'axe des **abscisses** ($F(c\,;0)$, $F'(-c\,;0)$), l'équation est $\dfrac{x^2}{a^2} + \dfrac{y^2}{b^2} = 1$. Si l'axe focal est l'axe des **ordonnées** ($F(0\,;c)$, $F'(0\,;-c)$), elle devient $\dfrac{y^2}{a^2} + \dfrac{x^2}{b^2} = 1$. Dans les deux cas, $b^2=a^2-c^2$, et $b$ reste le petit demi-axe. C'est toujours le **plus grand dénominateur** qui est $a^2$ : il désigne l'axe focal. La position de $x$ ou de $y$ dans l'écriture ne compte pas !`,
        },
      ],
    },
    {
      id: 'caracteriser-hyperbole',
      number: 3,
      title: "L'hyperbole : deux foyers, une différence constante",
      kicker: '||PF| − |PF′|| = 2a, puis x²/a² − y²/b² = 1 avec b² = c² − a² ; asymptotes y = ± (b/a) x.',
      titreCourt: "L'hyperbole",
      partie: 'Trois courbes, trois définitions',
      essentiel: [
        R`Hyperbole : $\big||PF|-|PF'|\big|=2a$ ($c>a$), $\dfrac{x^2}{a^2}-\dfrac{y^2}{b^2}=1$ avec $b^2=c^2-a^2$, asymptotes $y=\pm\dfrac{b}{a}x$.`,
        R`Pour l'hyperbole, $a^2$ est sous le carré qui porte le signe plus : il donne l'axe focal. Hyperbole équilatère : $x^2-y^2=a^2$, et $XY=\dfrac{a^2}{2}$ dans le repère de ses asymptotes.`,
      ],
      enTroisPhrases: [
        R`Une **hyperbole** est faite des points dont la différence des distances aux foyers vaut $2a$.`,
        R`Son équation réduite est $\dfrac{x^2}{a^2}-\dfrac{y^2}{b^2}=1$, avec $b^2=c^2-a^2$.`,
        R`Ses deux asymptotes $y=\pm\dfrac{b}{a}x$ sont les diagonales du rectangle de sommets $(\pm a\,;\pm b)$.`,
      ],
      cartes: [
        { question: R`Hyperbole $\dfrac{x^2}{9}-\dfrac{y^2}{16}=1$ : foyers et asymptotes ?`, reponse: R`$c^2=9+16=25$ : foyers $(\pm5\,;0)$ ; asymptotes $y=\pm\dfrac{4}{3}x$.` },
        { question: R`Que devient $x^2-y^2=8$ dans le repère de ses asymptotes ?`, reponse: R`$XY=\dfrac{a^2}{2}=4$ (et non $8$).` },
        { question: R`Hyperbole $\dfrac{y^2}{16}-\dfrac{x^2}{9}=1$ : sommets et asymptotes ?`, reponse: R`$a^2=16$ est sous $y^2$ : l'axe focal est vertical, sommets $(0\,;\pm4)$. Asymptotes $y=\pm\dfrac{a}{b}x=\pm\dfrac{4}{3}x$ ; foyers $(0\,;\pm5)$.` },
      ],
      origineCartes: ['identifier:2', 'identifier:3', null],
      origineBlocs: ['identifier:3', 'identifier:4', 'identifier:52', 'identifier:53', 'identifier:54', 'identifier:55', 'identifier:56', 'identifier:57', 'identifier:58', 'identifier:59', 'identifier:60', 'identifier:61', 'identifier:62', 'identifier:63', 'identifier:64', 'identifier:65', 'identifier:66', 'identifier:67', 'identifier:68', 'identifier:69', 'identifier:70', 'identifier:71', 'identifier:72', 'identifier:73', 'identifier:74', 'identifier:75', 'identifier:76', 'identifier:77', 'identifier:78', 'identifier:79'],
      blocks: [
        { kind: 'video', title: "Identifier une conique (4/5) : l'hyperbole — définition, construction, équation par les génératrices", youtubeId: 'oAIMvlSz3io' },
        { kind: 'video', title: "Identifier une conique (5/5) : l'hyperbole — asymptotes, rectangle, hyperbole équilatère, xy=k", youtubeId: 'hHaOR0ULXS8' },
        { kind: 'subheading', text: "C. L'hyperbole" },
        {
          kind: 'definition',
          label: "Définition — l'hyperbole",
          items: [
            R`Une **hyperbole**, c'est le lieu des points du plan dont la différence des distances à deux points fixes reste constante. On prend la **valeur absolue de la différence** : la plus grande distance moins la plus petite. Ces deux points $F$ et $F'$ sont les **foyers**.`,
            R`On note $|FF'| = 2c > 0$ la distance entre les foyers, et $2a > 0$ cette constante. Une hyperbole a **deux parties**, appelées ses **branches**. La première contient les points plus proches de $F$ ($|PF'|-|PF|=2a$). La seconde contient les points plus proches de $F'$ ($|PF|-|PF'|=2a$).`,
          ],
        },
        {
          kind: 'methode',
          label: "Méthode — construire l'hyperbole point par point",
          items: [
            R`Prends un point à distance $r$ de $F$. Il est forcément sur le cercle de centre $F$ et de rayon $r$. Il est **aussi** sur le cercle de centre $F'$ et de rayon $2a+r$ : la différence des deux rayons vaut bien $2a$.`,
            R`(1) Choisis $r \geq c-a$. (2) Trace les deux cercles. (3) Marque leurs intersections. (4) Recommence. Tu obtiens ainsi une seule branche. L'autre s'obtient en échangeant les rôles de $F$ et $F'$.`,
          ],
        },
        {
          kind: 'piege',
          label: "L'hyperbole exige c > a, l'ellipse a > c",
          text:
            R`Pour l'hyperbole, il faut $c > a$ ! Si $c < a$, le lieu est **vide** ; si $a = c$, c'est la droite $FF'$ privée du segment $]FF'[$. L'inégalité est **exactement inversée** par rapport à l'ellipse — comme la relation entre $a$, $b$ et $c$ : $b^2=a^2-c^2$ pour l'ellipse, $b^2=c^2-a^2$ pour l'hyperbole. Ne recopie jamais l'une pour l'autre.`,
        },
        { kind: 'subheading', text: "Équation cartésienne de l'hyperbole — méthode des génératrices" },
        {
          kind: 'para',
          text:
            R`Repère orthonormé : abscisses passant par $F$ et $F'$, ordonnées = médiatrice de $[FF']$, donc $F(c\,;0)$ et $F'(-c\,;0)$. Cette fois, on part du **procédé de construction**. Tout point de la branche proche de $F$ est sur le cercle $\mathcal{C}_1$ de centre $F$ et de rayon $r$. Il est aussi sur le cercle $\mathcal{C}_2$ de centre $F'$ et de rayon $2a+r$. Ces deux cercles sont les **génératrices** : ils fabriquent la courbe. Il ne reste plus qu'à éliminer le paramètre $r$.`,
        },
        {
          kind: 'exempleLibre',
          label: "Démonstration — équation réduite de l'hyperbole par élimination du paramètre",
          blocks: [
            { kind: 'para', text: R`**Les deux génératrices** ($r \geq c-a$) : $\mathcal{C}_1 \equiv (x-c)^2+y^2 = r^2$ et $\mathcal{C}_2 \equiv (x+c)^2+y^2 = (2a+r)^2$.` },
            { kind: 'para', text: R`**On soustrait la première équation de la seconde** : $4cx = 4a^2+4ar$, donc $r = \dfrac{c}{a}x - a$.` },
            { kind: 'para', text: R`**On remplace** $r$ **dans** $\mathcal{C}_1$ : $(x-c)^2+y^2 = \left(\dfrac{c}{a}x-a\right)^2$.` },
            { kind: 'para', text: R`**Développement et regroupement** : $x^2-2cx+c^2+y^2 = \dfrac{c^2}{a^2}x^2-2cx+a^2$ $\iff \left(\dfrac{a^2-c^2}{a^2}\right)x^2 + y^2 = a^2-c^2$.` },
            { kind: 'para', text: R`**On pose** $b^2=c^2-a^2$, $b>0$ (possible car $c>a$) : $-\dfrac{b^2}{a^2}x^2 + y^2 = -b^2$, puis, en divisant par $-b^2$ : $\dfrac{x^2}{a^2} - \dfrac{y^2}{b^2} = 1$.` },
            { kind: 'para', text: R`**Analyse du lieu.** La condition $r = \frac{c}{a}x - a \geq c-a$ impose $x \geq a$ : ces génératrices ne donnent que la branche de droite. Pour l'autre branche, on échange les rôles de $F$ et $F'$. On prend le cercle de centre $F'$ et de rayon $r$, et le cercle de centre $F$ et de rayon $2a+r$. On obtient la même équation avec $x \leq -a$. Dans l'autre sens, tout point de cette équation vérifie $|x|\geq a$. Il provient de l'une des deux constructions : l'équation décrit exactement les deux branches.` },
          ],
        },
        {
          kind: 'definition',
          label: "À retenir — équation cartésienne de l'hyperbole",
          items: [
            R`Prends l'hyperbole de foyers $F(c\,;0)$ et $F'(-c\,;0)$. Pour chacun de ses points, la valeur absolue de la différence des distances à $F$ et à $F'$ vaut $2a$, avec $c > a$. Son équation est : $\dfrac{x^2}{a^2} - \dfrac{y^2}{b^2} = 1$ avec $b^2 = c^2-a^2$ ($b>0$).`,
          ],
        },
        { kind: 'subheading', text: "Caractéristiques de l'hyperbole" },
        {
          kind: 'para',
          text:
            R`$\dfrac{x^2}{a^2}-\dfrac{y^2}{b^2}=1 \iff y = \pm\dfrac{b}{a}\sqrt{x^2-a^2}$ : l'hyperbole est donc l'union du graphique de $f(x) = \dfrac{b}{a}\sqrt{x^2-a^2}$ et de son symétrique par rapport à l'axe des abscisses.`,
        },
        {
          kind: 'methode',
          label: 'Étude de la fonction associée',
          items: [
            R`$\text{dom}\,f = \,]-\infty\,;-a] \cup [a\,;+\infty[$`,
            R`asymptotes obliques : $AO_{+\infty} \equiv y = \dfrac{b}{a}x$ et $AO_{-\infty} \equiv y = -\dfrac{b}{a}x$ (démonstration ci-dessous)`,
            R`dérivée première : $f'(x) = \dfrac{bx}{a\sqrt{x^2-a^2}}$ — positive dans $]a\,;+\infty[$, négative dans $]-\infty\,;-a[$ ; en $\pm a$, tangente verticale`,
            R`dérivée seconde : $\forall x \in \,]-\infty\,;-a[\,\cup\,]a\,;+\infty[$, $f''(x) = \dfrac{-ab}{\sqrt{(x^2-a^2)^3}} < 0$`,
          ],
        },
        {
          kind: 'definition',
          label: 'Vocabulaire — axes, centre, sommets, asymptotes',
          items: [
            R`L'hyperbole a **deux** axes de symétrie. L'**axe focal** passe par les foyers. L'**axe non focal** est la médiatrice de $[FF']$. Leur intersection est le **centre**. Les points où l'hyperbole coupe ses axes de symétrie sont ses **sommets**. Elle en a **deux**, tous les deux sur l'axe focal. Elle a aussi **deux asymptotes** : deux droites par le centre, dont la courbe se rapproche sans fin.`,
            R`L'hyperbole d'équation $\dfrac{x^2}{a^2}-\dfrac{y^2}{b^2}=1$ a pour sommets $(a\,;0)$ et $(-a\,;0)$ et pour foyers $(c\,;0)$ et $(-c\,;0)$. Ses asymptotes sont les droites $y = \dfrac{b}{a}x$ et $y = -\dfrac{b}{a}x$.`,
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'vectorPlane',
            xMin: -6.5, xMax: 6.5, yMin: -6.09375, yMax: 6.09375,
            curvesOfY: [
              { fn: (y) => 3 * r(1 + (y * y) / 16), tone: 'accent' },
              { fn: (y) => -3 * r(1 + (y * y) / 16), tone: 'accent' },
            ],
            vectors: [
              { from: { x: -4.5703, y: -6.09375 }, to: { x: 4.5703, y: 6.09375 }, tone: 'ink', dashed: true, arrow: false },
              { from: { x: -4.5703, y: 6.09375 }, to: { x: 4.5703, y: -6.09375 }, tone: 'ink', dashed: true, arrow: false },
              { from: { x: 3, y: 4 }, to: { x: 3, y: -4 }, tone: 'faint', dashed: true, arrow: false },
              { from: { x: 3, y: -4 }, to: { x: -3, y: -4 }, tone: 'faint', dashed: true, arrow: false },
              { from: { x: -3, y: -4 }, to: { x: -3, y: 4 }, tone: 'faint', dashed: true, arrow: false },
              { from: { x: -3, y: 4 }, to: { x: 3, y: 4 }, tone: 'faint', dashed: true, arrow: false },
            ],
            points: [
              { x: 5, y: 0, label: 'F', tone: 'good', labelPos: 'below' },
              { x: -5, y: 0, label: "F'", tone: 'good', labelPos: 'below' },
              { x: 3, y: 0, label: 'S', tone: 'ink', labelPos: 'left' },
              { x: -3, y: 0, label: "S'", tone: 'ink', labelPos: 'right' },
            ],
            caption:
              R`Hyperbole $\dfrac{x^2}{9}-\dfrac{y^2}{16}=1$ : $a=3$, $b=4$, $c=5$. Sommets $(\pm3\,;0)$, foyers $(\pm5\,;0)$, asymptotes $y=\pm\dfrac{4}{3}x$. Le rectangle en pointillé $(\pm a\,;\pm b)$ donne les asymptotes par ses diagonales.`,
          },
        },
        {
          kind: 'exempleLibre',
          label: "Démonstration — les asymptotes de l'hyperbole",
          blocks: [
            { kind: 'para', text: R`Sur la branche de droite, la moitié supérieure est le graphique de $f(x)=\dfrac{b}{a}\sqrt{x^2-a^2}$ ($x\geq a$). Montrons que $\lim\limits_{x\to+\infty}\left(f(x)-\dfrac{b}{a}x\right)=0$.` },
            { kind: 'para', text: R`**On multiplie par l'expression conjuguée** : $f(x)-\dfrac{b}{a}x =\dfrac{b}{a}\left(\sqrt{x^2-a^2}-x\right)$ $=\dfrac{b}{a}\cdot\dfrac{(x^2-a^2)-x^2}{\sqrt{x^2-a^2}+x}$ $=\dfrac{-ab}{\sqrt{x^2-a^2}+x}$.` },
            { kind: 'para', text: R`**Limite** : le dénominateur tend vers $+\infty$ quand $x\to+\infty$. Donc la différence tend vers $0$ : la droite $y=\frac{b}{a}x$ est asymptote oblique en $+\infty$. La différence est même **négative** : la courbe reste sous son asymptote.` },
            { kind: 'para', text: R`**Les autres morceaux** s'en déduisent par symétrie. La moitié inférieure ($y=-f(x)$) a pour asymptote $y=-\frac{b}{a}x$ en $+\infty$. La branche de gauche est symétrique de celle de droite par rapport à l'axe des ordonnées. Elle a donc les mêmes droites comme asymptotes en $-\infty$.` },
          ],
        },
        {
          kind: 'astuce',
          label: 'Tracer les asymptotes avant la courbe',
          text:
            R`Le rectangle de sommets $(\pm a\,;\pm b)$ a une largeur $2a$ et une hauteur $2b$. Ses diagonales sont exactement les deux asymptotes $y=\pm\frac{b}{a}x$ ! Trace ce rectangle, puis ses diagonales. Trace enfin la courbe : elle part des sommets $(\pm a\,;0)$ et se colle aux diagonales. Tu obtiens un tracé correct, sans calculer un seul point.`,
        },
        {
          kind: 'definition',
          label: "Hyperbole d'axe focal vertical",
          items: [
            R`Si les foyers sont $F(0\,;c)$ et $F'(0\,;-c)$, l'équation devient $\dfrac{y^2}{a^2} - \dfrac{x^2}{b^2} = 1$, toujours avec $b^2=c^2-a^2$. Ses sommets sont $(0\,;\pm a)$, ses asymptotes $y = \pm\dfrac{a}{b}x$, ses directrices (point [[#caracteristiques-communes]]) $y=\pm\dfrac{a^2}{c}$.`,
            R`Pour l'hyperbole, $a^2$ est sous le carré qui porte le signe **plus**. Ce n'est pas forcément le plus grand dénominateur. Dans $\dfrac{y^2}{4}-\dfrac{x^2}{9}=1$ : $a^2=4$, $b^2=9$, $c^2=13$, et l'axe focal est vertical.`,
          ],
        },
        {
          kind: 'piege',
          label: 'La pente des asymptotes dépend de l’axe focal',
          text:
            R`Les asymptotes sont les diagonales du rectangle de côtés $2a$ (le long de l'axe focal) et $2b$. Axe focal horizontal : $y=\pm\frac{b}{a}x$. Axe focal vertical : $y=\pm\frac{a}{b}x$. Recopier $\frac{b}{a}$ pour une hyperbole d'axe vertical donne des asymptotes fausses. Le plus sûr : écris l'équation avec 0 à droite du signe égal, $\frac{y^2}{a^2}-\frac{x^2}{b^2}=0$, puis résous-la en $y$.`,
        },
        { kind: 'subheading', text: "Un cas particulier — l'hyperbole équilatère" },
        {
          kind: 'para',
          text:
            R`Quand $c = a\sqrt{2}$, alors $b^2 = c^2-a^2 = a^2$, donc $b = a$ : l'équation s'écrit $x^2 - y^2 = a^2$. Ses asymptotes sont les droites $y = \pm x$. Ce sont les bissectrices des axes : elles coupent les angles droits du repère en deux. Elles sont donc **perpendiculaires** entre elles ! C'est l'**hyperbole équilatère**.`,
        },
        {
          kind: 'exempleLibre',
          label: "Démonstration — l'hyperbole équilatère dans le repère de ses asymptotes",
          blocks: [
            { kind: 'para', text: R`Prends **les asymptotes elles-mêmes** comme axes. L'axe des $X$ est porté par la droite $y=x$, l'axe des $Y$ par la droite $y=-x$, avec la même unité. Les nouvelles coordonnées d'un point $(x\,;y)$ sont ses distances signées à ces deux droites : $X=\dfrac{x+y}{\sqrt{2}}$ et $Y=\dfrac{x-y}{\sqrt{2}}$.` },
            { kind: 'para', text: R`**On factorise** : $x^2-y^2=(x+y)(x-y)$ $=\sqrt{2}\,X\cdot\sqrt{2}\,Y=2XY$.` },
            { kind: 'para', text: R`**Conclusion** : $x^2-y^2=a^2$ $\iff 2XY=a^2$ $\iff XY=\dfrac{a^2}{2}$. Dans le repère de ses asymptotes, l'hyperbole équilatère a donc pour équation $XY=k$, avec $k=\dfrac{a^2}{2}$. Ses axes de symétrie sont alors les droites $Y=X$ et $Y=-X$.` },
            { kind: 'para', text: R`**Dans l'autre sens**, l'hyperbole $xy=k$ ($k>0$, asymptotes = axes du repère) est équilatère, avec $a^2=2k$. Ses sommets sont $(\sqrt{k}\,;\sqrt{k})$ et $(-\sqrt{k}\,;-\sqrt{k})$, à la distance $a=\sqrt{2k}$ du centre. Ses foyers sont $(\sqrt{2k}\,;\sqrt{2k})$ et $(-\sqrt{2k}\,;-\sqrt{2k})$, à la distance $c=a\sqrt{2}=2\sqrt{k}$. Si $k<0$, les branches sont dans les quadrants II et IV (en haut à gauche, en bas à droite).` },
          ],
        },
        {
          kind: 'illustrationGroup',
          items: [
            {
              kind: 'vectorPlane',
              xMin: -4.5, xMax: 4.5, yMin: -4.21875, yMax: 4.21875,
              curvesOfY: [
                { fn: (y) => r(y * y + 4), tone: 'accent', yMin: -4.03, yMax: 4.03 },
                { fn: (y) => -r(y * y + 4), tone: 'accent', yMin: -4.03, yMax: 4.03 },
              ],
              vectors: [
                { from: { x: -4.21875, y: -4.21875 }, to: { x: 4.21875, y: 4.21875 }, tone: 'ink', dashed: true, arrow: false },
                { from: { x: -4.21875, y: 4.21875 }, to: { x: 4.21875, y: -4.21875 }, tone: 'ink', dashed: true, arrow: false },
              ],
              caption: R`Hyperbole équilatère $x^2-y^2=4$ ($a=b=2$, $c=2\sqrt{2}$) : asymptotes $y=\pm x$, perpendiculaires.`,
            },
            {
              kind: 'vectorPlane',
              xMin: -6, xMax: 6, yMin: -5.625, yMax: 5.625,
              curves: [
                { fn: (x) => 2 / x, tone: 'accent', xMin: 0.36, xMax: 6 },
                { fn: (x) => 2 / x, tone: 'accent', xMin: -6, xMax: -0.36 },
              ],
              points: [
                { x: Math.SQRT2, y: Math.SQRT2, label: '', tone: 'ink', node: true },
                { x: -Math.SQRT2, y: -Math.SQRT2, label: '', tone: 'ink', node: true },
              ],
              caption: R`La même courbe dans le repère de ses asymptotes : $XY=k$ avec $k=\dfrac{a^2}{2}=2$. Sommets $(\sqrt{2}\,;\sqrt{2})$ et $(-\sqrt{2}\,;-\sqrt{2})$, à la distance $a=2$ du centre ; axes de symétrie $Y=X$ et $Y=-X$.`,
            },
          ],
        },
        {
          kind: 'piege',
          label: 'k vaut a²⁄2, pas a²',
          text:
            R`Une équation $xy = k$ ne « ressemble » pas du tout à $\frac{x^2}{a^2}-\frac{y^2}{b^2}=1$. Et pourtant, les deux décrivent une hyperbole ! La première est écrite dans le repère des asymptotes, la seconde dans celui des axes de symétrie. Quand on passe de l'une à l'autre, le piège classique est le **facteur 2**. Exemple : $x^2-y^2=8$ devient $XY=4$, et $xy=3$ a pour demi-axe $a=\sqrt{6}$ (et non $\sqrt{3}$). Retiens aussi le sens d'un terme en $xy$. Il signale que les axes de symétrie de la conique ne sont **pas** parallèles aux axes du repère (voir point [[#reduire-equation]]).`,
        },
        {
          kind: 'astuce',
          label: "Distinguer les trois coniques en un coup d'œil sur l'équation réduite",
          text:
            "Une fois l'équation ramenée à sa forme réduite, un coup d'œil suffit. Deux carrés **additionnés** égaux à 1 → **ellipse** (cercle si les deux dénominateurs sont égaux). Deux carrés **soustraits** égaux à 1 → **hyperbole** (l'axe focal est celui de la variable dont le carré est positif). Un seul carré, l'autre variable au premier degré → **parabole**.",
        },
        {
          kind: 'methode',
          label: "Méthode — représenter une conique à partir de son équation réduite",
          items: [
            R`(1) **Nature et axe focal** : lis le signe entre les carrés (ou l'unique carré de la parabole). Repère où se trouve $a^2$.`,
            R`(2) **Centre et sommets** (ou sommet et foyer de la parabole) : place le centre, puis $(\pm a\,;0)$. Pour l'ellipse, place aussi $(0\,;\pm b)$. Sur l'axe vertical, fais de même.`,
            R`(3) **Foyers** : calcule $c$ ($c^2=a^2-b^2$ pour l'ellipse, $c^2=a^2+b^2$ pour l'hyperbole) et place $(\pm c\,;0)$. Pour la parabole, place le foyer à $\frac{p}{2}$ du sommet, du côté de l'ouverture. Place la directrice à $\frac{p}{2}$ de l'autre côté.`,
            R`(4) **Guides** : pour l'hyperbole, trace le rectangle $(\pm a\,;\pm b)$ et ses diagonales (les asymptotes). Pour l'ellipse, trace le rectangle $(\pm a\,;\pm b)$ dans lequel elle s'inscrit.`,
            R`(5) **Tracé** : dessine une courbe lisse qui passe par les sommets. Elle a une tangente verticale (ou horizontale) en chaque sommet. Pour l'hyperbole, elle se colle aux asymptotes.`,
          ],
        },
        {
          kind: 'entrainement',
          title: 'Identifier et caractériser une conique',
          generatorId: '6gen58',
          description: [
            "Reconnais la nature d'une conique (ou d'un cas dégénéré) à partir de son équation. Réduis-la, puis retrouve son centre, ses demi-axes, ses foyers et ses asymptotes.",
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 58. Identifier et caractériser une conique »',
        },
        {
          kind: 'entrainement',
          title: 'Lire une conique sur sa figure ou son équation réduite',
          generatorId: '6gen132',
          description: [
            "Reconnais une conique sur son équation réduite ou sur sa figure. Donne sa nature, son axe focal ou son sens d'ouverture, ses sommets et ses foyers. Donne aussi ses asymptotes ou sa directrice, et la propriété optique de chaque miroir.",
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 132. Lire une conique sur sa figure ou son équation réduite »',
        },
        {
          kind: 'entrainement',
          title: 'Représenter une conique',
          generatorId: '6gen133',
          description: [
            "Place sur un repère quadrillé le centre, les sommets et les foyers d'une conique donnée par son équation. Ajoute le rectangle des asymptotes ou la directrice. Compare ensuite avec la courbe tracée.",
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 133. Représenter une conique »',
        },
        {
          kind: 'entrainement',
          title: 'Hyperbole équilatère et xy = k',
          generatorId: '6gen137',
          description: [
            'Passe de x² − y² = a² à XY = k dans le repère des asymptotes, et dans l’autre sens. Trouve la constante k = a²/2, puis les sommets et les foyers dans le bon repère.',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 137. Hyperbole équilatère et xy = k »',
        },
      ],
    },
    {
      id: 'caracteristiques-communes',
      number: 4,
      title: 'Ce qui réunit les trois coniques : excentricité, foyers et directrices',
      kicker: 'Un seul énoncé, un seul nombre e, trois coniques.',
      titreCourt: 'Excentricité et directrices',
      partie: 'Un seul nombre e',
      // Redécoupage du 16/12/2026 (synthèses du manuel) : héritier principal de l'ancien point « excentricite ».
      anciensIds: ['excentricite'],
      essentiel: [
        R`Toute conique autre que le cercle est le lieu des points tels que $\dfrac{\text{dist}(P\,;F)}{\text{dist}(P\,;d)}=e$ : $0<e<1$ ellipse, $e=1$ parabole, $e>1$ hyperbole. Pour une conique centrée, $e=\dfrac{c}{a}$ et les directrices sont $x=\pm\dfrac{a^2}{c}$.`,
        R`Dans un repère orthonormé, une conique a une équation de la forme $mx^2+ny^2+qxy+rx+sy+t=0$. Les coniques sont les coupes d'un cône par un plan : les foyers sont les points où les sphères de Dandelin touchent ce plan.`,
      ],
      enTroisPhrases: [
        R`L'**excentricité** $e$ dit quelle conique on a.`,
        R`$0<e<1$ : ellipse ; $e=1$ : parabole ; $e>1$ : hyperbole.`,
        R`Pour une conique centrée, $e=\dfrac{c}{a}$ et les directrices sont $x=\pm\dfrac{a^2}{c}$.`,
      ],
      cartes: [
        { question: R`Une conique a pour excentricité $e=\dfrac{3}{2}$. Quelle est sa nature ?`, reponse: R`$e>1$ : une hyperbole.` },
        { question: R`Directrices de l'ellipse $\dfrac{x^2}{25}+\dfrac{y^2}{16}=1$ ?`, reponse: R`$c=3$ : $x=\pm\dfrac{a^2}{c}=\pm\dfrac{25}{3}$ ; excentricité $\dfrac{3}{5}$.` },
        { question: R`Conique centrée à l'origine, de foyer $F(4\,;0)$ et d'excentricité $\frac{1}{2}$ : son équation ?`, reponse: R`$e<1$ : une ellipse. $c=4$, $a=\frac{c}{e}=8$, $b^2=64-16=48$ : $\dfrac{x^2}{64}+\dfrac{y^2}{48}=1$.` },
      ],
      origineCartes: ['excentricite:0', 'excentricite:1', null],
      utilise: [
        { cible: '6e-6h/lieux-geometriques#points-droites-remarquables', poids: 'utile', rappel: 'Distance d\'un point à une droite $ax+by+c=0$ : $\\mathrm{dist}(P\\,;d) = \\dfrac{|ax_P+by_P+c|}{\\sqrt{a^2+b^2}}$ ; pour une verticale $x = k$, c\'est $|x_P - k|$.' },
      ],
      origineBlocs: ['excentricite:0', 'excentricite:1', 'excentricite:3', 'excentricite:4', 'excentricite:5', 'excentricite:6', 'excentricite:7', 'excentricite:8', 'excentricite:9', 'excentricite:10', 'excentricite:11', 'excentricite:12', 'excentricite:13', 'excentricite:14', null, 'excentricite:15', 'excentricite:16', 'excentricite:17', 'excentricite:18', 'excentricite:19', 'excentricite:20', 'excentricite:21', 'excentricite:22', null, 'excentricite:43', 'excentricite:45', null],
      blocks: [
        { kind: 'video', title: 'Excentricité (1/3) : un seul curseur e, trois courbes, caractérisation focale, équation générale', youtubeId: 'c1b3hbCqCl8' },
        { kind: 'video', title: 'Excentricité (2/3) : le cône de révolution et le théorème de Dandelin-Quételet (version 3D)', youtubeId: 'g_g7C0Xe3n4' },
        {
          kind: 'para',
          text:
            "Les trois coniques des points [[#caracteriser-parabole..#caracteriser-hyperbole]] ont chacune leur propre définition. Et pourtant, il existe **un seul** énoncé qui les décrit toutes les trois à la fois ! C'est un seul nombre, l'excentricité, qui décide laquelle des trois tu obtiens.",
        },
        {
          kind: 'intuition',
          label: 'Un seul curseur, trois courbes',
          text:
            R`Imagine un curseur qui commande une seule valeur, l'excentricité $e$. À $e=0$, tu obtiens un cercle. Fais-le glisser un peu : le cercle s'étire en ellipse. Elle est de plus en plus allongée quand $e$ se rapproche de 1. À $e=1$ pile, l'ellipse « s'ouvre » et devient une parabole. Continue à faire glisser le curseur au-delà de 1 : c'est une hyperbole, de plus en plus ouverte. Un seul nombre, un seul réglage : les trois coniques défilent l'une après l'autre.`,
        },
        {
          kind: 'definition',
          label: "Propriété — une propriété commune de l'ellipse et de l'hyperbole",
          items: [
            R`Soient $a, b, c \in \mathbb{R}_0^+$, avec $c^2=a^2-b^2$ pour l'ellipse et $c^2=a^2+b^2$ pour l'hyperbole. Prends l'ellipse d'équation $\dfrac{x^2}{a^2}+\dfrac{y^2}{b^2}=1$ (ou l'hyperbole d'équation $\dfrac{x^2}{a^2}-\dfrac{y^2}{b^2}=1$). Cette courbe est le lieu des points du plan où un même rapport reste constant. On divise la distance au point $F(c\,;0)$ par la distance à la droite $d \equiv x = \dfrac{a^2}{c}$. Ce rapport vaut toujours $\dfrac{c}{a}$.`,
            R`Ce rapport constant s'appelle l'**excentricité** et se note $e$ : on a donc $e = \dfrac{c}{a}$. Elle est inférieure à 1 pour l'ellipse ($c<a$) et supérieure à 1 pour l'hyperbole ($c>a$).`,
          ],
        },
        {
          kind: 'exempleLibre',
          label: "Démonstration — caractérisation foyer-directrice de l'ellipse",
          blocks: [
            { kind: 'para', text: R`**Condition de départ** : $\dfrac{|PF|}{\text{dist}(P\,;d)} = \dfrac{c}{a}$, avec $P(x\,;y)$, $F(c\,;0)$ et $d\equiv x=\frac{a^2}{c}$.` },
            { kind: 'para', text: R`**Produit en croix** : $\iff a\sqrt{(x-c)^2+y^2} = c\cdot\left|x-\dfrac{a^2}{c}\right|$ $= |cx-a^2|$.` },
            { kind: 'para', text: R`**Élévation au carré** (les deux côtés sont positifs) : $\iff a^2(x^2-2cx+c^2+y^2)$ $= c^2x^2-2a^2cx+a^4$.` },
            { kind: 'para', text: R`**Le terme** $-2a^2cx$ **s'élimine ; on regroupe** : $\iff (a^2-c^2)x^2+a^2y^2$ $= a^2(a^2-c^2)$.` },
            { kind: 'para', text: R`**Avec** $b^2 = a^2-c^2$ : $\iff b^2x^2+a^2y^2 = a^2b^2$ $\iff \dfrac{x^2}{a^2}+\dfrac{y^2}{b^2} = 1$.` },
          ],
        },
        {
          kind: 'exempleLibre',
          label: "Démonstration — caractérisation foyer-directrice de l'hyperbole",
          blocks: [
            { kind: 'para', text: R`Les quatre premières étapes sont identiques (rien n'y suppose $c<a$) : $\dfrac{|PF|}{\text{dist}(P\,;d)} = \dfrac{c}{a}$ $\iff (a^2-c^2)x^2+a^2y^2$ $= a^2(a^2-c^2)$.` },
            { kind: 'para', text: R`**Cette fois** $c>a$ **: on pose** $b^2 = c^2-a^2>0$, de sorte que $a^2-c^2=-b^2$ : $\iff -b^2x^2+a^2y^2 = -a^2b^2$.` },
            { kind: 'para', text: R`**Division par** $-a^2b^2$ : $\iff \dfrac{x^2}{a^2}-\dfrac{y^2}{b^2} = 1$. Le même foyer $F(c\,;0)$ et la même directrice $x=\frac{a^2}{c}$ décrivent cette fois les **deux** branches.` },
          ],
        },
        {
          kind: 'para',
          text:
            R`On peut remplacer $F(c\,;0)$ par $F'(-c\,;0)$, et la droite $d \equiv x=\frac{a^2}{c}$ par $d' \equiv x=-\frac{a^2}{c}$. C'est une symétrie par rapport à l'axe des ordonnées : tu peux facilement le montrer. Les droites $d$ et $d'$ sont les **directrices** de la conique ; $F$ et $F'$ en sont les foyers. Pour l'ellipse, $\frac{a^2}{c}>a$ : les directrices sont à l'extérieur. Pour l'hyperbole, $\frac{a^2}{c}<a$ : elles passent entre les deux branches.`,
        },
        {
          kind: 'definition',
          label: 'À retenir — caractérisation focale, valable pour les trois coniques',
          items: [
            R`Toute **conique**, sauf le cercle, est un lieu de points défini par deux distances. La première est la distance à un point, le **foyer**. La seconde est la distance à une droite qui ne passe pas par ce point, la **directrice**. Le rapport de ces deux distances est une constante $e$, l'**excentricité** : $\dfrac{\text{dist}(P\,;F)}{\text{dist}(P\,;d)} = e$`,
            R`$0 < e < 1$ → la conique est une **ellipse**. $e = 1$ → c'est une **parabole** (on retrouve la définition du point [[#caracteriser-parabole]]). $e > 1$ → c'est une **hyperbole**.`,
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'vectorPlane',
            xMin: -2.5, xMax: 4, yMin: -3.046875, yMax: 3.046875,
            vectors: [{ from: { x: 0, y: -3.046875 }, to: { x: 0, y: 3.046875 }, tone: 'ink', dashed: true, arrow: false }],
            curves: [
              { fn: (x) => r(-0.75 * x * x + 2 * x - 1), tone: 'good', xMin: 2 / 3, xMax: 2 },
              { fn: (x) => -r(-0.75 * x * x + 2 * x - 1), tone: 'good', xMin: 2 / 3, xMax: 2 },
            ],
            curvesOfY: [
              { fn: (y) => (y * y + 1) / 2, tone: 'accent', yMin: -2.645, yMax: 2.645 },
              { fn: (y) => (-1 + r(4 + 3 * y * y)) / 3, tone: 'bad' },
              { fn: (y) => (-1 - r(4 + 3 * y * y)) / 3, tone: 'bad' },
            ],
            points: [
              { x: 1, y: 0, label: 'F', tone: 'good', labelPos: 'below' },
              { x: 0, y: 2.6, label: 'd', tone: 'ink', node: false, labelPos: 'left' },
            ],
            caption:
              R`Trois coniques de même foyer $F(1\,;0)$ et de même directrice $d \equiv x=0$. Seule l'excentricité change : $e=0{,}5$ (ellipse, vert), $e=1$ (parabole, orange), $e=2$ (hyperbole à deux branches, rouge).`,
          },
        },
        {
          kind: 'atelier',
          tag: 'excentricite-curseur-widget',
          label: 'Manipule toi-même : le curseur d’excentricité',
          caption:
            'F(1 ; 0) et d (x = 0) sont ceux de la figure ci-dessus. Fais glisser e de 0 à 2,5 : ellipse, parabole pour e = 1, hyperbole au-delà. Le point P garde toujours |PF| = e · dist(P ; d). Pour une ellipse ou une hyperbole, le second foyer F′ et la seconde directrice d′ apparaissent. Pour e = 0, il ne reste que F : le cercle n’a pas de directrice.',
        },
        {
          kind: 'astuce',
          label: 'Conique centrée ou non centrée',
          text:
            "**Conique centrée** désigne l'ellipse ou l'hyperbole, qui ont un centre de symétrie. La parabole, elle, est une conique **non centrée**. Une conique centrée a toujours deux foyers et deux directrices. Une parabole n'a qu'un foyer et qu'une directrice. Et le **cercle** ? Son excentricité est nulle, et il n'a **pas** de directrice. C'est pour ça qu'il est exclu de la caractérisation focale ci-dessus.",
        },
        {
          kind: 'methode',
          label: "Méthode — équation d'une conique à partir d'un foyer, d'une directrice et de l'excentricité",
          items: [
            R`(1) **Nature** : lis-la directement sur $e$ ($e<1$, $e=1$, $e>1$).`,
            R`(2) **Distances** : $\text{dist}(P\,;F)=\sqrt{(x-x_F)^2+(y-y_F)^2}$ ; pour la directrice $d\equiv ux+vy+w=0$, $\text{dist}(P\,;d)=\dfrac{|ux+vy+w|}{\sqrt{u^2+v^2}}$ (directrice verticale $x=k$ : $|x-k|$ ; horizontale $y=k$ : $|y-k|$).`,
            R`(3) **Élévation au carré** : $\text{dist}(P\,;F)^2=e^2\cdot\text{dist}(P\,;d)^2$ — sans oublier le **carré** de $e$.`,
            R`(4) **Développement** : tu obtiens l'équation sous la forme générale. Une équation proportionnelle (multipliée par un même nombre non nul) décrit la même conique.`,
            R`(5) **Contrôle** : réduis-la (point [[#reduire-equation]]) et vérifie que $\frac{c}{a}$ redonne bien $e$.`,
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — foyer F(0 ; 1), directrice d ≡ y = 4, excentricité 1⁄2',
          blocks: [
            { kind: 'para', text: R`**Nature** : $e=\frac{1}{2}<1$, c'est une ellipse. La directrice est **horizontale** : $\text{dist}(P\,;d)=|y-4|$.` },
            { kind: 'para', text: R`**Équation** : $x^2+(y-1)^2 =\dfrac{1}{4}(y-4)^2$ $\iff 4x^2+4y^2-8y+4 =y^2-8y+16$ $\iff 4x^2+3y^2 =12$.` },
            { kind: 'para', text: R`**Réduite** : $\dfrac{x^2}{3}+\dfrac{y^2}{4}=1$ — le plus grand dénominateur est sous $y^2$ : axe focal vertical, $a=2$, $b=\sqrt{3}$, $c=1$.` },
            { kind: 'para', text: R`**Contrôle** : foyer $(0\,;c)=(0\,;1)$ ✓, $e=\frac{c}{a}=\frac{1}{2}$ ✓, directrice $y=\frac{a^2}{c}=4$ ✓.` },
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — une conique centrée retrouvée par son excentricité',
          blocks: [
            { kind: 'para', text: R`**a)** Une conique centrée à l'origine a un foyer $F(0\,;5)$ et une excentricité $e=\frac{5}{3}$. Trouve son équation.` },
            { kind: 'para', text: R`**Nature** : $e>1$, c'est une hyperbole. Son foyer est sur l'axe des ordonnées : son axe focal est **vertical**.` },
            { kind: 'para', text: R`**Les nombres** $a$, $b$ **et** $c$ : $c=5$ et $e=\frac{c}{a}$, donc $a=\frac{c}{e}=5\cdot\frac{3}{5}=3$. Pour l'hyperbole, $b^2=c^2-a^2=25-9=16$.` },
            { kind: 'para', text: R`**Équation** : $\dfrac{y^2}{9}-\dfrac{x^2}{16}=1$. Sommets $(0\,;\pm3)$, asymptotes $y=\pm\frac{a}{b}x=\pm\frac{3}{4}x$, directrices $y=\pm\frac{a^2}{c}=\pm\frac{9}{5}$.` },
            { kind: 'para', text: R`**Contrôle** : le sommet $S(0\,;3)$ est à la distance $|SF|=2$ du foyer. Il est à la distance $3-\frac{9}{5}=\frac{6}{5}$ de la directrice $y=\frac{9}{5}$. Le rapport vaut $\dfrac{2}{6/5}=\dfrac{5}{3}=e$ ✓.` },
            { kind: 'para', text: R`**b)** Une ellipse a ses foyers sur l'axe des abscisses, à la distance $8$ l'un de l'autre. Son excentricité vaut $\frac{4}{5}$. Trouve son équation.` },
            { kind: 'para', text: R`$2c=8$, donc $c=4$. Puis $a=\frac{c}{e}=4\cdot\frac{5}{4}=5$ et $b^2=a^2-c^2=9$ : $\dfrac{x^2}{25}+\dfrac{y^2}{9}=1$. Ses directrices sont $x=\pm\frac{a^2}{c}=\pm\frac{25}{4}$.` },
          ],
        },
        {
          kind: 'definition',
          label: "Équation générale d'une conique",
          items: [
            R`Dans un repère orthonormé, donne-toi le foyer d'une conique, sa directrice et son excentricité. Tu peux alors en trouver une équation cartésienne. Cette équation s'écrit toujours sous la forme générale : $m\,x^2 + n\,y^2 + q\,xy + r\,x + s\,y + t = 0$`,
            R`où $m, n, q, r, s, t \in \mathbb{R}$ et $(m\,;n\,;q) \neq (0\,;0\,;0)$ : au moins un terme du second degré est présent. Sinon, ce serait une droite. **Dans l'autre sens, c'est faux** : une équation de cette forme peut aussi décrire un point, deux droites ou l'ensemble vide. Ce sont les cas dégénérés (point [[#reduire-equation]]).`,
          ],
        },
        { kind: 'subheading', text: 'Coniques et cônes — le théorème de Dandelin-Quételet' },
        {
          kind: 'para',
          text:
            "Le mot « conique » n'est pas choisi au hasard ! Ces courbes s'obtiennent en coupant un **cône de révolution** par un plan qui ne passe pas par le sommet du cône. Un cône de révolution est engendré par une droite qui tourne autour d'un axe qu'elle coupe. Selon la position du plan, la **section** (la coupe) change. C'est un **cercle** si le plan est perpendiculaire à l'axe. Sinon, c'est une **ellipse**, une **parabole** ou une **hyperbole**. Ce sont exactement les quatre formes de la lampe de poche vues au point [[#caracteriser-parabole]]. Un plan qui passe par le sommet donne, lui, un point, une droite ou deux droites : les cas dégénérés.",
        },
        {
          kind: 'definition',
          label: 'Théorème de Dandelin-Quételet',
          items: [
            "Coupe un cône de révolution par un plan : la section est une conique. Place dans le cône deux sphères inscrites : elles touchent le cône tout autour, et elles touchent aussi le plan. Les **foyers** de la conique sont les points où ces sphères touchent le plan. Chaque sphère touche le cône le long d'un cercle, situé dans un plan. Les **directrices** sont les droites où ces deux plans coupent le plan de section.",
            "Germinal Pierre Dandelin (1794–1847) était mathématicien et ingénieur militaire. Lambert Adolphe Jacques Quételet (1796–1874) a fondé l'Observatoire royal de Belgique. Leur théorème, publié en 1822, est aussi connu sous le nom de **théorème belge**.",
          ],
        },
        {
          kind: 'exempleLibre',
          label: "Démonstration — théorème de Dandelin-Quételet (cas de l'ellipse)",
          blocks: [
            {
              kind: 'para',
              text:
                R`Soit $P$ n'importe quel point de l'ellipse. Trace la droite qui passe par $P$ et par le sommet du cône : c'est une **génératrice** du cône. Appelle $M$ et $M'$ les points où cette droite touche les deux sphères.`,
            },
            { kind: 'para', text: R`$|PM| = |PF|$ : ce sont deux segments de tangentes menées de $P$ à la petite sphère.` },
            { kind: 'para', text: R`$|PM'| = |PF'|$ : deux segments de tangentes menées de $P$ à la grande sphère.` },
            { kind: 'para', text: R`$|PF| + |PF'| = |PM| + |PM'| = |MM'|$, car $M$ et $M'$ sont de part et d'autre de $P$ sur la génératrice.` },
            {
              kind: 'para',
              text:
                R`$|MM'|$ est la distance entre les deux cercles de contact, **mesurée le long d'une génératrice**. Elle ne dépend pas du choix du point $P$. La somme $|PF|+|PF'|$ est donc constante. Les points $F$ et $F'$ sont bien les foyers d'une ellipse, comme au point [[#caracteriser-ellipse]].`,
            },
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'vectorPlane',
            xMin: -5, xMax: 5, yMin: -4.675, yMax: 4.7,
            showAxes: false,
            vectors: [
              { from: { x: 0, y: 4.5 }, to: { x: -3.729, y: -4.602 }, tone: 'ink', arrow: false },
              { from: { x: 0, y: 4.5 }, to: { x: 3.729, y: -4.602 }, tone: 'ink', arrow: false },
              { from: { x: -5, y: -1.0096 }, to: { x: 5, y: 2.1824 }, tone: 'accent', arrow: false },
            ],
            circles: [
              { cx: 0, cy: 1.7, r: 1.061, tone: 'good' },
              { cx: 0, cy: -2, r: 2.464, tone: 'good' },
            ],
            points: [
              { x: -0.982, y: 2.103, label: 'M', tone: 'ink', labelPos: 'left' },
              { x: -2.28, y: -1.065, label: "M'", tone: 'ink', labelPos: 'left' },
              { x: 0.323, y: 0.689, label: 'F', tone: 'good', labelPos: 'above' },
              { x: -0.749, y: 0.347, label: "F'", tone: 'good', labelPos: 'below' },
              { x: -1.845, y: 0, label: 'P', tone: 'ink', labelPos: 'above' },
            ],
            caption:
              R`Vue en coupe du cône. Les deux sphères inscrites touchent le plan de section en $F$ et $F'$, et la génératrice en $M$ et $M'$. $|PF|+|PF'| = |PM|+|PM'| = |MM'|$, constante.`,
          },
        },
        {
          kind: 'atelier',
          tag: 'dandelin-cone-widget',
          label: 'Manipule toi-même : section du cône et sphères de Dandelin',
          caption:
            'Le cône a un demi-angle de 30°. Incline le plan de 0° à 90° : cercle, ellipse, parabole à 60° (plan parallèle à une génératrice), hyperbole au-delà. Les sphères de Dandelin touchent le plan aux foyers F et F′. Déplace P : |PF| = |PM| et |PF′| = |PM′|, donc |PF| + |PF′| = |MM′| reste constant. À droite, la vraie forme de la section, avec ses directrices.',
        },
        {
          kind: 'historique',
          titre: 'Un officier du génie et un astronome, auteurs du « théorème belge »',
          text:
            "Au départ, Germinal Dandelin n'est pas mathématicien de métier. Il naît en " +
            "France en 1794 et étudie à l'École polytechnique. Il sert comme officier du génie " +
            "dans l'armée de Napoléon. Il est blessé le 30 mars 1814 en défendant Paris. Il " +
            "s'installe ensuite dans le Royaume des Pays-Bas de l'époque et en devient " +
            'citoyen en 1816. La Belgique n\'existe qu\'à partir de 1830. C\'est là qu\'il publie, ' +
            "en 1822, la démonstration par les sphères inscrites que tu viens d'étudier. Plus tard, il " +
            "enseigne l'exploitation des mines à l'Université de Liège (1825). Puis il enseigne " +
            "la physique et l'astronomie à Namur. Son ami de jeunesse Adolphe Quételet, " +
            "rencontré au lycée de Gand, fonde l'Observatoire royal de Belgique. Il devient aussi un " +
            "pionnier de la statistique appliquée aux populations humaines. C'est lui qui " +
            "invente l'indice de masse corporelle (IMC), encore utilisé aujourd'hui en " +
            'médecine. Deux parcours très différents, réunis dans un seul théorème. Les ' +
            'manuels francophones le surnomment encore « le théorème belge ».',
          image: {
            src: '/images/historique/quetelet-coniques.jpg',
            alt: "Portrait d'Adolphe Quételet",
            caption:
              'Adolphe Quételet (1796–1874), gravure de Joseph-Arnold Demannez — co-auteur du ' +
              'théorème avec Germinal Dandelin, dont aucun portrait librement réutilisable ' +
              "n'a pu être trouvé.",
          },
        },
        {
          kind: 'application',
          titre: "Lire la forme d'une orbite sur son excentricité",
          illustrations: [
            {
              kind: 'categoricalBarChart',
              orientation: 'horizontal',
              bars: [
                { label: 'Vénus', value: 0.007, valueLabel: '0,007' },
                { label: 'Terre', value: 0.017, valueLabel: '0,017' },
                { label: 'Mars', value: 0.093, valueLabel: '0,093' },
                { label: 'Mercure', value: 0.206, valueLabel: '0,206' },
                { label: 'Halley', value: 0.967, valueLabel: '0,967', tone: 'good' },
              ],
              maxValue: 1,
              caption:
                "Excentricité de l'orbite de quatre planètes et de la comète de Halley. " +
                "Les planètes ont une orbite presque ronde (e proche de 0). " +
                "La comète a une orbite très allongée (e proche de 1).",
            },
          ],
          text: R`Les planètes et les comètes tournent autour du Soleil sur des ellipses, et le Soleil est à un foyer. L'excentricité $e=\frac{c}{a}$ dit si l'orbite est presque ronde ($e$ proche de $0$) ou très allongée ($e$ proche de $1$). L'orbite de la Terre a $e\approx0{,}017$ et $a\approx149{,}6$ millions de km. Le Soleil est donc à $c=ea\approx2{,}5$ millions de km du centre. La distance de la Terre au Soleil va de $a-c\approx147{,}1$ à $a+c\approx152{,}1$ millions de km. Pourtant, $\frac{b}{a}=\sqrt{1-e^2}\approx0{,}9999$ : dessinée à l'échelle, cette orbite ressemble à un cercle ! La comète de Halley, elle, a $e\approx0{,}967$ : son ellipse est très allongée. Elle revient près du Soleil environ tous les 76 ans. **Isaac Newton** (1642–1727) a expliqué ces orbites par sa loi de la gravitation, publiée en 1687.`,
          domaines: ['Astronomie'],
        },
        {
          kind: 'entrainement',
          title: "Équation d'une conique depuis ses caractéristiques",
          generatorId: '6gen59',
          description: [
            "Passe des éléments d'une conique à son équation réduite : sommets, foyers, asymptotes, excentricité ou distance des directrices. Cela vaut pour une ellipse, une hyperbole ou une parabole.",
          ],
          chantier: '6e-6h',
          whereLabel: "6e (6h) → « 59. Équation d'une conique depuis ses caractéristiques »",
        },
        {
          kind: 'entrainement',
          title: 'Équation depuis foyer, directrice et excentricité',
          generatorId: '6gen135',
          description: [
            "À partir d'un foyer, d'une directrice et de l'excentricité, décide de la nature de la conique. Établis son équation par |PF| = e·dist(P ; d). Trouve enfin son sommet entre F et d.",
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 135. Équation depuis foyer, directrice et excentricité »',
        },
        {
          kind: 'historique',
          titre: 'Foyer et directrice : une idée très ancienne',
          text: R`Le mot « foyer » traduit le latin **focus**, qui veut dire « feu ». Un miroir parabolique tourné vers le Soleil allume un feu en ce point. C'est **Kepler** qui donne ce nom au point, en 1604. La propriété foyer-directrice, elle, est bien plus ancienne. **Pappus d'Alexandrie** l'écrit vers l'an 300, et elle était sans doute connue avant lui. Au XVIIᵉ siècle, **Philippe de La Hire** (1640–1718) bâtit ses traités sur les coniques à partir de ces définitions par des distances. Ce sont celles de ce chapitre : une somme, une différence, ou un foyer et une directrice.`,
        },
      ],
    },
    {
      id: 'reduire-equation',
      number: 5,
      title: "Réduire l'équation d'une conique",
      kicker: "Compléter les carrés, puis translater l'origine : la conique se lit d'un coup d'œil.",
      titreCourt: 'Réduire une équation',
      partie: 'Un seul nombre e',
      essentiel: [
        R`Réduire une équation sans terme en $xy$ : compléter les carrés, puis translater l'origine au centre (ou au sommet). Un seul carré → parabole $(y-k)^2=2p(x-h)$.`,
        R`Une équation du second degré n'est pas toujours une conique. Elle peut décrire un **point**, l'**ensemble vide** ou **deux droites** (cas dégénérés).`,
      ],
      enTroisPhrases: [
        R`Réduire une équation, c'est l'écrire dans un repère adapté à la conique.`,
        R`Sans terme en $xy$, complète les carrés, puis déplace l'origine au centre ou au sommet.`,
        R`Un côté droit nul ou du mauvais signe donne un cas dégénéré : un point, le vide ou deux droites.`,
      ],
      cartes: [
        { question: R`Que décrit $(x-1)^2+4(y+2)^2=0$ ?`, reponse: R`Le seul point $(1\,;-2)$ : une somme de carrés positifs n'est nulle que si chaque carré l'est.` },
        { question: R`Sommet, foyer et directrice de $(y-2)^2=8(x-3)$ ?`, reponse: R`$2p=8$, $p=4$ : sommet $(3\,;2)$, foyer $(5\,;2)$, directrice $x=1$.` },
        { question: R`Que décrit l'équation $x^2+4y^2-6x-7=0$ ?`, reponse: R`$(x-3)^2+4y^2=16$, soit $\dfrac{(x-3)^2}{16}+\dfrac{y^2}{4}=1$ : une ellipse de centre $(3\,;0)$, avec $a=4$ et $b=2$.` },
      ],
      origineCartes: ['excentricite:2', 'excentricite:3', null],
      origineBlocs: ['excentricite:2', 'excentricite:23', 'excentricite:24', 'excentricite:25', 'excentricite:26', 'excentricite:27', 'excentricite:28', 'excentricite:29', 'excentricite:30', 'excentricite:31', 'excentricite:32', 'excentricite:33', 'excentricite:34', 'excentricite:35', 'excentricite:36', 'excentricite:37', 'excentricite:38', 'excentricite:39', 'excentricite:40', 'excentricite:41', 'excentricite:42', 'excentricite:44', null],
      blocks: [
        { kind: 'video', title: "Excentricité (3/3) : réduire l'équation d'une conique par translation", youtubeId: '8-PZoz8OWzM' },
        { kind: 'subheading', text: "Réduire l'équation d'une conique" },
        {
          kind: 'para',
          text:
            R`Les points [[#caracteriser-parabole..#caracteriser-hyperbole]] supposent un repère **adapté** à la conique. Pour une conique centrée, les axes du repère sont ses axes de symétrie et l'origine est au centre. Pour la parabole, un axe est son axe de symétrie et l'origine est le sommet. Dans n'importe quel repère, l'équation prend la forme générale $mx^2+ny^2+qxy+rx+sy+t=0$. Là, difficile d'y lire directement la nature et les caractéristiques de la conique !`,
        },
        {
          kind: 'methode',
          label: "Méthode — réduction de l'équation d'une conique",
          items: [
            R`Passer du repère de départ à un repère adapté, ça s'appelle **réduire** l'équation de la conique. Ici, on se limite à une simple **translation** : les nouveaux axes sont parallèles aux anciens, dans le même sens. Ça suffit dès que l'équation ne contient pas de terme en $xy$.`,
            R`(1) Regroupe les termes en $x$ d'un côté, ceux en $y$ de l'autre. (2) Complète chaque groupe qui contient un carré en un **carré parfait**. Pour cela, ajoute la même quantité des deux côtés de l'égalité. (3) Factorise. (4) Regarde le côté droit. **Deux carrés** et un côté droit non nul : divise pour ramener le côté droit à 1 (attention à son signe). **Un seul carré** : isole-le pour obtenir $(y-k)^2=2p(x-h)$ ou $(x-h)^2=2p(y-k)$ (avec un signe). **Côté droit nul ou de signe impossible** : c'est un cas dégénéré. (5) Lis la translation $(x'\,;y')$ et identifie la conique.`,
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — 16x² − 36y² + 80x + 252y − 197 = 0',
          blocks: [
            { kind: 'para', text: "**1) Transformation de l'équation.**" },
            { kind: 'para', text: R`$16x^2 - 36y^2 + 80x + 252y - 197$ $= 0$` },
            { kind: 'para', text: R`$\iff (16x^2 + 80x) - (36y^2 - 252y)$ $= 197$` },
            { kind: 'para', text: R`$\iff (16x^2+80x+100)$ $-\,(36y^2-252y+441)$ $= 197+100-441$` },
            { kind: 'para', text: R`car $16x^2+80x+100 = (4x+10)^2$ et $36y^2-252y+441 = (6y-21)^2$ :` },
            { kind: 'para', text: R`$\iff (4x+10)^2 - (6y-21)^2 = -144$` },
            { kind: 'para', text: R`$\iff 16\left(x+\dfrac{5}{2}\right)^2 - 36\left(y-\dfrac{7}{2}\right)^2$ $= -144$` },
            { kind: 'para', text: R`$\iff -\dfrac{\left(x+\frac{5}{2}\right)^2}{9} + \dfrac{\left(y-\frac{7}{2}\right)^2}{4} = 1$` },
            {
              kind: 'para',
              text:
                R`**2) Changement de repère.** On passe du repère $R_1$ d'origine $O(0\,;0)$ à un repère $R_2$ d'origine $O'\left(-\frac{5}{2}\,;\frac{7}{2}\right)$. C'est une translation de vecteur $\overrightarrow{OO'}$. Les coordonnées $(x'\,;y')$ d'un point dans le nouveau repère sont : $x' = x+\dfrac{5}{2}$ et $y' = y-\dfrac{7}{2}$.`,
            },
            { kind: 'para', text: R`**3) Équation de la conique dans le repère** $R_2$ : $\dfrac{y'^2}{4} - \dfrac{x'^2}{9} = 1$.` },
            {
              kind: 'para',
              text:
                R`**4) Nature.** C'est une **hyperbole**. Son axe focal est l'axe des **ordonnées** du repère $R_2$, car c'est le carré en $y'$ qui est positif. On lit $a=2$, $b=3$, et $c = \sqrt{a^2+b^2} = \sqrt{4+9} = \sqrt{13}$.`,
            },
          ],
        },
        {
          kind: 'featureTable',
          headers: ['Dans le repère R₂', 'Dans le repère R₁ (donné)'],
          rows: [
            ["hyperbole centrée à l'origine, axe focal = axe des ordonnées", R`hyperbole centrée en $O'\left(-\frac{5}{2}\,;\frac{7}{2}\right)$, axe focal $x=-\frac{5}{2}$, axe non focal $y=\frac{7}{2}$`],
            [R`$a=2$, $b=3$, $c=\sqrt{13}$`, R`$a=2$, $b=3$, $c=\sqrt{13}$`],
            [R`foyers $F(0\,;\sqrt{13})$ et $F'(0\,;-\sqrt{13})$`, R`foyers $F\left(-\frac{5}{2}\,;\frac{7}{2}+\sqrt{13}\right)$ et $F'\left(-\frac{5}{2}\,;\frac{7}{2}-\sqrt{13}\right)$`],
            [R`directrices $y' = \pm\dfrac{4\sqrt{13}}{13}$`, R`directrices $y = \dfrac{7}{2} \pm \dfrac{4\sqrt{13}}{13}$`],
            [R`excentricité $e=\dfrac{\sqrt{13}}{2}$`, R`excentricité $e=\dfrac{\sqrt{13}}{2}$`],
            [R`sommets $S(0\,;2)$ et $S'(0\,;-2)$`, R`sommets $S\left(-\frac{5}{2}\,;\frac{11}{2}\right)$ et $S'\left(-\frac{5}{2}\,;\frac{3}{2}\right)$`],
            [R`asymptotes $y' = \pm\dfrac{2}{3}x'$`, R`asymptotes $y = \dfrac{2}{3}x+\dfrac{31}{6}$ et $y=-\dfrac{2}{3}x+\dfrac{11}{6}$`],
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'vectorPlane',
            xMin: -8, xMax: 3, yMin: -1.65625, yMax: 8.65625,
            curves: [
              { fn: (x) => 3.5 + 2 * r(1 + ((x + 2.5) * (x + 2.5)) / 9), tone: 'accent' },
              { fn: (x) => 3.5 - 2 * r(1 + ((x + 2.5) * (x + 2.5)) / 9), tone: 'accent' },
            ],
            vectors: [
              { from: { x: -8, y: 3.5 }, to: { x: 3, y: 3.5 }, tone: 'ink', dashed: true, arrow: false },
              // axe x' = −2,5 en quatre morceaux : les trous (invisibles dans un pointillé) laissent la place aux étiquettes S', O', S
              { from: { x: -2.5, y: -1.65625 }, to: { x: -2.5, y: 0.85 }, tone: 'ink', dashed: true, arrow: false },
              { from: { x: -2.5, y: 1.32 }, to: { x: -2.5, y: 3.8 }, tone: 'ink', dashed: true, arrow: false },
              { from: { x: -2.5, y: 4.26 }, to: { x: -2.5, y: 5.8 }, tone: 'ink', dashed: true, arrow: false },
              { from: { x: -2.5, y: 6.26 }, to: { x: -2.5, y: 8.65625 }, tone: 'ink', dashed: true, arrow: false },
              { from: { x: -8, y: -1 / 6 }, to: { x: 3, y: 43 / 6 }, tone: 'faint', dashed: true, arrow: false },
              { from: { x: -8, y: 43 / 6 }, to: { x: 3, y: -1 / 6 }, tone: 'faint', dashed: true, arrow: false },
            ],
            points: [
              { x: -2.5, y: 3.5, label: "O'", tone: 'ink', labelPos: 'above' },
              { x: -2.5, y: 5.5, label: 'S', tone: 'accent', labelPos: 'above' },
              { x: -2.5, y: 1.5, label: "S'", tone: 'accent', labelPos: 'below' },
              { x: -2.5, y: 3.5 + Math.sqrt(13), label: 'F', tone: 'good', labelPos: 'right' },
              { x: -2.5, y: 3.5 - Math.sqrt(13), label: "F'", tone: 'good', labelPos: 'right' },
            ],
            caption:
              R`La conique $16x^2-36y^2+80x+252y-197=0$ dans le repère donné $R_1$. C'est une hyperbole de centre $O'\left(-\frac{5}{2}\,;\frac{7}{2}\right)$, de sommets $S\left(-\frac{5}{2}\,;\frac{11}{2}\right)$ et $S'\left(-\frac{5}{2}\,;\frac{3}{2}\right)$. Ses foyers $F$ et $F'$ sont à la distance $\sqrt{13}$ du centre. Les axes translatés $x'$ et $y'$ et les asymptotes sont en pointillé.`,
          },
        },
        {
          kind: 'atelier',
          tag: 'reduire-translation-widget',
          label: 'Manipule toi-même : réduire par translation',
          caption:
            'Règle m, n, r, s et t. La méthode ci-dessus s’affiche pas à pas, en valeurs exactes. La conique est tracée avec les axes translatés x′ et y′. Pars de l’exemple du cours, puis fais varier t : un point, le vide ou deux droites apparaissent. Le bouton choisit t pour que le côté droit soit nul. Mets m ou n à 0 : tu obtiens une parabole.',
        },
        {
          kind: 'piege',
          label: 'Un terme en xy interdit la simple translation',
          text:
            R`Un terme en $xy$ dans l'équation a un sens précis. Les axes de symétrie de la conique **ne sont pas parallèles** aux axes du repère ! Une simple translation ne suffit alors plus : il faudrait en plus une rotation. Vérifie donc l'absence de terme en $xy$ **avant** de compléter les carrés. C'est le tout premier réflexe.`,
        },
        {
          kind: 'piege',
          label: "Le signe du second membre décide de l'axe focal",
          text:
            R`Après complétion des carrés, l'exemple donne $16\left(x+\frac{5}{2}\right)^2 - 36\left(y-\frac{7}{2}\right)^2 = -144$. En divisant par $-144$ (un nombre **négatif**), les deux signes s'inversent ! C'est le carré en $y$ qui devient positif : l'axe focal est donc **vertical**. Diviser sans faire attention au signe te fait écrire $\frac{x'^2}{9} - \frac{y'^2}{4} = 1$ : une hyperbole d'axe focal horizontal. Toutes les caractéristiques qui suivent deviennent alors fausses.`,
        },
        {
          kind: 'astuce',
          label: 'Vérifier la réduction en testant un sommet',
          text:
            R`Une fois les sommets calculés dans $R_1$ (ici $S\left(-\frac{5}{2}\,;\frac{11}{2}\right)$), substitue-les dans l'équation générale de départ : $16\cdot\frac{25}{4}-36\cdot\frac{121}{4}+80\cdot\left(-\frac{5}{2}\right)$ $+252\cdot\frac{11}{2}-197$ vaut $100-1089-200+1386-197 = 0$ ✓. Un contrôle de 10 secondes qui attrape toute erreur de complétion de carré ou de signe !`,
        },
        { kind: 'subheading', text: 'Réduire l’équation d’une parabole' },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — y² − 4y − 8x + 28 = 0',
          blocks: [
            { kind: 'para', text: R`**1) Un seul carré** (en $y$), $x$ au premier degré : c'est une parabole d'axe focal horizontal. On complète le carré en $y$ : $y^2-4y+4 = 8x-28+4 \iff (y-2)^2$ $= 8x-24 \iff (y-2)^2 = 8(x-3)$.` },
            { kind: 'para', text: R`**2) Changement de repère** : origine $O'(3\,;2)$, $x'=x-3$, $y'=y-2$ ; l'équation devient $y'^2=8x'$, de la forme $y'^2=2px'$ avec $2p=8$, donc $p=4$.` },
            { kind: 'para', text: R`**3) Éléments dans** $R_1$. Sommet $S(3\,;2)$, axe focal $y=2$, ouverture vers les $x$ positifs (coefficient positif). Le foyer est à $\frac{p}{2}=2$ du sommet : $F(5\,;2)$. La directrice est à $2$ de l'autre côté : $d\equiv x=1$.` },
            { kind: 'para', text: R`**4) Contrôle** : le point $(5\,;-2)$ est sur la courbe ($(-4)^2=16=8\cdot2$ ✓). Sa distance au foyer $F(5\,;2)$ vaut $4$. Sa distance à la directrice vaut $5-1=4$ ✓.` },
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'vectorPlane',
            xMin: -1, xMax: 9, yMin: -2.6875, yMax: 6.6875,
            curvesOfY: [{ fn: (y) => 3 + ((y - 2) * (y - 2)) / 8, tone: 'accent' }],
            vectors: [
              { from: { x: 1, y: -2.6875 }, to: { x: 1, y: 6.6875 }, tone: 'ink', dashed: true, arrow: false },
              { from: { x: 5, y: -2 }, to: { x: 5, y: 2 }, tone: 'accent', dashed: true, arrow: false },
              { from: { x: 5, y: -2 }, to: { x: 1, y: -2 }, tone: 'accent', dashed: true, arrow: false },
            ],
            points: [
              { x: 3, y: 2, label: 'S', tone: 'ink', labelPos: 'left' },
              { x: 5, y: 2, label: 'F', tone: 'good', labelPos: 'above' },
              { x: 5, y: -2, label: 'P', tone: 'ink', labelPos: 'right' },
              { x: 1, y: 6, label: 'd', tone: 'ink', node: false, labelPos: 'left' },
            ],
            caption: R`La parabole $(y-2)^2=8(x-3)$ : sommet $S(3\,;2)$, foyer $F(5\,;2)$, directrice $d\equiv x=1$, axe focal $y=2$. Pour $P(5\,;-2)$ : $|PF|=\text{dist}(P\,;d)=4$.`,
          },
        },
        {
          kind: 'piege',
          label: 'Factoriser avant de lire le sommet, et lire p, pas 2p',
          text:
            R`Deux erreurs guettent la parabole décentrée. (1) Lire le sommet directement sur $(y-2)^2=8x-24$. Il faut d'abord **factoriser** le côté droit : $8x-24=8(x-3)$. Le sommet est $(3\,;2)$, pas $(24\,;2)$ ni $(-24\,;2)$. (2) Prendre $p=8$ : le coefficient $8$ vaut $2p$, donc $p=4$, et le foyer est à $\frac{p}{2}=2$ du sommet. Avec $p=8$, on placerait $F(7\,;2)$ et $d\equiv x=-1$ : le contrôle $|PF|=\text{dist}(P\,;d)$ échoue aussitôt.`,
        },
        { kind: 'subheading', text: 'Quand la réduction ne donne pas de conique : les cas dégénérés' },
        {
          kind: 'para',
          text:
            R`Après la complétion des carrés, la dernière étape peut échouer. Le côté droit est **nul**, ou il a le **mauvais signe**. L'équation décrit alors un objet plus simple qu'une conique : on parle de **conique dégénérée**. Ces cas apparaissent exactement à l'étape (4) de la méthode.`,
        },
        {
          kind: 'definition',
          label: 'Les cas dégénérés',
          items: [
            R`**Deux carrés de même signe, côté droit nul** : $\alpha X^2+\beta Y^2=0$ avec $\alpha,\beta>0$ décrit **un seul point**, le centre ($X=Y=0$). Exemple : $4x^2+9y^2=0$ n'a que la solution $(0\,;0)$.`,
            R`**Deux carrés de même signe, côté droit du signe opposé** : $\alpha X^2+\beta Y^2=-\gamma$ avec $\alpha,\beta,\gamma>0$ décrit l'**ensemble vide**. Exemple : $3x^2+5y^2=-15$ (le côté gauche est positif).`,
            R`**Deux carrés de signes opposés, côté droit nul** : $\alpha X^2-\beta Y^2=0$ décrit **deux droites sécantes** (qui se coupent) au centre, $Y=\pm\sqrt{\frac{\alpha}{\beta}}\,X$. Exemple : $x^2-y^2=0 \iff (x-y)(x+y)=0$, les droites $y=x$ et $y=-x$ — les asymptotes d'une hyperbole « écrasée ».`,
            R`**Un seul carré, l'autre variable absente** : $Y^2=\gamma$ décrit **deux droites parallèles** si $\gamma>0$ ($Y=\pm\sqrt{\gamma}$). Elle décrit **une droite** si $\gamma=0$, et l'**ensemble vide** si $\gamma<0$.`,
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — trois équations qui ne sont pas des coniques',
          blocks: [
            { kind: 'para', text: R`**a)** $x^2+4y^2-2x+16y+17 =0$ $\iff (x-1)^2+4(y+2)^2$ $= -17+1+16 = 0$ : une somme de carrés nulle, donc $x=1$ et $y=-2$ — c'est le **point** $(1\,;-2)$.` },
            { kind: 'para', text: R`**b)** $x^2+4y^2-2x+16y+20 =0$ $\iff (x-1)^2+4(y+2)^2 = -3$ : le côté gauche est positif, l'ensemble est **vide**.` },
            { kind: 'para', text: R`**c)** $x^2-4y^2-2x+1=0$ $\iff (x-1)^2=4y^2$ $\iff x-1=2y$ ou $x-1=-2y$ : **deux droites sécantes** en $(1\,;0)$, $y=\frac{x-1}{2}$ et $y=-\frac{x-1}{2}$.` },
          ],
        },
        {
          kind: 'piege',
          label: 'Diviser par zéro, ou par un nombre du mauvais signe',
          text:
            R`Face à $(x-1)^2+4(y+2)^2=0$, « diviser pour ramener à 1 » est impossible : il n'y a ni ellipse ni demi-axes, seulement un point. Face à $(x-1)^2+4(y+2)^2=-3$, diviser par $-3$ donnerait deux dénominateurs négatifs : $\frac{(x-1)^2}{-3}+\frac{(y+2)^2}{-3/4}=1$. Or aucune ellipse n'a de « demi-axe » imaginaire : l'ensemble est vide. Regarde toujours le **signe du côté droit** avant de conclure.`,
        },
        {
          kind: 'astuce',
          label: 'Une racine isolée ne décrit qu’une demi-conique',
          text:
            R`Résoudre l'équation d'une conique en $y$ donne en général **deux** fonctions, $y=k+\ldots$ et $y=k-\ldots$ (points [[#caracteriser-parabole..#caracteriser-hyperbole]]). Une équation où la racine est isolée avec un **seul** signe ne décrit que la moitié de la conique. Exemple : $y=-4-\frac{1}{3}\sqrt{36-(x-2)^2}$ décrit la moitié $y\leq-4$ de l'ellipse $\frac{(x-2)^2}{36}+\frac{(y+4)^2}{4}=1$. Pour identifier la courbe, isole la racine. Élève au carré **en notant la condition de signe** ($y+4\leq0$), puis réduis. La réponse est « la demi-ellipse située sous la droite $y=-4$ », pas « l'ellipse ».`,
        },
        {
          kind: 'entrainement',
          title: 'Réduire par translation et donner tous les éléments',
          generatorId: '6gen134',
          description: [
            "Complète les carrés et écris l'équation réduite dans le repère translaté. Identifie la conique. Donne ensuite ses sommets, foyers, directrices ou asymptotes dans le repère de départ, parabole décentrée comprise.",
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 134. Réduire par translation et donner tous les éléments »',
        },
        {
          kind: 'historique',
          titre: 'Des courbes qui deviennent des équations',
          text: R`En 1637, le philosophe et mathématicien français **René Descartes** (1596–1650) publie « La Géométrie ». Il y repère chaque point par deux nombres, et il décrit une courbe par une équation entre ces nombres. Pierre de Fermat a la même idée à la même époque. Les coniques deviennent alors les courbes dont l'équation est du second degré, comme $mx^2+ny^2+rx+sy+t=0$. Choisir le repère où l'équation est la plus simple, comme dans ce point, prolonge cette idée.`,
        },
      ],
    },
    {
      id: 'airefocale',
      number: 6,
      title: 'Aire, rayons focaux et excentricité',
      kicker: 'Exploiter les distances aux foyers sans repasser par une équation.',
      titreCourt: 'Rayons focaux et aire',
      partie: 'Un seul nombre e',
      essentiel: [
        R`Rayons focaux d'un point $P(x\,;y)$ de l'ellipse : $|PF|=a-ex$ et $|PF'|=a+ex$ ($F(c\,;0)$, $e=\frac{c}{a}$), donc $a-c\leq|PF|\leq a+c$ ; avec un rapport $k=\frac{|PF|}{|PF'|}$ : $|PF'|=\dfrac{2a}{k+1}$, $|PF|=\dfrac{2ak}{k+1}$.`,
        R`Aire du triangle focal : loi des cosinus avec $|FF'|^2=4c^2$, puis $\frac{1}{2}|PF|\,|PF'|\sin\theta$ — ou directement $\text{aire}=b^2\tan\frac{\theta}{2}$, où $\theta=\widehat{FPF'}$.`,
        R`Une condition géométrique se traduit en une relation entre $a$, $b$, $c$, puis en $e=\frac{c}{a}$ ; une ellipse a toujours $0<e<1$.`,
      ],
      enTroisPhrases: [
        'On calcule les distances d\'un point de l\'ellipse aux deux foyers.',
        'Pour un point $P(x\\,;y)$ de l\'ellipse : $|PF|=a-ex$ et $|PF\'|=a+ex$.',
        'L\'aire du triangle focal vaut $b^2\\tan\\frac{\\theta}{2}$, avec $\\theta$ l\'angle en $P$.',
      ],
      cartes: [
        { question: R`Ellipse $\dfrac{x^2}{25}+\dfrac{y^2}{16}=1$ : entre quelles valeurs varie $|PF|$ ?`, reponse: R`Entre $a-c=2$ (sommet le plus proche de $F$) et $a+c=8$.` },
        { question: R`Périhélie $2$ UA, aphélie $8$ UA : demi-grand axe et excentricité de l'orbite ?`, reponse: R`$a=\frac{2+8}{2}=5$, $c=\frac{8-2}{2}=3$, $e=\frac{3}{5}$ — le Soleil est à un foyer, pas au centre.` },
        { question: R`Aire du triangle $FPF'$ quand l'angle en $P$ est droit, pour $b=4$ ?`, reponse: R`$b^2\tan 45^\circ=16$.` },
        { question: R`Quelle excentricité si l'angle $\widehat{FBF'}$ est droit ($B$ sommet de l'axe non focal) ?`, reponse: R`$a^2=2c^2$, donc $e=\dfrac{\sqrt{2}}{2}$.` },
      ],
      blocks: [
        { kind: 'video', title: "Aire et rayons focaux (1/2) : l'aire du triangle FPF'", youtubeId: 'oOk45q1kWKw' },
        { kind: 'video', title: "Aire et rayons focaux (2/2) : l'excentricité à partir d'une condition géométrique", youtubeId: 'fHReGue2Rbc' },
        {
          kind: 'para',
          text:
            "Les points [[#caracteriser-parabole..#reduire-equation]] t'ont fait produire des équations. Ce point fait l'inverse. Il utilise les propriétés **métriques** de l'ellipse, celles qui parlent de longueurs. Ce sont les distances aux foyers, appelées **rayons focaux**, et l'excentricité. On ne repasse pas par une équation cartésienne.",
        },
        { kind: 'subheading', text: 'A. Rayons focaux et aire du triangle foyer-point-foyer' },
        {
          kind: 'definition',
          label: 'Définition — rayons focaux',
          items: [
            R`Prends un point $P$ d'une ellipse de foyers $F$ et $F'$. Les distances $|PF|$ et $|PF'|$ sont les **rayons focaux** de $P$. La propriété caractéristique de l'ellipse s'écrit alors : $|PF| + |PF'| = 2a$ pour tout point $P$ de l'ellipse.`,
          ],
        },
        {
          kind: 'exempleLibre',
          label: "Démonstration — les rayons focaux en fonction de l'abscisse",
          blocks: [
            { kind: 'para', text: R`Soit $P(x\,;y)$ un point de l'ellipse $\dfrac{x^2}{a^2}+\dfrac{y^2}{b^2}=1$, de foyers $F(c\,;0)$ et $F'(-c\,;0)$, avec $b^2=a^2-c^2$ et $e=\frac{c}{a}$.` },
            { kind: 'para', text: R`**On remplace** $y^2$ grâce à l'équation : $y^2 =b^2\left(1-\frac{x^2}{a^2}\right)$ $=(a^2-c^2)-\frac{(a^2-c^2)x^2}{a^2}$.` },
            { kind: 'para', text: R`**Carré du rayon focal** : $|PF|^2 =(x-c)^2+y^2$ $=x^2-2cx+c^2+a^2-c^2-x^2+\frac{c^2x^2}{a^2}$ $=a^2-2cx+\frac{c^2x^2}{a^2} =\left(a-\frac{c}{a}x\right)^2$.` },
            { kind: 'para', text: R`**Signe** : $|x|\leq a$ et $c<a$, donc $\frac{c}{a}x\leq c<a$ et $a-\frac{c}{a}x>0$. D'où $|PF|=a-\dfrac{c}{a}x=a-ex$, puis $|PF'|=2a-|PF|=a+ex$.` },
            { kind: 'para', text: R`**Bornes** : quand $x$ parcourt $[-a\,;a]$, $a-ex$ décroît de $a+c$ à $a-c$ : $a-c\leq|PF|\leq a+c$. Le minimum est atteint au sommet $(a\,;0)$, le plus proche de $F$, le maximum au sommet $(-a\,;0)$.` },
          ],
        },
        {
          kind: 'astuce',
          label: "Et pour l'hyperbole ?",
          text:
            R`Le même calcul, avec $b^2=c^2-a^2$, donne $|PF|^2=\left(\frac{c}{a}x-a\right)^2$, donc $|PF|=|ex-a|$ et $|PF'|=|ex+a|$. Sur la branche de droite ($x\geq a$) : $|PF|=ex-a$ et $|PF'|=ex+a$ — leur différence vaut bien $2a$.`,
        },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — une orbite de périhélie 2 UA et d’aphélie 8 UA',
          blocks: [
            { kind: 'para', text: R`Une planète tourne autour du Soleil sur une ellipse dont le Soleil occupe un **foyer**. Sa plus petite distance au Soleil (périhélie) vaut $2$ UA, sa plus grande (aphélie) $8$ UA. Détermine $a$, $c$, $e$, $b$ et une équation de l'orbite.` },
            { kind: 'para', text: R`**Rayons focaux extrêmes** : périhélie $=a-c=2$ et aphélie $=a+c=8$. En additionnant : $2a=10$, $a=5$ ; en soustrayant : $2c=6$, $c=3$.` },
            { kind: 'para', text: R`**Excentricité et petit axe** : $e=\frac{c}{a}=\frac{3}{5}$ ; $b^2=a^2-c^2=16$, $b=4$.` },
            { kind: 'para', text: R`**Équation** (centre à l'origine, Soleil en $F(3\,;0)$) : $\dfrac{x^2}{25}+\dfrac{y^2}{16}=1$. Le Soleil n'est pas au centre de l'orbite : il est à $3$ UA du centre.` },
          ],
        },
        {
          kind: 'methode',
          label: "Méthode — aire du triangle FPF′ en 3 étapes",
          items: [
            R`(1) **Rayons focaux.** Si l'énoncé donne le rapport $k = \frac{|PF|}{|PF'|}$, résous le système formé par $|PF|+|PF'|=2a$ et $|PF|=k\cdot|PF'|$ : $|PF'| = \dfrac{2a}{k+1}$ et $|PF| = \dfrac{2ak}{k+1}$.`,
            R`(2) **Angle au sommet** $P$ : utilise la loi des cosinus dans le triangle $FPF'$. Son troisième côté est $|FF'|=2c$ : $\cos(\widehat{FPF'})$ $= \dfrac{|PF|^2+|PF'|^2-4c^2}{2\cdot|PF|\cdot|PF'|}$ avec $c^2=a^2-b^2$.`,
            R`(3) **Aire**, par la formule du sinus : $\text{aire} = \dfrac{1}{2}\cdot|PF|\cdot|PF'|\cdot\sin(\widehat{FPF'})$ avec $\sin = \sqrt{1-\cos^2}$.`,
          ],
        },
        {
          kind: 'exempleLibre',
          label: "Exemple résolu — ellipse x²⁄25 + y²⁄16 = 1, point P tel que |PF| = 2·|PF′|",
          blocks: [
            {
              kind: 'para',
              text: R`Données : $a=5$, $b=4$, donc $c^2=a^2-b^2=25-16=9$ (et $c=3$, $|FF'|=6$). Rapport $k=2$.`,
            },
            {
              kind: 'para',
              text:
                R`**(1) Rayons focaux** — système $\{|PF|+|PF'|=10 \; ; \; |PF|=2|PF'|\}$ : $3\cdot|PF'|=10 \implies |PF'|=\dfrac{10}{3}$ et $|PF|=\dfrac{20}{3}$. Contrôle : la somme vaut $\frac{30}{3}=10=2a$ ✓, le rapport vaut bien $2$ ✓, et $|PF|$ est bien dans $[a-c\,;a+c]=[2\,;8]$ ✓.`,
            },
            {
              kind: 'para',
              text:
                R`**(2) Angle** — loi des cosinus, avec $4c^2=36$ : $\cos(\widehat{FPF'}) = \dfrac{\frac{400}{9}+\frac{100}{9}-36}{2\cdot\frac{20}{3}\cdot\frac{10}{3}}$ $= \dfrac{\frac{176}{9}}{\frac{400}{9}} = \dfrac{11}{25}$.`,
            },
            {
              kind: 'para',
              text: R`**(3) Aire** — d'abord le sinus : $\sin(\widehat{FPF'}) = \sqrt{1-\dfrac{121}{625}}$ $= \sqrt{\dfrac{504}{625}} = \dfrac{6\sqrt{14}}{25}$.`,
            },
            {
              kind: 'para',
              text: R`Puis l'aire : $\text{aire} = \dfrac{1}{2}\cdot\dfrac{20}{3}\cdot\dfrac{10}{3}\cdot\dfrac{6\sqrt{14}}{25} = \dfrac{1200\sqrt{14}}{450}$ $= \dfrac{8\sqrt{14}}{3} \approx 9{,}98$.`,
            },
            {
              kind: 'para',
              text:
                R`**Recoupement par la formule de Héron** (côtés $\frac{20}{3}$, $\frac{10}{3}$ et $6$, demi-périmètre $s=8$) : $\text{aire} = \sqrt{8\cdot\dfrac{4}{3}\cdot\dfrac{14}{3}\cdot 2} = \sqrt{\dfrac{896}{9}} = \dfrac{8\sqrt{14}}{3}$ ✓ — résultat identique.`,
            },
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'vectorPlane',
            xMin: -6.5, xMax: 6.5, yMin: -6.09375, yMax: 6.09375,
            curves: [
              { fn: (x) => 4 * r(1 - (x * x) / 25), tone: 'accent', xMin: -5, xMax: 5 },
              { fn: (x) => -4 * r(1 - (x * x) / 25), tone: 'accent', xMin: -5, xMax: 5 },
            ],
            vectors: [
              { from: { x: -25 / 9, y: (8 * Math.sqrt(14)) / 9 }, to: { x: 3, y: 0 }, tone: 'good', arrow: false },
              { from: { x: -25 / 9, y: (8 * Math.sqrt(14)) / 9 }, to: { x: -3, y: 0 }, tone: 'good', arrow: false },
              { from: { x: 3, y: 0 }, to: { x: -3, y: 0 }, tone: 'ink', arrow: false },
            ],
            angleArcs: [{ cx: -25 / 9, cy: (8 * Math.sqrt(14)) / 9, fromDeg: -93.8, toDeg: -29.9, radiusPx: 18, tone: 'accent' }],
            points: [
              { x: 3, y: 0, label: 'F', tone: 'good', labelPos: 'below' },
              { x: -3, y: 0, label: "F'", tone: 'good', labelPos: 'below' },
              { x: -25 / 9, y: (8 * Math.sqrt(14)) / 9, label: 'P', tone: 'ink', labelPos: 'above' },
            ],
            caption:
              R`Triangle $FPF'$ sur l'ellipse $\dfrac{x^2}{25}+\dfrac{y^2}{16}=1$, pour $|PF|=2|PF'|$ : $|PF'|=\dfrac{10}{3}$, $|PF|=\dfrac{20}{3}$, $|FF'|=6$, aire $= \dfrac{8\sqrt{14}}{3} \approx 9{,}98$.`,
          },
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — aire du triangle focal en fonction de b et de l’angle',
          blocks: [
            { kind: 'para', text: R`Notons $r_1=|PF|$, $r_2=|PF'|$ et $\theta=\widehat{FPF'}$, pour un point $P$ de l'ellipse non situé sur l'axe focal. On sait que $r_1+r_2=2a$ et $|FF'|=2c$.` },
            { kind: 'para', text: R`**Loi des cosinus** : $4c^2 =r_1^2+r_2^2-2r_1r_2\cos\theta$ $=(r_1+r_2)^2-2r_1r_2(1+\cos\theta)$ $=4a^2-2r_1r_2(1+\cos\theta)$.` },
            { kind: 'para', text: R`**On isole le produit** : $2r_1r_2(1+\cos\theta)=4(a^2-c^2)=4b^2$, donc $r_1r_2=\dfrac{2b^2}{1+\cos\theta}$.` },
            { kind: 'para', text: R`**Aire** : $\dfrac{1}{2}r_1r_2\sin\theta=\dfrac{b^2\sin\theta}{1+\cos\theta}$. Avec $\sin\theta=2\sin\frac{\theta}{2}\cos\frac{\theta}{2}$ et $1+\cos\theta=2\cos^2\frac{\theta}{2}$ : $\text{aire}=b^2\tan\dfrac{\theta}{2}$.` },
            { kind: 'para', text: R`**Recoupement sur l'exemple** : $b^2=16$, $\cos\theta=\frac{11}{25}$, $\sin\theta=\frac{6\sqrt{14}}{25}$, donc $\frac{\sin\theta}{1+\cos\theta}=\frac{6\sqrt{14}}{36}=\frac{\sqrt{14}}{6}$ et l'aire vaut $16\cdot\frac{\sqrt{14}}{6}=\frac{8\sqrt{14}}{3}$ ✓.` },
          ],
        },
        {
          kind: 'atelier',
          tag: 'triangle-focal-widget',
          label: 'Manipule toi-même : le triangle focal',
          caption:
            'Fais glisser P sur l’ellipse. Les rayons focaux donnés par la formule, $|PF|=a-ex_P$ et $|PF\'|=a+ex_P$, sont bien ceux qu’on mesure. Leur somme reste 2a. L’angle θ = F′PF et l’aire du triangle s’affichent. L’aire est calculée de trois façons : ½ · |PF| · |PF′| · sin θ, base × hauteur ÷ 2 et $b^2\\tan\\frac{\\theta}{2}$. En mode « Angle imposé », choisis θ. L’angle le plus grand est atteint aux sommets (0 ; ±b) : au-delà, aucun point P ne convient.',
        },
        {
          kind: 'piege',
          label: 'Croire que |PF| = |PF′| = a',
          text:
            R`L'égalité $|PF|=|PF'|=a$ n'est vraie que dans **un seul** cas : quand $P$ est un sommet de l'axe **non focal** ($P(0\,;\pm b)$). Pour tout autre point, les deux rayons focaux sont différents. Pour les retrouver séparément, résous le système $\{$somme$=2a$ ; rapport$=k\}$. Si tu connais l'abscisse, utilise plutôt les formules $a\mp ex$. La propriété $|PF|+|PF'|=2a$ est donc ta **porte d'entrée obligatoire** dans ce genre de problème.`,
        },
        {
          kind: 'astuce',
          label: "N'extrais jamais c, seul c² est nécessaire",
          text:
            R`La loi des cosinus n'utilise que $|FF'|^2=4c^2=4(a^2-b^2)$, jamais $c$ lui-même. Or ce nombre est souvent irrationnel (ex. $a=5$, $b=3 \to c=4$, mais $a=5$, $b=2 \to c=\sqrt{21}$). Garde $c^2$ entier tout du long : ton cosinus reste une fraction exacte. Seule l'aire finale, qui passe par un sinus, peut devenir irrationnelle.`,
        },
        {
          kind: 'piege',
          label: 'Un point P doit exister réellement',
          text:
            R`Quand $P$ parcourt l'ellipse, $|PF|$ ne prend que des valeurs dans $[a-c\,;a+c]$. Avec un rapport $k=\frac{|PF|}{|PF'|}\geq1$, il faut donc $\frac{2ak}{k+1}\leq a+c$, autrement dit $k\leq\dfrac{a+c}{a-c}=\dfrac{1+e}{1-e}$. Un rapport plus grand place $|PF|$ **hors** de l'intervalle. Le triangle $FPF'$ ne se referme plus, et le cosinus calculé sort de $[-1\,;1]$. Le calcul te donnerait un sinus impossible ! Vérifie toujours $a-c \leq |PF| \leq a+c$ avant de conclure.`,
        },
        { kind: 'subheading', text: "B. Excentricité à partir d'une condition géométrique" },
        {
          kind: 'para',
          text:
            R`Une condition géométrique sur une ellipse se traduit toujours en une équation reliant $a$, $b$ et $c$. Tu la résous ensuite en $e=\frac{c}{a}$. Le premier outil est le sens géométrique de la relation $a^2=b^2+c^2$ :`,
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — les sommets (0 ; ±b) sont à la distance a des foyers',
          blocks: [
            { kind: 'para', text: R`Soit $B(0\,;b)$, sommet de l'axe non focal de l'ellipse de foyers $F(c\,;0)$ et $F'(-c\,;0)$. $B$ est sur la médiatrice de $[FF']$, donc $|BF|=|BF'|$.` },
            { kind: 'para', text: R`$B$ est un point de l'ellipse : $|BF|+|BF'|=2a$. Les deux distances étant égales, $|BF|=|BF'|=a$.` },
            { kind: 'para', text: R`**Pythagore** dans le triangle $OBF$, rectangle en $O$ ($|OB|=b$, $|OF|=c$, $|BF|=a$) : $a^2=b^2+c^2$. Le demi-grand axe est l'hypoténuse d'un triangle rectangle dont les côtés de l'angle droit sont $b$ et $c$. C'est la relation $b^2=a^2-c^2$ vue au point [[#caracteriser-ellipse]].` },
          ],
        },
        {
          kind: 'para',
          text: 'Voici trois conditions classiques :',
        },
        {
          kind: 'exempleLibre',
          label: "Condition 1 — l'angle FBF′ est droit, B sommet de l'axe non focal",
          blocks: [
            {
              kind: 'para',
              text:
                R`On vient de voir que $|BF|=|BF'|=a$. Le triangle $FBF'$ est donc **rectangle isocèle** en $B$, et Pythagore donne :`,
            },
            { kind: 'para', text: R`$a^2+a^2 = (2c)^2 \iff 2a^2 =4c^2 \iff a^2$ $=2c^2$` },
            { kind: 'para', text: R`$\implies e^2 = \dfrac{c^2}{a^2} = \dfrac{1}{2} \implies e = \dfrac{\sqrt{2}}{2} \approx 0{,}707$` },
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'vectorPlane',
            xMin: -2.1333, xMax: 2.1333, yMin: -2, yMax: 2,
            curves: [
              { fn: (x) => r(1 - (x * x) / 2), tone: 'accent', xMin: -Math.SQRT2, xMax: Math.SQRT2 },
              { fn: (x) => -r(1 - (x * x) / 2), tone: 'accent', xMin: -Math.SQRT2, xMax: Math.SQRT2 },
            ],
            vectors: [
              { from: { x: 0, y: 1 }, to: { x: 1, y: 0 }, tone: 'accent', arrow: false },
              { from: { x: 0, y: 1 }, to: { x: -1, y: 0 }, tone: 'accent', arrow: false },
            ],
            rightAngleMarkers: [{ vertex: { x: 0, y: 1 }, arm1: { x: 1, y: 0 }, arm2: { x: -1, y: 0 } }],
            points: [
              { x: 1, y: 0, label: 'F', tone: 'good', labelPos: 'below' },
              { x: -1, y: 0, label: "F'", tone: 'good', labelPos: 'below' },
              { x: 0, y: 1, label: 'B', tone: 'ink', labelPos: 'above' },
            ],
            caption:
              R`Ellipse $\dfrac{x^2}{2}+y^2=1$ ($a=\sqrt{2}$, $b=1$, $c=1$) : depuis le sommet $B(0\,;1)$ de l'axe non focal, l'angle $FBF'$ est droit. $|BF|=|BF'|=a=\sqrt{2}$, $|FF'|=2$. Excentricité $e=\dfrac{\sqrt{2}}{2}$.`,
          },
        },
        {
          kind: 'exempleLibre',
          label: 'Condition 2 — un point de même abscisse que le foyer, et (OP) parallèle à (A′B)',
          blocks: [
            {
              kind: 'para',
              text:
                R`L'ellipse $\frac{x^2}{a^2}+\frac{y^2}{b^2}=1$ a pour foyer $F(c\,;0)$, pour sommets $A'(-a\,;0)$ et $B(0\,;b)$. Le point $P$ de l'ellipse d'abscisse $c$ et d'ordonnée positive est tel que $(OP)$ est parallèle à $(A'B)$. Quelle est l'excentricité ?`,
            },
            { kind: 'para', text: R`**Ordonnée de** $P$ : $\frac{c^2}{a^2}+\frac{y^2}{b^2} =1 \iff y^2$ $=b^2\cdot\frac{a^2-c^2}{a^2} =\frac{b^4}{a^2}$, donc $P\left(c\,;\frac{b^2}{a}\right)$.` },
            { kind: 'para', text: R`**Pentes** : $(OP)$ a pour pente $\dfrac{b^2/a}{c}=\dfrac{b^2}{ac}$ ; $(A'B)$ a pour pente $\dfrac{b-0}{0-(-a)}=\dfrac{b}{a}$.` },
            { kind: 'para', text: R`**Parallélisme** : $\dfrac{b^2}{ac}=\dfrac{b}{a} \iff b=c$. Alors $a^2 = b^2+c^2 = 2c^2$ et $e = \dfrac{c}{a} = \dfrac{\sqrt{2}}{2}$.` },
            {
              kind: 'para',
              text:
                R`Même valeur que la condition 1 : ce n'est pas un hasard, ce sont deux formulations du **même** fait géométrique ($a^2=2c^2 \iff b=c$). Ce qui compte ici, c'est la traduction de la condition, pas la valeur trouvée.`,
            },
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Condition 3 — la distance entre les directrices vaut k fois la distance entre les foyers',
          blocks: [
            {
              kind: 'para',
              text:
                R`Les directrices d'une ellipse sont $x=\pm \frac{a^2}{c}$ : leur distance vaut $\frac{2a^2}{c} = \frac{2a}{e}$. Les foyers sont $(\pm c\,;0)$ : leur distance vaut $2c=2ae$. La condition $D(\text{directrices}) = k\cdot D(\text{foyers})$ s'écrit donc :`,
            },
            { kind: 'para', text: R`$\dfrac{2a}{e} = k\cdot 2ae \iff 1 = ke^2 \iff e^2 = \dfrac{1}{k}$ $\implies e = \dfrac{1}{\sqrt{k}}$` },
            {
              kind: 'para',
              text:
                R`Le demi-grand axe $a$ **disparaît** de l'équation : la condition ne dépend que de $e$. Pour $k=4 \to e=\frac{1}{2}$ ; pour $k=9 \to e=\frac{1}{3}$ ; pour $k=5 \to e=\frac{1}{\sqrt{5}} \approx 0{,}447$. Il faut $k > 1$ pour que $e<1$ (pour $k=1{,}5$, $e\approx0{,}816$) : pour une ellipse, les directrices sont toujours plus écartées que les foyers.`,
            },
          ],
        },
        {
          kind: 'astuce',
          label: 'Contrôler une excentricité trouvée par sa fourchette',
          text:
            R`Une ellipse a toujours $0<e<1$. Si tu trouves $e \geq 1$, c'est le signal d'alarme. Soit tu as fait une erreur de traduction. Soit la condition est impossible pour une ellipse (elle décrirait alors une parabole ou une hyperbole). Vérifie aussi l'ordre de grandeur. Un $e$ proche de 0 donne une ellipse presque ronde, un $e$ proche de 1 une ellipse très allongée. Un simple croquis suffit à sentir si ton résultat est plausible.`,
        },
        {
          kind: 'entrainement',
          title: 'Aire, rayons focaux et excentricité',
          generatorId: '6gen60',
          description: [
            "Calcule des rayons focaux à partir d'un rapport donné, puis déduis-en une aire de triangle. Ou remonte d'une condition géométrique jusqu'à l'excentricité.",
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 60. Aire, rayons focaux et excentricité »',
        },
        {
          kind: 'entrainement',
          title: 'Rayons focaux et triangle focal',
          generatorId: '6gen136',
          description: [
            "Calcule les rayons focaux a − ex et a + ex d'un point de l'ellipse. Décide si un angle FPF′ donné peut être atteint. Calcule enfin l'aire du triangle focal b²·tan(θ/2).",
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 136. Rayons focaux et triangle focal »',
        },
        {
          kind: 'entrainement',
          title: 'Orbites et ellipses : Kepler',
          generatorId: '6gen141',
          description: [
            'Pars du périhélie et de l\'aphélie d\'un astéroïde, d\'une comète ou d\'un satellite. Déduis-en a et c, et place le corps central au bon endroit (un foyer, pas le centre). Calcule ensuite l\'excentricité et le demi-petit axe.',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 141. Orbites et ellipses : Kepler »',
        },
      ],
    },
    {
      id: 'intersection',
      number: 7,
      title: "Intersection d'une conique et d'une droite",
      kicker: 'Un système à résoudre, jamais plus de deux points.',
      titreCourt: 'Droite et conique',
      partie: 'Droites et tangentes',
      essentiel: [
        R`On substitue la droite dans la conique. Si l'équation obtenue est du second degré : $\Delta>0$ → 2 points (sécante), $\Delta=0$ → 1 point double (tangente), $\Delta<0$ → aucun point (extérieure).`,
        R`Le coefficient de $x^2$ peut s'annuler : droite parallèle à une asymptote d'une hyperbole, ou à l'axe d'une parabole. L'équation est alors du premier degré : **un seul point**, et la droite est sécante, pas tangente.`,
        R`Deux coniques : combiner leurs équations pour éliminer un terme, puis résoudre le système avec l'une des deux équations de départ.`,
      ],
      enTroisPhrases: [
        'On cherche les points communs à une conique et une droite.',
        'On remplace la droite dans la conique ; le signe de $\\Delta$ donne 2, 1 ou 0 points.',
        'Si l\'équation devient du premier degré, il y a un seul point, sans tangence.',
      ],
      cartes: [
        { question: R`Que signifie $\Delta=0$ pour l'équation obtenue en substituant une droite dans une conique ?`, reponse: R`Un seul point d'intersection, double : la droite est tangente à la conique.` },
        { question: R`$y=2x+1$ et $x^2-\dfrac{y^2}{4}=1$ : combien de points communs ?`, reponse: R`Un seul, $\left(-\frac{5}{4}\,;-\frac{3}{2}\right)$. La droite est parallèle à l'asymptote $y=2x$ : l'équation est du premier degré, et la droite n'est pas tangente.` },
        { question: R`Comment couper une conique par une droite verticale $x=k$ ?`, reponse: R`On remplace $x$ par $k$ dans l'équation de la conique et on résout en $y$.` },
      ],
      blocks: [
        { kind: 'video', title: "Intersection d'une conique et d'une droite", youtubeId: 'RR6ODGuacN0' },
        {
          kind: 'methode',
          label: 'Méthode',
          items: [
            R`Pour trouver l'intersection d'une droite et d'une conique, résous le système formé par leurs deux équations. La droite a une équation du 1er degré, la conique du 2e degré. Substitue l'équation de la droite dans celle de la conique : une des inconnues est remplacée par son expression. Tu obtiens une équation à une seule inconnue, **en général** du second degré. Elle a donc **au maximum deux** solutions : une droite coupe une conique en deux points au plus.`,
            R`Si l'équation est du second degré, son discriminant $\Delta$ donne le nombre de solutions. $\Delta>0$ → 2 points (droite **sécante**). $\Delta=0$ → 1 point double (droite **tangente**, voir point [[#tangente-en-un-point]]). $\Delta<0$ → aucun point (droite **extérieure**).`,
            R`Si le coefficient du second degré **s'annule**, l'équation est du premier degré. Il y a un seul point (ou aucun), **sans** tangence : voir le piège ci-dessous.`,
          ],
        },
        {
          kind: 'exempleLibre',
          label: "Exemple résolu — droite par A(−4 ; 0) et B(0 ; −3), conique de foyer F(3 ; −2), directrice d′ ≡ x = −1⁄5, excentricité e = 5⁄3",
          blocks: [
            {
              kind: 'para',
              text:
                R`**1) Équation de la droite.** Elle passe par $A(-4\,;0)$ et $B(0\,;-3)$ : pente $m=\frac{-3-0}{0-(-4)}=-\frac{3}{4}$, ordonnée à l'origine $-3$. $d \equiv y = -\dfrac{3}{4}x - 3$.`,
            },
            {
              kind: 'para',
              text:
                R`**2) Équation de la conique**, par la caractérisation focale $\text{dist}(P\,;F) = e\cdot\text{dist}(P\,;d')$, avec $e=\frac{5}{3}>1$ — c'est donc une hyperbole :`,
            },
            { kind: 'para', text: R`$\sqrt{(x-3)^2+(y+2)^2} = \dfrac{5}{3}\left|x+\dfrac{1}{5}\right|$` },
            { kind: 'para', text: R`$\iff (x-3)^2+(y+2)^2 = \dfrac{25}{9}\left(x+\dfrac{1}{5}\right)^2$` },
            { kind: 'para', text: R`$\iff 9x^2-54x+81+9y^2+36y+36$ $= 25x^2+10x+1$` },
            { kind: 'para', text: R`$\iff 16x^2 - 9y^2 + 64x - 36y - 116$ $= 0$` },
            {
              kind: 'para',
              text:
                R`**3) Résolution du système.** On substitue $y=-\frac{3}{4}x-3$ dans l'équation de la conique. Comme $y^2=\frac{9}{16}x^2+\frac{9}{2}x+9$, il vient $-9y^2=-\frac{81}{16}x^2-\frac{81}{2}x-81$ et $-36y=27x+108$ :`,
            },
            { kind: 'para', text: R`$16x^2 - \dfrac{81}{16}x^2 - \dfrac{81}{2}x - 81$ $+\,64x + 27x + 108 - 116 = 0$` },
            { kind: 'para', text: R`$\iff 175x^2 + 808x - 1424 = 0$ (après multiplication par 16).` },
            {
              kind: 'para',
              text: R`**4) Discriminant et racines.** $\Delta = 808^2+4\cdot175\cdot1424$ $= 652\,864+996\,800$ $= 1\,649\,664 = 9216\cdot179$.`,
            },
            { kind: 'para', text: R`Donc $\sqrt{\Delta} = 96\sqrt{179}$ et $x = \dfrac{-808\pm96\sqrt{179}}{350} = \dfrac{-404\pm48\sqrt{179}}{175}$.` },
            { kind: 'para', text: R`En reportant dans $y=-\frac{3}{4}x-3$ : $y = \dfrac{-222\mp36\sqrt{179}}{175}$.` },
            { kind: 'para', text: R`**5) Points d'intersection.** $\Delta>0$ : la droite est sécante, il y a bien 2 points.` },
            { kind: 'para', text: R`$P\left(\dfrac{-404+48\sqrt{179}}{175}\,;\dfrac{-222-36\sqrt{179}}{175}\right)$` },
            { kind: 'para', text: R`$Q\left(\dfrac{-404-48\sqrt{179}}{175}\,;\dfrac{-222+36\sqrt{179}}{175}\right)$` },
            {
              kind: 'para',
              text:
                R`Valeurs approchées ($\sqrt{179}\approx13{,}379$) : $P \approx (1{,}36\,;-4{,}02)$ et $Q \approx (-5{,}98\,;1{,}48)$ — un point sur chaque branche de l'hyperbole.`,
            },
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'vectorPlane',
            xMin: -8, xMax: 4, yMin: -7.625, yMax: 3.625,
            curvesOfY: [
              { fn: (y) => -2 + 3 * r(1 + ((y + 2) * (y + 2)) / 16), tone: 'accent' },
              { fn: (y) => -2 - 3 * r(1 + ((y + 2) * (y + 2)) / 16), tone: 'accent' },
            ],
            vectors: [{ from: { x: -8, y: 3 }, to: { x: 4, y: -6 }, tone: 'attn', arrow: false }],
            points: [
              { x: (-404 + 48 * Math.sqrt(179)) / 175, y: (-222 - 36 * Math.sqrt(179)) / 175, label: 'P', tone: 'ink', labelPos: 'right' },
              { x: (-404 - 48 * Math.sqrt(179)) / 175, y: (-222 + 36 * Math.sqrt(179)) / 175, label: 'Q', tone: 'ink', labelPos: 'right' },
            ],
            caption:
              R`La droite $d \equiv y=-\dfrac{3}{4}x-3$ coupe l'hyperbole $16x^2-9y^2+64x-36y-116=0$ en 2 points, $P$ sur la branche droite et $Q$ sur la branche gauche.`,
          },
        },
        {
          kind: 'astuce',
          label: "Réduire l'équation de la conique pour se contrôler",
          text:
            R`La conique de l'exemple se réduit (méthode du point [[#reduire-equation]]) en $16(x+2)^2-9(y+2)^2=144$, soit $\frac{(x+2)^2}{9}-\frac{(y+2)^2}{16}=1$. C'est une hyperbole de centre $(-2\,;-2)$ : $a=3$, $b=4$, $c=5$, sommets $(1\,;-2)$ et $(-5\,;-2)$. Excentricité $e=\frac{c}{a}=\frac{5}{3}$ ✓ — exactement la valeur de l'énoncé ! Ce contrôle vérifie d'un coup toute l'étape 2, avant même d'entamer la substitution.`,
        },
        {
          kind: 'piege',
          label: 'Élever au carré une valeur absolue',
          text:
            R`La caractérisation focale contient $\left|x+\frac{1}{5}\right|$. Élever au carré est ici permis : c'est une équivalence. En effet, les deux côtés sont positifs (une racine carrée d'un côté, une valeur absolue de l'autre). L'équation obtenue décrit donc **toute** la conique. N'écarte jamais d'office les points situés d'un côté de la directrice. Pour une hyperbole, les deux branches sont de part et d'autre de chaque directrice, et toutes deux vérifient la condition.`,
        },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — trois droites parallèles face à une même ellipse',
          blocks: [
            { kind: 'para', text: R`On coupe l'ellipse $\dfrac{x^2}{8}+\dfrac{y^2}{2}=1$, autrement dit $x^2+4y^2=8$, par les droites $y=\frac{1}{2}x+k$ pour $k=1$, $k=2$ et $k=3$.` },
            { kind: 'para', text: R`**Substitution générale** : $x^2+4\left(\frac{1}{2}x+k\right)^2=8$ $\iff 2x^2+4kx+4k^2-8=0$ $\iff x^2+2kx+2k^2-4=0$, de discriminant $\Delta=4k^2-4(2k^2-4)=16-4k^2$.` },
            { kind: 'para', text: R`$k=1$ : $\Delta=12>0$, deux points ($x=-1\pm\sqrt{3}$) : droite **sécante**.` },
            { kind: 'para', text: R`$k=2$ : $\Delta=0$, l'équation devient $x^2+4x+4=(x+2)^2=0$ : un seul point, double, $(-2\,;1)$ : droite **tangente**.` },
            { kind: 'para', text: R`$k=3$ : $\Delta=-20<0$, aucun point : droite **extérieure**.` },
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'vectorPlane',
            xMin: -4.5, xMax: 4.5, yMin: -2.5, yMax: 5.9375,
            curves: [
              { fn: (x) => r(2 - (x * x) / 4), tone: 'accent', xMin: -2 * Math.SQRT2, xMax: 2 * Math.SQRT2 },
              { fn: (x) => -r(2 - (x * x) / 4), tone: 'accent', xMin: -2 * Math.SQRT2, xMax: 2 * Math.SQRT2 },
            ],
            vectors: [
              { from: { x: -4.5, y: -1.25 }, to: { x: 4.5, y: 3.25 }, tone: 'good', arrow: false },
              { from: { x: -4.5, y: -0.25 }, to: { x: 4.5, y: 4.25 }, tone: 'attn', arrow: false },
              { from: { x: -4.5, y: 0.75 }, to: { x: 4.5, y: 5.25 }, tone: 'bad', arrow: false },
            ],
            points: [{ x: -2, y: 1, label: 'T', tone: 'ink', labelPos: 'above' }],
            caption: R`L'ellipse $x^2+4y^2=8$ et les droites $y=\frac{1}{2}x+k$ : $k=1$ sécante (vert), $k=2$ tangente en $T(-2\,;1)$ (orange), $k=3$ extérieure (rouge).`,
          },
        },
        {
          kind: 'piege',
          label: "Un discriminant nul n'est pas « pas de solution »",
          text:
            R`$\Delta=0$ signifie exactement **un** point d'intersection (double), jamais zéro : la droite est alors tangente à la conique. C'est $\Delta<0$ qui donne l'ensemble vide — pas $\Delta=0$ ! Confondre les deux te fait déclarer extérieure une droite qui pourtant touche la courbe.`,
        },
        {
          kind: 'piege',
          label: 'Coefficient de x² nul : un seul point, mais pas de tangence',
          text:
            R`Coupe l'hyperbole $x^2-\frac{y^2}{4}=1$ par la droite $y=2x+1$, parallèle à l'asymptote $y=2x$ : $x^2-\frac{(2x+1)^2}{4}=1$, soit $x^2-x^2-x-\frac{1}{4}=1$, d'où $x=-\frac{5}{4}$, puis $y=-\frac{3}{2}$. Les termes en $x^2$ se sont **annulés** : l'équation est du premier degré, il n'y a pas de discriminant. L'unique point $\left(-\frac{5}{4}\,;-\frac{3}{2}\right)$ n'est **pas** un point de tangence : la droite traverse la courbe. Même phénomène pour une droite parallèle à l'axe d'une parabole ($y=3$ coupe $y^2=2x$ en un seul point, $\left(\frac{9}{2}\,;3\right)$). La règle « $\Delta=0 \iff$ tangente » ne vaut **que** si l'équation reste du second degré.`,
        },
        {
          kind: 'atelier',
          tag: 'droite-conique-widget',
          label: 'Manipule toi-même : droite et conique',
          caption:
            'Choisis une conique et règle la droite y = mx + k (ou une verticale). La substitution, l’équation obtenue et son discriminant Δ s’écrivent en valeurs exactes. Δ > 0 : sécante ; Δ = 0 : tangente ; Δ < 0 : extérieure. Rends la droite parallèle à une asymptote (y = 2x + 1 pour l’hyperbole) ou à l’axe de la parabole (y = 3). Le terme en x² disparaît et il reste un seul point. Pourtant, la droite n’est pas tangente. « Garder la droite tangente » calcule k par Δ = 0.',
        },
        {
          kind: 'piege',
          label: "La droite verticale n'entre pas dans y = mx + p",
          text:
            R`Si la droite de l'énoncé est verticale ($x=k$), elle n'a pas de pente. Impossible de la substituer sous la forme $y=mx+p$ ! Remplace plutôt $x$ par $k$ dans l'équation de la conique, et résous en $y$. La méthode reste la même, seule l'inconnue restante change.`,
        },
        {
          kind: 'astuce',
          label: 'Et une conique dégénérée ?',
          text:
            R`L'« équation de la conique » peut décrire en fait deux droites (cas dégénéré, point [[#reduire-equation]]). Une droite peut alors être **contenue** dans l'ensemble. La substitution donne $0=0$, vrai pour tout $x$ : il y a une infinité de points communs. Exemple : $y=x$ et $x^2-y^2=0$.`,
        },
        { kind: 'subheading', text: 'Intersection de deux coniques' },
        {
          kind: 'methode',
          label: 'Méthode — points communs à deux coniques',
          items: [
            R`(1) **Combine** les deux équations : ajoute à l'une un multiple de l'autre. Le but est de faire disparaître un terme : $x^2$, $y^2$, ou les deux s'ils ont les mêmes coefficients.`,
            R`(2) L'équation obtenue est vérifiée par tous les points communs, mais elle ne suffit pas. Résous-la **avec l'une des deux équations de départ** (système équivalent).`,
            R`(3) **Vérifie** chaque point trouvé dans les deux équations de départ. Deux coniques peuvent avoir jusqu'à **quatre** points communs.`,
          ],
        },
        {
          kind: 'exempleLibre',
          label: "Exemple résolu — l'ellipse x² + 2y² = 41 et l'hyperbole y² − x² = 7",
          blocks: [
            { kind: 'para', text: R`**Éliminer** $x^2$ : en additionnant les deux équations, $3y^2=48$, donc $y^2=16$ et $y=\pm4$.` },
            { kind: 'para', text: R`**Reporter dans l'hyperbole** : $x^2=y^2-7=9$, donc $x=\pm3$.` },
            { kind: 'para', text: R`**Quatre points communs** : $(3\,;4)$, $(-3\,;4)$, $(3\,;-4)$ et $(-3\,;-4)$. Vérification pour $(3\,;4)$ : $9+32=41$ ✓ et $16-9=7$ ✓ ; les trois autres s'en déduisent par symétrie.` },
            { kind: 'para', text: R`**Une combinaison qui donne un cercle.** $(x^2+2y^2-41)+\frac{1}{2}(x^2-y^2+7) =0$ $\iff \frac{3}{2}x^2+\frac{3}{2}y^2-\frac{75}{2}=0$ $\iff x^2+y^2=25$. Ce cercle passe par les quatre points communs. Mais tous ses points ne sont pas communs aux deux coniques : il faut encore le **recouper** avec l'une d'elles.` },
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'vectorPlane',
            xMin: -7, xMax: 7, yMin: -6.5625, yMax: 6.5625,
            circle: { cx: 0, cy: 0, r: 5, tone: 'faint' },
            curves: [
              { fn: (x) => r((41 - x * x) / 2), tone: 'accent', xMin: -Math.sqrt(41), xMax: Math.sqrt(41) },
              { fn: (x) => -r((41 - x * x) / 2), tone: 'accent', xMin: -Math.sqrt(41), xMax: Math.sqrt(41) },
              { fn: (x) => r(7 + x * x), tone: 'good', xMin: -6, xMax: 6 },
              { fn: (x) => -r(7 + x * x), tone: 'good', xMin: -6, xMax: 6 },
            ],
            points: [
              { x: 3, y: 4, label: '', tone: 'ink' },
              { x: -3, y: 4, label: '', tone: 'ink' },
              { x: 3, y: -4, label: '', tone: 'ink' },
              { x: -3, y: -4, label: '', tone: 'ink' },
            ],
            caption: R`L'ellipse $x^2+2y^2=41$ (orange) et l'hyperbole $y^2-x^2=7$ (vert) se coupent en $(\pm3\,;\pm4)$. Le cercle $x^2+y^2=25$ (gris), obtenu par combinaison, passe par ces quatre points.`,
          },
        },
        {
          kind: 'entrainement',
          title: "Intersection d'une conique et d'une droite",
          generatorId: '6gen61',
          description: [
            "Substitue l'équation d'une droite dans celle d'une conique et résous le système. Interprète ensuite le discriminant obtenu. Cherche aussi les points communs de deux coniques.",
          ],
          chantier: '6e-6h',
          whereLabel: "6e (6h) → « 61. Intersection d'une conique et d'une droite »",
        },
      ],
    },
    {
      id: 'tangente-en-un-point',
      number: 8,
      title: "Tangente en un point d'une conique",
      kicker: "Chaque conique est l'union de deux graphiques : dériver le bon.",
      titreCourt: 'Tangente en un point',
      partie: 'Droites et tangentes',
      // Redécoupage du 16/12/2026 (synthèses du manuel) : héritier principal de l'ancien point « tangentes ».
      anciensIds: ['tangentes'],
      essentiel: [
        R`Tangente en $P(x_P\,;y_P)$ : dériver la branche qui contient $P$ ($y_P>0$ : celle du haut). Ou utiliser la forme dédoublée : ellipse $\dfrac{xx_P}{a^2}+\dfrac{yy_P}{b^2}=1$, hyperbole $\dfrac{xx_P}{a^2}-\dfrac{yy_P}{b^2}=1$, parabole $yy_P=p(x+x_P)$.`,
        R`Aux sommets de l'axe focal, la tangente est **verticale** (de même au sommet d'une parabole d'axe horizontal). La pente n'existe pas, mais la forme dédoublée donne cette tangente.`,
        R`Un seul point commun ne suffit pas : une droite parallèle à une asymptote, ou à l'axe d'une parabole, traverse la courbe sans être tangente.`,
      ],
      enTroisPhrases: [
        R`On cherche la tangente à une conique en un point.`,
        R`Pour l'ellipse, la forme dédoublée donne $\dfrac{xx_P}{a^2}+\dfrac{yy_P}{b^2}=1$.`,
        R`Aux sommets de l'axe focal, la tangente est **verticale** : sa pente n'existe pas.`,
      ],
      cartes: [
        { question: R`Tangente à $\dfrac{x^2}{25}+\dfrac{y^2}{16}=1$ au point $\left(3\,;\frac{16}{5}\right)$ ?`, reponse: R`$\dfrac{3x}{25}+\dfrac{y}{5}=1$, soit $3x+5y=25$.` },
        { question: R`Tangente à la parabole $y^2=4x$ au point $(4\,;4)$ ?`, reponse: R`$p=2$ : $4y=2(x+4)$, soit $y=\frac{1}{2}x+2$.` },
        { question: R`Tangente à l'ellipse en son sommet $(a\,;0)$ ?`, reponse: R`La droite verticale $x=a$ (forme dédoublée : $\frac{x\cdot a}{a^2}=1$).` },
        { question: R`La droite $y=x-2$ n'a que le point $(5\,;3)$ en commun avec l'hyperbole $x^2-y^2=16$. Est-elle tangente ?`, reponse: R`Non. Elle est parallèle à l'asymptote $y=x$ : elle traverse la courbe. La tangente en $(5\,;3)$ est $5x-3y=16$.` },
      ],
      origineCartes: ['tangentes:0', 'tangentes:1', 'tangentes:3', null],
      origineBlocs: ['tangentes:0', 'tangentes:1', 'tangentes:2', 'tangentes:3', 'tangentes:4', 'tangentes:5', 'tangentes:6', 'tangentes:7', 'tangentes:8', 'tangentes:9', 'tangentes:10', 'tangentes:11', 'tangentes:12', 'tangentes:13', 'tangentes:14', 'tangentes:15', 'tangentes:16', null, 'tangentes:25'],
      blocks: [
        { kind: 'video', title: 'Tangentes à une conique', youtubeId: 'JBo7U-lIeK4' },
        {
          kind: 'para',
          text:
            R`Une conique n'est pas le graphique d'une fonction : la verticale d'abscisse $x$ la traverse en général en deux points. Mais elle est l'**union de deux graphiques de fonctions** (points [[#caracteriser-parabole..#caracteriser-hyperbole]]). La **tangente** en un point $P$ est la droite qui touche la courbe en ce point sans la traverser. C'est simplement la tangente au graphique de la fonction qui contient $P$.`,
        },
        {
          kind: 'methode',
          label: "Méthode — tangente en un point d'une conique",
          items: [
            R`(1) Écris la conique comme union de deux graphiques $y=\pm f(x)$. (2) Choisis la branche qui contient $P(x_P\,;y_P)$ : celle du haut si $y_P>0$, celle du bas si $y_P<0$. (3) Dérive cette fonction et évalue-la en $x_P$ : c'est la **pente** de la tangente. (4) Écris $y-y_P = f'(x_P)(x-x_P)$.`,
          ],
        },
        { kind: 'subheading', text: "Cas de l'ellipse — la dérivation complète" },
        {
          kind: 'para',
          text: R`Soient l'ellipse d'équation $\dfrac{x^2}{a^2}+\dfrac{y^2}{b^2}=1$ et un point $P(x_P\,;y_P)$ de cette ellipse, avec $y_P\neq0$.`,
        },
        {
          kind: 'exempleLibre',
          label: "Démonstration — pente de la tangente à l'ellipse",
          blocks: [
            { kind: 'para', text: R`$P$ **est sur l'ellipse** : $\dfrac{x_P^2}{a^2}+\dfrac{y_P^2}{b^2} =1$ $\iff b^2x_P^2+a^2y_P^2 =a^2b^2$, donc $y_P = \pm\dfrac{b}{a}\sqrt{a^2-x_P^2}$.` },
            { kind: 'para', text: R`**Branche supérieure** ($y_P>0$) : $P$ est un point du graphique de $f(x) = \dfrac{b}{a}\sqrt{a^2-x^2}$, avec $x_P \in \,]-a\,;a[$.` },
            { kind: 'para', text: R`**Dérivée** (dérivée d'une racine composée) : $f'(x)=\dfrac{b}{a}\cdot\dfrac{-2x}{2\sqrt{a^2-x^2}}$, donc $f'(x_P) = -\dfrac{bx_P}{a\sqrt{a^2-x_P^2}}$.` },
            { kind: 'para', text: R`**Sans racine** : comme $\sqrt{a^2-x_P^2}=\frac{a}{b}\,y_P$, on obtient $f'(x_P) = -\dfrac{bx_P}{a\cdot\frac{a}{b}y_P}$ $= -\dfrac{b^2x_P}{a^2y_P}$.` },
            { kind: 'para', text: R`**Branche inférieure** ($y_P<0$) : on dérive $-f$ ; $f'$ change de signe, mais $\sqrt{a^2-x_P^2}=-\frac{a}{b}\,y_P$ aussi : la formule $-\dfrac{b^2x_P}{a^2y_P}$ reste la même.` },
          ],
        },
        {
          kind: 'para',
          text:
            R`La seconde écriture, $-\frac{b^2x_P}{a^2y_P}$, est la forme la plus utile. Elle ne contient plus de racine, et elle vaut pour les deux branches. Le même calcul donne, pour l'hyperbole $\frac{x^2}{a^2}-\frac{y^2}{b^2}=1$, la pente $+\dfrac{b^2x_P}{a^2y_P}$, et pour la parabole $y^2=2px$, la pente $\dfrac{p}{y_P}$.`,
        },
        {
          kind: 'definition',
          label: 'À retenir — équation de la tangente, forme « dédoublée »',
          items: [
            R`Développe $y-y_P = -\frac{b^2x_P}{a^2y_P}(x-x_P)$ et utilise $b^2x_P^2+a^2y_P^2=a^2b^2$. Tu obtiens une forme symétrique, dite **dédoublée**. On la tire de l'équation de la conique : on remplace $x^2$ par $x\cdot x_P$ et $y^2$ par $y\cdot y_P$. S'il y a des termes du premier degré, on remplace aussi $x$ par $\frac{x+x_P}{2}$ et $y$ par $\frac{y+y_P}{2}$ :`,
            R`ellipse : $\dfrac{x\,x_P}{a^2} + \dfrac{y\,y_P}{b^2} = 1$ ; hyperbole : $\dfrac{x\,x_P}{a^2} - \dfrac{y\,y_P}{b^2} = 1$ ; parabole $y^2=2px$ : $y\,y_P = p(x+x_P)$.`,
          ],
        },
        {
          kind: 'exempleLibre',
          label: "Démonstration — forme dédoublée de la tangente à l'ellipse",
          blocks: [
            { kind: 'para', text: R`**Équation de la tangente** en $P(x_P\,;y_P)$, $y_P\neq0$ : $y-y_P=-\dfrac{b^2x_P}{a^2y_P}(x-x_P)$.` },
            { kind: 'para', text: R`**On multiplie par** $a^2y_P$ : $a^2y_Py-a^2y_P^2 =-b^2x_Px+b^2x_P^2$ $\iff b^2x_Px+a^2y_Py$ $=b^2x_P^2+a^2y_P^2$.` },
            { kind: 'para', text: R`$P$ **est sur l'ellipse** : le côté droit vaut $a^2b^2$. En divisant par $a^2b^2$ : $\dfrac{x\,x_P}{a^2}+\dfrac{y\,y_P}{b^2}=1$.` },
            { kind: 'para', text: R`**Si** $y_P=0$, $P$ est un sommet $(\pm a\,;0)$ : la tangente est la verticale $x=\pm a$, et la formule donne $\frac{x\cdot(\pm a)}{a^2}=1 \iff x=\pm a$ — elle reste vraie. Pour l'hyperbole, le même calcul avec la pente $+\frac{b^2x_P}{a^2y_P}$ donne $\frac{x\,x_P}{a^2}-\frac{y\,y_P}{b^2}=1$.` },
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — forme dédoublée de la tangente à la parabole',
          blocks: [
            { kind: 'para', text: R`Soit $P(x_P\,;y_P)$ un point de la parabole $y^2=2px$ avec $y_P>0$ : il est sur le graphique de $f(x)=\sqrt{2px}$.` },
            { kind: 'para', text: R`**Pente** : $f'(x)=\dfrac{2p}{2\sqrt{2px}}=\dfrac{p}{\sqrt{2px}}$, donc $f'(x_P)=\dfrac{p}{y_P}$ (même résultat sur la branche inférieure).` },
            { kind: 'para', text: R`**Équation** : $y-y_P =\dfrac{p}{y_P}(x-x_P) \iff y\,y_P-y_P^2$ $=px-px_P$. Comme $y_P^2=2px_P$ : $y\,y_P=px-px_P+2px_P=p(x+x_P)$.` },
            { kind: 'para', text: R`**Au sommet** ($x_P=y_P=0$), la formule donne $0=px$, soit $x=0$ : la tangente verticale.` },
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — tangente à x²⁄25 + y²⁄16 = 1 au point P(3 ; 16⁄5)',
          blocks: [
            {
              kind: 'para',
              text:
                R`**1) Vérifier que** $P$ **est sur l'ellipse.** $\frac{9}{25}+\frac{(16/5)^2}{16} = \frac{9}{25}+\frac{16}{25} = 1$ ✓. Ici $a=5$, $b=4$, $y_P=\frac{16}{5}>0$ : c'est la branche supérieure $f(x)=\frac{4}{5}\sqrt{25-x^2}$.`,
            },
            {
              kind: 'para',
              text: R`**2) Pente.** $f'(3) = -\dfrac{b^2x_P}{a^2y_P} = -\dfrac{16\cdot3}{25\cdot\frac{16}{5}}$ $= -\dfrac{48}{80} = -\dfrac{3}{5}$.`,
            },
            { kind: 'para', text: R`Contrôle par la première écriture : $-\dfrac{bx_P}{a\sqrt{a^2-x_P^2}} = -\dfrac{4\cdot3}{5\cdot4} = -\dfrac{3}{5}$ ✓.` },
            {
              kind: 'para',
              text: R`**3) Équation de la tangente.** $y-\dfrac{16}{5} = -\dfrac{3}{5}(x-3) \iff y = -\dfrac{3}{5}x+5$ $\iff 3x+5y =25$.`,
            },
            {
              kind: 'para',
              text: R`**4) Contrôle par la forme dédoublée.** $\dfrac{3x}{25}+\dfrac{\frac{16}{5}y}{16}=1$ $\iff \dfrac{3x}{25}+\dfrac{y}{5}=1$ $\iff 3x+5y=25$ ✓ — même droite.`,
            },
            {
              kind: 'para',
              text:
                R`**5) Contrôle par le discriminant.** En substituant $y=-\frac{3}{5}x+5$ dans $16x^2+25y^2=400$ : $16x^2+9x^2-150x+625-400$ $= 25x^2-150x+225 = 25(x-3)^2$. Racine **double** en $x=3$, donc $\Delta=0$ : la droite est bien tangente, et le point de contact est bien $P$ ✓.`,
            },
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'vectorPlane',
            xMin: -6.5, xMax: 6.5, yMin: -6.09375, yMax: 6.09375,
            curves: [
              { fn: (x) => 4 * r(1 - (x * x) / 25), tone: 'accent', xMin: -5, xMax: 5 },
              { fn: (x) => -4 * r(1 - (x * x) / 25), tone: 'accent', xMin: -5, xMax: 5 },
            ],
            vectors: [{ from: { x: -1.823, y: 6.09375 }, to: { x: 6.5, y: 1.1 }, tone: 'attn', arrow: false }],
            points: [{ x: 3, y: 3.2, label: 'P', tone: 'ink', labelPos: 'right' }],
            caption:
              R`Tangente à l'ellipse $\dfrac{x^2}{25}+\dfrac{y^2}{16}=1$ au point $P(3\,;3{,}2)$ : droite $3x+5y=25$, de pente $-\dfrac{3}{5}$. Elle touche l'ellipse en $P$ et ne la recoupe nulle part.`,
          },
        },
        {
          kind: 'exempleLibre',
          label: "Exemple résolu — tangentes à une hyperbole et à une parabole",
          blocks: [
            { kind: 'para', text: R`**Hyperbole** $\dfrac{x^2}{9}-\dfrac{y^2}{16}=1$ **au point** $P\left(5\,;\frac{16}{3}\right)$. Vérification : $\frac{25}{9}-\frac{256/9}{16}=\frac{25}{9}-\frac{16}{9}=1$ ✓. Forme dédoublée : $\dfrac{5x}{9}-\dfrac{\frac{16}{3}y}{16}=1$ $\iff \dfrac{5x}{9}-\dfrac{y}{3}=1$ $\iff 5x-3y=9$.` },
            { kind: 'para', text: R`Contrôle par la pente : $\dfrac{b^2x_P}{a^2y_P}=\dfrac{16\cdot5}{9\cdot\frac{16}{3}}=\dfrac{5}{3}$, et la droite $5x-3y=9$ a bien pour pente $\frac{5}{3}$ ✓.` },
            { kind: 'para', text: R`**Parabole** $y^2=4x$ ($2p=4$, $p=2$) **au point** $P(4\,;4)$. Forme dédoublée : $4y=2(x+4) \iff y=\dfrac{1}{2}x+2$. Pente $\frac{p}{y_P}=\frac{2}{4}=\frac{1}{2}$ ✓. Cette tangente coupe l'axe focal en $T(-4\,;0)$. L'abscisse de $T$ est l'opposée de celle de $P$ (on s'en servira au point [[#proprietes-optiques]]).` },
          ],
        },
        {
          kind: 'atelier',
          tag: 'tangente-dedoublee-widget',
          label: 'Manipule toi-même : tangente et forme dédoublée',
          caption:
            'Fais glisser P sur l’ellipse, l’hyperbole ou la parabole y² = 4x. La tangente en P est tracée, et son équation dédoublée s’écrit en direct : $x^2$ devient $x\\cdot x_P$, $y^2$ devient $y\\cdot y_P$, $x$ devient $\\frac{x+x_P}{2}$. La même droite est retrouvée par la dérivée de la fonction dont le graphique contient P (moitié surlignée). Amène P sur un sommet de l’axe focal. La dérivée n’existe plus et la tangente est verticale : la forme dédoublée la donne quand même.',
        },
        {
          kind: 'piege',
          label: "Les sommets de l'axe focal n'ont pas de pente",
          text:
            R`Aux sommets $(\pm a\,;0)$ d'une ellipse (ou d'une hyperbole), $y_P=0$. La formule $-\frac{b^2x_P}{a^2y_P}$ **n'a plus de sens** (division par zéro), et $f$ n'y est d'ailleurs pas dérivable ! C'est normal : la tangente y est **verticale**, d'équation $x=\pm a$. Même chose au sommet de la parabole $y^2=2px$ : tangente $x=0$. La forme dédoublée, elle, reste valable et donne directement ces droites.`,
        },
        {
          kind: 'piege',
          label: 'Dériver la mauvaise branche',
          text:
            R`Pour $y_P<0$, c'est la branche $y=-f(x)$ qu'il faut dériver ! Utiliser $f$ te donne une pente de **signe opposé**. Ta tangente est alors le symétrique de la bonne par rapport à l'axe des abscisses. Cette erreur est invisible dans le calcul, mais très visible sur un croquis. Fais toujours un croquis rapide pour vérifier de quel côté la tangente doit pencher.`,
        },
        {
          kind: 'astuce',
          label: 'La forme dédoublée évite entièrement la dérivation',
          text:
            R`Une fois établie, la forme dédoublée s'écrit sans aucun calcul de dérivée. Elle n'a aucun cas particulier (sommets compris), et elle se retient très facilement. Dans l'équation de la conique, tu remplaces $x^2$ par $xx_P$, $y^2$ par $yy_P$, $x$ par $\frac{x+x_P}{2}$ et $y$ par $\frac{y+y_P}{2}$. Il faut quand même la **justifier** par la dérivation quand l'énoncé demande la démarche.`,
        },
        {
          kind: 'exempleLibre',
          label: "Exemple résolu — les droites qui n'ont qu'un point commun avec une hyperbole",
          blocks: [
            { kind: 'para', text: R`Cherche toutes les droites qui n'ont que le point $P(5\,;3)$ en commun avec l'hyperbole $x^2-y^2=16$.` },
            { kind: 'para', text: R`**Vérification** : $25-9=16$ ✓, donc $P$ est sur l'hyperbole. Ici $a^2=b^2=16$ : elle est équilatère, d'asymptotes $y=x$ et $y=-x$.` },
            { kind: 'para', text: R`**La tangente en** $P$, par la forme dédoublée : $\frac{5x}{16}-\frac{3y}{16}=1$, soit $5x-3y=16$. Elle touche la courbe en $P$ seulement.` },
            { kind: 'para', text: R`**Les parallèles aux asymptotes** menées par $P$ : $y=x-2$ et $y=-x+8$. Pour la première, $x^2-(x-2)^2=16$ donne $4x-4=16$, donc $x=5$ : un seul point, $P$. Pour la seconde, $x^2-(8-x)^2=16$ donne $16x-64=16$, donc $x=5$ : encore $P$ seul.` },
            { kind: 'para', text: R`**Les autres droites** qui passent par $P$ recoupent l'hyperbole en un second point. Par exemple, la verticale $x=5$ la coupe aussi en $(5\,;-3)$.` },
            { kind: 'para', text: R`**Conclusion** : trois droites conviennent. Mais seule $5x-3y=16$ est tangente : les deux autres traversent la courbe, sans discriminant nul (point [[#intersection]]).` },
          ],
        },
        {
          kind: 'entrainement',
          title: 'Tangente par la dérivée et forme dédoublée',
          generatorId: '6gen138',
          description: [
            'Choisis la fonction dont le graphique contient P. Dérive-la pour obtenir la pente et l\'équation de la tangente. Utilise ensuite la forme dédoublée en un autre point, sommet compris (tangente verticale).',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 138. Tangente par la dérivée et forme dédoublée »',
        },
      ],
    },
    {
      id: 'tangentes-pente-et-point',
      number: 9,
      title: "Tangentes de pente donnée et tangentes issues d'un point",
      kicker: "Une condition de tangence, k² = a²m² ± b² ; par un point extérieur, deux tangentes.",
      titreCourt: 'Pente ou point donné',
      partie: 'Droites et tangentes',
      essentiel: [
        R`Condition de tangence de $y=mx+k$ : $k^2=a^2m^2+b^2$ (ellipse), $k^2=a^2m^2-b^2$ (hyperbole d'axe horizontal), $k=\dfrac{p}{2m}$ (parabole $y^2=2px$).`,
        R`Tangentes issues d'un point $Q$ : écris une droite par $Q$ et impose la condition de tangence. Ou cherche les points $P$ de la conique dont la tangente passe par $Q$.`,
        R`D'un point extérieur partent deux tangentes. Un point de la conique en a une, un point intérieur aucune.`,
      ],
      enTroisPhrases: [
        R`On cherche les tangentes de pente donnée, ou celles qui passent par un point donné.`,
        R`La droite $y=mx+k$ est tangente à l'ellipse si $k^2=a^2m^2+b^2$.`,
        R`D'un point extérieur partent deux tangentes ; d'un point intérieur, aucune.`,
      ],
      cartes: [
        { question: R`Pour quels $k$ la droite $y=\frac{1}{2}x+k$ est-elle tangente à $\dfrac{x^2}{8}+\dfrac{y^2}{2}=1$ ?`, reponse: R`$k^2=8\cdot\frac{1}{4}+2=4$ : $k=2$ ou $k=-2$.` },
        { question: R`Tangente à la parabole $y^2=8x$ de pente $2$, et son point de contact ?`, reponse: R`$p=4$ : $k=\dfrac{p}{2m}=1$, donc $y=2x+1$. Point de contact : $\left(\dfrac{p}{2m^2}\,;\dfrac{p}{m}\right)=\left(\dfrac{1}{2}\,;2\right)$.` },
        { question: R`Combien de tangentes à une ellipse passent par un point intérieur ?`, reponse: R`Aucune : chaque droite qui passe par ce point coupe l'ellipse en deux points.` },
      ],
      origineCartes: ['tangentes:2', null, null],
      origineBlocs: ['tangentes:17', 'tangentes:18', 'tangentes:19', null, 'tangentes:20', 'tangentes:21', null, 'tangentes:22', 'tangentes:23', 'tangentes:24', 'tangentes:26'],
      blocks: [
        { kind: 'subheading', text: 'Tangentes de pente donnée, tangentes issues d’un point' },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — condition de tangence d’une droite à une ellipse',
          blocks: [
            { kind: 'para', text: R`On cherche quand la droite $y=mx+k$ est tangente à l'ellipse $b^2x^2+a^2y^2=a^2b^2$. Autrement dit, quand leur intersection est un point double.` },
            { kind: 'para', text: R`**Substitution** : $b^2x^2+a^2(mx+k)^2 =a^2b^2$ $\iff (b^2+a^2m^2)x^2+2a^2mkx$ $+\,a^2(k^2-b^2)=0$ — une équation du second degré, car $b^2+a^2m^2>0$.` },
            { kind: 'para', text: R`**Discriminant** (réduit) : $\dfrac{\Delta}{4}$ $=a^4m^2k^2-(b^2+a^2m^2)\,a^2(k^2-b^2)$ $=a^2\left(b^4-b^2k^2+a^2m^2b^2\right)$ $=a^2b^2\left(a^2m^2+b^2-k^2\right)$.` },
            { kind: 'para', text: R`**Conclusion** : la droite est tangente $\iff \Delta=0 \iff k^2=a^2m^2+b^2$. Pour toute pente $m$, il y a donc exactement **deux** tangentes, symétriques par rapport au centre.` },
          ],
        },
        {
          kind: 'definition',
          label: 'À retenir — conditions de tangence de la droite y = mx + k',
          items: [
            R`Ellipse $\dfrac{x^2}{a^2}+\dfrac{y^2}{b^2}=1$ : $k^2=a^2m^2+b^2$.`,
            R`Hyperbole $\dfrac{x^2}{a^2}-\dfrac{y^2}{b^2}=1$ : $k^2=a^2m^2-b^2$ — il faut $|m|>\frac{b}{a}$ (plus raide que les asymptotes). Hyperbole $\dfrac{y^2}{a^2}-\dfrac{x^2}{b^2}=1$ : $k^2=a^2-b^2m^2$ — il faut cette fois $|m|<\frac{a}{b}$ (plus plate que les asymptotes).`,
            R`Parabole $y^2=2px$ ($m\neq0$) : $k=\dfrac{p}{2m}$.`,
          ],
        },
        {
          kind: 'definition',
          label: 'À retenir — points de contact des tangentes de pente m',
          items: [
            R`Ellipse $\dfrac{x^2}{a^2}+\dfrac{y^2}{b^2}=1$ : les deux tangentes de pente $m$ sont $y=mx\pm\sqrt{a^2m^2+b^2}$. La tangente $y=mx+\sqrt{a^2m^2+b^2}$ touche l'ellipse en $\left(\dfrac{-a^2m}{\sqrt{a^2m^2+b^2}}\,;\dfrac{b^2}{\sqrt{a^2m^2+b^2}}\right)$. L'autre point de contact est le symétrique de celui-ci par rapport au centre.`,
            R`Hyperbole $\dfrac{x^2}{a^2}-\dfrac{y^2}{b^2}=1$ : si $a^2m^2-b^2>0$, les deux tangentes de pente $m$ sont $y=mx\pm\sqrt{a^2m^2-b^2}$. La tangente $y=mx-\sqrt{a^2m^2-b^2}$ touche l'hyperbole en $\left(\dfrac{a^2m}{\sqrt{a^2m^2-b^2}}\,;\dfrac{b^2}{\sqrt{a^2m^2-b^2}}\right)$, et l'autre au point symétrique par rapport au centre. Si $a^2m^2-b^2\leq0$, aucune tangente n'a la pente $m$.`,
            R`Parabole $y^2=2px$ : si $m\neq0$, il y a une seule tangente de pente $m$, la droite $y=mx+\dfrac{p}{2m}$. Elle touche la parabole en $\left(\dfrac{p}{2m^2}\,;\dfrac{p}{m}\right)$. Aucune tangente n'est horizontale.`,
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — tangentes de pente 1⁄2 et tangentes issues de P(0 ; 2)',
          blocks: [
            { kind: 'para', text: R`Ellipse $\dfrac{x^2}{8}+\dfrac{y^2}{2}=1$ : $a^2=8$, $b^2=2$.` },
            { kind: 'para', text: R`**a) Tangentes de pente** $\frac{1}{2}$. $k^2=8\cdot\frac{1}{4}+2=4$, donc $k=2$ ou $k=-2$ : $y=\frac{1}{2}x+2$ et $y=\frac{1}{2}x-2$. Point de contact de la première : la substitution donne $(x+2)^2=0$ (point [[#intersection]]), donc $T(-2\,;1)$.` },
            { kind: 'para', text: R`**b) Tangentes issues de** $P(0\,;2)$. Une droite non verticale par $P$ s'écrit $y=mx+2$ ($k=2$). Condition : $4=8m^2+2 \iff m^2=\frac{1}{4} \iff m=\pm\frac{1}{2}$. Deux tangentes, $y=\frac{1}{2}x+2$ et $y=-\frac{1}{2}x+2$, de points de contact $(-2\,;1)$ et $(2\,;1)$. La verticale $x=0$ par $P$ coupe l'ellipse en $(0\,;\pm\sqrt{2})$ : elle n'est pas tangente.` },
            { kind: 'para', text: R`**Position du point** : $P$ est extérieur ($\frac{0}{8}+\frac{4}{2}=2>1$) : deux tangentes. Un point de l'ellipse n'en a qu'une, un point intérieur aucune.` },
          ],
        },
        {
          kind: 'methode',
          label: "Méthode — tangentes issues d'un point P(x₀ ; y₀)",
          items: [
            R`(1) **Position** : remplace $(x_0\,;y_0)$ dans le côté gauche de l'équation réduite. Compare le résultat au côté droit. Tu sais alors si $P$ est extérieur (deux tangentes), sur la conique (une) ou intérieur (aucune).`,
            R`(2) Écris une droite par $P$ : $y=m(x-x_0)+y_0$, donc $k=y_0-mx_0$, et impose la condition de tangence : équation du second degré en $m$.`,
            R`(3) **N'oublie pas la verticale** $x=x_0$. Elle n'a pas de pente, mais elle peut être tangente : si $x_0=\pm a$ pour une ellipse ou une hyperbole d'axe horizontal.`,
            R`(4) Points de contact : par la substitution (racine double), ou en identifiant la tangente à la forme dédoublée.`,
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — tangentes à la parabole y² = 4x issues de Q(−2 ; 1)',
          blocks: [
            { kind: 'para', text: R`**Position de** $Q$ : $y_Q^2=1$ et $4x_Q=-8$. Comme $1>-8$, le point $Q$ est du côté de la parabole qui ne contient pas le foyer : il est extérieur. On attend deux tangentes.` },
            { kind: 'para', text: R`**On cherche les points de contact** $P(x_P\,;y_P)$. Ici $2p=4$, donc $p=2$, et la tangente en $P$ est $y\,y_P=2(x+x_P)$. Elle passe par $Q$ si $y_P=2(-2+x_P)$, soit $y_P=2x_P-4$.` },
            { kind: 'para', text: R`$P$ **est sur la parabole** : $y_P^2=4x_P$. On remplace : $(2x_P-4)^2=4x_P$ $\iff 4x_P^2-20x_P+16=0$ $\iff x_P^2-5x_P+4=0$. Donc $x_P=1$ ou $x_P=4$.` },
            { kind: 'para', text: R`**Deux tangentes.** Pour $x_P=1$ : $y_P=-2$, tangente $-2y=2(x+1)$, soit $y=-x-1$. Pour $x_P=4$ : $y_P=4$, tangente $4y=2(x+4)$, soit $y=\frac{1}{2}x+2$.` },
            { kind: 'para', text: R`**Contrôle** : $Q(-2\,;1)$ est sur les deux droites ($2-1=1$ ✓ et $-1+2=1$ ✓). La condition $k=\frac{p}{2m}$ est vérifiée : $-1=\frac{2}{2\cdot(-1)}$ ✓ et $2=\frac{2}{2\cdot\frac{1}{2}}$ ✓.` },
          ],
        },
        {
          kind: 'astuce',
          label: "Le point de la conique le plus proche d'une droite",
          text:
            R`Une droite $\Delta$ ne coupe pas la conique ? Le point de la conique le plus proche de $\Delta$ est le point de contact d'une tangente **parallèle** à $\Delta$ (même pente). C'est la tangente qui est du côté de $\Delta$. Exemple : l'ellipse $\frac{x^2}{8}+\frac{y^2}{2}=1$ et la droite $x-2y+8=0$ (pente $\frac{1}{2}$). Les tangentes parallèles sont $y=\frac{1}{2}x\pm2$. La plus proche est $y=\frac{1}{2}x+2$, de contact $T(-2\,;1)$. La distance cherchée vaut $\frac{|-2-2+8|}{\sqrt{5}}=\frac{4}{\sqrt{5}}=\frac{4\sqrt{5}}{5}$. Vérifie d'abord que la droite ne coupe pas la conique : sinon la distance minimale est nulle.`,
        },
        {
          kind: 'astuce',
          label: 'Trouver une conique dont on connaît une tangente',
          text:
            R`La condition de tangence fournit une **équation entre** $a^2$ **et** $b^2$. Exemple : l'ellipse $\frac{x^2}{a^2}+\frac{y^2}{2}=1$ est tangente à $y=\frac{1}{2}x+2$ si $4=\frac{a^2}{4}+2$, soit $a^2=8$. Avec deux inconnues $a^2$ et $b^2$, une seconde donnée (un point de la conique, une autre tangente) complète le système.`,
        },
        {
          kind: 'entrainement',
          title: 'Tangentes à une conique',
          generatorId: '6gen62',
          description: [
            "Détermine la tangente en un point, par la dérivée ou la forme dédoublée. Trouve les tangentes de pente donnée ou issues d'un point. Cherche aussi une conique tangente à une droite, et le point le plus proche d'une droite.",
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 62. Tangentes à une conique »',
        },
        {
          kind: 'entrainement',
          title: 'Position d\'une droite et d\'une conique selon un paramètre',
          generatorId: '6gen139',
          description: [
            'Pour les droites y = mx + k, trouve les valeurs de k qui donnent une tangente. Décide ensuite si une droite de la famille est sécante, tangente ou extérieure. Elle peut aussi n\'avoir qu\'un point commun sans être tangente (parallèle à une asymptote ou à l\'axe).',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 139. Position d\'une droite et d\'une conique selon un paramètre »',
        },
      ],
    },
    {
      id: 'proprietes-optiques',
      number: 10,
      title: 'Propriétés optiques des coniques',
      kicker: 'Un rayon lumineux, une tangente, un foyer — trois miroirs, une seule loi.',
      titreCourt: 'Propriétés optiques',
      partie: 'Miroirs et applications',
      // Redécoupage du 16/12/2026 (synthèses du manuel) : héritier de l'ancien point « optique » (une démonstration ajoutée au milieu).
      anciensIds: ['optique'],
      essentiel: [
        R`Parabole : un rayon parallèle à l'axe est réfléchi vers le foyer. Un rayon issu du foyer est réfléchi parallèlement à l'axe.`,
        R`Ellipse : un rayon issu d'un foyer est réfléchi vers l'autre foyer. Hyperbole : un rayon issu d'un foyer repart comme s'il **venait** de l'autre foyer. Un rayon dirigé vers un foyer est renvoyé vers l'autre.`,
        R`Dans les trois cas, la tangente en $P$ fait des angles égaux avec les droites qui joignent $P$ aux foyers. Pour la parabole, ce sont la droite vers le foyer et la parallèle à l'axe.`,
      ],
      enTroisPhrases: [
        'Les coniques réfléchissent la lumière d\'une façon particulière.',
        'Parabole : un rayon parallèle à l\'axe est réfléchi vers le foyer.',
        'Ellipse : un rayon issu d\'un foyer est réfléchi vers l\'autre foyer.',
      ],
      cartes: [
        { question: R`Où placer le capteur d'une antenne parabolique de diamètre $60$ cm et de profondeur $9$ cm ?`, reponse: R`Au foyer, à $\dfrac{D^2}{16h}=\dfrac{3600}{144}=25$ cm du sommet.` },
        { question: R`Un miroir elliptique concentre-t-il un faisceau de rayons parallèles ?`, reponse: R`Non : seule la parabole concentre des rayons parallèles ; l'ellipse renvoie vers un foyer ce qui part de l'autre.` },
        { question: R`Que devient un rayon issu d'un foyer d'un miroir hyperbolique ?`, reponse: R`Il est réfléchi sur la droite qui le relie à l'autre foyer, mais en s'en éloignant. Il semble venir de l'autre foyer.` },
        { question: R`Pourquoi les ondes d'un lithotriteur arrivent-elles toutes en même temps sur le calcul rénal ?`, reponse: R`Tous les trajets foyer → paroi → foyer ont la même longueur $2a$.` },
      ],
      origineCartes: ['optique:0', 'optique:1', 'optique:2', 'optique:3'],
      origineBlocs: ['optique:0', 'optique:1', 'optique:2', 'optique:3', 'optique:4', 'optique:5', 'optique:6', null, 'optique:7', 'optique:8', 'optique:9', 'optique:10', 'optique:11', 'optique:12', 'optique:13', 'optique:14', 'optique:15', 'optique:16', 'optique:17', 'optique:18', 'optique:19', 'optique:20', 'optique:21', 'optique:22', 'optique:23', 'optique:24', 'optique:25', 'optique:26', 'optique:27', 'optique:28', 'optique:29', null, null, 'optique:30'],
      blocks: [
        { kind: 'video', title: 'Propriétés optiques des coniques', youtubeId: 'ITXxHxKQQeM' },
        {
          kind: 'para',
          text:
            "Un rayon lumineux qui frappe un miroir courbe se réfléchit selon la loi de Descartes. L'angle d'arrivée (angle d'incidence) et l'angle de départ (angle de réflexion) sont égaux. On les mesure par rapport à la **tangente** au point d'impact. Or les coniques ont, par rapport à leurs foyers, justement une propriété d'angles égaux. C'est elle qui rend ces réflexions si remarquables !",
        },
        { kind: 'subheading', text: 'A. La parabole' },
        {
          kind: 'intuition',
          label: 'Le secret des miroirs paraboliques',
          text:
            "Imagine des rayons de lumière qui arrivent tous parallèles, comme les rayons du soleil, et qui frappent un miroir courbe. Sur un miroir parabolique, ils rebondissent tous vers le **même point** : le foyer. Peu importe à quelle distance de l'axe chaque rayon a frappé le miroir ! Sur n'importe quelle autre courbe, ils partiraient dans des directions différentes, sans jamais se rejoindre. C'est cette propriété que la démonstration ci-dessous établit.",
        },
        {
          kind: 'definition',
          label: 'Propriété optique de la parabole',
          items: [
            R`Prends un point $P$ d'une parabole et trace la tangente à la parabole en $P$. Trace aussi la droite qui joint $P$ au foyer $F$, et la parallèle à l'axe de symétrie passant par $P$. Ces deux droites font des angles aigus **de même amplitude** (même mesure) avec la tangente.`,
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — propriété optique de la parabole',
          blocks: [
            { kind: 'para', text: R`Soit la parabole $y^2=2px$, de foyer $F\left(\frac{p}{2}\,;0\right)$ et de directrice $d\equiv x=-\frac{p}{2}$. Soit $P(x_P\,;y_P)$ un de ses points, autre que le sommet.` },
            { kind: 'para', text: R`**Où la tangente coupe l'axe.** La tangente en $P$ a pour équation $y\,y_P=p(x+x_P)$ (point [[#tangente-en-un-point]]). Pour $y=0$ : $x=-x_P$. Elle coupe donc l'axe focal en $T(-x_P\,;0)$.` },
            { kind: 'para', text: R`**Le triangle** $FPT$ **est isocèle en** $F$. D'une part $|FT|=\frac{p}{2}-(-x_P)=x_P+\frac{p}{2}$. D'autre part, $P$ est sur la parabole : $|FP|=\text{dist}(P\,;d)=x_P+\frac{p}{2}$. Donc $|FT|=|FP|$, et les angles à la base sont égaux : $\widehat{FTP}=\widehat{FPT}$.` },
            { kind: 'para', text: R`**Angles correspondants.** La parallèle à l'axe menée par $P$ et l'axe focal sont deux parallèles coupées par la tangente. L'angle de cette parallèle avec la tangente est donc égal à $\widehat{FTP}$. Il est donc égal à $\widehat{FPT}$, l'angle entre la tangente et $(PF)$ : c'est la propriété annoncée.` },
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'vectorPlane',
            xMin: -5, xMax: 6, yMin: -3.5, yMax: 6.8125,
            curvesOfY: [{ fn: (y) => (y * y) / 4, tone: 'accent', yMin: -3.5, yMax: 4.89 }],
            vectors: [
              { from: { x: -4, y: 0 }, to: { x: 6, y: 5 }, tone: 'ink', dashed: true, arrow: false },
              { from: { x: 4, y: 4 }, to: { x: 1, y: 0 }, tone: 'good', arrow: false },
              { from: { x: 4, y: 4 }, to: { x: 6, y: 4 }, tone: 'attn', arrow: false },
            ],
            angleArcs: [
              { cx: 4, cy: 4, fromDeg: -153.43, toDeg: -126.87, radiusPx: 22, tone: 'accent' },
              { cx: 4, cy: 4, fromDeg: 0, toDeg: 26.57, radiusPx: 22, tone: 'accent' },
              { cx: -4, cy: 0, fromDeg: 0, toDeg: 26.57, radiusPx: 22, tone: 'accent' },
            ],
            points: [
              { x: 1, y: 0, label: 'F', tone: 'good', labelPos: 'below' },
              { x: 4, y: 4, label: 'P', tone: 'ink', labelPos: 'above' },
              { x: -4, y: 0, label: 'T', tone: 'ink', labelPos: 'below' },
            ],
            caption: R`Parabole $y^2=4x$ ($p=2$, $F(1\,;0)$) et tangente en $P(4\,;4)$, qui coupe l'axe en $T(-4\,;0)$. $|FT|=|FP|=5$ : le triangle $FPT$ est isocèle, et les trois angles marqués sont égaux.`,
          },
        },
        {
          kind: 'exempleLibre',
          label: "Démonstration — l'égalité des angles sur la parabole, par les pentes",
          blocks: [
            { kind: 'para', text: R`Soit $P(x_P\,;y_P)$ un point de la parabole $y^2=2px$, avec $y_P\neq0$ et $x_P\neq\frac{p}{2}$. On note $\alpha$ l'angle aigu entre la tangente $t$ en $P$ et la droite $(PF)$. On note $\beta$ l'angle aigu entre $t$ et la parallèle à l'axe menée par $P$.` },
            { kind: 'para', text: R`**Les pentes.** La tangente $y\,y_P=p(x+x_P)$ a pour pente $m_t=\frac{p}{y_P}$ (point [[#tangente-en-un-point]]). La droite $(PF)$, avec $F\left(\frac{p}{2}\,;0\right)$, a pour pente $m_d=\dfrac{y_P}{x_P-\frac{p}{2}}=\dfrac{2y_P}{2x_P-p}$.` },
            { kind: 'para', text: R`**L'outil** : l'angle aigu $\theta$ entre deux droites de pentes $m_1$ et $m_2$ vérifie $\tan\theta=\left|\dfrac{m_1-m_2}{1+m_1m_2}\right|$ (formule vue dans [[6e-6h/lieux-geometriques]]).` },
            { kind: 'para', text: R`**Numérateur** : $m_t-m_d=\dfrac{p(2x_P-p)-2y_P^2}{y_P(2x_P-p)}$ $=\dfrac{-p(2x_P+p)}{y_P(2x_P-p)}$, car $2y_P^2=4px_P$.` },
            { kind: 'para', text: R`**Dénominateur** : $1+m_t\,m_d=1+\dfrac{2p}{2x_P-p}=\dfrac{2x_P+p}{2x_P-p}$.` },
            { kind: 'para', text: R`**Quotient** : le facteur $\frac{2x_P+p}{2x_P-p}$ se simplifie, et $\tan\alpha=\left|\dfrac{-p}{y_P}\right|=\dfrac{p}{|y_P|}$.` },
            { kind: 'para', text: R`**L'autre angle** : la parallèle à l'axe a une pente nulle, donc $\tan\beta=\left|\dfrac{m_t-0}{1+0}\right|=\dfrac{p}{|y_P|}$. Ainsi $\tan\alpha=\tan\beta$ : les deux angles aigus sont égaux.` },
            { kind: 'para', text: R`**Les cas laissés de côté.** Au sommet ($y_P=0$), la tangente est verticale : $\alpha=\beta=90^\circ$. Si $x_P=\frac{p}{2}$, la droite $(PF)$ est verticale et $y_P=\pm p$. Alors $\tan\beta=\frac{p}{p}=1$, donc $\beta=45^\circ$, et $\alpha=90^\circ-45^\circ=45^\circ$.` },
          ],
        },
        {
          kind: 'methode',
          label: 'Conséquences — le miroir parabolique',
          items: [
            'Dans un miroir parabolique :',
            "tout rayon lumineux **parallèle à l'axe** de symétrie est réfléchi **en direction du foyer** ;",
            "tout rayon lumineux **issu du foyer** est réfléchi **parallèlement à l'axe** de symétrie.",
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'vectorPlane',
            xMin: -4, xMax: 4, yMin: -1, yMax: 6.5,
            curves: [{ fn: (x) => (x * x) / 4, tone: 'accent' }],
            vectors: [
              { from: { x: 3, y: 6.3 }, to: { x: 3, y: 2.25 }, tone: 'attn' },
              { from: { x: 1.5, y: 6.3 }, to: { x: 1.5, y: 0.5625 }, tone: 'attn' },
              { from: { x: -1.5, y: 6.3 }, to: { x: -1.5, y: 0.5625 }, tone: 'attn' },
              { from: { x: -3, y: 6.3 }, to: { x: -3, y: 2.25 }, tone: 'attn' },
              { from: { x: 3, y: 2.25 }, to: { x: 0, y: 1 }, tone: 'good' },
              { from: { x: 1.5, y: 0.5625 }, to: { x: 0, y: 1 }, tone: 'good' },
              { from: { x: -1.5, y: 0.5625 }, to: { x: 0, y: 1 }, tone: 'good' },
              { from: { x: -3, y: 2.25 }, to: { x: 0, y: 1 }, tone: 'good' },
            ],
            points: [{ x: 0, y: 1, label: 'F', tone: 'good', labelPos: 'above' }],
            caption:
              R`Miroir parabolique $x^2=4y$ ($p=2$, foyer $F(0\,;1)$). Quatre rayons parallèles à l'axe arrivent à des distances différentes de l'axe. Après réflexion, ils se rejoignent tous exactement en $F$.`,
          },
        },
        {
          kind: 'astuce',
          label: 'Pourquoi les antennes et les phares sont paraboliques',
          text:
            "Une antenne parabolique reçoit des ondes venues d'un satellite très éloigné, donc presque **parallèles**. Elles se concentrent toutes au foyer, où l'on place le capteur. Un phare de voiture, lui, fonctionne à l'envers. La source est placée au foyer, et le miroir renvoie un faisceau parallèle. Un four solaire exploite la première propriété, un télescope à réflexion aussi.",
        },
        {
          kind: 'exempleLibre',
          label: "Exemple résolu — où placer le capteur d'une antenne parabolique ?",
          blocks: [
            { kind: 'para', text: R`Une antenne parabolique a un diamètre $D=60$ cm et une profondeur $h=9$ cm. La profondeur se mesure le long de l'axe, du sommet jusqu'au plan du bord. À quelle distance du sommet faut-il placer le capteur ?` },
            { kind: 'para', text: R`**Repère** : sommet à l'origine, axe vertical : la coupe de l'antenne est la parabole $x^2=2py$. Le bord est au point $\left(\frac{D}{2}\,;h\right)=(30\,;9)$.` },
            { kind: 'para', text: R`**Paramètre** : $30^2=2p\cdot9 \iff p=\dfrac{900}{18}=50$. Le foyer est à $\dfrac{p}{2}=25$ cm du sommet.` },
            { kind: 'para', text: R`**Formule générale** : $\left(\frac{D}{2}\right)^2=2ph$ donne $p=\dfrac{D^2}{8h}$, et la distance focale (du sommet au foyer) vaut $\dfrac{p}{2}=\dfrac{D^2}{16h}$ — ici $\frac{3600}{144}=25$ cm ✓. Piège : $\frac{D}{2}$ est le **rayon** de l'antenne, et la distance focale vaut $\frac{p}{2}$, pas $p$.` },
          ],
        },
        {
          kind: 'application',
          titre: "Capter un signal venu de l'espace avec une parabole",
          illustrations: [
            {
              kind: 'categoricalBarChart',
              orientation: 'horizontal',
              scale: 'log',
              logMin: -1,
              bars: [
                { label: '0,6 m', value: 0.36, valueLabel: '0,36' },
                { label: '3 m', value: 9, valueLabel: '9' },
                { label: '500 m', value: 250000, valueLabel: '250 000' },
              ],
              footnote: 'FAST : ≈ 700 000 fois plus de signal capté',
              caption:
                "La surface qui capte les ondes grandit comme le carré du diamètre. " +
                "La puissance du signal reçu au foyer aussi. C'est pour ça qu'un " +
                "radiotélescope comme FAST (500 m) écrase une antenne domestique (0,6 m). " +
                "L'échelle est logarithmique pour que les trois tiennent sur le même graphe.",
            },
          ],
          text:
            "Tu viens de voir que tout rayon parallèle à l'axe d'une parabole se réfléchit " +
            "vers le foyer. C'est exactement le principe d'une antenne satellite ou d'un " +
            "radiotélescope. Un satellite de télécommunication est très loin (36 000 km pour " +
            'un satellite géostationnaire). Les ondes radio qu\'il émet arrivent donc presque ' +
            'parallèles entre elles quand elles atteignent la Terre. Une antenne ' +
            'parabolique capte ces ondes sur toute sa surface, parfois sur plusieurs mètres de ' +
            "diamètre. Elle les concentre **toutes** en un seul point, le foyer, où se trouve le " +
            "récepteur (le « LNB »). Plus le diamètre de la parabole est grand, plus elle " +
            'capte d\'ondes, et plus le signal reçu au foyer est puissant. C\'est pour ça que ' +
            'les plus grands radiotélescopes du monde peuvent détecter des signaux radio émis à des milliards ' +
            "d'années-lumière. Le radiotélescope FAST, en Chine, mesure 500 mètres de diamètre.",
          domaines: ['Télécommunications', 'Astronomie'],
          image: {
            src: '/images/application/satellite-dish.jpg',
            alt: 'Antenne parabolique de communication par satellite',
            caption:
              'Antenne parabolique de 28,5 m de la station terrienne de Raisting, Allemagne. ' +
              'Photo : Richard Bartz, CC BY-SA 2.5, via Wikimedia Commons.',
          },
        },
        { kind: 'subheading', text: "B. L'ellipse et l'hyperbole" },
        {
          kind: 'definition',
          label: "Propriété optique de l'ellipse et de l'hyperbole",
          items: [
            R`Prends n'importe quel point $P$ d'une ellipse (ou d'une hyperbole). Les droites qui le joignent aux deux **foyers** font des angles aigus **de même amplitude** avec la tangente en ce point.`,
            R`Pour l'ellipse, la tangente est la bissectrice **extérieure** de l'angle $\widehat{FPF'}$ : elle coupe en deux l'angle qui est à côté. Pour l'hyperbole, elle en est la bissectrice **intérieure** : elle coupe cet angle lui-même en deux.`,
          ],
        },
        {
          kind: 'exempleLibre',
          label: "Démonstration — propriété optique de l'ellipse",
          blocks: [
            { kind: 'para', text: R`Soit $P$ un point de l'ellipse de foyers $F$ et $F'$, et $t$ la tangente en $P$. On admet que $t$ reste à l'extérieur de l'ellipse, sauf en $P$ : pour tout point $M\neq P$ de $t$, $|MF|+|MF'|>2a$.` },
            { kind: 'para', text: R`**Symétrique d'un foyer.** Soit $G$ le symétrique de $F$ par rapport à $t$. Pour tout point $M$ de $t$, $|MF|=|MG|$, donc $|MF|+|MF'|=|MG|+|MF'|\geq|GF'|$ (inégalité triangulaire), avec égalité seulement si $M$ est sur le segment $[GF']$.` },
            { kind: 'para', text: R`$P$ **est le point de** $t$ **qui rend la somme la plus petite** : $|PF|+|PF'|=2a$. Tous les autres points de $t$ donnent plus que $2a$. Le minimum $|GF'|$ est donc atteint en $P$, et $P$ est sur le segment $[GF']$ : $G$, $P$, $F'$ sont alignés.` },
            { kind: 'para', text: R`**Les angles.** Par symétrie, l'angle entre $t$ et $(PF)$ est égal à l'angle entre $t$ et $(PG)$. Comme $G$, $P$, $F'$ sont alignés, ce dernier est opposé par le sommet à l'angle entre $t$ et $(PF')$. Les deux angles sont donc égaux. Pour l'hyperbole, le même raisonnement avec la différence des distances montre que la tangente est la bissectrice intérieure de $\widehat{FPF'}$.` },
          ],
        },
        {
          kind: 'methode',
          label: 'Conséquences — les miroirs elliptique et hyperbolique',
          items: [
            R`Dans un miroir **elliptique**, tout rayon lumineux issu d'un foyer est réfléchi **vers l'autre foyer**.`,
            R`Dans un miroir **hyperbolique**, tout rayon lumineux issu d'un foyer est réfléchi comme s'il **venait de l'autre foyer**. Le rayon réfléchi s'éloigne de cet autre foyer, mais son **prolongement** en arrière passe par lui. Dans l'autre sens, un rayon **dirigé vers** un foyer est renvoyé vers l'autre foyer.`,
          ],
        },
        {
          kind: 'illustration',
          illustration: {
              kind: 'vectorPlane',
              xMin: -6.5, xMax: 6.5, yMin: -6.09375, yMax: 6.09375,
              curves: [
                { fn: (x) => 4 * r(1 - (x * x) / 25), tone: 'accent', xMin: -5, xMax: 5 },
                { fn: (x) => -4 * r(1 - (x * x) / 25), tone: 'accent', xMin: -5, xMax: 5 },
              ],
              vectors: [
                { from: { x: -3, y: 0 }, to: { x: 3, y: 3.2 }, tone: 'attn' },
                { from: { x: 3, y: 3.2 }, to: { x: 3, y: 0 }, tone: 'good' },
                { from: { x: -1.823, y: 6.09375 }, to: { x: 6.5, y: 1.1 }, tone: 'ink', dashed: true, arrow: false },
              ],
              points: [
                { x: 3, y: 0, label: 'F', tone: 'good', labelPos: 'below' },
                { x: -3, y: 0, label: "F'", tone: 'good', labelPos: 'below' },
                { x: 3, y: 3.2, label: 'P', tone: 'ink', labelPos: 'right' },
              ],
              caption:
                R`Miroir elliptique : quel que soit le point d'impact, un rayon parti de $F'$ repasse par $F$. La tangente $3x+5y=25$ y fait le même angle avec $(PF')$ qu'avec $(PF)$.`,
          },
        },
        {
          kind: 'illustration',
          illustration: {
              kind: 'vectorPlane',
              xMin: -7, xMax: 7, yMin: -6.5625, yMax: 6.5625,
              curvesOfY: [
                { fn: (y) => 3 * r(1 + (y * y) / 16), tone: 'accent' },
                { fn: (y) => -3 * r(1 + (y * y) / 16), tone: 'accent' },
              ],
              vectors: [
                { from: { x: -5, y: 0 }, to: { x: 3.75, y: 3 }, tone: 'faint', dashed: true, arrow: false },
                { from: { x: 5, y: 0 }, to: { x: 3.75, y: 3 }, tone: 'attn' },
                { from: { x: 3.75, y: 3 }, to: { x: 7, y: 3 + (3.25 * 3) / 8.75 }, tone: 'good' },
                { from: { x: 1.5, y: -2 }, to: { x: 5.353, y: 6.5625 }, tone: 'ink', dashed: true, arrow: false },
              ],
              angleArcs: [
                { cx: 3.75, cy: 3, fromDeg: -114.23, toDeg: -67.38, radiusPx: 18, tone: 'accent' },
                { cx: 3.75, cy: 3, fromDeg: 18.92, toDeg: 65.77, radiusPx: 18, tone: 'accent' },
              ],
              points: [
                { x: 5, y: 0, label: 'F', tone: 'good', labelPos: 'below' },
                { x: -5, y: 0, label: "F'", tone: 'good', labelPos: 'below' },
                { x: 3.75, y: 3, label: 'P', tone: 'ink', labelPos: 'above' },
              ],
              caption:
                R`Miroir hyperbolique $\frac{x^2}{9}-\frac{y^2}{16}=1$. Le rayon issu de $F$ frappe le miroir en $P\left(\frac{15}{4}\,;3\right)$. Il repart comme s'il venait de $F'$ (prolongement en pointillé). La tangente $20x-9y=48$ fait des angles égaux avec le rayon incident et le rayon réfléchi.`,
          },
        },
        {
          kind: 'atelier',
          tag: 'trois-miroirs-widget',
          label: 'Manipule toi-même : trois miroirs',
          caption:
            'Choisis un miroir et une source, puis fais glisser le point d’impact P. Le rayon réfléchi suit la loi de la réflexion. L’angle entre la tangente et la droite qui va au foyer est mesuré à part : c’est le même. Hyperbole, source en F : c’est le prolongement du rayon réfléchi (pointillés) qui passe par F′. Faisceau parallèle sur l’ellipse : les rayons ne se rejoignent en aucun point.',
        },
        {
          kind: 'astuce',
          label: "De l'ellipse à la parabole : le second foyer part à l'infini",
          text:
            R`La propriété de la parabole est en fait le **cas limite** de celle de l'ellipse ! Éloigne indéfiniment le second foyer $F'$ : les droites $PF'$ deviennent toutes parallèles entre elles — parallèles à l'axe. L'énoncé « $PF$ et $PF'$ font des angles égaux avec la tangente » change alors. Il devient « $PF$ et la parallèle à l'axe font des angles égaux avec la tangente ». C'est exactement la propriété de la parabole. Une seule idée, trois formulations.`,
        },
        {
          kind: 'piege',
          label: "L'ellipse ne concentre pas les rayons parallèles",
          text:
            "La propriété de l'ellipse concerne **les deux foyers**. Elle relie un foyer à l'autre, jamais une direction parallèle à un foyer ! Un faisceau de rayons parallèles envoyé sur un miroir elliptique ne se concentre en **aucun** point. Seul le miroir **parabolique** a cette propriété. Et symétriquement, un rayon issu du foyer d'une parabole ne repasse par aucun « second foyer » : la parabole n'en a qu'un.",
        },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — calculer un rayon réfléchi',
          blocks: [
            { kind: 'para', text: R`**Miroir elliptique** $\dfrac{x^2}{25}+\dfrac{y^2}{16}=1$ ($F(3\,;0)$, $F'(-3\,;0)$). Un rayon issu de $F'$ frappe le miroir en $P\left(4\,;\frac{12}{5}\right)$ (vérification : $\frac{16}{25}+\frac{144/25}{16}=\frac{16}{25}+\frac{9}{25}=1$ ✓). Il est réfléchi vers $F$ : il suit la droite $(PF)$, de pente $\frac{12/5-0}{4-3}=\frac{12}{5}$, soit $y=\frac{12}{5}(x-3)$, ou $12x-5y-36=0$.` },
            { kind: 'para', text: R`**Miroir hyperbolique** $\dfrac{x^2}{9}-\dfrac{y^2}{16}=1$ ($F(5\,;0)$, $F'(-5\,;0)$). Un rayon issu de $F$ frappe le miroir en $P\left(\frac{15}{4}\,;3\right)$. Il repart sur la droite $(F'P)$, de pente $\frac{3-0}{15/4+5}=\frac{12}{35}$ : $12x-35y+60=0$. Mais il ne suit que la **demi-droite** qui part de $P$ et s'éloigne de $F'$ : les points d'abscisse $x\geq\frac{15}{4}$.` },
            { kind: 'para', text: R`**Miroir parabolique** $y^2=4x$ ($F(1\,;0)$). Un rayon issu de $F$ frappe le miroir en $P(4\,;4)$ : il repart parallèlement à l'axe, sur la demi-droite $y=4$, $x\geq4$.` },
            { kind: 'para', text: R`**Contrôle par les angles** (ellipse) : la tangente en $P$ a pour équation $\frac{4x}{25}+\frac{12y}{80}=1$, soit $16x+15y=100$. Elle fait des angles égaux avec $(PF)$ et $(PF')$. C'est ce que garantit la propriété, sans aucun calcul d'angle.` },
          ],
        },
        {
          kind: 'astuce',
          label: 'Applications concrètes des trois miroirs',
          text:
            "**Parabolique** : antenne satellite, phare, four solaire, télescope de Newton. **Elliptique** : lithotritie et « galeries à écho ». Dans la lithotritie, les ondes de choc parties d'un foyer se concentrent sur le calcul rénal placé à l'autre foyer. **Hyperbolique** : le petit miroir secondaire d'un télescope de type Cassegrain. Les rayons réfléchis par le grand miroir parabolique vont vers son foyer. Avant de l'atteindre, ils rencontrent le miroir hyperbolique, dont un foyer est ce même point. Dirigés vers ce foyer, ils sont renvoyés vers l'**autre** foyer de l'hyperbole. Cet autre foyer est derrière le miroir principal, percé en son centre. Le foyer du télescope est ainsi déplacé derrière le grand miroir. La distance focale est allongée sans allonger le tube.",
        },
        {
          kind: 'application',
          titre: "Détruire un calcul rénal sans opération grâce à l'ellipse",
          illustrations: [
            {
              kind: 'vectorPlane',
              xMin: -6,
              xMax: 6,
              yMin: -5.625,
              yMax: 5.625,
              curves: [
                { fn: (x) => 4 * r(1 - (x * x) / 25), tone: 'faint', xMin: -5, xMax: 5 },
                { fn: (x) => -4 * r(1 - (x * x) / 25), tone: 'faint', xMin: -5, xMax: 5 },
              ],
              vectors: [
                { from: { x: -3, y: 0 }, to: { x: 4, y: 2.4 }, tone: 'attn' },
                { from: { x: 4, y: 2.4 }, to: { x: 3, y: 0 }, tone: 'good' },
                { from: { x: -3, y: 0 }, to: { x: 0, y: 4 }, tone: 'attn' },
                { from: { x: 0, y: 4 }, to: { x: 3, y: 0 }, tone: 'good' },
                { from: { x: -3, y: 0 }, to: { x: -2, y: 3.6661 }, tone: 'attn' },
                { from: { x: -2, y: 3.6661 }, to: { x: 3, y: 0 }, tone: 'good' },
              ],
              points: [
                { x: -3, y: 0, label: 'générateur', tone: 'attn', labelPos: 'below' },
                { x: 3, y: 0, label: 'calcul rénal', tone: 'good', labelPos: 'below' },
              ],
              caption:
                "Trois ondes de choc partent du générateur (foyer de gauche). Chacune est " +
                "réfléchie par la paroi elliptique vers le calcul rénal (foyer de droite). " +
                "Les trois trajets ont la même longueur, $2a=10$ : les ondes arrivent " +
                "ensemble, et toute l'énergie se concentre au même point.",
            },
          ],
          text:
            "La propriété optique de l'ellipse dit que tout ce qui part d'un foyer passe par " +
            "l'autre. Elle a une application médicale directe : la **lithotritie " +
            'extracorporelle**. On place le patient pour que son calcul rénal se trouve exactement au ' +
            "second foyer d'un réflecteur en forme d'ellipse. Ici, un « calcul » est une petite pierre dans le rein, au sens médical. " +
            "Un générateur placé au premier " +
            'foyer émet de courtes ondes de choc. Comme elles partent toutes d\'un foyer, ' +
            "l'ellipse les renvoie **toutes** vers le second foyer. Mieux : la définition même " +
            "de l'ellipse dit que chaque trajet générateur → paroi → calcul mesure $2a$. C'est vrai " +
            "quel que soit le point de la paroi touché. Toutes les ondes arrivent donc **en même " +
            "temps** et s'additionnent. Elles ont alors assez d'énergie pour casser le calcul en " +
            'petits morceaux, que le corps élimine ensuite tout seul. Le reste du corps ' +
            "du patient n'est traversé que par des ondes peu puissantes, une à une. Il n'est pas " +
            "abîmé : l'énergie ne se concentre qu'au second foyer, nulle part ailleurs.",
          domaines: ['Médecine'],
          image: {
            src: '/images/application/lithotripsy.jpg',
            alt: 'Appareil de lithotritie extracorporelle par ondes de choc',
            caption:
              "Appareil de thérapie par ondes de choc extracorporelles (ESWT), utilisé entre " +
              'autres pour la lithotritie. Photo : Mattes, CC BY-SA 3.0, via Wikimedia ' +
              'Commons.',
          },
        },
        {
          kind: 'application',
          titre: 'Trouver sa position en mer grâce à des hyperboles',
          illustrations: [
            {
              kind: 'vectorPlane',
              xMin: -7,
              xMax: 7.5,
              yMin: -6.796875,
              yMax: 6.796875,
              curvesOfY: [
                { fn: (y) => 3 * r(1 + (y * y) / 16), tone: 'accent' },
              ],
              vectors: [
                { from: { x: -5, y: 0 }, to: { x: 3.75, y: 3 }, tone: 'attn', dashed: true },
                { from: { x: 5, y: 0 }, to: { x: 3.75, y: 3 }, tone: 'good' },
              ],
              points: [
                { x: -5, y: 0, label: 'émetteur 1', tone: 'ink', labelPos: 'below' },
                { x: 5, y: 0, label: 'émetteur 2', tone: 'ink', labelPos: 'below' },
                { x: 3.75, y: 3, label: 'N', tone: 'bad', labelPos: 'right' },
              ],
              caption:
                "Prends un point de cette branche. Sa distance à l'émetteur 1 (pointillé) " +
                "moins sa distance à l'émetteur 2 (plein) vaut toujours la même constante. Ici, " +
                "9,25 − 3,25 = 6 pour le navire N. C'est exactement ce que mesure la différence " +
                "de temps d'arrivée. Une seule paire d'émetteurs place le navire sur une " +
                "branche d'hyperbole, pas en un point.",
            },
            {
              kind: 'vectorPlane',
              xMin: -7,
              xMax: 7,
              yMin: -6.5625,
              yMax: 6.5625,
              curvesOfY: [
                { fn: (y) => 3 * r(1 + (y * y) / 16), tone: 'accent' },
              ],
              curves: [
                { fn: (x) => 3 * r(1 + (x * x) / 16), tone: 'good' },
              ],
              points: [
                { x: -5, y: 0, label: 'A₁', tone: 'ink', labelPos: 'below' },
                { x: 5, y: 0, label: 'B₁', tone: 'ink', labelPos: 'below' },
                { x: 0, y: -5, label: 'A₂', tone: 'ink', labelPos: 'right' },
                { x: 0, y: 5, label: 'B₂', tone: 'ink', labelPos: 'left' },
                { x: 12 / Math.sqrt(7), y: 12 / Math.sqrt(7), label: 'N', tone: 'bad', labelPos: 'left' },
              ],
              caption:
                "Une deuxième paire d'émetteurs (A₂, B₂, orientée autrement) place le navire " +
                "sur une seconde branche d'hyperbole (verte). Ici, les deux branches se coupent " +
                "en un seul point N. Mais deux branches peuvent aussi se couper en deux " +
                "points. Il faut alors une autre information pour choisir : une troisième paire, ou la " +
                "position estimée.",
            },
          ],
          text:
            "Avant le GPS, les navires et les avions se repéraient avec un système appelé " +
            'LORAN. Des émetteurs radio au sol, à des positions connues et fixes, envoient ' +
            'des signaux en même temps. Il y a une station principale, puis des stations secondaires ' +
            "avec un retard connu, que le récepteur retranche. Un récepteur à bord mesure la " +
            "différence de temps d'arrivée $\\Delta t$ des signaux de deux émetteurs. Cette différence de temps " +
            "donne une différence de distance aux deux émetteurs : $v\\cdot\\Delta t$, avec $v$ la vitesse des ondes. " +
            "Or les points où cette différence reste constante forment justement une **branche d'hyperbole**. " +
            "Ses deux foyers sont les deux émetteurs, et $2a=v\\cdot\\Delta t$ ! Le signe de " +
            "$\\Delta t$ dit de quel émetteur le navire est le plus proche, donc sur quelle " +
            "branche il se trouve. Une seconde paire d'émetteurs place le navire sur une " +
            "seconde branche. L'intersection des deux donne sa position. S'il y a deux points communs, il faut " +
            "encore choisir le bon. Le GPS moderne repose " +
            'sur un principe voisin : il mesure les temps de parcours de signaux venus de ' +
            'satellites. La position est à l\'intersection de sphères (le quatrième ' +
            "satellite sert à corriger l'horloge du récepteur).",
          domaines: ['Navigation', 'Géolocalisation'],
        },
        {
          kind: 'atelier',
          tag: 'loran-widget',
          label: 'Manipule toi-même : le LORAN',
          caption:
            'Chaque paire de stations mesure une différence de distances d = |MA| − |MB| : la vitesse des ondes multipliée par le décalage Δt. Le navire est sur une seule branche d’hyperbole de foyers A et B. C’est celle du côté de la station la plus proche. Fais glisser le navire N ou les stations, ou règle d₁ et d₂. La seconde paire donne une seconde branche. Leurs points communs sont les positions possibles. Il y en a parfois deux (préréglage « Deux positions possibles ») : il faut alors une autre information pour choisir.',
        },
        {
          kind: 'entrainement',
          title: 'Propriétés optiques des coniques',
          generatorId: '6gen63',
          description: [
            "Retrouve, pour l'ellipse, l'hyperbole et la parabole, le trajet d'un rayon réfléchi grâce à leurs propriétés optiques.",
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 63. Propriétés optiques des coniques »',
        },
        {
          kind: 'entrainement',
          title: 'Miroirs en contexte',
          generatorId: '6gen140',
          description: [
            'Antenne satellite, phare, lithotriteur, télescope Cassegrain : reconnais la conique qui convient. Écris son équation et calcule les distances utiles. Ou montre que FT = FP pour expliquer la réflexion vers le foyer.',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 140. Miroirs en contexte »',
        },
        {
          kind: 'entrainement',
          title: 'Hyperbole de navigation : LORAN',
          generatorId: '6gen142',
          description: [
            'Pars du retard entre deux signaux. Déduis-en la différence des distances aux émetteurs et la branche d\'hyperbole où se trouve le navire. Donne son équation, puis la ou les positions possibles sur sa route.',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 142. Hyperbole de navigation : LORAN »',
        },
        {
          kind: 'entrainement',
          title: 'Détective d\'erreurs : coniques',
          generatorId: '6gen143',
          description: [
            'Trouve la ligne fausse dans la copie d\'un élève, explique l\'erreur et corrige. Erreurs possibles : c² = a² − b² pour une hyperbole, côté droit négatif, foyer à p au lieu de p/2, Δ = 0. Ou encore : demi-ellipse, mauvaise branche, miroir elliptique, excentricité.',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 143. Détective d\'erreurs : coniques »',
        },
        {
          kind: 'application',
          titre: 'Concentrer le soleil dans un four géant',
          text: R`À **Odeillo**, dans les Pyrénées françaises, le grand four solaire fonctionne depuis 1970. Sur la pente en face, $63$ miroirs plans orientables suivent le Soleil. Ils renvoient tous ses rayons parallèlement à l'axe d'un immense miroir parabolique. Ce miroir mesure environ $54$ m de haut et $48$ m de large. Il renvoie tous ces rayons vers son **foyer** : c'est la propriété optique de la parabole. Au foyer, une petite zone reçoit toute l'énergie captée, et la température dépasse $3\,000$ °C. Les chercheurs y testent des matériaux qui doivent résister à de très fortes chaleurs.`,
          domaines: ['Énergie', 'Physique'],
        },
        {
          kind: 'historique',
          titre: 'Un télescope à deux miroirs, imaginé en 1672',
          text: R`Vers 1668, **Isaac Newton** (1642–1727) construit l'un des premiers télescopes à miroir. En 1672, le Français **Laurent Cassegrain** propose une autre idée. Un grand miroir parabolique, percé en son centre, renvoie la lumière des étoiles vers son foyer. Avant ce foyer, un petit miroir bombé la renvoie vers l'arrière, à travers le trou. Quand ce petit miroir a la forme d'une hyperbole, l'image est nette : c'est la propriété des deux foyers. Beaucoup de grands télescopes, comme le télescope spatial Hubble, suivent ce principe.`,
        },
        { kind: 'video', title: 'Synthèse du chapitre', youtubeId: 'nebYPmMQg38' },
      ],
    },
  ],
  formulaire: {
    groups: [
      {
        title: 'Parabole',
        formulas: [
          { text: R`$p = \text{dist}(F\,;d)$`, condition: R`$F$ = foyer, $d$ = directrice ; excentricité $e=1$` },
          { text: R`$y^2=2px$`, condition: R`foyer $F\left(\frac{p}{2}\,;0\right)$, directrice $d\equiv x=-\frac{p}{2}$, sommet à l'origine` },
          {
            text: R`$y^2=\pm2px \qquad x^2=\pm2py$`,
            condition: "le carré donne l'axe focal, le signe le sens d'ouverture",
          },
          { text: R`$(y-k)^2=2p(x-h)$`, condition: R`sommet $(h\,;k)$, foyer $\left(h+\frac{p}{2}\,;k\right)$, directrice $x=h-\frac{p}{2}$` },
        ],
      },
      {
        title: 'Ellipse',
        formulas: [
          { text: R`$|PF|+|PF'|=2a$`, condition: R`$|FF'|=2c$ ; existe ssi $a>c$` },
          {
            text: R`$\dfrac{x^2}{a^2}+\dfrac{y^2}{b^2}=1$`,
            condition: R`$b^2=a^2-c^2$ ; sommets $(\pm a\,;0)$, $(0\,;\pm b)$ ; foyers $(\pm c\,;0)$`,
          },
          { text: R`$\dfrac{y^2}{a^2}+\dfrac{x^2}{b^2}=1$`, condition: R`axe focal vertical : foyers $(0\,;\pm c)$ ; $a^2$ est toujours le plus grand dénominateur` },
          { text: R`$c=0 \implies b=a \implies x^2+y^2=a^2$`, condition: 'cercle = ellipse à foyers confondus' },
          { text: R`$\text{aire}=\pi ab$`, condition: R`aire de l'ellipse : le disque de rayon $a$, aplati du facteur $\frac{b}{a}$` },
        ],
      },
      {
        title: 'Hyperbole',
        formulas: [
          { text: R`$\big||PF|-|PF'|\big|=2a$`, condition: R`$|FF'|=2c$ ; existe ssi $c>a$ ; 2 branches` },
          {
            text: R`$\dfrac{x^2}{a^2}-\dfrac{y^2}{b^2}=1$`,
            condition: R`$b^2=c^2-a^2$ ; sommets $(\pm a\,;0)$ ; foyers $(\pm c\,;0)$ ; asymptotes $y=\pm\frac{b}{a}x$`,
          },
          {
            text: R`$\dfrac{y^2}{a^2}-\dfrac{x^2}{b^2}=1$`,
            condition: R`axe focal vertical : sommets $(0\,;\pm a)$, foyers $(0\,;\pm c)$, asymptotes $y=\pm\frac{a}{b}x$`,
          },
          {
            text: R`$x^2-y^2=a^2 \iff XY=\dfrac{a^2}{2}$`,
            condition: R`hyperbole équilatère ($c=a\sqrt{2}$, asymptotes $y=\pm x$) ; à droite, dans le repère de ses asymptotes`,
          },
        ],
      },
      {
        title: 'Excentricité, foyers et directrices',
        formulas: [
          { text: R`$e = \dfrac{c}{a}$`, condition: R`ellipse $0<e<1$, hyperbole $e>1$` },
          {
            text: R`$\dfrac{\text{dist}(P\,;F)}{\text{dist}(P\,;d)} = e$`,
            condition: R`$e<1$ ellipse, $e=1$ parabole, $e>1$ hyperbole ; cercle : $e=0$, sans directrice`,
          },
          { text: R`$x=\pm\dfrac{a^2}{c}$`, condition: R`directrices d'une conique centrée d'axe focal horizontal ($y=\pm\frac{a^2}{c}$ si l'axe est vertical)` },
          { text: R`$\text{dist}(P\,;d)=\dfrac{|ux_P+vy_P+w|}{\sqrt{u^2+v^2}}$`, condition: R`directrice $d\equiv ux+vy+w=0$` },
          {
            text: R`$mx^2+ny^2+qxy+rx+sy+t=0$`,
            condition: R`équation générale ; réduction par translation seulement sans terme en $xy$ ; peut aussi décrire un point, deux droites ou le vide`,
          },
        ],
      },
      {
        title: 'Rayons focaux et aire du triangle focal',
        formulas: [
          { text: R`$|PF|=a-ex \qquad |PF'|=a+ex$`, condition: R`ellipse, $F(c\,;0)$ ; donc $a-c\leq|PF|\leq a+c$ (périhélie $a-c$, aphélie $a+c$)` },
          {
            text: R`$|PF'| = \dfrac{2a}{k+1} \qquad |PF| = \dfrac{2ak}{k+1}$`,
            condition: R`à partir du rapport $k=\frac{|PF|}{|PF'|}$`,
          },
          {
            text: R`$\cos(\widehat{FPF'}) = \dfrac{|PF|^2+|PF'|^2-4c^2}{2|PF|\,|PF'|}$`,
            condition: R`$c^2=a^2-b^2$ (loi des cosinus)`,
          },
          { text: R`$\text{aire} = \dfrac{1}{2}|PF|\,|PF'|\sin(\widehat{FPF'})$`, condition: R`ou directement $\text{aire}=b^2\tan\dfrac{\theta}{2}$, avec $\theta=\widehat{FPF'}$` },
        ],
      },
      {
        title: 'Intersection, tangentes et réflexion',
        formulas: [
          {
            text: R`substituer la droite dans la conique`,
            condition: R`second degré : $\Delta>0$ sécante, $\Delta=0$ tangente, $\Delta<0$ extérieure ; coefficient de $x^2$ nul : un seul point, sans tangence`,
          },
          {
            text: R`$f'(x_P) = -\dfrac{b^2x_P}{a^2y_P}$`,
            condition: R`pente de la tangente à l'ellipse ; $+\frac{b^2x_P}{a^2y_P}$ pour l'hyperbole ; $\frac{p}{y_P}$ pour la parabole $y^2=2px$`,
          },
          {
            text: R`$\dfrac{xx_P}{a^2} \pm \dfrac{yy_P}{b^2} = 1$`,
            condition: 'forme dédoublée — ellipse (+), hyperbole (−)',
          },
          { text: R`$yy_P=p(x+x_P)$`, condition: R`tangente à la parabole $y^2=2px$ en $P$` },
          {
            text: R`$k^2=a^2m^2\pm b^2$`,
            condition: R`$y=mx+k$ tangente à l'ellipse (+) ou à l'hyperbole d'axe horizontal (−) ; parabole $y^2=2px$ : $k=\frac{p}{2m}$`,
          },
          {
            text: R`$y=mx+\dfrac{p}{2m}$`,
            condition: R`tangente de pente $m\neq0$ à la parabole $y^2=2px$, de point de contact $\left(\dfrac{p}{2m^2}\,;\dfrac{p}{m}\right)$`,
          },
          {
            text: R`$PF$ et $PF'$ font des angles égaux avec la tangente en $P$`,
            condition: R`ellipse : rayon issu d'un foyer → vers l'autre ; hyperbole : il semble venir de l'autre foyer`,
          },
          { text: R`$\dfrac{D^2}{16h}$`, condition: R`distance du sommet au foyer d'une antenne parabolique de diamètre $D$ et de profondeur $h$` },
        ],
      },
    ],
  },

  recap: {
    table: {
      headers: ['Notion', 'Point clé'],
      rows: [
        ['Parabole — définition', R`lieu des points équidistants d'un point $F$ (foyer) et d'une droite $d$ (directrice), $p=\text{dist}(F\,;d)$`],
        ['Parabole — équation', R`$y^2=2px$, avec $F\left(\dfrac{p}{2}\,;0\right)$ et $d\equiv x=-\dfrac{p}{2}$ ; sommet à l'origine`],
        ['Parabole — 4 orientations', R`$y^2=\pm 2px$ (axe focal horizontal), $x^2=\pm 2py$ (axe focal vertical) — le carré donne l'axe, le signe le sens`],
        ['Ellipse — définition', R`$|PF|+|PF'|=2a$, $|FF'|=2c$, existe ssi $a>c$`],
        ['Ellipse — équation', R`$\dfrac{x^2}{a^2}+\dfrac{y^2}{b^2}=1$ avec $b^2=a^2-c^2$ ; sommets $(\pm a\,;0)$, $(0\,;\pm b)$ ; foyers $(\pm c\,;0)$ ; $a^2$ = plus grand dénominateur`],
        ['Ellipse — vocabulaire', R`grand axe $2a$, petit axe $2b$, distance focale $2c$ ; 2 axes de symétrie, 1 centre, 4 sommets`],
        ['Cercle et ellipse', R`toute ellipse = cercle aplati du facteur $\dfrac{b}{a}$ ; $c=0 \implies b=a \implies x^2+y^2=a^2$ ; aire $\pi ab$`],
        ['Hyperbole — définition', R`$\big||PF|-|PF'|\big|=2a$, existe ssi $c>a$ ; 2 branches`],
        ['Hyperbole — équation', R`$\dfrac{x^2}{a^2}-\dfrac{y^2}{b^2}=1$ avec $b^2=c^2-a^2$ ; sommets $(\pm a\,;0)$ ; asymptotes $y=\pm\dfrac{b}{a}x$ ; axe vertical : $\dfrac{y^2}{a^2}-\dfrac{x^2}{b^2}=1$, asymptotes $y=\pm\dfrac{a}{b}x$`],
        ['Hyperbole équilatère', R`$c=a\sqrt{2} \implies x^2-y^2=a^2$, asymptotes $y=\pm x$ ; dans le repère de ses asymptotes : $XY=\dfrac{a^2}{2}$`],
        ['Caractérisation focale', R`$\dfrac{\text{dist}(P\,;F)}{\text{dist}(P\,;d)} = e$ : $e<1$ ellipse, $e=1$ parabole, $e>1$ hyperbole ; cercle : $e=0$, sans directrice`],
        ['Excentricité et directrices', R`$e = \dfrac{c}{a}$ ; directrices d'une conique centrée : $x=\pm\dfrac{a^2}{c}$`],
        ['Dandelin-Quételet', R`foyers = contacts des 2 sphères inscrites avec le plan de section ; preuve par $|PF|+|PF'|=|PM|+|PM'|=|MM'|$`],
        ['Équation générale', R`$mx^2+ny^2+qxy+rx+sy+t=0$, $(m\,;n\,;q)\neq(0\,;0\,;0)$ — parfois un point, deux droites ou le vide`],
        ['Réduction par translation', R`possible ssi **pas** de terme en $xy$ ; compléter les carrés, puis $x'=x-x_0$, $y'=y-y_0$ ; un seul carré : $(y-k)^2=2p(x-h)$`],
        ['Cas dégénérés', R`$(x-1)^2+4(y+2)^2=0$ : un point ; $=-3$ : vide ; $(x-1)^2=4y^2$ : deux droites`],
        ['Rayons focaux', R`$|PF|=a-ex$, $|PF'|=a+ex$ ; $a-c\leq|PF|\leq a+c$ ; rapport $k$ : $|PF'|=\dfrac{2a}{k+1}$`],
        ['Aire du triangle focal', R`loi des cosinus avec $4c^2$, puis $\dfrac{1}{2}|PF|\,|PF'|\sin\theta$, ou $b^2\tan\dfrac{\theta}{2}$ ; exemple $a=5$, $b=4$, $k=2$ : $\dfrac{8\sqrt{14}}{3}$`],
        ['Excentricité par condition', R`$b=c$ ou angle droit en $B(0\,;b) \to e=\dfrac{\sqrt{2}}{2}$ ; $\dfrac{2a}{e} = k\cdot2ae \to e=\dfrac{1}{\sqrt{k}}$ ($k>1$)`],
        ['Intersection droite-conique', R`substituer : second degré → $\Delta>0$ sécante, $\Delta=0$ tangente, $\Delta<0$ extérieure ; premier degré (droite parallèle à une asymptote ou à l'axe) → un seul point, sans tangence`],
        ['Intersection de deux coniques', R`combiner les équations pour éliminer un terme, puis résoudre avec l'une d'elles ; jusqu'à 4 points`],
        ['Tangente — par la dérivée', R`choisir la branche contenant $P$, puis pente $-\dfrac{b^2x_P}{a^2y_P}$ (ellipse), $\dfrac{b^2x_P}{a^2y_P}$ (hyperbole), $\dfrac{p}{y_P}$ (parabole)`],
        ['Tangente — forme dédoublée', R`$\dfrac{xx_P}{a^2} \pm \dfrac{yy_P}{b^2} = 1$ (ellipse / hyperbole) ; $yy_P=p(x+x_P)$ (parabole) ; sommets : tangente verticale`],
        ['Condition de tangence', R`$y=mx+k$ : $k^2=a^2m^2+b^2$ (ellipse), $k^2=a^2m^2-b^2$ (hyperbole), $k=\dfrac{p}{2m}$ (parabole)`],
        ['Tangentes issues d\'un point', R`droite par $Q$ et condition de tangence, ou tangente en $P$ qui passe par $Q$ ; point extérieur : 2 tangentes, point de la conique : 1, point intérieur : 0`],
        ['Propriété optique — parabole', R`rayon parallèle à l'axe → réfléchi vers le foyer ; rayon issu du foyer → réfléchi parallèlement à l'axe`],
        ['Propriété optique — ellipse / hyperbole', R`$PF$ et $PF'$ font des angles égaux avec la tangente ; ellipse : rayon issu d'un foyer → vers l'autre ; hyperbole : il semble venir de l'autre`],
      ],
    },
    forward:
      "Retiens surtout ceci : un même rapport de distances — l'excentricité — engendre trois courbes distinctes selon sa valeur. C'est un bel exemple de la façon dont un seul énoncé algébrique peut recouvrir des objets géométriques très différents. Avec les propriétés optiques, c'est aussi l'aboutissement de tout le programme de géométrie analytique de la 6e.",
    entrainement: {
      kind: 'entrainement',
      title: 'Les coniques — quiz vrai/faux',
      generatorId: '6gen73',
      description: [
        'Des affirmations vrai/faux réparties par thème, qui reprennent tout le chapitre. Un seul essai par question, la justification est toujours révélée.',
      ],
      chantier: '6e-6h',
      whereLabel: '6e (6h) → « 73. Les coniques — quiz vrai/faux »',
    },
  },
  lexique: lexiqueConiques,
}
