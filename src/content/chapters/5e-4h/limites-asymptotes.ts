import type { ChapterContent } from '../../types'
import { lexiqueLimitesAsymptotes } from '../../lexiques/5e-4h/limites-asymptotes'

const R = String.raw

// Redécoupage du 18/12/2026 (synthèses du manuel, 14 points) : `limites-calcul` est éclaté en neuf points
// (bornes-domaine … expression-conjuguee, principal `operations-limites`) ; `asymptote-oblique` en deux
// (`definir-asymptote`, `calcul-asymptote-oblique` principal). Les anciennes données sont traduites à la lecture
// (`src/lib/correspondancePoints.ts`, `anciensIds`, `origineBlocs`, `origineCartes`).
export const limitesAsymptotes: ChapterContent = {
  level: '5e (4h)',
  levelSlug: '5e-4h',
  chapterNumber: 4,
  title: 'Limites et asymptotes',
  slug: 'limites-asymptotes',
  lede:
    "Une **limite** décrit ce que fait une fonction quand $x$ se rapproche d'une valeur précise. " +
    'Elle dit aussi ce que fait la fonction quand x part très loin, vers $+\\infty$ ou $-\\infty$. ' +
    'Dans ce chapitre, tu vas apprendre à **calculer** une limite, même une forme indéterminée. ' +
    'Tu vas **reconnaître** une asymptote oblique juste en comparant deux degrés. Tu vas **lire** ' +
    'limites et asymptotes directement sur un graphique. Tu vas **traduire** un phénomène concret en ' +
    "limite : une saturation, un seuil. Enfin, tu vas mener l'**étude complète** d'une fonction " +
    'rationnelle : domaine, asymptotes, limites à chaque borne.',

  sections: [
    {
      id: 'bornes-domaine',
      number: 1,
      title: 'Les bornes du domaine',
      kicker: 'où calculer une limite : aux bornes du domaine et en ses points',
      titreCourt: 'Bornes du domaine',
      partie: 'Qu\'est-ce qu\'une limite ?',
      essentiel: [
        R`Les **bornes du domaine** sont les bouts des intervalles où la fonction est définie. On y ajoute $-\infty$ ou $+\infty$ si le domaine part à l'infini.`,
        R`Pour une fonction rationnelle, les bornes sont les valeurs qui annulent le dénominateur. On ne calcule une limite qu'en une borne ou en un point du domaine.`,
      ],
      enTroisPhrases: [
        R`Une limite se calcule là où la fonction est définie tout près.`,
        R`Les bornes du domaine sont les bouts de ses intervalles, et parfois $-\infty$ ou $+\infty$.`,
        R`Pour une fraction, les valeurs qui annulent le dénominateur sont des bornes.`,
      ],
      origineCartes: [null, null],
      origineBlocs: ['limites-calcul:0', 'limites-calcul:5', 'limites-calcul:6', 'limites-calcul:7', null],
      cartes: [
        { question: R`Quelles sont les bornes du domaine de $f(x)=\dfrac{x-1}{x^2-x-6}$ ?`, reponse: R`$-2$, $3$, $-\infty$ et $+\infty$ : le domaine est $\mathbb{R}\setminus\{-2\,;3\}$.` },
        { question: R`$f(x)=\dfrac{\sqrt{x+2}}{x-1}$ : peut-on calculer sa limite en $-5$ ?`, reponse: R`Non : $f$ n'est pas définie près de $-5$, car il faut $x \geq -2$.` },
      ],
      utilise: [
        { cible: '5e-4h/fonctions-composees#domaine', poids: 'indispensable', rappel: 'dom f est l\'ensemble des x pour lesquels f(x) peut être calculé. Un dénominateur doit être $\\ne 0$, le radicande d\'une racine d\'indice pair doit être $\\ge 0$ ; une racine impaire ou une valeur absolue n\'impose aucune condition. On pose une condition par opération à risque, on résout chacune, puis on combine par **intersection**. Une racine au dénominateur impose $\\text{radicande} > 0$, une inégalité stricte.' },
      ],
      blocks: [
        { kind: 'video', title: 'Introduction : que devient f(x) ?', youtubeId: 'Ox4FLOO-Fus' },
        {
          kind: 'intuition',
          label: 'Tu connais déjà ça',
          text:
            "Tu as déjà rencontré le **domaine de définition** dans [[5e-4h/fonctions-composees#domaine]]. " +
            "Le domaine dit quelles valeurs de x une fonction accepte. Une valeur que la fonction refuse " +
            "s'appelle une valeur interdite. Ce chapitre part de là. Que devient f(x) quand x s'approche " +
            "d'une valeur interdite, sans jamais l'atteindre ? Et que devient f(x) quand x part très loin, " +
            "vers $+\\infty$ ou $-\\infty$ ? C'est ce que décrit une **limite**.",
        },
        {
          kind: 'rappel',
          label: 'Rappel — bornes du domaine',
          items: [
            'Les **bornes du domaine** sont les bouts des intervalles où une fonction est définie. ' +
              'Un intervalle est un morceau de la droite des nombres réels, sans trou. Une fonction ' +
              'rationnelle est une fraction de deux polynômes. Un polynôme est une somme de termes en ' +
              'x, x², x³… Le numérateur est le haut de la fraction, le dénominateur est le bas. ' +
              'Pour une fonction rationnelle, les bornes sont les valeurs qui annulent le dénominateur ' +
              "(qui le rendent égal à 0). On y ajoute $-\\infty$ et $+\\infty$ si le domaine part à l'infini. " +
              'Exemple : $f(x) = \\dfrac{x-1}{x^2-x-6}$ a pour domaine $\\mathbb{R} \\setminus ' +
              '\\{-2\\,;3\\}$. Ses bornes sont −2, 3, −∞ et +∞. Pour calculer une limite ' +
              "quelque part, f doit être définie tout près de cet endroit. Autrement dit, " +
              'la cible doit être une borne du domaine, ou en faire partie.',
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'domainLine',
            min: -6,
            max: 7,
            segments: [
              { from: 'min', to: -2 },
              { from: -2, to: 3 },
              { from: 3, to: 'max' },
            ],
            points: [
              { value: -2, closed: false, label: '−2', tone: 'bad' },
              { value: 3, closed: false, label: '3', tone: 'bad' },
            ],
            extraTicks: [{ value: 0, label: '0' }],
            axisLabel: 'dom f',
            caption:
              'domaine de $f(x)=\\dfrac{x-1}{x^2-x-6}$ : la droite réelle, sauf les deux points −2 et 3, ' +
              'qui annulent le dénominateur',
          },
        },
        {
          kind: 'exemple',
          badge: 'bornes du domaine avec une racine carrée',
          formula: R`Prends $f(x)=\dfrac{\sqrt{x+2}}{x-1}$. Trouve son domaine et ses bornes. Où peut-on calculer une limite de $f$ ?`,
          steps: [
            { tag: 'condition de la racine', text: R`Sous la racine, il faut $x+2 \geq 0$, donc $x \geq -2$.` },
            { tag: 'condition du dénominateur', text: R`Il faut aussi $x-1 \neq 0$, donc $x \neq 1$.` },
            { tag: 'domaine — deux intervalles', text: R`Le domaine est $[-2\,;1[\,\cup\,]1\,;+\infty[$.` },
            { tag: 'bornes', text: R`Les bornes sont $-2$, $1$ et $+\infty$. Le domaine ne part pas vers la gauche : $-\infty$ n'est pas une borne.` },
          ],
          result: {
            tag: 'où calculer une limite',
            text: R`En $-2$, en $1$, en $+\infty$, et en tout point du domaine. Pas en $-5$ : $f$ n'est pas définie près de $-5$.`,
          },
          illustration: {
            kind: 'domainLine',
            min: -4,
            max: 5,
            segments: [
              { from: -2, to: 1 },
              { from: 1, to: 'max' },
            ],
            points: [
              { value: -2, closed: true, label: '−2', tone: 'good' },
              { value: 1, closed: false, label: '1', tone: 'bad' },
            ],
            extraTicks: [{ value: 0, label: '0' }],
            axisLabel: 'dom f',
            caption: R`domaine de $f(x)=\dfrac{\sqrt{x+2}}{x-1}$ : à partir de $-2$ (compris), sauf le point $1$, qui annule le dénominateur`,
          },
        },
      ],
    },
    {
      id: 'limite-en-un-reel',
      number: 2,
      title: 'Limite en un réel',
      kicker: 'définition intuitive ; limite finie ou infinie quand x se rapproche d\'un réel a',
      titreCourt: 'Limite en un réel',
      partie: 'Qu\'est-ce qu\'une limite ?',
      essentiel: [
        R`$\lim\limits_{x \to a} f(x) = L$ : plus x se rapproche de a, plus f(x) se rapproche de L.`,
        R`La limite peut aussi être infinie : f(x) devient aussi grand que tu veux ($+\infty$), ou aussi négatif que tu veux ($-\infty$).`,
        R`Pour deviner une limite, calcule f(x) pour des x proches de a : $a-0{,}1$, $a-0{,}01$… puis $a+0{,}1$, $a+0{,}01$…`,
      ],
      enTroisPhrases: [
        R`Une limite dit de quoi $f(x)$ se rapproche quand $x$ se rapproche d'une valeur.`,
        R`Si $f(x)$ se rapproche d'un nombre $L$, la limite est finie et vaut $L$.`,
        R`Si $f(x)$ devient aussi grand que tu veux, la limite vaut $+\infty$.`,
      ],
      origineCartes: [null, null, null],
      origineBlocs: ['limites-calcul:1', 'limites-calcul:8', 'limites-calcul:9', 'limites-calcul:10', 'limites-calcul:11', null, 'limites-calcul:40'],
      cartes: [
        { question: R`Que veut dire $\lim\limits_{x \to 1} f(x) = 3$ ?`, reponse: R`Plus x se rapproche de 1, plus f(x) se rapproche de 3. La valeur f(1), elle, peut ne pas exister.` },
        { question: R`$f(0{,}999)=2{,}999$ et $f(1{,}001)=3{,}001$. Quelle limite en 1 peut-on deviner ?`, reponse: R`3. Le tableau donne une idée ; seul le calcul le prouve.` },
        { question: R`$\lim\limits_{x \to 1} \dfrac{1}{(x-1)^2}$ ?`, reponse: R`$+\infty$ : pour $x = 0{,}99$ ou $x = 1{,}01$, on trouve déjà $10 000$.` },
      ],
      blocks: [
        { kind: 'video', title: 'Notion de limite : bornes du domaine, limite à gauche/à droite, limites de référence', youtubeId: 'GXuoF1-6fLU' },
        {
          kind: 'intuition',
          label: 'Se rapprocher sans jamais toucher',
          text:
            'Imagine une voiture qui roule vers un mur, en freinant de plus en plus fort. Plus ' +
            'elle avance, plus elle se rapproche du mur. Mais elle ne le touche jamais vraiment. ' +
            "Une **limite**, c'est la même idée avec des nombres. Plus x se rapproche d'une cible a, " +
            "plus f(x) se rapproche d'une valeur L. Et f(x) n'atteint pas forcément L.",
        },
        {
          kind: 'rappel',
          label: 'Rappel — définition intuitive d\'une limite',
          items: [
            '$\\displaystyle\\lim_{x \\to a} f(x) = L$ se lit « limite de f(x) quand x tend vers a, ' +
              'égale L ». Tendre vers a veut dire se rapprocher de a, aussi près qu\'on veut. Plus x se ' +
              'rapproche de a, plus f(x) se rapproche de L, sans forcément l\'atteindre. La cible a peut ' +
              'être un nombre réel ou $\\pm\\infty$. La limite L aussi. Une limite finie est un nombre ; ' +
              'une limite infinie est +∞ ou −∞. Il y a donc 4 combinaisons. Limite finie ou infinie, ' +
              'en un point ou à l\'infini : les quatre existent.',
          ],
        },
        {
          kind: 'historique',
          titre: 'Rendre rigoureuse une idée qui semblait couler de source',
          text:
            "La définition que tu viens de lire ressemble à du bon sens. Elle dit : « plus x se rapproche de a, " +
            "plus f(x) se rapproche de L ». Pourtant, elle est restée floue pendant plus d'un siècle. " +
            'Ce siècle a suivi l\'invention du calcul différentiel par Newton et Leibniz. ' +
            'Mathématiciens et physiciens parlaient d\'« infiniment petit » sans jamais le ' +
            "définir précisément. Cela provoquait de vrais désaccords. Le mathématicien " +
            'français **Augustin-Louis Cauchy** publie son Cours d\'Analyse en 1821. Il y pose les ' +
            'premières bases vraiment rigoureuses (précises, sans flou) de la notion de limite. ' +
            'Il insiste pour la première fois sur l\'idée de « se rapprocher d\'aussi près qu\'on veut ». ' +
            "C'est la formulation intuitive que tu utilises aujourd'hui.",
          image: {
            src: '/images/historique/cauchy.jpg',
            alt: 'Portrait d\'Augustin-Louis Cauchy',
            caption: 'Augustin-Louis Cauchy (1789–1857), portrait du 19e siècle.',
          },
        },
        {
          kind: 'atelier',
          tag: 'aussi-pres-que-tu-veux-widget',
          label: 'Manipule toi-même — aussi près que tu veux',
          caption:
            'Choisis une marge autour de L, aussi petite que tu veux : c\'est la bande horizontale, de ' +
            'demi-hauteur ε. Cherche ensuite une bande verticale autour de a, de demi-largeur δ. Pour tous ' +
            'les x de cette bande, sauf x = a lui-même, la courbe doit rester dans la marge. C\'est ce que ' +
            'veut dire « aussi près qu\'on veut ». Essaie ensuite le saut : quand la marge est petite, ' +
            'aucune largeur ne marche.',
        },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — découvrir une limite avec un tableau de valeurs',
          blocks: [
            { kind: 'para', text: R`Prends $f(x)=\dfrac{x^2+x-2}{x-1}$. Elle n'est pas définie en 1. Que devient $f(x)$ quand x se rapproche de 1 ?` },
            { kind: 'para', text: R`**Approcher par la gauche.** Prends $x = 1-0{,}1$, puis $1-0{,}01$, puis $1-0{,}001$ : des nombres plus petits que 1, de plus en plus proches de 1. **Approcher par la droite.** Prends $1+0{,}1$, $1+0{,}01$, $1+0{,}001$.` },
            {
              kind: 'featureTable',
              caption: 'Valeurs de f(x) = (x² + x − 2) ⁄ (x − 1) près de 1',
              headers: ['x (à gauche)', 'f(x)', 'x (à droite)', 'f(x)'],
              rows: [
                ['0,9', '2,9', '1,1', '3,1'],
                ['0,99', '2,99', '1,01', '3,01'],
                ['0,999', '2,999', '1,001', '3,001'],
              ],
            },
            { kind: 'para', text: R`Des deux côtés, $f(x)$ se rapproche de 3. On écrit $\lim\limits_{x \to 1} f(x) = 3$. Le calcul le confirme : $x^2+x-2=(x-1)(x+2)$. Donc $f(x)=x+2$ pour $x \neq 1$, et $1+2=3$.` },
            { kind: 'para', text: R`**Une limite infinie.** Prends maintenant $g(x)=\dfrac{1}{(x-1)^2}$. Les mêmes valeurs de x donnent $g(0{,}9)=100$, $g(0{,}99)=10 000$ et $g(0{,}999)=1 000 000$. À droite de 1, c'est pareil. $g(x)$ devient aussi grand que tu veux : $\lim\limits_{x \to 1} g(x) = +\infty$.` },
            { kind: 'para', text: R`**Attention.** Un tableau de valeurs donne une idée de la limite. Il ne la prouve pas : la preuve vient du calcul, comme ici avec la factorisation.` },
          ],
        },
        {
          kind: 'historique',
          titre: 'Chasser le flou avec des epsilon et des delta',
          text:
            'Même la définition de Cauchy restait un peu floue : que veut vraiment dire ' +
            '« aussi proche qu\'on veut » ? Le mathématicien allemand **Karl ' +
            'Weierstrass** répond dans les années 1850-1860. Il transforme cette idée intuitive en ' +
            'une définition totalement rigoureuse, faite uniquement de nombres. Pour **tout** ' +
            '$\\varepsilon>0$ (une marge d\'erreur aussi petite que tu veux), il existe un ' +
            '$\\delta>0$ tel que $|x-a|<\\delta$ entraîne $|f(x)-L|<\\varepsilon$. Cette ' +
            'définition, dite « epsilon-delta », met fin à deux siècles de débats sur ce ' +
            "qu'est une limite. C'est encore elle qu'on enseigne partout aujourd'hui. Ce chapitre, " +
            'lui, garde exprès la version intuitive que tu viens d\'apprendre.',
          image: {
            src: '/images/historique/weierstrass.jpg',
            alt: 'Portrait de Karl Weierstrass',
            caption: 'Karl Weierstrass (1815–1897), photographie d\'époque.',
          },
        },
      ],
    },
    {
      id: 'gauche-droite',
      number: 3,
      title: 'Limite à gauche, limite à droite',
      kicker: 'x → a⁻ et x → a⁺ ; deux limites différentes : la limite en a n\'existe pas',
      titreCourt: 'Gauche et droite',
      partie: 'Qu\'est-ce qu\'une limite ?',
      essentiel: [
        R`La **limite à gauche** ne regarde que les x plus petits que a ($x \to a^-$). La **limite à droite** ne regarde que les x plus grands que a ($x \to a^+$).`,
        R`Si la limite à gauche et la limite à droite sont différentes, la limite en a n'existe pas. La courbe fait un **saut**.`,
      ],
      enTroisPhrases: [
        R`On peut se rapprocher de a par la gauche ou par la droite.`,
        R`On calcule alors la limite à gauche et la limite à droite séparément.`,
        R`Si elles sont différentes, la limite en a n'existe pas : la courbe fait un saut.`,
      ],
      origineCartes: [null, null, null],
      origineBlocs: ['limites-calcul:12', 'limites-calcul:31', 'limites-calcul:32', null],
      cartes: [
        { question: R`La limite à gauche en 2 vaut 5, la limite à droite vaut $-1$. Que vaut $\lim\limits_{x \to 2} f(x)$ ?`, reponse: R`Elle n'existe pas. Ce n'est pas la moyenne 2 : les deux côtés ne vont pas au même endroit.` },
        { question: R`Un parking coûte 3,50 € jusqu'à 2 h, puis 5 € juste après. La limite du prix en 2 h existe-t-elle ?`, reponse: R`Non : 3,5 à gauche, 5 à droite. Le graphique fait un saut.` },
        { question: R`Une fonction définie en a a-t-elle toujours une limite en a ?`, reponse: R`Non : la limite à gauche et la limite à droite peuvent être différentes.` },
      ],
      blocks: [
        {
          kind: 'rappel',
          label: 'Rappel — limite à gauche, limite à droite',
          items: [
            'La **limite à gauche** de f en a se note $\\displaystyle\\lim_{x \\to a^-} f(x)$. Elle ne ' +
              'regarde que les valeurs de x proches de a et **plus petites** que a (jamais égales). La ' +
              '**limite à droite** ($\\displaystyle\\lim_{x \\to a^+} f(x)$) ne regarde que les ' +
              'valeurs **plus grandes** que a (jamais égales). Si les deux sont différentes, ' +
              '$\\displaystyle\\lim_{x \\to a} f(x)$ n\'existe pas. Tu peux quand même donner la ' +
              'limite à gauche et la limite à droite séparément. Regarde l\'exemple du saut, plus bas, ' +
              'et les deux exemples d\'asymptote verticale du point [[#rationnelle-en-un-reel]].',
          ],
        },
        {
          kind: 'exemple',
          badge: 'quand la limite n\'existe pas — limites différentes à gauche et à droite',
          formula: 'Prends $f(x) = x+3$ si $x \\le 2$, et $f(x) = x-3$ si $x>2$. La limite $\\displaystyle\\lim_{x \\to 2} f(x)$ existe-t-elle ?',
          steps: [
            { tag: 'valeur en x=2 — donnée par la première branche (x≤2)', text: '$f(2) = 2+3 = 5$' },
            { tag: 'limite à gauche — première branche (x<2), quand x→2⁻', text: '$\\displaystyle\\lim_{x \\to 2^-} f(x) = 2+3 = 5$' },
            { tag: 'limite à droite — deuxième branche (x>2), quand x→2⁺', text: '$\\displaystyle\\lim_{x \\to 2^+} f(x) = 2-3 = -1$' },
          ],
          result: {
            tag: 'conclusion — comparer la gauche et la droite',
            text: 'La limite à gauche vaut $5$ et la limite à droite vaut $-1$ : $5 \\neq -1$. Donc $\\displaystyle\\lim_{x \\to 2} f(x)$ n\'existe pas. La courbe fait un **saut** en x=2 : elle se coupe et repart plus bas. C\'est vrai même si $f(2)=5$ existe.',
          },
          illustration: {
            kind: 'curvePlot',
            curves: [
              { fn: (x) => x + 3, tone: 'accent', xMin: -2, xMax: 2 },
              { fn: (x) => x - 3, tone: 'accent', xMin: 2, xMax: 7 },
            ],
            xMin: -2,
            xMax: 7,
            xTicks: [2],
            points: [
              { x: 0.5, y: 3.5, label: '', tone: 'good' },
              { x: 1.2, y: 4.2, label: '', tone: 'good' },
              { x: 1.6, y: 4.6, label: '', tone: 'good' },
              { x: 2, y: 5, label: '(2;5)', tone: 'accent', style: 'filled', labelPos: 'right' },
              { x: 3.5, y: 0.5, label: '', tone: 'bad' },
              { x: 2.8, y: -0.2, label: '', tone: 'bad' },
              { x: 2.4, y: -0.6, label: '', tone: 'bad' },
              { x: 2, y: -1, label: '(2;−1)', tone: 'bad', style: 'open', labelPos: 'below' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: 'f(x)',
            caption:
              '$f(x)=x+3$ si $x\\le 2$, $f(x)=x-3$ si $x>2$. En vert, des points d\'abscisses (x) $0{,}5$ ; $1{,}2$ ; ' +
              '$1{,}6$ s\'approchent de 2 par la gauche. Leurs ordonnées (y) montent vers 5. En rouge, des points ' +
              'd\'abscisses $3{,}5$ ; $2{,}8$ ; $2{,}4$ s\'approchent par la droite. Leurs ordonnées descendent ' +
              'vers $-1$ (point vide). Deux cibles différentes : c\'est un saut',
          },
        },
        {
          kind: 'attention',
          label: 'Une fonction définie en a n\'a pas forcément une limite en a',
          text:
            'Même si f(a) existe, on ne sait rien de $\\displaystyle\\lim_{x \\to a} f(x)$ ! Ce sont ' +
            'deux questions différentes. Une fonction peut être définie partout, sans aucun trou ' +
            'dans son domaine. Elle peut pourtant ne pas avoir de limite en un point précis. Ça arrive ' +
            'dès que la limite à gauche et la limite à droite de ce point sont différentes. C\'est un ' +
            '**saut** dans la courbe.',
        },
        {
          kind: 'exemple',
          badge: 'un tarif de parking en escalier',
          formula: R`Un parking est gratuit pendant la première demi-heure. Ensuite, il coûte 2 € jusqu'à 1 h, 3,50 € jusqu'à 2 h, 5 € jusqu'à 3 h et 6 € jusqu'à 4 h. Le prix $P(t)$, en euros, dépend de la durée $t$, en heures. Que se passe-t-il en $t=2$ ? Et en $t=1{,}5$ ?`,
          steps: [
            { tag: 'limite à gauche de 2', text: R`Pour t un peu plus petit que 2 (par exemple 1 h 50), on paie 3,50 €. Donc $\lim\limits_{t \to 2^-} P(t) = 3{,}5$.` },
            { tag: 'limite à droite de 2', text: R`Pour t un peu plus grand que 2 (par exemple 2 h 10), on paie 5 €. Donc $\lim\limits_{t \to 2^+} P(t) = 5$.` },
            { tag: 'comparer', text: R`$3{,}5 \neq 5$ : la limite de $P$ en 2 n'existe pas. Pourtant, $P(2)=3{,}5$ existe : 2 h tout juste coûtent 3,50 €.` },
            { tag: 'en t = 1,5 — entre deux marches', text: R`Autour de 1 h 30, on paie 3,50 € des deux côtés. Donc $\lim\limits_{t \to 1{,}5} P(t) = 3{,}5$.` },
          ],
          result: {
            tag: 'conclusion',
            text: R`Le graphique est un escalier. À chaque marche ($t = 0{,}5$, $1$, $2$ et $3$), la limite à gauche et la limite à droite sont différentes : la limite n'existe pas. Entre deux marches, elle existe.`,
          },
          illustration: {
            kind: 'curvePlot',
            curves: [
              { fn: () => 0, tone: 'accent', xMin: 0, xMax: 0.5 },
              { fn: () => 2, tone: 'accent', xMin: 0.5, xMax: 1 },
              { fn: () => 3.5, tone: 'accent', xMin: 1, xMax: 2 },
              { fn: () => 5, tone: 'accent', xMin: 2, xMax: 3 },
              { fn: () => 6, tone: 'accent', xMin: 3, xMax: 4 },
            ],
            xMin: 0,
            xMax: 4.4,
            xTicks: [0.5, 1, 2, 3, 4],
            xTickLabels: { 0.5: '0,5' },
            yTicks: [2, 3.5, 5, 6],
            yTickLabels: { 3.5: '3,5' },
            fixedYRange: { min: -0.6, max: 7.2 },
            points: [
              { x: 0.5, y: 0, label: '', tone: 'accent', style: 'filled' },
              { x: 0.5, y: 2, label: '', tone: 'accent', style: 'open' },
              { x: 1, y: 2, label: '', tone: 'accent', style: 'filled' },
              { x: 1, y: 3.5, label: '', tone: 'accent', style: 'open' },
              { x: 2, y: 3.5, label: 'P(2) = 3,5', tone: 'good', style: 'filled', labelPos: 'below' },
              { x: 2, y: 5, label: '', tone: 'bad', style: 'open' },
              { x: 3, y: 5, label: '', tone: 'accent', style: 'filled' },
              { x: 3, y: 6, label: '', tone: 'accent', style: 'open' },
              { x: 4, y: 6, label: '', tone: 'accent', style: 'filled' },
            ],
            xAxisLabel: 't (h)',
            yAxisLabel: 'P(t) (€)',
            caption: R`Le prix du parking : un escalier. En $t=2$, la courbe saute de 3,5 à 5. Le rond plein du bas dit que 2 h tout juste coûtent 3,50 € ; le rond vide du haut n'est pas atteint.`,
          },
        },
      ],
    },
    {
      id: 'limites-en-infini',
      number: 4,
      title: 'Limite en l\'infini',
      kicker: 'x → +∞ ou x → −∞ : f(x) tend vers un nombre b, vers +∞ ou vers −∞',
      titreCourt: 'Limite en l\'infini',
      partie: 'Qu\'est-ce qu\'une limite ?',
      essentiel: [
        R`$\lim\limits_{x \to +\infty} f(x) = b$ : quand x devient très grand, f(x) se rapproche de b. En $-\infty$, on regarde des x très négatifs.`,
        R`La limite en l'infini peut aussi être $+\infty$ ou $-\infty$. Une limite finie b en l'infini donne une asymptote horizontale $y=b$.`,
      ],
      enTroisPhrases: [
        R`On regarde ce que devient f(x) quand x part très loin.`,
        R`Pour le deviner, calcule f(x) pour $x = 10$, $100$, $1 000$… ou $-10$, $-100$…`,
        R`Si f(x) se rapproche de b, la droite $y = b$ est une asymptote horizontale.`,
      ],
      origineCartes: [null, null, null],
      origineBlocs: [null, null, 'limites-calcul:15', null, null, null],
      cartes: [
        { question: R`$f(1 000) \approx 3{,}007$ et $f(10 000) \approx 3{,}0007$. Quelle limite en $+\infty$ peut-on deviner ?`, reponse: R`3. Le calcul le confirme pour $f(x)=\dfrac{3x+1}{x-2}$.` },
        { question: R`$\lim\limits_{x \to +\infty} \dfrac{2x-5}{x+3}$ ?`, reponse: R`2 : la droite $y=2$ est une asymptote horizontale.` },
        { question: R`$\lim\limits_{x \to -\infty} x^3$ ?`, reponse: R`$-\infty$ : $(-10)^3=-1 000$, $(-100)^3=-1 000 000$…` },
      ],
      blocks: [
        {
          kind: 'definition',
          label: 'Limite en l\'infini — les trois cas',
          items: [
            R`$\lim\limits_{x \to +\infty} f(x) = b$ : quand x devient très grand, f(x) se rapproche de b, aussi près que tu veux.`,
            R`$\lim\limits_{x \to +\infty} f(x) = +\infty$ : quand x devient très grand, f(x) dépasse n'importe quel nombre. Avec $-\infty$, f(x) descend sous n'importe quel nombre.`,
            R`En $-\infty$, c'est la même idée, pour des x très négatifs : $-10$, $-100$, $-1 000$…`,
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — découvrir une limite en l\'infini avec des puissances de 10',
          blocks: [
            { kind: 'para', text: R`Prends $f(x)=\dfrac{3x+1}{x-2}$. Que devient $f(x)$ quand x part vers $+\infty$ ? Et vers $-\infty$ ?` },
            {
              kind: 'featureTable',
              caption: 'Valeurs de f(x) = (3x + 1) ⁄ (x − 2) pour des x très grands ou très négatifs',
              headers: ['x', 'f(x)', 'x', 'f(x)'],
              rows: [
                ['10', '3,875', '−10', '≈ 2,4167'],
                ['100', '≈ 3,0714', '−100', '≈ 2,9314'],
                ['1 000', '≈ 3,0070', '−1 000', '≈ 2,9930'],
                ['10 000', '≈ 3,0007', '−10 000', '≈ 2,9993'],
              ],
            },
            { kind: 'para', text: R`À droite, $f(x)$ descend vers 3. À gauche, il monte vers 3. Donc $\lim\limits_{x \to +\infty} f(x) = \lim\limits_{x \to -\infty} f(x) = 3$.` },
            {
              kind: 'illustration',
              illustration: {
                kind: 'curvePlot',
                curves: [
                  { fn: (x) => (3 * x + 1) / (x - 2), tone: 'accent', xMin: -20, xMax: 1.2 },
                  { fn: (x) => (3 * x + 1) / (x - 2), tone: 'accent', xMin: 2.8, xMax: 30 },
                ],
                xMin: -20,
                xMax: 30,
                xTicks: [-10, 10, 20],
                fixedYRange: { min: -6, max: 12 },
                verticalAsymptotes: [{ x: 2 }],
                horizontalAsymptotes: [{ y: 3, label: 'y=3' }],
                points: [{ x: 10, y: 3.875, label: 'f(10)=3,875', tone: 'accent', labelPos: 'above' }],
                xAxisLabel: 'x',
                yAxisLabel: 'f(x)',
                caption: R`$f(x)=\dfrac{3x+1}{x-2}$ : aux deux bouts du graphique, la courbe se rapproche de la droite $y=3$`,
              },
            },
            { kind: 'para', text: R`La droite $y=3$ est une **asymptote horizontale** : la courbe s'en rapproche sans fin (point [[#definir-asymptote]]).` },
            { kind: 'para', text: R`**Une limite infinie.** Pour $x^3$ : $(-10)^3=-1 000$, $(-100)^3=-1 000 000$… Le résultat descend sous n'importe quel nombre : $\lim\limits_{x \to -\infty} x^3 = -\infty$.` },
          ],
        },
        {
          kind: 'application',
          titre: 'Pourquoi un parachutiste cesse d\'accélérer',
          illustrations: [
            {
              kind: 'curvePlot',
              curves: [{ fn: (t) => 200 * (1 - Math.exp(-0.2 * t)), tone: 'accent' }],
              xMin: 0,
              xMax: 30,
              xTicks: [10, 20, 30],
              yTicks: [100, 200],
              horizontalAsymptotes: [{ y: 200, label: 'v_{max} = 200 km/h' }],
              xAxisLabel: 'temps de chute (s)',
              yAxisLabel: 'vitesse (km/h)',
              caption:
                'La vitesse grimpe vite dans les premières secondes. Puis elle se rapproche de plus ' +
                'en plus lentement de 200 km/h, sans jamais vraiment l\'atteindre. C\'est une asymptote ' +
                'horizontale, comme les courbes de ce point.',
            },
          ],
          text:
            "Quand un parachutiste saute, la gravité l'accélère… mais pas sans fin. " +
            "L'air le freine, et ce freinage augmente avec la vitesse. Sa vitesse $v(t)$ suit " +
            'une courbe qui ressemble à celles que tu étudies ici. Elle grimpe vite au début. ' +
            'Puis elle se rapproche de plus en plus lentement d\'une valeur limite, sans ' +
            'jamais vraiment l\'atteindre : $\\displaystyle\\lim_{t \\to +\\infty} v(t) = ' +
            'v_{max}$. C\'est la **vitesse terminale** (environ 200 km/h en chute libre). La droite ' +
            'horizontale que la courbe approche sans fin s\'appelle une asymptote horizontale. Ce ' +
            'n\'est pas qu\'une curiosité mathématique : c\'est elle qui ' +
            "garantit qu'un parachutiste n'accélère pas sans fin jusqu'au sol.",
          domaines: ['Physique', 'Aérodynamique'],
          image: {
            src: '/images/application/parachutiste.jpg',
            alt: 'Parachutiste en chute libre',
            caption: 'Un parachutiste en chute libre, proche de sa vitesse terminale. Photo : Rstpch, CC BY-SA 4.0, via Wikimedia Commons.',
          },
        },
        {
          kind: 'intuition',
          label: 'L\'infini sur un dessin',
          text: R`Regarde des rails de chemin de fer, bien droits. Tout près de toi, ils sont écartés. Au loin, ils semblent se rapprocher. Sur un dessin, ils filent vers un seul point de l'horizon, le **point de fuite**. Les rails ne l'atteignent jamais : il est « à l'infini ». C'est l'idée d'une limite : se rapprocher sans fin d'un endroit qu'on n'atteint pas.`,
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'vectorPlane',
            xMin: -8,
            xMax: 8,
            yMin: -0.6,
            yMax: 9.4,
            showAxes: false,
            vectors: [
              { from: { x: -8, y: 8 }, to: { x: 8, y: 8 }, tone: 'faint', dashed: true, arrow: false },
              { from: { x: -6, y: 0 }, to: { x: -0.45, y: 7.4 }, tone: 'ink', arrow: false },
              { from: { x: 6, y: 0 }, to: { x: 0.45, y: 7.4 }, tone: 'ink', arrow: false },
              { from: { x: -6.6, y: 0.6 }, to: { x: 6.6, y: 0.6 }, tone: 'accent', arrow: false },
              { from: { x: -4.95, y: 2.4 }, to: { x: 4.95, y: 2.4 }, tone: 'accent', arrow: false },
              { from: { x: -3.63, y: 3.6 }, to: { x: 3.63, y: 3.6 }, tone: 'accent', arrow: false },
              { from: { x: -2.64, y: 4.8 }, to: { x: 2.64, y: 4.8 }, tone: 'accent', arrow: false },
              { from: { x: -1.82, y: 5.8 }, to: { x: 1.82, y: 5.8 }, tone: 'accent', arrow: false },
              { from: { x: -1.24, y: 6.5 }, to: { x: 1.24, y: 6.5 }, tone: 'accent', arrow: false },
              { from: { x: -0.83, y: 7 }, to: { x: 0.83, y: 7 }, tone: 'accent', arrow: false },
            ],
            points: [
              { x: 0, y: 8, label: 'point de fuite', tone: 'bad', labelPos: 'above' },
              { x: -6.4, y: 8, label: 'horizon', tone: 'ink', labelPos: 'above', node: false },
            ],
            caption: R`Deux rails parallèles, dessinés comme l'œil les voit : ils semblent se rejoindre au point de fuite, sur l'horizon, sans jamais l'atteindre.`,
          },
        },
        {
          kind: 'historique',
          titre: 'Le symbole ∞ a plus de 350 ans',
          text: R`Le symbole $\infty$ apparaît en 1655, dans un livre du mathématicien anglais **John Wallis** sur les courbes. Il ressemble à une boucle qu'on peut parcourir sans fin. On ne sait pas bien d'où vient sa forme. Une idée : ce serait une variante d'une ancienne écriture romaine de 1 000, un nombre « très grand » à l'époque. Attention : $+\infty$ n'est pas un nombre. On ne calcule pas avec lui comme avec 5 ou 12.`,
        },
      ],
    },
    {
      id: 'operations-limites',
      number: 5,
      title: 'Opérations sur les limites et formes indéterminées',
      kicker: 'somme, produit, quotient de limites ; ∞ − ∞, 0 × ∞, 0⁄0 et ∞⁄∞ ; trois techniques pour les lever',
      titreCourt: 'Formes indéterminées',
      partie: 'Calculer une limite',
      // Redécoupage du 18/12/2026 : héritier principal de l'ancien point « Limites, reconnaissance et calcul ».
      anciensIds: ['limites-calcul'],
      essentiel: [
        R`Les tableaux donnent la limite d'une somme, d'un produit ou d'un quotient, à partir des limites de chaque morceau. Les cas en rouge sont des **formes indéterminées**.`,
        R`Les formes indéterminées sont $\infty-\infty$, $0 \times \infty$, $\dfrac{0}{0}$ et $\dfrac{\infty}{\infty}$. Devant elles, on transforme l'expression avant de conclure.`,
        R`Devant $\dfrac{0}{0}$, on factorise et on simplifie. Devant $\dfrac{\infty}{\infty}$, on met en évidence le terme de plus haut degré.`,
      ],
      enTroisPhrases: [
        R`La limite d'une somme, d'un produit ou d'un quotient se lit dans des tableaux.`,
        R`Quatre cas n'ont pas de réponse d'avance : ce sont les formes indéterminées.`,
        R`$\infty-\infty$ ne vaut pas 0 et $\dfrac{0}{0}$ ne vaut pas 1 : il faut transformer l'expression.`,
      ],
      origineCartes: [null, null, null, null],
      origineBlocs: ['limites-calcul:2', 'limites-calcul:16', 'limites-calcul:17', 'limites-calcul:18', 'limites-calcul:19', 'limites-calcul:20', 'limites-calcul:21', 'limites-calcul:22', null, 'limites-calcul:39', null],
      cartes: [
        { question: R`$\lim f = +\infty$ et $\lim g = -\infty$ : que vaut $\lim (f+g)$ ?`, reponse: R`On ne le sait pas d'avance : $\infty-\infty$ est une forme indéterminée.` },
        { question: R`$\lim f = 3$ et $\lim g = +\infty$ : que vaut $\lim \dfrac{f}{g}$ ?`, reponse: R`0 : un nombre divisé par un infini tend vers 0.` },
        { question: R`Une forme $\dfrac{0}{0}$ vaut-elle 0 ou 1 ?`, reponse: R`Ni l'un ni l'autre d'avance. En 2, $\dfrac{x^2-4}{x-2}$ tend vers 4, et $\dfrac{(x-2)^2}{x-2}$ tend vers 0.` },
        { question: R`Quelles sont les quatre formes indéterminées ?`, reponse: R`$\infty-\infty$, $0 \times \infty$, $\dfrac{0}{0}$ et $\dfrac{\infty}{\infty}$.` },
      ],
      blocks: [
        { kind: 'video', title: 'Formes indéterminées et opérations sur les limites : 0⁄0, ∞⁄∞, ∞ − ∞', youtubeId: 'BdqbQlLk19I' },
        {
          kind: 'intuition',
          label: 'Pourquoi ne peut-on pas juste calculer ?',
          text:
            'Face à $\\infty - \\infty$, tu pourrais croire que ça vaut toujours 0 : « l\'infini ' +
            'moins l\'infini, ça s\'annule ». Faux ! Tout dépend de la **vitesse** à laquelle chaque ' +
            'terme grandit. Selon les fonctions, la différence peut tendre vers un nombre (parfois ' +
            '0), vers $+\\infty$ ou vers $-\\infty$. Elle peut aussi n\'avoir aucune limite. On parle ' +
            'de forme indéterminée : on ne peut pas connaître le résultat d\'avance. C\'est pour ça ' +
            'qu\'une forme indéterminée oblige à un vrai calcul : rien n\'est automatique.',
        },
        {
          kind: 'atelier',
          tag: 'infini-moins-infini-widget',
          label: 'Manipule toi-même — ∞ − ∞ ne vaut rien d\'avance',
          caption:
            'Choisis un couple de fonctions qui partent toutes les deux vers +∞, puis fais grandir x. ' +
            'Selon le couple, leur différence part vers +∞, se rapproche de 3, de 0, ou part vers −∞. ' +
            'Le tableau donne aussi les valeurs pour x = 100, 1 000 et 1 000 000.',
        },
        {
          kind: 'methode',
          label: 'Méthode — 3 formes indéterminées, 3 techniques',
          items: [
            '$\\boldsymbol{\\dfrac{0}{0}}$ — factorise le numérateur et le dénominateur : écris-les comme des produits. Puis simplifie par leur facteur commun.',
            '$\\boldsymbol{\\dfrac{\\infty}{\\infty}}$ — mets en évidence le terme de plus haut degré, au numérateur **et** au dénominateur. Mettre en évidence, c\'est sortir ce terme en facteur, devant une parenthèse.',
            '**∞−∞** — avec des polynômes, mets en évidence le terme dominant. S\'il y a des racines ' +
              'carrées, multiplie par l\'expression conjuguée : pour √A − B, c\'est √A + B.',
          ],
        },
        {
          kind: 'para',
          text:
            'Prends deux fonctions f et g, avec la même cible. Si $\\lim f(x)$ et $\\lim g(x)$ existent, ' +
            'les tableaux ci-dessous donnent la limite de leur somme, de leur produit ou de leur quotient. ' +
            '**Sauf** les cas en rouge : ils sont indéterminés. Ils demandent une des 3 techniques ci-dessus.',
        },
        {
          kind: 'featureTable',
          caption: 'Somme f+g',
          headers: ['lim f', 'lim g', 'lim(f+g)'],
          rows: [
            ['m', 'p', { text: 'm+p', tone: 'good' }],
            ['m', '±∞', { text: '±∞ (même signe)', tone: 'good' }],
            ['+∞', '+∞', { text: '+∞', tone: 'good' }],
            ['−∞', '−∞', { text: '−∞', tone: 'good' }],
            ['+∞', '−∞', { text: 'indét. (∞−∞)', tone: 'bad' }],
          ],
        },
        {
          kind: 'featureTable',
          caption: 'Produit f×g',
          headers: ['lim f', 'lim g', 'lim(f×g)'],
          rows: [
            ['m≠0', '±∞', { text: '±∞ (règle des signes)', tone: 'good' }],
            ['+∞', '+∞', { text: '+∞', tone: 'good' }],
            ['+∞', '−∞', { text: '−∞', tone: 'good' }],
            ['−∞', '−∞', { text: '+∞', tone: 'good' }],
            ['0', '±∞', { text: 'indét. (0×∞)', tone: 'bad' }],
          ],
        },
        {
          kind: 'featureTable',
          caption: 'Quotient f ÷ g',
          headers: ['lim f', 'lim g', 'lim (f⁄g)'],
          rows: [
            ['m', 'p≠0', { text: '$\\dfrac{m}{p}$', tone: 'good' }],
            ['m', '±∞', { text: '0', tone: 'good' }],
            ['m≠0', '0', { text: '±∞ (signe à étudier)', tone: 'good' }],
            ['±∞', 'p≠0', { text: '±∞', tone: 'good' }],
            ['0', '0', { text: 'indét. ($\\frac{0}{0}$)', tone: 'bad' }],
            ['±∞', '±∞', { text: 'indét. ($\\frac{\\infty}{\\infty}$)', tone: 'bad' }],
          ],
        },
        {
          kind: 'attention',
          label: 'Une quatrième forme indéterminée : 0 × ∞',
          text: R`Le tableau du produit a un cas rouge : $0 \times \infty$. Ici aussi, tout dépend des fonctions. En $+\infty$, $x \cdot \dfrac{3}{x} = 3$. Mais $x^2 \cdot \dfrac{1}{x} = x$ tend vers $+\infty$, et $x \cdot \dfrac{1}{x^2} = \dfrac{1}{x}$ tend vers 0. Chaque fois, un facteur tend vers $+\infty$ et l'autre vers 0. Pour lever cette forme, écris le produit comme une seule fraction, puis simplifie.`,
        },
        {
          kind: 'astuce',
          label: 'Repérer la forme avant de se lancer dans le calcul',
          text:
            'Remplace d\'abord x par la valeur cible. Si la cible est ±∞, observe plutôt la tendance. ' +
            'Tu sais tout de suite si la forme est **déterminée** ou **indéterminée**. Déterminée : le ' +
            'calcul direct est possible. Indéterminée ($\\dfrac{0}{0}$, $\\dfrac{\\infty}{\\infty}$, $\\infty-\\infty$) : ' +
            'il faut d\'abord transformer l\'expression. ' +
            'Sauter ce diagnostic fait perdre du temps sur des formes qui n\'en avaient pas besoin.',
        },
        {
          kind: 'piege',
          label: '0⁄0 ne vaut pas 1, ∞ − ∞ ne vaut pas 0',
          text: R`Une forme indéterminée n'a pas de valeur d'avance. En 2, $\dfrac{x^2-4}{x-2}$ et $\dfrac{(x-2)^2}{x-2}$ ont toutes les deux la forme $\dfrac{0}{0}$. Pourtant, la première tend vers 4 et la seconde vers 0. De même, $\dfrac{3x^2+1}{x^2}$ a la forme $\dfrac{\infty}{\infty}$ en $+\infty$. Elle tend vers 3, pas vers 1. Seul le calcul décide.`,
        },
      ],
    },
    {
      id: 'limites-polynome',
      number: 6,
      title: 'Limites d\'un polynôme',
      kicker: 'en un réel : remplacer x ; en +∞ ou en −∞ : le terme de plus haut degré décide',
      titreCourt: 'Limites d\'un polynôme',
      partie: 'Calculer une limite',
      essentiel: [
        R`En un réel a, la limite d'un polynôme est sa valeur en a : on remplace x par a.`,
        R`En $+\infty$ ou en $-\infty$, un polynôme a la même limite que son **terme dominant**, le terme de plus haut degré.`,
        R`$x^n$ tend vers $+\infty$ en $+\infty$. En $-\infty$, il tend vers $+\infty$ si n est pair, vers $-\infty$ si n est impair.`,
      ],
      enTroisPhrases: [
        R`Un polynôme est une somme de termes en x, x², x³…`,
        R`En un réel, sa limite se trouve en remplaçant x par ce nombre.`,
        R`En $+\infty$ ou en $-\infty$, seul son terme de plus haut degré compte.`,
      ],
      origineCartes: [null, null, null],
      origineBlocs: ['limites-calcul:13', 'limites-calcul:14', null, null],
      cartes: [
        { question: R`$\lim\limits_{x \to -\infty} (-2x^3+5x^2-1)$ ?`, reponse: R`$+\infty$ : même limite que $-2x^3$, et $x^3$ tend vers $-\infty$.` },
        { question: R`$\lim\limits_{x \to 2} (-2x^3+5x^2-1)$ ?`, reponse: R`3 : on remplace x par 2, et $-16+20-1=3$.` },
        { question: R`$\lim\limits_{x \to -\infty} x^4$ ?`, reponse: R`$+\infty$ : l'exposant 4 est pair.` },
      ],
      blocks: [
        {
          kind: 'intuition',
          label: 'Pourquoi seul le terme dominant compte',
          text:
            'Prends $3x^2-5x+1$ et compare la taille de ses trois termes. Un terme est un des morceaux ' +
            'qu\'on additionne. Pour $x=10$ : $3x^2=300$, ' +
            '$5x=50$ et $1$. Le terme $3x^2$ pèse déjà 85,5 % du total ($300$ sur $351$). Pour ' +
            '$x=1\\,000$ : $3\\,000\\,000$ contre $5\\,000$ et $1$, soit 99,83 %. Pour $x=10^6$ : ' +
            '99,9998 %. Plus x grandit, plus les autres termes deviennent des **miettes** à côté de ' +
            '$3x^2$. C\'est ce que fait la mise en évidence : ' +
            '$3x^2-5x+1 = 3x^2\\left(1-\\frac{5}{3x}+\\frac{1}{3x^2}\\right)$, et la parenthèse tend ' +
            'vers $1$. À l\'infini, un polynôme se comporte comme son terme dominant. C\'est le terme de ' +
            'plus haut degré : celui où x a le plus grand exposant. Et un quotient se comporte comme ' +
            'le quotient des deux termes dominants.',
        },
        {
          kind: 'rappel',
          label: 'Rappel — limites de référence à connaître',
          items: [
            '$\\displaystyle\\lim_{x \\to +\\infty} x^n = +\\infty$ (n≥1) ; en −∞, +∞ si n est pair, −∞ si n est impair.',
            '$\\displaystyle\\lim_{x \\to \\pm\\infty} 1/x = 0$ ; $\\displaystyle\\lim_{x \\to 0^+} 1/x = +\\infty$ ; $\\displaystyle\\lim_{x \\to 0^-} 1/x = -\\infty$.',
            '$\\displaystyle\\lim_{x \\to +\\infty} \\sqrt{x} = +\\infty$.',
            'La limite d\'un **polynôme** en ±∞, c\'est la limite de son terme de plus haut ' +
              'degré. Tous les autres termes deviennent tout petits à côté de lui.',
            'La limite d\'une **fonction rationnelle** $\\dfrac{N(x)}{D(x)}$ en ±∞ se lit en comparant les ' +
              'degrés. $\\deg N<\\deg D \\Rightarrow 0$. $\\deg N=\\deg D \\Rightarrow$ rapport des coefficients dominants. ' +
              '$\\deg N>\\deg D \\Rightarrow$ limite infinie. Le coefficient dominant est le nombre placé ' +
              'devant le terme dominant.',
          ],
        },
        {
          kind: 'methode',
          label: 'Méthode — limite d\'un polynôme',
          items: [
            R`**En un réel a** : remplace x par a. La limite est la valeur du polynôme en a.`,
            R`En $+\infty$ ou en $-\infty$ : garde seulement le terme de plus haut degré $ax^n$. Les autres termes deviennent tout petits à côté de lui.`,
            R`Lis le signe sur $ax^n$ : le signe de a, puis celui de $x^n$. En $-\infty$, $x^n$ est positif si n est pair, négatif si n est impair.`,
            R`Pour le justifier, mets $ax^n$ en évidence. Les termes en $\dfrac{1}{x}$, $\dfrac{1}{x^2}$… de la parenthèse tendent vers 0.`,
          ],
        },
        {
          kind: 'exemple',
          badge: 'limites d\'un polynôme — en un réel et à l\'infini',
          formula: R`Prends $P(x)=-2x^3+5x^2-1$. Calcule sa limite en 2, en $+\infty$ et en $-\infty$.`,
          steps: [
            { tag: 'en 2 — remplacer x', text: R`$P(2)=-2\cdot 8+5\cdot 4-1=-16+20-1=3$, donc $\lim\limits_{x \to 2} P(x)=3$.` },
            { tag: 'mettre −2x³ en évidence', text: R`$P(x)=-2x^3\left(1-\dfrac{5}{2x}+\dfrac{1}{2x^3}\right)$. La parenthèse tend vers 1 en $+\infty$ et en $-\infty$.` },
            { tag: 'en +∞', text: R`$x^3$ tend vers $+\infty$, donc $-2x^3$ tend vers $-\infty$ : $\lim\limits_{x \to +\infty} P(x)=-\infty$.` },
            { tag: 'en −∞ — exposant impair', text: R`$x^3$ tend vers $-\infty$, donc $-2x^3$ tend vers $+\infty$ : $\lim\limits_{x \to -\infty} P(x)=+\infty$.` },
          ],
          result: {
            tag: 'conclusion',
            text: R`À l'infini, le terme $-2x^3$ décide de tout. Les termes $5x^2$ et $-1$ ne changent rien à la limite.`,
          },
        },
      ],
    },
    {
      id: 'rationnelle-en-un-reel',
      number: 7,
      title: 'Fonction rationnelle en un réel',
      kicker: 'k⁄0 : une limite infinie, signe de chaque côté ; 0⁄0 : factoriser, simplifier, recommencer ; point vide',
      titreCourt: 'Rationnelle en un réel',
      partie: 'Calculer une limite',
      essentiel: [
        R`Pour la limite d'une fonction rationnelle en a, remplace d'abord x par a. Si le dénominateur ne s'annule pas, la limite est la valeur de la fraction en a.`,
        R`Devant la forme $\dfrac{k}{0}$ avec $k \neq 0$, la limite est infinie. Son signe se lit à gauche et à droite.`,
        R`Devant $\dfrac{0}{0}$, factorise, simplifie, puis recommence avec la fraction simplifiée. Limite finie : un point vide. Limite infinie : une asymptote verticale.`,
      ],
      enTroisPhrases: [
        R`On remplace x par a et on regarde la fraction obtenue.`,
        R`Devant $\dfrac{k}{0}$ avec $k \neq 0$, la limite est infinie : lis son signe de chaque côté.`,
        R`Devant $\dfrac{0}{0}$, on factorise, on simplifie, puis on recommence.`,
      ],
      origineCartes: ['limites-calcul:0', 'limites-calcul:2', null, null],
      origineBlocs: ['limites-calcul:4', null, null, null, 'limites-calcul:23', 'limites-calcul:33', 'limites-calcul:34', 'limites-calcul:35', 'limites-calcul:36', 'limites-calcul:37', 'limites-calcul:38', null, null],
      cartes: [
        { question: '$\\lim\\limits_{x \\to 2} \\dfrac{x^2-5x+6}{x-2}$ ?', reponse: 'Forme $\\dfrac{0}{0}$ : $\\dfrac{(x-2)(x-3)}{x-2} = x-3$, donc la limite vaut $-1$.' },
        { question: '$\\lim\\limits_{x \\to -3^-} \\dfrac{2x-5}{x+3}$ ?', reponse: '$\\dfrac{-11}{0^-} = +\\infty$ : ce n\'est pas une forme indéterminée.' },
        { question: R`$\dfrac{x^2-4}{(x-2)^2}$ : point vide ou asymptote verticale en 2 ?`, reponse: R`Asymptote verticale : après la simplification, $\dfrac{x+2}{x-2}$ donne $\dfrac{4}{0}$.` },
        { question: R`$\lim\limits_{x \to 0^-} \dfrac{1}{x^3}$ ?`, reponse: R`$-\infty$ : l'exposant 3 est impair, et x est négatif.` },
      ],
      blocks: [
        { kind: 'video', title: 'Point vide ou asymptote verticale ? Tester le numérateur avant de conclure', youtubeId: 'h6Ft2QTFVk4' },
        {
          kind: 'methode',
          label: 'Méthode — limite d\'une fonction rationnelle en un réel a',
          items: [
            R`Remplace x par a dans le numérateur et dans le dénominateur.`,
            R`Si le dénominateur ne s'annule pas, la limite est la valeur de la fraction en a.`,
            R`Forme $\dfrac{k}{0}$ avec $k \neq 0$ : la limite est infinie. Étudie le signe du dénominateur près de a, avec un tableau de signes. Donne la limite à gauche, puis la limite à droite.`,
            R`Forme $\dfrac{0}{0}$ : factorise le numérateur et le dénominateur par $x-a$. Simplifie, puis recommence avec la nouvelle fraction.`,
          ],
        },
        {
          kind: 'para',
          text: R`Près de 0 ou de a, tout se joue sur le signe de $x^n$ ou de $(x-a)^n$. Une puissance paire est toujours positive. Une puissance impaire a le même signe que x (ou que $x-a$).`,
        },
        {
          kind: 'featureTable',
          caption: 'Limites de 1 ⁄ xⁿ et de 1 ⁄ (x − a)ⁿ, pour n naturel non nul',
          headers: ['fonction et cible', 'n pair', 'n impair'],
          rows: [
            [R`$\dfrac{1}{x^n}$ quand $x \to 0^-$`, R`$+\infty$`, R`$-\infty$`],
            [R`$\dfrac{1}{x^n}$ quand $x \to 0^+$`, R`$+\infty$`, R`$+\infty$`],
            [R`$\dfrac{1}{(x-a)^n}$ quand $x \to a^-$`, R`$+\infty$`, R`$-\infty$`],
            [R`$\dfrac{1}{(x-a)^n}$ quand $x \to a^+$`, R`$+\infty$`, R`$+\infty$`],
          ],
        },
        {
          kind: 'exemple',
          badge: 'forme 0⁄0 — factorisation',
          formula: '$\\displaystyle\\lim_{x \\to 2} \\dfrac{x^2-5x+6}{x-2}$',
          steps: [
            { tag: 'vérifier la forme', text: 'En $x=2$ : numérateur $2^2-5\\cdot 2+6=0$ et dénominateur $2-2=0$ → forme $\\dfrac{0}{0}$, il faut factoriser' },
            { tag: 'factoriser le numérateur — trouver une racine commune avec le dénominateur', text: '$x^2-5x+6 = (x-2)(x-3)$' },
            { tag: 'simplifier, valable pour x≠2', text: '$\\dfrac{(x-2)(x-3)}{x-2} = x-3$' },
          ],
          result: { tag: 'conclusion — limite', text: '$\\displaystyle\\lim_{x \\to 2} \\dfrac{x^2-5x+6}{x-2} = 2-3 = -1$' },
          illustration: {
            kind: 'curvePlot',
            curves: [{ fn: (x) => x - 3, tone: 'accent' }],
            xMin: -2,
            xMax: 6,
            xTicks: [2],
            fixedYRange: { min: -6, max: 3 },
            points: [{ x: 2, y: -1, label: '(2;−1)', tone: 'good', style: 'open', labelPos: 'right' }],
            xAxisLabel: 'x',
            yAxisLabel: 'f(x)',
            caption:
              '$f(x)=\\dfrac{x^2-5x+6}{x-2}$ : une droite $y=x-3$, avec un point vide en $(2\\,;-1)$. C\'est ' +
              'le même mécanisme que le point vide, vu plus loin',
          },
        },
        {
          kind: 'intuition',
          label: 'Pour ne plus confondre les deux',
          text:
            'Deux situations se ressemblent, mais ne sont pas pareilles. Un **point vide** : le ' +
            'numérateur **et** le dénominateur s\'annulent au même endroit. Tu simplifies, et la limite devient finie : il ne ' +
            'reste qu\'un petit trou invisible dans la courbe, comme un nid-de-poule rebouché. ' +
            'Une **vraie asymptote verticale** : une fois la fraction simplifiée, seul le dénominateur s\'annule. La courbe longe alors ' +
            'une droite verticale et s\'envole vers $+\\infty$ ou $-\\infty$. C\'est comme un gouffre, ' +
            'impossible à combler. Le réflexe à avoir : teste toujours le numérateur **avant** de conclure. ' +
            'S\'il s\'annule aussi, simplifie, puis calcule la limite.',
        },
        {
          kind: 'exemple',
          badge: 'vraie asymptote verticale — le numérateur ne s\'annule PAS',
          formula: '$\\displaystyle\\lim_{x \\to -3} \\dfrac{2x-5}{x+3}$, à gauche puis à droite de −3.',
          steps: [
            {
              tag: 'vérifier la forme — dénominateur nul, numérateur non nul',
              text:
                'En $x=-3$ : numérateur $2(-3)-5=-11\\neq 0$ et dénominateur $-3+3=0$ → forme $\\dfrac{-11}{0}$. Ce ' +
                'n\'est **pas** une forme indéterminée. La limite est infinie : il reste à trouver son signe.',
            },
            {
              tag: 'signe du dénominateur de chaque côté de −3',
              text:
                '$x \\to -3^-$ (par exemple $x=-3{,}1$) : $x+3=-0{,}1$, négatif. $x \\to -3^+$ (par exemple $x=-2{,}9$) : $x+3=0{,}1$, positif.',
            },
          ],
          result: {
            tag: 'conclusion — limites à gauche et à droite, de signes opposés',
            text:
              '$\\displaystyle\\lim_{x \\to -3^-} \\dfrac{2x-5}{x+3} = \\dfrac{-11}{0^-} = +\\infty$ ; ' +
              '$\\displaystyle\\lim_{x \\to -3^+} \\dfrac{2x-5}{x+3} = \\dfrac{-11}{0^+} = -\\infty$. ' +
              'Ici, 0⁻ veut dire « vers 0 par les négatifs », et 0⁺ « vers 0 par les positifs ». ' +
              'La droite x=−3 est bien une **asymptote verticale**.',
          },
          illustration: {
            kind: 'curvePlot',
            curves: [
              { fn: (x) => (2 * x - 5) / (x + 3), tone: 'accent', xMin: -13, xMax: -3.2 },
              { fn: (x) => (2 * x - 5) / (x + 3), tone: 'accent', xMin: -2.8, xMax: 20 },
            ],
            xMin: -13,
            xMax: 20,
            xTicks: [-8, 7],
            fixedYRange: { min: -12, max: 14 },
            verticalAsymptotes: [{ x: -3 }],
            horizontalAsymptotes: [{ y: 2 }],
            textLabels: [
              { x: -12.5, y: 0.6, text: 'y=2', tone: 'faint', anchor: 'start' },
              { x: -3.4, y: -10.8, text: 'x=−3', tone: 'faint', anchor: 'end' },
            ],
            points: [
              { x: -8, y: (2 * -8 - 5) / (-8 + 3), label: 'f(−8)=4,2', tone: 'accent', labelPos: 'below' },
              { x: 7, y: (2 * 7 - 5) / (7 + 3), label: 'f(7)=0,9', tone: 'accent', labelPos: 'above' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: 'f(x)',
            caption:
              '$f(x)=\\dfrac{2x-5}{x+3}$ : asymptote verticale $x=-3$ ($+\\infty$ à gauche, $-\\infty$ à droite) et ' +
              'asymptote horizontale y=2, car deg(N)=deg(D)',
          },
        },
        {
          kind: 'exemple',
          badge: 'racine double au dénominateur — même signe des deux côtés',
          formula: '$\\displaystyle\\lim_{x \\to 1} \\dfrac{x+2}{(x-1)^2}$, à gauche puis à droite de 1.',
          steps: [
            {
              tag: 'vérifier la forme — dénominateur nul, numérateur non nul',
              text: 'En $x=1$ : numérateur $1+2=3\\neq 0$ et dénominateur $(1-1)^2=0$ → forme $\\dfrac{3}{0}$, la limite est infinie. Il reste à trouver son signe.',
            },
            {
              tag: 'signe du dénominateur — un carré',
              text: 'Pour tout $x\\neq 1$, $(x-1)^2>0$ : le dénominateur tend vers $0^+$ à gauche **et** à droite de 1. Un carré ne change jamais de signe. Le nombre 1 est une racine double du dénominateur : il l\'annule, et le facteur x − 1 y est au carré.',
            },
          ],
          result: {
            tag: 'conclusion — le même infini des deux côtés',
            text:
              '$\\displaystyle\\lim_{x \\to 1^-} \\dfrac{x+2}{(x-1)^2} = \\dfrac{3}{0^+} = +\\infty$ et ' +
              '$\\displaystyle\\lim_{x \\to 1^+} \\dfrac{x+2}{(x-1)^2} = \\dfrac{3}{0^+} = +\\infty$, donc ' +
              '$\\displaystyle\\lim_{x \\to 1} \\dfrac{x+2}{(x-1)^2} = +\\infty$ : asymptote verticale $x=1$, ' +
              'la courbe monte des deux côtés. Avec $\\dfrac{x+2}{x-1}$ (racine simple), le dénominateur change ' +
              'de signe en 1 : $-\\infty$ à gauche, $+\\infty$ à droite.',
          },
          illustration: {
            kind: 'curvePlot',
            curves: [
              { fn: (x) => (x + 2) / (x - 1), tone: 'faint', xMin: -4, xMax: 0.7 },
              { fn: (x) => (x + 2) / (x - 1), tone: 'faint', xMin: 1.27, xMax: 6 },
              { fn: (x) => (x + 2) / ((x - 1) * (x - 1)), tone: 'accent', xMin: -4, xMax: 0.55 },
              { fn: (x) => (x + 2) / ((x - 1) * (x - 1)), tone: 'accent', xMin: 1.45, xMax: 6 },
            ],
            xMin: -4,
            xMax: 6,
            xTicks: [1],
            fixedYRange: { min: -8, max: 12 },
            verticalAsymptotes: [{ x: 1 }],
            textLabels: [{ x: 1.3, y: -7, text: 'x=1', tone: 'faint', anchor: 'start' }],
            xAxisLabel: 'x',
            yAxisLabel: 'f(x)',
            caption:
              'En orange, $\\dfrac{x+2}{(x-1)^2}$ : la courbe part vers $+\\infty$ des deux côtés de $x=1$ ' +
              '(racine double). En gris, $\\dfrac{x+2}{x-1}$ : $-\\infty$ à gauche, $+\\infty$ à droite ' +
              '(racine simple)',
          },
        },
        {
          kind: 'exemple',
          badge: 'point vide — un trou invisible sur le graphique',
          formula: '$\\displaystyle\\lim_{x \\to -3} \\dfrac{x^2-9}{x+3}$, puis décris le graphique de cette fonction.',
          steps: [
            { tag: 'vérifier la forme', text: 'En $x=-3$ : numérateur $(-3)^2-9=0$ et dénominateur $-3+3=0$ → forme $\\dfrac{0}{0}$' },
            { tag: 'factoriser le numérateur — différence de carrés', text: '$x^2-9 = (x-3)(x+3)$' },
            { tag: 'simplifier, valable pour x≠−3', text: '$\\dfrac{(x-3)(x+3)}{x+3} = x-3$' },
          ],
          result: { tag: 'conclusion — limite', text: '$\\displaystyle\\lim_{x \\to -3} \\dfrac{x^2-9}{x+3} = -3-3 = -6$' },
          illustration: {
            kind: 'curvePlot',
            curves: [{ fn: (x) => x - 3, tone: 'accent' }],
            xMin: -8,
            xMax: 5,
            xTicks: [-3],
            fixedYRange: { min: -11, max: 2 },
            points: [{ x: -3, y: -6, label: '(−3;−6)', tone: 'good', style: 'open', labelPos: 'right' }],
            xAxisLabel: 'x',
            yAxisLabel: 'f(x)',
            caption: '$f(x)=\\dfrac{x^2-9}{x+3}$ : une droite $y=x-3$, avec un point vide en $(-3\\,;-6)$. Ce trou est invisible à l\'échelle normale, mais bien réel',
          },
        },
        {
          kind: 'piege',
          label: 'Diviser par (x−a) n\'est valable que pour x≠a',
          text:
            'Dans le premier exemple, la simplification $(x-2)(x-3)/(x-2)=x-3$ n\'est vraie **que** ' +
            'pour $x \\neq 2$. C\'est pour ça qu\'on peut s\'en servir pour calculer ' +
            'une **limite**. On ne demande jamais la valeur **en** x=2, seulement ce qui se passe ' +
            '**autour** de x=2. Mais tu ne peux jamais t\'en servir pour dire que f(2)=−1 ! La fonction ' +
            'f n\'est même pas définie en x=2.',
        },
        {
          kind: 'atelier',
          tag: 'point-vide-ou-asymptote-widget',
          label: 'Manipule toi-même — nid-de-poule ou gouffre ?',
          caption:
            'Règle les deux racines du numérateur. Dès que l\'une d\'elles vaut −3 (la racine du ' +
            'dénominateur), un rond creux vert apparaît : c\'est le point vide, comblé. Sinon, une ligne ' +
            'violette pointillée montre la vraie asymptote : le gouffre, impossible à franchir.',
        },
        {
          kind: 'exemple',
          badge: 'facteur au carré — le numérateur s\'annule, la limite reste infinie',
          formula: R`Prends $f(x)=\dfrac{x^2-4}{x^2-4x+4}$. Le numérateur et le dénominateur s'annulent tous les deux en 2. Est-ce un point vide ?`,
          steps: [
            { tag: 'remplacer x par 2', text: R`$2^2-4=0$ et $2^2-4\cdot 2+4=0$ : forme $\dfrac{0}{0}$.` },
            { tag: 'factoriser et simplifier par x − 2', text: R`$\dfrac{x^2-4}{x^2-4x+4}=\dfrac{(x-2)(x+2)}{(x-2)^2}=\dfrac{x+2}{x-2}$, pour $x \neq 2$.` },
            { tag: 'recommencer avec la fraction simplifiée', text: R`En 2 : $\dfrac{2+2}{2-2}=\dfrac{4}{0}$. Cette fois, c'est une forme $\dfrac{k}{0}$ : la limite est infinie.` },
            { tag: 'signe de chaque côté', text: R`$x-2<0$ à gauche de 2 et $x-2>0$ à droite. Donc $\lim\limits_{x \to 2^-} f(x)=-\infty$ et $\lim\limits_{x \to 2^+} f(x)=+\infty$. Vérification : $f(1{,}9)=-39$ et $f(2{,}1)=41$.` },
          ],
          result: {
            tag: 'conclusion — une asymptote verticale',
            text: R`La droite $x=2$ est une asymptote verticale, pas un point vide. Le facteur $x-2$ était deux fois en bas et une seule fois en haut : il en reste un au dénominateur.`,
          },
          illustration: {
            kind: 'curvePlot',
            curves: [
              { fn: (x) => (x + 2) / (x - 2), tone: 'accent', xMin: -6, xMax: 1.55 },
              { fn: (x) => (x + 2) / (x - 2), tone: 'accent', xMin: 2.45, xMax: 8 },
            ],
            xMin: -6,
            xMax: 8,
            xTicks: [2],
            fixedYRange: { min: -8, max: 10 },
            verticalAsymptotes: [{ x: 2, label: 'x=2' }],
            horizontalAsymptotes: [{ y: 1, label: 'y=1' }],
            xAxisLabel: 'x',
            yAxisLabel: 'f(x)',
            caption: R`$f(x)=\dfrac{x^2-4}{x^2-4x+4}$ : c'est la courbe de $\dfrac{x+2}{x-2}$. En $x=2$, elle part vers l'infini : une vraie asymptote verticale, malgré le numérateur nul`,
          },
        },
        {
          kind: 'historique',
          titre: 'Une calculatrice peut se tromper sur une limite',
          text: R`Prends $f(x)=\dfrac{(1+x^8)^2-1}{x^8}$, qui a la forme $\dfrac{0}{0}$ en 0. Le calcul donne $f(x)=2+x^8$, donc sa limite en 0 vaut 2. Pourtant, une calculatrice ou un tableur peut afficher $f(0{,}01)=0$ ! En effet, $0{,}01^8 = 10^{-16}$ est minuscule. La machine ne garde qu'une quinzaine de chiffres : pour elle, $1+10^{-16}$ vaut exactement 1. Le numérateur devient alors 0. Une machine aide à deviner une limite ; seul le calcul la prouve.`,
        },
      ],
    },
    {
      id: 'rationnelle-en-infini',
      number: 8,
      title: 'Fonction rationnelle en l\'infini',
      kicker: 'garder le quotient des termes de plus haut degré ; trois cas selon les degrés',
      titreCourt: 'Rationnelle en l\'infini',
      partie: 'Calculer une limite',
      essentiel: [
        R`En $+\infty$ ou en $-\infty$, une fonction rationnelle a la même limite que le quotient de ses deux termes dominants.`,
        R`Si les degrés sont égaux, la limite est le rapport des coefficients dominants. Si le degré du bas est plus grand, la limite vaut 0. Si le degré du haut est plus grand, elle est infinie.`,
      ],
      enTroisPhrases: [
        R`À l'infini, on garde seulement les termes de plus haut degré, en haut et en bas.`,
        R`Mêmes degrés : la limite est le rapport des coefficients dominants.`,
        R`Degré plus grand en bas : 0 ; degré plus grand en haut : une limite infinie.`,
      ],
      origineCartes: ['limites-calcul:1', null, null],
      origineBlocs: ['limites-calcul:3', null, 'limites-calcul:24', 'limites-calcul:25', 'limites-calcul:26', 'limites-calcul:27', 'limites-calcul:41'],
      cartes: [
        { question: '$\\lim\\limits_{x \\to +\\infty} \\dfrac{3x^2-5x+1}{x^2+2}$ ?', reponse: '3 : même degré, rapport des coefficients dominants.' },
        { question: R`$\lim\limits_{x \to +\infty} \dfrac{5x+1}{x^2-3}$ ?`, reponse: R`0 : le degré du dénominateur est plus grand.` },
        { question: R`$\lim\limits_{x \to -\infty} \dfrac{2x^3-x}{x^2+1}$ ?`, reponse: R`$-\infty$ : même limite que $\dfrac{2x^3}{x^2}=2x$.` },
      ],
      blocks: [
        { kind: 'video', title: 'Calculer des limites : ∞⁄∞, ∞ − ∞ et limite qui n\'existe pas', youtubeId: 'n3lIgfR4_GQ' },
        {
          kind: 'methode',
          label: 'Méthode — fonction rationnelle en +∞ ou en −∞',
          items: [
            R`Garde le terme de plus haut degré du numérateur et celui du dénominateur. Simplifie leur quotient.`,
            R`Degré du numérateur plus petit : le quotient tend vers 0. Exemple : $\dfrac{5x}{x^2}=\dfrac{5}{x}$ tend vers 0.`,
            R`Degrés égaux : le quotient est un nombre, le rapport des coefficients dominants. Exemple : $\dfrac{3x^2}{x^2}=3$.`,
            R`Degré du numérateur plus grand : la limite est infinie. Lis son signe sur le quotient simplifié, par exemple $\dfrac{2x^3}{x^2}=2x$.`,
            R`Pour le justifier, mets en évidence le terme de plus haut degré, en haut et en bas, comme dans les exemples ci-dessous.`,
          ],
        },
        {
          kind: 'atelier',
          tag: 'terme-dominant-widget',
          label: 'Manipule toi-même — le terme dominant écrase les autres',
          caption:
            'Fais grandir x de 1 à 1 000 000. Les barres montrent le poids de chaque terme de ' +
            '3x² − 5x + 1 et de x² + 2. Le terme dominant finit par tout peser. Le quotient se ' +
            'rapproche alors de 3 ÷ 1 = 3.',
        },
        {
          kind: 'exemple',
          badge: 'forme ∞⁄∞ — mise en évidence du terme dominant',
          formula: '$\\displaystyle\\lim_{x \\to +\\infty} \\dfrac{3x^2-5x+1}{x^2+2}$',
          steps: [
            { tag: 'vérifier la forme', text: 'numérateur $\\to +\\infty$ et dénominateur $\\to +\\infty$ : les deux partent vers l\'infini → forme $\\dfrac{\\infty}{\\infty}$' },
            {
              tag: 'mettre x² en évidence au numérateur ET au dénominateur',
              text: '$\\dfrac{3x^2-5x+1}{x^2+2} = \\dfrac{x^2(3-5/x+1/x^2)}{x^2(1+2/x^2)} = \\dfrac{3-5/x+1/x^2}{1+2/x^2}$',
            },
          ],
          result: { tag: 'passer à la limite — chaque terme en 1⁄x, 1⁄x² tend vers 0', text: '$\\displaystyle\\lim_{x \\to +\\infty} = \\dfrac{3}{1} = 3$' },
          illustration: {
            kind: 'curvePlot',
            curves: [{ fn: (x) => (3 * x * x - 5 * x + 1) / (x * x + 2), tone: 'accent' }],
            xMin: 0,
            xMax: 22,
            xTicks: [4, 20],
            fixedYRange: { min: -0.8, max: 4 },
            horizontalAsymptotes: [{ y: 3, label: 'y=3' }],
            points: [
              { x: 4, y: (3 * 16 - 20 + 1) / (16 + 2), label: 'f(4)≈1,61', tone: 'accent', labelPos: 'right' },
              { x: 20, y: (3 * 400 - 100 + 1) / (400 + 2), label: 'f(20)≈2,74', tone: 'accent', labelPos: 'below' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: 'f(x)',
            caption: '$f(x)=\\dfrac{3x^2-5x+1}{x^2+2}$ : plus x augmente, plus la courbe se rapproche de $y=3$. Elle passe un moment sous l\'axe des x (entre 0,23 et 1,43 environ), puis remonte. Elle croise $y=3$ une seule fois, en $x=-1$, en dehors du dessin.',
          },
        },
        {
          kind: 'exemple',
          badge: 'terme dominant — trois autres cas',
          formula:
            'Calcule $\\displaystyle\\lim_{x \\to -\\infty} \\dfrac{2x^3-x}{x^2+1}$, puis ' +
            '$\\displaystyle\\lim_{x \\to +\\infty} \\dfrac{5x+1}{x^2-3}$, puis ' +
            '$\\displaystyle\\lim_{x \\to +\\infty} (x^3-5x^2)$.',
          steps: [
            {
              tag: 'premier cas — degré plus grand en haut : x³ et x² en évidence',
              text: '$\\dfrac{2x^3-x}{x^2+1} = \\dfrac{x^3\\left(2-\\frac{1}{x^2}\\right)}{x^2\\left(1+\\frac{1}{x^2}\\right)} = x\\cdot\\dfrac{2-\\frac{1}{x^2}}{1+\\frac{1}{x^2}}$',
            },
            {
              tag: 'passer à la limite — le signe vient de x',
              text: 'Quand $x \\to -\\infty$, la fraction tend vers $\\dfrac{2}{1}=2>0$ et $x \\to -\\infty$ : le produit tend vers $-\\infty$.',
            },
            {
              tag: 'deuxième cas — degré plus grand en bas : x et x² en évidence',
              text: '$\\dfrac{5x+1}{x^2-3} = \\dfrac{x\\left(5+\\frac{1}{x}\\right)}{x^2\\left(1-\\frac{3}{x^2}\\right)} = \\dfrac{1}{x}\\cdot\\dfrac{5+\\frac{1}{x}}{1-\\frac{3}{x^2}}$ : $\\dfrac{1}{x} \\to 0$ pendant que la fraction tend vers $5$, donc le produit tend vers $0\\cdot 5=0$.',
            },
            {
              tag: 'troisième cas — ∞−∞ entre deux termes d\'un polynôme',
              text: '$x^3 \\to +\\infty$ et $-5x^2 \\to -\\infty$ : forme $\\infty-\\infty$. Mets $x^3$ en évidence : $x^3-5x^2 = x^3\\left(1-\\dfrac{5}{x}\\right)$, avec $x^3 \\to +\\infty$ et $1-\\dfrac{5}{x} \\to 1$.',
            },
          ],
          result: {
            tag: 'conclusion — le terme dominant gagne',
            text:
              '$\\displaystyle\\lim_{x \\to -\\infty} \\dfrac{2x^3-x}{x^2+1} = -\\infty$ ; ' +
              '$\\displaystyle\\lim_{x \\to +\\infty} \\dfrac{5x+1}{x^2-3} = 0$ ; ' +
              '$\\displaystyle\\lim_{x \\to +\\infty} (x^3-5x^2) = +\\infty$. Le signe de l\'infini se lit ' +
              'sur le terme dominant. Si le degré qui reste est impair, regarde aussi le signe de x.',
          },
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — degrés égaux : la limite vaut le rapport des coefficients dominants',
          blocks: [
            {
              kind: 'para',
              text:
                'Prends $f(x)=\\dfrac{ax^2+bx+c}{a\'x^2+b\'x+c\'}$, avec $a\\neq 0$ et $a\'\\neq 0$. Le ' +
                'degré est 2 en haut et en bas. On veut montrer que $\\displaystyle\\lim_{x \\to +\\infty} f(x)' +
                ' = \\lim_{x \\to -\\infty} f(x) = \\dfrac{a}{a\'}$.',
            },
            {
              kind: 'para',
              text:
                '**1.** Pour $x\\neq 0$, mets $x^2$ en évidence au numérateur : ' +
                '$ax^2+bx+c = x^2\\left(a+\\dfrac{b}{x}+\\dfrac{c}{x^2}\\right)$. Vérifie en développant : ' +
                '$x^2\\cdot\\dfrac{b}{x} = bx$ et $x^2\\cdot\\dfrac{c}{x^2} = c$.',
            },
            {
              kind: 'para',
              text:
                '**2.** De même au dénominateur : ' +
                '$a\'x^2+b\'x+c\' = x^2\\left(a\'+\\dfrac{b\'}{x}+\\dfrac{c\'}{x^2}\\right)$.',
            },
            {
              kind: 'para',
              text:
                '**3.** Simplifie par $x^2$, qui n\'est pas nul : ' +
                '$f(x) = \\dfrac{a+\\frac{b}{x}+\\frac{c}{x^2}}{a\'+\\frac{b\'}{x}+\\frac{c\'}{x^2}}$.',
            },
            {
              kind: 'para',
              text:
                '**4.** Calcule la limite, en $+\\infty$ comme en $-\\infty$. Les limites de référence ' +
                'donnent $\\dfrac{1}{x} \\to 0$ et $\\dfrac{1}{x^2} \\to 0$. Multipliés par une constante, ' +
                '$\\dfrac{b}{x}$, $\\dfrac{c}{x^2}$, $\\dfrac{b\'}{x}$ et $\\dfrac{c\'}{x^2}$ tendent donc ' +
                'tous vers $0$. Le numérateur tend vers $a+0+0=a$, le dénominateur vers $a\'+0+0=a\'$.',
            },
            {
              kind: 'para',
              text:
                '**5.** C\'est le quotient de deux limites finies, avec $a\'\\neq 0$ au dénominateur. La ' +
                'première ligne du tableau du quotient (point [[#operations-limites]]) donne : $\\displaystyle\\lim_{x \\to \\pm\\infty} f(x) = \\dfrac{a}{a\'}$.',
            },
            {
              kind: 'para',
              text:
                '**Conclusion.** Quand les degrés sont égaux, seuls les coefficients dominants comptent. ' +
                'Tous les autres termes sont divisés par une puissance de x : ils tendent vers 0. La même preuve ' +
                'marche pour n\'importe quel degré $n$, en mettant $x^n$ en évidence. Exemple : ' +
                '$\\dfrac{3x^2-5x+1}{x^2+2} \\to \\dfrac{3}{1} = 3$.',
            },
          ],
        },
        {
          kind: 'entrainement',
          title: 'Limites, reconnaissance et calcul',
          generatorId: '5gen20',
          description: [
            'Reconnais la nature d\'une limite : finie, forme k⁄0 donc infinie, ou forme ' +
              'indéterminée 0⁄0 ou ∞⁄∞. Puis calcule-la : factorisation, terme dominant mis en ' +
              'évidence, ou étude de signe, selon le cas.',
          ],
          chantier: '5e-4h',
          whereLabel: '5e (4h) → « 20. Limites, reconnaissance et calcul »',
        },
      ],
    },
    {
      id: 'expression-conjuguee',
      number: 9,
      title: 'Racines carrées : l\'expression conjuguée',
      kicker: 'forme ∞ − ∞ ou 0⁄0 avec une racine carrée ; √(x²) = |x| en −∞',
      titreCourt: 'Expression conjuguée',
      partie: 'Calculer une limite',
      essentiel: [
        R`Devant $\infty-\infty$ ou $\dfrac{0}{0}$ avec une racine carrée, multiplie en haut et en bas par l'expression conjuguée : pour $\sqrt{A}-B$, c'est $\sqrt{A}+B$.`,
        R`En $-\infty$, $\sqrt{x^2} = |x| = -x$.`,
      ],
      enTroisPhrases: [
        R`Une racine carrée peut cacher une forme indéterminée.`,
        R`On multiplie alors en haut et en bas par l'expression conjuguée.`,
        R`En $-\infty$, x est négatif : $\sqrt{x^2} = -x$.`,
      ],
      origineCartes: ['limites-calcul:3', null, null],
      origineBlocs: [null, 'limites-calcul:28', 'limites-calcul:29', 'limites-calcul:30', 'limites-calcul:42', 'limites-calcul:43'],
      cartes: [
        { question: '$\\lim\\limits_{x \\to +\\infty} \\left[\\sqrt{x^2+4x} - x\\right]$ ?', reponse: 'Conjuguée : $\\dfrac{4x}{\\sqrt{x^2+4x}+x}$, puis terme dominant : la limite vaut 2, pas 0.' },
        { question: R`Expression conjuguée de $\sqrt{x+9}-3$ ?`, reponse: R`$\sqrt{x+9}+3$ : leur produit vaut $(x+9)-9=x$.` },
        { question: R`En $-\infty$, que vaut $\sqrt{x^2}$ ?`, reponse: R`$|x|=-x$, car x est négatif.` },
      ],
      blocks: [
        {
          kind: 'rappel',
          label: 'Rappel — l\'expression conjuguée',
          items: [
            R`L'expression conjuguée de $\sqrt{A}-B$ est $\sqrt{A}+B$. Celle de $\sqrt{A}+B$ est $\sqrt{A}-B$ : on change seulement le signe du milieu.`,
            R`Leur produit fait disparaître la racine : $(\sqrt{A}-B)(\sqrt{A}+B)=A-B^2$. C'est le produit remarquable $(a-b)(a+b)=a^2-b^2$.`,
          ],
        },
        {
          kind: 'exemple',
          badge: 'forme ∞−∞ — expression conjuguée',
          formula: '$\\displaystyle\\lim_{x \\to +\\infty} [\\sqrt{x^2+1} - x]$',
          steps: [
            { tag: 'vérifier la forme', text: 'Les deux termes $\\sqrt{x^2+1}$ et x tendent vers +∞ : c\'est la forme ∞−∞. Impossible de conclure directement.' },
            {
              tag: 'multiplier par l\'expression conjuguée',
              text: '$\\sqrt{x^2+1} - x = \\dfrac{(\\sqrt{x^2+1}-x)(\\sqrt{x^2+1}+x)}{\\sqrt{x^2+1}+x} = \\dfrac{x^2+1-x^2}{\\sqrt{x^2+1}+x} = \\dfrac{1}{\\sqrt{x^2+1}+x}$',
            },
          ],
          result: { tag: 'passer à la limite — le dénominateur tend vers +∞', text: '$\\displaystyle\\lim_{x \\to +\\infty} = 0$' },
          illustration: {
            kind: 'curvePlot',
            curves: [{ fn: (x) => Math.sqrt(x * x + 1) - x, tone: 'accent' }],
            xMin: 0,
            xMax: 20,
            // Pas de graduation en x=10 : coïncide avec le point f(10) juste en dessous, qui
            // affiche déjà cette valeur — chevauchement constaté à l'écran.
            xTicks: [],
            fixedYRange: { min: 0, max: 1.1 },
            horizontalAsymptotes: [{ y: 0, label: 'y=0' }],
            points: [
              // 'right' plutôt que 'above' par défaut : x=0 coïncide avec l'axe des y, "f(0)=1"
              // en 'above' chevauchait l'étiquette "f(x)" de l'axe — chevauchement constaté.
              { x: 0, y: 1, label: 'f(0)=1', tone: 'accent', labelPos: 'right' },
              { x: 10, y: Math.sqrt(101) - 10, label: 'f(10)≈0,05', tone: 'accent', labelPos: 'below' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: 'f(x)',
            caption:
              '$f(x)=\\sqrt{x^2+1}-x$ : la courbe descend. Plus x augmente, plus elle se rapproche de 0, ' +
              'donc de l\'axe des x lui-même',
          },
        },
        {
          kind: 'exemple',
          badge: 'forme 0⁄0 avec une racine — conjuguée au numérateur',
          formula: '$\\displaystyle\\lim_{x \\to 4} \\dfrac{\\sqrt{x}-2}{x-4}$',
          steps: [
            {
              tag: 'vérifier la forme',
              text: 'En $x=4$ : numérateur $\\sqrt{4}-2=0$ et dénominateur $4-4=0$ → forme $\\dfrac{0}{0}$. Aucun facteur commun visible : la racine carrée le cache.',
            },
            {
              tag: 'multiplier en haut et en bas par la conjuguée √x + 2',
              text: '$\\dfrac{\\sqrt{x}-2}{x-4} = \\dfrac{(\\sqrt{x}-2)(\\sqrt{x}+2)}{(x-4)(\\sqrt{x}+2)} = \\dfrac{x-4}{(x-4)(\\sqrt{x}+2)}$, car $(\\sqrt{x}-2)(\\sqrt{x}+2) = (\\sqrt{x})^2-2^2 = x-4$',
            },
            { tag: 'simplifier, valable pour x≠4', text: '$\\dfrac{x-4}{(x-4)(\\sqrt{x}+2)} = \\dfrac{1}{\\sqrt{x}+2}$' },
          ],
          result: {
            tag: 'conclusion — limite',
            text: '$\\displaystyle\\lim_{x \\to 4} \\dfrac{\\sqrt{x}-2}{x-4} = \\dfrac{1}{\\sqrt{4}+2} = \\dfrac{1}{4}$',
          },
        },
        {
          kind: 'exemple',
          badge: 'forme ∞−∞ avec une limite non nulle — conjuguée, puis terme dominant',
          formula: '$\\displaystyle\\lim_{x \\to +\\infty} \\left[\\sqrt{x^2+4x} - x\\right]$',
          steps: [
            { tag: 'vérifier la forme', text: '$\\sqrt{x^2+4x} \\to +\\infty$ et $x \\to +\\infty$ → forme $\\infty-\\infty$' },
            {
              tag: 'multiplier par l\'expression conjuguée',
              text: '$\\sqrt{x^2+4x}-x = \\dfrac{\\left(\\sqrt{x^2+4x}-x\\right)\\left(\\sqrt{x^2+4x}+x\\right)}{\\sqrt{x^2+4x}+x} = \\dfrac{x^2+4x-x^2}{\\sqrt{x^2+4x}+x} = \\dfrac{4x}{\\sqrt{x^2+4x}+x}$. C\'est une nouvelle forme $\\dfrac{\\infty}{\\infty}$.',
            },
            {
              tag: 'mettre x en évidence, sous la racine aussi (x > 0)',
              text: '$\\sqrt{x^2+4x} = \\sqrt{x^2\\left(1+\\frac{4}{x}\\right)} = x\\sqrt{1+\\frac{4}{x}}$, donc $\\dfrac{4x}{x\\sqrt{1+\\frac{4}{x}}+x} = \\dfrac{4}{\\sqrt{1+\\frac{4}{x}}+1}$',
            },
          ],
          result: {
            tag: 'passer à la limite — 4⁄x tend vers 0',
            text: '$\\displaystyle\\lim_{x \\to +\\infty} \\left[\\sqrt{x^2+4x}-x\\right] = \\dfrac{4}{\\sqrt{1}+1} = 2$ : cette fois, l\'écart ne tend pas vers 0.',
          },
          illustration: {
            kind: 'curvePlot',
            curves: [{ fn: (x) => Math.sqrt(x * x + 4 * x) - x, tone: 'accent' }],
            xMin: 0,
            xMax: 40,
            xTicks: [20, 40],
            fixedYRange: { min: 0, max: 2.6 },
            horizontalAsymptotes: [{ y: 2, label: 'y=2' }],
            points: [{ x: 10, y: Math.sqrt(140) - 10, label: 'f(10)≈1,83', tone: 'accent', labelPos: 'below' }],
            xAxisLabel: 'x',
            yAxisLabel: 'f(x)',
            caption:
              '$f(x)=\\sqrt{x^2+4x}-x$ : l\'écart entre $\\sqrt{x^2+4x}$ et $x$ se rapproche de $2$, ' +
              'pas de $0$. La conjuguée seule ne donne pas la limite : il faut finir le calcul',
          },
        },
        {
          kind: 'exemple',
          badge: 'racine en −∞ — √(x²) = |x| = −x',
          formula: 'Calcule $\\lim\\limits_{x\\to-\\infty}\\dfrac{\\sqrt{x^2+1}}{x}$.',
          steps: [
            { tag: 'forme', text: 'Numérateur $\\to+\\infty$, dénominateur $\\to-\\infty$ : forme $\\dfrac{\\infty}{\\infty}$.' },
            { tag: 'mettre x² en évidence sous la racine', text: '$\\sqrt{x^2+1}=\\sqrt{x^2\\left(1+\\dfrac{1}{x^2}\\right)}=\\sqrt{x^2}\\,\\sqrt{1+\\dfrac{1}{x^2}}$' },
            { tag: 'en −∞, x < 0', text: '$\\sqrt{x^2}=|x|=-x$ (et non $x$, qui est négatif). La valeur absolue enlève le signe moins.' },
            { tag: 'simplifier', text: '$\\dfrac{\\sqrt{x^2+1}}{x}=\\dfrac{-x\\sqrt{1+\\frac{1}{x^2}}}{x}=-\\sqrt{1+\\dfrac{1}{x^2}}$' },
          ],
          result: { tag: 'conclusion', text: '$\\lim\\limits_{x\\to-\\infty}\\dfrac{\\sqrt{x^2+1}}{x}=-\\sqrt{1+0}=-1$ (en $+\\infty$, la même limite vaut $1$ : il faut lire $-\\infty$ et $+\\infty$ séparément).' },
        },
        {
          kind: 'entrainement',
          title: 'Limites avec racines carrées : expression conjuguée',
          generatorId: '5gen64',
          chantier: '5e-4h',
          description: [
            'Trois formes : ∞ − ∞ (√(x² + bx + c) − x, différence de deux racines carrées), 0⁄0 ((√(x + 9) − 3) / x) et ∞⁄∞ en −∞. Reconnais la forme. Multiplie par l’expression conjuguée, grâce au produit remarquable (A − B)(A + B) = A² − B². Ou mets x² en évidence sous la racine carrée : en −∞, √(x²) = |x| = −x. Simplifie, puis donne la limite exacte.',
          ],
          whereLabel: '5e (4h) → « 64. Limites avec racines carrées : expression conjuguée »',
        },
      ],
    },
    {
      id: 'definir-asymptote',
      number: 10,
      title: 'Asymptotes : définition, verticales et horizontales',
      kicker: 'AV, AH et AO par les limites ; asymptotes d\'une fonction rationnelle ; un polynôme n\'en a pas',
      titreCourt: 'Définir une asymptote',
      partie: 'Les asymptotes',
      essentiel: [
        R`AV $x=a$ : une limite infinie en a, d'un côté suffit. AH $y=b$ : f(x) tend vers b en $+\infty$ ou en $-\infty$. AO $y=ax+b$ : $f(x)-(ax+b)$ tend vers 0.`,
        R`Pour une fonction rationnelle, la droite $x=a$ est une asymptote verticale si la limite en a est infinie, après la simplification. Si elle est finie, c'est un point vide.`,
        R`Asymptote horizontale si deg(N) ≤ deg(D), avec $y=0$ si le degré du haut est plus petit. Un polynôme de degré 2 ou plus n'a aucune asymptote.`,
      ],
      enTroisPhrases: [
        R`Une asymptote est une droite dont la courbe se rapproche sans fin.`,
        R`Une limite infinie en a donne une asymptote verticale $x=a$.`,
        R`Une limite b en $+\infty$ ou en $-\infty$ donne une asymptote horizontale $y=b$.`,
      ],
      origineCartes: [null, null, null, null],
      origineBlocs: ['asymptote-oblique:0', 'asymptote-oblique:2', 'asymptote-oblique:3', 'asymptote-oblique:4', 'asymptote-oblique:5', null, null, null, null],
      cartes: [
        { question: R`$\lim\limits_{x \to +\infty} f(x) = 3$. Quelle asymptote ?`, reponse: R`L'asymptote horizontale $y=3$, et non la droite $x=3$.` },
        { question: R`$f(x)=\dfrac{x^3+1}{x^2-1}$ a-t-elle une asymptote verticale $x=-1$ ?`, reponse: R`Non : $-1$ annule aussi le numérateur, et la limite en $-1$ vaut $-\dfrac{3}{2}$. C'est un point vide.` },
        { question: R`Une fonction rationnelle peut-elle couper son asymptote verticale ?`, reponse: R`Non : a n'est pas dans son domaine. Mais elle peut couper son asymptote horizontale.` },
        { question: R`$f(x)=-\dfrac{4}{x^2}$ : quelles asymptotes ?`, reponse: R`Les deux axes : $x=0$ (limite $-\infty$ en 0) et $y=0$ (limite 0 en $+\infty$ et en $-\infty$).` },
      ],
      blocks: [
        { kind: 'video', title: 'Définir une asymptote : verticale, horizontale, oblique', youtubeId: 'Fa8J6v_n4Pw' },
        {
          kind: 'intuition',
          label: 'Pour visualiser une asymptote horizontale',
          text:
            'Imagine une boisson bien chaude, posée dans une pièce à 20°C. Sa température baisse ' +
            'vite au début, puis de moins en moins vite. Plus le temps passe, plus elle se rapproche de ' +
            '20°C, sans jamais descendre en dessous. Une **asymptote ' +
            'horizontale**, c\'est ce genre de plancher (ou de plafond). C\'est une valeur que la ' +
            'courbe approche d\'aussi près que tu veux, en général sans l\'atteindre. « En ' +
            'général » seulement : une courbe peut croiser son asymptote, parfois plusieurs fois. ' +
            'Ce qui compte, c\'est qu\'elle s\'en rapproche sans fin aux extrémités : tout à gauche ou ' +
            'tout à droite du graphique. Tu le verras dans l\'étude complète, au point [[#etude-complete]].',
        },
        {
          kind: 'definition',
          label: 'Rappel — définir une asymptote, le cas général',
          items: [
            'Une droite est **asymptote** au graphique de f quand le graphique s\'approche de ' +
              'plus en plus de cette droite. Cela se passe quand x (ou f(x)) part vers l\'infini. Cette ' +
              'définition vaut pour **toute** fonction f. La comparaison des degrés, plus bas, n\'est ' +
              'qu\'une méthode pratique. Elle ne marche que pour les fonctions rationnelles.',
            'Une **asymptote verticale (AV)** d\'équation x=a existe si ' +
              '$\\displaystyle\\lim_{x \\to a^+} f(x) = \\pm\\infty$ ou ' +
              '$\\displaystyle\\lim_{x \\to a^-} f(x) = \\pm\\infty$.',
            'Une **asymptote horizontale (AH)** d\'équation y=b existe si ' +
              '$\\displaystyle\\lim_{x \\to +\\infty} f(x) = b$ ou ' +
              '$\\displaystyle\\lim_{x \\to -\\infty} f(x) = b$.',
            'Une **asymptote oblique (AO)** d\'équation $y=ax+b$ ($a \\neq 0$) existe si ' +
              '$\\displaystyle\\lim_{x \\to +\\infty} [f(x)-(ax+b)] = 0$ ou ' +
              '$\\displaystyle\\lim_{x \\to -\\infty} [f(x)-(ax+b)] = 0$. Oblique veut dire penchée : ni ' +
              'horizontale, ni verticale.',
          ],
        },
        {
          kind: 'historique',
          titre: 'Un mot grec pour « qui ne tombe jamais ensemble »',
          text:
            'Le mot « asymptote » vient du grec ancien asymptōtos. Mot à mot, il veut dire « qui ne ' +
            'tombe pas ensemble » : a- (sans), syn- (ensemble), ptotos (qui tombe). Le mathématicien ' +
            'grec **Apollonios de Perge** l\'utilise pour la première fois, vers 200 avant J.-C. ' +
            'C\'est dans son grand traité sur les coniques, des courbes obtenues en coupant un cône. ' +
            'Il y décrit les droites dont une hyperbole s\'approche sans fin, sans jamais les toucher. ' +
            'Une hyperbole est une courbe à deux branches, comme celle de 1/x. C\'est l\'idée que tu ' +
            'étudies dans ce point, plus de deux mille ans plus tard. Le mot a ensuite servi pour ' +
            'n\'importe quelle courbe, pas seulement l\'hyperbole d\'Apollonios. Mais pour d\'autres ' +
            'courbes, « ne jamais toucher » ne tient plus : seul compte le rapprochement sans fin.',
        },
        {
          kind: 'illustrationGroup',
          items: [
            {
              kind: 'curvePlot',
              curves: [
                { fn: (x) => 1 / (x - 1), tone: 'accent', xMin: -2, xMax: 0.8 },
                { fn: (x) => 1 / (x - 1), tone: 'accent', xMin: 1.2, xMax: 4 },
              ],
              xMin: -2,
              xMax: 4,
              xTicks: [],
              fixedYRange: { min: -6, max: 6 },
              verticalAsymptotes: [{ x: 1 }],
              showYAxis: false,
              xAxisLabel: '',
              yAxisLabel: '',
              caption: 'asymptote verticale',
            },
            {
              kind: 'curvePlot',
              curves: [{ fn: (x) => 2 - 1 / (x + 2), tone: 'accent' }],
              xMin: -1,
              xMax: 8,
              xTicks: [],
              horizontalAsymptotes: [{ y: 2 }],
              showYAxis: false,
              xAxisLabel: '',
              yAxisLabel: '',
              caption: 'asymptote horizontale',
            },
            {
              kind: 'curvePlot',
              curves: [{ fn: (x) => x + 1 / (x + 2), tone: 'accent' }],
              xMin: 0,
              xMax: 8,
              xTicks: [],
              obliqueAsymptotes: [{ a: 1, b: 0 }],
              showYAxis: false,
              xAxisLabel: '',
              yAxisLabel: '',
              caption: 'asymptote oblique',
            },
          ],
        },
        {
          kind: 'methode',
          label: 'Méthode — les asymptotes d\'une fonction rationnelle N(x) ⁄ D(x)',
          items: [
            R`**Verticales** : pour chaque valeur a qui annule le dénominateur, calcule la limite en a. Devant la forme $\dfrac{0}{0}$, simplifie d'abord.`,
            R`Limite infinie : la droite $x=a$ est une asymptote verticale. Limite finie : c'est un point vide, pas une asymptote.`,
            R`**Horizontale** : compare les degrés. Si deg(N) < deg(D), c'est $y=0$. Si deg(N) = deg(D), y vaut le rapport des coefficients dominants.`,
            R`**Oblique** : seulement si deg(N) = deg(D) + 1. Son calcul est au point [[#calcul-asymptote-oblique]].`,
            R`Si deg(N) ≥ deg(D) + 2, il n'y a ni asymptote horizontale, ni asymptote oblique.`,
          ],
        },
        {
          kind: 'exemple',
          badge: 'les asymptotes de trois fonctions rationnelles',
          formula: R`Trouve toutes les asymptotes de $f(x)=\dfrac{2x+1}{x-3}$, de $g(x)=\dfrac{x+4}{x^2-1}$ et de $k(x)=\dfrac{x^2-1}{x^2+x-2}$.`,
          steps: [
            { tag: 'f — la valeur exclue 3', text: R`En 3 : $\dfrac{7}{0}$, une limite infinie. Asymptote verticale $x=3$.` },
            { tag: 'f — degrés égaux', text: R`Rapport des coefficients dominants : $\dfrac{2}{1}=2$. Asymptote horizontale $y=2$.` },
            { tag: 'g — les valeurs exclues −1 et 1', text: R`$x^2-1$ s'annule en $-1$ et en 1. En $-1$ : $\dfrac{3}{0}$ ; en 1 : $\dfrac{5}{0}$. Deux asymptotes verticales, $x=-1$ et $x=1$.` },
            { tag: 'g — degré plus petit en haut', text: R`Degré 1 en haut, degré 2 en bas : asymptote horizontale $y=0$.` },
            { tag: 'k — en 1, forme 0⁄0', text: R`$x^2+x-2=(x-1)(x+2)$. Donc $k(x)=\dfrac{(x-1)(x+1)}{(x-1)(x+2)}=\dfrac{x+1}{x+2}$, qui tend vers $\dfrac{2}{3}$ en 1. C'est un point vide.` },
            { tag: 'k — en −2 et à l\'infini', text: R`En $-2$ : $\dfrac{-1}{0}$, asymptote verticale $x=-2$. Degrés égaux, rapport $\dfrac{1}{1}$ : asymptote horizontale $y=1$.` },
          ],
          result: {
            tag: 'bilan',
            text: R`Pour f : $x=3$ et $y=2$. Pour g : $x=-1$, $x=1$ et $y=0$. Pour k : $x=-2$ et $y=1$, avec un point vide en $\left(1\,;\dfrac{2}{3}\right)$.`,
          },
        },
        {
          kind: 'wrongRight',
          wrongTag: 'faux — une asymptote à chaque valeur exclue',
          wrong: R`$f(x)=\dfrac{x^3+1}{x^2-1}$ : le dénominateur s'annule en $-1$ et en 1. Donc deux asymptotes verticales, $x=-1$ et $x=1$.`,
          rightTag: 'juste — une limite en chaque valeur exclue',
          right: R`En $-1$, le numérateur s'annule aussi : $f(x)=\dfrac{(x+1)(x^2-x+1)}{(x-1)(x+1)}=\dfrac{x^2-x+1}{x-1}$, qui tend vers $-\dfrac{3}{2}$. Point vide en $\left(-1\,;-\dfrac{3}{2}\right)$. Seule $x=1$ est une asymptote verticale.`,
        },
        {
          kind: 'attention',
          label: 'Un polynôme n\'a pas d\'asymptote',
          text: R`Un polynôme est défini partout : il n'a pas d'asymptote verticale. S'il est de degré 2 ou plus, ses limites en $+\infty$ et en $-\infty$ sont infinies, et aucune droite ne le suit. Il n'a donc ni asymptote horizontale, ni asymptote oblique. Un polynôme de degré 0 ou 1 est déjà une droite : on ne parle pas d'asymptote.`,
        },
      ],
    },
    {
      id: 'calcul-asymptote-oblique',
      number: 11,
      title: 'Asymptote oblique',
      kicker: 'y = ax + b, avec a = lim f(x) ⁄ x et b = lim (f(x) − ax), ou par division euclidienne ; position de la courbe',
      titreCourt: 'Asymptote oblique',
      partie: 'Les asymptotes',
      // Redécoupage du 18/12/2026 : héritier principal de l'ancien point « Asymptote oblique ».
      anciensIds: ['asymptote-oblique'],
      essentiel: [
        R`AO $y=ax+b$ : $f(x)-(ax+b)$ tend vers 0. Pour une fonction rationnelle, elle existe seulement si deg(N) = deg(D) + 1.`,
        R`$a = \lim\limits_{x \to \pm\infty} \dfrac{f(x)}{x}$, puis $b = \lim\limits_{x \to \pm\infty} [f(x) - ax]$ ; ou la division euclidienne : l'asymptote est le quotient, jamais le reste.`,
        R`Fonction rationnelle : asymptote horizontale si deg(N) ≤ deg(D), oblique seulement si deg(N) = deg(D) + 1. Le signe de $f(x)-(ax+b)$ donne la position de la courbe.`,
      ],
      enTroisPhrases: [
        R`Une asymptote oblique est une droite penchée dont la courbe se rapproche sans fin.`,
        R`Pour une asymptote oblique $y = ax+b$ : $a = \lim\limits_{x \to \pm\infty} \dfrac{f(x)}{x}$, puis $b = \lim\limits_{x \to \pm\infty} [f(x) - ax]$.`,
        R`Par la division euclidienne, l'asymptote est le quotient, jamais le reste.`,
      ],
      origineCartes: ['asymptote-oblique:0', 'asymptote-oblique:1', 'asymptote-oblique:2', 'asymptote-oblique:3'],
      origineBlocs: ['asymptote-oblique:1', 'asymptote-oblique:6', 'asymptote-oblique:7', 'asymptote-oblique:8', 'asymptote-oblique:9', 'asymptote-oblique:10', 'asymptote-oblique:11', 'asymptote-oblique:12', 'asymptote-oblique:13', 'asymptote-oblique:14', 'asymptote-oblique:15', 'asymptote-oblique:16', 'asymptote-oblique:17', null, 'asymptote-oblique:18'],
      cartes: [
        { question: 'Asymptote oblique de $f(x) = \\dfrac{x^2-3x+5}{x-1}$ ?', reponse: '$f(x) = x-2 + \\dfrac{3}{x-1}$ : l\'asymptote est $y = x-2$.' },
        { question: 'deg(N) = deg(D) : quel type d\'asymptote ?', reponse: 'Horizontale (a = 0) : y vaut le rapport des coefficients dominants.' },
        { question: 'deg(N) = deg(D) + 2 : y a-t-il une asymptote oblique ?', reponse: 'Non : a est infini. La courbe part vers l\'infini plus vite qu\'une droite.' },
        { question: '$f(x)-(x+1) = \\dfrac{2x-4}{x^2+2x+5}$ : où la courbe est-elle au-dessus de $y = x+1$ ?', reponse: 'Le dénominateur est toujours positif : au-dessus pour $x > 2$, en dessous pour $x < 2$, point commun $(2\\,;3)$.' },
      ],
      blocks: [
        { kind: 'video', title: 'Asymptote oblique : comparer les degrés, deux méthodes, piège du reste', youtubeId: 'sVluREzWUF0' },
        {
          kind: 'rappel',
          label: 'Rappel — condition d\'existence d\'une asymptote oblique',
          items: [
            'Prends la droite d\'équation y=ax+b, avec a≠0. Elle est asymptote oblique à la courbe de f ' +
              'en +∞ si $\\displaystyle\\lim_{x \\to +\\infty} [f(x)-(ax+b)] = 0$. Même chose en −∞. En pratique, ' +
              'tu trouves a et b par deux limites, l\'une après l\'autre : $a = \\displaystyle\\lim_{x \\to \\pm\\infty} ' +
              '\\dfrac{f(x)}{x}$ puis $b = \\displaystyle\\lim_{x \\to \\pm\\infty} [f(x) - ax]$.',
          ],
        },
        {
          kind: 'methode',
          label: 'Méthode — lien avec le degré, pour une fonction rationnelle N(x) ÷ D(x)',
          items: [
            '**deg(N) < deg(D)** ⟹ asymptote horizontale particulière : **y=0**. Ici a=0 et b=0 : la ' +
              'fraction tend directement vers 0. Ici, deg(N) est le degré du numérateur, et deg(D) celui ' +
              'du dénominateur.',
            '**deg(N) = deg(D)** ⟹ asymptote horizontale. Ici a=0 et b est le rapport des coefficients ' +
              'dominants. C\'est un cas particulier du modèle oblique.',
            '**deg(N) = deg(D)+1** ⟹ asymptote oblique (a fini, non nul).',
            '**deg(N) ≥ deg(D)+2** ⟹ **pas** d\'asymptote de cette forme : a est infini, ou ' +
              'n\'existe pas. La courbe part vers l\'infini plus vite qu\'une droite.',
            'En résumé : une asymptote horizontale existe dès que deg(N) ≤ deg(D). Une ' +
              'asymptote oblique (non horizontale) existe seulement si deg(N) = deg(D)+1, exactement.',
          ],
        },
        {
          kind: 'exemple',
          badge: 'asymptote oblique — deux méthodes, même résultat',
          formula: '$f(x) = \\dfrac{x^2-3x+5}{x-1}$. Détermine l\'équation de son asymptote oblique.',
          steps: [
            { tag: 'vérifier la condition de degré', text: 'deg(numérateur)=2, deg(dénominateur)=1, soit exactement 1 de plus → asymptote oblique garantie' },
            { tag: 'méthode 1 — division euclidienne de x²−3x+5 par x−1', text: '$x^2-3x+5 = (x-1)(x-2) + 3$. Le quotient est x − 2 et le reste est 3, comme dans une division avec reste entre nombres.' },
            { tag: 'réécrire f(x)', text: '$f(x) = x-2 + \\dfrac{3}{x-1}$' },
            { tag: 'méthode 2 — vérification par les limites : a = lim f(x) / x', text: '$a = \\displaystyle\\lim_{x \\to +\\infty} \\dfrac{x^2-3x+5}{x^2-x} = 1$ (rapport des coefficients dominants $x^2/x^2$)' },
            { tag: 'b = lim (f(x) − x)', text: '$b = \\displaystyle\\lim_{x \\to +\\infty} \\dfrac{-2x+5}{x-1} = -2$ (rapport des coefficients dominants $-2x/x$)' },
          ],
          result: { tag: 'asymptote oblique — le quotient SEUL, jamais le reste', text: '$y = x-2$' },
          illustration: {
            kind: 'curvePlot',
            curves: [{ fn: (x) => (x * x - 3 * x + 5) / (x - 1), tone: 'accent' }],
            xMin: 3,
            xMax: 15,
            xTicks: [7, 13],
            fixedYRange: { min: 0, max: 13 },
            points: [
              { x: 7, y: 5.5, label: 'f(7)=5,5', tone: 'accent', labelPos: 'below' },
              { x: 13, y: 11.25, label: 'f(13)=11,25', tone: 'accent', labelPos: 'right' },
            ],
            obliqueAsymptotes: [{ a: 1, b: -2, label: 'y=x−2' }],
            xAxisLabel: 'x',
            yAxisLabel: 'f(x)',
            caption: '$f(x)=\\dfrac{x^2-3x+5}{x-1}$ pour $x\\ge 3$. L\'écart avec la droite $y=x-2$ vaut $\\dfrac{3}{x-1}$ : il se réduit quand x grandit',
          },
        },
        {
          kind: 'piege',
          label: 'Le reste n\'appartient jamais à l\'équation de l\'asymptote',
          text:
            'Avec $f(x) = x-2 + \\dfrac{3}{x-1}$, l\'erreur classique est d\'écrire l\'asymptote ' +
            '« $y = x-2+\\dfrac{3}{x-1}$ ». Mais c\'est f(x) elle-même, pas une droite ! L\'asymptote, c\'est ' +
            '**seulement** le quotient $x-2$. Le reste, $3/(x-1)$, est le terme qui tend ' +
            'vers 0. C\'est lui qui rapproche la courbe de la droite.',
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — les deux méthodes donnent la même droite',
          blocks: [
            {
              kind: 'para',
              text:
                'Suppose que la division euclidienne a donné $f(x) = ax+b+r(x)$, avec $a\\neq 0$. Le ' +
                'reste $r(x)$ (le reste divisé par le dénominateur) tend vers $0$ quand $x \\to +\\infty$, ' +
                'comme $\\dfrac{3}{x-1}$ dans l\'exemple. On veut montrer que la méthode des limites ' +
                'retrouve les mêmes $a$ et $b$.',
            },
            {
              kind: 'para',
              text:
                '**1.** Divise chaque terme par $x$ ($x\\neq 0$) : ' +
                '$\\dfrac{f(x)}{x} = \\dfrac{ax}{x}+\\dfrac{b}{x}+\\dfrac{r(x)}{x} = a+\\dfrac{b}{x}+r(x)\\cdot\\dfrac{1}{x}$.',
            },
            {
              kind: 'para',
              text:
                '**2.** Quand $x \\to +\\infty$ : $\\dfrac{b}{x} \\to 0$ (limite de référence, multipliée ' +
                'par la constante $b$) et $r(x)\\cdot\\dfrac{1}{x} \\to 0\\cdot 0 = 0$ (produit de deux ' +
                'limites finies). Donc $\\displaystyle\\lim_{x \\to +\\infty} \\dfrac{f(x)}{x} = a+0+0 = a$ : ' +
                'la première limite redonne le coefficient $a$ du quotient.',
            },
            {
              kind: 'para',
              text:
                '**3.** Retire $ax$ : $f(x)-ax = b+r(x)$. Quand $x \\to +\\infty$, $r(x) \\to 0$, donc ' +
                '$\\displaystyle\\lim_{x \\to +\\infty} \\big[f(x)-ax\\big] = b+0 = b$ : la seconde limite ' +
                'redonne la constante $b$ du quotient.',
            },
            {
              kind: 'para',
              text:
                '**Conclusion.** Les deux méthodes mènent à la même droite $y=ax+b$. L\'écart ' +
                '$f(x)-(ax+b) = r(x)$ tend vers $0$ : c\'est la définition d\'une asymptote ' +
                'oblique. Le raisonnement est le même en $-\\infty$.',
            },
          ],
        },
        {
          kind: 'atelier',
          tag: 'zoom-arriere-asymptote-widget',
          label: 'Manipule toi-même — prends du recul',
          caption:
            'Dézoome (×10 à chaque fois). De loin, la courbe de $\\dfrac{x^2 - 3x + 5}{x - 1}$ devient ' +
            'impossible à distinguer de la droite $y = x - 2$, et l\'écart affiché fond. Essaie les deux ' +
            'autres fonctions : une horizontale, et $\\dfrac{x^3}{x - 1}$, qu\'aucune droite ne suit.',
        },
        {
          kind: 'astuce',
          label: 'Vérifier le degré avant de se lancer',
          text:
            'Si deg(N)=deg(D), inutile de chercher une oblique : c\'est une horizontale, avec ' +
            'a=0. Si deg(N)≥deg(D)+2, inutile aussi : aucune droite ne peut suivre une ' +
            'courbe qui part aussi vite vers l\'infini.',
        },
        {
          kind: 'exemple',
          badge: 'asymptote oblique — dénominateur de degré 2',
          formula:
            '$f(x) = \\dfrac{2x^3+x^2-1}{x^2+1}$. Détermine son domaine, son asymptote oblique et le point ' +
            'où la courbe la recoupe (la croise).',
          steps: [
            { tag: 'domaine', text: '$x^2+1 \\geq 1 > 0$ pour tout $x$ : domaine $= \\mathbb{R}$, aucune asymptote verticale' },
            { tag: 'vérifier la condition de degré', text: 'deg(numérateur)=3, deg(dénominateur)=2, soit exactement 1 de plus → asymptote oblique' },
            {
              tag: 'division euclidienne de 2x³+x²−1 par x²+1',
              text: '$2x^3+x^2-1 = (x^2+1)(2x+1) + (-2x-2)$ ; vérification : $(x^2+1)(2x+1) = 2x^3+x^2+2x+1$, et $2x^3+x^2+2x+1-2x-2 = 2x^3+x^2-1$',
            },
            { tag: 'réécrire f(x)', text: '$f(x) = 2x+1+\\dfrac{-2x-2}{x^2+1}$ : le reste a un degré plus petit que $x^2+1$. Donc la fraction tend vers $0$ en $\\pm\\infty$.' },
            { tag: 'recoupement — le reste s\'annule', text: '$-2x-2 = 0 \\iff x = -1$, et $f(-1) = \\dfrac{-2+1-1}{2} = -1 = 2\\cdot(-1)+1$' },
          ],
          result: {
            tag: 'conclusion',
            text:
              'Asymptote oblique $y = 2x+1$ (en $-\\infty$ et en $+\\infty$), recoupée au point $(-1\\,;-1)$. ' +
              'La courbe est au-dessus pour $x<-1$ (reste positif), en dessous pour $x>-1$ (reste négatif).',
          },
          illustration: {
            kind: 'curvePlot',
            curves: [{ fn: (x) => (2 * x * x * x + x * x - 1) / (x * x + 1), tone: 'accent' }],
            xMin: -6,
            xMax: 6,
            xTicks: [],
            fixedYRange: { min: -12, max: 14 },
            obliqueAsymptotes: [{ a: 2, b: 1, label: 'y=2x+1' }],
            points: [{ x: -1, y: -1, label: '', tone: 'good' }],
            textLabels: [{ x: -0.7, y: -4.6, text: '(−1;−1)', tone: 'good', anchor: 'start' }],
            xAxisLabel: 'x',
            yAxisLabel: 'f(x)',
            caption:
              '$f(x)=\\dfrac{2x^3+x^2-1}{x^2+1}$ : aucune asymptote verticale. La courbe traverse son ' +
              'asymptote oblique $y=2x+1$ en $(-1\\,;-1)$. Puis elle s\'en rapproche aux deux extrémités',
          },
        },
        {
          kind: 'atelier',
          tag: 'degre-asymptote-widget',
          label: 'Manipule toi-même — les 4 cas du degré en direct',
          caption:
            'Choisis le dénominateur (x − 1 ou x² + 1), puis le degré du numérateur. Le quotient et le ' +
            'reste de la division euclidienne s\'affichent. Tu passes ainsi par les 4 cas de la méthode. ' +
            'Horizontale y = 0, horizontale par les coefficients dominants, oblique, ou aucune asymptote ' +
            'de cette forme. Le dénominateur x − 1 avec le degré 2 reproduit le premier exemple ; x² + 1 ' +
            'avec le degré 3, le second.',
        },
        {
          kind: 'methode',
          label: 'Méthode — position de la courbe par rapport à son asymptote',
          items: [
            'Écris l\'écart $f(x)-(ax+b)$ sous la forme d\'**une seule fraction** $\\dfrac{R(x)}{D(x)}$. Pour une asymptote horizontale $y=k$, écris $f(x)-k$. Cette fraction, c\'est le reste de la division euclidienne divisé par le dénominateur.',
            'Étudie le **signe** de cette fraction avec un tableau de signes. Ce tableau donne le signe de chaque facteur, intervalle par intervalle. Positif : la courbe est **au-dessus** de l\'asymptote. Négatif : **en dessous**. Nul : la courbe **recoupe** son asymptote.',
            'Les points de recoupement sont les solutions de $R(x)=0$ (le dénominateur ne s\'annule pas). Leur ordonnée se lit sur l\'asymptote.',
            'Le signe de l\'écart pour $x$ très grand dit de quel côté la courbe approche son asymptote en $+\\infty$. Pour x très négatif, il dit de quel côté elle l\'approche en $-\\infty$.',
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — au-dessus, en dessous, recoupement',
          blocks: [
            { kind: 'para', text: 'Prends $f(x)=\\dfrac{x^3+3x^2+9x+1}{x^2+2x+5}$. La droite $d : y=x+1$ est son asymptote oblique. Étudie la position de la courbe de $f$ par rapport à $d$.' },
            { kind: 'para', text: '**Écart réduit au même dénominateur.** $(x+1)(x^2+2x+5)=x^3+3x^2+7x+5$, donc $f(x)-(x+1)=\\dfrac{x^3+3x^2+9x+1-(x^3+3x^2+7x+5)}{x^2+2x+5}=\\dfrac{2x-4}{x^2+2x+5}$.' },
            { kind: 'para', text: '**Signe.** Le discriminant du dénominateur vaut $\\Delta=2^2-4\\cdot 5=-16<0$. Le dénominateur n\'a donc pas de racine : il est toujours positif. Le signe de l\'écart est celui de $2x-4$, qui s\'annule en $x=2$.' },
            {
              kind: 'signTable',
              caption: 'Signe de f(x) − (x + 1) et position de la courbe par rapport à d',
              rows: [
                { label: 'x', cells: [{ text: '−∞', tone: 'plain' }, { text: '', tone: 'plain' }, { text: '2', tone: 'zero' }, { text: '', tone: 'plain' }, { text: '+∞', tone: 'plain' }] },
                { label: '2x − 4', cells: [{ text: '', tone: 'plain' }, { text: '−', tone: 'neg' }, { text: '0', tone: 'zero' }, { text: '+', tone: 'pos' }, { text: '', tone: 'plain' }] },
                { label: 'x² + 2x + 5', cells: [{ text: '', tone: 'plain' }, { text: '+', tone: 'pos' }, { text: '', tone: 'plain' }, { text: '+', tone: 'pos' }, { text: '', tone: 'plain' }] },
                { label: 'f(x) − (x + 1)', cells: [{ text: '', tone: 'plain' }, { text: '−', tone: 'neg' }, { text: '0', tone: 'zero' }, { text: '+', tone: 'pos' }, { text: '', tone: 'plain' }] },
                { label: 'courbe / d', cells: [{ text: '', tone: 'plain' }, { text: 'en dessous', tone: 'plain' }, { text: 'point commun', tone: 'zero' }, { text: 'au-dessus', tone: 'plain' }, { text: '', tone: 'plain' }] },
              ],
            },
            { kind: 'para', text: '**Recoupement.** $2x-4=0\\iff x=2$, et $y=2+1=3$ : la courbe recoupe $d$ au point $(2\\,;3)$ (vérification : $f(2)=\\dfrac{39}{13}=3$).' },
            { kind: 'para', text: '**Côtés d\'approche.** Pour $x$ très grand, $2x-4>0$ : en $+\\infty$, la courbe s\'approche de $d$ par au-dessus. Pour $x$ très négatif, $2x-4<0$ : en $-\\infty$, elle s\'en approche par en dessous.' },
            {
              kind: 'illustration',
              illustration: {
                kind: 'curvePlot',
                curves: [{ fn: (x) => (x * x * x + 3 * x * x + 9 * x + 1) / (x * x + 2 * x + 5), tone: 'accent' }],
                xMin: -7,
                xMax: 7,
                xTicks: [2],
                fixedYRange: { min: -7, max: 9 },
                obliqueAsymptotes: [{ a: 1, b: 1, label: 'y=x+1' }],
                points: [{ x: 2, y: 3, label: '', tone: 'good' }],
                textLabels: [{ x: 2.3, y: 1.6, text: '(2;3)', tone: 'good', anchor: 'start' }],
                xAxisLabel: 'x',
                yAxisLabel: 'f(x)',
                caption: 'La courbe est en dessous de $y=x+1$ pour $x<2$, la recoupe en $(2\\,;3)$, puis reste au-dessus',
              },
            },
          ],
        },
        {
          kind: 'attention',
          label: 'Reste constant, dénominateur sans racine',
          text: 'Prends un reste constant $c$, non nul, et un dénominateur qui ne s\'annule jamais. Alors l\'écart $\\dfrac{c}{D(x)}$ garde le signe de $c$. La courbe reste du même côté de son asymptote sur tout $\\mathbb{R}$ : au-dessus si $c>0$, en dessous si $c<0$. Elle ne la recoupe jamais.',
        },
        {
          kind: 'astuce',
          label: 'Déjà écrite avec un reste : les asymptotes se lisent sans calcul',
          text: R`Si f est écrite $ax+b+\dfrac{c}{x-p}$, avec $c \neq 0$, tout se lit. Le reste $\dfrac{c}{x-p}$ tend vers 0 en $+\infty$ et en $-\infty$ : la droite $y=ax+b$ est asymptote (oblique si $a \neq 0$). Et la droite $x=p$ est une asymptote verticale. Exemple : $f(x)=3x-2+\dfrac{5}{x+1}$ a pour asymptotes $y=3x-2$ et $x=-1$.`,
        },
        {
          kind: 'entrainement',
          title: 'Asymptote oblique',
          generatorId: '5gen21',
          description: [
            'Trouve l\'équation y = ax + b d\'une asymptote oblique. Utilise la division euclidienne ou la ' +
              'méthode des limites : a = lim f(x) / x, puis b = lim (f(x) − ax). Le dénominateur est de degré ' +
              '1 ou 2. Tu peux aussi étudier la position de la courbe par rapport à son asymptote. Signe de ' +
              'f(x) − (ax + b), point de recoupement, côté d\'approche en −∞ et en +∞.',
          ],
          chantier: '5e-4h',
          whereLabel: '5e (4h) → « 21. Asymptote oblique »',
        },
      ],
    },
    {
      id: 'lecture-graphique',
      number: 12,
      title: 'Limites et asymptotes — lecture graphique',
      kicker: 'lire limites et asymptotes directement sur un graphique, sans calcul',
      titreCourt: 'Lecture graphique',
      partie: 'Lire, interpréter, étudier',
      essentiel: [
        'Sur un graphique, une asymptote verticale est une droite verticale le long de laquelle la courbe part vers ±∞. Un seul côté suffit. Une asymptote horizontale ou oblique est une droite que la courbe rejoint aux extrémités.',
        'Lis séparément la gauche et la droite d\'une asymptote verticale, puis $-\\infty$ et $+\\infty$. Les signes ne se devinent pas : ils se lisent.',
        'Une fonction rationnelle a la même limite finie en $-\\infty$ et en $+\\infty$. D\'autres fonctions peuvent avoir deux asymptotes horizontales différentes.',
      ],
      enTroisPhrases: [
        'On lit les limites et les asymptotes directement sur une courbe.',
        'Près d\'une asymptote verticale, la courbe part vers l\'infini ; un seul côté suffit.',
        'Lis séparément la gauche et la droite : les signes ne se devinent pas, ils se lisent.',
      ],
      cartes: [
        { question: 'À gauche de x = 1, la courbe arrive sur un point plein ; à droite, elle part vers +∞. Asymptote verticale ?', reponse: 'Oui : il suffit qu\'un seul côté parte vers l\'infini.' },
        { question: 'Comment distinguer une asymptote horizontale d\'une oblique ?', reponse: 'L\'horizontale garde la même hauteur partout ; l\'oblique continue de monter ou de descendre.' },
        { question: 'Une fonction rationnelle peut-elle tendre vers −1 en −∞ et vers 3 en +∞ ?', reponse: 'Non : sa limite finie est la même des deux côtés.' },
        { question: 'Racine double au dénominateur : quels signes de part et d\'autre de l\'asymptote verticale ?', reponse: 'Le même signe des deux côtés : un carré ne change jamais de signe.' },
      ],
      blocks: [
        { kind: 'video', title: 'Limites et asymptotes : lecture graphique', youtubeId: '6dFdWB1wZug' },
        {
          kind: 'para',
          text:
            'Sur un graphique, limites et asymptotes se lisent directement, sans le moindre ' +
            'calcul. Il suffit de savoir où regarder.',
        },
        {
          kind: 'methode',
          label: 'Méthode — ce qu\'il faut repérer sur un graphique',
          items: [
            'Une droite **verticale** $x=a$ le long de laquelle la courbe part vers +∞ ou −∞ = ' +
              'asymptote verticale. Il suffit qu\'elle le fasse d\'**un** côté. Le plus souvent, elle ' +
              'le fait des deux côtés, pas forcément avec le même signe. Mais d\'un côté, la ' +
              'courbe peut aussi arriver sur une valeur finie : un point isolé, voir plus bas.',
            'Une droite **horizontale** que la courbe rejoint aux extrémités ($x \\to -\\infty$ et/ou $x \\to +\\infty$) ' +
              '= asymptote horizontale. La courbe s\'aplatit : sa hauteur ne varie presque plus. ' +
              'Ce n\'est pas toujours la même droite des deux côtés : lis −∞ et +∞ séparément.',
            'Une droite **oblique** (ni horizontale ni verticale) que la courbe rejoint aux ' +
              'extrémités = asymptote oblique. La courbe continue de monter ou de descendre. ' +
              'Mais elle suit de plus en plus la pente de la droite (son inclinaison).',
          ],
        },
        {
          kind: 'application',
          titre: 'Lire sur un graphique combien de temps un médicament reste actif',
          illustrations: [
            {
              kind: 'curvePlot',
              curves: [{ fn: (t) => 100 * Math.pow(0.5, t / 4), tone: 'accent' }],
              xMin: -1.5,
              xMax: 20,
              xTicks: [4, 8, 12, 16, 20],
              yTicks: [25, 50, 100],
              horizontalAsymptotes: [{ y: 0, label: '0 (jamais atteint)' }],
              points: [
                { x: 0, y: 100, label: '100 %', tone: 'accent', labelPos: 'above' },
                { x: 4, y: 50, label: '50 % — 1 demi-vie', tone: 'good', labelPos: 'above' },
                { x: 8, y: 25, label: '25 % — 2 demi-vies', tone: 'good', labelPos: 'right' },
              ],
              xAxisLabel: 'temps (h)',
              yAxisLabel: 'concentration (%)',
              caption:
                'Une demi-vie de 4 h : la concentration est divisée par deux toutes les 4 ' +
                "heures. Elle se rapproche de 0 sans jamais l'atteindre. On lit la demi-vie en " +
                'cherchant où la courbe passe à la moitié de sa valeur précédente.',
            },
          ],
          text:
            "Après une injection, la concentration d'un médicament dans le sang diminue. C'est la " +
            'quantité de médicament par litre de sang. Plus le temps passe, plus elle se rapproche ' +
            'de 0, sans jamais vraiment l\'atteindre. C\'est la lecture graphique que tu ' +
            'pratiques dans ce point. Sur ce type de graphique, les médecins lisent directement ' +
            'la **demi-vie** du médicament. C\'est le temps qu\'il faut pour que la ' +
            'concentration soit divisée par deux. Elle sert à décider à quel rythme prendre le ' +
            'médicament. Un médicament à demi-vie courte doit être repris plus ' +
            'souvent qu\'un médicament qui reste actif longtemps.',
          domaines: ['Médecine', 'Pharmacologie'],
        },
        {
          kind: 'exemple',
          badge: 'lecture directe sur un graphique',
          formula: 'Le graphique ci-dessous représente une fonction f. Lis les limites et les asymptotes visibles.',
          steps: [
            {
              tag: 'asymptote verticale — x=2, un signe différent de chaque côté',
              text: '$\\displaystyle\\lim_{x \\to 2^-} f(x) = -\\infty$ : la courbe plonge vers le bas juste à gauche de x=2. $\\displaystyle\\lim_{x \\to 2^+} f(x) = +\\infty$ : elle s\'envole vers le haut juste à droite de x=2.',
            },
            {
              tag: 'asymptote horizontale — y=1, aux deux extrémités',
              text: '$\\displaystyle\\lim_{x \\to -\\infty} f(x) = 1$ et $\\displaystyle\\lim_{x \\to +\\infty} f(x) = 1$',
            },
          ],
          result: {
            tag: 'conclusion',
            text:
              'On lit directement 2 asymptotes : la verticale x=2 et l\'horizontale y=1. Aucun ' +
              'calcul n\'était nécessaire, seulement une lecture attentive du graphique.',
          },
          illustration: {
            kind: 'curvePlot',
            curves: [
              { fn: (x) => 1 + 1 / (x - 2), tone: 'accent', xMin: -3, xMax: 1.85 },
              { fn: (x) => 1 + 1 / (x - 2), tone: 'accent', xMin: 2.15, xMax: 7 },
            ],
            xMin: -3,
            xMax: 7,
            xTicks: [2],
            fixedYRange: { min: -4, max: 6 },
            verticalAsymptotes: [{ x: 2, label: 'x=2' }],
            horizontalAsymptotes: [{ y: 1, label: 'y=1' }],
            textLabels: [
              { x: 1.7, y: -3.6, text: '−∞', tone: 'faint', anchor: 'middle' },
              { x: 3.2, y: 5.6, text: '+∞', tone: 'faint', anchor: 'middle' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: 'f(x)',
            caption: 'asymptote verticale x=2 (signes opposés de chaque côté) et asymptote horizontale y=1 (aux deux extrémités)',
          },
        },
        {
          kind: 'exemple',
          badge: 'lecture directe — plusieurs asymptotes verticales',
          formula: 'Le graphique ci-dessous représente une fonction g. Lis toutes les limites et toutes les asymptotes visibles.',
          steps: [
            {
              tag: 'asymptote verticale x=−1',
              text: '$\\displaystyle\\lim_{x \\to -1^-} g(x) = +\\infty$ ; $\\displaystyle\\lim_{x \\to -1^+} g(x) = -\\infty$',
            },
            {
              tag: 'asymptote verticale x=2',
              text: '$\\displaystyle\\lim_{x \\to 2^-} g(x) = -\\infty$ ; $\\displaystyle\\lim_{x \\to 2^+} g(x) = +\\infty$',
            },
            {
              tag: 'asymptote horizontale y=0 — aux deux extrémités',
              text: '$\\displaystyle\\lim_{x \\to -\\infty} g(x) = 0$ et $\\displaystyle\\lim_{x \\to +\\infty} g(x) = 0$',
            },
          ],
          result: {
            tag: 'conclusion',
            text:
              'On lit directement 3 asymptotes. Il y a deux verticales, x=−1 et x=2, chacune avec un ' +
              'signe différent de chaque côté. Il y a une horizontale, y=0, la même des deux côtés. ' +
              'Un graphique peut donc porter plusieurs asymptotes verticales à la fois. Chacune ' +
              's\'étudie séparément.',
          },
          illustration: {
            kind: 'curvePlot',
            curves: [
              { fn: (x) => 1 / ((x + 1) * (x - 2)), tone: 'accent', xMin: -6, xMax: -1.03 },
              { fn: (x) => 1 / ((x + 1) * (x - 2)), tone: 'accent', xMin: -0.97, xMax: 1.97 },
              { fn: (x) => 1 / ((x + 1) * (x - 2)), tone: 'accent', xMin: 2.03, xMax: 7 },
            ],
            xMin: -6,
            xMax: 7,
            xTicks: [-1, 2],
            fixedYRange: { min: -6, max: 6 },
            verticalAsymptotes: [{ x: -1 }, { x: 2, label: 'x=2' }],
            horizontalAsymptotes: [{ y: 0, label: 'y=0' }],
            textLabels: [
              { x: -1.5, y: 4.6, text: '+∞', tone: 'faint', anchor: 'end' },
              { x: -0.5, y: -4.8, text: '−∞', tone: 'faint', anchor: 'start' },
              { x: 1.5, y: -4.8, text: '−∞', tone: 'faint', anchor: 'end' },
              { x: 2.5, y: 4.6, text: '+∞', tone: 'faint', anchor: 'start' },
              { x: -1.3, y: -5.4, text: 'x=−1', tone: 'faint', anchor: 'end' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: 'g(x)',
            caption: 'deux asymptotes verticales x=−1 et x=2, et une asymptote horizontale y=0 aux deux extrémités',
          },
        },
        {
          kind: 'exemple',
          badge: 'lecture — une limite finie d\'un seul côté (point isolé)',
          formula: 'Le graphique ci-dessous représente une fonction $h$. Lis les limites en $x=1$, en $-\\infty$ et en $+\\infty$, puis les asymptotes.',
          steps: [
            {
              tag: 'à gauche de x=1 — la courbe arrive sur le point plein (1;2)',
              text: '$\\displaystyle\\lim_{x \\to 1^-} h(x) = 2$ : une limite **finie**, et même $h(1)=2$ (point plein). La courbe ne part pas vers l\'infini de ce côté.',
            },
            {
              tag: 'à droite de x=1 — la courbe s\'envole',
              text: '$\\displaystyle\\lim_{x \\to 1^+} h(x) = +\\infty$ : c\'est ce côté qui fait de $x=1$ une asymptote verticale.',
            },
            {
              tag: 'aux extrémités — une seule horizontale',
              text: '$\\displaystyle\\lim_{x \\to +\\infty} h(x) = 3$ (asymptote horizontale $y=3$ à droite) ; $\\displaystyle\\lim_{x \\to -\\infty} h(x) = -\\infty$ (aucune asymptote horizontale à gauche).',
            },
          ],
          result: {
            tag: 'conclusion',
            text:
              '$x=1$ est une asymptote verticale, même si un seul côté diverge : un côté suffit. ' +
              '$y=3$ est une asymptote horizontale, mais seulement en $+\\infty$.',
          },
          illustration: {
            kind: 'curvePlot',
            curves: [
              { fn: (x) => x + 1, tone: 'accent', xMin: -4, xMax: 1 },
              { fn: (x) => 3 + 1 / (x - 1), tone: 'accent', xMin: 1.12, xMax: 9 },
            ],
            xMin: -4,
            xMax: 9,
            xTicks: [1],
            fixedYRange: { min: -3, max: 9 },
            verticalAsymptotes: [{ x: 1 }],
            horizontalAsymptotes: [{ y: 3, label: 'y=3' }],
            points: [{ x: 1, y: 2, label: '(1;2)', tone: 'accent', style: 'filled', labelPos: 'right' }],
            textLabels: [{ x: 2.6, y: 8, text: '+∞', tone: 'faint', anchor: 'middle' }],
            xAxisLabel: 'x',
            yAxisLabel: 'h(x)',
            caption: 'À gauche de $x=1$, la courbe arrive sur le point plein $(1\\,;2)$. À droite, elle part vers $+\\infty$. La droite $x=1$ (pointillée) reste une asymptote verticale',
          },
        },
        {
          kind: 'exemple',
          badge: 'lecture — deux asymptotes horizontales différentes',
          formula: 'Le graphique ci-dessous représente une fonction $k$ (qui n\'est pas une fonction rationnelle). Lis ses limites en $-\\infty$ et en $+\\infty$.',
          steps: [
            { tag: 'à gauche — la courbe s\'aplatit sur y=−1', text: '$\\displaystyle\\lim_{x \\to -\\infty} k(x) = -1$' },
            { tag: 'à droite — la courbe s\'aplatit sur y=3', text: '$\\displaystyle\\lim_{x \\to +\\infty} k(x) = 3$' },
          ],
          result: {
            tag: 'conclusion',
            text:
              'Deux asymptotes horizontales **différentes** : $y=-1$ en $-\\infty$ et $y=3$ en $+\\infty$. ' +
              'Une fonction rationnelle ne fait jamais ça : ses limites finies en $-\\infty$ et en ' +
              '$+\\infty$ sont égales. D\'autres fonctions, oui : lis toujours les deux côtés séparément.',
          },
          illustration: {
            kind: 'curvePlot',
            curves: [{ fn: (x) => 1 + (2 * x) / Math.sqrt(x * x + 1), tone: 'accent' }],
            xMin: -10,
            xMax: 10,
            xTicks: [],
            fixedYRange: { min: -2, max: 4 },
            horizontalAsymptotes: [
              { y: -1, label: 'y=−1 (en −∞)' },
              { y: 3, label: 'y=3 (en +∞)' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: 'k(x)',
            caption: 'la courbe rejoint $y=-1$ à gauche et $y=3$ à droite : deux asymptotes horizontales différentes',
          },
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — une fonction rationnelle a la même limite finie en −∞ et en +∞',
          blocks: [
            {
              kind: 'para',
              text:
                'Prends une fonction rationnelle $f(x)=\\dfrac{N(x)}{D(x)}$ telle que ' +
                '$\\displaystyle\\lim_{x \\to +\\infty} f(x) = L$, avec $L$ un nombre réel. On veut montrer ' +
                'que $\\displaystyle\\lim_{x \\to -\\infty} f(x) = L$ aussi.',
            },
            {
              kind: 'para',
              text:
                '**1.** Si le degré de $N$ dépassait celui de $D$, la limite en $+\\infty$ serait infinie ' +
                '(comparaison des degrés, point [[#rationnelle-en-infini]]). Comme $L$ est fini, $\\deg N \\leq \\deg D$. Appelle $n$ ' +
                'le degré de $D$.',
            },
            {
              kind: 'para',
              text:
                '**2.** Écris $D(x) = q_nx^n+q_{n-1}x^{n-1}+\\ldots+q_0$ avec $q_n\\neq 0$. Écris aussi ' +
                '$N(x) = p_nx^n+p_{n-1}x^{n-1}+\\ldots+p_0$, où $p_n$ vaut $0$ si $\\deg N<n$.',
            },
            {
              kind: 'para',
              text:
                '**3.** Mets $x^n$ en évidence en haut et en bas, puis simplifie par $x^n$ ($x\\neq 0$) : ' +
                '$f(x) = \\dfrac{p_n+\\frac{p_{n-1}}{x}+\\ldots+\\frac{p_0}{x^n}}{q_n+\\frac{q_{n-1}}{x}+\\ldots+\\frac{q_0}{x^n}}$.',
            },
            {
              kind: 'para',
              text:
                '**4.** Chaque terme $\\dfrac{p_k}{x^{n-k}}$ ou $\\dfrac{q_k}{x^{n-k}}$ (avec $k<n$) est une ' +
                'constante multipliée par une puissance de $\\dfrac{1}{x}$. Or $\\dfrac{1}{x} \\to 0$ aussi bien ' +
                'quand $x \\to +\\infty$ que quand $x \\to -\\infty$. Tous ces termes tendent donc vers $0$, des ' +
                'deux côtés : $f(x) \\to \\dfrac{p_n}{q_n}$ en $+\\infty$ **et** en $-\\infty$.',
            },
            {
              kind: 'para',
              text:
                '**5.** En $+\\infty$, cette limite vaut $L$ : c\'est l\'hypothèse de départ. Donc ' +
                '$L = \\dfrac{p_n}{q_n}$, et la limite en $-\\infty$ est le même nombre $\\dfrac{p_n}{q_n} = L$.',
            },
            {
              kind: 'para',
              text:
                '**Conclusion.** Une fonction rationnelle n\'a jamais deux asymptotes horizontales ' +
                'différentes. Sa limite finie est la même des deux côtés. Elle vaut $0$ si $\\deg N<\\deg D$, et le ' +
                'rapport des coefficients dominants si les degrés sont égaux. La fonction $k$ ci-dessus, ' +
                'avec sa racine carrée, n\'est pas rationnelle : la preuve ne s\'applique pas à elle.',
            },
          ],
        },
        {
          kind: 'piege',
          label: 'Les deux côtés d\'une même asymptote verticale n\'ont pas forcément le même signe',
          text:
            'Regarde si la courbe part vers le haut (⟹ +∞) ou vers le bas (⟹ −∞) le long de ' +
            'l\'asymptote verticale. Fais-le séparément à gauche et à droite ! Croire que les deux ' +
            'côtés ont toujours le même signe est une erreur fréquente. Ils sont parfois ' +
            'identiques (racine double au dénominateur). Mais ça ne se devine jamais : ça se **lit**.',
        },
        {
          kind: 'atelier',
          tag: 'cote-asymptote-widget',
          label: 'Manipule toi-même — de quel côté ça part ?',
          caption:
            'Choisis une racine simple (x − 1) ou double ((x − 1)²) au dénominateur, et le signe du ' +
            'numérateur. Approche-toi ensuite de x = 1 par la gauche ou par la droite. Les signes du ' +
            'numérateur, du dénominateur et du quotient s\'affichent en direct. Racine simple : les deux ' +
            'côtés partent en sens opposés. Racine double : du même côté.',
        },
        {
          kind: 'astuce',
          label: 'Distinguer horizontale et oblique au premier coup d\'œil',
          text:
            'Une asymptote horizontale reste **parfaitement plate** : même hauteur partout. Une ' +
            'asymptote oblique continue de monter ou de descendre régulièrement. Si la droite ' +
            'que la courbe semble suivre a une pente non nulle, ce n\'est jamais une horizontale.',
        },
        {
          kind: 'entrainement',
          title: 'Limites et asymptotes — lecture graphique',
          generatorId: '5gen22',
          description: [
            'Lis directement sur un graphique les limites en chaque asymptote verticale, des ' +
              'deux côtés (une limite finie est possible). Lis aussi les limites en −∞ et en +∞. Puis ' +
              'nomme le type et l\'équation de chaque asymptote présente. Aucun calcul.',
          ],
          chantier: '5e-4h',
          whereLabel: '5e (4h) → « 22. Limites et asymptotes — lecture graphique »',
        },
        {
          kind: 'methode',
          label: 'Méthode — d\'un tableau de limites à une esquisse du graphique',
          items: [
            'Trace d\'abord les **asymptotes** en pointillés. Une asymptote verticale $x=a$ pour chaque limite infinie en $a$. Une asymptote horizontale $y=b$ pour chaque limite finie $b$ en $-\\infty$ ou en $+\\infty$. L\'asymptote oblique, si le tableau la donne.',
            'Pour chaque ligne du tableau, dessine un **bout de branche** (un petit morceau de courbe) au bon endroit. Juste à gauche ($x\\to a^-$) ou juste à droite ($x\\to a^+$) de la verticale : vers le haut ($+\\infty$) ou vers le bas ($-\\infty$). Tout à gauche ou tout à droite : le long de l\'horizontale.',
            'Relie les bouts de branche de chaque intervalle du domaine, **sans jamais traverser une asymptote verticale**. Puis relis chaque ligne du tableau sur ton dessin.',
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — esquisser un graphique depuis ses limites',
          blocks: [
            { kind: 'para', text: 'Une fonction $f$ définie sur $\\mathbb{R}\\setminus\\{1\\}$ vérifie : $\\lim\\limits_{x\\to-\\infty}f(x)=2$, $\\lim\\limits_{x\\to 1^-}f(x)=+\\infty$, $\\lim\\limits_{x\\to 1^+}f(x)=-\\infty$ et $\\lim\\limits_{x\\to+\\infty}f(x)=2$. Fais une esquisse (un dessin rapide) de son graphique.' },
            { kind: 'para', text: '**Asymptotes.** Les limites infinies en $1$ donnent l\'asymptote verticale $x=1$. La limite $2$ en $-\\infty$ et en $+\\infty$ donne **une seule** asymptote horizontale : $y=2$.' },
            { kind: 'para', text: '**Bouts de branche.** À gauche de $x=1$, la courbe monte le long de la verticale. À droite, elle descend le long de la verticale. Tout à gauche et tout à droite, elle longe $y=2$.' },
            { kind: 'para', text: '**Liaison.** Sur $]-\\infty\\,;1[$, la courbe part de $y=2$ et monte vers $+\\infty$. Sur $]1\\,;+\\infty[$, elle remonte de $-\\infty$ vers $y=2$. Une fonction qui convient : $f(x)=2+\\dfrac{1}{1-x}$.' },
            {
              kind: 'illustration',
              illustration: {
                kind: 'curvePlot',
                curves: [
                  { fn: (x) => 2 + 1 / (1 - x), tone: 'accent', xMax: 0.93 },
                  { fn: (x) => 2 + 1 / (1 - x), tone: 'accent', xMin: 1.07 },
                ],
                xMin: -6,
                xMax: 7,
                xTicks: [1],
                fixedYRange: { min: -6, max: 10 },
                verticalAsymptotes: [{ x: 1, label: 'x=1' }],
                horizontalAsymptotes: [{ y: 2, label: 'y=2' }],
                xAxisLabel: 'x',
                yAxisLabel: 'f(x)',
                caption: 'Esquisse : asymptotes $x=1$ et $y=2$, branche montante à gauche de $x=1$, descendante à droite',
              },
            },
          ],
        },
        {
          kind: 'entrainement',
          title: 'Du tableau de limites au graphique',
          generatorId: '5gen66',
          chantier: '5e-4h',
          description: [
            'C’est le chemin inverse de la lecture graphique. Un tableau de limites est donné : choisis le seul graphique qui lui correspond parmi quatre. Les trois autres portent chacun une erreur classique. Le côté d’approche d’une asymptote verticale est inversé, ou les limites à gauche et à droite sont échangées. Ou bien l’asymptote horizontale est confondue avec une valeur atteinte, ou l’asymptote oblique est mal placée. Puis écris les équations des asymptotes.',
          ],
          whereLabel: '5e (4h) → « 66. Du tableau de limites au graphique »',
        },
      ],
    },
    {
      id: 'limites-contexte',
      number: 13,
      title: 'Limites et asymptotes en contexte',
      kicker: 'traduire saturation, seuil et long terme en limite ; interpréter une asymptote horizontale',
      titreCourt: 'Limites en contexte',
      partie: 'Lire, interpréter, étudier',
      essentiel: [
        'Le comportement à long terme d\'un modèle se lit comme une limite en $+\\infty$.',
        '$f(x)=\\dfrac{bx+q}{x+p}$ s\'écrit $f(x)=b+\\dfrac{a}{x+p}$ : asymptote $y=b$. Avec $p>0$, si $a>0$, f descend vers b (un plancher) ; si $a<0$, elle monte vers b (un plafond).',
        'Vérifie que l\'asymptote a un sens dans le contexte : une production ou un temps négatif n\'en a pas.',
      ],
      enTroisPhrases: [
        'Dans un problème, la limite en $+\\infty$ dit ce qui se passe à long terme.',
        '$f(x)=\\dfrac{bx+q}{x+p}$ s\'écrit $f(x)=b+\\dfrac{a}{x+p}$ : son asymptote est $y=b$.',
        'Vérifie que l\'asymptote a un sens : un temps négatif n\'en a pas.',
      ],
      cartes: [
        { question: '$C_u(x) = 8 + \\dfrac{240}{x}$ : coût unitaire à long terme ?', reponse: '8 € : un plancher jamais atteint, car $\\dfrac{240}{x} > 0$.' },
        { question: '$P(x) = \\dfrac{5x+13}{x+2}$ : la population monte-t-elle ou descend-elle ?', reponse: '$P(x) = 5 + \\dfrac{3}{x+2}$, avec $3 > 0$ : elle descend vers 5 milliers.' },
        { question: '$C(t) = \\dfrac{150t}{100+5t}$ : vers quelle concentration ?', reponse: '$\\dfrac{150}{5} = 30$ g/L, un plafond.' },
        { question: '$N(x) = 2x+15-\\dfrac{8}{x+2}$ centaines d\'abonnés : évolution à long terme ?', reponse: 'Asymptote $y = 2x+15$ : environ 2 centaines d\'abonnés de plus par mois, la pente.' },
      ],
      blocks: [
        { kind: 'video', title: 'Limites et asymptotes en contexte : le coût unitaire', youtubeId: 'A58J7zT6au0' },
        {
          kind: 'para',
          text:
            'Beaucoup de situations concrètes se modélisent par une fonction rationnelle (une fraction ' +
            'de deux polynômes). Par exemple : un coût de production, la concentration d\'une solution, ' +
            'l\'évolution d\'une population. Modéliser, c\'est décrire une situation réelle par une ' +
            'fonction. Le comportement à long terme (après très longtemps) se lit alors comme une limite en +∞.',
        },
        {
          kind: 'exemple',
          badge: 'coût unitaire — une asymptote horizontale comme valeur plancher',
          formula:
            'Une entreprise a un coût fixe de 240 € (matériel, location), à répartir sur x ' +
            'unités produites. Elle a aussi un coût variable de 8 € par unité. Le coût unitaire ' +
            '(le coût d\'une seule unité, en €) s\'écrit $C_u(x) = 8 + \\dfrac{240}{x}$, pour x≥1. Que devient ce coût unitaire ' +
            'quand la production augmente fortement ?',
          steps: [
            {
              tag: 'quelques valeurs, pour observer la tendance',
              text: '$C_u(100) = 8+2{,}4 = 10{,}4$ € ; $C_u(1000) = 8+0{,}24 = 8{,}24$ € ; $C_u(10\\,000) = 8+0{,}024 = 8{,}024$ €',
            },
            { tag: 'limite en +∞ — le terme 240⁄x tend vers 0', text: '$\\displaystyle\\lim_{x \\to +\\infty} C_u(x) = 8 + 0 = 8$' },
          ],
          result: {
            tag: 'interprétation',
            text:
              'Plus la production augmente, plus le coût unitaire se rapproche de 8 €. ' +
              '**Mais** il ne descend jamais en dessous : $240/x$ reste plus grand que 0 pour tout ' +
              'x≥1. L\'asymptote horizontale y=8 est donc un plancher, jamais atteint.',
          },
          illustration: {
            kind: 'curvePlot',
            curves: [{ fn: (x) => 8 + 240 / x, tone: 'accent' }],
            xMin: 5,
            xMax: 120,
            xTicks: [10, 100],
            fixedYRange: { min: 6, max: 56 },
            horizontalAsymptotes: [{ y: 8, label: 'y=8' }],
            points: [
              { x: 10, y: 32, label: 'Cᵤ(10)=32 €', tone: 'accent', labelPos: 'right' },
              { x: 100, y: 10.4, label: 'Cᵤ(100)=10,4 €', tone: 'accent', labelPos: 'above' },
            ],
            xAxisLabel: 'x (unités)',
            yAxisLabel: 'Cᵤ(x) (€)',
            caption:
              '$C_u(x)=8+\\dfrac{240}{x}$ : le coût unitaire diminue. Plus la production augmente, plus ' +
              'il se rapproche de 8 €, sans jamais l\'atteindre',
          },
        },
        {
          kind: 'methode',
          label: 'Méthode — écrire f(x) = b + a / (x + p) par division euclidienne',
          items: [
            'Une fonction de la forme $f(x)=\\dfrac{bx+q}{x+p}$ se réécrit en divisant $bx+q$ par ' +
              '$x+p$. Le quotient est $b$, le reste est $a=q-bp$. Donc $f(x)=b+\\dfrac{a}{x+p}$.',
            'La **limite à long terme** se lit tout de suite : $\\dfrac{a}{x+p} \\to 0$, donc ' +
              '$\\displaystyle\\lim_{x \\to +\\infty} f(x)=b$. C\'est l\'asymptote horizontale $y=b$.',
            'Le **sens** aussi (avec $p>0$) : $f(0)-b=\\dfrac{a}{p}$ a le signe de $a$. Si $a>0$, ' +
              '$f$ part au-dessus de $b$ et descend vers $b$ : c\'est une régression (une baisse). Si $a<0$, ' +
              '$f$ part en dessous et monte vers $b$ : c\'est une croissance. C\'est le signe de $a$, pas une ' +
              'intuition, qui décide.',
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — le signe de a décide du sens',
          blocks: [
            {
              kind: 'para',
              text:
                'Prends $f(x)=b+\\dfrac{a}{x+p}$, avec $a>0$ et $p>0$. On veut montrer deux choses. ' +
                'D\'abord, $f$ est décroissante sur $[0\\,;+\\infty[$ : quand x augmente, f(x) diminue. ' +
                'Ensuite, sa courbe ne coupe jamais la droite $y=b$.',
            },
            {
              kind: 'para',
              text:
                '**1.** Prends deux nombres $x_1$ et $x_2$ avec $0\\leq x_1<x_2$. Ajoute $p$ partout : ' +
                '$p\\leq x_1+p<x_2+p$. Comme $p>0$, les deux nombres $x_1+p$ et $x_2+p$ sont positifs, jamais nuls.',
            },
            {
              kind: 'para',
              text:
                '**2.** La fonction inverse (x ↦ 1/x), vue en 4e, est décroissante sur $]0\\,;+\\infty[$. Entre deux ' +
                'nombres positifs, le plus grand a le plus petit inverse. Donc ' +
                '$\\dfrac{1}{x_1+p} > \\dfrac{1}{x_2+p}$.',
            },
            {
              kind: 'para',
              text:
                '**3.** Multiplie par $a>0$ (le sens ne change pas), puis ajoute $b$ : ' +
                '$b+\\dfrac{a}{x_1+p} > b+\\dfrac{a}{x_2+p}$, autrement dit $f(x_1) > f(x_2)$. ' +
                'Un $x$ plus grand donne une image (une valeur de f) plus petite : $f$ est décroissante sur $[0\\,;+\\infty[$.',
            },
            {
              kind: 'para',
              text:
                '**4.** Si la courbe coupait $y=b$, on aurait $f(x)=b$, soit $\\dfrac{a}{x+p}=0$. Une ' +
                'fraction n\'est nulle que si son numérateur est nul : il faudrait $a=0$, ce qui est faux. ' +
                'Mieux : $f(x)-b = \\dfrac{a}{x+p} > 0$ pour tout $x\\geq 0$, car c\'est le quotient de deux positifs. ' +
                'La courbe reste toujours au-dessus de $y=b$, sans jamais la toucher.',
            },
            {
              kind: 'para',
              text:
                '**Conclusion.** Avec $a>0$, $f$ descend vers $b$ sans jamais l\'atteindre : $y=b$ est un ' +
                'plancher. Avec $a<0$, l\'étape 3 change de sens, car on multiplie par un négatif. Alors $f$ est ' +
                'croissante (elle monte), toujours en dessous de $y=b$ : c\'est un plafond.',
            },
          ],
        },
        {
          kind: 'exemple',
          badge: 'population — régression vers une valeur à long terme',
          formula:
            'Une ville compte $P(x)=\\dfrac{5x+13}{x+2}$ milliers d\'habitants, $x$ années après ' +
            'un recensement (un comptage des habitants). Que devient sa population à long terme ? ' +
            'Augmente-t-elle ou diminue-t-elle ?',
          steps: [
            { tag: 'division euclidienne de 5x+13 par x+2', text: '$5x+13 = 5(x+2)+3 \\implies P(x) = 5+\\dfrac{3}{x+2}$' },
            { tag: 'limite à long terme', text: '$\\displaystyle\\lim_{x \\to +\\infty} P(x) = 5+0 = 5$' },
            { tag: 'sens — a=3 > 0 (et p=2 > 0)', text: '$P(0) = 5+\\dfrac{3}{2} = 6{,}5 > 5$ : la population part au-dessus de 5 et descend vers 5.' },
          ],
          result: {
            tag: 'interprétation',
            text: 'Régression : la population part de 6 500 habitants et se rapproche de 5 000 habitants (asymptote horizontale $y=5$).',
          },
          illustration: {
            kind: 'curvePlot',
            curves: [{ fn: (x) => 5 + 3 / (x + 2), tone: 'accent' }],
            xMin: 0,
            xMax: 30,
            xTicks: [10, 20, 30],
            fixedYRange: { min: 4, max: 7 },
            horizontalAsymptotes: [{ y: 5, label: 'y=5' }],
            points: [{ x: 0, y: 6.5, label: 'P(0)=6,5', tone: 'accent', labelPos: 'right' }],
            xAxisLabel: 'x (années)',
            yAxisLabel: 'P(x) (milliers)',
            caption: '$P(x)=5+\\dfrac{3}{x+2}$ — la population descend vers 5 000 habitants',
          },
        },
        {
          kind: 'exemple',
          badge: 'eau salée — la concentration tend vers celle de la solution ajoutée',
          formula:
            'Une cuve contient 100 L d\'eau pure. On y verse 5 L d\'eau salée par minute, à ' +
            '30 g de sel par litre. Après t minutes, le volume vaut $V(t)=100+5t$ litres. La ' +
            'masse de sel vaut $Q(t)=30\\cdot 5t=150t$ grammes. Vers quelle concentration (masse de sel ' +
            'par litre) tend le mélange ?',
          steps: [
            { tag: 'concentration = masse ÷ volume', text: '$C(t) = \\dfrac{Q(t)}{V(t)} = \\dfrac{150t}{100+5t}$ (en g/L)' },
            { tag: 'limite — degrés égaux, rapport des coefficients dominants', text: '$\\displaystyle\\lim_{t \\to +\\infty} C(t) = \\dfrac{150}{5} = 30$' },
            { tag: 'division euclidienne — le sens', text: '$150t = 30(5t+100) - 3000 \\implies C(t) = 30 - \\dfrac{3000}{100+5t}$ : toujours en dessous de 30, et de plus en plus proche' },
          ],
          result: {
            tag: 'interprétation',
            text:
              'La concentration monte vers 30 g/L, celle de l\'eau salée ajoutée. À long terme, ' +
              'le volume versé ($5t$) devient très grand par rapport aux 100 L du départ. C\'est un plafond ($y=30$).',
          },
          illustration: {
            kind: 'curvePlot',
            curves: [{ fn: (t) => (150 * t) / (100 + 5 * t), tone: 'accent' }],
            xMin: 0,
            xMax: 200,
            xTicks: [50, 100, 150, 200],
            fixedYRange: { min: 0, max: 34 },
            horizontalAsymptotes: [{ y: 30, label: 'y=30' }],
            xAxisLabel: 't (min)',
            yAxisLabel: 'C(t) (g/L)',
            caption: '$C(t)=\\dfrac{150t}{100+5t}$ — la concentration monte vers 30 g/L',
          },
        },
        {
          kind: 'atelier',
          tag: 'cuve-eau-salee-widget',
          label: 'Manipule toi-même — la cuve d\'eau salée',
          caption:
            'Change le volume de départ, le débit (les litres versés par minute) et la concentration de ' +
            'l\'eau ajoutée. Le plafond de la concentration ne dépend que de la concentration ajoutée. Le ' +
            'volume et le débit changent seulement la vitesse à laquelle on s\'en approche : le temps pour ' +
            'atteindre 90 % du plafond.',
        },
        {
          kind: 'exemple',
          badge: 'club — une asymptote oblique en contexte',
          formula:
            'Un club compte $N(x)=2x+15-\\dfrac{8}{x+2}$ centaines d\'abonnés, $x$ mois après son ' +
            'ouverture. Comment évolue le nombre d\'abonnés à long terme ?',
          steps: [
            { tag: 'le terme en 8 / (x+2) tend vers 0', text: '$\\displaystyle\\lim_{x \\to +\\infty} \\left[N(x)-(2x+15)\\right] = \\lim_{x \\to +\\infty} -\\dfrac{8}{x+2} = 0$' },
            { tag: 'asymptote oblique', text: '$y = 2x+15$ — la courbe reste juste en dessous, car $-\\dfrac{8}{x+2} < 0$' },
            { tag: 'une valeur — après 12 mois', text: '$N(12) = 24+15-\\dfrac{8}{14} \\approx 38{,}43$, soit environ 3 843 abonnés' },
          ],
          result: {
            tag: 'interprétation',
            text: 'À long terme, le club gagne environ 2 centaines d\'abonnés par mois : c\'est la pente de l\'asymptote oblique.',
          },
          illustration: {
            kind: 'curvePlot',
            curves: [{ fn: (x) => 2 * x + 15 - 8 / (x + 2), tone: 'accent' }],
            xMin: 0,
            xMax: 20,
            xTicks: [5, 10, 15, 20],
            fixedYRange: { min: 0, max: 60 },
            obliqueAsymptotes: [{ a: 2, b: 15, label: 'y=2x+15' }],
            xAxisLabel: 'x (mois)',
            yAxisLabel: 'N(x) (centaines)',
            caption: '$N(x)=2x+15-\\dfrac{8}{x+2}$ — la courbe longe la droite $y=2x+15$ par en dessous',
          },
        },
        {
          kind: 'attention',
          label: 'Vérifier que l\'asymptote a un sens dans le contexte',
          text:
            'Une limite calculée peut tomber en dehors des valeurs possibles dans le ' +
            'problème : une production négative, un temps négatif… Avant d\'interpréter une ' +
            'asymptote en contexte, vérifie toujours qu\'elle correspond à des valeurs de x ' +
            'possibles dans la situation réelle. Dans l\'exemple du coût unitaire, on produit au moins ' +
            'une unité (x≥1). La limite en +∞ garde tout son sens. La fonction n\'a simplement aucun intérêt pour x<1.',
        },
        {
          kind: 'astuce',
          label: 'Une asymptote horizontale en contexte = un plancher ou un plafond',
          text:
            'Le phénomène peut descendre vers cette valeur : c\'est un **plancher**, comme le coût unitaire. ' +
            'Il peut aussi monter vers elle : c\'est un **plafond**, comme la concentration de l\'eau salée. ' +
            'Dans les deux cas, la limite donne la valeur théorique à long terme. Dans ces modèles, aucun ' +
            'x ne l\'atteint, aussi grand soit-il. Le terme en $1/x$ (ou en $1/(x+p)$) ne s\'annule jamais.',
        },
        {
          kind: 'atelier',
          tag: 'plancher-plafond-widget',
          label: 'Manipule toi-même — plancher ou plafond, jamais atteint',
          caption:
            'Mode plancher : règle le coût fixe F et le coût variable $v$ ($F = 240$, $v = 8$ : l\'exemple du ' +
            'coût unitaire). Mode plafond : $b + \\dfrac{a}{x + p}$ avec $a < 0$ (la population qui monte). Déplace x. ' +
            'L\'écart à l\'asymptote ne devient jamais nul, aussi grand que x devienne.',
        },
        {
          kind: 'entrainement',
          title: 'Limites et asymptotes en contexte',
          generatorId: '5gen23',
          description: [
            'Traduis une situation concrète en limite ou en asymptote (horizontale ou oblique). Par exemple : ' +
              'coût de production, concentration d\'eau salée, club à abonnement, population. Écris la fonction ' +
              'sous la forme b + a / (x + p) par division euclidienne. Puis interprète le résultat ' +
              'dans le contexte.',
          ],
          chantier: '5e-4h',
          whereLabel: '5e (4h) → « 23. Limites et asymptotes en contexte »',
        },
      ],
    },
    {
      id: 'etude-complete',
      number: 14,
      title: 'Étude complète',
      kicker: 'domaine → asymptotes verticales → asymptote horizontale/oblique → limites aux bornes → recoupement ; construire une fonction à partir de ses asymptotes',
      titreCourt: 'Étude complète',
      partie: 'Lire, interpréter, étudier',
      essentiel: [
        'Dans l\'ordre : domaine ; pour chaque valeur exclue, teste le numérateur ; degrés ; limites à chaque borne ; recoupement ; synthèse.',
        'Un point vide n\'est **pas** une asymptote verticale. Si le numérateur s\'annule aussi, simplifie, puis calcule la limite : finie, c\'est un point vide ; infinie, c\'est une asymptote verticale.',
        'Une courbe peut croiser son asymptote horizontale ou oblique : là où le reste de la division euclidienne vaut 0.',
      ],
      enTroisPhrases: [
        'On réunit tout pour trouver toutes les asymptotes d\'une fonction.',
        'Dans l\'ordre : domaine, numérateur en chaque valeur exclue, degrés, limites aux bornes, synthèse.',
        'Un point vide n\'est **pas** une asymptote verticale : si le numérateur s\'annule aussi, on simplifie.',
      ],
      cartes: [
        { question: '$f(x) = \\dfrac{x^2-1}{x^2-3x+2}$ : que se passe-t-il en x = 1 ?', reponse: 'Un point vide $(1\\,;-2)$ : pour $x \\neq 1$, $f(x) = \\dfrac{x+1}{x-2}$.' },
        { question: '$f(x) = \\dfrac{x^2+x}{x^2+1}$ recoupe-t-elle son asymptote $y = 1$ ?', reponse: 'Oui : $f(x) = 1 + \\dfrac{x-1}{x^2+1}$, recoupement en $(1\\,;1)$.' },
        { question: 'Donne une fonction d\'asymptotes $x = 2$ et $y = 3$.', reponse: '$f(x) = 3+\\dfrac{1}{x-2}$, par exemple : la réponse n\'est pas unique.' },
        { question: '$f(x)=\\dfrac{ax+b}{x+d}$, asymptotes $x = 2$ et $y = 3$, passe par $A(0\\,;1)$ : f(x) ?', reponse: '$d = -2$, $a = 3$, puis $b = -2$ : $f(x) = \\dfrac{3x-2}{x-2}$.' },
      ],
      utilise: [
        { cible: '5e-4h/fonctions-composees#domaine', poids: 'indispensable', rappel: 'dom f est l\'ensemble des x pour lesquels f(x) peut être calculé. Un dénominateur doit être $\\ne 0$, le radicande d\'une racine d\'indice pair doit être $\\ge 0$ ; une racine impaire ou une valeur absolue n\'impose aucune condition.' },
      ],
      blocks: [
        { kind: 'video', title: 'Étude complète d\'une fonction rationnelle : domaine, asymptotes, limites', youtubeId: 'j413TOzZQVM' },
        {
          kind: 'para',
          text:
            'Étudier complètement une fonction rationnelle, c\'est refaire, dans l\'ordre, **tout** ' +
            'le travail des points précédents sur une même fonction.',
        },
        {
          kind: 'methode',
          label: 'Méthode — la démarche complète, dans l\'ordre',
          items: [
            '**Domaine** — exclus les valeurs qui annulent le dénominateur.',
            'Pour chaque valeur exclue, vérifie si le numérateur s\'annule **aussi** à ce point. Si ' +
              'non, c\'est une vraie asymptote verticale. Si oui, simplifie, puis calcule la limite : ' +
              'finie, c\'est un « point vide » ; infinie, c\'est une vraie asymptote verticale.',
            'Compare les degrés du numérateur et du dénominateur. Tu sais alors ce qui se passe à ' +
              'l\'infini : asymptote horizontale, oblique, ou aucune.',
            'Calcule les limites à **chaque** borne du domaine : en chaque asymptote verticale, des ' +
              'deux côtés, et en ±∞.',
            'S\'il y a une asymptote horizontale ou oblique, cherche si la courbe la **recoupe**. Résous ' +
              '$f(x)=ax+b$ : autrement dit, « le reste de la division euclidienne vaut 0 ».',
            '**Synthétiser** : domaine, équations de toutes les asymptotes, tableau des limites.',
          ],
        },
        {
          kind: 'application',
          titre: 'Prévoir la vitesse maximale d\'une enzyme',
          illustrations: [
            {
              kind: 'curvePlot',
              curves: [{ fn: (S) => (10 * S) / (2 + S), tone: 'accent' }],
              xMin: 0,
              xMax: 30,
              xTicks: [2, 10, 20, 30],
              yTicks: [5, 10],
              fixedYRange: { min: 0, max: 12 },
              horizontalAsymptotes: [{ y: 10, label: 'v=v_{max}=10' }],
              points: [{ x: 2, y: 5, label: 'v(K)=5', tone: 'good', labelPos: 'right' }],
              xAxisLabel: 'S (mmol/L)',
              yAxisLabel: 'v (µmol/min)',
              caption:
                'Modèle de Michaelis–Menten $v(S)=\\dfrac{10S}{2+S}$ ($v_{max}=10$ µmol/min, $K=2$ mmol/L). ' +
                'La vitesse monte vers $v_{max}$ sans l\'atteindre. Pour $S=K=2$, elle vaut exactement ' +
                'la moitié : $5$ µmol/min.',
            },
          ],
          text:
            'Une **enzyme** accélère une réaction chimique dans une cellule. Plus il y a de substance à ' +
            'transformer (concentration $S$), plus la réaction va vite. Mais pas sans fin : l\'enzyme ' +
            'sature, elle ne peut pas aller plus vite. En 1913, **Leonor Michaelis** et **Maud Menten** proposent le modèle ' +
            '$v(S)=\\dfrac{v_{max}\\cdot S}{K+S}$. C\'est une vraie fonction rationnelle, et son étude complète ' +
            'suit la démarche de ce point. Domaine : $S\\geq 0$, car c\'est une concentration. La valeur exclue ' +
            '$S=-K$ est donc hors du contexte. Les degrés sont égaux : l\'asymptote horizontale est $v=v_{max}$, la vitesse ' +
            'maximale. La division euclidienne donne $v(S)=v_{max}-\\dfrac{v_{max}\\cdot K}{K+S}$. C\'est la forme ' +
            '$b+\\dfrac{a}{x+p}$ avec $a<0$ : la vitesse monte et reste toujours sous $v_{max}$. Et le sens ' +
            'concret de $K$ ? On a $v(K)=\\dfrac{v_{max}\\cdot K}{2K}=\\dfrac{v_{max}}{2}$ : c\'est la concentration qui ' +
            'donne la **demi-vitesse**. Les biochimistes mesurent quelques vitesses et en déduisent ' +
            '$v_{max}$ et $K$. Ils comparent ainsi l\'efficacité des enzymes, ou des médicaments qui les bloquent.',
          domaines: ['Biochimie', 'Chimie'],
        },
        {
          kind: 'exemple',
          badge: 'étude complète d\'une fonction rationnelle',
          formula: '$f(x) = \\dfrac{x^2-2x-3}{x-1}$. Mène l\'étude complète de f.',
          steps: [
            { tag: 'domaine — annuler le dénominateur', text: '$x-1=0 \\iff x=1$, donc domaine $= \\mathbb{R}\\setminus\\{1\\}$' },
            { tag: 'point vide ou vraie asymptote ? — évaluer le numérateur en x=1', text: 'En $x=1$, le numérateur vaut $1^2-2\\cdot 1-3=-4\\neq 0$ → $x=1$ est une **vraie** asymptote verticale, pas un point vide' },
            { tag: 'comparaison des degrés', text: 'deg(numérateur)=2, deg(dénominateur)=1, soit exactement 1 de plus → asymptote **oblique**' },
            {
              tag: 'division euclidienne — x²−2x−3 par x−1',
              text: '$x^2-2x-3 = (x-1)(x-1) - 4 \\implies f(x) = (x-1) - \\dfrac{4}{x-1}$',
            },
            { tag: 'asymptote oblique', text: '$y = x-1$' },
            {
              tag: 'limites en x=1 — signe du dénominateur de chaque côté (tableau de signes ci-dessous)',
              text:
                'Le numérateur tend vers $-4$. Le dénominateur $x-1$ est négatif à gauche de 1 et positif à ' +
                'droite. Donc $\\displaystyle\\lim_{x \\to 1^-} f(x) = \\dfrac{-4}{0^-} = +\\infty$ et ' +
                '$\\displaystyle\\lim_{x \\to 1^+} f(x) = \\dfrac{-4}{0^+} = -\\infty$. Vérification : ' +
                '$f(0{,}9) = \\dfrac{-3{,}99}{-0{,}1} = 39{,}9$ et $f(1{,}1) = \\dfrac{-3{,}99}{0{,}1} = -39{,}9$.',
            },
            {
              tag: 'limites aux bornes infinies — la courbe suit l\'asymptote',
              text: '$\\displaystyle\\lim_{x \\to -\\infty} f(x) = -\\infty$ et $\\displaystyle\\lim_{x \\to +\\infty} f(x) = +\\infty$ (le terme x−1 domine)',
            },
          ],
          result: {
            tag: 'synthèse complète',
            text:
              'Domaine : $\\mathbb{R}\\setminus\\{1\\}$. Asymptote verticale : x=1 (+∞ à gauche, −∞ à droite). ' +
              'Asymptote oblique : y=x−1. Limites aux bornes infinies : −∞ en −∞, +∞ en +∞.',
          },
          illustration: {
            kind: 'curvePlot',
            curves: [
              { fn: (x) => (x * x - 2 * x - 3) / (x - 1), tone: 'accent', xMin: -4, xMax: 0.85 },
              { fn: (x) => (x * x - 2 * x - 3) / (x - 1), tone: 'accent', xMin: 1.15, xMax: 8 },
            ],
            xMin: -4,
            xMax: 8,
            xTicks: [1],
            fixedYRange: { min: -8, max: 10 },
            verticalAsymptotes: [{ x: 1, label: 'x=1' }],
            obliqueAsymptotes: [{ a: 1, b: -1, label: 'y=x−1' }],
            textLabels: [
              { x: -0.3, y: 8.8, text: '+∞', tone: 'faint', anchor: 'end' },
              { x: 1.45, y: -7, text: '−∞', tone: 'faint', anchor: 'start' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: 'f(x)',
            caption: '$f(x)=\\dfrac{x^2-2x-3}{x-1}$ — asymptote verticale $x=1$ ($+\\infty$ à gauche, $-\\infty$ à droite) et asymptote oblique $y=x-1$',
          },
        },
        {
          kind: 'signTable',
          caption: 'Signe de f(x) = (x² − 2x − 3) / (x − 1) = (x + 1)(x − 3) / (x − 1) — la double barre marque la valeur exclue x = 1',
          rows: [
            {
              label: 'x',
              cells: [
                { text: '−∞', tone: 'plain' },
                { text: '', tone: 'plain' },
                { text: '−1', tone: 'plain' },
                { text: '', tone: 'plain' },
                { text: '1', tone: 'plain' },
                { text: '', tone: 'plain' },
                { text: '3', tone: 'plain' },
                { text: '', tone: 'plain' },
                { text: '+∞', tone: 'plain' },
              ],
            },
            {
              label: 'x² − 2x − 3',
              cells: [
                { text: '', tone: 'plain' },
                { text: '+', tone: 'pos' },
                { text: '0', tone: 'zero' },
                { text: '−', tone: 'neg' },
                { text: '−', tone: 'neg' },
                { text: '−', tone: 'neg' },
                { text: '0', tone: 'zero' },
                { text: '+', tone: 'pos' },
                { text: '', tone: 'plain' },
              ],
            },
            {
              label: 'x − 1',
              cells: [
                { text: '', tone: 'plain' },
                { text: '−', tone: 'neg' },
                { text: '−', tone: 'neg' },
                { text: '−', tone: 'neg' },
                { text: '0', tone: 'zero' },
                { text: '+', tone: 'pos' },
                { text: '+', tone: 'pos' },
                { text: '+', tone: 'pos' },
                { text: '', tone: 'plain' },
              ],
            },
            {
              label: 'quotient',
              cells: [
                { text: '', tone: 'plain' },
                { text: '−', tone: 'neg' },
                { text: '0', tone: 'zero' },
                { text: '+', tone: 'pos' },
                { text: '‖', tone: 'indef' },
                { text: '−', tone: 'neg' },
                { text: '0', tone: 'zero' },
                { text: '+', tone: 'pos' },
                { text: '', tone: 'plain' },
              ],
            },
          ],
        },
        {
          kind: 'exemple',
          badge: 'étude complète avec un point vide et une asymptote verticale',
          formula: '$f(x) = \\dfrac{x^2-1}{x^2-3x+2}$. Mène l\'étude complète de f.',
          steps: [
            { tag: 'domaine — factoriser le dénominateur', text: '$x^2-3x+2 = (x-1)(x-2)$ s\'annule en $1$ et en $2$ : domaine $= \\mathbb{R}\\setminus\\{1\\,;2\\}$' },
            {
              tag: 'en x=1 — le numérateur s\'annule aussi',
              text: '$1^2-1=0$ : forme $\\dfrac{0}{0}$. $x^2-1=(x-1)(x+1)$, donc pour $x\\neq 1$ : $f(x)=\\dfrac{(x-1)(x+1)}{(x-1)(x-2)}=\\dfrac{x+1}{x-2}$, et $\\displaystyle\\lim_{x \\to 1} f(x) = \\dfrac{2}{-1} = -2$ → **point vide** $(1\\,;-2)$',
            },
            {
              tag: 'en x=2 — le numérateur ne s\'annule pas',
              text: 'Numérateur $2^2-1=3\\neq 0$ : vraie asymptote verticale. Avec $\\dfrac{x+1}{x-2}$ : $\\displaystyle\\lim_{x \\to 2^-} f(x) = \\dfrac{3}{0^-} = -\\infty$ et $\\displaystyle\\lim_{x \\to 2^+} f(x) = \\dfrac{3}{0^+} = +\\infty$',
            },
            { tag: 'comparaison des degrés — degrés égaux', text: 'asymptote horizontale $y=\\dfrac{1}{1}=1$, donc $\\displaystyle\\lim_{x \\to \\pm\\infty} f(x) = 1$' },
            {
              tag: 'la courbe recoupe-t-elle y=1 ?',
              text: '$\\dfrac{x+1}{x-2} = 1+\\dfrac{3}{x-2}$ (division euclidienne) : le reste $3$ ne s\'annule jamais. Autrement dit, $x+1=x-2$ donnerait $1=-2$, impossible : jamais de recoupement',
            },
          ],
          result: {
            tag: 'synthèse complète',
            text:
              'Domaine $\\mathbb{R}\\setminus\\{1\\,;2\\}$. En $x=1$ : point vide $(1\\,;-2)$, pas d\'asymptote. ' +
              'Asymptote verticale $x=2$ ($-\\infty$ à gauche, $+\\infty$ à droite). Asymptote horizontale ' +
              '$y=1$ en $\\pm\\infty$, jamais recoupée : la courbe est au-dessus pour $x>2$ et en dessous pour $x<2$.',
          },
          illustration: {
            kind: 'curvePlot',
            curves: [
              { fn: (x) => (x + 1) / (x - 2), tone: 'accent', xMin: -6, xMax: 1.6 },
              { fn: (x) => (x + 1) / (x - 2), tone: 'accent', xMin: 2.4, xMax: 8 },
            ],
            xMin: -6,
            xMax: 8,
            xTicks: [1, 2],
            fixedYRange: { min: -6, max: 8 },
            verticalAsymptotes: [{ x: 2, label: 'x=2' }],
            horizontalAsymptotes: [{ y: 1, label: 'y=1' }],
            points: [{ x: 1, y: -2, label: '', tone: 'good', style: 'open' }],
            textLabels: [{ x: 0.2, y: -4.3, text: '(1;−2)', tone: 'good', anchor: 'end' }],
            xAxisLabel: 'x',
            yAxisLabel: 'f(x)',
            caption:
              '$f(x)=\\dfrac{x^2-1}{x^2-3x+2}$ : c\'est la courbe de $\\dfrac{x+1}{x-2}$, avec un point vide en ' +
              '$(1\\,;-2)$. Elle a une asymptote verticale $x=2$ et une asymptote horizontale $y=1$, jamais traversée',
          },
        },
        {
          kind: 'attention',
          label: 'Une courbe peut croiser son asymptote horizontale ou oblique',
          text:
            'Une asymptote horizontale ou oblique décrit ce qui se passe aux **extrémités** ($x \\to \\pm\\infty$). ' +
            'Rien n\'interdit à la courbe de la traverser ailleurs, une ou plusieurs fois. Seule une ' +
            'asymptote verticale $x=a$ n\'est jamais traversée par une fonction rationnelle, puisque ' +
            '$a$ est exclu du domaine.',
        },
        {
          kind: 'exemple',
          badge: 'recoupement — la courbe croise son asymptote horizontale',
          formula: '$f(x) = \\dfrac{x^2+x}{x^2+1}$. Détermine son asymptote horizontale, puis le point où la courbe la recoupe.',
          steps: [
            { tag: 'domaine', text: '$x^2+1 > 0$ pour tout $x$ : domaine $= \\mathbb{R}$, aucune asymptote verticale' },
            { tag: 'degrés égaux — rapport des coefficients dominants', text: 'asymptote horizontale $y = \\dfrac{1}{1} = 1$' },
            { tag: 'division euclidienne — isoler le reste', text: '$x^2+x = 1\\cdot(x^2+1) + (x-1) \\implies f(x) = 1 + \\dfrac{x-1}{x^2+1}$' },
            { tag: 'recoupement — le reste s\'annule', text: '$f(x) = 1 \\iff \\dfrac{x-1}{x^2+1} = 0 \\iff x = 1$, et $f(1) = 1$' },
          ],
          result: {
            tag: 'conclusion',
            text:
              'La courbe recoupe son asymptote $y=1$ au point $(1\\,;1)$. Elle est au-dessus pour $x>1$ ' +
              '(reste positif), en dessous pour $x<1$ (reste négatif). Elle s\'en rapproche quand même ' +
              'en $-\\infty$ comme en $+\\infty$.',
          },
          illustration: {
            kind: 'curvePlot',
            curves: [{ fn: (x) => (x * x + x) / (x * x + 1), tone: 'accent' }],
            xMin: -8,
            xMax: 8,
            xTicks: [1],
            fixedYRange: { min: -0.6, max: 1.6 },
            horizontalAsymptotes: [{ y: 1, label: 'y=1' }],
            points: [{ x: 1, y: 1, label: '(1;1)', tone: 'good', style: 'filled', labelPos: 'above' }],
            xAxisLabel: 'x',
            yAxisLabel: 'f(x)',
            caption: '$f(x)=\\dfrac{x^2+x}{x^2+1}$ : la courbe croise son asymptote $y=1$ en $(1\\,;1)$. Puis elle s\'en rapproche aux deux extrémités',
          },
        },
        {
          kind: 'atelier',
          tag: 'recoupement-widget',
          label: 'Manipule toi-même — où la courbe recoupe-t-elle son asymptote ?',
          caption:
            'Règle $p$ et $q$ dans $\\dfrac{x^2 + px + q}{x^2 + 1}$. L\'asymptote reste $y = 1$. La courbe la recoupe ' +
            'là où le reste $\\dfrac{px + q - 1}{x^2 + 1}$ s\'annule. Avec $p = 0$, plus aucun recoupement, ' +
            'sauf si $q = 1$ : la fonction vaut alors 1 partout.',
        },
        {
          kind: 'exemple',
          badge: 'construction inverse — une fonction à partir de ses asymptotes',
          formula:
            'Trouve une fonction rationnelle dont le graphique a l\'asymptote verticale $x=2$ et ' +
            'l\'asymptote horizontale $y=3$. Puis trouves-en une autre, avec l\'asymptote verticale $x=-1$ et ' +
            'l\'asymptote oblique $y=2x+1$.',
          steps: [
            {
              tag: 'l\'idée — asymptote + un terme qui diverge en r et s\'éteint à l\'infini',
              text: 'Le terme $\\dfrac{1}{x-r}$ part vers $\\pm\\infty$ en $x=r$ et tend vers $0$ en $\\pm\\infty$. On l\'ajoute à l\'équation de l\'asymptote voulue.',
            },
            { tag: 'premier cas — AV x=2, AH y=3', text: '$f(x) = 3+\\dfrac{1}{x-2} = \\dfrac{3x-5}{x-2}$' },
            { tag: 'vérification', text: 'numérateur en $2$ : $3\\cdot 2-5 = 1 \\neq 0$ → vraie asymptote $x=2$ ; degrés égaux, rapport $\\dfrac{3}{1}$ → $y=3$' },
            { tag: 'second cas — AV x=−1, AO y=2x+1', text: '$g(x) = 2x+1+\\dfrac{1}{x+1} = \\dfrac{2x^2+3x+2}{x+1}$ (numérateur en $-1$ : $2-3+2 = 1 \\neq 0$)' },
          ],
          result: {
            tag: 'à retenir',
            text:
              '$f(x) = ax+b+\\dfrac{1}{x-r}$ a pour asymptotes $x=r$ et $y=ax+b$ (horizontale si ' +
              '$a=0$). La réponse n\'est pas unique : $3+\\dfrac{5}{x-2}$ convient aussi.',
          },
        },
        {
          kind: 'illustrationGroup',
          items: [
            {
              kind: 'curvePlot',
              curves: [
                { fn: (x) => 3 + 1 / (x - 2), tone: 'accent', xMin: -6, xMax: 1.9 },
                { fn: (x) => 3 + 1 / (x - 2), tone: 'accent', xMin: 2.1, xMax: 10 },
              ],
              xMin: -6,
              xMax: 10,
              xTicks: [2],
              fixedYRange: { min: -4, max: 10 },
              verticalAsymptotes: [{ x: 2, label: 'x=2' }],
              horizontalAsymptotes: [{ y: 3, label: 'y=3' }],
              xAxisLabel: 'x',
              yAxisLabel: 'f(x)',
              caption: '$f(x)=3+\\dfrac{1}{x-2}$ — asymptotes $x=2$ et $y=3$',
            },
            {
              kind: 'curvePlot',
              curves: [
                { fn: (x) => 2 * x + 1 + 1 / (x + 1), tone: 'accent', xMin: -5, xMax: -1.1 },
                { fn: (x) => 2 * x + 1 + 1 / (x + 1), tone: 'accent', xMin: -0.92, xMax: 4 },
              ],
              xMin: -5,
              xMax: 4,
              xTicks: [-1],
              fixedYRange: { min: -10, max: 10 },
              verticalAsymptotes: [{ x: -1, label: 'x=−1' }],
              obliqueAsymptotes: [{ a: 2, b: 1, label: 'y=2x+1' }],
              xAxisLabel: 'x',
              yAxisLabel: 'g(x)',
              caption: '$g(x)=2x+1+\\dfrac{1}{x+1}$ — asymptotes $x=-1$ et $y=2x+1$',
            },
          ],
        },
        {
          kind: 'piege',
          label: 'Un point vide n\'est pas une asymptote verticale',
          text:
            'Si le numérateur s\'annule **aussi** à la valeur exclue, le facteur commun se simplifie. Si la ' +
            'limite devient **finie**, c\'est un simple trou dans la courbe, invisible sur un graphique à ' +
            'l\'échelle normale. Ce n\'est jamais un vrai départ vers l\'infini. Mais le facteur peut rester ' +
            'au dénominateur après la simplification : la limite est alors infinie, et c\'est bien une ' +
            'asymptote verticale (exemple au point [[#rationnelle-en-un-reel]]). Vérifie toujours le ' +
            'numérateur **avant** de conclure à une asymptote verticale : c\'est une étape à ne jamais sauter.',
        },
        {
          kind: 'astuce',
          label: 'Recouper le résultat par 2 méthodes indépendantes',
          text:
            'Fais comme pour l\'asymptote oblique du point [[#calcul-asymptote-oblique]]. La division euclidienne ' +
            '**et** la méthode des limites ($a=\\lim f(x)/x$, $b=\\lim\\,[f(x)-ax]$) doivent toujours donner ' +
            '**la même** droite. C\'est un bon moyen de repérer une erreur de calcul avant de conclure.',
        },
        {
          kind: 'entrainement',
          title: 'Étude complète',
          generatorId: '5gen24',
          description: [
            'Mène l\'étude complète d\'une fonction rationnelle : domaine, point vide ou vraie ' +
              'asymptote verticale, limites de chaque côté. Trouve aussi l\'asymptote horizontale ou ' +
              'oblique (coefficients a et b). S\'il y en a un, donne le point où la courbe recoupe son ' +
              'asymptote. Variante bonus : construire une fonction à partir de ses asymptotes.',
          ],
          chantier: '5e-4h',
          whereLabel: '5e (4h) → « 24. Étude complète »',
        },
        {
          kind: 'methode',
          label: 'Méthode — retrouver une fonction à partir de ses asymptotes et d\'un point',
          items: [
            'Pour $f(x)=\\dfrac{ax+b}{x+d}$ : l\'asymptote verticale $x=-d$ donne $d$, car le dénominateur s\'y annule. L\'asymptote horizontale $y=a$ donne $a$ (rapport des coefficients dominants).',
            'Pour $f(x)=ax+b+\\dfrac{c}{x-p}$ : l\'asymptote oblique $y=ax+b$ donne $a$ et $b$ ; l\'asymptote verticale $x=p$ donne $p$.',
            'La dernière inconnue se trouve avec le **point** du graphe. Remplace $x$ et $f(x)$ par ses coordonnées, puis résous l\'équation du premier degré obtenue.',
            'Vérifie : la limite en la valeur exclue doit être infinie (numérateur non nul). La fonction doit aussi passer par le point.',
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — deux asymptotes et un point',
          blocks: [
            { kind: 'para', text: 'Une fonction $f(x)=\\dfrac{ax+b}{x+d}$ a pour asymptotes $x=2$ et $y=3$, et sa courbe passe par $A(0\\,;1)$. Retrouve $f(x)$.' },
            { kind: 'para', text: '**Asymptote verticale.** Le dénominateur s\'annule en $x=2$ : $2+d=0$, donc $d=-2$.' },
            { kind: 'para', text: '**Asymptote horizontale.** En $\\pm\\infty$, $f(x)\\to\\dfrac{a}{1}=a$ : donc $a=3$.' },
            { kind: 'para', text: '**Point.** $f(0)=\\dfrac{b}{-2}=1$, donc $b=-2$ et $f(x)=\\dfrac{3x-2}{x-2}$.' },
            { kind: 'para', text: '**Vérification.** En $x=2$, le numérateur vaut $3\\cdot 2-2=4\\neq 0$ : $\\lim\\limits_{x\\to 2^+}f(x)=+\\infty$, l\'asymptote verticale est bien $x=2$ ; et $f(0)=\\dfrac{-2}{-2}=1$.' },
            { kind: 'para', text: '**Avec une asymptote oblique.** Si $f(x)=ax+b+\\dfrac{c}{x-p}$ a pour asymptotes $y=2x-1$ et $x=1$, et passe par $(2\\,;6)$ : $a=2$, $b=-1$ et $p=1$. Puis $2\\cdot 2-1+\\dfrac{c}{1}=6$, donc $c=3$ et $f(x)=2x-1+\\dfrac{3}{x-1}$.' },
            {
              kind: 'illustration',
              illustration: {
                kind: 'curvePlot',
                curves: [
                  { fn: (x) => (3 * x - 2) / (x - 2), tone: 'accent', xMax: 1.85 },
                  { fn: (x) => (3 * x - 2) / (x - 2), tone: 'accent', xMin: 2.15 },
                ],
                xMin: -6,
                xMax: 8,
                xTicks: [2],
                fixedYRange: { min: -6, max: 12 },
                verticalAsymptotes: [{ x: 2, label: 'x=2' }],
                horizontalAsymptotes: [{ y: 3, label: 'y=3' }],
                points: [{ x: 0, y: 1, label: 'A', tone: 'good' }],
                xAxisLabel: 'x',
                yAxisLabel: 'f(x)',
                caption: '$f(x)=\\dfrac{3x-2}{x-2}$ : asymptotes $x=2$ et $y=3$, courbe passant par $A(0\\,;1)$',
              },
            },
          ],
        },
        {
          kind: 'entrainement',
          title: 'Retrouver une fonction à partir de ses asymptotes',
          generatorId: '5gen65',
          chantier: '5e-4h',
          description: [
            'La forme est donnée : (ax + b) / (x + d) ou ax + b + c / (x − p). On donne aussi ses asymptotes et un point du graphe, ou un graphique complet à lire. Traduis chaque asymptote en condition. Utilise le point pour trouver la dernière inconnue. Écris f(x), puis vérifie l’asymptote verticale par une limite.',
          ],
          whereLabel: '5e (4h) → « 65. Retrouver une fonction à partir de ses asymptotes »',
        },
        {
          kind: 'entrainement',
          title: 'Détective d’erreurs : limites',
          generatorId: '5gen67',
          chantier: '5e-4h',
          description: [
            'La résolution d’un élève contient une seule ligne fausse. L’erreur peut être « ∞⁄∞ = 1 », « ∞ − ∞ = 0 », un signe de 0⁺ ou 0⁻ faux, ou une simplification interdite. Ou bien : √(x²) = x en −∞, degrés mal comparés, asymptote oblique prise pour une horizontale, limite à gauche ou à droite oubliée. Trouve la ligne, nomme l’erreur, puis corrige la résolution.',
          ],
          whereLabel: '5e (4h) → « 67. Détective d’erreurs : limites »',
        },
      ],
    },
  ],

  lexique: lexiqueLimitesAsymptotes,

  formulaire: {
    groups: [
      {
        title: 'Limites de référence',
        formulas: [
          { text: '$\\lim_{x\\to+\\infty} x^n = +\\infty$', condition: 'en −∞ : +∞ si n pair, −∞ si n impair' },
          { text: '$\\lim_{x\\to\\pm\\infty} 1/x = 0$' },
          { text: '$\\lim_{x\\to 0^+} 1/x = +\\infty \\quad \\lim_{x\\to 0^-} 1/x = -\\infty$' },
        ],
      },
      {
        title: 'Formes indéterminées',
        formulas: [
          { text: '$\\dfrac{0}{0}$ — factoriser le facteur commun, puis simplifier' },
          { text: '$\\dfrac{\\infty}{\\infty}$ — mettre en évidence le terme de plus haut degré, au numérateur et au dénominateur' },
          { text: '∞−∞ — terme dominant (polynômes) ou expression conjuguée (racines)' },
        ],
      },
      {
        title: 'Définir une asymptote',
        formulas: [
          { text: 'AV : $x=a$', condition: '$\\lim_{x\\to a^-} f(x)=\\pm\\infty$ ou $\\lim_{x\\to a^+} f(x)=\\pm\\infty$' },
          { text: 'AH : $y=b$', condition: '$\\lim_{x\\to\\pm\\infty} f(x)=b$' },
          { text: 'AO : $y=ax+b$', condition: '$\\lim_{x\\to\\pm\\infty} [f(x)-(ax+b)]=0$' },
        ],
      },
      {
        title: 'Asymptote oblique — calcul de a et b',
        formulas: [
          { text: '$a = \\lim_{x\\to\\pm\\infty} \\dfrac{f(x)}{x}$' },
          { text: '$b = \\lim_{x\\to\\pm\\infty} [f(x)-ax]$' },
          { text: "le reste de la division euclidienne ne fait jamais partie de l'asymptote" },
        ],
      },
      {
        title: 'Contexte, recoupement, construction',
        formulas: [
          { text: '$f(x)=\\dfrac{bx+q}{x+p} = b+\\dfrac{a}{x+p}$', condition: 'division euclidienne : AH y=b ; avec p>0, régression si a>0, croissance si a<0' },
          { text: 'recoupement : $f(x)=ax+b$', condition: 'là où le reste de la division euclidienne s\'annule' },
          { text: '$f(x)=ax+b+\\dfrac{1}{x-r}$', condition: 'asymptotes x=r et y=ax+b' },
        ],
      },
      {
        title: 'Degré ↔ asymptote (N⁄D rationnelle)',
        formulas: [
          { text: 'deg(N) < deg(D)', condition: '$y=0$' },
          { text: 'deg(N) = deg(D)', condition: 'AH, $b$ = rapport des coefficients dominants' },
          { text: 'deg(N) = deg(D)+1', condition: 'asymptote oblique' },
          { text: 'deg(N) ≥ deg(D)+2', condition: 'aucune asymptote de cette forme' },
        ],
      },
    ],
  },

  recap: {
    items: [
      '**Bornes et limites** — on calcule une limite en une borne du domaine ou en un point du domaine. ' +
        '$\\lim\\limits_{x \\to a} f(x)=L$ : plus $x$ se rapproche de $a$, plus $f(x)$ se rapproche de $L$. Si la ' +
        'limite à gauche et la limite à droite sont différentes, la limite n\'existe pas. En $\\pm\\infty$, la limite ' +
        'peut être un nombre $b$ (asymptote horizontale $y=b$), $+\\infty$ ou $-\\infty$.',
      '**Limites et formes indéterminées** — $\\dfrac{0}{0}$ se résout par factorisation, puis ' +
        'simplification. Elle peut révéler un point vide, invisible sur le graphique. ' +
        'Avec des polynômes, $\\dfrac{\\infty}{\\infty}$ et $\\infty-\\infty$ : mets en évidence le terme ' +
        'de plus haut degré. Avec des racines carrées, $\\infty-\\infty$ : multiplie par l\'expression conjuguée. ' +
        'Repère toujours la forme **avant** de choisir la technique. Dans les cas déterminés, le tableau ' +
        'des opérations (somme, produit, quotient) donne le résultat direct. Même si $f(a)$ est définie, ' +
        '$\\lim\\limits_{x \\to a} f(x)$ n\'existe pas forcément : c\'est le cas d\'un saut.',
      '**Polynômes et fonctions rationnelles** — en $\\pm\\infty$, un polynôme a la limite de son terme de plus haut ' +
        'degré. Pour une fonction rationnelle en $a$, remplace $x$ par $a$. Devant $\\dfrac{k}{0}$ avec $k \\neq 0$, la ' +
        'limite est infinie : lis son signe de chaque côté. Devant $\\dfrac{0}{0}$, factorise, simplifie, puis recommence.',
      '**Asymptotes verticales et horizontales** — $x=a$ est une asymptote verticale si la limite en $a$ est infinie, ' +
        'après simplification. Si elle est finie, c\'est un point vide. Un polynôme de degré $2$ ou plus n\'a aucune asymptote.',
      '**Asymptote oblique** — $y=ax+b$, avec $a=\\lim \\dfrac{f(x)}{x}$ puis $b=\\lim\\,[f(x)-ax]$. ' +
        'Cela revient à la division euclidienne $N=D\\times(ax+b)+\\text{reste}$. Le reste ne fait ' +
        '**jamais** partie de l\'équation de l\'asymptote. Il y a une asymptote horizontale dès que ' +
        '$\\deg(N)\\leq\\deg(D)$ ($y=0$ si le degré du numérateur est plus petit). Une oblique non horizontale existe ' +
        'seulement si $\\deg(N)=\\deg(D)+1$, exactement.',
      '**Lecture graphique** — asymptote verticale : la courbe part vers $\\pm\\infty$ d\'au moins un ' +
        'côté. Les signes peuvent être différents, et de l\'autre côté une limite finie est possible. ' +
        'Asymptote horizontale : une droite plate rejointe aux extrémités, parfois différente en ' +
        '$-\\infty$ et en $+\\infty$. Asymptote oblique : une droite penchée rejointe aux extrémités.',
      '**Limites en contexte** — le comportement à long terme d\'un phénomène réel se traduit par ' +
        'une limite en $+\\infty$. Une asymptote horizontale, c\'est un plafond ou un plancher ' +
        'théorique. Écris $f(x)=b+\\dfrac{a}{x+p}$ (avec $p>0$) par division euclidienne. Tu obtiens à la ' +
        'fois la valeur à long terme $b$ et le sens : croissance si $a<0$, régression si $a>0$.',
      '**Étude complète** — domaine, puis point vide ou vraie asymptote verticale (test du ' +
        'numérateur). Ensuite les degrés (horizontale ou oblique), les limites à chaque borne, et la ' +
        'synthèse. Vérifie toujours le numérateur avant de conclure à une vraie ' +
        'asymptote verticale. Une courbe peut croiser son asymptote horizontale ou oblique, là ' +
        'où le reste de la division euclidienne s\'annule. À l\'inverse, tu sais construire ' +
        'une fonction à partir de ses asymptotes : $f(x)=ax+b+\\dfrac{1}{x-r}$.',
    ],
    checklist: {
      items: [
        'Ai-je bien identifié la forme (déterminée ou indéterminée, et laquelle) avant de me lancer dans le calcul ?',
        'Pour une asymptote oblique : ai-je bien vérifié $\\deg(N)=\\deg(D)+1$, et exclu le reste de ' +
          'l\'équation finale ?',
        'Pour une lecture graphique : ai-je vérifié séparément le signe de **chaque** côté d\'une asymptote verticale ?',
        'Pour une asymptote verticale : ai-je calculé la limite en la valeur exclue, après simplification ? Finie : c\'est un point vide ; infinie : c\'est une asymptote verticale.',
      ],
    },
    forward:
      'Ces mêmes techniques de limite (factorisation, terme dominant, comparaison de degrés) ' +
      'sont la base des dérivées ([[5e-4h/derivees-applications#definition-derivee]]). Tu y étudieras le taux de ' +
      'variation instantané d\'une fonction : la vitesse à laquelle elle change, à un instant précis. C\'est la dérivée.',
    entrainement: {
      kind: 'entrainement',
      title: 'Quiz vrai ou faux — tout le chapitre',
      generatorId: '5gen42',
      description: [
        'Il y a 9 thèmes de 35 affirmations chacun. D\'abord : reconnaissance et calcul, opérations et formes, ' +
          'gauche, droite et existence, asymptote oblique, lecture graphique. Puis : limites en contexte, ' +
          'étude complète, pièges classiques, transversal (tout le chapitre). Choisis un thème, réponds vrai ou ' +
          'faux : la justification est toujours révélée.',
      ],
      chantier: '5e-4h',
      whereLabel: '5e (4h) → « 42. Limites et asymptotes — quiz vrai/faux »',
    },
  },
}

