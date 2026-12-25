import type { ChapterContent } from '../../types'
import { lexiquePrimitivesIntegrales } from '../../lexiques/6e-6h/primitives-integrales'

const R = String.raw

export const primitivesIntegrales: ChapterContent = {
  level: '6e (6h)',
  levelSlug: '6e-6h',
  chapterNumber: 4,
  title: 'Intégrales et primitives',
  slug: 'primitives-integrales',
  lede:
    'Dériver, c\'est passer d\'une fonction à sa pente. **Intégrer**, c\'est exactement l\'inverse : tu repars de la pente pour retrouver la fonction de départ. Ce chapitre construit cette idée pas à pas. Tout repose sur un seul théorème central : le théorème fondamental de l\'analyse. Ensuite, tu t\'en sers partout : aires, volumes de révolution, longueurs d\'arc et problèmes de cinématique (l\'étude des mouvements).',

  sections: [
    {
      id: 'integrale-definie',
      number: 1,
      title: 'Qu\'est-ce qu\'une intégrale définie ?',
      kicker: 'rectangles minorants et majorants, limite commune, signe, bornes échangées',
      titreCourt: 'Intégrale définie',
      partie: 'L\'intégrale définie',
      // Redécoupage du 16/12/2026 (synthèses du manuel) : héritier principal de l'ancien point « integralesdefinies ».
      anciensIds: ['integralesdefinies'],
      essentiel: [
        R`L'aire sous une courbe est coincée entre deux sommes de rectangles : $\Delta x \sum m_i \le A \le \Delta x \sum M_i$, avec $\Delta x = \dfrac{b-a}{n}$.`,
        R`Quand $n$ grandit sans fin, les deux sommes ont la même limite. C'est l'**intégrale définie** $\int_a^b f(x)dx$.`,
        'L\'intégrale est une somme **signée** : les aires sous l\'axe comptent négativement. Échanger les bornes change le signe : $\\int_b^a f(x)dx = -\\int_a^b f(x)dx$.',
      ],
      enTroisPhrases: [
        'Une intégrale définie mesure une aire signée entre la courbe et l\'axe.',
        R`On l'obtient en coinçant l'aire entre des rectangles de plus en plus fins.`,
        'Les aires sous l\'axe comptent en négatif ; échanger les bornes change le signe.',
      ],
      cartes: [
        { question: R`On partage $[a;b]$ en $n$ sous-intervalles de même longueur. Que vaut $\Delta x$ ?`, reponse: R`$\Delta x = \dfrac{b-a}{n}$.` },
        { question: R`$f \le 0$ sur $[a;b]$ et l'aire entre la courbe et l'axe vaut 5. Que vaut $\int_a^b f(x)dx$ ?`, reponse: R`$-5$ : sous l'axe, l'intégrale est l'opposé de l'aire.` },
        { question: R`On sait que $\int_1^4 f(x)dx = 7$. Que vaut $\int_4^1 f(x)dx$ ?`, reponse: R`$-7$ : échanger les bornes change le signe.` },
      ],
      origineCartes: [null, null, null],
      origineBlocs: ['integralesdefinies:0', 'integralesdefinies:2', 'integralesdefinies:3', 'integralesdefinies:4', 'integralesdefinies:5', 'integralesdefinies:6', null, 'integralesdefinies:7', null],
      blocks: [
        { kind: 'video', title: 'Qu\'est-ce qu\'une intégrale définie ?', youtubeId: 'ntRTUhtqNPg' },
        {
          kind: 'intuition',
          label: 'Instantané ou accumulé ?',
          text:
            'Une dérivée mesure un débit à un instant précis. Par exemple, la vitesse à laquelle une piscine se remplit, à la seconde où tu regardes. Une **intégrale**, c\'est tout l\'inverse. Elle additionne ce débit sur toute une durée, pour te donner le volume **total** accumulé. Ce n\'est pas une valeur à un seul instant : c\'est une vraie somme, qui n\'oublie aucun instant.',
        },
        {
          kind: 'definition',
          label: 'Comment définit-on l\'intégrale, avant même de connaître une primitive ?',
          items: [
            'Prends f continue et positive sur [a;b]. Les nombres a et b sont les bornes. Partage cet intervalle en n sous-intervalles de même longueur $\\Delta x=\\dfrac{b-a}{n}$. Sur chacun, note $m_i$ la plus petite valeur prise par $f$, et $M_i$ la plus grande.',
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'curvePlot',
            curves: [{ fn: (x) => 0.15 * x * x + 0.4, tone: 'accent', xMin: -0.5, xMax: 4.3 }],
            xMin: -0.5,
            xMax: 4.6,
            xTicks: [0, 1, 2, 3, 4],
            fixedYRange: { min: -0.5, max: 3.3 },
            shadedRegions: [
              { from: 0, to: 1, upper: () => 0.15 * 0 * 0 + 0.4, tone: 'accent' },
              { from: 1, to: 2, upper: () => 0.15 * 1 * 1 + 0.4, tone: 'accent' },
              { from: 2, to: 3, upper: () => 0.15 * 2 * 2 + 0.4, tone: 'accent' },
              { from: 3, to: 4, upper: () => 0.15 * 3 * 3 + 0.4, tone: 'accent' },
            ],
            textLabels: [
              { x: 0.5, y: -0.15, text: 'x1', tone: 'faint', anchor: 'middle' },
              { x: 1.5, y: -0.15, text: 'x2', tone: 'faint', anchor: 'middle' },
              { x: 2.5, y: -0.15, text: 'x3', tone: 'faint', anchor: 'middle' },
              { x: 3.5, y: -0.15, text: 'x4', tone: 'faint', anchor: 'middle' },
              { x: 4.4, y: 3.1, text: 'y=f(x)', tone: 'accent', anchor: 'end' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption: 'Rectangles minorants, de hauteur mᵢ : leur aire totale sous-estime l\'aire réelle',
          },
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'curvePlot',
            curves: [{ fn: (x) => 0.15 * x * x + 0.4, tone: 'accent', xMin: -0.5, xMax: 4.3 }],
            xMin: -0.5,
            xMax: 4.6,
            xTicks: [0, 1, 2, 3, 4],
            fixedYRange: { min: -0.5, max: 3.3 },
            shadedRegions: [
              { from: 0, to: 1, upper: () => 0.15 * 1 * 1 + 0.4, tone: 'good' },
              { from: 1, to: 2, upper: () => 0.15 * 2 * 2 + 0.4, tone: 'good' },
              { from: 2, to: 3, upper: () => 0.15 * 3 * 3 + 0.4, tone: 'good' },
              { from: 3, to: 4, upper: () => 0.15 * 4 * 4 + 0.4, tone: 'good' },
            ],
            textLabels: [
              { x: 0.5, y: -0.15, text: 'x1', tone: 'faint', anchor: 'middle' },
              { x: 1.5, y: -0.15, text: 'x2', tone: 'faint', anchor: 'middle' },
              { x: 2.5, y: -0.15, text: 'x3', tone: 'faint', anchor: 'middle' },
              { x: 3.5, y: -0.15, text: 'x4', tone: 'faint', anchor: 'middle' },
              { x: 4.4, y: 3.1, text: 'y=f(x)', tone: 'accent', anchor: 'end' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption: 'Rectangles majorants, de hauteur Mᵢ : leur aire totale surestime l\'aire réelle',
          },
        },
        {
          kind: 'methode',
          label: 'Définition — intégrale définie',
          items: [
            'Les rectangles de hauteur mᵢ restent sous la courbe : ce sont les rectangles minorants. Ceux de hauteur Mᵢ dépassent au-dessus : ce sont les rectangles majorants. L\'aire A sous la courbe est donc coincée entre ces deux sommes de rectangles : $\\Delta x \\sum_{i=1}^{n} m_i \\le A \\le \\Delta x \\sum_{i=1}^{n} M_i$.',
            'Quand n grandit sans fin, ces deux sommes se rapprochent d\'une **même limite** (on l\'admet). Cette limite commune s\'appelle l\'**intégrale définie** de f entre a et b. On la note $\\int_a^b f(x)dx$. La même démarche marche pour toute fonction f continue, même si elle n\'est pas positive.',
          ],
        },
        {
          kind: 'definition',
          label: 'Lire et écrire une intégrale définie',
          items: [
            R`Dans $\int_a^b f(x)dx$, le signe $\int$ est un S allongé, pour « somme ». On le doit à Leibniz. Le $dx$ rappelle la largeur $\Delta x$ des rectangles.`,
            R`Si $f \ge 0$ sur $[a;b]$, l'intégrale est l'aire de la région entre la courbe, l'axe des abscisses et les droites $x = a$ et $x = b$.`,
            R`Si $f \le 0$ sur $[a;b]$, les rectangles sont sous l'axe. L'intégrale vaut alors l'**opposé** de cette aire : c'est une aire signée.`,
            R`Par convention, $\int_b^a f(x)dx = -\int_a^b f(x)dx$ : échanger les bornes change le signe.`,
          ],
        },
        {
          kind: 'historique',
          titre: 'Donner un sens rigoureux à l\'aire sous une courbe',
          text:
            'La définition que tu viens de voir encadre l\'aire par des rectangles de plus en plus fins. Elle porte le nom du mathématicien allemand **Bernhard Riemann**. Il la rédige en 1854, dans un texte d\'habilitation resté célèbre (une sorte d\'examen pour devenir professeur). Avant lui, Newton et Leibniz savaient déjà calculer des intégrales grâce au théorème fondamental. Mais personne n\'avait dit **précisément** ce qu\'est une intégrale, sans passer par le calcul d\'une primitive. Riemann comble ce manque. Il découpe l\'aire en rectangles minorants et majorants. Puis il fait grandir leur nombre $n$ vers l\'infini : c\'est exactement ce que tu viens d\'étudier. Voilà pourquoi on parle encore aujourd\'hui de **somme de Riemann** et d\'**intégrale de Riemann**.',
          image: {
            src: '/images/historique/riemann.jpg',
            alt: 'Portrait de Bernhard Riemann',
            caption: 'Bernhard Riemann (1826–1866), photographie d\'époque.',
          },
        },
        {
          kind: 'historique',
          titre: R`Encadrer pour mesurer : une idée grecque`,
          text: R`Au 4e siècle avant J.-C., le Grec **Eudoxe de Cnide** trouve une façon de mesurer une figure courbe. Il la coince entre des figures simples, placées dedans et autour, de plus en plus proches. On l'appelle la méthode d'exhaustion. Archimède la reprend un siècle plus tard (point [[#aires]]). L'encadrement par des rectangles de ce point suit la même idée. Il manquait seulement la notion de limite, précisée bien plus tard.`,
        },
      ],
    },
    {
      id: 'approximation-numerique',
      number: 2,
      title: 'Approcher une intégrale : rectangles, point milieu, trapèzes',
      kicker: 'sommes de rectangles, méthode du point milieu, méthode des trapèzes',
      titreCourt: 'Approcher une intégrale',
      partie: 'L\'intégrale définie',
      essentiel: [
        R`Sans primitive, on approche $\int_a^b f(x)dx$ par une somme d'aires : rectangles, point milieu ou trapèzes. Plus $n$ est grand, plus la valeur approchée est précise.`,
        R`**Point milieu** : $\int_a^b f(x)dx \approx \Delta x\,[f(a_1) + \ldots + f(a_n)]$, où $a_i$ est le milieu de $[x_{i-1};x_i]$.`,
        R`**Trapèzes** : $\int_a^b f(x)dx \approx \dfrac{\Delta x}{2}[f(x_0) + f(x_n) + 2(f(x_1)+\ldots+f(x_{n-1}))]$.`,
      ],
      enTroisPhrases: [
        R`Sans primitive, on peut quand même trouver une valeur approchée d'une intégrale.`,
        R`On additionne des aires de rectangles ou de trapèzes, de plus en plus fins.`,
        R`Le point milieu prend la hauteur au milieu ; le trapèze relie deux points de la courbe.`,
      ],
      cartes: [
        { question: 'Approche $\\int_0^4 x^2 dx$ par 4 trapèzes.', reponse: '$\\dfrac{1}{2}[0+16+2(1+4+9)] = 22$, pour une valeur exacte de $\\dfrac{64}{3}$.' },
        { question: R`Méthode du point milieu : quelle hauteur a le rectangle construit sur $[x_{i-1};x_i]$ ?`, reponse: R`$f(a_i)$, où $a_i$ est le milieu de $[x_{i-1};x_i]$.` },
        { question: R`Approche $\int_0^2 x^2 dx$ par le point milieu, avec 2 sous-intervalles.`, reponse: R`$1 \cdot [f(0{,}5) + f(1{,}5)] = 0{,}25 + 2{,}25 = 2{,}5$, pour une valeur exacte de $\dfrac{8}{3}$.` },
      ],
      origineCartes: ['integralesdefinies:3', null, null],
      origineBlocs: [null, null, null, null, 'integralesdefinies:23', 'integralesdefinies:24', 'integralesdefinies:25', 'integralesdefinies:26', null, 'integralesdefinies:27', null, null],
      blocks: [
        {
          kind: 'para',
          text: R`Souvent, on ne trouve pas de primitive de $f$. Parfois, on ne connaît même que quelques valeurs mesurées. On cherche alors une valeur approchée de l'intégrale. Les sommes de rectangles du point [[#integrale-definie]] en donnent déjà deux : une trop petite (rectangles minorants) et une trop grande (rectangles majorants). Deux autres méthodes sont souvent plus précises : le point milieu et les trapèzes.`,
        },
        { kind: 'subheading', text: R`La méthode du point milieu` },
        {
          kind: 'methode',
          label: 'Méthode du point milieu',
          items: [
            R`Partage $[a;b]$ en $n$ sous-intervalles de même longueur $\Delta x = \dfrac{b-a}{n}$.`,
            R`Sur chaque sous-intervalle $[x_{i-1};x_i]$, prends son milieu $a_i$. Construis un rectangle de base $\Delta x$ et de hauteur $f(a_i)$.`,
            R`Additionne les aires signées de ces rectangles : $\int_a^b f(x)dx \approx \Delta x\,\big[f(a_1) + f(a_2) + \ldots + f(a_n)\big]$. Plus $n$ est grand, plus la valeur approchée est précise.`,
            R`Les sous-intervalles peuvent aussi avoir des longueurs différentes. On additionne alors les produits $\Delta x_i \cdot f(a_i)$, avec $\Delta x_i = x_i - x_{i-1}$.`,
          ],
        },
        {
          kind: 'exemple',
          badge: R`point milieu : x² − 1 sur [−2 ; 2]`,
          formula: R`Approche $\int_{-2}^{2}\left(x^2-1\right)dx$ par la méthode du point milieu, avec 8 sous-intervalles.`,
          steps: [
            { tag: R`Δx = 4 ⁄ 8 = 0,5 ; milieux ±0,25, ±0,75, ±1,25 et ±1,75`, text: R`$f(-0{,}25) = f(0{,}25) = -0{,}9375$ ; $f(-0{,}75) = f(0{,}75) = -0{,}4375$ ; $f(-1{,}25) = f(1{,}25) = 0{,}5625$ ; $f(-1{,}75) = f(1{,}75) = 2{,}0625$` },
            { tag: R`chaque valeur compte deux fois (milieux opposés)`, text: R`$0{,}5 \cdot 2 \cdot \left(-0{,}9375 - 0{,}4375 + 0{,}5625 + 2{,}0625\right) = 1 \cdot 1{,}25$` },
          ],
          result: { tag: R`résultat`, text: R`$\int_{-2}^{2}\left(x^2-1\right)dx \approx 1{,}25$. Les rectangles sous l'axe comptent en négatif.` },
        },
        { kind: 'subheading', text: 'Pour aller plus loin — approcher numériquement une intégrale : la méthode des trapèzes' },
        {
          kind: 'methode',
          label: 'Méthode',
          items: [
            'Parfois, tu ne trouves pas de formule pour la primitive. Ou tu n\'as que quelques mesures, prises à certains moments. Tu peux alors approcher $\\int_a^b f(x)dx$. Remplace chaque rectangle de l\'encadrement par un **trapèze** qui relie ($x_{i-1}$;$f(x_{i-1})$) à ($x_i$;$f(x_i)$) :',
            '$\\int_a^b f(x)dx \\approx \\dfrac{\\Delta x}{2}[f(x_0) + f(x_n) + 2(f(x_1)+\\ldots+f(x_{n-1}))]$',
            'C\'est la méthode des trapèzes. Plus n (le nombre de sous-intervalles) est grand, plus cette valeur approchée est précise.',
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'curvePlot',
            curves: [{ fn: (x) => x * x, tone: 'accent', xMin: 0, xMax: 4.3 }],
            xMin: -0.4,
            xMax: 4.6,
            xTicks: [0, 1, 2, 3, 4],
            fixedYRange: { min: -1.6, max: 18 },
            shadedRegions: [
              { from: 0, to: 1, upper: (x) => 0 + (1 - 0) * (x - 0), tone: 'accent' },
              { from: 1, to: 2, upper: (x) => 1 + (4 - 1) * (x - 1), tone: 'accent' },
              { from: 2, to: 3, upper: (x) => 4 + (9 - 4) * (x - 2), tone: 'accent' },
              { from: 3, to: 4, upper: (x) => 9 + (16 - 9) * (x - 3), tone: 'accent' },
            ],
            textLabels: [{ x: 4.4, y: 17.5, text: 'y=x²', tone: 'accent', anchor: 'end' }],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption:
              'Quatre trapèzes approchent l\'aire sous y=x² sur [0;4]. Chaque corde passe au-dessus de la courbe convexe : la valeur approchée est donc trop grande',
          },
        },
        {
          kind: 'exempleLibre',
          blocks: [
            {
              kind: 'para',
              text: 'Approche $\\int_0^4 x^2 dx$ par la méthode des trapèzes, avec 4 sous-intervalles (Δx=1) :',
            },
            { kind: 'para', text: '$\\int_0^4 x^2 dx \\approx \\dfrac{1}{2}[0+16+2(1+4+9)] = \\dfrac{1}{2}(16+28) = 22$' },
            {
              kind: 'para',
              text:
                'La valeur exacte se trouve avec le théorème fondamental (point [[#theoreme-fondamental]]) : une primitive de $x^2$ est $\\dfrac{x^3}{3}$. Elle vaut $\\dfrac{64}{3} \\approx 21{,}33$. La valeur approchée par les trapèzes (22) est donc un peu trop grande. En effet, la parabole (la courbe de y = x²) est **convexe (tournée vers le haut)** : chaque trapèze passe au-dessus de la courbe.',
            },
          ],
        },
        {
          kind: 'astuce',
          label: 'Quelle méthode est la plus précise ?',
          text: R`Reprends $\int_{-2}^{2}\left(x^2-1\right)dx$ avec 8 sous-intervalles. Le point milieu donne $1{,}25$ et les trapèzes donnent $1{,}5$. La valeur exacte vaut $\dfrac{4}{3} \approx 1{,}333$ (point [[#theoreme-fondamental]]). L'erreur du point milieu ($0{,}083$) est deux fois plus petite que celle des trapèzes ($0{,}167$). Sur cette courbe tournée vers le haut, les trapèzes donnent trop et le point milieu trop peu.`,
        },
        {
          kind: 'atelier',
          tag: 'sommes-riemann-widget',
          label: 'Manipule toi-même — plus n grandit, plus c\'est précis',
          caption:
            'Choisis une fonction et une méthode, puis fais grandir n. L\'encadrement minorant ≤ I ≤ majorant se resserre autour de la valeur exacte, et l\'erreur fond. Compare le point milieu et les trapèzes : à n égal, lequel est le plus précis ? Le réglage $x^2$, $n = 4$, trapèzes redonne l\'exemple résolu (22 contre $\\dfrac{64}{3}$).',
        },
        {
          kind: 'historique',
          titre: R`Fermat et les rectangles de largeurs inégales`,
          text: R`Au milieu du 17e siècle, le Français **Pierre de Fermat** calcule l'aire sous les courbes $y = x^n$. Son idée : des rectangles de largeurs **inégales**. Chaque largeur est la précédente multipliée par un même nombre, comme dans une suite géométrique. Les aires des rectangles forment alors aussi une suite géométrique, facile à additionner. Les rectangles n'ont donc pas besoin d'avoir tous la même largeur.`,
        },
        { kind: 'video', title: 'Approcher une intégrale : point milieu et trapèzes', youtubeId: 'eN4HB93pO8s' },
      ],
    },
    {
      id: 'proprietes-integrale',
      number: 3,
      title: 'Propriétés de l\'intégrale définie',
      kicker: 'linéarité, aire nulle, additivité, positivité, ordre, variable muette',
      titreCourt: 'Propriétés',
      partie: 'L\'intégrale définie',
      essentiel: [
        R`**Linéarité** : $\int_a^b (f+g) = \int_a^b f + \int_a^b g$ et $\int_a^b k\,f = k\int_a^b f$. **Additivité** : $\int_a^b f = \int_a^c f + \int_c^b f$.`,
        R`$\int_a^a f(x)dx = 0$. Si $a < b$ et $f \ge 0$ sur $[a;b]$, alors $\int_a^b f(x)dx \ge 0$. Si $f \le g$ sur $[a;b]$, alors $\int_a^b f \le \int_a^b g$.`,
        R`Si $m \le f(x) \le M$ sur $[a;b]$, alors $m(b-a) \le \int_a^b f(x)dx \le M(b-a)$.`,
      ],
      enTroisPhrases: [
        R`Ces propriétés permettent de calculer ou de comparer des intégrales sans primitive.`,
        R`On peut couper l'intervalle en morceaux et additionner : c'est l'additivité.`,
        R`Si $f \le g$ sur $[a;b]$, l'intégrale de $f$ est la plus petite.`,
      ],
      cartes: [
        { question: 'f vaut 2 sur [0;3] et −1 sur [3;5] : intégrale et aire ?', reponse: '$\\int_0^5 f(x)dx = 6 - 2 = 4$, mais l\'aire vaut $6 + 2 = 8$ u.a.' },
        { question: R`$\int_0^5 f(x)dx = 7$ et $\int_3^5 f(x)dx = 2$. Que vaut $\int_0^3 f(x)dx$ ?`, reponse: R`Par additivité : $7 - 2 = 5$.` },
        { question: R`Que vaut $\int_2^2 f(x)dx$ ?`, reponse: R`0 : les deux bornes sont égales.` },
        { question: R`$1 \le f(x) \le 3$ sur $[0;2]$. Encadre $\int_0^2 f(x)dx$.`, reponse: R`$1 \cdot 2 \le \int_0^2 f(x)dx \le 3 \cdot 2$, donc entre 2 et 6.` },
      ],
      origineCartes: ['integralesdefinies:2', null, null, null],
      origineBlocs: ['integralesdefinies:1', 'integralesdefinies:10', null, 'integralesdefinies:11', 'integralesdefinies:12', 'integralesdefinies:38', 'integralesdefinies:40', 'integralesdefinies:41', 'integralesdefinies:42', 'integralesdefinies:43', 'integralesdefinies:44'],
      blocks: [
        { kind: 'video', title: 'Les propriétés de l\'intégrale définie', youtubeId: 'ILSEK3JDPjQ' },
        {
          kind: 'methode',
          label: 'Propriétés',
          items: [
            '$\\int_a^a f(x)dx = 0 \\qquad \\int_a^b f(x)dx = -\\int_b^a f(x)dx$',
            '$\\int_a^b (f(x)+g(x))dx = \\int_a^b f(x)dx + \\int_a^b g(x)dx \\qquad \\int_a^b k \\cdot f(x)dx = k \\int_a^b f(x)dx$',
            '**Additivité** : $\\int_a^b f(x)dx = \\int_a^c f(x)dx + \\int_c^b f(x)dx$ pour tout c. On peut couper l\'intervalle en deux morceaux et additionner.',
            '**Positivité et croissance** : si $f \\ge 0$ sur $[a;b]$ (avec $a < b$), alors $\\int_a^b f(x)dx \\ge 0$. Et si $f \\le g$ sur $[a;b]$, alors $\\int_a^b f(x)dx \\le \\int_a^b g(x)dx$.',
            'L\'intégrale définie est une somme **signée** : une aire sous l\'axe compte en négatif. Quand $a < b$, son signe suit celui de f sur [a;b] (si $a > b$, il s\'inverse). La variable d\'intégration est une variable muette : son nom ne change rien. $\\int_a^b f(x)dx$ et $\\int_a^b f(t)dt$ sont exactement le même nombre. C\'est l\'additivité qui permet de découper aux racines pour les aires (point [[#aires]]).',
          ],
        },
        {
          kind: 'exemple',
          badge: R`calculer avec les propriétés, sans primitive`,
          formula: R`On sait que $\int_0^5 f(x)dx = 7$ et $\int_3^5 f(x)dx = 2$. Calcule $\int_0^3 f(x)dx$, $\int_3^0 f(x)dx$ et $\int_0^5 \big(2f(x) + 1\big)dx$.`,
          steps: [
            { tag: R`additivité`, text: R`$\int_0^5 f(x)dx = \int_0^3 f(x)dx + \int_3^5 f(x)dx$, donc $\int_0^3 f(x)dx = 7 - 2 = 5$` },
            { tag: R`bornes échangées`, text: R`$\int_3^0 f(x)dx = -\int_0^3 f(x)dx = -5$` },
            { tag: R`linéarité — ∫₀⁵ 1 dx est l'aire d'un rectangle 5 × 1`, text: R`$\int_0^5 \big(2f(x) + 1\big)dx = 2 \cdot 7 + 5 = 19$` },
          ],
          result: { tag: R`résultat`, text: R`$5$, $-5$ et $19$ : aucune primitive n'a servi.` },
        },
        {
          kind: 'methode',
          label: 'Lire une intégrale sur un graphique, sans primitive',
          items: [
            'Découpe $[a;b]$ à chaque coin de la courbe (changement de direction, début ou fin d\'un arc de cercle). Découpe aussi là où elle traverse l\'axe des abscisses (l\'axe horizontal). Chaque morceau est alors une figure simple : rectangle, triangle, trapèze, demi-disque ou quart de disque. Il est entièrement au-dessus de l\'axe ou entièrement sous l\'axe.',
            'Sur chaque morceau, l\'intégrale vaut l\'aire de la figure, **comptée négativement** ' +
              'sous l\'axe. Un demi-disque de rayon r a pour aire $\\dfrac{\\pi r^2}{2}$, un quart ' +
              'de disque $\\dfrac{\\pi r^2}{4}$.',
            'Additionne ces intégrales signées (additivité) : tu obtiens $\\int_a^b f(x)dx$. Si ' +
              'les bornes sont échangées, change le signe : $\\int_b^a f(x)dx = -\\int_a^b f(x)dx$.',
          ],
        },
        {
          kind: 'attention',
          label: 'Aire ou intégrale ?',
          text:
            'L\'**aire** de la région entre la courbe et l\'axe additionne les aires de tous les morceaux, toujours en positif. L\'**intégrale**, elle, retire les aires des morceaux situés sous l\'axe. Prends f qui vaut 2 sur $[0;3]$ et $-1$ sur $[3;5]$. Alors $\\int_0^5 f(x)dx = 6 - 2 = 4$. Mais l\'aire de la région vaut $6 + 2 = 8$ u.a. (unités d\'aire). Ce ne sont pas les mêmes nombres.',
        },
        {
          kind: 'entrainement',
          title: 'L\'intégrale lue sur un graphique (aire signée)',
          generatorId: '6gen77',
          description: [
            'Sans primitive : découpe une courbe faite de segments et de morceaux de disque en figures simples. Compte en négatif les aires sous l\'axe. Utilise l\'additivité et les bornes inversées, et distingue l\'aire de l\'intégrale.',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 77. L\'intégrale lue sur un graphique (aire signée) »',
        },
        { kind: 'subheading', text: 'Comparer et encadrer une intégrale sans la calculer' },
        {
          kind: 'methode',
          label: 'Trois conséquences de la positivité',
          items: [
            '**Signe** : si $f$ garde un signe constant sur $[a;b]$ avec $a < b$, $\\int_a^b f(x)dx$ a ce signe. ' +
              'Si les bornes sont échangées, $\\int_b^a f(x)dx = -\\int_a^b f(x)dx$ : le signe s\'inverse.',
            '**Comparaison** : si $f(x) \\le g(x)$ pour tout $x$ de $[a;b]$ ($a < b$), alors $\\int_a^b f(x)dx \\le \\int_a^b g(x)dx$. Pour prouver l\'inégalité, étudie le signe de $f(x) - g(x)$. Si cette différence change de signe sur $[a;b]$, la propriété ne permet pas de conclure.',
            '**Encadrement** : si $m$ et $M$ sont le minimum et le maximum de $f$ sur $[a;b]$, alors $m(b-a) \\le \\int_a^b f(x)dx \\le M(b-a)$. En divisant par $b-a$, la valeur moyenne de $f$ est comprise entre $m$ et $M$. C\'est l\'outil qui reste quand on ne connaît aucune primitive de $f$.',
          ],
        },
        {
          kind: 'exemple',
          badge: 'encadrer une intégrale sans primitive',
          formula: 'Sans la calculer, encadre $\\int_0^1 e^{x^2}dx$, puis compare-la à $\\int_0^1 e^{x}dx$.',
          steps: [
            { tag: 'sens de variation', text: '$f(x) = e^{x^2}$ a pour dérivée $f\'(x) = 2x\\,e^{x^2} \\ge 0$ sur $[0;1]$ : f est croissante' },
            { tag: 'minimum et maximum', text: '$m = f(0) = 1$ et $M = f(1) = e$' },
            { tag: 'encadrement', text: '$1 \\cdot (1-0) \\le \\int_0^1 e^{x^2}dx \\le e \\cdot (1-0)$' },
            { tag: 'comparaison', text: 'sur $[0;1]$, $x^2 \\le x$ et exp est croissante, donc $e^{x^2} \\le e^{x}$ : $\\int_0^1 e^{x^2}dx \\le \\int_0^1 e^{x}dx = e - 1$ (théorème fondamental, point [[#theoreme-fondamental]])' },
          ],
          result: { tag: 'résultat', text: '$1 \\le \\int_0^1 e^{x^2}dx \\le e - 1 \\approx 1{,}72$' },
        },
        {
          kind: 'piege',
          text:
            'Une fonction **positive** peut avoir une intégrale **négative** : $\\int_5^2 \\ln(x)dx \\le 0$, car les bornes ' +
            'sont échangées. Et $x^3$ n\'est pas toujours plus grand que $x^2$ : sur $[0;1]$, c\'est l\'inverse.',
        },
        {
          kind: 'entrainement',
          title: 'Comparer et encadrer des intégrales',
          generatorId: '6gen79',
          description: [
            'Trouve le signe d\'une intégrale sans la calculer. Compare deux intégrales en comparant les fonctions. Encadre une intégrale ou une valeur moyenne entre m(b − a) et M(b − a).',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 79. Comparer et encadrer des intégrales »',
        },
      ],
    },
    {
      id: 'notion-primitive',
      number: 4,
      title: 'Qu\'est-ce qu\'une primitive ?',
      kicker: 'F′ = f ; fonction primitivable ; toutes les primitives : F(x) + C ; intégrale indéfinie',
      titreCourt: 'Primitive',
      partie: 'Primitives et théorème fondamental',
      // Redécoupage du 16/12/2026 (synthèses du manuel) : héritier principal de l'ancien point « primitives ».
      anciensIds: ['primitives'],
      essentiel: [
        'F est une primitive de f sur I si $F\'(x) = f(x)$ ; toutes les primitives de f s\'écrivent alors $F(x) + C$ : $\\int f(x)dx = F(x)+C$.',
        R`Une fonction qui a au moins une primitive sur $I$ est dite primitivable sur $I$. Deux primitives d'une même fonction diffèrent toujours d'une constante.`,
      ],
      enTroisPhrases: [
        'Chercher une primitive, c\'est faire le chemin inverse de la dérivée.',
        '$F$ est une primitive de $f$ si $F\'(x) = f(x)$ ; les autres s\'écrivent $F(x) + C$.',
        R`Deux primitives d'une même fonction diffèrent toujours d'une constante.`,
      ],
      cartes: [
        { question: R`$F(x) = \ln(5x)$ est-elle une primitive de $\dfrac{1}{x}$ sur $]0;+\infty[$ ?`, reponse: R`Oui : $F'(x) = \dfrac{5}{5x} = \dfrac{1}{x}$.` },
        { question: R`$x^2 + 3x$ est une primitive de $2x + 3$. Écris toutes les primitives de $2x + 3$.`, reponse: R`$x^2 + 3x + C$, avec $C \in \mathbb{R}$.` },
        { question: R`Quelle différence entre $\int f(x)dx$ et $\int_a^b f(x)dx$ ?`, reponse: R`$\int f(x)dx$ est une famille de fonctions, sans bornes. $\int_a^b f(x)dx$ est un nombre.` },
      ],
      origineCartes: [null, null, null],
      origineBlocs: ['primitives:0', 'primitives:2', 'primitives:3', null, null, 'primitives:4', 'primitives:5', null, 'primitives:6', 'primitives:7', 'primitives:8', 'primitives:9'],
      blocks: [
        { kind: 'video', title: 'Qu\'est-ce qu\'une primitive ?', youtubeId: 'Cx4ow3x57ok' },
        {
          kind: 'intuition',
          label: 'Rembobiner la vidéo',
          text:
            'Imagine une vidéo qui filme la pente d\'une courbe à chaque instant. La pente dit à quel point la courbe monte ou descend à cet endroit. Cette vidéo, c\'est la dérivée de la fonction, en direct. **Trouver une primitive, c\'est rembobiner cette vidéo.** Tu connais la pente à chaque instant. Tu veux retrouver la courbe de départ, celle qui donne exactement cette pente. C\'est tout le programme de ce chapitre.',
        },
        {
          kind: 'definition',
          label: 'Définition',
          items: [
            'Prends une fonction f définie sur un intervalle I (un morceau de la droite des réels, sans trou). F est une **primitive** de f sur I si deux conditions sont vraies. D\'abord, F est dérivable sur I : on peut calculer sa dérivée en chaque x de I. Ensuite, F\'(x) = f(x) pour tout x de I. Intégrer, c\'est donc l\'opération **inverse** de dériver.',
          ],
        },
        {
          kind: 'definition',
          label: 'Fonction primitivable',
          items: [
            R`S'il existe au moins une primitive de $f$ sur $I$, on dit que $f$ est **primitivable** sur $I$.`,
            R`Pour vérifier qu'une fonction $F$ est une primitive de $f$, dérive $F$ : tu dois retrouver exactement $f$. Toutes les fonctions continues de ce chapitre sont primitivables là où elles sont définies.`,
          ],
        },
        {
          kind: 'exemple',
          badge: R`vérifier qu'une fonction est une primitive`,
          formula: R`Vérifie que $F(x) = \ln(5x)$ est une primitive de $f(x) = \dfrac{1}{x}$ sur $]0;+\infty[$. Fais de même pour $G(x) = \arcsin\left(\dfrac{x}{2}\right)$ et $g(x) = \dfrac{1}{\sqrt{4-x^2}}$ sur $]-2;2[$.`,
          steps: [
            { tag: R`dériver F`, text: R`$F'(x) = \dfrac{5}{5x} = \dfrac{1}{x} = f(x)$ pour tout $x > 0$` },
            { tag: R`dériver G (dérivée de arcsin u)`, text: R`$G'(x) = \dfrac{\frac{1}{2}}{\sqrt{1-\frac{x^2}{4}}} = \dfrac{1}{\sqrt{4-x^2}} = g(x)$ pour $-2 < x < 2$` },
          ],
          result: { tag: R`résultat`, text: R`$F$ et $G$ sont des primitives : $f$ et $g$ sont primitivables sur ces intervalles.` },
        },
        {
          kind: 'intuition',
          label: 'Pourquoi toute une famille, et pas une seule primitive ?',
          text:
            'Prends une courbe et fais-la glisser verticalement, vers le haut ou vers le bas. Sa pente, en chaque point, ne change **jamais** ! Toutes ces courbes parallèles ont donc exactement la même dérivée. Le +C, c\'est juste ce glissement vertical. Il ne change jamais la forme de la courbe, seulement sa hauteur.',
        },
        {
          kind: 'methode',
          label: 'Structure de l\'ensemble des primitives',
          items: [
            'Si F est **une** primitive de f sur I, alors **toutes** les primitives de f sur I sont les fonctions $x \\mapsto F(x)+C$. Ici, C peut être n\'importe quel nombre réel. Cette écriture s\'appelle la primitive générale de f. Une fonction qui a une primitive en a donc une **infinité**, jamais une seule !',
            'Toute fonction **continue** sur un intervalle (sa courbe s\'y trace sans lever le crayon) a des primitives sur cet intervalle. On l\'admet. C\'est le cas de toutes les fonctions de ce chapitre, là où elles sont définies.',
          ],
        },
        {
          kind: 'exempleLibre',
          label: R`Démonstration — deux primitives de f diffèrent d'une constante`,
          blocks: [
            { kind: 'para', text: R`**Énoncé.** $f$ est primitivable sur un intervalle $I$ et $F$ est une de ses primitives. Alors $G$ est une primitive de $f$ sur $I$ si et seulement si $G(x) = F(x) + k$, avec $k$ réel.` },
            { kind: 'para', text: R`**Sens 1.** Prends $G$, une primitive de $f$. Pour tout $x$ de $I$ : $G'(x) = f(x) = F'(x)$. Donc $(G - F)'(x) = 0$.` },
            { kind: 'para', text: R`Une fonction dont la dérivée est nulle sur un **intervalle** est constante. Donc $G - F$ vaut un nombre $k$ : $G(x) = F(x) + k$.` },
            { kind: 'para', text: R`**Sens 2.** Si $G(x) = F(x) + k$, alors $G$ est dérivable sur $I$ et $G'(x) = F'(x) + 0 = f(x)$. Donc $G$ est une primitive de $f$.` },
            { kind: 'para', text: R`Le mot intervalle compte : sur $\mathbb{R}_0$, qui a un trou en 0, la constante peut changer d'un côté à l'autre (piège du point [[#primitives-usuelles]]).` },
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'curvePlot',
            curves: [
              { fn: (x) => x * x - 2, tone: 'faint' },
              { fn: (x) => x * x, tone: 'accent' },
              { fn: (x) => x * x + 2, tone: 'good' },
              { fn: (x) => -1 + (3 - -1) / 0.01 * (x - 1), tone: 'faint', xMin: 1, xMax: 1.01 },
            ],
            xMin: -2.4,
            xMax: 2.4,
            xTicks: [],
            fixedYRange: { min: -3.5, max: 8.3 },
            points: [],
            textLabels: [
              { x: 2.3, y: 2.3 * 2.3 + 2, text: 'C=2', tone: 'good', anchor: 'end' },
              { x: 2.3, y: 2.3 * 2.3, text: 'C=0', tone: 'accent', anchor: 'end' },
              { x: 2.3, y: 2.3 * 2.3 - 2, text: 'C=−2', tone: 'faint', anchor: 'end' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption: 'Trois primitives de f(x)=2x : x²−2, x² et x²+2. Elles ne diffèrent que par un glissement vertical de C',
          },
        },
        {
          kind: 'atelier',
          tag: 'famille-primitives-widget',
          label: 'Manipule toi-même — fais glisser C',
          caption:
            'Choisis f et fais glisser C : la courbe monte ou descend. Mais la tangente au point marqué garde toujours la même pente, celle donnée par f. Avec $f(x) = \\dfrac{1}{x}$, chaque branche de $\\ln|x|$ a sa propre constante ($C_1$ et $C_2$). En effet, $\\mathbb{R}_0$ n\'est pas un intervalle. Coche « Afficher f » pour voir f en pointillés.',
        },
        {
          kind: 'definition',
          label: 'Notation — intégrale indéfinie',
          items: [
            'L\'ensemble de toutes les primitives de f sur I s\'appelle l\'**intégrale indéfinie** de f sur I. On la note $\\int f(x)dx$. On écrit $\\int f(x)dx = F(x)+C$ (C ∈ ℝ), où F est n\'importe quelle primitive de f.',
            'Ce symbole est écrit **sans bornes** : aucun nombre en bas ni en haut du signe ∫. Il désigne donc toute une **famille de fonctions**. Ne le confonds pas avec $\\int_a^b f(x)dx$, qui désigne un **nombre**. Tu l\'as découvert au point [[#integrale-definie]].',
          ],
        },
        {
          kind: 'historique',
          titre: 'La querelle la plus célèbre de l\'histoire des maths',
          text:
            'À la fin du 17e siècle, deux savants inventent le même outil, chacun de son côté. L\'Anglais **Isaac Newton** le fait vers 1666 : il l\'appelle le calcul des « fluxions ». L\'Allemand **Gottfried Wilhelm Leibniz** le fait vers 1675. Il invente la notation que tu utilises aujourd\'hui : le symbole $\\int$ (un S allongé, pour « somme ») et le $dx$. Les deux hommes ne se montrent presque jamais leurs travaux. Quand chacun publie les siens, une dispute éclate : qui a vraiment inventé le calcul intégral en premier ? Le débat divise les mathématiciens européens pendant des dizaines d\'années. Les Anglais défendent Newton, les autres pays d\'Europe défendent Leibniz. Par fierté nationale, cette dispute ralentit même les progrès des Britanniques en analyse, pendant près d\'un siècle. Aujourd\'hui, les historiens sont d\'accord : les deux l\'ont bien découvert chacun de son côté. Et c\'est la notation de Leibniz, plus pratique, qui a fini par s\'imposer partout.',
          image: {
            src: '/images/historique/leibniz.jpg',
            alt: 'Portrait de Gottfried Wilhelm Leibniz',
            caption:
              'Gottfried Wilhelm Leibniz (1646–1716), portrait attribué à Bernhard Christoph ' +
              'Francke, vers 1700.',
          },
        },
      ],
    },
    {
      id: 'theoreme-fondamental',
      number: 5,
      title: 'Théorème fondamental et valeur moyenne',
      kicker: 'A(x) = ∫ₐˣ f(t)dt est une primitive de f ; ∫ₐᵇ f(x)dx = F(b) − F(a) ; valeur moyenne',
      titreCourt: 'Théorème fondamental',
      partie: 'Primitives et théorème fondamental',
      essentiel: [
        'Théorème fondamental : $\\int_a^b f(x)dx = [F(x)]_a^b = F(b) - F(a)$, quelle que soit la primitive F. La fonction aire $A(x) = \\int_a^x f(t)dt$ est la primitive de f qui s\'annule en a.',
        'Valeur moyenne de f sur [a;b] : $\\dfrac{1}{b-a}\\int_a^b f(x)dx$, toujours atteinte par f. Si $m \\le f(x) \\le M$ : $m(b-a) \\le \\int_a^b f(x)dx \\le M(b-a)$.',
      ],
      enTroisPhrases: [
        R`La fonction aire $A(x) = \int_a^x f(t)dt$ est une primitive de $f$.`,
        'On la calcule par $\\int_a^b f(x)dx = F(b) - F(a)$, avec une primitive $F$.',
        R`La valeur moyenne vaut $\dfrac{1}{b-a}\int_a^b f(x)dx$ ; $f$ l'atteint toujours.`,
      ],
      cartes: [
        { question: 'f(x) = x sur [0;4] : intégrale et valeur moyenne ?', reponse: '$\\int_0^4 x\\,dx = 8$ et la valeur moyenne vaut $\\dfrac{8}{4} = 2$.' },
        { question: R`Calcule $\int_1^3 2x\,dx$ avec une primitive.`, reponse: R`$[x^2]_1^3 = 9 - 1 = 8$.` },
        { question: R`$A(x) = \int_0^x \cos(t)dt$. Que vaut $A'(x)$ ?`, reponse: R`$A'(x) = \cos(x)$ : la fonction aire est une primitive de $f$.` },
      ],
      origineCartes: ['integralesdefinies:0', null, null],
      origineBlocs: ['integralesdefinies:8', 'integralesdefinies:9', 'integralesdefinies:13', 'integralesdefinies:14', 'integralesdefinies:15', 'integralesdefinies:16', 'integralesdefinies:17', 'integralesdefinies:18', 'integralesdefinies:28', 'integralesdefinies:29', 'integralesdefinies:30', 'integralesdefinies:31', 'integralesdefinies:32', 'integralesdefinies:33', 'integralesdefinies:34', 'integralesdefinies:35', null, null],
      blocks: [
        {
          kind: 'definition',
          label: 'Théorème fondamental de l\'analyse',
          items: [
            'Prends f continue sur [a;b] et F n\'importe quelle primitive de f. Alors $\\int_a^b f(x)dx = [F(x)]_a^b = F(b) - F(a)$.',
            'Ce théorème fondamental de l\'analyse relie deux mondes. L\'intégrale est définie comme une limite de sommes de rectangles. Pourtant, elle se calcule avec une primitive. Le théorème est démontré plus bas, avec la fonction aire.',
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — le résultat ne dépend pas du choix de la primitive',
          blocks: [
            { kind: 'para', text: 'Prends G, une autre primitive de f : $G(x) = F(x)+C$ (forme des primitives, point [[#notion-primitive]])' },
            { kind: 'para', text: '$G(b)-G(a) = (F(b)+C) - (F(a)+C)$ — on remplace x par b, puis par a' },
            { kind: 'para', text: '$= F(b)-F(a)$ — C s\'annule toujours' },
            {
              kind: 'para',
              text: 'Peu importe la primitive que tu choisis pour calculer $\\int_a^b f(x)dx$ : le résultat est toujours le même nombre !',
            },
          ],
        },
        { kind: 'subheading', text: 'La fonction aire : pourquoi une primitive calcule une aire' },
        {
          kind: 'definition',
          label: 'Fonction aire',
          items: [
            'Prends f continue sur un intervalle qui contient a. La **fonction aire** $A(x) = \\int_a^x f(t)dt$ mesure l\'aire signée accumulée sous la courbe, de a jusqu\'à x. Elle vaut 0 en a : $A(a) = 0$.',
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — la fonction aire est une primitive de f (théorème fondamental)',
          blocks: [
            {
              kind: 'para',
              text:
                '**1.** Prends $h > 0$ petit. Par additivité, $A(x+h) - A(x) = \\int_x^{x+h} f(t)dt$ : ' +
                'l\'aire d\'une mince bande de largeur h.',
            },
            {
              kind: 'para',
              text:
                '**2.** Note $m_h$ et $M_h$ le minimum et le maximum de f sur $[x;x+h]$. Par croissance ' +
                'de l\'intégrale, la bande est encadrée par deux rectangles : ' +
                '$m_h \\cdot h \\le A(x+h) - A(x) \\le M_h \\cdot h$.',
            },
            {
              kind: 'para',
              text:
                '**3.** Divise par $h > 0$ : $m_h \\le \\dfrac{A(x+h) - A(x)}{h} \\le M_h$. Ce quotient est le taux d\'accroissement de A. Quand $h \\to 0$, comme f est continue, $m_h$ et $M_h$ se rapprochent tous deux de $f(x)$. Le taux d\'accroissement, coincé entre eux, fait donc de même. Même raisonnement pour $h < 0$. Donc $A\'(x) = f(x)$.',
            },
            {
              kind: 'para',
              text:
                '**Conclusion.** A est **une primitive de f**, celle qui s\'annule en a. Si F est n\'importe quelle primitive de f, alors $A(x) = F(x) + C$. Et $A(a) = 0$ donne $C = -F(a)$. D\'où $\\int_a^b f(t)dt = A(b) = F(b) - F(a)$ : c\'est le théorème fondamental. $\\qquad \\blacksquare$',
            },
          ],
        },
        {
          kind: 'atelier',
          tag: 'fonction-aire-widget',
          label: 'Manipule toi-même — la fonction aire',
          caption:
            'Fais glisser x : l\'aire hachurée sous f, de a à x, est la valeur A(x). Elle est reportée sur le graphique du bas, qui dessine la fonction aire. La pente de A en x vaut exactement f(x). C\'est le théorème fondamental : A est une primitive de f. Coche le zoom : la mince bande A(x + h) − A(x) ressemble de plus en plus au rectangle f(x)·h.',
        },
        {
          kind: 'methode',
          label: 'Lire la fonction aire sur le graphique de f',
          items: [
            '**Valeurs** : $A(a) = 0$. Pour $x > a$, $A(x)$ est l\'aire signée de a à x (une aire sous l\'axe compte en négatif). Pour $x < a$, $A(x) = -\\int_x^a f(t)dt$.',
            '**Sens de variation** : $A\' = f$. Donc A est croissante (elle monte) là où $f \\ge 0$, et décroissante (elle descend) là où $f \\le 0$. C\'est le **signe** de f qui compte, pas son sens de variation. Là où f descend en restant positive, A monte encore.',
            '**Extremums** : A a un extremum local là où f **change de signe**. Un extremum est un maximum ou un minimum, comparé aux points voisins. C\'est un maximum si f passe de + à −, un minimum si f passe de − à +. Un point où f s\'annule sans changer de signe n\'en donne pas. Un sommet de la courbe de f non plus.',
            '**Pente** : prends la tangente à la courbe de A au point d\'abscisse p (la droite qui frôle la courbe en ce point). Sa pente vaut $A\'(p) = f(p)$. C\'est une ordonnée lue sur la courbe de f, et non une aire.',
          ],
        },
        {
          kind: 'entrainement',
          title: 'La fonction aire',
          generatorId: '6gen78',
          description: [
            'À partir du seul graphique de f, étudie la fonction aire A(x) = ∫ₐˣ f(t) dt. Trouve ses valeurs par des aires signées, son sens de variation, ses extremums et sa pente A′ = f. Reconnais aussi le graphique de A.',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 78. La fonction aire »',
        },
        { kind: 'subheading', text: 'Valeur moyenne d\'une fonction sur un intervalle' },
        {
          kind: 'definition',
          items: ['valeur moyenne de f sur [a;b] = $\\dfrac{1}{b-a}\\int_a^b f(x)dx$'],
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — pourquoi cette valeur est bien atteinte par f (théorème de la moyenne)',
          blocks: [
            { kind: 'para', text: 'Prends p le minimum et q le maximum de f sur [a;b] : $p \\le f(x) \\le q$. Ils existent, car f est continue sur l\'intervalle fermé [a;b].' },
            { kind: 'para', text: '$p(b-a) \\le \\int_a^b f(x)dx \\le q(b-a)$ — encadrement de l\'aire par 2 rectangles' },
            { kind: 'para', text: 'donc $p \\le \\dfrac{1}{b-a}\\int_a^b f(x)dx \\le q$ — division par b−a > 0' },
            {
              kind: 'para',
              text:
                'La valeur moyenne est donc **comprise** entre le minimum et le maximum de f sur [a;b]. Or f est continue : elle prend toutes les valeurs entre son minimum et son maximum. C\'est le théorème des valeurs intermédiaires. Il existe donc r ∈ [a;b] tel que f(r) vaut exactement cette valeur moyenne. Elle est toujours atteinte, jamais seulement approchée : c\'est le théorème de la moyenne.',
            },
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'curvePlot',
            curves: [
              { fn: (x) => x, tone: 'accent', xMin: -0.5, xMax: 4.5 },
              { fn: () => 2, tone: 'faint', xMin: 0, xMax: 4 },
            ],
            xMin: -0.5,
            xMax: 4.6,
            xTicks: [4],
            fixedYRange: { min: -0.6, max: 5.2 },
            shadedRegions: [{ from: 0, to: 4, upper: (x) => x, tone: 'accent' }],
            points: [{ x: 4, y: 4, label: '(4;4)', tone: 'accent' }],
            textLabels: [
              { x: 0.2, y: 2.3, text: 'valeur moyenne = 2', tone: 'faint', anchor: 'start' },
              { x: 4.4, y: 4.4, text: 'y=x', tone: 'accent', anchor: 'end' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption: 'Aire sous y=x sur [0;4] égale à l\'aire du rectangle de hauteur 2 (valeur moyenne)',
          },
        },
        {
          kind: 'exempleLibre',
          blocks: [
            {
              kind: 'para',
              text:
                '$f(x) = x$ sur $[0\\,;4]$ : l\'intégrale vaut $\\left[\\dfrac{x^2}{2}\\right]_0^4 = 8$, donc la valeur moyenne ' +
                'vaut $\\dfrac{8}{4-0} = 2$.',
            },
          ],
        },
        {
          kind: 'piege',
          text:
            'Ne confonds pas la valeur de l\'**intégrale** (8, ci-dessus) avec la **valeur moyenne** (2). Il manque la division par b−a ! Ce sont deux nombres différents : on ne peut jamais mettre l\'un à la place de l\'autre.',
        },
        {
          kind: 'exemple',
          badge: 'valeur moyenne de sin sur [0 ; π]',
          formula: 'Calcule la valeur moyenne de $f(x) = \\sin(x)$ sur $[0;\\pi]$, et trouve où f l\'atteint.',
          steps: [
            { tag: 'intégrale', text: '$\\int_0^\\pi \\sin(x)dx = [-\\cos(x)]_0^\\pi = 1 + 1 = 2$' },
            { tag: 'diviser par la longueur π', text: 'valeur moyenne $= \\dfrac{2}{\\pi} \\approx 0{,}637$' },
            { tag: 'où est-elle atteinte ?', text: '$\\sin(r) = \\dfrac{2}{\\pi}$ : $r \\approx 0{,}690$ ou $r = \\pi - 0{,}690 \\approx 2{,}451$' },
          ],
          result: { tag: 'résultat', text: '$\\dfrac{2}{\\pi}$, atteinte en deux points de $[0;\\pi]$' },
        },
        {
          kind: 'atelier',
          tag: 'rectangle-valeur-moyenne-widget',
          label: 'Manipule toi-même — le rectangle de même aire',
          caption:
            'Règle la hauteur m du rectangle jusqu\'à ce que son aire soit égale à celle de la région sous f. Alors m est la valeur moyenne de f sur [a ; b]. Le rectangle passe au vert et marque les points où f prend exactement cette valeur. C\'est ce que garantit le théorème de la moyenne. Avec sin sur [0 ; π], tu retrouves l\'exemple ci-dessus.',
        },
        {
          kind: 'historique',
          titre: R`Barrow : tangentes et aires, deux problèmes inverses`,
          text: R`Le lien entre tangentes et aires apparaît chez l'Anglais **Isaac Barrow** (1630–1677). Dans ses leçons de géométrie, publiées en 1670, il montre que les deux problèmes sont inverses l'un de l'autre. Trouver une tangente, c'est dériver ; trouver une aire, c'est intégrer. Barrow enseigne à Cambridge, où **Isaac Newton** est son élève. En 1669, il lui laisse son poste de professeur. Newton et Leibniz font ensuite de cette idée une vraie méthode de calcul : le théorème fondamental de ce point.`,
        },
        { kind: 'video', title: 'Théorème fondamental et valeur moyenne', youtubeId: 'wkJOHhlKlZ4' },
      ],
    },
    {
      id: 'primitives-usuelles',
      number: 6,
      title: 'Primitives usuelles et fonctions composées',
      kicker: 'tableau des primitives, linéarité, f(ax + b), u′·f(u), ajustement d\'un facteur',
      titreCourt: 'Primitives usuelles',
      partie: 'Primitives et théorème fondamental',
      essentiel: [
        '$\\int x^n dx = \\dfrac{x^{n+1}}{n+1} + C$ si $n \\neq -1$, et $\\int \\dfrac{1}{x}dx = \\ln|x| + C$. Une primitive de $f(ax+b)$ est $\\dfrac{1}{a}F(ax+b)$.',
        R`Fonction composée : une primitive de $u'(x) \cdot f\big(u(x)\big)$ est $F\big(u(x)\big) + C$. S'il manque un facteur numérique, on le fait apparaître et on compense devant le signe $\int$.`,
      ],
      enTroisPhrases: [
        R`Les primitives usuelles se lisent dans un tableau, à l'envers des dérivées.`,
        '$\\int x^n dx = \\dfrac{x^{n+1}}{n+1} + C$ si $n \\neq -1$, et $\\int \\dfrac{1}{x}dx = \\ln|x| + C$.',
        R`Pour une composée, repère $u$ et $u'$ ; ajuste le facteur s'il manque.`,
      ],
      cartes: [
        { question: 'Quelle est la primitive de $\\dfrac{1}{x}$ ?', reponse: '$\\ln|x| + C$ : la formule des puissances exclut $n = -1$.' },
        { question: 'Calcule $\\int \\cos(3x)dx$.', reponse: '$\\dfrac{1}{3}\\sin(3x) + C$.' },
        { question: 'Calcule $\\int x \\cdot e^{x^2} dx$.', reponse: '$\\dfrac{1}{2}e^{x^2} + C$ : il manque le facteur 2 de $u\'(x) = 2x$.' },
        { question: R`Calcule $\int \dfrac{5}{1+4x^2}dx$.`, reponse: R`$\dfrac{5}{2}\int \dfrac{2}{1+(2x)^2}dx = \dfrac{5}{2}\arctan(2x) + C$.` },
      ],
      origineCartes: ['primitives:0', 'primitives:1', 'primitives:2', null],
      utilise: [
        { cible: '6e-6h/fonctions-exponentielles#deriver-exponentielle', poids: 'indispensable', rappel: '$(a^x)\' = \\ln(a) \\cdot a^x$ ; comme $\\ln(e) = 1$, $(e^x)\' = e^x$. Exposant composé : $\\left(a^{f(x)}\\right)\' = f\'(x) \\cdot a^{f(x)} \\cdot \\ln(a)$.' },
        { cible: '6e-6h/fonctions-logarithmes#deriver-logarithmes', poids: 'indispensable', rappel: '$(\\ln(x))\' = \\dfrac{1}{x}$ et $(\\log_a(x))\' = \\dfrac{1}{x \\cdot \\ln(a)}$, pour $x > 0$. $(\\ln(u(x)))\' = \\dfrac{u\'(x)}{u(x)}$ là où $u(x) > 0$ ; $(\\ln|u(x)|)\' = \\dfrac{u\'(x)}{u(x)}$ là où $u(x) \\neq 0$.' },
        { cible: '6e-6h/fonctions-reciproques-cyclometriques#derivees', poids: 'indispensable', rappel: '$(\\arcsin u)\' = \\dfrac{u\'}{\\sqrt{1-u^2}}$, $(\\arccos u)\' = -\\dfrac{u\'}{\\sqrt{1-u^2}}$ et $(\\arctan u)\' = \\dfrac{u\'}{1+u^2}$.' },
      ],
      origineBlocs: ['primitives:10', 'primitives:11', 'primitives:12', 'primitives:13', 'primitives:14', 'primitives:15', 'primitives:16', 'primitives:17', 'primitives:18', 'primitives:19', 'primitives:20', 'primitives:21', null, null, 'primitives:22', 'primitives:31', 'primitives:32', 'primitives:37', null],
      blocks: [
        {
          kind: 'featureTable',
          caption: 'Primitives usuelles',
          headers: ['f(x)', 'Primitive F(x)', 'Condition'],
          rows: [
            ['$x^n$', '$\\dfrac{x^{n+1}}{n+1} + C$', '$n \\neq -1$'],
            ['$\\dfrac{1}{x}$', '$\\ln|x| + C$', '$x \\neq 0$'],
            ['$e^x$', '$e^x + C$', '—'],
            ['$e^{kx}$', '$\\dfrac{1}{k}e^{kx} + C$', '$k \\neq 0$'],
            ['$a^x$', '$\\dfrac{a^x}{\\ln(a)} + C$', '$a > 0$, $a \\neq 1$'],
            ['$\\cos(x)$', '$\\sin(x) + C$', '—'],
            ['$\\sin(x)$', '$-\\cos(x) + C$', '—'],
            ['$\\dfrac{1}{1+x^2}$', '$\\arctan(x) + C$', '—'],
            ['$\\dfrac{1}{\\sqrt{1-x^2}}$', '$\\arcsin(x) + C$', '$x \\in \\mathopen{]}-1\\,;1\\mathclose{[}$'],
            ['$\\dfrac{1}{x^2}$', '$-\\dfrac{1}{x} + C$', '$x \\neq 0$'],
            ['$\\sqrt{x}$', '$\\dfrac{2}{3}x\\sqrt{x} + C$', '$x \\geq 0$'],
            ['$\\dfrac{1}{\\cos^2(x)}$', '$\\tan(x) + C$', '$\\cos(x) \\neq 0$'],
          ],
        },
        {
          kind: 'piege',
          text:
            'La formule $x^n \\to \\dfrac{x^{n+1}}{n+1}$ ne marche **pas** pour $n = -1$ : tu diviserais par 0 ! La primitive de $\\dfrac{1}{x}$ n\'est jamais une puissance de $x$ : c\'est $\\ln|x|$. Piège classique : oublier la valeur absolue (la distance à 0, toujours positive). En effet, $\\ln(x)$ seul n\'existe que pour $x > 0$. Or $\\dfrac{1}{x}$ existe aussi pour $x < 0$. Et $\\mathbb{R}_0$ n\'est pas un intervalle. La constante peut donc être différente sur $]-\\infty;0[$ et sur $]0;+\\infty[$ (point [[#conditioninitiale]]).',
        },
        { kind: 'subheading', text: 'Règles de calcul : linéarité et f(ax + b)' },
        {
          kind: 'methode',
          label: 'Deux règles à appliquer en premier',
          items: [
            '**Linéarité** : $\\int \\big(k\\,f(x) + g(x)\\big)dx = k\\int f(x)dx + \\int g(x)dx$. Tu cherches la primitive de chaque terme, un par un. Un nombre qui multiplie reste devant.',
            '**Composée affine** : on remplace x par ax + b dans f. Si F est une primitive de f, une primitive de $f(ax+b)$ ($a \\neq 0$) est $\\dfrac{1}{a}F(ax+b)$. Le facteur $\\dfrac{1}{a}$ compense le a qui sort quand on dérive ax + b.',
          ],
        },
        {
          kind: 'exemple',
          badge: 'linéarité',
          formula: 'Calcule $\\int \\left(3x^2 - \\dfrac{4}{x} + 2\\cos(x)\\right)dx$.',
          steps: [
            { tag: 'terme à terme', text: '$3\\int x^2dx - 4\\int \\dfrac{1}{x}dx + 2\\int \\cos(x)dx$' },
            { tag: 'tableau des primitives usuelles', text: '$3\\cdot\\dfrac{x^3}{3} - 4\\ln|x| + 2\\sin(x)$' },
          ],
          result: { tag: 'résultat', text: '$x^3 - 4\\ln|x| + 2\\sin(x) + C$' },
        },
        {
          kind: 'exemple',
          badge: 'composée affine f(ax + b)',
          formula: 'Calcule $\\int \\cos(3x)dx$, $\\int e^{2x+1}dx$ et $\\int (2x+1)^5dx$.',
          steps: [
            { tag: 'a = 3', text: '$\\int \\cos(3x)dx = \\dfrac{1}{3}\\sin(3x) + C$' },
            { tag: 'a = 2', text: '$\\int e^{2x+1}dx = \\dfrac{1}{2}e^{2x+1} + C$' },
            { tag: 'a = 2, et une primitive de u⁵ est u⁶⁄6', text: '$\\int (2x+1)^5dx = \\dfrac{1}{2}\\cdot\\dfrac{(2x+1)^6}{6} + C = \\dfrac{(2x+1)^6}{12} + C$' },
          ],
          result: { tag: 'vérifier en dérivant', text: '$\\left(\\dfrac{(2x+1)^6}{12}\\right)\' = \\dfrac{6\\cdot2\\,(2x+1)^5}{12} = (2x+1)^5$' },
        },
        { kind: 'subheading', text: 'Technique de substitution — reconnaître une forme u\'·f(u)' },
        {
          kind: 'methode',
          label: 'Méthode',
          items: [
            'Regarde si l\'**intégrande** (la fonction écrite après le signe ∫) a la forme u\'(x)·f(u(x)). Autrement dit, la dérivée de l\'expression u(x) apparaît **exactement** comme facteur. Si oui, une primitive est F(u(x)) + C, où F est une primitive de f. Cette technique s\'appelle la substitution (point [[#substitution]]). Trois cas particuliers très utiles :',
            '$\\dfrac{u\'}{u} \\to \\ln|u| + C \\qquad u\'e^u \\to e^u + C \\qquad u\'u^n \\to \\dfrac{u^{n+1}}{n+1} + C$',
          ],
        },
        {
          kind: 'exempleLibre',
          blocks: [
            {
              kind: 'para',
              text:
                '$\\int 2x \\cdot e^{x^2} dx$ : ici $u(x)=x^2$, donc $u\'(x)=2x$. Et ce facteur apparaît **exactement** dans l\'intégrande ! C\'est la forme $u\'e^u$, de primitive $e^u$.',
            },
            { kind: 'para', text: '$\\int 2x \\cdot e^{x^2} dx = e^{x^2} + C$' },
          ],
        },
        {
          kind: 'piege',
          text:
            '$\\int x \\cdot e^{x^2} dx \\neq e^{x^2}+C$ : l\'intégrande contient seulement x, pas $2x=u\'(x)$. Il manque le facteur $\\dfrac{1}{2}$ ! La bonne primitive est $\\dfrac{1}{2}e^{x^2}+C$.',
        },
        {
          kind: 'exemple',
          badge: 'forme u′⁄u',
          formula: 'Calcule $\\int \\dfrac{2x}{x^2+1}dx$ et $\\int \\tan(x)dx$.',
          steps: [
            { tag: 'u = x² + 1, u′ = 2x — et u > 0', text: '$\\int \\dfrac{2x}{x^2+1}dx = \\ln\\left(x^2+1\\right) + C$' },
            { tag: 'u = cos(x), u′ = −sin(x) : faire apparaître u′', text: '$\\int \\tan(x)dx = \\int \\dfrac{\\sin(x)}{\\cos(x)}dx = -\\int \\dfrac{-\\sin(x)}{\\cos(x)}dx$' },
          ],
          result: { tag: 'résultat', text: '$\\int \\tan(x)dx = -\\ln|\\cos(x)| + C$' },
        },
        {
          kind: 'exemple',
          badge: 'forme u′·uⁿ',
          formula: 'Calcule $\\int 3x^2\\left(x^3+1\\right)^4dx$.',
          steps: [
            { tag: 'u = x³ + 1, u′ = 3x² : la forme u′·u⁴', text: '$\\int u\'\\,u^4 = \\dfrac{u^5}{5} + C$' },
          ],
          result: { tag: 'résultat', text: '$\\int 3x^2\\left(x^3+1\\right)^4dx = \\dfrac{\\left(x^3+1\\right)^5}{5} + C$' },
        },
        {
          kind: 'featureTable',
          caption: R`Primitives des fonctions composées : u est une fonction dérivable de x. Avec u = x, on retrouve le tableau des primitives usuelles.`,
          headers: ['Fonction', 'Une primitive'],
          rows: [
            [R`$u'u^n$ ($n \neq -1$)`, R`$\dfrac{u^{n+1}}{n+1} + C$`],
            [R`$u'\sin(u)$`, R`$-\cos(u) + C$`],
            [R`$u'\cos(u)$`, R`$\sin(u) + C$`],
            [R`$\dfrac{u'}{\cos^2(u)}$`, R`$\tan(u) + C$`],
            [R`$\dfrac{u'}{\sin^2(u)}$`, R`$-\dfrac{\cos(u)}{\sin(u)} + C$`],
            [R`$\dfrac{u'}{1+u^2}$`, R`$\arctan(u) + C$`],
            [R`$\dfrac{u'}{\sqrt{1-u^2}}$`, R`$\arcsin(u) + C$`],
            [R`$u'e^u$`, R`$e^u + C$`],
            [R`$u'a^u$ ($a > 0$, $a \neq 1$)`, R`$\dfrac{a^u}{\ln(a)} + C$`],
            [R`$\dfrac{u'}{u}$`, R`$\ln|u| + C$`],
          ],
        },
        {
          kind: 'exemple',
          badge: R`ajuster un facteur numérique`,
          formula: R`Calcule $\int x\,e^{3x^2+1}dx$ et $\int \dfrac{5}{1+4x^2}dx$.`,
          steps: [
            { tag: R`u = 3x² + 1, u′ = 6x : il manque le facteur 6`, text: R`$\int x\,e^{3x^2+1}dx = \dfrac{1}{6}\int 6x\,e^{3x^2+1}dx = \dfrac{1}{6}e^{3x^2+1} + C$` },
            { tag: R`u = 2x, u′ = 2 : faire apparaître u′ ⁄ (1 + u²)`, text: R`$\int \dfrac{5}{1+4x^2}dx = \dfrac{5}{2}\int \dfrac{2}{1+(2x)^2}dx = \dfrac{5}{2}\arctan(2x) + C$` },
          ],
          result: { tag: R`vérifier en dérivant`, text: R`$\left(\dfrac{5}{2}\arctan(2x)\right)' = \dfrac{5}{2} \cdot \dfrac{2}{1+4x^2} = \dfrac{5}{1+4x^2}$` },
        },
        {
          kind: 'astuce',
          label: 'Toujours vérifier',
          text:
            'Une primitive se vérifie en la **dérivant**. Si tu ne retombes pas exactement sur f, ta primitive est fausse ! Fais-le à chaque fois, comme un réflexe, et pas seulement à la fin de l\'exercice.',
        },
        { kind: 'subheading', text: 'Pour aller plus loin — d\'autres techniques de primitivation' },
        {
          kind: 'methode',
          label: 'Quatre techniques complémentaires',
          items: [
            '**Changement de variable x = φ(u)** : une expression te gêne (une racine carrée, une somme de deux termes). Pose u égal à cette expression. Exprime x et dx en fonction de u. Cherche la primitive en u, puis reviens à x (points [[#substitution,#changement-variable]]).',
            '**Identités trigonométriques** : $\\cos^2(x) = \\dfrac{1+\\cos(2x)}{2}$ et $\\sin^2(x) = \\dfrac{1-\\cos(2x)}{2}$ abaissent une puissance paire. Pour une puissance impaire, isole un facteur $\\sin(x)$ (ou $\\cos(x)$). Remplace ensuite le reste grâce à $\\sin^2(x) + \\cos^2(x) = 1$ (point [[#fonctions-trigonometriques]]).',
            '**Décomposition en éléments simples** : prends une fraction $\\dfrac{p(x)}{(x-r_1)(x-r_2)}$, dont le numérateur est de degré inférieur à 2. Elle s\'écrit $\\dfrac{A}{x-r_1} + \\dfrac{B}{x-r_2}$. Ces deux fractions plus simples sont les éléments simples. Chacune a pour primitive un logarithme. Si le degré du numérateur est trop grand, commence par une division euclidienne (point [[#fractions-rationnelles]]).',
            '**Intégration par parties « cyclique »** : après deux intégrations par parties, l\'intégrale de départ revient. On la traite alors comme l\'inconnue d\'une équation (point [[#integration-parties]]).',
          ],
        },
        {
          kind: 'entrainement',
          title: 'Calcul de primitives',
          generatorId: '6gen23',
          description: [
            'Calcule des primitives : lecture directe du tableau, substitution (forme u\'·f(u)) ou intégration par parties. Puis vérifie en dérivant.',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 23. Calcul de primitives »',
        },
        { kind: 'video', title: 'Primitives usuelles et composées', youtubeId: 'fpI09ZjHVjE' },
      ],
    },
    {
      id: 'conditioninitiale',
      number: 7,
      title: 'Quelle primitive ? (condition initiale)',
      kicker: 'isoler une primitive particulière depuis F(x₀)=y₀',
      titreCourt: 'Condition initiale',
      partie: 'Primitives et théorème fondamental',
      essentiel: [
        'Une condition initiale $F(x_0) = y_0$ choisit une seule primitive. On pose $F(x_0) + C = y_0$, puis on résout cette équation du premier degré en C.',
        'C reste symbolique jusqu\'à la condition initiale, jamais fixé provisoirement à 0. Contrôle : dérive (tu retrouves f), puis remplace x par $x_0$ (tu retrouves $y_0$).',
      ],
      enTroisPhrases: [
        'Une condition initiale choisit une seule primitive parmi toutes.',
        'On pose $F(x_0) + C = y_0$, puis on résout en $C$.',
        'Ne fixe jamais $C$ à 0 avant d\'utiliser la condition.',
      ],
      cartes: [
        { question: 'Primitive de $f(x) = 2x$ telle que $F(0) = 5$ ?', reponse: '$F(x) = x^2 + 5$.' },
        { question: 'Primitive de $3x^2 - 4x + 1$ telle que $F(2) = 3$ ?', reponse: '$F(2) = 2 + C = 3$, donc $F(x) = x^3 - 2x^2 + x + 1$.' },
        { question: 'Primitive de $\\cos(x)$ telle que $F(\\pi) = 1$ ?', reponse: '$F(x) = \\sin(x) + 1$.' },
        { question: 'Vitesse $v(t) = 6t$ et position $x(0) = 10$ : que vaut x(t) ?', reponse: '$x(t) = 3t^2 + 10$.' },
      ],
      utilise: [
        { cible: '6e-6h/fonctions-logarithmes#calculer-logarithmes', poids: 'utile', rappel: 'Pour $a>0$, $a\\neq1$ : $\\log_a(1) = 0$ et $\\log_a(a) = 1$ ; en particulier $\\ln 1 = 0$ et $\\ln e = 1$.' },
      ],
      blocks: [
        { kind: 'video', title: 'Quelle primitive ? Condition initiale', youtubeId: '8FuTUFG6Oic' },
        {
          kind: 'para',
          text:
            'La primitive générale F(x) + C regroupe une **infinité** de fonctions. Pour en garder **une** seule, la primitive particulière, il te faut une information en plus. C\'est une **condition initiale** F(x₀) = y₀ : la valeur de F en un nombre x₀ donné.',
        },
        {
          kind: 'intuition',
          label: 'Quelle piste choisir, parmi toutes les primitives ?',
          text:
            'Tu te souviens : toutes les primitives de f sont des courbes parallèles, décalées verticalement les unes des autres. Une condition initiale, c\'est juste un point par lequel la courbe doit passer. Ce point suffit pour savoir sur **quelle** piste tu te trouves, parmi toute cette famille.',
        },
        {
          kind: 'methode',
          label: 'Méthode',
          items: [
            'Calcule la primitive générale F(x) + C (techniques du point [[#primitives-usuelles]]). N\'oublie jamais C !',
            'Remplace x par x₀ et pose l\'équation F(x₀) + C = y₀.',
            'Résous cette équation du **premier degré** en C. Elle a toujours exactement une solution.',
            'Écris la primitive particulière obtenue.',
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'curvePlot',
            curves: [
              { fn: (x) => x * x + 1, tone: 'faint' },
              { fn: (x) => x * x + 5, tone: 'faint' },
              { fn: (x) => x * x + 3, tone: 'accent' },
              { fn: () => 4, tone: 'faint', xMin: 0, xMax: 1 },
              { fn: (x) => 4 - 4 / 0.01 * (x - 1), tone: 'faint', xMin: 1, xMax: 1.01 },
            ],
            xMin: -2.4,
            xMax: 2.4,
            xTicks: [],
            fixedYRange: { min: -2, max: 9 },
            points: [{ x: 1, y: 4, label: '(1;4)', tone: 'bad' }],
            textLabels: [{ x: 2.3, y: 2.3 * 2.3 + 3, text: 'F(x)=x²+3', tone: 'accent', anchor: 'end' }],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption: 'Famille de primitives x²+C ; celle passant par (1;4) correspond à C=3',
          },
        },
        {
          kind: 'exempleLibre',
          blocks: [
            {
              kind: 'para',
              text:
                'f(x) = 2x, F(0) = 5. Primitive générale : F(x) = x²+C. La condition donne ' +
                'F(0) = 0+C = 5, donc C = 5.',
            },
            { kind: 'para', text: 'F(x) = x² + 5' },
          ],
        },
        {
          kind: 'exempleLibre',
          blocks: [
            {
              kind: 'para',
              text:
                '$f(x) = \\dfrac{1}{x}$ (pour $x > 0$), $F(1) = 2$. Primitive générale : $F(x) = \\ln(x)+C$. Comme ' +
                '$\\ln(1) = 0$, la condition donne directement $C = 2$.',
            },
            { kind: 'para', text: 'F(x) = ln(x) + 2' },
          ],
        },
        {
          kind: 'exemple',
          badge: 'un polynôme',
          formula: 'Détermine la primitive F de $f(x) = 3x^2 - 4x + 1$ telle que $F(2) = 3$.',
          steps: [
            { tag: 'primitive générale', text: '$F(x) = x^3 - 2x^2 + x + C$' },
            { tag: 'condition initiale', text: '$F(2) = 8 - 8 + 2 + C = 2 + C = 3 \\implies C = 1$' },
          ],
          result: { tag: 'résultat', text: '$F(x) = x^3 - 2x^2 + x + 1$' },
        },
        {
          kind: 'exemple',
          badge: 'une fonction trigonométrique',
          formula: 'Détermine la primitive F de $f(x) = \\cos(x)$ telle que $F(\\pi) = 1$.',
          steps: [
            { tag: 'primitive générale', text: '$F(x) = \\sin(x) + C$' },
            { tag: 'condition initiale — sin(π) = 0', text: '$F(\\pi) = 0 + C = 1 \\implies C = 1$' },
          ],
          result: { tag: 'résultat', text: '$F(x) = \\sin(x) + 1$' },
        },
        {
          kind: 'exemple',
          badge: 'une condition pour x < 0',
          formula: 'Détermine la primitive F de $f(x) = \\dfrac{1}{x}$ sur $]-\\infty;0[$ telle que $F(-1) = 2$.',
          steps: [
            { tag: 'sur ]−∞ ; 0[, |x| = −x', text: '$F(x) = \\ln|x| + C = \\ln(-x) + C$' },
            { tag: 'condition initiale — ln(1) = 0', text: '$F(-1) = \\ln(1) + C = C = 2$' },
          ],
          result: {
            tag: 'résultat',
            text:
              '$F(x) = \\ln(-x) + 2$ sur $]-\\infty;0[$. Cette condition ne dit rien de la branche $x > 0$, qui garde sa propre constante.',
          },
        },
        {
          kind: 'piege',
          label: 'Piège central de cet exercice',
          text:
            'Ne traite pas C comme s\'il valait déjà 0 dès le premier calcul ! Sinon, tu ne peux plus poser correctement l\'équation F(x₀) = y₀. C doit rester une **lettre** jusqu\'à ce que la condition initiale donne sa valeur. Ne le fixe jamais à 0 « en attendant ».',
        },
        {
          kind: 'atelier',
          tag: 'condition-initiale-widget',
          label: 'Manipule toi-même — choisis la bonne piste',
          caption:
            'Choisis f, puis place le point (x₀ ; y₀). La constante se calcule en direct : C = y₀ − F(x₀). Seule la primitive qui passe par ce point s\'allume. Avec $\\dfrac{1}{x}$, un point ne fixe que la branche où il se trouve : l\'autre reste libre. Les réglages de départ (f = 2x, point (1 ; 4)) redonnent l\'illustration ci-dessus (C = 3).',
        },
        {
          kind: 'astuce',
          label: 'Vérifier deux fois',
          text:
            'Une primitive particulière se contrôle en deux gestes. D\'abord, **dérive-la** : tu dois retomber sur f. Ensuite, **remplace x par x₀** : tu dois trouver y₀. Si l\'un des deux échoue, l\'erreur est dans la primitive générale ou dans le calcul de C.',
        },
        {
          kind: 'application',
          titre: 'Retrouver une position à partir d\'une vitesse',
          image: {
            src: '/images/application/speedometre.jpg',
            alt: 'Compteur de vitesse sur le tableau de bord d\'une voiture',
            caption: 'Photo : Michael Sheehan, CC BY 2.0, via Wikimedia Commons.',
          },
          illustrations: [
            {
              kind: 'curvePlot',
              curves: [{ fn: (t) => 6 * t, tone: 'accent' }],
              xMin: 0,
              xMax: 3,
              xTicks: [1, 2, 3],
              shadedRegions: [{ from: 0, to: 2, upper: (t) => 6 * t, tone: 'good' }],
              textLabels: [{ x: 0.75, y: 5, text: 'aire = 12 m', tone: 'good', anchor: 'middle' }],
              xAxisLabel: 't (s)',
              yAxisLabel: 'v (m/s)',
              caption: 'v(t)=6t : l\'aire sous la courbe entre t=0 et t=2 vaut 12 — la distance parcourue pendant ces 2 secondes.',
            },
            {
              kind: 'curvePlot',
              curves: [{ fn: (t) => 3 * t * t + 10, tone: 'accent' }],
              xMin: 0,
              xMax: 3,
              xTicks: [1, 2, 3],
              yTicks: [10, 22],
              points: [
                { x: 0, y: 10, label: 'x(0)=10', tone: 'accent', labelPos: 'left' },
                { x: 2, y: 22, label: 'x(2)=22', tone: 'good', labelPos: 'above' },
              ],
              xAxisLabel: 't (s)',
              yAxisLabel: 'x (m)',
              caption: 'x(t)=3t²+10 : entre t=0 et t=2, la position augmente de 22−10=12 m — exactement l\'aire trouvée sous v(t).',
            },
          ],
          text:
            'En physique, la vitesse $v(t)$ d\'un mobile (un objet qui bouge) est la **dérivée** de sa position $x(t)$ : $x\'(t)=v(t)$. Retrouver $x(t)$ à partir de $v(t)$, c\'est donc **exactement** le problème de ce point. On trouve une primitive. Puis on fixe la constante C grâce à une position connue à un instant donné : la condition initiale. Par exemple, une voiture roule à $v(t)=6t$ (en m/s, t en secondes). Au départ, elle se trouve à $x(0)=10$ m. Sa primitive générale est $x(t)=3t^2+C$. La condition $x(0)=10$ donne $C=10$, donc $x(t)=3t^2+10$. Tu connais maintenant sa position à **chaque** instant. Il a suffi de sa vitesse et d\'un seul point de départ. La même idée relie l\'accélération (la dérivée de la vitesse) à la vitesse : $v\'(t)=a(t)$.',
          domaines: ['Physique', 'Cinématique'],
        },
        {
          kind: 'entrainement',
          title: 'Quelle primitive ? (condition initiale)',
          generatorId: '6gen24',
          description: [
            'Calcule la primitive générale. Pose et résous l\'équation en C à partir d\'une condition initiale, puis écris la primitive particulière.',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 24. Quelle primitive ? (condition initiale) »',
        },
      ],
    },
    {
      id: 'substitution',
      number: 8,
      title: 'Calculer une primitive par substitution',
      kicker: 'poser t = g(x), dt = g′(x)dx ; calculer en t ; revenir à x',
      titreCourt: 'Substitution',
      partie: 'Méthodes d\'intégration',
      essentiel: [
        R`Pour $\int f\big(g(x)\big) \cdot g'(x)\,dx$, on pose $t = g(x)$ et $dt = g'(x)\,dx$. On calcule $\int f(t)\,dt = F(t) + C$.`,
        R`On revient ensuite à $x$ en remplaçant $t$ par $g(x)$ : le résultat est $F\big(g(x)\big) + C$.`,
        R`Après la substitution, il ne doit plus rester aucun $x$, ni dans la fonction, ni dans $dx$.`,
      ],
      enTroisPhrases: [
        R`La substitution remplace une expression de $x$ par une nouvelle lettre $t$.`,
        R`On pose $t = g(x)$ et $dt = g'(x)\,dx$, puis on calcule en $t$.`,
        R`À la fin, on remplace $t$ par son expression en $x$.`,
      ],
      cartes: [
        { question: R`Pour $\int \dfrac{e^x}{e^{2x}+1}dx$, que pose-t-on ?`, reponse: R`$t = e^x$, donc $dt = e^x\,dx$. On trouve $\int \dfrac{dt}{t^2+1} = \arctan\left(e^x\right) + C$.` },
        { question: R`Après avoir posé $t = g(x)$ et calculé, que fait-on à la fin ?`, reponse: R`On remplace $t$ par $g(x)$ : la primitive s'écrit en $x$.` },
      ],
      origineCartes: [null, null],
      origineBlocs: ['primitives:1', null, null, null, null],
      blocks: [
        { kind: 'video', title: 'Primitive par substitution', youtubeId: 'dG_EI0_Qn7Q' },
        {
          kind: 'para',
          text: R`Au point [[#primitives-usuelles]], tu as reconnu des formes $u' \cdot f(u)$. La substitution fait le même calcul, mais elle donne un nom à $u$ : une nouvelle variable $t$. Écrire en $t$ rend les longs calculs plus faciles à suivre. Elle sert aussi quand la primitive cherchée n'est dans aucun tableau.`,
        },
        {
          kind: 'methode',
          label: 'Méthode — la substitution',
          items: [
            R`Repère dans l'intégrande une expression $g(x)$ dont la dérivée $g'(x)$ est aussi en facteur, à un nombre près.`,
            R`Pose $t = g(x)$. Dérive : $dt = g'(x)\,dx$.`,
            R`Remplace tout : l'intégrale ne doit plus contenir que $t$ et $dt$. Tu obtiens $\int f\big(g(x)\big) \cdot g'(x)\,dx = \int f(t)\,dt$.`,
            R`Calcule $\int f(t)\,dt = F(t) + C$. Puis remplace $t$ par $g(x)$ : $F\big(g(x)\big) + C$.`,
          ],
        },
        {
          kind: 'exemple',
          badge: R`substitution t = eˣ`,
          formula: R`Calcule $\int \dfrac{e^x}{e^{2x}+1}dx$.`,
          steps: [
            { tag: R`poser t = eˣ, donc dt = eˣ dx`, text: R`$e^{2x} = \left(e^x\right)^2 = t^2$, donc $\int \dfrac{e^x}{e^{2x}+1}dx = \int \dfrac{1}{t^2+1}dt$` },
            { tag: R`primitive usuelle en t`, text: R`$\int \dfrac{1}{t^2+1}dt = \arctan(t) + C$` },
          ],
          result: { tag: R`revenir à x`, text: R`$\int \dfrac{e^x}{e^{2x}+1}dx = \arctan\left(e^x\right) + C$` },
        },
        {
          kind: 'piege',
          text: R`N'oublie pas de remplacer aussi $dx$ ! Avec $t = e^x$, on a $dt = e^x\,dx$, et non $dt = dx$. Un $x$ qui reste à côté de $t$ rend le calcul faux. Et à la fin, reviens toujours à la variable $x$.`,
        },
      ],
    },
    {
      id: 'changement-variable',
      number: 9,
      title: 'Calculer une primitive par changement de variable',
      kicker: 'poser x = g(t) : x = a·sin α, x = a·tan α, x = a ⁄ t',
      titreCourt: 'Changement de variable',
      partie: 'Méthodes d\'intégration',
      essentiel: [
        R`Changement de variable : on pose $x = g(t)$, donc $dx = g'(t)\,dt$. Puis $\int f(x)\,dx = \int f\big(g(t)\big) \cdot g'(t)\,dt$.`,
        R`Une racine $\sqrt{a^2-x^2}$ appelle $x = a\sin(\alpha)$ ; $\sqrt{a^2+x^2}$ appelle $x = a\tan(\alpha)$ ; $\sqrt{x^2-a^2}$ appelle $x = \dfrac{a}{t}$.`,
        R`On calcule en $\alpha$, puis on revient à $x$ : par exemple, $\sin(\alpha) = \dfrac{x}{a}$.`,
      ],
      enTroisPhrases: [
        R`Ici, on remplace $x$ lui-même par une fonction d'une nouvelle variable.`,
        R`Une racine $\sqrt{a^2-x^2}$ disparaît avec $x = a\sin(\alpha)$.`,
        R`On calcule en $\alpha$, puis on revient à $x$.`,
      ],
      cartes: [
        { question: R`Calcule $\int x\sqrt{x+1}\,dx$ avec $u = x + 1$.`, reponse: R`$\int (u-1)\sqrt{u}\,du = \dfrac{2}{5}(x+1)^{5/2} - \dfrac{2}{3}(x+1)^{3/2} + C$.` },
        { question: R`Quel changement de variable pour une racine $\sqrt{9-x^2}$ ?`, reponse: R`$x = 3\sin(\alpha)$, avec $\alpha \in \left[-\dfrac{\pi}{2};\dfrac{\pi}{2}\right]$ : alors $\sqrt{9-x^2} = 3\cos(\alpha)$.` },
        { question: R`Avec $x = 2\tan(\alpha)$, que vaut $dx$ ?`, reponse: R`$dx = \dfrac{2}{\cos^2(\alpha)}\,d\alpha$.` },
        { question: R`Pourquoi choisir $\alpha$ entre $-\dfrac{\pi}{2}$ et $\dfrac{\pi}{2}$ ?`, reponse: R`Pour que $\cos(\alpha) \ge 0$ : alors $\sqrt{\cos^2(\alpha)} = \cos(\alpha)$.` },
      ],
      origineCartes: [null, null, null, null],
      origineBlocs: [null, null, 'primitives:33', null, null, null, null],
      blocks: [
        {
          kind: 'para',
          text: R`Dans une substitution, on pose $t = g(x)$. Le changement de variable fait l'inverse : on remplace $x$ lui-même par une fonction d'une nouvelle variable. On pose $x = g(t)$, donc $dx = g'(t)\,dt$. Alors $\int f(x)\,dx = \int f\big(g(t)\big) \cdot g'(t)\,dt$. On calcule en $t$, puis on revient à $x$. C'est ainsi qu'on retrouve l'aire d'un disque (point [[#aires]]).`,
        },
        {
          kind: 'featureTable',
          caption: R`Trois changements de variable classiques, pour faire disparaître une racine carrée (a est un réel positif).`,
          headers: ['L\'intégrande contient', 'On pose', 'La racine devient'],
          rows: [
            [R`$\sqrt{a^2-x^2}$`, R`$x = a\sin(\alpha)$, avec $\alpha \in \left[-\dfrac{\pi}{2};\dfrac{\pi}{2}\right]$`, R`$a\cos(\alpha)$`],
            [R`$\sqrt{a^2+x^2}$`, R`$x = a\tan(\alpha)$, avec $\alpha \in \mathopen{]}-\dfrac{\pi}{2};\dfrac{\pi}{2}\mathclose{[}$`, R`$\dfrac{a}{\cos(\alpha)}$`],
            [R`$\sqrt{x^2-a^2}$, pour $x > a$`, R`$x = \dfrac{a}{t}$, avec $t \in \mathopen{]}0;1\mathclose{[}$`, R`$\dfrac{a\sqrt{1-t^2}}{t}$`],
          ],
        },
        {
          kind: 'exemple',
          badge: 'changement de variable x = φ(u)',
          formula: 'Calcule $\\int x\\sqrt{x+1}\\,dx$.',
          steps: [
            { tag: 'poser u = x + 1', text: '$x = u - 1$ et $dx = du$, donc $\\int x\\sqrt{x+1}\\,dx = \\int (u-1)\\sqrt{u}\\,du = \\int \\left(u^{3/2} - u^{1/2}\\right)du$' },
            { tag: 'primitiver en u', text: '$\\dfrac{2}{5}u^{5/2} - \\dfrac{2}{3}u^{3/2} + C$' },
          ],
          result: { tag: 'revenir à x', text: '$\\int x\\sqrt{x+1}\\,dx = \\dfrac{2}{5}(x+1)^{5/2} - \\dfrac{2}{3}(x+1)^{3/2} + C$' },
        },
        {
          kind: 'exemple',
          badge: R`changement de variable x = 2 tan α`,
          formula: R`Calcule $\int \dfrac{1}{\left(4+x^2\right)\sqrt{4+x^2}}\,dx$.`,
          steps: [
            { tag: R`poser x = 2 tan α, avec α entre −π ⁄ 2 et π ⁄ 2`, text: R`$dx = \dfrac{2}{\cos^2(\alpha)}\,d\alpha$ et $4 + x^2 = 4\left(1+\tan^2(\alpha)\right) = \dfrac{4}{\cos^2(\alpha)}$, donc $\sqrt{4+x^2} = \dfrac{2}{\cos(\alpha)}$` },
            { tag: R`remplacer, puis simplifier`, text: R`$\int \dfrac{\cos^2(\alpha)}{4} \cdot \dfrac{\cos(\alpha)}{2} \cdot \dfrac{2}{\cos^2(\alpha)}\,d\alpha = \dfrac{1}{4}\int \cos(\alpha)\,d\alpha = \dfrac{1}{4}\sin(\alpha) + C$` },
            { tag: R`revenir à x : sin α = tan α · cos α`, text: R`$\sin(\alpha) = \dfrac{x}{2} \cdot \dfrac{2}{\sqrt{4+x^2}} = \dfrac{x}{\sqrt{4+x^2}}$` },
          ],
          result: { tag: R`résultat`, text: R`$\int \dfrac{1}{\left(4+x^2\right)\sqrt{4+x^2}}\,dx = \dfrac{x}{4\sqrt{4+x^2}} + C$` },
        },
        {
          kind: 'exemple',
          badge: R`changement de variable x = 2 sin α`,
          formula: R`Calcule $\int \dfrac{x^3}{\sqrt{4-x^2}}\,dx$ sur $]-2;2[$.`,
          steps: [
            { tag: R`poser x = 2 sin α, avec α entre −π ⁄ 2 et π ⁄ 2`, text: R`$dx = 2\cos(\alpha)\,d\alpha$ et $\sqrt{4-x^2} = \sqrt{4\cos^2(\alpha)} = 2\cos(\alpha)$, car $\cos(\alpha) > 0$` },
            { tag: R`remplacer, puis simplifier`, text: R`$\int \dfrac{8\sin^3(\alpha)}{2\cos(\alpha)} \cdot 2\cos(\alpha)\,d\alpha = 8\int \sin^3(\alpha)\,d\alpha = 8\left(-\cos(\alpha) + \dfrac{\cos^3(\alpha)}{3}\right) + C$` },
            { tag: R`revenir à x : cos α = √(4 − x²) ⁄ 2`, text: R`$8\left(-\dfrac{\sqrt{4-x^2}}{2} + \dfrac{\left(4-x^2\right)\sqrt{4-x^2}}{24}\right) = -4\sqrt{4-x^2} + \dfrac{\left(4-x^2\right)\sqrt{4-x^2}}{3}$` },
          ],
          result: { tag: R`résultat`, text: R`$\int \dfrac{x^3}{\sqrt{4-x^2}}\,dx = -4\sqrt{4-x^2} + \dfrac{1}{3}\left(4-x^2\right)\sqrt{4-x^2} + C$. La primitive de $\sin^3(\alpha)$ vient du point [[#fonctions-trigonometriques]].` },
        },
        {
          kind: 'piege',
          text: R`Choisis $\alpha$ dans un intervalle où $\cos(\alpha) \ge 0$, comme $\left[-\dfrac{\pi}{2};\dfrac{\pi}{2}\right]$. Là où $\cos(\alpha) < 0$, $\sqrt{\cos^2(\alpha)}$ vaut $-\cos(\alpha)$ : le signe serait faux. Et n'oublie pas $dx$ : avec $x = 2\sin(\alpha)$, $dx = 2\cos(\alpha)\,d\alpha$.`,
        },
        { kind: 'video', title: 'Changement de variable', youtubeId: 'NHsaIdUJQs8' },
      ],
    },
    {
      id: 'integration-parties',
      number: 10,
      title: 'Calculer une primitive par parties',
      kicker: '∫ f·g′ dx = f·g − ∫ f′·g dx ; dériver la partie qui se simplifie',
      titreCourt: 'Par parties',
      partie: 'Méthodes d\'intégration',
      essentiel: [
        R`Par parties : $\int f \cdot g' \, dx = f \cdot g - \int f' \cdot g \, dx$, en dérivant la partie qui se simplifie.`,
        R`Pour $\int \ln(x)\,dx$, vois $\ln(x)$ comme le produit $\ln(x) \cdot 1$ : on trouve $x\ln(x) - x + C$.`,
        R`Si l'intégrale de départ revient après deux intégrations par parties, traite-la comme l'inconnue d'une équation.`,
      ],
      enTroisPhrases: [
        R`L'intégration par parties sert pour un produit de deux fonctions.`,
        R`$\int f \cdot g' \, dx = f \cdot g - \int f' \cdot g \, dx$.`,
        R`Dérive la partie qui se simplifie : $x$ devient 1, $\ln(x)$ devient $\dfrac{1}{x}$.`,
      ],
      cartes: [
        { question: 'Calcule $\\int x \\cdot e^x dx$.', reponse: 'Par parties, avec $f(x) = x$ et $g\'(x) = e^x$ : $(x-1)e^x + C$.' },
        { question: R`Pour $\int x\cos(x)\,dx$, quelle partie dériver ?`, reponse: R`$f(x) = x$, qui devient 1, et $g'(x) = \cos(x)$. On trouve $x\sin(x) + \cos(x) + C$.` },
        { question: R`Calcule $\int \ln(x)\,dx$.`, reponse: R`$x\ln(x) - x + C$, par parties avec le produit $\ln(x) \cdot 1$.` },
      ],
      origineCartes: ['primitives:3', null, null],
      origineBlocs: ['primitives:23', 'primitives:24', 'primitives:25', 'primitives:26', 'primitives:27', 'primitives:28', 'primitives:29', 'primitives:30', null, 'primitives:36', null],
      blocks: [
        { kind: 'subheading', text: 'Pour aller plus loin — intégration par parties' },
        {
          kind: 'methode',
          label: 'Méthode',
          items: [
            'L\'intégrande est parfois un **produit** de deux fonctions, et aucune substitution simple ne marche. Tu peux alors « faire passer » la dérivation d\'un facteur à l\'autre. C\'est l\'intégration par parties :',
            '$\\int f(x) \\cdot g\'(x) \\, dx = f(x) \\cdot g(x) - \\int f\'(x) \\cdot g(x) \\, dx$',
            'Tout se joue dans un choix : quelle partie dériver (f), et de quelle partie chercher une primitive (g\'). Le bon choix simplifie l\'intégrale qui reste, le mauvais la complique !',
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — formule de l\'intégration par parties',
          blocks: [
            { kind: 'para', text: '$(f \\cdot g)\'(x) = f(x) \\cdot g\'(x) + f\'(x) \\cdot g(x)$ — dérivée d\'un produit' },
            {
              kind: 'para',
              text:
                '$\\int (f \\cdot g)\'(x)dx = \\int f(x) \\cdot g\'(x)dx + \\int f\'(x) \\cdot g(x)dx$ — primitive de chaque côté de l\'égalité',
            },
            {
              kind: 'para',
              text:
                'Or $\\int (f \\cdot g)\'(x)dx = f(x) \\cdot g(x) + C$ directement. En effet, une fonction est toujours une primitive de sa propre dérivée. Isole $\\int f(x) \\cdot g\'(x)dx$ dans l\'égalité ci-dessus : tu retrouves exactement la formule.',
            },
          ],
        },
        {
          kind: 'exempleLibre',
          blocks: [
            {
              kind: 'para',
              text:
                '$\\int x \\cdot e^x dx$ : pose $f(x)=x$ (donc $f\'(x)=1$, plus simple) et ' +
                '$g\'(x)=e^x$ (donc $g(x)=e^x$) :',
            },
            {
              kind: 'para',
              text: '$\\int x \\cdot e^x dx = x \\cdot e^x - \\int 1 \\cdot e^x dx = x \\cdot e^x - e^x + C = (x-1)e^x + C$',
            },
          ],
        },
        {
          kind: 'piege',
          text:
            'Le choix inverse, $f(x)=e^x$ et $g\'(x)=x$, n\'est pas faux. Mais il mène à une intégrale **plus compliquée** ($\\int e^x \\cdot x^2/2 \\, dx$), jamais plus simple ! Le bon réflexe, presque toujours : dériver la partie qui se « simplifie » quand on la dérive (ici x → 1).',
        },
        {
          kind: 'exemple',
          badge: '∫ ln(x) dx : le facteur caché 1',
          formula: 'Calcule $\\int \\ln(x)dx$ sur $]0;+\\infty[$.',
          steps: [
            { tag: 'voir un produit : ln(x) = ln(x) · 1', text: '$f(x) = \\ln(x)$, $f\'(x) = \\dfrac{1}{x}$ ; $g\'(x) = 1$, $g(x) = x$' },
            { tag: 'intégration par parties', text: '$\\int \\ln(x)dx = x\\ln(x) - \\int x\\cdot\\dfrac{1}{x}dx = x\\ln(x) - \\int 1\\,dx$' },
          ],
          result: {
            tag: 'résultat',
            text:
              '$\\int \\ln(x)dx = x\\ln(x) - x + C$. Tu retrouves la fonction $x\\ln(x) - x$ ([[6e-6h/fonctions-logarithmes#deriver-logarithmes]]), dont la dérivée était justement $\\ln(x)$.',
          },
        },
        {
          kind: 'atelier',
          tag: 'ipp-choix-widget',
          label: 'Manipule toi-même — quel facteur dériver ?',
          caption:
            'Dans ∫ f·g′ dx = f·g − ∫ f′·g dx, tout se joue dans le choix du facteur à dériver. Choisis-le : l\'intégrale qui reste devient plus simple, ou plus compliquée. Tu n\'as qu\'un essai, puis la primitive complète est montrée. Retiens le réflexe : on dérive la partie qui se simplifie ($x \\to 1$, $\\ln x \\to \\dfrac{1}{x}$).',
        },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — deux intégrations par parties successives',
          blocks: [
            {
              kind: 'para',
              text:
                '$\\int x^2 \\cdot \\sin(x) dx$ : une première IPP (intégration par parties, avec f=x² et g\'=sin(x)) laisse encore un produit $x \\cdot \\cos(x)$ à intégrer. Il faut donc recommencer une deuxième fois :',
            },
            {
              kind: 'para',
              text:
                '**1re IPP** — $f = x^2$ ($f\' = 2x$), $g\' = \\sin(x)$ ($g = -\\cos(x)$) : ' +
                '$\\int x^2 \\sin(x) dx = -x^2\\cos(x) + \\int 2x\\cos(x) dx$.',
            },
            {
              kind: 'para',
              text:
                '**2e IPP** — $f = 2x$ ($f\' = 2$), $g\' = \\cos(x)$ ($g = \\sin(x)$) : ' +
                '$\\int 2x\\cos(x) dx = 2x\\sin(x) - \\int 2\\sin(x) dx = 2x\\sin(x) + 2\\cos(x)$.',
            },
            {
              kind: 'para',
              text: '$\\int x^2 \\cdot \\sin(x) dx = -x^2\\cos(x) + 2x\\sin(x) + 2\\cos(x) + C$',
            },
          ],
        },
        {
          kind: 'exemple',
          badge: R`x·arctan(x) : une fraction à transformer`,
          formula: R`Calcule $\int x\arctan(x)\,dx$.`,
          steps: [
            { tag: R`dériver arctan, chercher une primitive de x`, text: R`$f(x) = \arctan(x)$, $f'(x) = \dfrac{1}{1+x^2}$ ; $g'(x) = x$, $g(x) = \dfrac{x^2}{2}$` },
            { tag: R`intégration par parties`, text: R`$\int x\arctan(x)\,dx = \dfrac{x^2}{2}\arctan(x) - \dfrac{1}{2}\int \dfrac{x^2}{1+x^2}\,dx$` },
            { tag: R`écrire x² = (1 + x²) − 1`, text: R`$\dfrac{x^2}{1+x^2} = 1 - \dfrac{1}{1+x^2}$, donc $\int \dfrac{x^2}{1+x^2}\,dx = x - \arctan(x) + C$` },
          ],
          result: { tag: R`résultat`, text: R`$\int x\arctan(x)\,dx = \dfrac{x^2+1}{2}\arctan(x) - \dfrac{x}{2} + C$` },
        },
        {
          kind: 'exemple',
          badge: 'intégration par parties cyclique',
          formula: 'Calcule $I = \\int e^x\\cos(x)\\,dx$.',
          steps: [
            { tag: '1re IPP — f = cos(x), g′ = eˣ', text: '$I = e^x\\cos(x) + \\int e^x\\sin(x)\\,dx$' },
            { tag: '2e IPP — f = sin(x), g′ = eˣ', text: '$\\int e^x\\sin(x)\\,dx = e^x\\sin(x) - \\int e^x\\cos(x)\\,dx = e^x\\sin(x) - I$' },
            { tag: 'I réapparaît : résoudre', text: '$I = e^x\\cos(x) + e^x\\sin(x) - I \\implies 2I = e^x\\big(\\sin(x) + \\cos(x)\\big)$' },
          ],
          result: { tag: 'résultat', text: '$\\int e^x\\cos(x)\\,dx = \\dfrac{e^x\\big(\\sin(x)+\\cos(x)\\big)}{2} + C$' },
        },
        { kind: 'video', title: 'Intégration par parties', youtubeId: 'Nbt84PSbWl4' },
      ],
    },
    {
      id: 'fonctions-trigonometriques',
      number: 11,
      title: 'Intégrer des fonctions trigonométriques',
      kicker: 'abaisser le degré : cos² x = (1 + cos 2x) ⁄ 2 ; puissance impaire ; 1 + tan² x',
      titreCourt: 'Fonctions trigonométriques',
      partie: 'Méthodes d\'intégration',
      essentiel: [
        R`Puissance paire : abaisse le degré avec $\cos^2(x) = \dfrac{1+\cos(2x)}{2}$ et $\sin^2(x) = \dfrac{1-\cos(2x)}{2}$.`,
        R`Puissance impaire : isole un facteur $\sin(x)$ ou $\cos(x)$, puis remplace le reste grâce à $\sin^2(x) + \cos^2(x) = 1$.`,
        R`Avec la tangente : $\tan^2(x) = \dfrac{1}{\cos^2(x)} - 1$, et une primitive de $\dfrac{1}{\cos^2(x)}$ est $\tan(x)$.`,
      ],
      enTroisPhrases: [
        R`Pour intégrer sinus et cosinus, on transforme d'abord l'expression avec une formule.`,
        R`Une puissance paire s'abaisse avec l'angle double $2x$.`,
        R`Une puissance impaire : isole un facteur, puis utilise $\sin^2(x) + \cos^2(x) = 1$.`,
      ],
      cartes: [
        { question: R`Calcule $\int \sin^2(x)\,dx$.`, reponse: R`$\int \dfrac{1-\cos(2x)}{2}dx = \dfrac{x}{2} - \dfrac{\sin(2x)}{4} + C$.` },
        { question: R`Calcule $\int \tan^2(x)\,dx$.`, reponse: R`$\int \left(\dfrac{1}{\cos^2(x)} - 1\right)dx = \tan(x) - x + C$.` },
        { question: R`Pour $\int \cos^3(x)\,dx$, quel facteur isoler ?`, reponse: R`Un facteur $\cos(x)$ : $\cos^3(x) = \left(1-\sin^2(x)\right)\cos(x)$. On trouve $\sin(x) - \dfrac{\sin^3(x)}{3} + C$.` },
      ],
      origineCartes: [null, null, null],
      origineBlocs: [null, 'primitives:34', null, null, null],
      blocks: [
        {
          kind: 'methode',
          label: 'Méthode — transformer avant d\'intégrer',
          items: [
            R`Si aucune primitive du tableau ne convient, transforme d'abord l'expression avec une formule de trigonométrie que tu connais.`,
            R`**Puissance paire** de sinus ou de cosinus : abaisse le degré avec $\cos^2(x) = \dfrac{1+\cos(2x)}{2}$ ou $\sin^2(x) = \dfrac{1-\cos(2x)}{2}$.`,
            R`**Puissance impaire** : isole un facteur $\sin(x)$, ou $\cos(x)$. Remplace le reste grâce à $\sin^2(x) + \cos^2(x) = 1$. Tu obtiens une forme $u' \cdot u^n$.`,
            R`**Puissance de la tangente** : remplace $\tan^2(x)$ par $\dfrac{1}{\cos^2(x)} - 1$. Une primitive de $\dfrac{1}{\cos^2(x)}$ est $\tan(x)$.`,
          ],
        },
        {
          kind: 'exemple',
          badge: 'puissances de sin et cos',
          formula: 'Calcule $\\int \\cos^2(x)\\,dx$ et $\\int \\sin^3(x)\\,dx$.',
          steps: [
            { tag: 'puissance paire : abaisser le degré', text: '$\\int \\cos^2(x)\\,dx = \\int \\dfrac{1+\\cos(2x)}{2}dx = \\dfrac{x}{2} + \\dfrac{\\sin(2x)}{4} + C$' },
            { tag: 'puissance impaire : isoler sin(x)', text: '$\\int \\sin^3(x)\\,dx = \\int \\left(1-\\cos^2(x)\\right)\\sin(x)\\,dx$, de la forme $-u\'(1-u^2)$ avec $u = \\cos(x)$' },
          ],
          result: { tag: 'résultat', text: '$\\int \\sin^3(x)\\,dx = -\\cos(x) + \\dfrac{\\cos^3(x)}{3} + C$' },
        },
        {
          kind: 'exemple',
          badge: R`puissances de tan`,
          formula: R`Calcule $\int \tan^2(x)\,dx$ et $\int \tan^3(x)\,dx$.`,
          steps: [
            { tag: R`tan² x = 1 ⁄ cos² x − 1`, text: R`$\int \tan^2(x)\,dx = \int \left(\dfrac{1}{\cos^2(x)} - 1\right)dx = \tan(x) - x + C$` },
            { tag: R`tan³ x = tan x · tan² x`, text: R`$\int \tan^3(x)\,dx = \int \tan(x) \cdot \dfrac{1}{\cos^2(x)}\,dx - \int \tan(x)\,dx$` },
            { tag: R`forme u′·u avec u = tan x ; puis ∫ tan x dx`, text: R`$\int \tan(x) \cdot \dfrac{1}{\cos^2(x)}\,dx = \dfrac{\tan^2(x)}{2}$ et $\int \tan(x)\,dx = -\ln|\cos(x)|$` },
          ],
          result: { tag: R`résultat`, text: R`$\int \tan^3(x)\,dx = \dfrac{\tan^2(x)}{2} + \ln|\cos(x)| + C$` },
        },
        {
          kind: 'piege',
          text: R`Ne confonds pas $\sin^2(x)$, le carré de $\sin(x)$, avec $\sin\left(x^2\right)$. Et n'oublie pas le facteur $\dfrac{1}{2}$ : une primitive de $\cos(2x)$ est $\dfrac{\sin(2x)}{2}$, pas $\sin(2x)$.`,
        },
        { kind: 'video', title: 'Fonctions trigonométriques', youtubeId: 'RGtN_D9oVfY' },
      ],
    },
    {
      id: 'fractions-rationnelles',
      number: 12,
      title: 'Primitives des fractions rationnelles',
      kicker: 'division euclidienne d\'abord ; fractions simples ; forme canonique et arctan',
      titreCourt: 'Fractions rationnelles',
      partie: 'Méthodes d\'intégration',
      essentiel: [
        R`Une **fraction rationnelle** est un quotient de deux polynômes. Si le degré du numérateur est au moins celui du dénominateur, commence par une division euclidienne.`,
        R`Si le dénominateur se factorise, décompose en fractions simples $\dfrac{A}{x-r_1} + \dfrac{B}{x-r_2}$ : chacune donne un logarithme.`,
        R`Si le dénominateur $ax^2+bx+c$ ne se factorise pas, écris-le sous forme canonique. Une primitive fait alors apparaître un arc tangente.`,
      ],
      enTroisPhrases: [
        R`Une fraction rationnelle est un quotient de deux polynômes.`,
        R`On la découpe en fractions plus simples, dont on connaît une primitive.`,
        R`Un dénominateur qui ne se factorise pas mène à un arc tangente.`,
      ],
      cartes: [
        { question: R`Calcule $\int \dfrac{1}{x^2+2x+5}\,dx$.`, reponse: R`$x^2+2x+5 = (x+1)^2 + 4$, donc $\dfrac{1}{2}\arctan\left(\dfrac{x+1}{2}\right) + C$.` },
        { question: R`Par quoi commencer pour $\int \dfrac{x^2+3}{x+1}\,dx$ ?`, reponse: R`Par une division euclidienne : $\dfrac{x^2+3}{x+1} = x - 1 + \dfrac{4}{x+1}$.` },
        { question: R`Décompose $\dfrac{1}{x^2-1}$ en fractions simples.`, reponse: R`$\dfrac{1}{x^2-1} = \dfrac{1/2}{x-1} - \dfrac{1/2}{x+1}$.` },
      ],
      origineCartes: [null, null, null],
      origineBlocs: [null, null, null, 'primitives:35', null, null, null],
      blocks: [
        {
          kind: 'definition',
          label: 'Fraction rationnelle, fraction simple',
          items: [
            R`Une **fraction rationnelle** est un quotient de deux polynômes, comme $\dfrac{2x-5}{x^2-4x+3}$.`,
            R`Une **fraction simple** a l'une de ces deux formes : $\dfrac{A}{(ax+b)^n}$, ou $\dfrac{Ax+B}{\left(ax^2+bx+c\right)^n}$ quand $ax^2+bx+c$ ne se factorise pas. Ici, $n$ est un naturel non nul. On dit aussi un élément simple.`,
          ],
        },
        {
          kind: 'methode',
          label: 'Méthode — intégrer une fraction rationnelle',
          items: [
            R`**Numérateur de degré trop grand** : si son degré est au moins celui du dénominateur, fais d'abord la division euclidienne. Tu obtiens un polynôme plus une fraction rationnelle de plus petit degré.`,
            R`**Dénominateur qui se factorise** : décompose la fraction en fractions simples $\dfrac{A}{x-r_1} + \dfrac{B}{x-r_2}$. Trouve $A$ et $B$ en remplaçant $x$ par $r_1$, puis par $r_2$. Chaque fraction donne un logarithme.`,
            R`**Dénominateur du second degré qui ne se factorise pas** : écris-le sous forme canonique, un carré plus un nombre positif. Fais apparaître $\dfrac{u'}{1+u^2}$ : une primitive est un arc tangente. Si le numérateur contient $x$, sépare d'abord une forme $\dfrac{u'}{u}$, qui donne un logarithme.`,
          ],
        },
        {
          kind: 'exemple',
          badge: R`forme canonique : un logarithme et un arctan`,
          formula: R`Calcule $\int \dfrac{2x+3}{x^2+2x+5}\,dx$.`,
          steps: [
            { tag: R`le dénominateur ne se factorise pas (Δ = 4 − 20 < 0)`, text: R`$x^2+2x+5 = (x+1)^2 + 4$` },
            { tag: R`séparer une forme u′ ⁄ u, avec u′ = 2x + 2`, text: R`$\dfrac{2x+3}{x^2+2x+5} = \dfrac{2x+2}{x^2+2x+5} + \dfrac{1}{(x+1)^2+4}$` },
            { tag: R`la première donne ln, la seconde arctan`, text: R`$\int \dfrac{1}{(x+1)^2+4}\,dx = \dfrac{1}{4}\int \dfrac{1}{\left(\frac{x+1}{2}\right)^2+1}\,dx = \dfrac{1}{2}\arctan\left(\dfrac{x+1}{2}\right)$` },
          ],
          result: { tag: R`résultat`, text: R`$\int \dfrac{2x+3}{x^2+2x+5}\,dx = \ln\left(x^2+2x+5\right) + \dfrac{1}{2}\arctan\left(\dfrac{x+1}{2}\right) + C$` },
        },
        {
          kind: 'exemple',
          badge: 'éléments simples',
          formula: 'Calcule $\\int \\dfrac{1}{x^2-1}dx$ sur $]1;+\\infty[$.',
          steps: [
            { tag: 'factoriser le dénominateur', text: '$x^2 - 1 = (x-1)(x+1)$, donc on cherche $\\dfrac{1}{x^2-1} = \\dfrac{A}{x-1} + \\dfrac{B}{x+1}$' },
            { tag: 'identifier A et B', text: '$1 = A(x+1) + B(x-1)$ : en $x = 1$, $A = \\dfrac{1}{2}$ ; en $x = -1$, $B = -\\dfrac{1}{2}$' },
          ],
          result: { tag: 'résultat', text: '$\\int \\dfrac{1}{x^2-1}dx = \\dfrac{1}{2}\\ln|x-1| - \\dfrac{1}{2}\\ln|x+1| + C = \\dfrac{1}{2}\\ln\\left(\\dfrac{x-1}{x+1}\\right) + C$' },
        },
        {
          kind: 'exemple',
          badge: R`division euclidienne d'abord`,
          formula: R`Calcule $\int \dfrac{x^2+3}{x+1}\,dx$.`,
          steps: [
            { tag: R`degré 2 en haut, degré 1 en bas : diviser`, text: R`$x^2 + 3 = (x+1)(x-1) + 4$, donc $\dfrac{x^2+3}{x+1} = x - 1 + \dfrac{4}{x+1}$` },
            { tag: R`primitive terme à terme`, text: R`$\int \left(x - 1 + \dfrac{4}{x+1}\right)dx = \dfrac{x^2}{2} - x + 4\ln|x+1| + C$` },
          ],
          result: { tag: R`vérifier la division`, text: R`$x - 1 + \dfrac{4}{x+1} = \dfrac{(x-1)(x+1) + 4}{x+1} = \dfrac{x^2+3}{x+1}$` },
        },
        {
          kind: 'piege',
          text: R`Compare toujours les degrés avant de décomposer en fractions simples. Si le numérateur a un degré au moins égal à celui du dénominateur, l'écriture $\dfrac{A}{x-r_1} + \dfrac{B}{x-r_2}$ est fausse : il manque la partie polynôme.`,
        },
        { kind: 'video', title: 'Fractions rationnelles', youtubeId: 'c4YUMCmftp0' },
      ],
    },
    {
      id: 'calcul-integrale-definie',
      number: 13,
      title: 'Calculer exactement une intégrale définie',
      kicker: '[F(x)]ₐᵇ ; bornes adaptées ; parité ; retrouver un paramètre',
      titreCourt: 'Calculer une intégrale',
      partie: 'Méthodes d\'intégration',
      essentiel: [
        R`On calcule $\int_a^b f(x)dx = [F(x)]_a^b = F(b) - F(a)$, avec la technique de primitive qui convient.`,
        R`En substitution, change aussi les bornes : $\int_a^b f\big(g(x)\big)g'(x)\,dx = \int_{g(a)}^{g(b)} f(t)\,dt$. Tu ne reviens plus à $x$.`,
        R`Sur $[-a;a]$ : $\int_{-a}^{a} f(x)dx = 0$ si $f$ est impaire, et $2\int_0^a f(x)dx$ si $f$ est paire.`,
      ],
      enTroisPhrases: [
        R`Pour calculer une intégrale, on cherche une primitive puis on fait $F(b) - F(a)$.`,
        R`Quand on change de variable, on change aussi les bornes.`,
        R`La parité d'une fonction peut éviter un calcul sur $[-a;a]$.`,
      ],
      cartes: [
        { question: 'Calcule $\\int_{-2}^{2}\\left(x^3 - 5x\\right)dx$.', reponse: '0, sans calcul : la fonction est impaire.' },
        { question: R`Calcule $\int_1^2 \dfrac{2x}{x^2+1}dx$ en changeant les bornes.`, reponse: R`$u = x^2+1$ va de 2 à 5 : $[\ln(u)]_2^5 = \ln\left(\dfrac{5}{2}\right)$.` },
        { question: R`Calcule $\int_0^\pi x\sin(x)\,dx$.`, reponse: R`Par parties : $\big[-x\cos(x)\big]_0^\pi + \int_0^\pi \cos(x)\,dx = \pi + 0 = \pi$.` },
      ],
      origineCartes: ['integralesdefinies:1', null, null],
      utilise: [
        { cible: '6e-6h/fonctions-logarithmes#calculer-logarithmes', poids: 'utile', rappel: '$\\log_a(xy) = \\log_a(x) + \\log_a(y)$, $\\log_a(x/y) = \\log_a(x) - \\log_a(y)$ et $\\log_a(x^r) = r \\cdot \\log_a(x)$ ; mais $\\log_a(x+y)$ ne se sépare jamais.' },
      ],
      origineBlocs: [null, 'integralesdefinies:19', 'integralesdefinies:20', null, null, 'integralesdefinies:21', 'integralesdefinies:22', 'integralesdefinies:36', 'integralesdefinies:37', 'integralesdefinies:39', null],
      blocks: [
        {
          kind: 'para',
          text: R`Le théorème fondamental (point [[#theoreme-fondamental]]) dit comment calculer exactement une intégrale : $\int_a^b f(x)dx = [F(x)]_a^b = F(b) - F(a)$. Toutes les techniques de primitives des points [[#primitives-usuelles..#fractions-rationnelles]] servent ici. Une seule précaution : en substitution ou en changement de variable, change aussi les bornes. Tu n'as alors plus besoin de revenir à $x$.`,
        },
        {
          kind: 'methode',
          label: 'Substitution dans une intégrale définie : changer aussi les bornes',
          items: [
            'Quand tu poses $u = u(x)$, les bornes portent sur x. Remplace-les par $u(a)$ et $u(b)$. Ou alors, reviens à la variable x avant de calculer. Les deux chemins donnent le même nombre.',
          ],
        },
        {
          kind: 'exemple',
          badge: 'substitution avec changement de bornes',
          formula: 'Calcule $\\int_1^2 \\dfrac{2x}{x^2+1}dx$.',
          steps: [
            { tag: 'poser u = x² + 1 — du = 2x dx', text: 'si $x = 1$, $u = 2$ ; si $x = 2$, $u = 5$' },
            { tag: 'nouvelle intégrale, nouvelles bornes', text: '$\\int_2^5 \\dfrac{1}{u}du = [\\ln(u)]_2^5 = \\ln(5) - \\ln(2)$' },
          ],
          result: { tag: 'résultat', text: '$\\int_1^2 \\dfrac{2x}{x^2+1}dx = \\ln\\left(\\dfrac{5}{2}\\right) \\approx 0{,}916$' },
        },
        {
          kind: 'exemple',
          badge: R`changement de variable avec ses bornes`,
          formula: R`Calcule $\int_0^1 \sqrt{1-x^2}\,dx$.`,
          steps: [
            { tag: R`poser x = sin α, donc dx = cos α dα`, text: R`si $x = 0$, $\alpha = 0$ ; si $x = 1$, $\alpha = \dfrac{\pi}{2}$ ; et $\sqrt{1-\sin^2(\alpha)} = \cos(\alpha)$ sur $\left[0;\dfrac{\pi}{2}\right]$` },
            { tag: R`nouvelle intégrale, nouvelles bornes`, text: R`$\int_0^{\pi/2} \cos^2(\alpha)\,d\alpha = \left[\dfrac{\alpha}{2} + \dfrac{\sin(2\alpha)}{4}\right]_0^{\pi/2} = \dfrac{\pi}{4}$` },
          ],
          result: { tag: R`résultat`, text: R`$\int_0^1 \sqrt{1-x^2}\,dx = \dfrac{\pi}{4}$ : c'est l'aire d'un quart de disque de rayon 1. On n'est jamais revenu à $x$.` },
        },
        {
          kind: 'exemple',
          badge: R`intégration par parties avec des bornes`,
          formula: R`Calcule $\int_0^\pi x\sin(x)\,dx$.`,
          steps: [
            { tag: R`f(x) = x, g′(x) = sin x, donc g(x) = −cos x`, text: R`$\int_0^\pi x\sin(x)\,dx = \big[-x\cos(x)\big]_0^\pi + \int_0^\pi \cos(x)\,dx$` },
            { tag: R`calculer chaque morceau`, text: R`$\big[-x\cos(x)\big]_0^\pi = -\pi\cos(\pi) - 0 = \pi$ et $\int_0^\pi \cos(x)\,dx = [\sin(x)]_0^\pi = 0$` },
          ],
          result: { tag: R`résultat`, text: R`$\int_0^\pi x\sin(x)\,dx = \pi$` },
        },
        {
          kind: 'methode',
          label: 'Parité : intégrer sur un intervalle symétrique',
          items: [
            'Si f est **impaire** (sa courbe est symétrique par rapport à l\'origine), $\\int_{-a}^{a} f(x)dx = 0$. Les deux moitiés s\'annulent exactement.',
            'Si f est **paire** (sa courbe est symétrique par rapport à l\'axe vertical), $\\int_{-a}^{a} f(x)dx = 2\\int_0^a f(x)dx$. Les deux moitiés sont égales.',
          ],
        },
        {
          kind: 'exemple',
          badge: 'parité',
          formula: 'Calcule $\\int_{-2}^{2}\\left(x^3 - 5x\\right)dx$ et $\\int_{-1}^{1}\\left(x^2 + 1\\right)dx$.',
          steps: [
            { tag: 'x³ − 5x est impaire', text: '$\\int_{-2}^{2}\\left(x^3 - 5x\\right)dx = 0$, sans aucun calcul' },
            { tag: 'x² + 1 est paire', text: '$\\int_{-1}^{1}\\left(x^2 + 1\\right)dx = 2\\int_0^1\\left(x^2+1\\right)dx = 2\\left[\\dfrac{x^3}{3} + x\\right]_0^1 = 2\\cdot\\dfrac{4}{3}$' },
          ],
          result: { tag: 'résultat', text: '$0$ et $\\dfrac{8}{3}$' },
        },
        { kind: 'subheading', text: 'Retrouver un paramètre depuis une intégrale connue' },
        {
          kind: 'exempleLibre',
          blocks: [
            {
              kind: 'para',
              text: 'Tu cherches m > 0 tel que $\\int_0^m 2x \\, dx = 9$. L\'intégrale vaut [x²]₀ᵐ = m², d\'où l\'équation m² = 9, puis, avec m > 0 :',
            },
            { kind: 'para', text: 'm = 3' },
          ],
        },
        {
          kind: 'entrainement',
          title: 'Intégrales définies, paramètre et valeur moyenne',
          generatorId: '6gen25',
          description: [
            'Applique le théorème fondamental, ses propriétés (additivité, linéarité), la méthode des trapèzes et la valeur moyenne. Ou retrouve un paramètre à partir d\'une intégrale connue.',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 25. Intégrales définies, paramètre et valeur moyenne »',
        },
        { kind: 'video', title: 'Calculer une intégrale définie', youtubeId: 'v0h9UIE8LgU' },
      ],
    },
    {
      id: 'aires',
      number: 14,
      title: 'Calcul d\'aires par intégrale',
      kicker: 'découper aux racines, sommer les valeurs absolues ; aire entre deux courbes',
      titreCourt: 'Calcul d\'aires',
      partie: 'Applications : aires, volumes, longueurs',
      essentiel: [
        'Une aire est toujours positive. Si f change de signe, découpe aux racines de f et additionne les valeurs absolues des intégrales partielles.',
        'Aire entre deux courbes, si $f(x) \\ge g(x)$ sur [a;b] : $\\int_a^b (f(x)-g(x))dx$ ; si elles se croisent, découpe à leurs points d\'intersection.',
        'Quand la courbe qui borde la région par le haut change, découpe aussi au point de bascule.',
      ],
      enTroisPhrases: [
        'On calcule l\'aire d\'une région avec une intégrale.',
        'Une aire est toujours positive : découpe aux racines de $f$ et additionne les valeurs absolues.',
        'Entre deux courbes, intègre $f(x) - g(x)$ : la courbe du haut moins celle du bas.',
      ],
      cartes: [
        { question: '$\\int_0^{2\\pi}\\sin(x)dx$, et l\'aire entre sin et l\'axe sur $[0;2\\pi]$ ?', reponse: 'L\'intégrale vaut 0, mais l\'aire vaut $2 + 2 = 4$.' },
        { question: 'Aire entre $y = x^2$ et $y = 4$ ?', reponse: '$\\int_{-2}^{2}(4-x^2)dx = \\dfrac{32}{3}$.' },
        { question: 'Aire entre les courbes de $x^3$ et de $x$ ?', reponse: '$\\dfrac{1}{4} + \\dfrac{1}{4} = \\dfrac{1}{2}$, alors que $\\int_{-1}^{1}\\left(x^3 - x\\right)dx = 0$.' },
        { question: 'Aire sous la courbe de ln entre $x = 1$ et $x = e$ ?', reponse: '$[x\\ln(x) - x]_1^e = 1$.' },
      ],
      utilise: [
        { cible: '6e-6h/fonctions-logarithmes#deriver-logarithmes', poids: 'utile', rappel: 'Une primitive de $\\ln x$ est $x\\ln x - x$ (dérive-la : tu retrouves $\\ln x$).' },
      ],
      blocks: [
        { kind: 'video', title: 'Calcul d\'aires par intégrale', youtubeId: 'Fq2tTUBS7As' },
        {
          kind: 'para',
          text:
            'Une aire est **toujours** positive ou nulle, jamais négative ! L\'intégrale signée est égale à l\'aire seulement quand f garde le même signe sur tout l\'intervalle.',
        },
        {
          kind: 'methode',
          label: 'Aire sous une courbe',
          items: [
            'Si f ≥ 0 sur [a;b] : aire = $\\int_a^b f(x)dx$.',
            'Si f ≤ 0 sur [a;b] : aire = $-\\int_a^b f(x)dx$.',
            'Si f change de signe : découpe l\'intervalle aux racines de f, les valeurs où f s\'annule. Puis additionne la valeur absolue de chaque intégrale partielle (sur un seul morceau). Ne calcule jamais une seule intégrale sur tout l\'intervalle : les parties positives et négatives s\'annuleraient !',
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'curvePlot',
            curves: [{ fn: (x) => x, tone: 'accent', xMin: -2.4, xMax: 3.4 }],
            xMin: -2.6,
            xMax: 3.6,
            xTicks: [],
            fixedYRange: { min: -2.6, max: 3.6 },
            shadedRegions: [
              { from: -2, to: 0, upper: () => 0, lower: (x) => x, tone: 'bad' },
              { from: 0, to: 3, upper: (x) => x, tone: 'accent' },
            ],
            points: [
              { x: -2, y: -2, label: '(−2;−2)', tone: 'bad' },
              { x: 3, y: 3, label: '(3;3)', tone: 'accent' },
            ],
            textLabels: [
              { x: -1.33, y: -0.67, text: 'aire=2', tone: 'bad', anchor: 'middle' },
              { x: 2, y: 1, text: 'aire=4,5', tone: 'accent', anchor: 'middle' },
              { x: 3.5, y: 3.2, text: 'y=x', tone: 'accent', anchor: 'end' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption: 'y=x sur [−2;3] : aire rouge = 2 (sous l\'axe), aire orange = 4,5 (au-dessus) — total 6,5',
          },
        },
        {
          kind: 'exempleLibre',
          blocks: [
            {
              kind: 'para',
              text:
                'f(x) = x sur [−2;3]. Sur [−2;0], f ≤ 0 : aire = $-\\int_{-2}^{0} x \\, dx = ' +
                '-(0-2) = 2$. Sur [0;3], f ≥ 0 : aire = $\\int_0^3 x \\, dx = 4{,}5$.',
            },
            { kind: 'para', text: 'Aire totale = 2 + 4,5 = 6,5' },
          ],
        },
        {
          kind: 'exemple',
          badge: 'sin sur [0 ; 2π]',
          formula: 'Compare $\\int_0^{2\\pi}\\sin(x)dx$ et l\'aire comprise entre la courbe de sin et l\'axe des abscisses sur $[0;2\\pi]$.',
          steps: [
            { tag: 'intégrale (signée)', text: '$\\int_0^{2\\pi}\\sin(x)dx = [-\\cos(x)]_0^{2\\pi} = -1 + 1 = 0$' },
            { tag: 'découper en π, où sin s\'annule', text: '$\\int_0^\\pi \\sin(x)dx = 2$ et $\\int_\\pi^{2\\pi}\\sin(x)dx = -2$' },
          ],
          result: { tag: 'résultat', text: 'intégrale $= 0$, mais aire $= 2 + 2 = 4$ : les deux arches se compensent dans l\'intégrale.' },
        },
        {
          kind: 'atelier',
          tag: 'aire-signee-widget',
          label: 'Manipule toi-même — intégrale ou aire ?',
          caption:
            'Règle les bornes a et b. L\'intégrale additionne les parties vertes (au-dessus de l\'axe) et retire les rouges. L\'aire, elle, additionne toujours des valeurs positives. Dès que f change de signe entre a et b, les deux nombres diffèrent. Découpe alors aux racines et additionne les valeurs absolues des morceaux.',
        },
        {
          kind: 'application',
          titre: 'Calculer un coût total à partir d\'un coût marginal',
          illustrations: [
            {
              kind: 'curvePlot',
              curves: [{ fn: (x) => 2 * x + 5, tone: 'accent' }],
              xMin: 0,
              xMax: 10,
              xTicks: [3, 8],
              shadedRegions: [{ from: 3, to: 8, upper: (x) => 2 * x + 5, tone: 'good' }],
              textLabels: [{ x: 5.5, y: 4, text: 'aire = 80 €', tone: 'good', anchor: 'middle' }],
              xAxisLabel: 'x (unités)',
              yAxisLabel: 'Cₘ(x) (€)',
              caption: 'Coût marginal Cₘ(x)=2x+5. L\'aire entre x=3 et x=8 (80 €) est le coût en plus pour passer de 3 à 8 unités produites.',
            },
            {
              kind: 'curvePlot',
              curves: [
                { fn: (x) => 20 - x, tone: 'accent' },
                { fn: () => 12, tone: 'bad' },
              ],
              xMin: 0,
              xMax: 10,
              xTicks: [8],
              fixedYRange: { min: 0, max: 20 },
              shadedRegions: [{ from: 0, to: 8, upper: (x) => 20 - x, lower: () => 12, tone: 'good' }],
              points: [{ x: 8, y: 12, label: '', tone: 'accent' }],
              textLabels: [
                { x: 1, y: 18, text: 'demande', tone: 'accent', anchor: 'start' },
                { x: 1, y: 13.5, text: 'prix payé = 12 €', tone: 'bad', anchor: 'start' },
              ],
              xAxisLabel: 'x (quantité)',
              yAxisLabel: 'prix (€)',
              caption: 'Même principe pour le surplus du consommateur. L\'aire entre la courbe de demande et le prix payé (12 €) vaut 32 € : c\'est le gain des acheteurs.',
            },
          ],
          text:
            'En économie, le coût marginal $C_m(x)$ est le coût de production d\'une unité de plus, quand $x$ unités sont déjà produites. C\'est la dérivée du coût total $C(x)$. On peut faire le chemin inverse, exactement comme pour une aire. On retrouve alors le coût total à partir du coût marginal : $C(x) = C(0) + \\int_0^x C_m(t)dt$. Ici, $C(0)$ est le coût fixe : les frais à payer même sans rien produire. Sur le graphique, regarde deux niveaux de production $a$ et $b$. Le coût variable entre eux est l\'**aire** sous la courbe du coût marginal, de $a$ à $b$. La même idée sert à calculer le **surplus du consommateur**. C\'est l\'aire entre la courbe de demande et le prix vraiment payé. Elle mesure le gain que les acheteurs retirent d\'un marché.',
          domaines: ['Économie', 'Gestion'],
        },
        {
          kind: 'methode',
          label: 'Aire entre deux courbes',
          items: [
            'Si f(x) ≥ g(x) sur [a;b] : aire = $\\int_a^b (f(x)-g(x))dx$.',
            'Si les courbes se croisent, les **racines de f−g** (leurs points d\'intersection) deviennent les bornes des morceaux. Traite chaque morceau à part, exactement comme pour une aire sous une seule courbe.',
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'curvePlot',
            curves: [{ fn: (x) => x * x, tone: 'accent', xMin: -2.6, xMax: 2.6 }],
            xMin: -2.8,
            xMax: 2.8,
            xTicks: [],
            fixedYRange: { min: -1, max: 5.5 },
            shadedRegions: [{ from: -2, to: 2, upper: () => 4, lower: (x) => x * x, tone: 'accent' }],
            points: [
              { x: -2, y: 4, label: '(−2;4)', tone: 'bad' },
              { x: 2, y: 4, label: '(2;4)', tone: 'bad' },
            ],
            textLabels: [
              { x: -2.7, y: 4.3, text: 'y=4', tone: 'faint', anchor: 'start' },
              { x: -2.7, y: 5, text: 'y=x²', tone: 'accent', anchor: 'start' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption: 'Aire entre y=x² et y=4, entre leurs points d\'intersection (−2;4) et (2;4)',
          },
        },
        {
          kind: 'exempleLibre',
          blocks: [
            {
              kind: 'para',
              text: 'f(x) = x², g(x) = 4. Intersections : x²=4 ⟹ x = ±2, et g ≥ f entre les deux.',
            },
            { kind: 'para', text: '$\\text{aire} = \\int_{-2}^{2} (4-x^2)dx = [4x-\\dfrac{x^3}{3}]_{-2}^{2} = \\dfrac{32}{3}$' },
          ],
        },
        {
          kind: 'exemple',
          badge: 'entre x³ et x',
          formula: 'Calcule l\'aire de la région comprise entre les courbes $f(x) = x^3$ et $g(x) = x$.',
          steps: [
            { tag: 'intersections', text: '$x^3 = x \\iff x\\left(x^2-1\\right) = 0 \\iff x \\in \\{-1;0;1\\}$' },
            { tag: 'qui est au-dessus ?', text: '$x^3 \\ge x$ sur $[-1;0]$, $x \\ge x^3$ sur $[0;1]$' },
            { tag: 'deux intégrales', text: '$\\int_{-1}^{0}\\left(x^3 - x\\right)dx + \\int_0^1\\left(x - x^3\\right)dx = \\dfrac{1}{4} + \\dfrac{1}{4}$' },
          ],
          result: { tag: 'résultat', text: 'aire $= \\dfrac{1}{2}$ — alors que $\\int_{-1}^{1}\\left(x^3 - x\\right)dx = 0$.' },
        },
        {
          kind: 'exemple',
          badge: 'sous ln(x) entre 1 et e',
          formula: 'Calcule l\'aire comprise entre la courbe de $\\ln$, l\'axe des abscisses et les droites $x = 1$ et $x = e$.',
          steps: [
            { tag: 'signe — ln(x) ≥ 0 sur [1 ; e]', text: 'aire $= \\int_1^e \\ln(x)dx$' },
            { tag: 'primitive par parties (point [[#integration-parties]])', text: '$[x\\ln(x) - x]_1^e = (e - e) - (0 - 1)$' },
          ],
          result: { tag: 'résultat', text: 'aire $= 1$' },
        },
        {
          kind: 'piege',
          label: 'Piège central du chapitre',
          text:
            'Le signe change, ou les courbes se croisent ? Alors ne calcule pas directement $\\int_a^b f(x)dx$ (ou $\\int(f-g)$) sur l\'intervalle **entier**. Tu trouverais une valeur trop petite ! Les parties positives et négatives s\'annulent au lieu de s\'additionner en valeur absolue.',
        },
        {
          kind: 'astuce',
          label: 'Avant de calculer',
          text:
            'Fais vite un croquis du signe de f (ou de f−g) sur chaque morceau, **avant** de poser l\'intégrale. Décide où placer les valeurs absolues avant de calculer, jamais après.',
        },
        { kind: 'subheading', text: 'Aire délimitée par plus de deux courbes' },
        {
          kind: 'methode',
          label: 'Méthode',
          items: [
            'Une région peut être bordée par **plus de deux** courbes. Autrement dit, la courbe du haut (le « majorant ») peut **changer** au milieu de l\'intervalle. Repère alors les points de bascule : les endroits où deux des courbes du bord se croisent. Découpe l\'intervalle à ces endroits. Sur chaque morceau, choisis le bon couple : la courbe du haut (majorant) et celle du bas (minorant). C\'est comme le découpage aux racines pour une aire signée.',
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'curvePlot',
            curves: [
              { fn: (x) => x, tone: 'accent', xMin: 0, xMax: 3 },
              { fn: (x) => 6 - x, tone: 'good', xMin: 3, xMax: 6 },
            ],
            xMin: -0.6,
            xMax: 6.6,
            xTicks: [],
            fixedYRange: { min: -0.7, max: 4.2 },
            shadedRegions: [{ from: 0, to: 6, upper: (x) => (x <= 3 ? x : 6 - x), tone: 'accent' }],
            axisOfSymmetry: { x: 3, label: 'bascule en x=3' },
            points: [
              { x: 3, y: 3, label: '(3;3)', tone: 'bad' },
              { x: 6, y: 0, label: '(6;0)', tone: 'accent' },
            ],
            textLabels: [
              { x: 1.2, y: 1.9, text: 'y=x', tone: 'accent', anchor: 'middle' },
              { x: 4.8, y: 1.9, text: 'y=6−x', tone: 'good', anchor: 'middle' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption: 'Région bornée par y=x, y=6−x et y=0 : la fonction majorante bascule en x=3, il faut deux intégrales',
          },
        },
        {
          kind: 'exempleLibre',
          blocks: [
            {
              kind: 'para',
              text:
                'Région bordée par y=x, y=6−x et y=0 (l\'axe des abscisses). Les deux droites se croisent en (3;3) : c\'est le point de bascule. Sur [0;3], le majorant est y=x. Sur [3;6], c\'est y=6−x. Le minorant est y=0 sur tout l\'intervalle.',
            },
            {
              kind: 'para',
              text:
                '$\\text{aire} = \\int_0^3 x \\, dx + \\int_3^6 (6-x)dx = [\\dfrac{x^2}{2}]_0^3 + ' +
                '[6x-\\dfrac{x^2}{2}]_3^6 = 4{,}5 + 4{,}5 = 9$',
            },
          ],
        },
        {
          kind: 'piege',
          label: 'Piège spécifique à ce cas',
          text:
            'Ici, découper seulement là où f s\'annule (comme pour une aire signée) ne suffit pas ! Il faut **aussi** découper là où la courbe du haut change. C\'est vrai même si aucune des deux courbes ne s\'annule à cet endroit.',
        },
        { kind: 'subheading', text: 'Pour aller plus loin — retrouver l\'aire d\'un disque' },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — l\'aire d\'un disque de rayon r vaut πr²',
          blocks: [
            {
              kind: 'para',
              text:
                'Le quart de disque (en haut à droite des axes) est l\'aire sous $y=\\sqrt{r^2-x^2}$ sur [0;r] (cercle $x^2+y^2=r^2$, y≥0).',
            },
            { kind: 'para', text: '$A = 4\\int_0^r \\sqrt{r^2-x^2} \\, dx$ — les 4 quarts du disque sont identiques' },
            {
              kind: 'para',
              text:
                'Substitution $x=r\\sin(\\theta)$, $dx=r\\cos(\\theta)d\\theta$. Les bornes changent aussi (point [[#calcul-integrale-definie]]) : $\\theta : 0 \\to \\dfrac{\\pi}{2}$. Cette substitution fait disparaître la racine carrée : $\\sqrt{r^2-r^2\\sin^2(\\theta)} = r\\cos(\\theta)$',
            },
            {
              kind: 'para',
              text:
                '$A = 4r^2\\int_0^{\\pi/2} \\cos^2(\\theta)d\\theta = 4r^2\\int_0^{\\pi/2} ' +
                '\\dfrac{1+\\cos(2\\theta)}{2}d\\theta$ — identité $\\cos^2\\theta=(1+\\cos2\\theta)/2$',
            },
            {
              kind: 'para',
              text:
                '$A = 4r^2 \\cdot [\\theta/2+\\sin(2\\theta)/4]_0^{\\pi/2} = 4r^2 \\cdot \\pi/4 = \\pi r^2$. La substitution retrouve ainsi une formule connue depuis longtemps, mais jamais démontrée avant ce chapitre.',
            },
          ],
        },
        {
          kind: 'historique',
          titre: 'Calculer une aire... 2000 ans avant l\'intégrale',
          text:
            'Bien avant l\'invention du calcul intégral, le savant grec **Archimède** (3e siècle avant J.-C.) calcule déjà des aires et des volumes. Il est d\'une précision étonnante, par exemple pour le disque que tu viens de retrouver ci-dessus. Sa méthode s\'appelle la méthode « d\'exhaustion ». Il coince une figure courbe entre des polygones placés dedans et autour. Puis il augmente peu à peu leur nombre de côtés. Cette idée ressemble beaucoup au découpage en rectangles que tu utilises aujourd\'hui. Mais il n\'a pas les outils de l\'analyse moderne : ni limite, ni notation avec des symboles. Chaque calcul lui demande des pages entières de raisonnement géométrique. Un de ses traités, La Méthode, a été cru perdu pendant des siècles. On l\'a retrouvé en 1906, effacé et recouvert par un texte religieux du 13e siècle. Un tel parchemin réécrit s\'appelle un palimpseste. C\'est une vraie archive du raisonnement mathématique antique, retrouvée presque par hasard.',
          image: {
            src: '/images/historique/archimedes.jpg',
            alt: 'Archimède pensif, peinture de Domenico Fetti',
            caption:
              'Archimède pensif, par Domenico Fetti, 1620 (représentation posthume : aucun ' +
              "portrait contemporain d'Archimède n'existe).",
          },
        },
        {
          kind: 'entrainement',
          title: 'Calcul d\'aires par intégrale',
          generatorId: '6gen26',
          description: [
            'Calcule l\'aire sous une courbe (découpe aux racines si le signe change) ou ' +
              'entre deux courbes (découpe à leurs intersections).',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 26. Calcul d\'aires par intégrale »',
        },
        {
          kind: 'methode',
          label: 'Aire d\'une forme réelle',
          items: [
            '**Choisir un repère** : place l\'axe des abscisses le long d\'un bord droit (sol, base d\'un arc). Mets l\'origine en un point simple : un pied de l\'arc, ou le milieu de sa base.',
            '**Retrouver la parabole** à partir de points faciles à lire. Avec ses deux pieds $x_1$ et $x_2$ : $f(x)=a(x-x_1)(x-x_2)$. Avec son sommet $(p\\,;\\,q)$ : $f(x)=a(x-p)^2+q$. Un troisième point donne $a$.',
            '**Intégrer** entre les bornes lues dans ce même repère. Puis **revenir au contexte** : ajouter les parties rectangulaires, multiplier une section par une longueur, convertir les unités. Par exemple, une unité de 10 m donne $1$ u.a. $=100$ m². Et arrondis un nombre de pots à l\'unité supérieure.',
          ],
        },
        {
          kind: 'entrainement',
          title: 'Aires de formes réelles',
          generatorId: '6gen81',
          description: [
            'Un mur au sommet arrondi, un vitrail, un canal ou un tunnel, un terrain bordé par une rivière. Modélise la forme par une parabole et intègre. Puis réponds dans le contexte (m², litres, pots de peinture, euros, m³).',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 81. Aires de formes réelles »',
        },
        {
          kind: 'exempleLibre',
          label: R`Démonstration — l'aire d'un trapèze vaut (B + b)h ⁄ 2`,
          blocks: [
            { kind: 'para', text: R`Place le trapèze dans un repère, avec les sommets $(0;0)$, $(B;0)$, $(b;h)$ et $(0;h)$, et $0 < b < B$. Sa grande base $B$ est sur l'axe des abscisses, sa petite base $b$ est en haut, à la hauteur $h$.` },
            { kind: 'para', text: R`Sur $[0;b]$, le bord du haut est la droite $y = h$. Sur $[b;B]$, c'est la droite qui passe par $(b;h)$ et $(B;0)$ : $y = \dfrac{h(B-x)}{B-b}$.` },
            { kind: 'para', text: R`Par additivité : $A = \int_0^b h\,dx + \int_b^B \dfrac{h(B-x)}{B-b}\,dx$.` },
            { kind: 'para', text: R`$\int_0^b h\,dx = hb$ et $\int_b^B (B-x)\,dx = \left[Bx - \dfrac{x^2}{2}\right]_b^B = \dfrac{(B-b)^2}{2}$.` },
            { kind: 'para', text: R`Donc $A = hb + \dfrac{h}{B-b} \cdot \dfrac{(B-b)^2}{2} = hb + \dfrac{h(B-b)}{2} = \dfrac{(B+b)h}{2}$. Pour un trapèze, on n'a pas besoin d'une intégrale. Mais ce calcul montre que l'intégrale retrouve les formules connues.` },
          ],
        },
      ],
    },
    {
      id: 'volumes',
      number: 15,
      title: 'Volumes de révolution',
      kicker: 'méthode des disques (une courbe) et des rondelles (deux courbes)',
      titreCourt: 'Volumes de révolution',
      partie: 'Applications : aires, volumes, longueurs',
      essentiel: [
        'Méthode des disques : $V = \\pi \\int_a^b [f(x)]^2 dx$ — chaque tranche est un disque de rayon f(x).',
        'Méthode des rondelles, avec $f(x) \\ge g(x) \\ge 0$ : $V = \\pi \\int_a^b ([f(x)]^2 - [g(x)]^2) dx$ ; on soustrait les **carrés**, on n\'élève jamais la différence au carré.',
        'Contenance d\'un objet : méthode des disques avec le profil **intérieur** ; $1$ L $= 1\\,000$ cm³.',
      ],
      enTroisPhrases: [
        'On calcule le volume d\'un solide obtenu en faisant tourner une courbe.',
        'Méthode des disques : $V = \\pi \\int_a^b [f(x)]^2 dx$.',
        'Pour les rondelles, on soustrait les **carrés** ; on n\'élève jamais la différence au carré.',
      ],
      cartes: [
        { question: 'Rotation de $f(x) = x$ sur [0;3] : quel volume ?', reponse: '$\\pi\\int_0^3 x^2 dx = 9\\pi$ : un cône de rayon 3 et de hauteur 3.' },
        { question: 'Volume d\'une boule de rayon r par les disques ?', reponse: '$\\pi\\int_{-r}^{r}\\left(r^2 - x^2\\right)dx = \\dfrac{4}{3}\\pi r^3$.' },
        { question: 'Rotation de la région entre $y = 3$ et $y = x$ sur [0;3] ?', reponse: '$\\pi\\int_0^3 (9-x^2)dx = 18\\pi$.' },
        { question: 'Rotation de $f(x) = \\sqrt{x}$ sur [0;4] : quel volume ?', reponse: '$\\pi\\int_0^4 x\\,dx = 8\\pi$.' },
      ],
      blocks: [
        { kind: 'video', title: 'Volumes de révolution', youtubeId: '_jKEHymsjlA' },
        {
          kind: 'para',
          text:
            'Fais tourner une région du plan autour de l\'axe des abscisses : tu obtiens un solide en trois dimensions ! On l\'appelle un solide de révolution. Il y a deux méthodes, selon que la région est bordée par une seule courbe ou par deux.',
        },
        {
          kind: 'astuce',
          label: 'Le principe général derrière la formule des disques',
          text:
            'Plus généralement, prends un solide placé entre les plans z=a et z=b. Coupe-le par le plan z=t : S(t) est l\'aire de cette coupe. Son volume vaut alors $V=\\int_a^b S(t)dt$. Le volume est la « somme » (l\'intégrale) des aires de toutes les tranches, infiniment fines, qui le composent. Pour un solide de révolution, chaque tranche est un disque d\'aire $S(x)=\\pi[f(x)]^2$. C\'est exactement la formule ci-dessous.',
        },
        {
          kind: 'definition',
          label: 'Méthode des disques',
          items: [
            'On fait tourner la région sous f sur [a;b] (avec f ≥ 0) autour de l\'axe des abscisses. Chaque tranche devient un disque, d\'où le nom de méthode des disques :',
            '$V = \\pi \\int_a^b [f(x)]^2 dx$',
            'La formule reste vraie si f change de signe sur [a;b]. En effet, avec le carré $[f(x)]^2$, le signe ne compte plus. La partie de la région sous l\'axe donne le même solide que sa symétrique au-dessus. On parle alors de la région comprise entre la courbe et l\'axe.',
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — d\'où vient le carré',
          blocks: [
            { kind: 'para', text: 'Une tranche verticale d\'épaisseur dx, une fois tournée, forme un disque de rayon f(x) — définition de la rotation' },
            { kind: 'para', text: 'Aire de ce disque = $\\pi[f(x)]^2$ — aire d\'un disque = πr²' },
            { kind: 'para', text: 'Volume de la tranche ≈ $\\pi[f(x)]^2 dx$ — volume = aire de base × épaisseur' },
            { kind: 'para', text: 'Sommer (intégrer) ces tranches sur [a;b] donne $V = \\pi\\int_a^b [f(x)]^2 dx$.' },
          ],
        },
        {
          kind: 'exempleLibre',
          blocks: [
            { kind: 'para', text: 'Rotation de f(x) = x sur [0;3] autour de l\'axe des abscisses :' },
            { kind: 'para', text: '$V = \\pi \\int_0^3 x^2 dx = \\pi [\\dfrac{x^3}{3}]_0^3 = 9\\pi$' },
          ],
        },
        {
          kind: 'astuce',
          label: 'Le cône, retrouvé',
          text:
            'Ce solide est un cône de rayon 3 et de hauteur 3. En général, $f(x) = \\dfrac{r}{h}x$ sur ' +
            '$[0;h]$ donne $V = \\pi\\dfrac{r^2}{h^2}\\cdot\\dfrac{h^3}{3} = \\dfrac{\\pi r^2 h}{3}$ — la formule de ' +
            'géométrie. Ici, $\\dfrac{\\pi\\cdot 9\\cdot 3}{3} = 9\\pi$.',
        },
        {
          kind: 'exemple',
          badge: 'la boule',
          formula: 'Démontre que le volume d\'une boule de rayon r vaut $\\dfrac{4}{3}\\pi r^3$.',
          steps: [
            { tag: 'la boule naît de la rotation d\'un demi-disque', text: '$f(x) = \\sqrt{r^2 - x^2}$ sur $[-r;r]$, donc $[f(x)]^2 = r^2 - x^2$' },
            { tag: 'méthode des disques', text: '$V = \\pi\\int_{-r}^{r}\\left(r^2 - x^2\\right)dx = \\pi\\left[r^2x - \\dfrac{x^3}{3}\\right]_{-r}^{r} = \\pi\\left(2r^3 - \\dfrac{2r^3}{3}\\right)$' },
          ],
          result: { tag: 'résultat', text: '$V = \\dfrac{4}{3}\\pi r^3$' },
        },
        {
          kind: 'exemple',
          badge: 'un paraboloïde',
          formula: 'Calcule le volume engendré par la rotation de $f(x) = \\sqrt{x}$ sur $[0;4]$ autour de l\'axe des abscisses.',
          steps: [
            { tag: 'le carré fait disparaître la racine', text: '$V = \\pi\\int_0^4 x\\,dx = \\pi\\left[\\dfrac{x^2}{2}\\right]_0^4$' },
          ],
          result: { tag: 'résultat', text: '$V = 8\\pi$. C\'est la forme d\'une antenne parabolique ou d\'un phare.' },
        },
        {
          kind: 'atelier',
          tag: 'solide-revolution-widget',
          label: 'Manipule toi-même — fais tourner la région',
          caption:
            'Fais tourner la région autour de l\'axe des abscisses. Chaque tranche verticale devient un disque de rayon f(x). Quand la région est bordée par deux courbes, elle devient une rondelle (un disque troué). Déplace $x$ pour voir l\'aire de la tranche, $\\pi f(x)^2$ ou $\\pi(f^2 - g^2)$ : le volume est la somme de toutes ces tranches. Les réglages tout prêts retrouvent le cône ($\\dfrac{\\pi r^2 h}{3}$) et la boule ($\\dfrac{4}{3}\\pi r^3$).',
        },
        {
          kind: 'historique',
          titre: 'Kepler, son mariage et les tonneaux de vin',
          text:
            'En 1613, **Johannes Kepler** achète du vin pour son mariage. Le marchand mesure le volume de chaque tonneau avec une simple baguette. Il la plonge en diagonale par la bonde, le trou du tonneau. Kepler s\'en étonne. Curieux, il publie en 1615 la « Nouvelle stéréométrie des tonneaux de vin » (la stéréométrie est la mesure des volumes). Il y calcule des volumes de solides de révolution en les découpant en une infinité de tranches très fines. C\'est l\'idée même de la méthode des disques, un demi-siècle avant Newton et Leibniz.',
        },
        {
          kind: 'application',
          titre: 'Calculer le volume d\'une pièce tournée sur un tour',
          image: {
            src: '/images/application/tour-bois.jpg',
            alt: 'Artisan tournant une pièce de bois sur un tour, Gujarat',
            caption: 'Tournage sur bois, Gujarat (Inde), vers 1870. Domaine public (CC0), via Wikimedia Commons / Getty Museum.',
          },
          illustrations: [
            {
              kind: 'solidRevolution',
              variant: 'cone',
              outerRadius: 3,
              startLabel: 'base',
              endLabel: 'sommet',
              midLabel: 'pied de table conique',
              caption: 'Un pied de table tourné sur un profil f(x)=x : le solide plein, obtenu par la méthode des disques.',
            },
            {
              kind: 'solidRevolution',
              variant: 'washer',
              outerRadius: 3,
              startLabel: 'base',
              endLabel: 'bord',
              midLabel: 'vase évidé',
              caption: 'Un vase évidé (paroi intérieure creusée) : profil extérieur f(x) et intérieur g(x). C\'est la méthode des rondelles.',
            },
          ],
          text:
            'Un tour (la machine, pas l\'unité de rotation) fabrique des pièces. Il fait tourner un bloc de matière autour d\'un axe. Pendant ce temps, un outil enlève de la matière en suivant un profil précis. On fabrique ainsi un pied de table, une pièce de moteur ou un vase en bois. Ce profil, c\'est exactement une courbe $f(x)$. La pièce finale est donc vraiment un solide de révolution. On veut parfois connaître la quantité de matière utilisée, ou le poids de la pièce. Son volume se calcule alors avec la méthode des disques que tu viens de voir, $V=\\pi\\int_a^b[f(x)]^2dx$. Quand le profil creuse la pièce (un tube, un pot évidé), on utilise la méthode des rondelles. Elle demande un profil extérieur **et** un profil intérieur.',
          domaines: ['Ingénierie', 'Fabrication'],
        },
        {
          kind: 'definition',
          label: 'Méthode des rondelles',
          items: [
            'On fait tourner la région comprise entre f (extérieure) et g (intérieure), avec f(x) ≥ g(x) ≥ 0 sur [a;b]. Chaque tranche devient une rondelle, un disque troué :',
            '$V = \\pi \\int_a^b ([f(x)]^2 - [g(x)]^2) dx$',
            'On soustrait l\'aire du disque **intérieur** (creusé par g) de celle du disque **extérieur** (bordé par f).',
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'curvePlot',
            curves: [
              { fn: (x) => x, tone: 'accent', xMin: -0.6, xMax: 3.5 },
              { fn: () => 1.5, tone: 'faint', xMin: 3, xMax: 3.01 },
            ],
            xMin: -0.6,
            xMax: 3.7,
            xTicks: [],
            fixedYRange: { min: -0.8, max: 3.7 },
            shadedRegions: [{ from: 0, to: 3, upper: (x) => x, tone: 'accent' }],
            points: [{ x: 3, y: 3, label: 'rayon=f(3)=3', tone: 'accent' }],
            textLabels: [
              { x: 1.3, y: -0.5, text: 'axe de rotation', tone: 'faint', anchor: 'middle' },
              { x: 3.6, y: 3.5, text: 'y=x', tone: 'accent', anchor: 'end' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption: 'Région sous y=x sur [0;3] : sa rotation autour de l\'axe des abscisses donne un cône de rayon 3',
          },
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'curvePlot',
            curves: [
              { fn: (x) => x, tone: 'accent', xMin: -0.6, xMax: 3.5 },
              { fn: () => 0, tone: 'faint', xMin: 0, xMax: 0.01 },
            ],
            xMin: -0.6,
            xMax: 3.7,
            xTicks: [],
            fixedYRange: { min: -0.8, max: 4.2 },
            shadedRegions: [{ from: 0, to: 3, upper: () => 3, lower: (x) => x, tone: 'accent' }],
            points: [{ x: 3, y: 3, label: 'épaisseur nulle en x=3', tone: 'bad' }],
            textLabels: [
              { x: 0.15, y: 1.5, text: 'épaisseur max', tone: 'faint', anchor: 'start' },
              { x: -0.5, y: 3.3, text: 'y=3', tone: 'faint', anchor: 'start' },
              { x: 3.6, y: 3.5, text: 'y=x', tone: 'accent', anchor: 'end' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption: 'Région entre y=3 et y=x sur [0;3] : rotation en rondelle, épaisseur maximale en x=0, nulle en x=3',
          },
        },
        {
          kind: 'exempleLibre',
          blocks: [
            { kind: 'para', text: 'f(x) = 3, g(x) = x sur [0;3] :' },
            { kind: 'para', text: '$V = \\pi \\int_0^3 (9-x^2)dx = \\pi [9x-\\dfrac{x^3}{3}]_0^3 = \\pi(27-9) = 18\\pi$' },
          ],
        },
        { kind: 'subheading', text: 'À quoi ressemble vraiment le solide ?' },
        {
          kind: 'illustrationGroup',
          items: [
            {
              kind: 'solidRevolution',
              variant: 'cone',
              outerRadius: 3,
              startLabel: 'x=0',
              endLabel: 'x=3',
              midLabel: 'disque, rayon f(x)',
              caption:
                'Le solide obtenu en faisant tourner y=x sur [0;3] (méthode des disques, ci-dessus) : un cône. Chaque tranche verticale devient un disque de rayon f(x).',
            },
            {
              kind: 'solidRevolution',
              variant: 'washer',
              outerRadius: 3,
              startLabel: 'x=0',
              endLabel: 'x=3',
              midLabel: 'rondelle',
              caption:
                'Le solide obtenu avec la région entre y=3 et y=x sur [0;3] (méthode des rondelles). Il est plein en x=0. Sa paroi s\'amincit jusqu\'à une épaisseur nulle en x=3.',
            },
          ],
        },
        {
          kind: 'piege',
          label: 'Piège central du chapitre',
          text:
            '$V = \\pi\\int[f(x)-g(x)]^2 dx$ est **faux** ! Il faut soustraire les **carrés** ($[f]^2-[g]^2$), pas élever la **différence** au carré. Ces deux expressions ne sont pas égales en général.',
        },
        {
          kind: 'astuce',
          label: 'Avant de poser la formule',
          text:
            'Identifie d\'abord : « disque plein » (une seule courbe, jusqu\'à l\'axe) ou ' +
            '« rondelle » (deux courbes, un trou) ? Le carré (ou la différence de carrés) à ' +
            'utiliser se lit ensuite directement.',
        },
        { kind: 'subheading', text: 'Pour aller plus loin — retrouver le volume d\'un tronc de cône' },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — tronc de cône de hauteur h, petit rayon a, grand rayon b',
          blocks: [
            {
              kind: 'para',
              text:
                'C\'est le solide obtenu en faisant tourner le trapèze de sommets (0;0), (0;a), (h;b), (h;0). Ce trapèze relie les 2 rayons.',
            },
            { kind: 'para', text: 'Droite reliant (0;a) à (h;b) : $y = \\dfrac{b-a}{h}x + a$ — pente = Δy/Δx' },
            { kind: 'para', text: '$V = \\pi\\int_0^h (\\dfrac{b-a}{h}x + a)^2 dx$ — méthode des disques (ci-dessus)' },
            {
              kind: 'para',
              text:
                'Développe, puis intègre terme à terme (mêmes techniques qu\'au point [[#primitives-usuelles]]). Tu retrouves exactement la formule connue en géométrie dans l\'espace : $V = \\dfrac{\\pi h}{3}(a^2+ab+b^2)$.',
            },
          ],
        },
        {
          kind: 'entrainement',
          title: 'Volumes de révolution',
          generatorId: '6gen27',
          description: [
            'Calcule un volume de révolution par la méthode des disques (une courbe) ou des rondelles (deux courbes). Choisis d\'abord le bon modèle.',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 27. Volumes de révolution »',
        },
        {
          kind: 'methode',
          label: 'Contenance d\'un objet de révolution (verre, vase, tonneau…)',
          items: [
            '**Modèle** : la contenance est le volume de l\'**intérieur**, ce que l\'objet peut contenir. Utilise la méthode des disques avec le profil **intérieur** f (le rayon intérieur à la position x). Des rondelles entre le profil extérieur et f donneraient le volume de la paroi, pas la contenance.',
            '**Bornes** : elles se lisent sur les cotes (les mesures du dessin), avec l\'origine choisie pour x. Retire ce qui ne contient pas de liquide : pied, épaisseur du fond, bouchon. Si x part du milieu de l\'objet, les bornes sont symétriques ($-H$ et $H$). Une cote Ø est un **diamètre** : le rayon en est la moitié.',
            '**Unités** : avec des cm, $V = \\pi\\int_a^b [f(x)]^2 dx$ est en cm³ ; $1$ L $= 1$ dm³ $= 1\\,000$ cm³ et $1$ cL $= 10$ cm³.',
            '**Hauteur de liquide** : pour une quantité $V_0$ versée, résous $\\pi\\int_a^t [f(x)]^2 dx = V_0$. L\'inconnue est la borne du haut, t.',
          ],
        },
        {
          kind: 'entrainement',
          title: 'Contenance d\'objets de révolution',
          generatorId: '6gen83',
          description: [
            'Calcule la contenance d\'un verre, d\'un vase, d\'un tonneau, d\'un flacon ou d\'un pot à partir de son profil. Convertis-la en litres. Puis réponds à une question qui va plus loin (hauteur du liquide, nombre de récipients, comparaison).',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 83. Contenance d\'objets de révolution »',
        },
        {
          kind: 'historique',
          titre: R`Le volume d'un paraboloïde, à Bagdad`,
          text: R`Au 9e siècle, à Bagdad, **Thābit ibn Qurra** calcule le volume d'un paraboloïde de révolution. C'est le solide obtenu en faisant tourner un arc de parabole autour de son axe, comme dans l'exemple de ce point. Vers l'an 1000, **Ibn al-Haytham** (Alhazen) reprend ce calcul. Pour y arriver, il additionne les puissances quatrièmes des nombres entiers. Ces savants prolongent les méthodes d'Archimède.`,
        },
        {
          kind: 'historique',
          titre: R`Cavalieri et les « indivisibles »`,
          text: R`En 1635, l'Italien **Bonaventura Cavalieri** (1598–1647) publie sa méthode des « indivisibles ». Pour lui, une surface est faite d'une infinité de lignes, comme un tissu est fait de fils. Un volume est fait d'une infinité de surfaces. Son principe : deux solides dont les tranches à la même hauteur ont toujours la même aire ont le même volume. C'est l'idée de $V = \int_a^b S(t)\,dt$, vue dans ce point.`,
        },
      ],
    },
    {
      id: 'longueurarc',
      number: 16,
      title: 'Longueur d\'un arc de courbe',
      kicker: 'L = ∫√(1+[f\'(x)]²)dx',
      titreCourt: 'Longueur d\'un arc',
      partie: 'Applications : aires, volumes, longueurs',
      essentiel: [
        'Longueur de l\'arc de y = f(x) entre a et b : $L = \\int_a^b \\sqrt{1+[f\'(x)]^2} \\, dx$, par Pythagore sur chaque petit segment.',
        'Le « 1+ » et la racine carrée sont toujours là. Repère un carré parfait sous la racine carrée ; sinon, approche L numériquement.',
      ],
      enTroisPhrases: [
        'On mesure la longueur d\'un morceau de courbe.',
        '$L = \\int_a^b \\sqrt{1+[f\'(x)]^2} \\, dx$, par Pythagore sur chaque petit segment.',
        'N\'oublie jamais le « 1+ » ni la racine.',
      ],
      cartes: [
        { question: 'f(x) = ch(x) sur [0;a] : quelle longueur ?', reponse: '$1+\\text{sh}^2(x) = \\text{ch}^2(x)$, donc $L = \\text{sh}(a)$.' },
        { question: '$f(x) = \\dfrac{2}{3}x^{3/2}$ sur [0;3] : quelle longueur ?', reponse: '$\\int_0^3 \\sqrt{1+x} \\, dx = \\dfrac{14}{3}$.' },
        { question: 'D\'où vient la formule de la longueur d\'un arc ?', reponse: '$ds = \\sqrt{dx^2+dy^2} = \\sqrt{1+[f\'(x)]^2} \\, dx$, puis on somme sur [a;b].' },
        { question: 'Le signe de f′(x) compte-t-il dans la formule ?', reponse: 'Non : f′(x) est élevé au carré.' },
      ],
      utilise: [
        { cible: '6e-6h/fonctions-logarithmes#hyperboliques', poids: 'indispensable', rappel: '$\\text{ch}(x) = \\dfrac{e^x+e^{-x}}{2}$, paire, toujours $\\ge 1$ ; $\\text{sh}(x) = \\dfrac{e^x-e^{-x}}{2}$, impaire. $\\text{ch}^2(x) - \\text{sh}^2(x) = 1$ : un signe moins, contrairement à $\\cos^2+\\sin^2=1$. Dérivées croisées : $\\text{sh}\' = \\text{ch}$ et $\\text{ch}\' = \\text{sh}$.' },
        { cible: '6e-6h/fonctions-reciproques-cyclometriques#derivees', poids: 'utile', rappel: '$(\\arcsin u)\' = \\dfrac{u\'}{\\sqrt{1-u^2}}$, $(\\arccos u)\' = -\\dfrac{u\'}{\\sqrt{1-u^2}}$ et $(\\arctan u)\' = \\dfrac{u\'}{1+u^2}$.' },
      ],
      blocks: [
        { kind: 'video', title: 'Longueur d\'un arc de courbe', youtubeId: 'KZlJil9a4eI' },
        {
          kind: 'definition',
          label: 'Formule',
          items: [
            'Un arc est un morceau de courbe entre deux points. La longueur de l\'arc de la courbe y=f(x), entre x=a et x=b, vaut : $L = \\int_a^b \\sqrt{1+[f\'(x)]^2} \\, dx$.',
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'curvePlot',
            curves: [
              { fn: Math.sqrt, tone: 'accent', xMin: 0.3, xMax: 3.5 },
              { fn: () => Math.sqrt(1.5), tone: 'faint', xMin: 1.5, xMax: 1.9 },
              { fn: (x) => Math.sqrt(1.5) + (Math.sqrt(1.9) - Math.sqrt(1.5)) / 0.01 * (x - 1.9), tone: 'faint', xMin: 1.9, xMax: 1.91 },
              { fn: (x) => Math.sqrt(1.5) + ((Math.sqrt(1.9) - Math.sqrt(1.5)) / (1.9 - 1.5)) * (x - 1.5), tone: 'good', xMin: 1.5, xMax: 1.9 },
            ],
            xMin: -0.3,
            xMax: 4,
            xTicks: [],
            fixedYRange: { min: -0.3, max: 2.3 },
            points: [
              { x: 1.5, y: Math.sqrt(1.5), label: '', tone: 'accent' },
              { x: 1.9, y: Math.sqrt(1.9), label: '', tone: 'accent' },
            ],
            textLabels: [
              { x: 1.7, y: Math.sqrt(1.5) - 0.15, text: 'dx', tone: 'faint', anchor: 'middle' },
              { x: 1.95, y: (Math.sqrt(1.5) + Math.sqrt(1.9)) / 2, text: 'dy', tone: 'faint', anchor: 'start' },
              { x: 1.55, y: (Math.sqrt(1.5) + Math.sqrt(1.9)) / 2 + 0.15, text: 'ds', tone: 'good', anchor: 'end' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption:
              'Sur un petit intervalle, la courbe se confond avec l\'hypoténuse ds d\'un ' +
              'triangle rectangle de côtés dx et dy',
          },
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — d\'où vient la racine',
          blocks: [
            {
              kind: 'para',
              text:
                'Sur un petit intervalle dx, la courbe est presque un segment. Ce segment relie (x;f(x)) à (x+dx;f(x)+dy) — vu de très près.',
            },
            { kind: 'para', text: '$ds = \\sqrt{dx^2+dy^2}$ — théorème de Pythagore' },
            {
              kind: 'para',
              text: '$= \\sqrt{1+(dy/dx)^2} \\, dx = \\sqrt{1+[f\'(x)]^2} \\, dx$ — mise en évidence de dx',
            },
            { kind: 'para', text: 'Additionne (intègre) ces longueurs ds, infiniment petites, sur [a;b] : tu obtiens la formule de L.' },
          ],
        },
        {
          kind: 'atelier',
          tag: 'longueur-polygonale-widget',
          label: 'Manipule toi-même — mesurer une courbe avec des segments',
          caption:
            'Remplace l\'arc par n segments : chacun mesure √(dx² + dy²), par Pythagore. Une corde (le segment entre deux points de la courbe) est toujours plus courte que l\'arc. La somme reste donc sous L, et s\'en rapproche quand n grandit. C\'est l\'idée de la formule L = ∫√(1 + f′²) dx. Pour y = x², aucune primitive du programme ne donne L : on l\'approche par un calcul numérique.',
        },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — expression affine sous la racine',
          blocks: [
            {
              kind: 'para',
              text:
                '$f(x) = \\dfrac{2}{3}x^{3/2}$ sur [0;3] : $f\'(x) = \\sqrt{x}$, donc ' +
                '$1+[f\'(x)]^2 = 1+x$. Par substitution u=1+x (u : 1 → 4) :',
            },
            {
              kind: 'para',
              text: '$L = \\int_0^3 \\sqrt{1+x} \\, dx = [\\dfrac{2}{3}(1+x)^{3/2}]_0^3 = \\dfrac{2}{3}(8-1) = \\dfrac{14}{3}$',
            },
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'curvePlot',
            curves: [
              { fn: (x) => (Math.exp(x) + Math.exp(-x)) / 2, tone: 'faint' },
              { fn: (x) => (Math.exp(x) + Math.exp(-x)) / 2, tone: 'accent', xMin: 0, xMax: 1.5 },
            ],
            xMin: -2.5,
            xMax: 2.5,
            xTicks: [],
            fixedYRange: { min: -0.5, max: 4 },
            points: [
              { x: 0, y: 1, label: '(0;1)', tone: 'accent' },
              { x: 1.5, y: (Math.exp(1.5) + Math.exp(-1.5)) / 2, label: '(1,5;2,35)', tone: 'bad' },
            ],
            textLabels: [
              { x: 2.4, y: 3.7, text: 'y=ch(x)', tone: 'accent', anchor: 'end' },
              { x: 0.3, y: 1.9, text: 'L=sh(1,5)≈2,13', tone: 'faint', anchor: 'end' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption: 'Arc de y=ch(x) entre x=0 et x=1,5, de longueur sh(1,5)≈2,13',
          },
        },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — un carré parfait sous la racine',
          blocks: [
            {
              kind: 'para',
              text:
                'f(x) = ch(x) sur [0;a] : f\'(x) = sh(x). L\'identité $\\text{ch}^2-\\text{sh}^2=1$ ([[6e-6h/fonctions-logarithmes#hyperboliques]]) donne $1+\\text{sh}^2(x) = \\text{ch}^2(x)$. C\'est un carré parfait : le carré d\'une expression. Comme ch(x) > 0 toujours, la racine carrée se simplifie directement :',
            },
            { kind: 'para', text: '$L = \\int_0^a \\text{ch}(x) dx = [\\text{sh}(x)]_0^a = \\text{sh}(a)$' },
            {
              kind: 'para',
              text:
                'C\'est la longueur d\'une chaîne suspendue : la courbe de ch est une chaînette ' +
                '([[6e-6h/fonctions-logarithmes#hyperboliques]]).',
            },
          ],
        },
        {
          kind: 'piege',
          text:
            'N\'oublie ni le « 1+ » ni la racine carrée elle-même sous l\'intégrale. Les deux sont **toujours** là, quelle que soit la fonction f ! Le signe de f\'(x), lui, ne change rien : il est élevé au carré.',
        },
        {
          kind: 'exemple',
          badge: 'quand aucune primitive n\'est connue : y = x²',
          formula: 'Approche la longueur de l\'arc de $y = x^2$ sur $[0;1]$.',
          steps: [
            { tag: 'formule', text: '$L = \\int_0^1 \\sqrt{1 + 4x^2}\\,dx$. Aucune primitive de cette racine carrée n\'est au programme.' },
            { tag: 'trapèzes, 4 sous-intervalles (point [[#approximation-numerique]])', text: '$L \\approx \\dfrac{0{,}25}{2}\\left[1 + \\sqrt{5} + 2\\left(\\sqrt{1{,}25} + \\sqrt{2} + \\sqrt{3{,}25}\\right)\\right] \\approx 1{,}488$' },
          ],
          result: { tag: 'résultat', text: '$L \\approx 1{,}49$ (valeur précise : 1,4789…). La plupart des longueurs d\'arc se calculent ainsi.' },
        },
        {
          kind: 'historique',
          titre: 'Mesurer une courbe : « impossible », disait Descartes',
          text:
            'Dans sa Géométrie (1637), **René Descartes** parle du rapport entre une ligne courbe et une droite. Selon lui, ce rapport n\'est pas connu, « et même ne le peut être par les hommes ». Vingt ans plus tard, l\'Anglais William Neil (1657) puis le Néerlandais Hendrik van Heuraet (1659) lui donnent tort. Ils calculent exactement la longueur d\'un arc de la parabole semi-cubique. C\'est la courbe $y = \\dfrac{2}{3}x^{3/2}$ de l\'exemple résolu ci-dessus, à un facteur près.',
        },
        {
          kind: 'astuce',
          label: 'Repérer un carré parfait avant d\'intégrer',
          text:
            'Certaines fonctions sont choisies pour que $1+[f\'(x)]^2$ soit un carré parfait. D\'autres le donnent naturellement, comme ch. Repère-le **avant** d\'intégrer. Ça t\'évite une intégrale bien plus compliquée, sous une racine carrée qui ne se simplifie pas.',
        },
        { kind: 'subheading', text: 'Pour aller plus loin — vérifier la formule sur un cas connu' },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — la circonférence d\'un cercle de rayon r vaut 2πr',
          blocks: [
            {
              kind: 'para',
              text:
                'Demi-cercle du haut : $f(x)=\\sqrt{r^2-x^2}$, $f\'(x)=\\dfrac{-x}{\\sqrt{r^2-x^2}}$ — dérivée de la racine carrée.',
            },
            {
              kind: 'para',
              text: '$1+[f\'(x)]^2 = 1+\\dfrac{x^2}{r^2-x^2} = \\dfrac{r^2}{r^2-x^2}$ — mise au même dénominateur',
            },
            {
              kind: 'para',
              text: '$L = \\int_{-r}^{r} \\dfrac{r}{\\sqrt{r^2-x^2}} dx = r \\cdot [\\arcsin(x/r)]_{-r}^{r}$ — primitive usuelle (point [[#primitives-usuelles]])',
            },
            {
              kind: 'para',
              text:
                '$L = r \\cdot (\\pi/2-(-\\pi/2)) = \\pi r$ pour le demi-cercle. La circonférence complète vaut donc $2 \\cdot \\pi r = 2\\pi r$. C\'est exactement la formule connue en géométrie plane, retrouvée ici par le calcul intégral.',
            },
          ],
        },
        {
          kind: 'entrainement',
          title: 'Longueur d\'un arc de courbe',
          generatorId: '6gen28',
          description: [
            'Calcule la longueur d\'un arc de courbe par la formule ∫√(1+[f\'(x)]²)dx. Repère si besoin un carré parfait sous la racine carrée.',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 28. Longueur d\'un arc de courbe »',
        },
        {
          kind: 'historique',
          titre: R`Pascal, Leibniz et le « triangle caractéristique »`,
          text: R`En 1659, **Blaise Pascal** (1623–1662) étudie le quart de cercle avec un tout petit triangle rectangle, collé à la courbe. En 1673, à Paris, Leibniz lit ce texte. Il comprend que ce petit triangle marche pour **toutes** les courbes. Il l'appelle le triangle caractéristique : ses côtés sont $dx$, $dy$ et $ds$, comme dans la démonstration de ce point.`,
        },
      ],
    },
    {
      id: 'problemes',
      number: 17,
      title: 'Intégrales et primitives : problèmes',
      kicker: 'cinématique (a→v→x), économie, trapèzes, volumes par soustraction',
      titreCourt: 'Problèmes en contexte',
      partie: 'Applications : aires, volumes, longueurs',
      essentiel: [
        'Cinématique : v est une primitive de a, et x une primitive de v. Chaque intégration a sa **propre** constante, fixée par sa propre condition initiale.',
        'Déplacement : $\\int_a^b v(t)dt$ ; distance parcourue : $\\int_a^b |v(t)|dt$, en découpant là où v s\'annule.',
        'Accumuler : $Q(T) = Q(0) + \\int_0^T r(t)\\,dt$, avec le taux net (entrée moins sortie). Coefficient de Gini : $G = 2\\int_0^1 (x - L(x))\\,dx$.',
      ],
      enTroisPhrases: [
        'Les intégrales servent pour la vitesse, la distance et les quantités qui s\'accumulent.',
        'La vitesse est une primitive de l\'accélération, la position une primitive de la vitesse.',
        'Pour la distance parcourue, intègre $|v(t)|$, en découpant là où $v$ s\'annule.',
      ],
      cartes: [
        { question: '$a(t) = 2$, $v(0) = 3$ et $x(0) = 0$ : que vaut x(t) ?', reponse: '$v(t) = 2t + 3$, puis $x(t) = t^2 + 3t$.' },
        { question: '$v(t) = (t-1)(t-3)$ sur [0;3] : déplacement et distance ?', reponse: 'Déplacement 0 ; distance $\\dfrac{4}{3} + \\dfrac{4}{3} = \\dfrac{8}{3}$ m.' },
        { question: 'Débit $d(t) = 12 - 0{,}1t$ en m³/h : quel volume en 10 h ?', reponse: '$\\left[12t - 0{,}05t^2\\right]_0^{10} = 115$ m³.' },
        { question: 'Courbe de Lorenz $L(x) = x^2$ : coefficient de Gini ?', reponse: '$G = 2\\int_0^1 (x - x^2)\\,dx = \\dfrac{1}{3}$.' },
      ],
      blocks: [
        { kind: 'video', title: 'Intégrales et problèmes', youtubeId: 'kdXw_dPi-CA' },
        {
          kind: 'para',
          text:
            'Un problème en contexte (cinématique, économie, géométrie...) utilise **exactement** les mêmes techniques de calcul de primitives que les exercices « abstraits ». La cinématique est l\'étude des mouvements. Seule l\'interprétation du résultat change !',
        },
        {
          kind: 'intuition',
          label: 'Le pont avec les dérivées',
          text:
            'Avec les dérivées, en 5e, tu as vu que dériver une position donne une vitesse à chaque instant. Dériver « défait » un mouvement pour n\'en garder que le rythme. **Intégrer fait exactement le chemin inverse.** À partir de la vitesse, tu « refais » le trajet complet : la position, instant après instant.',
        },
        {
          kind: 'definition',
          label: 'Cinématique — accélération, vitesse, position',
          items: [
            'Prends a(t), l\'accélération d\'un mobile : de combien sa vitesse change à chaque instant. Sa vitesse v(t) est une primitive de a, fixée par une condition v(t₀). De même, sa position x(t) est une primitive de v, fixée par une condition x(t₀). Cette condition est **indépendante** de la précédente.',
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'curvePlot',
            curves: [{ fn: (t) => 2 * t + 3, tone: 'accent', xMin: -0.3, xMax: 3.2 }],
            xMin: -0.3,
            xMax: 3.3,
            xTicks: [],
            fixedYRange: { min: -0.5, max: 10 },
            shadedRegions: [{ from: 0, to: 2, upper: (t) => 2 * t + 3, tone: 'accent' }],
            points: [
              { x: 0, y: 3, label: '(0;3)', tone: 'accent' },
              { x: 2, y: 7, label: '(2;7)', tone: 'accent' },
            ],
            textLabels: [
              { x: 1, y: 2.5, text: 'Δx=10', tone: 'faint', anchor: 'middle' },
              { x: 3.2, y: 9.5, text: 'v(t)=2t+3', tone: 'accent', anchor: 'end' },
            ],
            xAxisLabel: 't',
            yAxisLabel: 'v(t)',
            caption: 'L\'aire sous v(t), entre deux instants, donne directement la distance parcourue : ∫v(t)dt = Δx = 10',
          },
        },
        {
          kind: 'exempleLibre',
          blocks: [
            {
              kind: 'para',
              text: 'a(t) = 2 (constante), v(0) = 3. Primitive générale : v(t) = 2t+C, donc v(0) = C = 3 :',
            },
            { kind: 'para', text: 'v(t) = 2t + 3' },
            {
              kind: 'para',
              text: 'Avec x(0) = 0 : primitive générale x(t) = t²+3t+C\', donc x(0) = C\' = 0 :',
            },
            { kind: 'para', text: 'x(t) = t² + 3t' },
          ],
        },
        {
          kind: 'piege',
          text:
            'Ne réutilise pas la **même** constante pour v(t) et x(t) ! Chaque intégration amène sa **propre** constante, fixée par **sa propre** condition initiale. Elle n\'est jamais partagée entre les deux étapes.',
        },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — déplacement ou distance parcourue ?',
          blocks: [
            {
              kind: 'para',
              text:
                'Un mobile se déplace sur une droite avec la vitesse $v(t) = t^2 - 4t + 3 = (t-1)(t-3)$ (en m/s), pour t entre 0 et 3 s. Calcule son déplacement (de combien il a bougé entre le départ et l\'arrivée) et la distance parcourue (le chemin total).',
            },
            {
              kind: 'para',
              text:
                '**Déplacement** : $\\int_0^3 v(t)dt = \\left[\\dfrac{t^3}{3} - 2t^2 + 3t\\right]_0^3 = 9 - 18 + 9 = 0$. Le mobile revient à son point de départ.',
            },
            {
              kind: 'para',
              text:
                '**Distance** : v est positive sur $[0;1[$ (il avance) et négative sur $]1;3[$ (il recule). ' +
                '$\\int_0^1 v(t)dt = \\dfrac{4}{3}$ et $\\int_1^3 v(t)dt = -\\dfrac{4}{3}$, donc la distance vaut ' +
                '$\\dfrac{4}{3} + \\dfrac{4}{3} = \\dfrac{8}{3} \\approx 2{,}67$ m.',
            },
          ],
        },
        {
          kind: 'piege',
          label: 'Déplacement ≠ distance',
          text:
            'Le **déplacement** vaut $\\int_a^b v(t)dt$ ; la **distance parcourue** vaut $\\int_a^b |v(t)|dt$. Dès que v change de signe, découpe aux instants où elle s\'annule. C\'est exactement comme pour une aire (point [[#aires]]).',
        },
        {
          kind: 'atelier',
          tag: 'distance-deplacement-widget',
          label: 'Manipule toi-même — déplacement ou distance ?',
          caption:
            'Fais avancer le temps. Quand v(t) est positive, la voiture avance ; quand elle est négative, elle recule. Le déplacement ∫v peut diminuer, et même revenir à 0. Mais la distance parcourue ∫|v| ne fait qu\'augmenter. Les deux compteurs se séparent dès que v change de signe. Le premier réglage tout prêt est l\'exemple ci-dessus.',
        },
        {
          kind: 'exemple',
          badge: 'trapèzes sur des relevés',
          formula:
            'La vitesse d\'une voiture est relevée toutes les 10 s : 0 ; 8 ; 13 ; 15 ; 16 m/s (de t = 0 à ' +
            't = 40 s). Estime la distance parcourue.',
          steps: [
            { tag: 'aucune formule de v : méthode des trapèzes, Δt = 10', text: '$d \\approx \\dfrac{10}{2}\\left[0 + 16 + 2(8 + 13 + 15)\\right] = 5\\times 88$' },
          ],
          result: { tag: 'résultat', text: '$d \\approx 440$ m' },
        },
        {
          kind: 'exemple',
          badge: 'débit et volume',
          formula:
            'Une piscine se remplit avec un débit $d(t) = 12 - 0{,}1t$ (en m³/h, t en heures). Quel volume ' +
            'd\'eau entre en 10 heures ?',
          steps: [
            { tag: 'le volume accumule le débit', text: '$V = \\int_0^{10}(12 - 0{,}1t)dt = \\left[12t - 0{,}05t^2\\right]_0^{10} = 120 - 5$' },
          ],
          result: { tag: 'résultat', text: '$V = 115$ m³' },
        },
        {
          kind: 'exemple',
          badge: 'volume par soustraction : un bol',
          formula:
            'Un bol a la forme d\'une demi-boule de rayon extérieur 5 cm, creusée d\'une demi-boule de ' +
            'rayon 4 cm. Quel volume de matière contient-il ?',
          steps: [
            { tag: 'volume d\'une demi-boule (point [[#volumes]])', text: '$\\dfrac{1}{2}\\cdot\\dfrac{4}{3}\\pi r^3 = \\dfrac{2}{3}\\pi r^3$' },
            { tag: 'volume total moins cavité', text: '$V = \\dfrac{2}{3}\\pi\\left(5^3 - 4^3\\right) = \\dfrac{2}{3}\\pi\\times 61$' },
          ],
          result: { tag: 'résultat', text: '$V = \\dfrac{122\\pi}{3} \\approx 127{,}8$ cm³' },
        },
        {
          kind: 'methode',
          label: 'Autres contextes classiques',
          items: [
            '**Économie** : à partir d\'un coût marginal f(q), la hausse du coût total entre q₁ et q₂ vaut $C(q_2)-C(q_1) = \\int_{q_1}^{q_2} f(q)dq$ (théorème fondamental, point [[#theoreme-fondamental]]).',
            '**Méthode des trapèzes** : pour estimer une intégrale à partir de quelques mesures, quand on n\'a aucune formule pour f(x).',
            '**Volume « par soustraction »** : volume total moins volume du creux retiré, jamais l\'inverse.',
          ],
        },
        {
          kind: 'astuce',
          label: 'Même boîte à outils, contextes différents',
          text:
            'Face à un problème en contexte, repère d\'abord **quelle** technique du chapitre s\'applique. Primitive et condition initiale, aire, volume, valeur moyenne... ? Le contexte ne change jamais la technique, seulement le sens du résultat final.',
        },
        {
          kind: 'methode',
          label: 'Accumuler une grandeur à partir de son taux',
          items: [
            'La quantité à l\'instant T vaut la quantité de départ plus ce qui s\'est accumulé : $Q(T) = Q(0) + \\int_0^T r(t)\\,dt$. Ici, r est le taux : la vitesse à laquelle la quantité arrive (débit, puissance, intensité de pluie, rythme...).',
            'Quand une grandeur entre **et** sort, on intègre le taux **net** : $r(t) = e(t) - s(t)$ (entrée moins sortie).',
            'La quantité est maximale (ou minimale) quand le taux net s\'annule en changeant de signe. Elle augmente tant que $r(t) > 0$, et diminue ensuite.',
            'Unités : unité du taux × unité du temps. Par exemple, L/min × min = L ; W × h = W·h ; mm/h × h = mm. Les bornes s\'expriment dans l\'unité de temps du taux.',
            'Conversions utiles : $1\\ \\text{m}^3 = 1000\\ \\text{L}$ ; $1\\ \\text{kW}\\cdot\\text{h} = 1000\\ \\text{W}\\cdot\\text{h}$ ; ' +
              '1 mm de pluie sur 1 m² donne 1 L d\'eau.',
          ],
        },
        {
          kind: 'entrainement',
          title: 'Intégrales et primitives : problèmes',
          generatorId: '6gen29',
          description: [
            'Résous un problème en contexte (cinématique, économie, volume par soustraction). Repère d\'abord la technique du chapitre qui s\'applique.',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 29. Intégrales et primitives : problèmes »',
        },
        {
          kind: 'entrainement',
          title: 'Le détective d\'erreurs : intégrales et primitives',
          generatorId: '6gen84',
          description: [
            'Une résolution écrite par un élève contient une ligne fausse. Exemples d\'erreurs : primitive de f(ax + b), ln|x|, signe de la primitive de sin ou cos, aire sans découpe. Ou encore : volume sans π ou sans carré, bornes inversées, constante C. Trouve la ligne, nomme l\'erreur et corrige la résolution.',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 84. Le détective d\'erreurs : intégrales et primitives »',
        },
        { kind: 'subheading', text: 'Pour aller plus loin — inégalités de revenus : courbe de Lorenz et coefficient de Gini' },
        {
          kind: 'para',
          text:
            'Range les ménages (les foyers) d\'un pays, du plus pauvre au plus riche. Prends la part $x$ des ménages les plus pauvres ($0 \\le x \\le 1$). La courbe de Lorenz lui associe la part $L(x)$ du revenu total que ces ménages se partagent. Par exemple, $L(0{,}5) = 0{,}2$ signifie que **les 50 % les plus pauvres se partagent 20 % du revenu total**. Et non l\'inverse.',
        },
        {
          kind: 'definition',
          label: 'Courbe de Lorenz et coefficient de Gini',
          items: [
            'Une courbe de Lorenz vérifie $L(0) = 0$ et $L(1) = 1$. Elle est croissante, convexe (tournée vers le haut) et reste sous la **diagonale** $y = x$. Cette diagonale représente l\'**égalité parfaite** : chaque part de la population a la même part des revenus.',
            'Le coefficient de Gini mesure l\'écart à l\'égalité : $G = 2\\int_0^1 (x - L(x))\\,dx$. C\'est l\'aire entre la diagonale et la courbe, divisée par l\'aire $\\dfrac{1}{2}$ du triangle sous la diagonale. On a toujours $0 \\le G \\le 1$. On trouve $G = 0$ pour l\'égalité parfaite. $G$ est proche de 1 quand presque tout le revenu est entre quelques mains.',
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'curvePlot',
            curves: [
              { fn: (x) => x, tone: 'faint', xMin: 0, xMax: 1 },
              { fn: (x) => x * x, tone: 'accent', xMin: 0, xMax: 1 },
            ],
            xMin: -0.08,
            xMax: 1.12,
            xTicks: [0.5, 1],
            xTickLabels: { 0.5: '0,5', 1: '1' },
            yTicks: [0.5, 1],
            yTickLabels: { 0.5: '0,5', 1: '1' },
            fixedYRange: { min: -0.08, max: 1.12 },
            shadedRegions: [{ from: 0, to: 1, upper: (x) => x, lower: (x) => x * x, tone: 'accent' }],
            textLabels: [
              { x: 0.62, y: 0.8, text: 'y = x', tone: 'faint', anchor: 'end' },
              { x: 0.86, y: 0.5, text: 'L(x) = x²', tone: 'accent', anchor: 'start' },
              { x: 0.52, y: 0.4, text: 'aire 1⁄6', tone: 'ink', anchor: 'middle' },
            ],
            xAxisLabel: 'part de la population',
            yAxisLabel: 'part des revenus',
            caption:
              'Pour $L(x) = x^2$ : l\'aire entre la diagonale et la courbe vaut $\\int_0^1 (x - x^2)\\,dx = \\dfrac{1}{6}$, ' +
              'donc $G = 2 \\cdot \\dfrac{1}{6} = \\dfrac{1}{3}$.',
          },
        },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — coefficient de Gini d\'un pays fictif',
          blocks: [
            {
              kind: 'para',
              text:
                'En Valdorie, la courbe de Lorenz des revenus est modélisée par $L(x) = 0{,}6x^2 + 0{,}4x$. ' +
                'Interprète $L(0{,}5)$, puis calcule le coefficient de Gini.',
            },
            {
              kind: 'para',
              text:
                '**Lecture** : $L(0{,}5) = 0{,}6 \\cdot 0{,}25 + 0{,}4 \\cdot 0{,}5 = 0{,}35$. Les 50 % des ménages les plus pauvres se partagent 35 % du revenu total.',
            },
            {
              kind: 'para',
              text:
                '**Aire** : $x - L(x) = 0{,}6\\left(x - x^2\\right)$, donc $\\int_0^1 (x - L(x))\\,dx = ' +
                '0{,}6\\left[\\dfrac{x^2}{2} - \\dfrac{x^3}{3}\\right]_0^1 = 0{,}6 \\cdot \\dfrac{1}{6} = 0{,}1$',
            },
            { kind: 'para', text: '**Gini** : $G = 2 \\cdot 0{,}1 = 0{,}2$. Les revenus sont donc partagés de façon assez peu inégale.' },
          ],
        },
        {
          kind: 'piege',
          text:
            'Trois erreurs classiques. D\'abord, intégrer $L$ au lieu de $x - L(x)$ : on obtient l\'aire **sous** la courbe. Ensuite, oublier le facteur 2. Enfin, lire $L(0{,}5)$ à l\'envers : $0{,}5$ est une part de la **population**, $L(0{,}5)$ une part des **revenus**. Un coefficient de Gini négatif ou plus grand que 1 signale toujours une erreur.',
        },
        {
          kind: 'entrainement',
          title: 'Inégalités de revenus : courbe de Lorenz et coefficient de Gini',
          generatorId: '6gen82',
          description: [
            'Lis et interprète une courbe de Lorenz. Calcule l\'aire entre la diagonale et la courbe, puis le coefficient de Gini. Compare deux pays, ou l\'effet d\'une réforme des impôts.',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 82. Inégalités de revenus : courbe de Lorenz et coefficient de Gini »',
        },
        {
          kind: 'entrainement',
          title: 'Accumuler une grandeur : débits, puissances, consommations',
          generatorId: '6gen80',
          description: [
            'Cuve qui se remplit et se vide, panneaux solaires, pluie sur un toit, salle qui se remplit, émissions de CO₂. Choisis ce qu\'il faut intégrer et calcule la quantité accumulée. Réponds à une question qui va plus loin (instant, comparaison). Donne le résultat dans l\'unité demandée.',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 80. Accumuler une grandeur : débits, puissances, consommations »',
        },
        {
          kind: 'historique',
          titre: R`Galilée : la distance est une aire`,
          text: R`**Galilée** (1564–1642) étudie la chute des corps. Dans un livre publié en 1638, il dessine la vitesse d'un objet qui accélère régulièrement. Il montre que la distance parcourue correspond à l'aire sous ce graphique : l'aire d'un triangle. C'est exactement l'idée de ce point : intégrer la vitesse donne la distance. Au 14e siècle, Nicole Oresme avait déjà tracé un dessin de ce genre.`,
        },
      ],
    },
  ],

  formulaire: {
    groups: [
      {
        title: 'Primitives usuelles',
        formulas: [
          { text: '$\\int x^n dx = \\dfrac{x^{n+1}}{n+1} + C$', condition: '$n \\neq -1$' },
          { text: '$\\int \\dfrac{1}{x} dx = \\ln|x| + C$', condition: 'constante propre à chaque intervalle de ℝ₀' },
          { text: '$\\int \\ln(x) dx = x\\ln(x) - x + C \\qquad \\int \\dfrac{1}{\\cos^2(x)} dx = \\tan(x) + C$' },
          {
            text: '$\\int e^x dx = e^x + C \\qquad \\int e^{kx} dx = \\dfrac{1}{k}e^{kx} + C$',
            condition: '$k \\neq 0$ pour la seconde',
          },
          { text: '$\\int \\cos(x) dx = \\sin(x) + C \\qquad \\int \\sin(x) dx = -\\cos(x) + C$' },
          {
            text:
              '$\\int \\dfrac{1}{1+x^2} dx = \\arctan(x) + C \\qquad ' +
              '\\int \\dfrac{1}{\\sqrt{1-x^2}} dx = \\arcsin(x) + C$',
          },
        ],
      },
      {
        title: 'Techniques de primitivation',
        formulas: [
          {
            text:
              '$u\'e^u \\to e^u + C \\qquad \\dfrac{u\'}{u} \\to \\ln|u| + C \\qquad ' +
              'u\'u^n \\to \\dfrac{u^{n+1}}{n+1} + C$',
            condition: 'reconnaître la forme u\'·f(u)',
          },
          { text: '$\\int f(x) \\cdot g\'(x) dx = f(x) \\cdot g(x) - \\int f\'(x) \\cdot g(x) dx$', condition: 'intégration par parties' },
          { text: '$\\int \\big(k f(x) + g(x)\\big)dx = k\\int f(x)dx + \\int g(x)dx$', condition: 'linéarité' },
          { text: '$\\int f(ax+b)dx = \\dfrac{1}{a}F(ax+b) + C$', condition: '$a \\neq 0$, F primitive de f' },
          { text: R`$\int f\big(g(x)\big) \cdot g'(x)\,dx = \int f(t)\,dt$`, condition: R`substitution : $t = g(x)$, $dt = g'(x)\,dx$` },
          { text: R`$x = a\sin(\alpha)$ pour $\sqrt{a^2-x^2}$ $\qquad x = a\tan(\alpha)$ pour $\sqrt{a^2+x^2}$`, condition: 'changement de variable' },
          { text: R`$\cos^2(x) = \dfrac{1+\cos(2x)}{2} \qquad \sin^2(x) = \dfrac{1-\cos(2x)}{2}$`, condition: 'abaisser le degré' },
          { text: R`$\int \dfrac{1}{(x+p)^2+q^2}\,dx = \dfrac{1}{q}\arctan\left(\dfrac{x+p}{q}\right) + C$`, condition: R`$q \neq 0$ : forme canonique` },
        ],
      },
      {
        title: 'Primitive particulière',
        formulas: [
          { text: 'primitive générale : $F(x) + C$', condition: 'C ∈ ℝ — une infinité de primitives' },
          { text: 'condition initiale : résoudre $F(x_0) + C = y_0$ en $C$' },
        ],
      },
      {
        title: 'Intégrale définie',
        formulas: [
          { text: '$\\int_a^b f(x) dx = F(b) - F(a)$', condition: 'théorème fondamental — F primitive quelconque de f' },
          { text: R`$\int_a^b f\big(g(x)\big)g'(x)\,dx = \int_{g(a)}^{g(b)} f(t)\,dt$`, condition: 'substitution : changer aussi les bornes' },
          { text: '$\\int_a^a f(x) dx = 0 \\qquad \\int_a^b f(x) dx = -\\int_b^a f(x) dx$' },
          { text: '$\\int_a^b f(x) dx = \\int_a^c f(x) dx + \\int_c^b f(x) dx$', condition: 'additivité' },
          { text: '$A(x) = \\int_a^x f(t)dt \\implies A\'(x) = f(x)$', condition: 'fonction aire — f continue' },
          { text: '$\\int_{-a}^{a} f = 0$ si f impaire $\\qquad \\int_{-a}^{a} f = 2\\int_0^a f$ si f paire' },
          {
            text:
              '$\\int_a^b f(x) dx \\approx \\dfrac{\\Delta x}{2}[f(x_0)+f(x_n)+2(f(x_1)+\\ldots+f(x_{n-1}))]$',
            condition: 'méthode des trapèzes',
          },
          { text: R`$\int_a^b f(x) dx \approx \Delta x\,[f(a_1)+\ldots+f(a_n)]$`, condition: R`méthode du point milieu, $a_i$ milieu de $[x_{i-1};x_i]$` },
          { text: 'valeur moyenne $= \\dfrac{1}{b-a}\\int_a^b f(x) dx$' },
        ],
      },
      {
        title: 'Calcul d\'aires',
        formulas: [
          { text: 'aire $= \\int_a^b f(x) dx$', condition: 'si $f \\ge 0$ sur $[a;b]$' },
          { text: 'aire $= -\\int_a^b f(x) dx$', condition: 'si $f \\le 0$ — sinon, découper aux racines' },
          { text: 'aire entre deux courbes $= \\int_a^b (f(x)-g(x)) dx$', condition: '$f(x) \\ge g(x)$ sur $[a;b]$' },
        ],
      },
      {
        title: 'Volumes et longueur d\'arc',
        formulas: [
          { text: '$V = \\pi \\int_a^b [f(x)]^2 dx$', condition: 'méthode des disques' },
          { text: '$V = \\pi \\int_a^b ([f(x)]^2 - [g(x)]^2) dx$', condition: 'méthode des rondelles — $f \\ge g \\ge 0$' },
          { text: '$V_{\\text{boule}} = \\dfrac{4}{3}\\pi r^3 \\qquad V_{\\text{cône}} = \\dfrac{\\pi r^2 h}{3}$', condition: 'retrouvés par la méthode des disques' },
          { text: '$L = \\int_a^b \\sqrt{1+[f\'(x)]^2} dx$' },
        ],
      },
    ],
  },

  recap: {
    table: {
      headers: ['Notion', 'Formule / méthode'],
      rows: [
        ['Intégrale définie', R`limite commune de $\Delta x\sum m_i$ et $\Delta x\sum M_i$ ; $\int_b^a f(x)\,dx = -\int_a^b f(x)\,dx$`],
        ['Point milieu, trapèzes', R`$\Delta x\,\big[f(a_1)+\ldots+f(a_n)\big]$ ; $\dfrac{\Delta x}{2}\big[f(x_0)+f(x_n)+2\big(f(x_1)+\ldots+f(x_{n-1})\big)\big]$`],
        ['Propriétés', R`linéarité, additivité $\int_a^b f = \int_a^c f + \int_c^b f$, positivité, ordre`],
        ['Primitive générale', '$F(x) + C$, $C \\in \\mathbb{R}$'],
        ['Théorème fondamental', '$\\int_a^b f(x)\\,dx = F(b)-F(a)$'],
        ['Valeur moyenne', '$\\dfrac{1}{b-a}\\int_a^b f(x)\\,dx$'],
        ['Condition initiale', 'résoudre $F(x_0) + C = y_0$ en $C$'],
        ['Substitution', R`$t = g(x)$, $dt = g'(x)\,dx$ : $\int f\big(g(x)\big)g'(x)\,dx = F\big(g(x)\big) + C$`],
        ['Changement de variable', R`$x = a\sin(\alpha)$ pour $\sqrt{a^2-x^2}$ ; $x = a\tan(\alpha)$ pour $\sqrt{a^2+x^2}$`],
        ['Par parties', R`$\int f\,g'\,dx = f\,g - \int f'\,g\,dx$`],
        ['Trigonométrie', R`$\cos^2(x) = \dfrac{1+\cos(2x)}{2}$ ; puissance impaire : isoler un facteur`],
        ['Fractions rationnelles', R`division euclidienne, fractions simples, forme canonique et $\arctan$`],
        ['Aire (une courbe)', 'découper aux racines, sommer les valeurs absolues'],
        ['Aire (deux courbes)', '$\\int_a^b \\big(f(x)-g(x)\\big)\\,dx$, $f \\geq g$'],
        ['Volume — disques', '$\\pi\\int_a^b [f(x)]^2\\,dx$'],
        ['Volume — rondelles', '$\\pi\\int_a^b \\big([f(x)]^2-[g(x)]^2\\big)\\,dx$'],
        ['Longueur d\'arc', '$\\int_a^b \\sqrt{1+[f\'(x)]^2}\\,dx$'],
        ['Cinématique', '$a \\to v \\to x$, une constante distincte à chaque étape'],
        ['Déplacement / distance', '$\\int v(t)\\,dt$ / $\\int |v(t)|\\,dt$'],
      ],
    },
    checklist: {
      label: 'Astuce — avant de rendre ta copie',
      items: [
        'Ai-je écrit $+\\,C$ pour une primitive générale, et vérifié ma primitive en la dérivant ?',
        'Pour $f(ax + b)$, ai-je divisé par $a$ ? Pour une substitution dans une intégrale définie, ' +
          'ai-je changé les bornes ?',
        'Pour une aire, ai-je découpé aux racines (ou aux intersections) et sommé des valeurs absolues ?',
        'Pour un volume par rondelles, ai-je soustrait les carrés ($[f]^2 - [g]^2$) et non élevé la ' +
          'différence au carré ?',
        'En cinématique, ai-je distingué déplacement ($\\int v$) et distance parcourue ($\\int |v|$) ?',
      ],
    },
    forward:
      'Un seul théorème porte toutes les applications de ce chapitre : $\\int_a^b f(x)\\,dx = F(b)-F(a)$, démontré grâce à la fonction aire. Il sert pour les aires, les volumes, les longueurs, la valeur moyenne et la cinématique. Tu le retrouveras avec les variables continues ([[6e-6h/variables-aleatoires#variablecontinue]]). Une probabilité y devient une aire sous une courbe de densité.',
    entrainement: {
      kind: 'entrainement',
      title: 'Quiz vrai/faux : réviser tout le chapitre',
      generatorId: '6gen67',
      description: [
        'Choisis un thème et teste-toi sur tout le chapitre. Les affirmations sont déjà écrites. Tu as une seule tentative par question, et la justification est toujours montrée.',
      ],
      chantier: '6e-6h',
      whereLabel: '6e (6h) → « 67. Quiz vrai/faux — Intégrales et primitives »',
    },
  },
  lexique: lexiquePrimitivesIntegrales,
}
