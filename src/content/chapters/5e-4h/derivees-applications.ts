import type { ChapterContent } from '../../types'
import { lexiqueDeriveesApplications } from '../../lexiques/5e-4h/derivees-applications'

const R = String.raw

// Redécoupage du 19/12/2026 (synthèses du manuel, 18 points) : `definition-derivee` est éclaté en deux points
// (`taux-moyen`, `derivee-en-un-point` principal) ; `tangentes` en deux (`tangente-equation` principal,
// `approximation-affine`) ; `fonction-derivee` en six (`taux-moyen`, `derivabilite` principal, `interpreter-derivee`,
// `derivees-de-reference`, `somme-produit-quotient`, `regle-chaine`) ; `signe-derivees` en trois (`derivabilite`,
// `sens-variation` principal, `concavite`). Les anciennes données sont traduites à la lecture
// (`src/lib/correspondancePoints.ts`, `anciensIds`, `origineBlocs`, `origineCartes`).
export const deriveesApplications: ChapterContent = {
  level: '5e (4h)',
  levelSlug: '5e-4h',
  chapterNumber: 5,
  title: 'Dérivées et applications',
  slug: 'derivees-applications',
  lede:
    'La **dérivée** d\'une fonction en un point, c\'est la pente exacte de sa courbe à cet endroit précis. Elle se calcule avec une limite : c\'est la suite directe des limites. Dans ce chapitre, tu pars de sa définition et tu t\'en sers pour tracer une tangente. Puis tu apprends à calculer n\'importe quelle dérivée avec des règles simples. Ensuite, tu étudies les variations et les extremums d\'une fonction. Tu mènes une étude complète, et tu lis tout ça directement sur un graphique. Pour finir : l\'optimisation, l\'économie et le mouvement.',

  sections: [
    {
      id: 'taux-moyen',
      number: 1,
      title: 'Taux de variation et sécante',
      kicker: 'variation de x et de y, taux moyen de variation, pente de la sécante',
      titreCourt: 'Taux de variation',
      partie: 'Le nombre dérivé et la tangente',
      essentiel: [
        R`Quand x passe de $a$ à $a+h$, la variation de x vaut $\Delta x = h$. Celle de y vaut $\Delta y = f(a+h)-f(a)$.`,
        R`Le taux moyen de variation est le quotient $\dfrac{\Delta y}{\Delta x} = \dfrac{f(a+h)-f(a)}{h}$. Sur le graphique, c'est la pente de la sécante.`,
      ],
      enTroisPhrases: [
        R`Un taux de variation dit de combien y change, en moyenne, quand x avance d'une unité.`,
        R`On divise la variation de y par la variation de x : $\dfrac{\Delta y}{\Delta x}$.`,
        R`Ce taux moyen est la pente de la sécante qui relie deux points de la courbe.`,
      ],
      origineCartes: [null, null, null],
      origineBlocs: [null, 'fonction-derivee:2', null, null, null, null, 'definition-derivee:16'],
      cartes: [
        { question: R`$f(x) = x^2$ : taux moyen de variation entre 1 et 3 ?`, reponse: R`$\dfrac{f(3)-f(1)}{3-1} = \dfrac{9-1}{2} = 4$.` },
        { question: R`Où est l'erreur ? « Entre les jours 6 et 9, les malades passent de 532 à 829 : le taux vaut 297. »`, reponse: R`297 est la variation $\Delta y$. Le taux divise par $\Delta x = 3$ : 99 malades par jour.` },
        { question: 'Que représente le taux moyen de variation sur le graphique de f ?', reponse: R`La pente de la sécante qui passe par $(a\,;f(a))$ et $(a+h\,;f(a+h))$.` },
      ],
      blocks: [
        {
          kind: 'para',
          text: R`Une fonction change de valeur quand x change. Pour mesurer ce changement entre deux points, on compare deux écarts : celui de x et celui de y.`,
        },
        {
          kind: 'intuition',
          label: 'Tu connais déjà ça',
          text:
            'Depuis la 4e, tu connais le taux d\'accroissement d\'une fonction du premier degré : le nombre m, la pente de la droite. Le nombre f′(a), c\'est la même idée, mais pour **n\'importe quelle** courbe, en un point précis. Le principe ne change pas. La seule nouveauté : la pente change maintenant d\'un point à l\'autre.',
        },
        {
          kind: 'definition',
          label: 'Variation et taux moyen de variation',
          items: [
            R`Quand x passe de $a$ à $b$, l'écart $b-a$ est la **variation de x**. On la note $\Delta x$ (on lit « delta x ») ou $h$.`,
            R`La variation de y qui lui correspond est $\Delta y = f(b)-f(a)$. Si $b = a+h$, on écrit $\Delta y = f(a+h)-f(a)$.`,
            R`Le **taux moyen de variation** de f entre $a$ et $a+h$ est le quotient $\dfrac{\Delta y}{\Delta x} = \dfrac{f(a+h)-f(a)}{h}$. On l'appelle aussi le taux d'accroissement.`,
            R`Sur le graphique, ce taux est la pente de la sécante : la droite qui passe par les points $A(a\,;f(a))$ et $B(a+h\,;f(a+h))$.`,
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'curvePlot',
            curves: [
              { fn: (x) => (x * x) / 2 - x + 1, tone: 'accent', xMax: 3.6 },
              { fn: (x) => x - 0.5, tone: 'good', xMin: 0.2, xMax: 3.7 },
              { fn: () => 0.5, tone: 'faint', xMin: 1, xMax: 3 },
              { fn: (x) => 0.5 + (x - 2.999) * 2000, tone: 'faint', xMin: 2.999, xMax: 3 },
            ],
            xMin: -0.6,
            xMax: 4,
            xTicks: [1, 3],
            fixedYRange: { min: -0.6, max: 4 },
            points: [
              { x: 1, y: 0.5, label: '', tone: 'accent' },
              { x: 3, y: 2.5, label: 'B', tone: 'accent', labelPos: 'right' },
            ],
            textLabels: [
              { x: 0.97, y: 0.78, text: 'A', tone: 'accent', anchor: 'middle' },
              { x: 2, y: 0.15, text: 'Δx = 2', tone: 'ink', anchor: 'middle' },
              { x: 3.15, y: 1.5, text: 'Δy = 2', tone: 'ink', anchor: 'start' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: 'f(x)',
            caption: R`$f(x)=\dfrac{x^2}{2}-x+1$. Entre A et B, $\Delta x = 2$ et $\Delta y = 2$ : le taux moyen vaut $\dfrac{2}{2} = 1$. C'est la pente de la sécante (AB), en vert.`,
          },
        },
        {
          kind: 'exemple',
          badge: 'des malades : même durée, taux moyens différents',
          formula: R`Pendant une épidémie, le nombre de malades vaut $N(t) = 18t^2-t^3+100$, où t est le temps en jours. Calcule la variation et le taux moyen de variation de N sur trois périodes de 3 jours : $[0\,;3]$, $[6\,;9]$ et $[12\,;15]$.`,
          steps: [
            { tag: 'valeurs de N', text: R`$N(0) = 100$ ; $N(3) = 235$ ; $N(6) = 532$ ; $N(9) = 829$ ; $N(12) = 964$ ; $N(15) = 775$` },
            { tag: 'sur [0 ; 3]', text: R`$\Delta N = 235-100 = 135$ malades, taux moyen $\dfrac{135}{3} = 45$ malades par jour` },
            { tag: 'sur [6 ; 9]', text: R`$\Delta N = 829-532 = 297$ malades, taux moyen $\dfrac{297}{3} = 99$ malades par jour` },
            { tag: 'sur [12 ; 15]', text: R`$\Delta N = 775-964 = -189$ malades, taux moyen $\dfrac{-189}{3} = -63$ malades par jour` },
          ],
          result: {
            tag: 'conclusion',
            text: R`Les trois périodes durent 3 jours, mais les taux moyens sont très différents. L'épidémie accélère, puis recule. Un taux négatif veut dire que le nombre de malades baisse.`,
          },
          illustration: {
            kind: 'curvePlot',
            curves: [
              { fn: (t) => 18 * t * t - t * t * t + 100, tone: 'accent', xMin: 0, xMax: 18 },
              { fn: (t) => 100 + 45 * t, tone: 'good', xMin: 0, xMax: 3 },
              { fn: (t) => 532 + 99 * (t - 6), tone: 'good', xMin: 6, xMax: 9 },
              { fn: (t) => 964 - 63 * (t - 12), tone: 'bad', xMin: 12, xMax: 15 },
            ],
            xMin: -0.8,
            xMax: 18.5,
            xTicks: [3, 6, 9, 12, 15],
            yTicks: [500, 1000],
            fixedYRange: { min: 0, max: 1100 },
            xAxisLabel: 't (jours)',
            yAxisLabel: 'N(t) (malades)',
            caption: R`Les trois sécantes : pentes 45 et 99 (en vert), puis $-63$ (en rouge). Plus la sécante est raide, plus le taux moyen est grand.`,
          },
        },
        {
          kind: 'astuce',
          label: 'Variation ou taux ?',
          text: R`La variation $\Delta y$ se compte dans l'unité de y : des malades. Le taux $\dfrac{\Delta y}{\Delta x}$ se compte en unité de y **par** unité de x : des malades par jour. Deux variations égales sur des durées différentes ne donnent donc pas le même taux.`,
        },
        {
          kind: 'application',
          titre: 'Radar fixe ou radar-tronçon ?',
          domaines: ['Sécurité routière', 'Physique'],
          text:
            'Un radar fixe mesure ta vitesse à un instant précis. ' +
            'C\'est presque la vitesse instantanée, le nombre dérivé de ta position. ' +
            'Un **radar-tronçon** fait autrement. Une caméra note l\'heure où tu entres sur un tronçon de route. ' +
            'Une autre caméra note l\'heure où tu en sors. L\'ordinateur divise la distance par la durée. ' +
            'Il calcule un taux d\'accroissement : la pente d\'une sécante, comme dans ce point. ' +
            'Par exemple, $5$ km en $2{,}5$ minutes, c\'est $\\dfrac{5}{2{,}5} = 2$ km par minute, soit $120$ km/h. ' +
            'Freiner juste devant une caméra ne sert à rien : c\'est la moyenne qui compte. ' +
            'Et si ta moyenne vaut $120$ km/h, ta vitesse a forcément atteint $120$ km/h au moins une fois. ' +
            'Sinon, tu serais resté tout le temps plus lent, et ta moyenne aussi.',
        },
      ],
    },
    {
      id: 'derivee-en-un-point',
      number: 2,
      title: "Calculer f′(a) par la définition",
      kicker: "taux d'accroissement, limite quand h→0, interprétation géométrique (pente de la tangente)",
      titreCourt: 'f′(a) par la définition',
      partie: 'Le nombre dérivé et la tangente',
      anciensIds: ['definition-derivee'],
      essentiel: [
        'Le taux d\'accroissement $\\dfrac{f(a+h)-f(a)}{h}$ est la pente de la sécante. Sa limite quand h tend vers 0 est le nombre dérivé $f\'(a) = \\lim\\limits_{h \\to 0} \\dfrac{f(a+h)-f(a)}{h}$. C\'est la pente de la tangente en a.',
        'Calcule f(a) et f(a+h), puis simplifie le taux par h. Fais ensuite tendre h vers 0 sur l\'expression **simplifiée**. Ne remplace jamais h par 0 avant : le taux brut vaut toujours $\\frac{0}{0}$.',
        'Pour une fraction, on réduit au même dénominateur ; pour une racine, on multiplie par l\'expression conjuguée.',
      ],
      enTroisPhrases: [
        'Le nombre dérivé $f\'(a)$ est la pente de la tangente à la courbe en $a$.',
        'On calcule la limite du taux $\\dfrac{f(a+h)-f(a)}{h}$ quand $h$ tend vers 0.',
        'Simplifie d\'abord par $h$ : remplacer $h$ par 0 trop tôt donne $\\frac{0}{0}$.',
      ],
      origineCartes: ['definition-derivee:0', 'definition-derivee:1', 'definition-derivee:2', 'definition-derivee:3'],
      origineBlocs: ['definition-derivee:0', 'definition-derivee:1', 'definition-derivee:2', 'definition-derivee:3', 'definition-derivee:4', 'definition-derivee:5', 'definition-derivee:6', 'definition-derivee:7', 'definition-derivee:8', 'definition-derivee:9', 'definition-derivee:10', 'definition-derivee:11', 'definition-derivee:12', 'definition-derivee:13', 'definition-derivee:14', 'definition-derivee:15'],
      cartes: [
        { question: 'Que représente $\\dfrac{f(a+h)-f(a)}{h}$ sur le graphique de f ?', reponse: 'La pente de la sécante qui relie les points $(a\\,;f(a))$ et $(a+h\\,;f(a+h))$.' },
        { question: '$f(x) = x^2-3$ : que vaut le taux d\'accroissement en 2, simplifié ?', reponse: '$4+h$ (pour $h \\neq 0$), donc $f\'(2) = 4$.' },
        { question: 'Où est l\'erreur ? « En $h = 0$, le taux d\'accroissement vaut $\\frac{0}{0}$, donc $f\'(2)$ n\'existe pas. »', reponse: '$\\frac{0}{0}$ est une forme indéterminée : on simplifie d\'abord par h, puis on passe à la limite.' },
        { question: '$f(x) = \\sqrt{x}$ : comment simplifier le taux d\'accroissement par h ?', reponse: 'On multiplie par l\'expression conjuguée $\\sqrt{x+h}+\\sqrt{x}$ : il reste $\\dfrac{1}{\\sqrt{x+h}+\\sqrt{x}}$.' },
      ],
      utilise: [
        { cible: '5e-4h/limites-asymptotes#limite-en-un-reel', poids: 'indispensable', rappel: '$\\lim\\limits_{x \\to a} f(x) = L$ : f(x) se rapproche d\'autant plus de L que x se rapproche de a. Si la limite à gauche et la limite à droite diffèrent, la limite en a n\'existe pas.' },
        { cible: '5e-4h/limites-asymptotes#operations-limites', poids: 'indispensable', rappel: 'Trois formes indéterminées : $\\dfrac{0}{0}$, on factorise et on simplifie ; $\\dfrac{\\infty}{\\infty}$, on met en évidence le terme de plus haut degré ; $\\infty-\\infty$, terme dominant ou expression conjuguée s\'il y a des racines.' },
      ],
      blocks: [
        { kind: 'video', title: 'Calculer f′(a) par la définition : taux d\'accroissement, sécante et tangente', youtubeId: 'H1pEUBMk200' },
        {
          kind: 'intuition',
          label: 'Pour visualiser',
          text:
            'Imagine que tu es en voiture. Ton compteur de vitesse affiche un nombre à **chaque instant**. Ce n\'est pas une moyenne sur tout le trajet, mais une valeur précise, là, maintenant. Une dérivée mesure exactement ça. Ce n\'est pas une vitesse moyenne entre deux points, mais la pente **exacte** de la courbe en un seul point. La pente dit à quel point la courbe monte ou descend. Le taux d\'accroissement ci-dessous, c\'est la vitesse moyenne du trajet. La dérivée f′(a), c\'est ce que ton compteur affiche à l\'instant a.',
        },
        {
          kind: 'rappel',
          label: 'Rappel — définition du nombre dérivé',
          items: [
            'Le **taux d\'accroissement** de f entre a et a+h, c\'est $\\dfrac{f(a+h)-f(a)}{h}$. C\'est la pente de la **sécante** : la droite qui relie les points (a;f(a)) et (a+h;f(a+h)). Fais tendre h vers 0, comme pour une limite ([[5e-4h/limites-asymptotes#limite-en-un-reel]]). « Tendre vers 0 », c\'est se rapprocher de 0 autant qu\'on veut, sans jamais l\'atteindre. La limite de ce taux, c\'est le **nombre dérivé** f′(a) : $f\'(a) = \\displaystyle\\lim_{h \\to 0} \\dfrac{f(a+h)-f(a)}{h}$.',
          ],
        },
        {
          kind: 'para',
          text:
            'Sur le dessin, que se passe-t-il quand h se rapproche de 0 ? Le point (a+h;f(a+h)) glisse le long de la courbe, de plus en plus près de (a;f(a)). La **sécante** tourne petit à petit autour de ce point. Elle finit par devenir la **tangente** en a : la droite qui frôle la courbe en ce point. Sa pente limite, c\'est exactement f′(a).',
        },
        {
          kind: 'exemple',
          badge: 'f′(a) par la définition, sur une fonction quadratique',
          formula: '$f(x) = x^2-3$, a = 2. Calcule f\'(2) par la définition.',
          steps: [
            { tag: 'f(2)', text: '$f(2) = 4-3 = 1$' },
            { tag: 'développer f(2+h)', text: '$f(2+h) = (2+h)^2-3 = 4+4h+h^2-3 = 1+4h+h^2$' },
            {
              tag: 'taux d\'accroissement, simplifié au maximum',
              text: '$\\dfrac{f(2+h)-f(2)}{h} = \\dfrac{(1+4h+h^2)-1}{h} = \\dfrac{4h+h^2}{h} = 4+h$ (valable pour h≠0)',
            },
          ],
          result: { tag: 'passer à la limite', text: '$f\'(2) = \\displaystyle\\lim_{h \\to 0} (4+h) = 4$' },
          illustration: {
            kind: 'curvePlot',
            curves: [
              { fn: (x) => x * x - 3, tone: 'accent', xMax: 3.31 },
              { fn: (x) => 1 + 5 * (x - 2), tone: 'faint', xMin: 1.6, xMax: 3.3 },
              { fn: (x) => 1 + 4.5 * (x - 2), tone: 'faint', xMin: 1.6, xMax: 2.9 },
              { fn: (x) => 1 + 4 * (x - 2), tone: 'good', xMin: 1, xMax: 3.4 },
            ],
            xMin: -0.3,
            xMax: 3.4,
            xTicks: [2],
            fixedYRange: { min: -3.5, max: 8 },
            points: [{ x: 2, y: 1, label: '', tone: 'accent' }],
            textLabels: [{ x: 1.85, y: 1.5, text: 'A(2;1)', tone: 'accent', anchor: 'end' }],
            xAxisLabel: 'x',
            yAxisLabel: 'f(x)',
            caption:
              '$f(x)=x^2-3$ — la sécante pour h=1 a une pente de 5, celle pour h=0,5 une pente de 4,5. ' +
              'Elles se rapprochent de la tangente en A, de pente f′(2)=4.',
          },
        },
        {
          kind: 'para',
          text:
            'Pour **voir** la limite se former, calcule ce taux pour des valeurs de h de plus en plus petites. Prends-les des deux côtés de 0. Ici, le taux simplifié vaut $4+h$ :',
        },
        {
          kind: 'featureTable',
          headers: ['h', 'taux d\'accroissement'],
          rows: [
            ['$1$', '$\\dfrac{f(3)-f(2)}{1} = 5$'],
            ['$0{,}1$', '$4{,}1$'],
            ['$0{,}01$', '$4{,}01$'],
            ['$-0{,}01$', '$3{,}99$'],
            ['$-0{,}1$', '$3{,}9$'],
          ],
        },
        {
          kind: 'para',
          text:
            'Les taux se rapprochent de 4 par au-dessus ($h > 0$) comme par en dessous ($h < 0$). C\'est exactement ce que veut dire $f\'(2) = 4$.',
        },
        {
          kind: 'atelier',
          tag: 'secante-tangente-widget',
          label: 'Manipule toi-même : de la sécante à la tangente',
          caption:
            'Fais tendre h vers 0, par la droite puis par la gauche. La sécante (AB) tourne autour de A et le taux d\'accroissement se stabilise. Le tableau garde les taux des valeurs repères. Coche la tangente pour voir la limite $f\'(a)$. Essaie aussi $x^3$, $\\dfrac{1}{x}$ et $\\sqrt{x}$.',
        },
        {
          kind: 'methode',
          label: 'Le squelette, valable pour toute fonction',
          items: [
            'Calcule $f(a)$. Écris $f(a+h)$ en fonction de h. Pour un polynôme (une somme de termes comme 3x², −x ou 5), développe-le. Pour une fraction, ne développe rien : tu réduiras au même dénominateur à l\'étape suivante.',
            'Forme le taux d\'accroissement $\\dfrac{f(a+h)-f(a)}{h}$, puis simplifie-le par h. Il est prêt quand plus aucun facteur h ne peut annuler le dénominateur. Un h peut rester ailleurs, comme dans $\\dfrac{-3}{1+h}$.',
            'Fais tendre h vers 0 sur l\'expression **simplifiée**. Tu obtiens f′(a).',
          ],
        },
        {
          kind: 'attention',
          label: 'Ne jamais remplacer h par 0 avant d\'avoir simplifié',
          text:
            'Le taux d\'accroissement brut $\\dfrac{f(a+h)-f(a)}{h}$ vaut toujours $\\frac{0}{0}$ en $h=0$. C\'est une forme indéterminée ([[5e-4h/limites-asymptotes#operations-limites]]) : telle quelle, elle ne permet pas de conclure. Il faut donc d\'abord **simplifier** par h, avant de faire tendre h vers 0. On factorise, ou on utilise l\'expression conjuguée pour une racine. Jamais l\'inverse !',
        },
        {
          kind: 'astuce',
          label: 'La même méthode, même avec une racine',
          text:
            'Pour $f(x)=\\sqrt{x}$, le taux d\'accroissement brut donne lui aussi la forme $\\frac{0}{0}$. Il se simplifie avec l\'expression conjuguée ([[5e-4h/limites-asymptotes#expression-conjuguee]]) : la même expression, avec un + au lieu du − devant la racine. La méthode générale ne change jamais. Seule la technique de simplification s\'adapte à la forme de f.',
        },
        {
          kind: 'exemple',
          badge: 'f′(a) par la définition, sur une fonction rationnelle',
          formula: '$f(x) = \\dfrac{2x+1}{x-1}$, a = 2. Calcule f\'(2) par la définition.',
          steps: [
            { tag: 'f(2) et f(2+h), sans développer', text: '$f(2) = \\dfrac{5}{1} = 5$ ; $f(2+h) = \\dfrac{2(2+h)+1}{(2+h)-1} = \\dfrac{5+2h}{1+h}$' },
            {
              tag: 'taux d\'accroissement — même dénominateur, puis simplifié par h',
              text: '$\\dfrac{f(2+h)-f(2)}{h} = \\dfrac{1}{h} \\cdot \\dfrac{5+2h-5(1+h)}{1+h} = \\dfrac{1}{h} \\cdot \\dfrac{-3h}{1+h} = \\dfrac{-3}{1+h}$ (valable pour h≠0)',
            },
          ],
          result: { tag: 'passer à la limite', text: '$f\'(2) = \\displaystyle\\lim_{h \\to 0} \\dfrac{-3}{1+h} = -3$' },
        },
        {
          kind: 'exemple',
          badge: 'f′(a) par la définition, avec une racine (expression conjuguée)',
          formula: '$f(x) = \\sqrt{x+5}$, a = 4. Calcule f′(4) par la définition.',
          steps: [
            { tag: 'f(4) et f(4+h)', text: '$f(4) = \\sqrt{9} = 3$ ; $f(4+h) = \\sqrt{9+h}$' },
            { tag: 'taux d\'accroissement — forme 0⁄0 : multiplier par l\'expression conjuguée', text: '$\\dfrac{\\sqrt{9+h}-3}{h}$ $= \\dfrac{(\\sqrt{9+h}-3)(\\sqrt{9+h}+3)}{h\\,(\\sqrt{9+h}+3)}$' },
            { tag: 'simplifier par h', text: '$= \\dfrac{(9+h)-9}{h\\,(\\sqrt{9+h}+3)} = \\dfrac{1}{\\sqrt{9+h}+3}$ (valable pour h≠0)' },
          ],
          result: { tag: 'passer à la limite', text: '$f\'(4) = \\displaystyle\\lim_{h \\to 0} \\dfrac{1}{\\sqrt{9+h}+3} = \\dfrac{1}{6}$. Contrôle par la règle de la chaîne (point [[#regle-chaine]]) : $f\'(x) = \\dfrac{1}{2\\sqrt{x+5}}$, donc $f\'(4) = \\dfrac{1}{6}$.' },
        },
        {
          kind: 'historique',
          titre: 'Le vrai premier inventeur de la dérivée ?',
          text:
            'Bien avant Newton et Leibniz, le juriste et mathématicien français **Pierre de Fermat** invente une méthode dans les années 1630. Il l\'appelle « adégalité » (adaequalitas). Elle sert à trouver le maximum ou le minimum d\'une courbe, et aussi sa tangente en un point. Son idée ressemble beaucoup à celle de ce point. Il compare la valeur de f en un point a à sa valeur en a+h, simplifie, puis fait disparaître h. Pourtant, il n\'a pas encore la notion précise de limite : elle n\'arrivera que deux siècles plus tard. Newton reconnaîtra plus tard s\'être inspiré de la méthode de Fermat. Beaucoup d\'historiens voient donc en Fermat celui qui a ouvert la voie du calcul différentiel, le calcul des dérivées. Il l\'a fait des dizaines d\'années avant que Newton et Leibniz ne lui donnent sa forme définitive.',
          image: {
            src: '/images/historique/fermat.jpg',
            alt: 'Portrait de Pierre de Fermat',
            caption: 'Pierre de Fermat (né en 1601 ou en 1607, mort en 1665), portrait anonyme du 17e siècle.',
          },
        },
        {
          kind: 'entrainement',
          title: 'Calculer f′(a) par la définition',
          generatorId: '5gen26',
          description: [
            'Calcule f(a) et f(a+h), simplifie le taux d\'accroissement, puis passe à la limite pour obtenir f′(a). Sur des fonctions du premier degré, du second degré et rationnelles (k⁄x, k⁄x², (mx + p) / (x − q)).',
          ],
          chantier: '5e-4h',
          whereLabel: '5e (4h) → « 26. Calculer f′(a) par la définition »',
        },
      ],
    },
    {
      id: 'tangente-equation',
      number: 3,
      title: 'Tangentes',
      kicker: 'y=f(a)+f′(a)(x−a) ; tangente horizontale ⟺ f′(a)=0 ; tangente vs sécante ; double tangence',
      titreCourt: 'Tangentes',
      partie: 'Le nombre dérivé et la tangente',
      anciensIds: ['tangentes'],
      essentiel: [
        'Tangente au point d\'abscisse a : $y = f(a) + f\'(a)(x-a)$ ; elle est horizontale exactement quand $f\'(a) = 0$.',
        'Près du point de contact, la tangente ne touche la courbe qu\'en ce point. Plus loin, elle peut la recouper. Une même droite peut même être tangente en deux points : c\'est une double tangence.',
      ],
      enTroisPhrases: [
        'La tangente touche la courbe en un point, avec la pente $f\'(a)$.',
        'Son équation au point d\'abscisse $a$ : $y = f(a) + f\'(a)(x-a)$.',
        'Elle est horizontale exactement quand $f\'(a) = 0$.',
      ],
      origineCartes: ['tangentes:0', 'tangentes:1', 'tangentes:2'],
      origineBlocs: ['tangentes:0', 'tangentes:1', 'tangentes:2', 'tangentes:3', 'tangentes:4', 'tangentes:5', null, null, 'tangentes:6', 'tangentes:7', 'tangentes:8', 'tangentes:9', 'tangentes:10', 'tangentes:11', 'tangentes:12', 'tangentes:13', 'tangentes:19', null, 'tangentes:20', 'tangentes:22'],
      cartes: [
        { question: 'Tangente à la courbe de $f(x) = x^2-2x+1$ au point d\'abscisse 3 ?', reponse: '$f(3) = 4$ et $f\'(3) = 4$ : $y = 4x-8$.' },
        { question: 'Quels sont les deux contrôles d\'une équation de tangente ?', reponse: 'Elle passe par $(a\\,;f(a))$, et le coefficient de x vaut $f\'(a)$.' },
        { question: 'Où est l\'erreur ? « La droite $y = 3x-2$ recoupe $y = x^3$ en $x = -2$ : elle n\'est donc pas tangente en 1. »', reponse: 'Près du point de contact, une tangente ne touche la courbe qu\'en ce point. Plus loin, elle peut très bien la recouper.' },
      ],
      blocks: [
        { kind: 'video', title: 'Équation d\'une tangente : y = f(a) + f′(a)(x − a), tangente horizontale, tangente ≠ sécante', youtubeId: 'fD-HtssXw2w' },
        {
          kind: 'intuition',
          label: 'Zoome sur la courbe',
          text:
            'Zoome de plus en plus près sur une courbe, à un endroit précis. Plus tu zoomes, plus elle ressemble à… une droite ! Cette droite, c\'est la **tangente**. À cet endroit, elle colle tellement à la courbe qu\'aucune autre droite ne fait mieux. C\'est la droite qui ressemble le plus à la courbe, juste autour de ce point.',
        },
        {
          kind: 'atelier',
          tag: 'zoom-tangente-widget',
          label: 'Manipule toi-même : zoome sur la courbe',
          caption:
            'Zoome autour de A. À ×100, la courbe et sa tangente ne se distinguent plus : c\'est l\'idée même de la tangente. Avec |x| en 0, le coin reste un coin à tout zoom. Il n\'y a pas de tangente unique : f n\'est pas dérivable en 0.',
        },
        {
          kind: 'rappel',
          label: 'Rappel — équation de la tangente en un point',
          items: [
            'La tangente à la courbe de f, au point d\'abscisse a, passe par (a;f(a)). Sa pente est f′(a). L\'abscisse, c\'est la première coordonnée d\'un point : sa position sur l\'axe des x. La pente de la tangente **est** le nombre dérivé, c\'est même sa définition (point [[#derivee-en-un-point]]). Son équation : $y = f(a) + f\'(a)(x-a)$.',
          ],
        },
        {
          kind: 'rappel',
          label: 'Pour dériver un polynôme dès maintenant',
          items: [
            'Dérive terme à terme avec $(x^n)\' = n\\,x^{n-1}$, $(k \\cdot u)\' = k \\cdot u\'$ et $(u+v)\' = u\'+v\'$. Ces règles sont démontrées et complétées au point [[#somme-produit-quotient]]. Exemple : $(x^2-2x+1)\' = 2x-2$. Tu peux toujours contrôler une valeur $f\'(a)$ par la définition (point [[#derivee-en-un-point]]).',
          ],
        },
        {
          kind: 'exemple',
          badge: 'équation de la tangente en un point donné',
          formula: '$f(x) = x^2-2x+1$, a=3. Détermine l\'équation de la tangente en x=3.',
          steps: [
            { tag: 'f(3)', text: '$f(3) = 9-6+1 = 4$' },
            { tag: 'f′(x) puis f′(3)', text: '$f\'(x) = 2x-2 \\implies f\'(3) = 6-2 = 4$' },
            { tag: 'substituer dans y=f(a)+f′(a)(x−a)', text: '$y = 4 + 4(x-3) = 4 + 4x - 12$' },
          ],
          result: { tag: 'équation simplifiée', text: '$y = 4x - 8$' },
          illustration: {
            kind: 'curvePlot',
            curves: [
              { fn: (x) => (x - 1) * (x - 1), tone: 'accent', xMax: 4.3 },
              { fn: (x) => 4 + 4 * (x - 3), tone: 'good', xMin: 2, xMax: 4.5 },
              { fn: () => 0, tone: 'good', xMin: 0.5, xMax: 1.5 },
            ],
            xMin: -0.5,
            xMax: 4.5,
            xTicks: [3],
            fixedYRange: { min: -1.6, max: 11 },
            // Étiquettes posées à la main (19/12/2026) : « labelPos » les mettait sur la tangente et sur la courbe. Celle de
            // (3;4) va sous la tangente, à droite (zone vide : la parabole est au-dessus de sa tangente) ; celle de (1;0)
            // sous l'axe des x, que rien ne traverse à cet endroit.
            points: [
              { x: 3, y: 4, label: '', tone: 'accent' },
              { x: 1, y: 0, label: '', tone: 'good' },
            ],
            textLabels: [
              { x: 3.2, y: 2.4, text: 'a=3 : (3;4)', tone: 'accent', anchor: 'start' },
              { x: 0.15, y: -1.05, text: 'a=1 : tangente horizontale', tone: 'good', anchor: 'start' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: 'f(x)',
            caption:
              '$f(x)=(x-1)^2$ — la tangente au point (3;4) est penchée, de pente $f\'(3)=4$. Au point (1;0), elle est horizontale, de pente $f\'(1)=0$.',
          },
        },
        {
          kind: 'methode',
          label: 'Tracer une tangente avec un point et sa pente',
          items: [
            R`Place le point de contact $A(a\,;f(a))$.`,
            R`À partir de A, avance de 1 vers la droite. Monte de $f'(a)$ si ce nombre est positif, descends de $|f'(a)|$ s'il est négatif. Tu obtiens un second point B.`,
            R`Trace la droite (AB) : c'est la tangente. Si la pente est une fraction, avance du dénominateur et monte du numérateur.`,
          ],
        },
        {
          kind: 'exemple',
          badge: 'tracer la tangente avec sa pente',
          formula: R`$f(x) = x^3-2x^2+1$. Écris l'équation de la tangente au point d'abscisse 2, puis trace-la sans tableau de valeurs.`,
          steps: [
            { tag: 'f(2) et f′(2)', text: R`$f(2) = 8-8+1 = 1$ ; $f'(x) = 3x^2-4x$, donc $f'(2) = 12-8 = 4$` },
            { tag: 'équation de la tangente', text: R`$y = 1+4(x-2)$, soit $y = 4x-7$` },
            { tag: 'tracé — un point et la pente', text: R`On part de $A(2\,;1)$. On avance de 1 et on monte de 4 : on arrive en $B(3\,;5)$. On trace la droite (AB).` },
          ],
          result: { tag: 'contrôle', text: R`B est bien sur la droite : $4 \cdot 3-7 = 5$.` },
          illustration: {
            kind: 'curvePlot',
            curves: [
              { fn: (x) => x * x * x - 2 * x * x + 1, tone: 'accent', xMin: -1.05, xMax: 2.75 },
              { fn: (x) => 4 * x - 7, tone: 'good', xMin: 1.05, xMax: 3.3 },
              { fn: () => 1, tone: 'faint', xMin: 2, xMax: 3 },
              { fn: (x) => 1 + (x - 2.999) * 4000, tone: 'faint', xMin: 2.999, xMax: 3 },
            ],
            xMin: -1.2,
            xMax: 3.6,
            xTicks: [2, 3],
            fixedYRange: { min: -3, max: 7 },
            points: [
              { x: 2, y: 1, label: 'A', tone: 'accent', labelPos: 'above' },
              { x: 3, y: 5, label: 'B(3;5)', tone: 'good', labelPos: 'right' },
            ],
            textLabels: [
              { x: 2.5, y: 0.45, text: '+1', tone: 'ink', anchor: 'middle' },
              { x: 3.12, y: 2.9, text: '+4', tone: 'ink', anchor: 'start' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: 'f(x)',
            caption: R`$f(x)=x^3-2x^2+1$ et sa tangente en A, de pente 4 : on avance de 1, on monte de 4.`,
          },
        },
        {
          kind: 'methode',
          label: 'Tangente horizontale',
          items: [
            'Une tangente est **horizontale** exactement quand sa pente est nulle, donc quand $f\'(a) = 0$. Reprends $f(x)=x^2-2x+1$ : $f\'(x)=2x-2=0 \\iff x=1$, et $f(1)=1-2+1=0$. La tangente en x=1 est donc la droite $y=0$ : c\'est l\'axe des abscisses lui-même !',
          ],
        },
        {
          kind: 'exemple',
          badge: 'aucune tangente horizontale (Δ < 0)',
          formula: '$f(x) = x^3-3x^2+6x$. La courbe de f a-t-elle des tangentes horizontales ?',
          steps: [
            { tag: 'dériver', text: '$f\'(x) = 3x^2-6x+6$ $= 3(x^2-2x+2)$' },
            { tag: 'résoudre f′(x) = 0 — discriminant', text: '$x^2-2x+2 = 0$ : $\\Delta = 4-8 = -4 < 0$, aucune solution réelle' },
            { tag: 'signe de f′', text: '$x^2-2x+2 = (x-1)^2+1 > 0$, donc $f\'(x) > 0$ pour tout x' },
          ],
          result: { tag: 'conclusion', text: 'aucune tangente horizontale : $f\'$ ne s\'annule jamais. La pente la plus faible vaut $f\'(1) = 3$, et f est croissante sur $\\mathbb{R}$.' },
        },
        {
          kind: 'exemple',
          badge: 'lire f(a) et f′(a) sur une tangente tracée',
          formula: 'Le graphique ci-dessous montre la courbe d\'une fonction f et sa tangente au point A d\'abscisse 1. La formule de f n\'est pas donnée. Lis $f(1)$ et $f\'(1)$, puis écris l\'équation de la tangente.',
          steps: [
            { tag: 'f(1) — ordonnée du point A de la courbe', text: '$A(1\\,;2)$ est sur la courbe : $f(1) = 2$' },
            { tag: 'f′(1) — pente de la tangente, entre deux de ses points pris sur des nœuds', text: '$A(1\\,;2)$ et $B(3\\,;1)$ : $f\'(1) = \\dfrac{\\Delta y}{\\Delta x} = \\dfrac{1-2}{3-1} = -\\dfrac{1}{2}$' },
            { tag: 'équation de la tangente', text: '$y = 2-\\dfrac{1}{2}(x-1)$, soit $y = -\\dfrac{1}{2}x+\\dfrac{5}{2}$' },
          ],
          result: { tag: 'piège', text: '$f\'(1)$ n\'est pas l\'ordonnée du point : l\'ordonnée, la hauteur du point, c\'est $f(1) = 2$. Le nombre dérivé est une pente : le quotient $\\dfrac{\\Delta y}{\\Delta x}$ lu sur la tangente. Il est négatif ici, car la tangente descend.' },
          illustration: {
            kind: 'curvePlot',
            curves: [
              { fn: (x) => (x * x) / 4 - x + 11 / 4, tone: 'accent' },
              { fn: (x) => 2.5 - 0.5 * x, tone: 'good', xMin: -1, xMax: 5 },
            ],
            xMin: -1.5,
            xMax: 5.5,
            xTicks: [-1, 1, 2, 3, 4, 5],
            yTicks: [1, 2, 3, 4],
            grid: true,
            fixedYRange: { min: -0.6, max: 4.8 },
            points: [
              { x: 1, y: 2, label: 'A', tone: 'accent', labelPos: 'above' },
              { x: 3, y: 1, label: 'B', tone: 'good', labelPos: 'below' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption: 'La courbe de f (orange) et sa tangente en A (verte). $f(1)$ se lit sur la courbe. $f\'(1)$ est la pente de la tangente, lue entre A et B. On descend de 1 carreau pour 2 carreaux vers la droite.',
          },
        },
        {
          kind: 'attention',
          label: 'Tangente ≠ sécante',
          text:
            'Une **sécante** relie **deux** points différents de la courbe, (a;f(a)) et (b;f(b)). Sa pente, c\'est $\\dfrac{f(b)-f(a)}{b-a}$ : le taux d\'accroissement du point [[#taux-moyen]]. La **tangente** en a est la position **limite** de cette sécante quand b se rapproche de a. Sa pente est f′(a). **Localement** (tout près du point de contact), elle ne touche la courbe qu\'en ce point. Mais plus loin, elle peut très bien recouper la courbe. Par exemple, la tangente à $y=x^3$ en 1, $y=3x-2$, la recoupe en $x=-2$. Une même droite peut même être tangente en deux points (double tangence, ci-dessous).',
        },
        {
          kind: 'astuce',
          label: 'Deux points de contrôle avant de conclure',
          text:
            'Une équation de tangente correcte vérifie toujours **deux** choses. D\'abord, elle passe par le point (a;f(a)) : remplace x par a dans ton équation, tu dois retrouver f(a). Ensuite, elle a la bonne pente : le coefficient de x (le nombre devant x) doit être exactement f′(a). Ce double contrôle repère tout de suite une erreur.',
        },
        {
          kind: 'exemple',
          badge: 'une droite tangente en deux points (double tangence)',
          formula:
            '$f(x) = x^4 - 2x^2 + 2x + 1$. Détermine la tangente au point d\'abscisse p = 1. Montre ensuite qu\'elle est aussi tangente à la courbe en un second point.',
          steps: [
            { tag: 'tangente en p = 1', text: '$f(1) = 2$ ; $f\'(x) = 4x^3 - 4x + 2 \\implies f\'(1) = 2$ ; $t : y = 2 + 2(x-1) = 2x$' },
            {
              tag: 'points communs : résoudre f(x) = t(x) — x = 1 est racine double',
              text: '$f(x) - 2x = x^4 - 2x^2 + 1$ ; on factorise par $(x-1)^2$ : $x^4 - 2x^2 + 1 = (x-1)^2(x+1)^2$',
            },
            { tag: 'second point commun', text: '$q = -1$, avec $f(-1) = -2 = t(-1)$' },
            { tag: 'vérifier la pente en q', text: '$f\'(-1) = -4 + 4 + 2 = 2$ : c\'est la pente de t' },
          ],
          result: {
            tag: 'conclusion',
            text: 'La droite $y = 2x$ est tangente à la courbe en $x = 1$ **et** en $x = -1$ : double tangence.',
          },
          illustration: {
            kind: 'curvePlot',
            curves: [
              { fn: (x) => x ** 4 - 2 * x * x + 2 * x + 1, tone: 'accent', xMax: 1.76 },
              { fn: (x) => 2 * x, tone: 'good' },
            ],
            xMin: -1.9,
            xMax: 1.9,
            xTicks: [-1, 1],
            fixedYRange: { min: -4, max: 8 },
            points: [
              { x: -1, y: -2, label: '(−1;−2)', tone: 'good', labelPos: 'right' },
              { x: 1, y: 2, label: '', tone: 'good' },
            ],
            textLabels: [{ x: 1.08, y: 0.9, text: '(1;2)', tone: 'good', anchor: 'start' }],
            xAxisLabel: 'x',
            yAxisLabel: 'f(x)',
            caption: 'f(x)=x⁴−2x²+2x+1 et la droite y=2x, tangente à la courbe en deux points',
          },
        },
        {
          kind: 'astuce',
          label: 'Factoriser grâce à la racine double',
          text:
            'Pour une fonction polynomiale, $f(x) - t(x)$ s\'annule au point de contact a. Et a est une racine (au moins) double : un zéro qu\'on peut mettre en facteur deux fois. Tu peux donc diviser par $(x-a)^2$. Le quotient donne les autres points communs. Un point commun q n\'est un point de tangence que si $f\'(q)$ égale aussi la pente de la droite.',
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — au point de contact a, a est racine double de f(x) − t(x)',
          blocks: [
            { kind: 'para', text: 'Soit f une fonction polynomiale et $t(x) = f(a)+f\'(a)(x-a)$ sa tangente au point d\'abscisse a. Pose $g(x) = f(x)-t(x)$ : c\'est encore un polynôme.' },
            { kind: 'para', text: '**Étape 1 — a est racine de g.** $g(a) = f(a)-f(a)-f\'(a) \\cdot 0 = 0$ : on peut factoriser g par $(x-a)$, $g(x) = (x-a)\\,Q(x)$, où Q est un polynôme.' },
            { kind: 'para', text: '**Étape 2 — dériver g de deux façons.** D\'une part, $g\'(x) = f\'(x)-f\'(a)$, donc $g\'(a) = 0$. D\'autre part, par la règle du produit, $g\'(x) = Q(x)+(x-a)\\,Q\'(x)$, donc $g\'(a) = Q(a)$.' },
            { kind: 'para', text: '**Étape 3 — conclure.** $Q(a) = 0$ : on factorise encore Q par $(x-a)$, $Q(x) = (x-a)\\,R(x)$, d\'où $f(x)-t(x) = (x-a)^2\\,R(x)$. La racine a est (au moins) double.' },
            { kind: 'para', text: 'C\'est ce qu\'utilise l\'exemple de la double tangence. On a $x^4-2x^2+1 = (x-1)^2(x+1)^2$ : racine double en 1 (point de contact) et racine double en $-1$ (second point de tangence).' },
          ],
        },
        {
          kind: 'historique',
          titre: 'Le professeur qui a préparé le terrain pour Newton',
          text:
            '**Isaac Barrow** devient en 1663 le premier titulaire de la chaire lucasienne de mathématiques à Cambridge. Une chaire, c\'est un poste de professeur à l\'université. Le jeune Isaac Newton y étudie alors. Dans ses leçons de géométrie, Barrow utilise une méthode qu\'il appelle le « triangle différentiel ». C\'est un tout petit triangle, formé par un minuscule morceau de la courbe, sa projection horizontale et sa projection verticale. Le rapport de ses côtés donne directement la pente de la tangente. C\'est l\'idée même que tu viens d\'appliquer dans ce point. En 1669, Barrow quitte son poste pour se consacrer à la théologie, l\'étude de la religion. Il deviendra chapelain du roi, puis directeur du Trinity College en 1673. Il recommande Newton pour lui succéder : Newton avait relu ses leçons d\'optique. Newton bâtira sur ces bases géométriques tout le calcul différentiel.',
          image: {
            src: '/images/historique/barrow.jpg',
            alt: 'Portrait d\'Isaac Barrow',
            caption: 'Isaac Barrow (1630–1677), portrait anonyme.',
          },
        },
        {
          kind: 'historique',
          titre: 'Une méthode « pour les maximums, les minimums et les tangentes »',
          text: R`En 1684, l'Allemand **Gottfried Wilhelm Leibniz** publie un court article en latin. Son titre annonce « une nouvelle méthode pour les maximums et les minimums, et aussi pour les tangentes ». Il y donne déjà les règles de la somme, du produit et du quotient. De son côté, l'Anglais **Isaac Newton** a trouvé les mêmes idées vers 1665, en étudiant le mouvement des corps. Il ne les publie que bien plus tard. Une longue dispute éclate : qui a trouvé en premier ? Aujourd'hui, on sait que chacun l'a fait seul. Le mot « tangente » vient du latin tangere, qui veut dire « toucher ».`,
          image: {
            src: '/images/historique/leibniz.jpg',
            alt: 'Portrait de Gottfried Wilhelm Leibniz',
            caption: 'Gottfried Wilhelm Leibniz (1646–1716), portrait attribué à Bernhard Christoph Francke, vers 1700.',
          },
        },
        {
          kind: 'entrainement',
          title: 'Tangentes',
          generatorId: '5gen28',
          description: [
            'Écris l\'équation de la tangente en un point donné. Trouve les points où la tangente est horizontale. Ou trouve le second point de contact d\'une double tangence, en calculant la pente en ce point.',
          ],
          chantier: '5e-4h',
          whereLabel: '5e (4h) → « 28. Tangentes »',
        },
        {
          kind: 'entrainement',
          title: 'Lire f(a) et f′(a) sur un graphique',
          generatorId: '5gen73',
          description: [
            'Une courbe et sa tangente sont tracées en A. Lis f(a), puis calcule f′(a) avec deux points de la tangente (attention à l\'échelle). Écris l\'équation de la tangente, puis compare les nombres dérivés en trois points. Ou l\'inverse : la tangente est donnée, retrouve le bon graphique.',
          ],
          chantier: '5e-4h',
          whereLabel: '5e (4h) → « 73. Lire f(a) et f′(a) sur un graphique »',
        },
      ],
    },
    {
      id: 'approximation-affine',
      number: 4,
      title: 'Approximation affine',
      kicker: 'la tangente comme règle : f(a+h) ≈ f(a) + f′(a)·h, erreur commise',
      titreCourt: 'Approximation affine',
      partie: 'Le nombre dérivé et la tangente',
      essentiel: [
        'Approximation affine : pour h petit, $f(a+h) \\approx f(a) + f\'(a)\\,h$.',
        R`L'erreur commise est l'écart entre la valeur exacte et cette valeur approchée. Elle est d'autant plus petite que h est petit.`,
      ],
      enTroisPhrases: [
        R`Près du point de contact, la tangente ressemble beaucoup à la courbe.`,
        R`On estime $f(a+h)$ par $f(a)+f'(a)\,h$ quand h est petit.`,
        R`Pour sin, cos et tan, l'angle doit être en radians.`,
      ],
      origineCartes: ['tangentes:3', null, null],
      origineBlocs: ['tangentes:14', 'tangentes:15', 'tangentes:16', 'tangentes:17', 'tangentes:18', 'tangentes:21'],
      cartes: [
        { question: 'Estime $1{,}02^3$ grâce à la tangente à $y = x^3$ en 1.', reponse: '$f(1) + f\'(1)\\cdot 0{,}02 = 1 + 3 \\cdot 0{,}02 = 1{,}06$ (valeur exacte : $1{,}061\\,208$).' },
        { question: R`Estime $\sqrt{4{,}1}$ avec la tangente à $y = \sqrt{x}$ en 4.`, reponse: R`$2+\dfrac{1}{4} \cdot 0{,}1 = 2{,}025$ (valeur exacte : $2{,}0248…$).` },
        { question: R`$\sqrt{15{,}98} = f(16+h)$ : que vaut h ?`, reponse: R`$h = -0{,}02$ : h garde son signe.` },
      ],
      utilise: [
        { cible: '5e-4h/trigonometrie#arcs-secteurs', poids: 'utile', rappel: '1 radian intercepte un arc de longueur égale au rayon ; 360° correspondent à $2\\pi$ radians. $\\text{angle}_{rad} = \\text{angle}_{deg} \\times \\dfrac{\\pi}{180}$.' },
      ],
      blocks: [
        { kind: 'subheading', text: 'La tangente, meilleure approximation de la courbe' },
        {
          kind: 'rappel',
          label: 'Rappel — approximation affine',
          items: [
            'Près de a, la courbe et sa tangente se confondent. Pour h petit : $f(a+h) \\approx f(a) + f\'(a)\\,h$. La tangente sert de « règle » pour estimer f juste à côté d\'un point connu. C\'est l\'**approximation affine** : une valeur approchée obtenue avec une droite.',
          ],
        },
        {
          kind: 'exemple',
          badge: 'approximation affine d\'une puissance',
          formula: 'Estime $1{,}02^3$ sans calculatrice, à l\'aide de la tangente à $f(x) = x^3$ en $a = 1$.',
          steps: [
            { tag: 'valeur et pente en a = 1', text: '$f(1) = 1$ ; $f\'(x) = 3x^2 \\implies f\'(1) = 3$' },
            { tag: 'approximation avec h = 0,02', text: '$f(1{,}02) \\approx f(1) + f\'(1) \\cdot 0{,}02 = 1 + 0{,}06 = 1{,}06$' },
          ],
          result: {
            tag: 'contrôle',
            text: 'la valeur exacte vaut $1{,}061208$ : l\'erreur est d\'environ $0{,}001$, d\'autant plus petite que h est petit.',
          },
        },
        {
          kind: 'attention',
          label: 'Erreur commise, h négatif et radians',
          text:
            'L\'**erreur commise** est l\'écart, compté en positif, entre la valeur exacte et l\'approximation. La valeur exacte peut être celle de la calculatrice. Cet écart vaut $\\left|f(a+h)-\\big(f(a)+f\'(a)\\,h\\big)\\right|$. Attention, h garde son signe : $\\sqrt{15{,}98}$ s\'écrit $f(16+h)$ avec $h=-0{,}02$. Pour sin, cos et tan, l\'angle est en **radians**, une autre unité d\'angle que le degré. C\'est seulement en radians que $(\\sin x)\'=\\cos x$. Donc $\\sin(0{,}1)\\approx \\sin 0+\\cos 0\\cdot 0{,}1=0{,}1$.',
        },
        {
          kind: 'atelier',
          tag: 'approximation-erreur-widget',
          label: 'Manipule toi-même : l\'erreur de l\'approximation affine',
          caption:
            'Choisis $\\sqrt{x}$ en 4, $x^5$ en 1 ou $\\dfrac{1}{x}$ en 1, puis fais varier h. Le segment rouge est l\'erreur commise entre $f(a+h)$ et $f(a)+f\'(a)\\,h$. Le tableau montre que $\\dfrac{\\text{erreur}}{h^2}$ se stabilise quand h devient petit. Diviser h par 10 divise l\'erreur par environ 100.',
        },
        {
          kind: 'entrainement',
          title: 'Approximation affine',
          generatorId: '5gen68',
          description: [
            'Estime √4,02, 1,02⁵, 1/0,98 ou sin 0,1 sans calculatrice grâce à la tangente. Choisis a et h, calcule f(a) et f′(a), puis f(a) + f′(a)·h. Mesure ensuite l\'erreur commise. Aussi en contexte : un cube ou une plaque qui grandit en chauffant.',
          ],
          chantier: '5e-4h',
          whereLabel: '5e (4h) → « 68. Approximation affine »',
        },
      ],
    },
    {
      id: 'derivabilite',
      number: 5,
      title: 'Fonction dérivée et dérivabilité',
      kicker: 'domaine de dérivabilité, fonction dérivée par la définition, points où f′(a) n\'existe pas, dérivable ⟹ continue',
      titreCourt: 'Fonction dérivée',
      partie: 'La fonction dérivée et ses règles',
      anciensIds: ['fonction-derivee'],
      essentiel: [
        'f est dérivable en a si f′(a) existe et est un nombre réel. La fonction dérivée f′ associe à chaque x de $\\text{dom}_d f$ le nombre $f\'(x)$.',
        'Point anguleux, rebroussement, tangente verticale : f′(a) n\'existe pas. Dérivable ⟹ continue, mais l\'inverse est faux ($|x|$ en 0).',
      ],
      enTroisPhrases: [
        'La fonction dérivée $f\'$ donne la pente de la tangente en chaque $x$.',
        R`On la trouve par la définition : le taux $\dfrac{f(x+h)-f(x)}{h}$, puis h tend vers 0.`,
        R`En un point anguleux ou à tangente verticale, $f'(a)$ n'existe pas.`,
      ],
      origineCartes: ['signe-derivees:2', 'signe-derivees:3', null],
      origineBlocs: ['fonction-derivee:0', 'fonction-derivee:3', 'fonction-derivee:4', 'signe-derivees:10', 'signe-derivees:11', 'signe-derivees:12', 'signe-derivees:14', 'signe-derivees:16'],
      cartes: [
        { question: '$f(x) = |x|$ : que vaut $f\'(0)$ ?', reponse: 'Il n\'existe pas : point anguleux (pentes −1 et 1), même si f a un minimum en 0.' },
        { question: 'La tangente en a est verticale : a-t-on $f\'(a) = 0$ ?', reponse: 'Non : le taux d\'accroissement tend vers $\\pm\\infty$, f′(a) n\'existe pas. $f\'(a) = 0$ donne une tangente horizontale.' },
        { question: R`$f(x) = 3x^2+x$ : que donne la définition pour $f'(x)$ ?`, reponse: R`Le taux vaut $6x+3h+1$, donc $f'(x) = 6x+1$.` },
      ],
      utilise: [
        { cible: '5e-4h/limites-asymptotes#limite-en-un-reel', poids: 'utile', rappel: '$\\lim\\limits_{x \\to a} f(x) = L$ : f(x) se rapproche d\'autant plus de L que x se rapproche de a. Si la limite à gauche et la limite à droite diffèrent, la limite en a n\'existe pas.' },
      ],
      blocks: [
        { kind: 'video', title: 'La fonction dérivée : dérivabilité, taux de variation, dérivées de référence', youtubeId: 'ln0Bj-SX6K0' },
        {
          kind: 'rappel',
          label: 'Rappel — domaine de dérivabilité et fonction dérivée',
          items: [
            'f est **dérivable en a** si f′(a) existe. La limite du taux d\'accroissement en a doit donc être un nombre réel (pas ±∞, pas indéfinie). Le **domaine de dérivabilité** de f, noté $\\text{dom}_d f$, est l\'ensemble des réels où f est dérivable. Il peut être plus petit que dom f, le domaine de f (les x pour lesquels f(x) se calcule). Par exemple, $\\sqrt{x}$ est définie en 0, mais pas dérivable en 0 !',
            'Calcule f′(a) par la définition (point [[#derivee-en-un-point]]), mais pour n\'importe quel a de $\\text{dom}_d f$. Ne le fais plus pour une seule valeur. Tu obtiens une nouvelle fonction : la **fonction dérivée** f′. Elle associe à chaque x son nombre dérivé f′(x).',
          ],
        },
        {
          kind: 'exemple',
          badge: 'fonction dérivée obtenue directement par la définition',
          formula: '$f(x) = 2x^2-3x$, dom f = ℝ. Détermine f\'(x) par la définition.',
          steps: [
            {
              tag: 'développer f(x+h) − f(x)',
              text: '$f(x+h) - f(x) = [2(x+h)^2-3(x+h)] - [2x^2-3x] = (2x^2+4xh+2h^2-3x-3h) - 2x^2 + 3x = 4xh+2h^2-3h$',
            },
            {
              tag: 'taux d\'accroissement, simplifié par h',
              text: '$\\dfrac{f(x+h)-f(x)}{h} = \\dfrac{4xh+2h^2-3h}{h} = 4x+2h-3$',
            },
          ],
          result: {
            tag: 'passer à la limite',
            text: '$f\'(x) = \\displaystyle\\lim_{h \\to 0} (4x+2h-3) = 4x-3$, $\\text{dom}_d f = \\mathbb{R}$',
          },
        },
        {
          kind: 'rappel',
          label: 'Quand f′(a) n\'existe pas : point anguleux, rebroussement, tangente verticale',
          items: [
            '**Point anguleux** — la courbe change brusquement de direction. Les pentes à gauche et à droite sont différentes : le taux d\'accroissement n\'a pas de limite unique. Exemple : $|x|$ en 0 (pentes −1 et 1). La fonction peut y avoir un extremum (ici un minimum) sans que f′(a) vaille 0 : f′(a) n\'existe pas.',
            '**Point de rebroussement** — les deux morceaux de la courbe arrivent en pointe, en ' +
              'devenant verticaux, et repartent en arrière. Exemple : $\\sqrt{|x|}$ en 0.',
            '**Tangente verticale** — la tangente existe, mais elle est verticale. Le taux d\'accroissement tend vers $\\pm\\infty$, donc f′(a) n\'existe pas : une droite verticale n\'a pas de pente. Exemple : $\\sqrt[3]{x}$ en 0. Ne la confonds pas avec une tangente horizontale, où f′(a) = 0.',
            '**Dérivable ⟹ continue** — si f′(a) existe, la courbe ne fait pas de saut en a : f est **continue** en a. L\'inverse est faux : $|x|$ est continue en 0 (pas de saut) mais n\'y est pas dérivable.',
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — une fonction dérivable en a est continue en a',
          blocks: [
            { kind: 'para', text: 'Suppose que f est dérivable en a. Pour $h \\neq 0$, écris l\'écart entre $f(a+h)$ et $f(a)$ comme un produit : $f(a+h)-f(a) = \\dfrac{f(a+h)-f(a)}{h} \\cdot h$.' },
            { kind: 'para', text: 'Quand $h \\to 0$, le premier facteur tend vers le nombre réel $f\'(a)$ et le second vers 0 : $\\displaystyle\\lim_{h \\to 0} \\big(f(a+h)-f(a)\\big) = f\'(a) \\cdot 0 = 0$.' },
            { kind: 'para', text: 'Donc $\\displaystyle\\lim_{h \\to 0} f(a+h) = f(a)$ : la courbe ne fait pas de saut en a, f est continue en a.' },
            { kind: 'para', text: 'L\'inverse est faux : $|x|$ est continue en 0, mais n\'y est pas dérivable (point anguleux). Par contre, une fonction qui fait un saut en a n\'y est jamais dérivable.' },
          ],
        },
        {
          kind: 'illustrationGroup',
          items: [
            {
              kind: 'curvePlot',
              curves: [{ fn: (x) => Math.abs(x), tone: 'accent' }],
              xMin: -2,
              xMax: 2,
              xTicks: [],
              fixedYRange: { min: -0.5, max: 2 },
              points: [{ x: 0, y: 0, label: '', tone: 'accent' }],
              xAxisLabel: 'x',
              yAxisLabel: 'y',
              caption: 'point anguleux : y=|x| en 0',
            },
            {
              kind: 'curvePlot',
              curves: [{ fn: (x) => Math.sqrt(Math.abs(x)), tone: 'accent' }],
              xMin: -2,
              xMax: 2,
              xTicks: [],
              fixedYRange: { min: -0.5, max: 1.6 },
              points: [{ x: 0, y: 0, label: '', tone: 'accent' }],
              xAxisLabel: 'x',
              yAxisLabel: 'y',
              caption: 'rebroussement : y=√|x| en 0',
            },
            {
              kind: 'curvePlot',
              curves: [{ fn: (x) => Math.cbrt(x), tone: 'accent' }],
              xMin: -2,
              xMax: 2,
              xTicks: [],
              fixedYRange: { min: -1.5, max: 1.5 },
              points: [{ x: 0, y: 0, label: '', tone: 'accent' }],
              xAxisLabel: 'x',
              yAxisLabel: 'y',
              caption: 'tangente verticale : y=∛x en 0',
            },
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Dérivée à gauche et à droite : point anguleux, tangente verticale',
          blocks: [
            {
              kind: 'para',
              text:
                'Pour savoir si f est dérivable en a, on calcule deux limites du taux d\'accroissement. On fait tendre h vers 0 par la gauche ($h < 0$), puis par la droite ($h > 0$). La fonction f est dérivable en a seulement si ces deux nombres dérivés existent (finis) et sont égaux.',
            },
            { kind: 'para', text: '**a.** $f(x) = |x-2|$ en $a = 2$. D\'abord $f(2) = 0$, et $|x-2|$ tend vers 0 des deux côtés : f est continue en 2.' },
            { kind: 'para', text: 'À gauche ($h < 0$, donc $|h| = -h$) : $\\dfrac{f(2+h)-f(2)}{h} = \\dfrac{|h|}{h} = \\dfrac{-h}{h} = -1$, donc $\\lim\\limits_{h \\to 0^-} \\dfrac{f(2+h)-f(2)}{h} = -1$.' },
            { kind: 'para', text: 'À droite ($h > 0$, donc $|h| = h$) : $\\dfrac{f(2+h)-f(2)}{h} = \\dfrac{h}{h} = 1$, donc $\\lim\\limits_{h \\to 0^+} \\dfrac{f(2+h)-f(2)}{h} = 1$.' },
            { kind: 'para', text: 'Deux nombres dérivés finis mais différents ($-1$ et $1$) : f n\'est pas dérivable en 2. La courbe a un **point anguleux**, alors que f est continue en 2.' },
            { kind: 'para', text: '**b.** $g(x) = \\sqrt{x}$ en $a = 0$ (g n\'est définie qu\'à droite de 0). $g(0) = 0$ et $\\sqrt{x}$ tend vers 0 quand $x \\to 0^+$ : g est continue en 0.' },
            { kind: 'para', text: 'À droite ($h > 0$) : $\\dfrac{g(h)-g(0)}{h} = \\dfrac{\\sqrt{h}}{h} = \\dfrac{1}{\\sqrt{h}}$, qui tend vers $+\\infty$ quand $h \\to 0^+$.' },
            { kind: 'para', text: 'Une limite infinie n\'est pas un nombre dérivé : g n\'est pas dérivable en 0. Sa courbe y a une **tangente verticale**.' },
            { kind: 'para', text: 'Pour une fonction définie par morceaux, on prend de chaque côté de a le morceau qui s\'y applique. Si f fait un saut en a, elle n\'est même pas continue : elle ne peut pas être dérivable.' },
          ],
        },
        {
          kind: 'entrainement',
          title: 'Dérivable ou non en a ?',
          generatorId: '5gen75',
          description: [
            'Étudie la continuité d\'une fonction en a, puis ses nombres dérivés à gauche et à droite. Est-elle dérivable ? Y a-t-il un point anguleux, une tangente verticale ou un saut ? Fonctions par morceaux, |x − a| et √(x − a).',
          ],
          chantier: '5e-4h',
          whereLabel: '5e (4h) → « 75. Dérivable ou non en a ? »',
        },
      ],
    },
    {
      id: 'interpreter-derivee',
      number: 6,
      title: 'Interpréter le nombre dérivé',
      kicker: 'taux moyen ou instantané ; pente de la sécante ou de la tangente ; vitesse moyenne ou instantanée ; unité et signe',
      titreCourt: 'Interpréter f′(a)',
      partie: 'La fonction dérivée et ses règles',
      essentiel: [
        R`Le taux moyen se calcule entre deux instants : c'est une vitesse moyenne. Le nombre dérivé $f'(a)$ est le taux instantané : la vitesse à l'instant a.`,
        'Un taux de variation s\'exprime dans l\'unité de f par unité de la variable. Son signe dit si la grandeur augmente ou diminue.',
      ],
      enTroisPhrases: [
        R`Le taux moyen se calcule entre deux points ; le nombre dérivé, en un seul point.`,
        R`Sur le graphique : pente de la sécante, puis pente de la tangente.`,
        R`En physique : vitesse moyenne, puis vitesse instantanée, avec son unité.`,
      ],
      origineCartes: ['fonction-derivee:3', null, null],
      origineBlocs: ['fonction-derivee:5', 'fonction-derivee:6', 'fonction-derivee:7', 'fonction-derivee:8', 'fonction-derivee:9', null, 'fonction-derivee:36'],
      cartes: [
        { question: 'Une température (en °C) dépend du temps (en h) : dans quelle unité s\'exprime $f\'(a)$ ?', reponse: 'En °C/h : unité de f par unité de la variable.' },
        { question: R`Un caillou tombe de 44,1 m en 3 s. Quelle est sa vitesse moyenne ?`, reponse: R`$\dfrac{44{,}1}{3} = 14{,}7$ m/s. Au moment du choc, sa vitesse est le double : $29{,}4$ m/s.` },
        { question: 'Taux moyen ou nombre dérivé : lequel donne une vitesse instantanée ?', reponse: R`Le nombre dérivé $f'(a)$, limite du taux moyen quand h tend vers 0.` },
      ],
      blocks: [
        {
          kind: 'rappel',
          label: 'Rappel — interpréter le nombre dérivé (et le comparer au taux de variation)',
          items: [
            'Le taux de variation est moyen : il se calcule entre deux points. Le nombre dérivé est instantané : il se calcule en un seul point, à un instant précis. Chacun se lit de deux façons : sur le graphique et en physique. Voici comment :',
          ],
        },
        {
          kind: 'definition',
          label: 'Taux de variation (moyen, entre deux points)',
          items: [
            '**Définition** : $\\dfrac{f(a+h)-f(a)}{h}$',
            '**Lecture graphique** : pente de la sécante $(AB)$, avec $A(a\\,;f(a))$ et $B(a+h\\,;f(a+h))$.',
            '**Lecture physique** : vitesse **moyenne** de variation entre les instants $a$ et $a+h$.',
          ],
        },
        {
          kind: 'definition',
          label: 'Nombre dérivé (instantané, en un point)',
          items: [
            '**Définition** : $f\'(a) = \\displaystyle\\lim_{h \\to 0} \\dfrac{f(a+h)-f(a)}{h}$',
            '**Lecture graphique** : pente de la tangente en $A$, c\'est la limite de la sécante $(AB)$ quand $B$ glisse vers $A$.',
            '**Lecture physique** : vitesse **instantanée** de variation à l\'instant $a$ (voir point [[#vitesse-position]]).',
          ],
        },
        {
          kind: 'attention',
          label: 'Unité et signe d\'un taux de variation',
          text:
            'Un taux de variation, moyen ou instantané, est un quotient. Il s\'exprime dans l\'unité de $f$ **par** unité de la variable. Par exemple : °C/h pour une température selon le temps en heures, m/s pour une position en mètres, €/pièce pour un bénéfice. Le **signe** de $f\'(a)$ dit si la grandeur augmente ($f\'(a) > 0$) ou diminue ($f\'(a) < 0$) à l\'instant $a$. Mais $f\'(a)$ n\'est ni la valeur $f(a)$ de la grandeur, ni sa variation moyenne sur un intervalle.',
        },
        {
          kind: 'exemple',
          badge: 'unité et signe d\'un taux de variation',
          formula: 'La température d\'une serre vaut $T(t) = -0{,}5t^2+4t+12$ (en °C, t en heures depuis 8 h, $t \\in [0\\,;8]$). Calcule le taux de variation moyen entre $t = 2$ et $t = 4$. Calcule ensuite $T\'(3)$ et $T\'(6)$, avec leur unité, et interprète leur signe.',
          steps: [
            { tag: 'taux moyen entre t = 2 et t = 4', text: '$T(2) = -2+8+12 = 18$ ; $T(4) = -8+16+12 = 20$ ; $\\dfrac{T(4)-T(2)}{4-2} = \\dfrac{2}{2} = 1$ °C/h' },
            { tag: 'taux instantanés', text: '$T\'(t) = -t+4$ : $T\'(3) = 1$ °C/h et $T\'(6) = -2$ °C/h' },
          ],
          result: { tag: 'interprétation', text: 'à 11 h ($t = 3$), la température monte d\'environ 1 °C par heure. À 14 h ($t = 6$), elle baisse d\'environ 2 °C par heure. $T\'(6) = -2$ n\'est ni la température ($T(6) = 18$ °C), ni une variation moyenne.' },
        },
        {
          kind: 'exemple',
          badge: 'caillou dans un puits : vitesse moyenne et vitesse instantanée',
          formula: R`On lâche un caillou dans un puits de 44,1 m de profondeur. Après t secondes, il a parcouru $d(t) = 4{,}9t^2$ mètres. Quand touche-t-il le fond ? Quelle est sa vitesse moyenne pendant la chute ? Et sa vitesse au moment du choc ?`,
          steps: [
            { tag: 'durée de la chute', text: R`$4{,}9t^2 = 44{,}1 \iff t^2 = 9 \iff t = 3$ s (on rejette $t = -3$)` },
            { tag: 'vitesse moyenne — taux moyen sur [0 ; 3]', text: R`$\dfrac{d(3)-d(0)}{3-0} = \dfrac{44{,}1}{3} = 14{,}7$ m/s` },
            { tag: 'taux moyens sur des durées de plus en plus courtes', text: R`sur $[2\,;3]$ : $\dfrac{44{,}1-19{,}6}{1} = 24{,}5$ m/s ; sur $[2{,}9\,;3]$ : $28{,}91$ m/s ; sur $[2{,}99\,;3]$ : $29{,}351$ m/s` },
            { tag: 'vitesse instantanée — le nombre dérivé', text: R`$d'(t) = 9{,}8t$, donc $d'(3) = 29{,}4$ m/s` },
          ],
          result: {
            tag: 'conclusion',
            text: R`Les taux moyens se rapprochent de $d'(3)$. Au moment du choc, le caillou va deux fois plus vite que sa vitesse moyenne : $29{,}4$ m/s, environ 106 km/h.`,
          },
        },
        {
          kind: 'entrainement',
          title: 'Taux de variation instantané en contexte',
          generatorId: '5gen70',
          description: [
            'Température, altitude d\'un drone, bénéfice, population : calcule le taux de variation moyen sur un intervalle. Calcule ensuite le taux instantané f′(a), donne son unité et interprète son signe dans le contexte.',
          ],
          chantier: '5e-4h',
          whereLabel: '5e (4h) → « 70. Taux de variation instantané en contexte »',
        },
      ],
    },
    {
      id: 'derivees-de-reference',
      number: 7,
      title: 'Dérivées des fonctions de référence',
      kicker: 'k, xⁿ, 1⁄x, √x, sin, cos, tan : le tableau, et d\'où viennent ses lignes',
      titreCourt: 'Dérivées de référence',
      partie: 'La fonction dérivée et ses règles',
      essentiel: [
        R`Les dérivées de référence se retiennent : $(x^n)' = n\,x^{n-1}$, $\left(\dfrac{1}{x}\right)' = -\dfrac{1}{x^2}$ et $(\sqrt{x})' = \dfrac{1}{2\sqrt{x}}$ pour $x > 0$.`,
        R`$(\sin x)' = \cos x$, $(\cos x)' = -\sin x$ et $(\tan x)' = \dfrac{1}{\cos^2 x}$, avec x en radians. La dérivée d'une constante est nulle.`,
      ],
      enTroisPhrases: [
        R`Chaque fonction de référence a une dérivée à connaître par cœur.`,
        R`$(x^n)' = n\,x^{n-1}$ ; celles de $\dfrac{1}{x}$ et de $\sqrt{x}$ se retrouvent par la définition.`,
        R`Pour sin et cos, l'angle est en radians, et $(\cos x)' = -\sin x$.`,
      ],
      origineCartes: ['fonction-derivee:0', null, null],
      origineBlocs: [null, 'fonction-derivee:10', 'fonction-derivee:11', 'fonction-derivee:12', null, null],
      cartes: [
        { question: 'Dérivées de $\\sqrt{x}$ et de $\\dfrac{1}{x}$ ?', reponse: '$\\dfrac{1}{2\\sqrt{x}}$ (pour $x > 0$) et $-\\dfrac{1}{x^2}$.' },
        { question: R`Que valent $(x^5)'$ et $(7)'$ ?`, reponse: R`$5x^4$ et $0$.` },
        { question: R`Où la tangente à $y = \sin x$ est-elle horizontale, entre 0 et $\pi$ ?`, reponse: R`En $x = \dfrac{\pi}{2}$, là où $(\sin x)' = \cos x$ vaut 0.` },
      ],
      utilise: [
        { cible: '5e-4h/trigonometrie#arcs-secteurs', poids: 'utile', rappel: '1 radian intercepte un arc de longueur égale au rayon ; 360° correspondent à $2\\pi$ radians. $\\text{angle}_{rad} = \\text{angle}_{deg} \\times \\dfrac{\\pi}{180}$.' },
      ],
      blocks: [
        {
          kind: 'para',
          text: R`Calculer chaque dérivée par la définition serait long. Pour les fonctions de référence, les fonctions de base comme $x^n$, $\sqrt{x}$ ou $\sin x$, on retient le résultat une fois pour toutes. Le tableau ci-dessous les rassemble.`,
        },
        { kind: 'subheading', text: 'Dérivées de référence' },
        {
          kind: 'featureTable',
          headers: ['f(x)', "f′(x)"],
          rows: [
            ['$x^n$', '$n\\,x^{n-1}$'],
            ['$\\sqrt{x}$ (dérivable pour $x > 0$)', '$\\dfrac{1}{2\\sqrt{x}}$'],
            ['$\\dfrac{1}{x}$', '$-\\dfrac{1}{x^2}$'],
            ['$\\sin x$', '$\\cos x$'],
            ['$\\cos x$', '$-\\sin x$'],
            ['$\\tan x$', '$\\dfrac{1}{\\cos^2 x}$'],
            ['$k$ (constante)', '$0$'],
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — 1⁄x et √x, retrouvées à partir de la définition du nombre dérivé',
          blocks: [
            {
              kind: 'para',
              text:
                'Ce sont les deux entrées les moins évidentes du tableau ci-dessus. Mieux vaut savoir d\'où elles viennent que les apprendre par cœur. Tu peux les retrouver directement, avec la méthode du point [[#derivee-en-un-point]].',
            },
            { kind: 'para', text: '**a.** $f(x) = 1/x$ ($x \\in \\mathbb{R}_0$)' },
            {
              kind: 'para',
              text:
                'Taux d\'accroissement — même dénominateur, puis simplifié par h : ' +
                '$\\dfrac{1/(x+h) - 1/x}{h} = \\dfrac{x-(x+h)}{h \\cdot x(x+h)} = \\dfrac{-h}{h \\cdot x(x+h)} = \\dfrac{-1}{x(x+h)}$',
            },
            { kind: 'para', text: 'Passe à la limite : $f\'(x) = \\displaystyle\\lim_{h \\to 0} \\dfrac{-1}{x(x+h)} = -\\dfrac{1}{x^2}$' },
            { kind: 'para', text: '**b.** $f(x) = \\sqrt{x}$ ($x > 0$ : en 0, on diviserait par $\\sqrt{0}$, et la tangente y est verticale)' },
            {
              kind: 'para',
              text:
                'Forme indéterminée $\\frac{0}{0}$ : multiplie par l\'expression conjuguée : ' +
                '$\\dfrac{\\sqrt{x+h}-\\sqrt{x}}{h} = \\dfrac{(x+h)-x}{h(\\sqrt{x+h}+\\sqrt{x})} = \\dfrac{1}{\\sqrt{x+h}+\\sqrt{x}}$',
            },
            { kind: 'para', text: 'Passe à la limite : $f\'(x) = \\displaystyle\\lim_{h \\to 0} \\dfrac{1}{\\sqrt{x+h}+\\sqrt{x}} = \\dfrac{1}{2\\sqrt{x}}$' },
            {
              kind: 'para',
              text:
                'Les dérivées de sin x et cos x se démontrent aussi par la définition. Mais elles utilisent des limites de trigonométrie qu\'on admet à ce niveau. Retiens simplement le résultat, déjà dans le tableau de référence.',
            },
          ],
        },
        {
          kind: 'illustrationGroup',
          items: [
            {
              kind: 'curvePlot',
              curves: [
                { fn: (x) => Math.sin(x), tone: 'accent', xMax: 6.3 },
                { fn: (x) => x, tone: 'good', xMin: -0.7, xMax: 0.9 },
                { fn: () => 1, tone: 'good', xMin: 0.9, xMax: 2.25 },
              ],
              xMin: -0.8,
              xMax: 6.6,
              xTicks: [Math.PI / 2, (3 * Math.PI) / 2],
              xTickLabels: { [Math.PI / 2]: 'π/2', [(3 * Math.PI) / 2]: '3π/2' },
              fixedYRange: { min: -1.5, max: 1.5 },
              points: [
                { x: 0, y: 0, label: 'pente 1', tone: 'good', labelPos: 'right' },
                { x: Math.PI / 2, y: 1, label: 'pente 0', tone: 'good', labelPos: 'above' },
              ],
              xAxisLabel: 'x',
              yAxisLabel: 'y',
              caption: R`$y = \sin x$ : sa tangente a la pente 1 en 0 et la pente 0 en $\dfrac{\pi}{2}$.`,
            },
            {
              kind: 'curvePlot',
              curves: [{ fn: (x) => Math.cos(x), tone: 'good' }],
              xMin: -0.8,
              xMax: 6.6,
              xTicks: [Math.PI, 2 * Math.PI],
              xTickLabels: { [Math.PI]: 'π', [2 * Math.PI]: '2π' },
              fixedYRange: { min: -1.5, max: 1.5 },
              points: [{ x: 0, y: 1, label: '', tone: 'good' }],
              textLabels: [{ x: 0.35, y: 1.3, text: 'cos 0 = 1', tone: 'good', anchor: 'start' }],
              xAxisLabel: 'x',
              yAxisLabel: 'y',
              caption: R`$y = \cos x$ : sa hauteur en chaque x est la pente de la courbe de $\sin x$.`,
            },
          ],
        },
        {
          kind: 'astuce',
          label: 'Retrouver le signe de (cos x)′ sur le dessin',
          text: R`Regarde la courbe de $\cos x$ : elle descend entre 0 et $\pi$, donc sa dérivée y est négative. C'est bien le cas de $-\sin x$, négative entre 0 et $\pi$. Le signe « − » de $(\cos x)' = -\sin x$ se retrouve ainsi sans calcul.`,
        },
      ],
    },
    {
      id: 'somme-produit-quotient',
      number: 8,
      title: 'Dérivée d\'une somme, d\'un produit, d\'un quotient',
      kicker: 'k·u, u + v, u·v, u⁄v : les règles, leurs démonstrations et leurs pièges',
      titreCourt: 'Somme, produit, quotient',
      partie: 'La fonction dérivée et ses règles',
      essentiel: [
        R`$(k \cdot u)' = k \cdot u'$, $(u+v)' = u'+v'$, $(uv)' = u'v+uv'$ et $\left(\dfrac{u}{v}\right)' = \dfrac{u'v-uv'}{v^2}$.`,
        R`Jamais $(uv)' = u' \cdot v'$ ni $\left(\dfrac{u}{v}\right)' = \dfrac{u'}{v'}$ : le produit et le quotient demandent la formule complète.`,
      ],
      enTroisPhrases: [
        R`On dérive une somme, un produit ou un quotient de fonctions avec des règles.`,
        R`$(u+v)' = u'+v'$ et $(uv)' = u'v+uv'$ : jamais le produit des dérivées.`,
        'Pour un quotient : $\\left(\\dfrac{u}{v}\\right)\' = \\dfrac{u\'v-uv\'}{v^2}$, attention au signe moins.',
      ],
      origineCartes: ['fonction-derivee:1', null, null],
      origineBlocs: ['fonction-derivee:1', 'fonction-derivee:13', 'fonction-derivee:14', 'fonction-derivee:15', 'fonction-derivee:16', 'fonction-derivee:17', 'fonction-derivee:18', 'fonction-derivee:19', 'fonction-derivee:24', 'fonction-derivee:25', 'fonction-derivee:26', 'fonction-derivee:27', 'fonction-derivee:28', 'fonction-derivee:29', null],
      cartes: [
        { question: 'Où est l\'erreur ? « $f(x) = (2x+1)(x^2-3)$, donc $f\'(x) = 2 \\cdot 2x = 4x$. »', reponse: 'Le produit des dérivées : $(uv)\' = u\'v+uv\'$, ici $f\'(x) = 6x^2+2x-6$.' },
        { question: R`$f(x) = x^2\cos x$ : que vaut $f'(x)$ ?`, reponse: R`$2x\cos x-x^2\sin x$, par la règle du produit.` },
        { question: R`Que vaut $\left(\dfrac{1}{v}\right)'$ ?`, reponse: R`$-\dfrac{v'}{v^2}$, là où $v \neq 0$.` },
      ],
      blocks: [
        { kind: 'video', title: 'Règles de dérivation : somme, produit, quotient et règle de la chaîne', youtubeId: 'a-iBVzWtiO8' },
        { kind: 'subheading', text: 'Règles de calcul' },
        {
          kind: 'methode',
          label: 'Les 5 règles de calcul',
          items: [
            '**Constante en facteur** — $(k \\cdot u)\' = k \\cdot u\'$ (exemple : $(5x^3)\' = 15x^2$).',
            '**Somme** — $(u+v)\' = u\'+v\'$ (chaque terme se dérive indépendamment).',
            '**Produit** — $(u \\cdot v)\' = u\'v + uv\'$.',
            '**Quotient** — $(u/v)\' = \\dfrac{u\'v - uv\'}{v^2}$ (l\'ordre compte dans le numérateur : u\' **en premier**).',
            '**Composée (chaîne)** — une fonction appliquée au résultat d\'une autre. Si $f(x)=g(u(x))$, alors $f\'(x) = u\'(x) \\cdot g\'(u(x))$. Dérive « de l\'extérieur vers l\'intérieur », puis multiplie par la dérivée de l\'intérieur.',
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — (k·u)′ = k·u′ et (u + v)′ = u′ + v′',
          blocks: [
            { kind: 'para', text: 'Prends deux fonctions u et v dérivables en x, et un réel k.' },
            { kind: 'para', text: '**a.** Le taux d\'accroissement de $k \\cdot u$ vaut $\\dfrac{k\\,u(x+h)-k\\,u(x)}{h}$ $= k \\cdot \\dfrac{u(x+h)-u(x)}{h}$, qui tend vers $k \\cdot u\'(x)$ quand $h \\to 0$. Donc $(k \\cdot u)\' = k \\cdot u\'$.' },
            { kind: 'para', text: '**b.** Le taux d\'accroissement de $u+v$ vaut $\\dfrac{\\big(u(x+h)+v(x+h)\\big)-\\big(u(x)+v(x)\\big)}{h}$, qu\'on regroupe en $\\dfrac{u(x+h)-u(x)}{h}$ $+\\,\\dfrac{v(x+h)-v(x)}{h}$.' },
            { kind: 'para', text: 'La limite d\'une somme est la somme des limites : quand $h \\to 0$, on obtient $u\'(x)+v\'(x)$. Donc $(u+v)\' = u\'+v\'$.' },
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — la dérivée d’un produit, à partir de la définition',
          blocks: [
            { kind: 'para', text: 'Soit $f = u \\cdot v$, avec u et v dérivables en x. On cherche la limite de $\\dfrac{u(x+h)\\,v(x+h)-u(x)\\,v(x)}{h}$.' },
            { kind: 'para', text: '**L\'astuce : ajouter et retirer** $u(x)\\,v(x+h)$ au numérateur, puis regrouper : $u(x+h)\\,v(x+h)-u(x)\\,v(x)$ $= \\big(u(x+h)-u(x)\\big)\\,v(x+h)$ $+\\,u(x)\\,\\big(v(x+h)-v(x)\\big)$.' },
            { kind: 'para', text: 'On divise par h : $\\dfrac{f(x+h)-f(x)}{h}$ $= \\dfrac{u(x+h)-u(x)}{h} \\cdot v(x+h)$ $+\\,u(x) \\cdot \\dfrac{v(x+h)-v(x)}{h}$.' },
            { kind: 'para', text: 'Quand $h \\to 0$, le premier quotient tend vers $u\'(x)$ et le second vers $v\'(x)$. Et $v(x+h)$ tend vers $v(x)$, car v est dérivable, donc continue (point [[#derivabilite]]). Donc $(uv)\'(x) = u\'(x)\\,v(x)+u(x)\\,v\'(x)$.' },
            { kind: 'para', text: 'Pourquoi pas $u\' \\cdot v\'$ ? Pense à un rectangle de côtés u et v. Quand x avance de h, son aire gagne deux bandes, $v \\cdot \\Delta u$ et $u \\cdot \\Delta v$. Elle gagne aussi un petit coin $\\Delta u \\cdot \\Delta v$, qui devient tout petit comparé à h quand h tend vers 0. C\'est l\'atelier « le rectangle qui grandit ».' },
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — (x²)′ = 2x, (x³)′ = 3x², puis (xⁿ)′ = n·xⁿ⁻¹',
          blocks: [
            { kind: 'para', text: '**a.** $(x+h)^2-x^2 = 2xh+h^2$ : le taux d\'accroissement vaut $2x+h$, qui tend vers $2x$. Donc $(x^2)\' = 2x$.' },
            { kind: 'para', text: '**b.** $(x+h)^3-x^3 = 3x^2h+3xh^2+h^3$ : le taux vaut $3x^2+3xh+h^2$, qui tend vers $3x^2$. Donc $(x^3)\' = 3x^2$.' },
            { kind: 'para', text: '**c. De proche en proche.** Suppose que $(x^n)\' = n\\,x^{n-1}$ pour un entier $n \\geq 1$ (c\'est vrai pour $n = 1$ : $(x)\' = 1$). Comme $x^{n+1} = x \\cdot x^n$, la règle du produit donne $(x^{n+1})\' = 1 \\cdot x^n+x \\cdot n\\,x^{n-1} = (n+1)\\,x^n$.' },
            { kind: 'para', text: 'La formule passe donc d\'un entier n au suivant. Elle est vraie pour $n = 1$, donc pour 2, puis pour 3, puis pour 4… donc pour tout entier $n \\geq 1$. C\'est un raisonnement par récurrence.' },
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — la dérivée d’un quotient, à partir de celle de 1⁄v',
          blocks: [
            { kind: 'para', text: '**a. La dérivée de** $\\dfrac{1}{v}$, avec v dérivable et $v(x) \\neq 0$. Le taux d\'accroissement vaut $\\dfrac{1}{h}\\left(\\dfrac{1}{v(x+h)}-\\dfrac{1}{v(x)}\\right) = \\dfrac{v(x)-v(x+h)}{h\\,v(x)\\,v(x+h)}$ $= -\\dfrac{v(x+h)-v(x)}{h} \\cdot \\dfrac{1}{v(x)\\,v(x+h)}$.' },
            { kind: 'para', text: 'Quand $h \\to 0$, il tend vers $-v\'(x) \\cdot \\dfrac{1}{v(x)^2}$ : $\\left(\\dfrac{1}{v}\\right)\' = -\\dfrac{v\'}{v^2}$ (la ligne $\\dfrac{1}{u}$ du tableau de la règle de la chaîne, point [[#regle-chaine]]).' },
            { kind: 'para', text: '**b. Le quotient est un produit** : $\\dfrac{u}{v} = u \\cdot \\dfrac{1}{v}$. La règle du produit donne $\\left(\\dfrac{u}{v}\\right)\' = u\' \\cdot \\dfrac{1}{v}+u \\cdot \\left(-\\dfrac{v\'}{v^2}\\right)$ $= \\dfrac{u\'v}{v^2}-\\dfrac{uv\'}{v^2} = \\dfrac{u\'v-uv\'}{v^2}$.' },
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — (tan x)′ = 1 / cos² x',
          blocks: [
            { kind: 'para', text: '$\\tan x = \\dfrac{\\sin x}{\\cos x}$, pour $\\cos x \\neq 0$. Avec $u = \\sin x$, $u\' = \\cos x$, $v = \\cos x$ et $v\' = -\\sin x$, la règle du quotient donne :' },
            { kind: 'para', text: '$(\\tan x)\' = \\dfrac{\\cos x \\cdot \\cos x-\\sin x \\cdot (-\\sin x)}{\\cos^2 x}$ $= \\dfrac{\\cos^2 x+\\sin^2 x}{\\cos^2 x} = \\dfrac{1}{\\cos^2 x}$, car $\\cos^2 x+\\sin^2 x = 1$.' },
            { kind: 'para', text: 'En coupant la fraction en deux, $\\dfrac{\\cos^2 x}{\\cos^2 x}+\\dfrac{\\sin^2 x}{\\cos^2 x}$, on obtient aussi $(\\tan x)\' = 1+\\tan^2 x$.' },
          ],
        },
        {
          kind: 'exemple',
          badge: 'règle du produit',
          formula: '$f(x) = (2x+1)(x^2-3)$. Calcule f\'(x).',
          steps: [
            { tag: 'identifier u et v', text: '$u(x)=2x+1$, $u\'(x)=2$ ; $v(x)=x^2-3$, $v\'(x)=2x$' },
            { tag: 'appliquer (uv)\'=u\'v+uv\'', text: '$f\'(x) = 2(x^2-3) + (2x+1)(2x) = 2x^2-6 + 4x^2+2x$' },
          ],
          result: { tag: 'résultat, réduit', text: '$f\'(x) = 6x^2 + 2x - 6$' },
        },
        {
          kind: 'para',
          text:
            'Vérification par développement direct : $f(x)=(2x+1)(x^2-3)=2x^3+x^2-6x-3$. Sa dérivée ' +
            'terme à terme redonne bien $6x^2+2x-6$.',
        },
        {
          kind: 'wrongRight',
          wrongTag: 'piège — produit des dérivées',
          wrong: '$u\'(x) \\cdot v\'(x) = 2 \\cdot 2x = 4x \\neq f\'(x)$',
          rightTag: 'correct — règle du produit',
          right: '$u\'v+uv\' = 6x^2+2x-6 = f\'(x)$',
        },
        {
          kind: 'atelier',
          tag: 'rectangle-produit-widget',
          label: 'Manipule toi-même : le rectangle qui grandit',
          caption:
            'Un rectangle de côtés $u$ et $v$ : quand x avance de h, son aire gagne deux bandes, $v\\cdot\\Delta u$ et $u\\cdot\\Delta v$. Elle gagne aussi un petit coin $\\Delta u\\cdot\\Delta v$. Fais tendre h vers 0 : les bandes donnent $u\'v+uv\'$ et le coin disparaît. $u\'\\cdot v\'$ n\'est donc jamais la dérivée.',
        },
        {
          kind: 'attention',
          label: '(uv)\' ≠ u\'·v\', et (u⁄v)\' ≠ u\'⁄v\'',
          text:
            'C\'est l\'erreur la plus fréquente de ce chapitre. On dérive chaque facteur d\'un produit ou d\'un quotient **séparément**, puis on recombine le tout. Seules la somme et la composition ont une règle « simple ». Le produit et le quotient demandent **toujours** la formule complète : $u\'v+uv\'$ ou $\\dfrac{u\'v-uv\'}{v^2}$. Jamais de raccourci !',
        },
        {
          kind: 'exemple',
          badge: 'règle du quotient',
          formula: '$f(x) = \\dfrac{x^2+1}{x-2}$. Calcule f\'(x).',
          steps: [
            { tag: 'identifier u et v', text: '$u(x)=x^2+1$, $u\'(x)=2x$ ; $v(x)=x-2$, $v\'(x)=1$' },
            {
              tag: 'appliquer (u⁄v)\'=(u\'v−uv\') / v², ordre du numérateur respecté',
              text: '$f\'(x) = \\dfrac{2x(x-2) - (x^2+1)(1)}{(x-2)^2} = \\dfrac{2x^2-4x-x^2-1}{(x-2)^2}$',
            },
          ],
          result: { tag: 'résultat, réduit', text: '$f\'(x) = \\dfrac{x^2-4x-1}{(x-2)^2}$' },
        },
        {
          kind: 'exemple',
          badge: 'avec un cosinus, puis une division par x²',
          formula: R`Calcule la dérivée de $f(x) = x^2\cos x$, puis celle de $g(x) = \dfrac{3x+2}{x^2}$, pour $x \neq 0$.`,
          steps: [
            { tag: 'f est un produit : u = x², v = cos x', text: R`$u' = 2x$ et $v' = -\sin x$, donc $f'(x) = 2x\cos x+x^2(-\sin x) = 2x\cos x-x^2\sin x$` },
            { tag: 'g est un quotient : u = 3x + 2, v = x²', text: R`$g'(x) = \dfrac{3 \cdot x^2-(3x+2) \cdot 2x}{x^4} = \dfrac{-3x^2-4x}{x^4}$` },
            { tag: 'simplifier par x', text: R`$g'(x) = \dfrac{-x(3x+4)}{x^4} = -\dfrac{3x+4}{x^3}$` },
          ],
          result: { tag: 'à retenir', text: R`Le signe « − » de $(\cos x)'$ et l'ordre $u'v-uv'$ du quotient sont les deux pièges de ces calculs.` },
        },
      ],
    },
    {
      id: 'regle-chaine',
      number: 9,
      title: 'Dérivée d\'une fonction composée',
      kicker: 'règle de la chaîne : dériver l\'extérieur, puis multiplier par la dérivée de l\'intérieur',
      titreCourt: 'Règle de la chaîne',
      partie: 'La fonction dérivée et ses règles',
      essentiel: [
        R`Si $f(x) = g(u(x))$, alors $f'(x) = g'(u(x)) \cdot u'(x)$. On dérive la fonction extérieure, puis on multiplie par la dérivée de l'intérieur.`,
        R`Cas courants : $(u^n)' = n\,u^{n-1} \cdot u'$, $(\sqrt{u})' = \dfrac{u'}{2\sqrt{u}}$, $(\sin u)' = u'\cos u$. N'oublie jamais le facteur $u'$.`,
      ],
      enTroisPhrases: [
        R`Une fonction composée est une fonction appliquée au résultat d'une autre.`,
        R`On dérive l'extérieur, puis on multiplie par la dérivée de l'intérieur.`,
        R`Le piège : oublier ce facteur, comme dans $(2x-1)^3$, où il vaut 2.`,
      ],
      origineCartes: ['fonction-derivee:2', null, null],
      origineBlocs: [null, 'fonction-derivee:20', 'fonction-derivee:21', 'fonction-derivee:22', 'fonction-derivee:23', 'fonction-derivee:30', 'fonction-derivee:31', null, null, null, 'fonction-derivee:32', 'fonction-derivee:33', 'fonction-derivee:34', 'fonction-derivee:35'],
      cartes: [
        { question: '$f(x) = (2x-1)^3$ : que vaut $f\'(x)$ ?', reponse: '$f\'(x) = 2 \\cdot 3(2x-1)^2 = 6(2x-1)^2$ : sans oublier le facteur $u\'(x) = 2$.' },
        { question: R`Où est l'erreur ? « $\left((x^2-4x)^3\right)' = 3(x^2-4x)^2$. »`, reponse: R`Il manque la dérivée de l'intérieur : $3(x^2-4x)^2(2x-4)$.` },
        { question: R`Que vaut $\left(\sin(x^2+3)\right)'$ ?`, reponse: R`$2x\cos(x^2+3)$.` },
      ],
      utilise: [
        { cible: '5e-4h/fonctions-composees#composer-deux-fonctions', poids: 'indispensable', rappel: '$(f\\circ g)(x) = f(g(x))$ se lit « f rond g » et se calcule de droite à gauche : d\'abord g, ensuite f. En général, $f\\circ g \\ne g\\circ f$.' },
        { cible: '5e-4h/fonctions-composees#decomposer-fonction', poids: 'indispensable', rappel: 'Décomposer : repère la toute dernière opération effectuée (la fonction la plus extérieure), enlève-la, recommence. Recompose ta chaîne à la fin : tu dois retrouver h(x) exactement.' },
      ],
      blocks: [
        {
          kind: 'para',
          text: R`La **règle de la chaîne** dérive une fonction composée : une fonction appliquée au résultat d'une autre. Si $f(x) = g(u(x))$, avec u dérivable en x et g dérivable en $u(x)$, alors $f'(x) = g'(u(x)) \cdot u'(x)$. On dérive d'abord la fonction extérieure g, en gardant l'intérieur $u(x)$ tel quel. Puis on multiplie par la dérivée de l'intérieur. Cette règle est admise.`,
        },
        { kind: 'subheading', text: 'La règle de la chaîne : cas particuliers courants' },
        {
          kind: 'featureTable',
          headers: ['f(x) — u fonction dérivable de x', "f′(x)"],
          rows: [
            ['$u^n$', "$n\\,u^{n-1} \\cdot u'$"],
            ['$\\dfrac{1}{u}$', "$-\\dfrac{u'}{u^2}$"],
            ['$\\sqrt{u}$ (avec $u > 0$)', "$\\dfrac{u'}{2\\sqrt{u}}$"],
            ['$\\sin u$', "$u' \\cos u$"],
            ['$\\cos u$', "$-u' \\sin u$"],
            ['$\\tan u$', "$\\dfrac{u'}{\\cos^2 u}$"],
          ],
        },
        {
          kind: 'para',
          text:
            'Ce tableau vient directement de la formule générale. Par exemple, pour $f(x)=u^n$ : $g(u)=u^n$, donc $g\'(u)=n\\,u^{n-1}$, et $f\'(x)=u\'(x) \\cdot g\'(u(x))=n\\,u^{n-1} \\cdot u\'$. Chaque ligne du tableau n\'est qu\'une application de cette même règle, avec une « extérieure » g différente à chaque fois.',
        },
        {
          kind: 'para',
          text:
            '**Une autre notation.** Leibniz écrivait la dérivée $\\dfrac{dy}{dx}$. C\'est un « tout petit écart de y » divisé par un « tout petit écart de x ». C\'est le taux d\'accroissement, à la limite. La règle de la chaîne s\'y lit presque comme une simplification de fractions : $\\dfrac{dy}{dx} = \\dfrac{dy}{du} \\cdot \\dfrac{du}{dx}$. Tu retrouveras cette notation en physique.',
        },
        {
          kind: 'exemple',
          badge: 'règle de la chaîne (composée)',
          formula: '$f(x) = (2x-1)^3$. Calcule f\'(x).',
          steps: [
            { tag: 'décomposer — intérieure u(x)=2x−1, extérieure g(u)=u³', text: '$u\'(x)=2$ ; $g\'(u)=3u^2$' },
            { tag: 'appliquer f′(x)=u′(x)·g′(u(x))', text: '$f\'(x) = 2 \\cdot 3(2x-1)^2 = 6(2x-1)^2$' },
          ],
          result: { tag: 'résultat', text: '$f\'(x) = 6(2x-1)^2$' },
          illustration: {
            kind: 'chain',
            stages: ['u=2x−1'],
            highlightIndex: 0,
            outputLabel: '(2x−1)³',
            caption:
              'décomposition de $f(x)=(2x-1)^3$ — intérieure $u(x)=2x-1$ (encadré), sortie $g(u)=u^3$. ' +
              'On dérive l\'extérieure g d\'abord ($3u^2$), puis on multiplie par $u\'(x)=2$ : ' +
              'l\'ordre inverse de la construction.',
          },
        },
        {
          kind: 'para',
          text:
            'Vérification par développement direct : $(2x-1)^3=8x^3-12x^2+6x-1$, dérivée $= ' +
            '24x^2-24x+6$. Et $6(2x-1)^2=6(4x^2-4x+1)=24x^2-24x+6$. Les deux méthodes tombent ' +
            'exactement d\'accord.',
        },
        {
          kind: 'exemple',
          badge: 'dériver une composée en deux étapes',
          formula: R`$f(x) = (x^2-4x)^3$. Calcule $f'(x)$ en deux étapes.`,
          steps: [
            { tag: 'décomposer', text: R`intérieur : $u(x) = x^2-4x$ ; extérieur : « élever au cube », $g(u) = u^3$` },
            { tag: "étape 1 — dériver l'extérieur, en gardant l'intérieur", text: R`$g'(u) = 3u^2 = 3(x^2-4x)^2$` },
            { tag: "étape 2 — multiplier par la dérivée de l'intérieur", text: R`$u'(x) = 2x-4$` },
          ],
          result: { tag: 'résultat', text: R`$f'(x) = 3(x^2-4x)^2(2x-4) = 6(x-2)(x^2-4x)^2$` },
        },
        {
          kind: 'wrongRight',
          wrongTag: "piège — dérivée de l'intérieur oubliée",
          wrong: R`$f'(x) = 3(x^2-4x)^2$`,
          rightTag: 'correct — on multiplie par u′(x) = 2x − 4',
          right: R`$f'(x) = 3(x^2-4x)^2(2x-4)$`,
        },
        {
          kind: 'exemple',
          badge: 'composée avec un sinus',
          formula: R`$f(x) = \sin(x^2+3)$. Calcule $f'(x)$.`,
          steps: [
            { tag: 'décomposer', text: R`$x \to x^2+3 \to \sin(x^2+3)$ : intérieur $u(x) = x^2+3$, extérieur : le sinus` },
            { tag: "dériver l'extérieur, puis multiplier", text: R`$f'(x) = \cos(x^2+3) \cdot (x^2+3)' = \cos(x^2+3) \cdot 2x$` },
          ],
          result: { tag: 'résultat', text: R`$f'(x) = 2x\cos(x^2+3)$` },
        },
        {
          kind: 'atelier',
          tag: 'engrenages-chaine-widget',
          label: 'Manipule toi-même : les engrenages de la chaîne',
          caption:
            'Trois roues $x \\to u \\to y$, avec $u = 2x-1$ et $y = u^3$ comme dans l\'exemple. Quand x avance un peu, u tourne 2 fois plus, et y tourne $3u^2$ fois plus que u. Les « vitesses » se multiplient : $\\dfrac{dy}{dx} = \\dfrac{du}{dx} \\cdot \\dfrac{dy}{du}$.',
        },
        {
          kind: 'astuce',
          label: 'Repérer d\'abord la structure, avant de dériver',
          text:
            'Avant tout calcul, demande-toi : est-ce une **somme** de termes séparés (règle de base) ? Un **produit** de deux facteurs ? Un **quotient** ? Ou une fonction « dans » une autre (composée) ? Repère ça d\'abord : tu éviteras d\'appliquer la mauvaise règle. Piège fréquent : traiter une composée (ex. $\\sin(2x)$) comme si l\'intérieur ne comptait pas. On oublie alors le facteur de la chaîne ! Et simplifie d\'abord quand c\'est possible : $3x^2 \\cdot x^4 = 3x^6$ se dérive directement en $18x^5$, sans règle du produit.',
        },
        {
          kind: 'historique',
          titre: 'Le premier manuel qui réunit tout le calcul différentiel',
          text:
            'En 1748, l\'Italienne **Maria Gaetana Agnesi** publie Instituzioni Analitiche. C\'est le premier livre qui présente, de façon claire et complète, tout le calcul différentiel **et** intégral. On y trouve exactement les règles de dérivation que tu viens d\'apprendre : somme, produit, quotient, composée. Pour la première fois, elles forment un vrai cours bien construit, et non une suite d\'articles de recherche dispersés. Le livre est traduit dans plusieurs langues et utilisé dans toute l\'Europe pendant des dizaines d\'années. En 1750, à 32 ans, Agnesi devient la première femme nommée professeure de mathématiques dans une université, à Bologne. Elle n\'y a pourtant jamais enseigné : elle a préféré se consacrer à aider les pauvres et les malades.',
          image: {
            src: '/images/historique/agnesi.jpg',
            alt: 'Portrait de Maria Gaetana Agnesi',
            caption: 'Maria Gaetana Agnesi (1718–1799), gravure, 18e siècle.',
          },
        },
        {
          kind: 'entrainement',
          title: 'Fonction dérivée',
          generatorId: '5gen27',
          description: [
            'Reconnais la structure de f(x) : règle de base, produit, quotient ou composée. ' +
              'Décompose-la si besoin, puis calcule f′(x) — avec ou sans fonctions trigonométriques.',
          ],
          chantier: '5e-4h',
          whereLabel: '5e (4h) → « 27. Fonction dérivée »',
        },
      ],
    },
    {
      id: 'sens-variation',
      number: 10,
      title: 'Signe de f′ et sens de variation',
      kicker: 'f′ > 0 : croissante ; f′ < 0 : décroissante ; f′ qui change de signe : extremum local',
      titreCourt: 'Signe de f′',
      partie: 'Signe de f′ et de f″ : étudier une fonction',
      anciensIds: ['signe-derivees'],
      essentiel: [
        '$f\' > 0$ : f croissante ; $f\' < 0$ : f décroissante. Si $f\'(a) = 0$ **et** f′ change de signe en a, f a un extremum local en a. C\'est un maximum si f′ passe de + à −.',
        R`$f'(a) = 0$ ne suffit pas : il faut aussi que f′ change de signe autour de a.`,
      ],
      enTroisPhrases: [
        R`Le signe de $f'$ dit si la courbe de $f$ monte ou descend.`,
        R`Si $f' > 0$, $f$ est croissante ; si $f' < 0$, elle est décroissante.`,
        R`Un extremum local demande que $f'$ change de signe, pas seulement $f'(a) = 0$.`,
      ],
      origineCartes: ['signe-derivees:0', null, null],
      origineBlocs: ['signe-derivees:0', 'signe-derivees:1', 'signe-derivees:2', 'signe-derivees:3', null, 'signe-derivees:7', 'signe-derivees:8'],
      cartes: [
        { question: 'f′ passe de − à + en a : quelle conclusion ?', reponse: 'f décroît puis croît : minimum local en a.' },
        { question: R`$f(x) = 2x^3-3x^2-12x+5$ : où f est-elle décroissante ?`, reponse: R`Sur $[-1\,;2]$ : $f'(x) = 6(x+1)(x-2)$ y est négative.` },
        { question: R`f′ vaut 0 en a, mais reste positive des deux côtés : extremum ?`, reponse: R`Non : f reste croissante. C'est un point critique sans extremum.` },
      ],
      blocks: [
        { kind: 'video', title: 'Signe de f′ et de f″ : variations, extremums, concavité, point d\'inflexion', youtubeId: 'oSM5X-KVRrk' },
        {
          kind: 'para',
          text:
            'Tu sais maintenant définir f′(a) (point [[#derivee-en-un-point]]) et l\'interpréter comme la pente d\'une tangente (point [[#tangente-equation]]). Tu sais aussi calculer f′(x) avec les règles de calcul (points [[#somme-produit-quotient,#regle-chaine]]). Il reste à voir ce que le **signe** de f′ (et de f″) dit de f. Il donne son sens de variation, sa concavité et la place de ses extremums. La concavité, c\'est la forme de la courbe : en bol ou en dôme.',
        },
        {
          kind: 'intuition',
          label: 'Pense à une colline',
          text:
            'Au sommet d\'une colline, la pente est nulle : c\'est plat pendant un instant, avant de redescendre. Même chose au fond d\'une vallée. Un extremum, c\'est un maximum (le point le plus haut des environs) ou un minimum (le plus bas). Voilà pourquoi un extremum d\'une courbe sans pointe a une tangente **horizontale** : $f\'(a)=0$. Mais attention, une pente nulle ne suffit pas. Il faut aussi que la pente change vraiment de signe autour de ce point. Sinon, ce n\'est qu\'un replat, pas un vrai sommet.',
        },
        {
          kind: 'rappel',
          label: 'Rappel — signe de f′ ⟺ sens de variation de f',
          items: [
            '$f\'(x) > 0$ sur un intervalle ⟹ f est **croissante** sur cet intervalle (la courbe monte).',
            '$f\'(x) < 0$ sur un intervalle ⟹ f est **décroissante** sur cet intervalle (la courbe descend).',
            '$f\'(a) = 0$ **et** f′ **change de signe** en a ⟹ f admet un **extremum local** en a. C\'est un maximum si f′ passe de + à −, un minimum si f′ passe de − à +. Local veut dire : le plus haut ou le plus bas tout près de a, pas forcément sur toute la courbe. Ce cas vaut pour une fonction dérivable, en un point à l\'intérieur de son domaine. Les points où f′(a) n\'existe pas sont vus au point [[#derivabilite]].',
          ],
        },
        {
          kind: 'exempleLibre',
          label: "Exemple résolu — variations et extremums d'une cubique",
          blocks: [
            { kind: 'para', text: R`Étudie le sens de variation de $f(x) = 2x^3-3x^2-12x+5$ et trouve ses extremums locaux.` },
            { kind: 'para', text: R`**Dérivée** : $f'(x) = 6x^2-6x-12 = 6(x^2-x-2) = 6(x+1)(x-2)$. Elle s'annule en $-1$ et en $2$.` },
            { kind: 'para', text: R`**Signe** : une valeur test dans chaque intervalle suffit. $f'(-2) = 24 > 0$, $f'(0) = -12 < 0$ et $f'(3) = 24 > 0$.` },
            {
              kind: 'signTable',
              caption: 'Signe de f′(x) = 6(x + 1)(x − 2) et variations de f',
              rows: [
                {
                  label: 'x',
                  cells: [
                    { text: '−∞', tone: 'plain' },
                    { text: '', tone: 'plain' },
                    { text: '−1', tone: 'zero' },
                    { text: '', tone: 'plain' },
                    { text: '2', tone: 'zero' },
                    { text: '', tone: 'plain' },
                    { text: '+∞', tone: 'plain' },
                  ],
                },
                {
                  label: 'Signe de f′(x)',
                  cells: [
                    { text: '', tone: 'plain' },
                    { text: '+', tone: 'pos' },
                    { text: '0', tone: 'zero' },
                    { text: '−', tone: 'neg' },
                    { text: '0', tone: 'zero' },
                    { text: '+', tone: 'pos' },
                    { text: '', tone: 'plain' },
                  ],
                },
                {
                  label: 'Variations de f',
                  cells: [
                    { text: '', tone: 'plain' },
                    { text: '↗', tone: 'plain' },
                    { text: 'max (12)', tone: 'zero' },
                    { text: '↘', tone: 'plain' },
                    { text: 'min (−15)', tone: 'zero' },
                    { text: '↗', tone: 'plain' },
                    { text: '', tone: 'plain' },
                  ],
                },
              ],
            },
            { kind: 'para', text: R`**Conclusion** : f est croissante sur $]-\infty\,;-1]$, décroissante sur $[-1\,;2]$, puis croissante sur $[2\,;+\infty[$. Maximum local $f(-1) = 12$, minimum local $f(2) = -15$ : f′ change bien de signe aux deux zéros.` },
          ],
        },
        {
          kind: 'attention',
          label: 'f′(a)=0 ne garantit pas un extremum',
          text:
            'Prends une fonction dérivable et un point intérieur, pas à un bout du domaine. Là, la condition $f\'(a)=0$ est **nécessaire** pour un extremum local : sans elle, pas d\'extremum. Mais elle ne suffit jamais à elle seule. Il faut en plus que f′ **change vraiment de signe** autour de a. Le point [[#etude-locale]] montre un cas classique où ça échoue : un point critique sans extremum, $f(x)=x^3$ en $x=0$.',
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — en un extremum intérieur où f est dérivable, f′(a) = 0',
          blocks: [
            { kind: 'para', text: 'Suppose que f admet un maximum local en a, intérieur à son domaine, et que f est dérivable en a. Pour h assez proche de 0, $f(a+h) \\leq f(a)$, donc $f(a+h)-f(a) \\leq 0$.' },
            { kind: 'para', text: '**À droite** ($h > 0$) : un nombre négatif ou nul divisé par un nombre positif, donc $\\dfrac{f(a+h)-f(a)}{h} \\leq 0$. Sa limite quand $h \\to 0^+$ vérifie donc $f\'(a) \\leq 0$.' },
            { kind: 'para', text: '**À gauche** ($h < 0$) : on divise par un nombre négatif, donc $\\dfrac{f(a+h)-f(a)}{h} \\geq 0$. Sa limite quand $h \\to 0^-$ vérifie donc $f\'(a) \\geq 0$.' },
            { kind: 'para', text: 'f est dérivable en a : ces deux limites sont le même nombre $f\'(a)$, qui vérifie $f\'(a) \\leq 0$ et $f\'(a) \\geq 0$. Donc $f\'(a) = 0$. Pour un minimum local, même raisonnement, inégalités inversées.' },
            { kind: 'para', text: 'Les deux hypothèses comptent. À une borne (une extrémité) d\'un intervalle fermé, un seul côté existe (point [[#extrema-bornes]]). En un point anguleux comme $|x|$ en 0, les deux limites diffèrent et $f\'(0)$ n\'existe pas.' },
          ],
        },
      ],
    },
    {
      id: 'concavite',
      number: 11,
      title: 'Signe de f″ et concavité',
      kicker: 'f″ > 0 : convexe (∪) ; f″ < 0 : concave (∩) ; f″ qui change de signe : point d\'inflexion',
      titreCourt: 'Signe de f″',
      partie: 'Signe de f′ et de f″ : étudier une fonction',
      essentiel: [
        '$f\'\' > 0$ : f convexe ($\\cup$) ; $f\'\' < 0$ : f concave ($\\cap$) ; un point d\'inflexion est un point où f″ change de signe.',
        R`Avec f′, on lit l'allure : si $f' > 0$ et $f'' > 0$, la courbe monte de plus en plus vite. $f''(a) = 0$ seul ne suffit pas : pense à $x^4$ en 0.`,
      ],
      enTroisPhrases: [
        R`La dérivée seconde $f''$ est la dérivée de $f'$ ; son signe donne la forme de la courbe.`,
        R`Si $f'' > 0$, $f$ est convexe, en forme de bol ; si $f'' < 0$, elle est concave.`,
        'Un point d\'inflexion est un point où $f\'\'$ change de signe.',
      ],
      origineCartes: ['signe-derivees:1', null, null],
      origineBlocs: ['signe-derivees:4', 'signe-derivees:5', 'signe-derivees:6', null, 'signe-derivees:9', null, null, null, 'signe-derivees:13', 'signe-derivees:15'],
      cartes: [
        { question: 'Où est l\'erreur ? « $f\'\'(x) > 0$ sur cet intervalle, donc f y est croissante. »', reponse: 'f″ donne la **forme** (convexe, $\\cup$), pas le sens de variation, qui se lit sur f′.' },
        { question: R`Où est l'erreur ? « $f''(0) = 0$, donc $f(x) = x^4$ a un point d'inflexion en 0. »`, reponse: R`$f''(x) = 12x^2 \geq 0$ ne change pas de signe : pas de point d'inflexion.` },
        { question: R`$f' > 0$ et $f'' < 0$ : comment monte la courbe ?`, reponse: 'Elle monte de moins en moins vite.' },
      ],
      blocks: [
        {
          kind: 'rappel',
          label: 'Rappel — signe de f″ ⟺ concavité de f',
          items: [
            'f″ est la dérivée de f′ : c\'est la **dérivée seconde** de f. $f\'\'(x) > 0$ sur un intervalle ⟹ f est **convexe** (symbole ∪). La courbe a la forme d\'un « bol » et reste au-dessus de chacune de ses tangentes.',
            '$f\'\'(x) < 0$ sur un intervalle ⟹ f est **concave** (symbole ∩). La courbe a la forme d\'un « dôme » et reste en dessous de chacune de ses tangentes.',
            'Un **point d\'inflexion** est un point où f″ **change de signe**. La courbe y traverse sa tangente : elle passe d\'une forme (bol ou dôme) à l\'autre.',
          ],
        },
        {
          kind: 'exemple',
          badge: 'signe de f′ et de f″ sur une cubique',
          formula: '$f(x) = x^3 - 3x$. Étudie le signe de f\'(x) et de f\'\'(x), et déduis-en variations, extremums et concavité.',
          steps: [
            { tag: 'dériver une première fois', text: '$f\'(x) = 3x^2-3 = 3(x-1)(x+1)$' },
            {
              tag: 'signe de f′ — racines en x=−1 et x=1',
              text: '$x<-1$ : $f\'(x)>0$ (croissante) ; $-1<x<1$ : $f\'(x)<0$ (décroissante) ; $x>1$ : $f\'(x)>0$ (croissante)',
            },
            { tag: 'extremums — là où f′ change de signe', text: 'maximum local en $x=-1$ : $f(-1)=-1+3=2$ ; minimum local en $x=1$ : $f(1)=1-3=-2$' },
            { tag: 'dériver une seconde fois', text: '$f\'\'(x) = 6x$' },
          ],
          result: {
            tag: 'concavité et point d\'inflexion',
            text: '$f\'\'(x)<0$ pour $x<0$ (concave, ∩) ; $f\'\'(x)>0$ pour $x>0$ (convexe, ∪) ; $f\'\'(0)=0$ avec changement de signe ⟹ **point d\'inflexion en (0;0)**.',
          },
          illustration: {
            kind: 'curvePlot',
            curves: [
              { fn: (x) => x * x * x - 3 * x, tone: 'good', xMin: -2.1, xMax: -1 },
              { fn: (x) => x * x * x - 3 * x, tone: 'bad', xMin: -1, xMax: 1 },
              { fn: (x) => x * x * x - 3 * x, tone: 'good', xMin: 1, xMax: 2.1 },
            ],
            xMin: -2.5,
            xMax: 2.5,
            xTicks: [],
            fixedYRange: { min: -3.5, max: 3.5 },
            points: [
              { x: -1, y: 2, label: 'max local (−1;2)', tone: 'good', labelPos: 'above' },
              { x: 1, y: -2, label: 'min local (1;−2)', tone: 'bad', labelPos: 'below' },
              { x: 0, y: 0, label: '', tone: 'accent' },
            ],
            textLabels: [{ x: -0.15, y: -0.8, text: 'inflexion (0;0)', tone: 'accent', anchor: 'end' }],
            xAxisLabel: 'x',
            yAxisLabel: 'f(x)',
            caption: 'f(x)=x³−3x — vert = f′>0 (croissante), rouge = f′<0 (décroissante), point orange = inflexion',
          },
        },
        {
          kind: 'atelier',
          tag: 'f-fprime-fseconde-widget',
          label: 'Manipule toi-même : f, f′ et f″ côte à côte',
          caption:
            'Fais glisser x. La pente de la tangente à f (violet) est exactement la hauteur du point sur f′. Le signe de f″ donne la forme de f (vert : convexe ∪, orange : concave ∩). Mode « devine f′ » : esquisse f′ avant de la révéler. Mode « lecture inverse » : retrouve les variations de f à partir de f′ seule (comme au point [[#lecture-graphique-derivees]]).',
        },
        {
          kind: 'attention',
          label: 'f″(a) = 0 ne garantit pas un point d\'inflexion',
          text: R`Pour $f(x) = x^4$, on trouve $f''(x) = 12x^2$, donc $f''(0) = 0$. Pourtant $12x^2$ reste positif des deux côtés de 0 : la courbe garde sa forme de bol. Il n'y a pas de point d'inflexion en 0. Comme pour un extremum avec f′, il faut que f″ change vraiment de signe.`,
        },
        {
          kind: 'astuce',
          label: 'Lire d\'abord f′, puis seulement f″',
          text:
            'Ne mélange jamais les deux lectures. Le signe de f′ renseigne sur la **direction** de la courbe (monte/descend). Le signe de f″ renseigne sur sa **forme** (bol/dôme). Un extremum se lit sur f′, un point d\'inflexion se lit sur f″. Jamais l\'inverse !',
        },
        {
          kind: 'para',
          text: R`Les deux signes se lisent ensemble. Le signe de f′ dit si la courbe monte ou descend. Le signe de f″ dit si elle le fait de plus en plus vite ou de moins en moins vite.`,
        },
        {
          kind: 'featureTable',
          headers: ['Signe de f′', 'Signe de f″', 'La courbe de f…'],
          rows: [
            [R`$f' > 0$`, R`$f'' > 0$`, 'monte de plus en plus vite'],
            [R`$f' > 0$`, R`$f'' < 0$`, 'monte de moins en moins vite'],
            [R`$f' < 0$`, R`$f'' < 0$`, 'descend de plus en plus vite'],
            [R`$f' < 0$`, R`$f'' > 0$`, 'descend de moins en moins vite'],
          ],
        },
        {
          kind: 'illustrationGroup',
          items: [
            {
              kind: 'curvePlot',
              curves: [{ fn: (x) => x * x, tone: 'accent', xMin: 0.2, xMax: 2 }],
              xMin: 0,
              xMax: 2.2,
              xTicks: [],
              compact: true,
              fixedYRange: { min: -0.3, max: 4.4 },
              xAxisLabel: 'x',
              yAxisLabel: 'y',
              caption: R`$f' > 0$, $f'' > 0$ : monte de plus en plus vite`,
            },
            {
              kind: 'curvePlot',
              curves: [{ fn: (x) => -x * x + 4 * x, tone: 'accent', xMin: 0, xMax: 1.8 }],
              xMin: 0,
              xMax: 2.2,
              xTicks: [],
              compact: true,
              fixedYRange: { min: -0.3, max: 4.4 },
              xAxisLabel: 'x',
              yAxisLabel: 'y',
              caption: R`$f' > 0$, $f'' < 0$ : monte de moins en moins vite`,
            },
            {
              kind: 'curvePlot',
              curves: [{ fn: (x) => 4 - x * x, tone: 'accent', xMin: 0.2, xMax: 2 }],
              xMin: 0,
              xMax: 2.2,
              xTicks: [],
              compact: true,
              fixedYRange: { min: -0.3, max: 4.4 },
              xAxisLabel: 'x',
              yAxisLabel: 'y',
              caption: R`$f' < 0$, $f'' < 0$ : descend de plus en plus vite`,
            },
            {
              kind: 'curvePlot',
              curves: [{ fn: (x) => x * x - 4 * x + 4, tone: 'accent', xMin: 0, xMax: 1.8 }],
              xMin: 0,
              xMax: 2.2,
              xTicks: [],
              compact: true,
              fixedYRange: { min: -0.3, max: 4.4 },
              xAxisLabel: 'x',
              yAxisLabel: 'y',
              caption: R`$f' < 0$, $f'' > 0$ : descend de moins en moins vite`,
            },
          ],
        },
        {
          kind: 'application',
          titre: "Trouver le moment où une épidémie progresse le plus vite",
          illustrations: [
            {
              kind: 'curvePlot',
              curves: [{ fn: (t) => 10 / (1 + Math.exp(-1.2 * (t - 5))), tone: 'accent' }],
              xMin: 0,
              xMax: 10,
              xTicks: [5, 10],
              yTicks: [5, 10],
              points: [{ x: 5, y: 5, label: "point d'inflexion", tone: 'good', labelPos: 'right' }],
              xAxisLabel: 'temps (semaines)',
              yAxisLabel: 'personnes touchées N(t) (milliers)',
              caption:
                'Le nombre total de personnes touchées N(t). La courbe monte de plus en plus vite (convexe), puis de moins en moins vite (concave). Le point d\'inflexion, en t = 5 semaines, est le moment où l\'épidémie progresse le plus vite.',
            },
            {
              kind: 'curvePlot',
              curves: [
                {
                  fn: (t) => (12 * Math.exp(-1.2 * (t - 5))) / Math.pow(1 + Math.exp(-1.2 * (t - 5)), 2),
                  tone: 'good',
                },
              ],
              // Fenêtre élargie (19/12/2026) : le nom de l'axe des x n'est plus traversé par la courbe, celui de l'axe
              // des y reste au-dessus du pic ; l'étiquette du pic va à sa droite.
              xMin: 0,
              xMax: 14,
              xTicks: [5, 10],
              yTicks: [3],
              fixedYRange: { min: -0.2, max: 4.3 },
              points: [{ x: 5, y: 3, label: '', tone: 'good' }],
              textLabels: [{ x: 5.5, y: 3.05, text: 'pic des nouveaux cas', tone: 'good', anchor: 'start' }],
              xAxisLabel: 'temps (semaines)',
              yAxisLabel: "nouveaux cas N'(t) (milliers par semaine)",
              caption:
                'Les nouveaux cas N\'(t) : leur **maximum** tombe en t = 5 semaines. C\'est le même instant que le point d\'inflexion de N(t), lu cette fois comme un sommet sur la courbe de N\'.',
            },
          ],
          text:
            'Pendant une épidémie, le nombre total de personnes touchées $N(t)$ augmente d\'abord lentement, puis de plus en plus vite. Ensuite, il ralentit quand une grande partie de la population est protégée : c\'est une courbe en S. Le nombre de **nouveaux cas** par semaine est sa dérivée $N\'(t)$. Le moment où ces nouveaux cas sont les plus nombreux, c\'est le « pic » de l\'épidémie. C\'est un maximum de $N\'$, donc un point d\'inflexion de $N$. On le repère par le changement de signe de $N\'\'(t)$. C\'est la même lecture que tu viens de faire sur f′ et f″. Les épidémiologistes, les spécialistes des épidémies, surveillent de près ce point. Tant que $N\'\'(t) > 0$, l\'épidémie accélère. Dès que $N\'\'(t) < 0$, elle ralentit, même si le nombre total de cas augmente encore.',
          domaines: ['Santé publique', 'Biologie'],
        },
        {
          kind: 'entrainement',
          title: 'Association graphique/mots ↔ signe de f′/f″',
          generatorId: '5gen25',
          description: [
            'Associe un graphique de f à son graphique de f′, ou à une description de f′/f″ en mots. Tu reconnais directement le lien entre le signe de la dérivée et l\'allure de la courbe. Sur des polynômes, des fonctions rationnelles, des racines et des sinus. En niveau avancé : points anguleux, rebroussements et tangentes verticales.',
          ],
          chantier: '5e-4h',
          whereLabel: '5e (4h) → « 25. Association graphique/mots ↔ signe de f′/f″ »',
        },
      ],
    },
    {
      id: 'etude-locale',
      number: 12,
      title: 'Étude locale (extremums et points critiques)',
      kicker: 'tableau de signes de f′, extremums locaux, point critique sans extremum, racines irrationnelles, fonction rationnelle, concavité par f″',
      titreCourt: 'Étude locale',
      partie: 'Signe de f′ et de f″ : étudier une fonction',
      essentiel: [
        'Domaine (colonnes ∄), zéros de f′ en valeurs exactes, tableau de signes de f′, puis variations. Maximum local si f′ passe de + à −, minimum local si f′ passe de − à +.',
        'Un point critique ($f\'(a) = 0$) n\'est un extremum que si f′ change réellement de signe : $f(x) = x^3+2$ n\'a pas d\'extremum en 0.',
        'Une valeur exclue porte ∄ sur chaque ligne, jamais une flèche qui l\'enjambe. La concavité se lit sur le tableau de signes de f″.',
      ],
      enTroisPhrases: [
        'On cherche les maximums et les minimums locaux d\'une fonction.',
        'On fait le tableau de signes de $f\'$ : s\'il passe de + à −, c\'est un maximum local.',
        'Si $f\'(a) = 0$ sans changement de signe, ce n\'est pas un extremum : pense à $x^3+2$ en 0.',
      ],
      cartes: [
        { question: 'Extremums locaux de $f(x) = x^3-3x$ ?', reponse: '$f\'(x) = 3(x-1)(x+1)$ : maximum local 2 en $x = -1$, minimum local $-2$ en $x = 1$.' },
        { question: 'Où est l\'erreur ? « $f\'(0) = 0$, donc $f(x) = x^3+2$ admet un extremum en 0. »', reponse: '$f\'(x) = 3x^2 \\geq 0$ ne change pas de signe : pas d\'extremum en 0.' },
        { question: 'Zéros de $f\'(x) = 3x^2-6x-3$ ?', reponse: '$\\Delta = 72$ : $x = 1 \\pm \\sqrt{2}$, en valeurs exactes.' },
        { question: 'Comment conclure sur un zéro a de f′ ?', reponse: 'Une valeur test de chaque côté : même signe des deux côtés → « pas d\'extremum ».' },
      ],
      utilise: [
        { cible: '5e-4h/fonctions-composees#domaine', poids: 'utile', rappel: 'dom f est l\'ensemble des x pour lesquels f(x) peut être calculé. Un dénominateur doit être $\\ne 0$, le radicande d\'une racine d\'indice pair doit être $\\ge 0$ ; une racine impaire ou une valeur absolue n\'impose aucune condition.' },
      ],
      blocks: [
        { kind: 'video', title: 'Étude locale : tableau de signes de f′, extremums et points critiques', youtubeId: 'MqocKqLTkqY' },
        {
          kind: 'methode',
          label: 'Tableau de signes de f′ complet',
          items: [
            'Si f n\'est pas définie partout, détermine d\'abord son **domaine**. Chaque valeur exclue aura sa colonne ∄ (« n\'existe pas ») dans le tableau.',
            'Résous f′(x)=0 pour trouver les **zéros** de f′ : les valeurs de x qui annulent f′. Ce sont tes candidats extremums. Garde les valeurs exactes, même avec une racine carrée, comme $1 \\pm \\sqrt{2}$.',
            'Étudie le **signe** de f′ entre et autour de ces zéros, dans un tableau de signes. Ce tableau montre où f′ est positive (+) ou négative (−).',
            'Déduis-en les **variations** de f (flèches ↗/↘). Puis **classe** chaque zéro : maximum local si f′ passe de + à −, minimum local si f′ passe de − à +.',
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — tableau de signes complet, 2 extremums réels',
          blocks: [
            { kind: 'para', text: 'Reprends $f(x) = x^3-3x$ (point [[#concavite]]) et dresse le tableau de signes complet de f′.' },
            {
              kind: 'signTable',
              caption: 'Signe de f′(x) = 3(x−1)(x+1) et variations de f(x)=x³−3x',
              rows: [
                {
                  label: 'x',
                  cells: [
                    { text: '−∞', tone: 'plain' },
                    { text: '', tone: 'plain' },
                    { text: '−1', tone: 'zero' },
                    { text: '', tone: 'plain' },
                    { text: '1', tone: 'zero' },
                    { text: '', tone: 'plain' },
                    { text: '+∞', tone: 'plain' },
                  ],
                },
                {
                  label: 'Signe de f′(x)',
                  cells: [
                    { text: '', tone: 'plain' },
                    { text: '+', tone: 'pos' },
                    { text: '0', tone: 'zero' },
                    { text: '−', tone: 'neg' },
                    { text: '0', tone: 'zero' },
                    { text: '+', tone: 'pos' },
                    { text: '', tone: 'plain' },
                  ],
                },
                {
                  label: 'Variations de f',
                  cells: [
                    { text: '', tone: 'plain' },
                    { text: '↗', tone: 'plain' },
                    { text: 'max (2)', tone: 'zero' },
                    { text: '↘', tone: 'plain' },
                    { text: 'min (−2)', tone: 'zero' },
                    { text: '↗', tone: 'plain' },
                    { text: '', tone: 'plain' },
                  ],
                },
              ],
            },
            {
              kind: 'para',
              text:
                'f′ change de signe aux **deux** zéros. Maximum local en x=−1 (f=2), minimum local en x=1 (f=−2) : ce sont bien de **vrais** extremums.',
            },
          ],
        },
        {
          kind: 'piege',
          label: 'Un point critique n\'est pas toujours un extremum',
          text:
            'f′(a)=0 définit un **point critique** : un candidat pour être un extremum. Mais il ne l\'est que si f′ change **vraiment** de signe autour de a. Si f′ garde le **même** signe des deux côtés (par exemple toujours positif), a n\'est **pas** un extremum. Pour les fonctions de ce chapitre (polynômes, fonctions rationnelles), c\'est alors un point d\'inflexion à tangente horizontale.',
        },
        {
          kind: 'exemple',
          badge: 'point critique SANS extremum',
          formula: '$f(x) = x^3+2$. Étudie le point critique en x=0.',
          steps: [
            { tag: 'dériver', text: '$f\'(x) = 3x^2$' },
            { tag: 'signe de f\'', text: '$f\'(x) = 3x^2 \\geq 0$ pour **tout** x : jamais négatif, nul seulement en $x=0$' },
          ],
          result: {
            tag: 'conclusion',
            text:
              'f′(0)=0, **mais** f′ ne change pas de signe (+ des deux côtés) ⟹ **pas d\'extremum** en x=0. C\'est un point d\'inflexion à tangente horizontale : f reste croissante de chaque côté.',
          },
          illustration: {
            kind: 'curvePlot',
            curves: [
              { fn: (x) => x * x * x + 2, tone: 'accent', xMin: -1.71, xMax: 1.71 },
              { fn: () => 2, tone: 'good', xMin: -0.65, xMax: 0.65 },
            ],
            xMin: -2,
            xMax: 2,
            xTicks: [],
            fixedYRange: { min: -3, max: 7 },
            points: [{ x: 0, y: 2, label: '', tone: 'accent' }],
            textLabels: [{ x: 0.15, y: 1.1, text: 'point critique (0;2)', tone: 'accent', anchor: 'start' }],
            xAxisLabel: 'x',
            yAxisLabel: 'f(x)',
            caption: 'f(x)=x³+2 — f′ reste ≥0 partout : la courbe ne fait que croiser sa tangente horizontale, aucun extremum',
          },
        },
        {
          kind: 'astuce',
          label: 'Vérifie TOUJOURS les deux côtés d\'un zéro de f′',
          text:
            'Trouver f′(a)=0 n\'est que la moitié du travail. Regarde le signe de f′ juste avant **et** juste après a : une valeur test suffit de chaque côté. Si le signe est le même des deux côtés, écris clairement « pas d\'extremum ». Ne t\'arrête jamais après le seul calcul de f′(a)=0 !',
        },
        {
          kind: 'atelier',
          tag: 'point-critique-signe-widget',
          label: 'Manipule toi-même : point critique ou vrai extremum ?',
          caption:
            'f(x) = x³ − 3kx : fais glisser k et suis le tableau de signes de f′. Pour k > 0, f′ change de signe aux deux zéros : 2 vrais extremums. Pour k = 0, f′(x) = 3x² ne change jamais de signe : point critique sans extremum. Coche f″ pour voir la concavité et le point d\'inflexion (0 ; 0).',
        },
        { kind: 'subheading', text: 'Zéros avec une racine carrée, fonction rationnelle, dérivée seconde' },
        {
          kind: 'exemple',
          badge: 'racines irrationnelles — valeurs exactes',
          formula: '$f(x) = x^3 - 3x^2 - 3x + 1$. Détermine et classe les extremums locaux de f.',
          steps: [
            { tag: 'dériver', text: '$f\'(x) = 3x^2 - 6x - 3$' },
            {
              tag: 'résoudre f′(x) = 0 — discriminant',
              text: '$\\Delta = 36 + 36 = 72$, $\\sqrt{72} = 6\\sqrt{2}$ ⟹ $x = \\dfrac{6 \\pm 6\\sqrt{2}}{6} = 1 \\pm \\sqrt{2}$',
            },
            {
              tag: 'signe de f′ — trinôme de coefficient 3 > 0',
              text: '$f\'(x) > 0$ avant $1-\\sqrt{2}$, $f\'(x) < 0$ entre les racines, $f\'(x) > 0$ après $1+\\sqrt{2}$',
            },
            {
              tag: 'valeurs exactes de f (avec x = 1 + u, u² = 2)',
              text: '$f(1+u) = -4 - 6u + u^3 = -4 - 4u$ ⟹ $f(1-\\sqrt{2}) = -4+4\\sqrt{2}$ et $f(1+\\sqrt{2}) = -4-4\\sqrt{2}$',
            },
          ],
          result: {
            tag: 'classement',
            text:
              'maximum local en $x = 1-\\sqrt{2}$ ($f = -4+4\\sqrt{2} \\approx 1{,}66$) ; minimum local en $x = 1+\\sqrt{2}$ ($f = -4-4\\sqrt{2} \\approx -9{,}66$). Les valeurs approchées ne servent qu\'à placer les points.',
          },
        },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — fonction rationnelle : domaine et colonnes ∄',
          blocks: [
            {
              kind: 'para',
              text: 'Étudie les extremums de $f(x) = \\dfrac{4}{(x-1)^2 - 4}$.',
            },
            {
              kind: 'para',
              text:
                '**Domaine** : $(x-1)^2 - 4 = 0 \\iff x - 1 = \\pm 2 \\iff x = -1$ ou $x = 3$, donc ' +
                '$\\text{dom}\\, f = \\mathbb{R} \\setminus \\{-1\\,;3\\}$.',
            },
            {
              kind: 'para',
              text:
                '**Dérivée** (règle de $\\frac{1}{u}$, avec $u = (x-1)^2 - 4$ et $u\' = 2(x-1)$) : ' +
                '$f\'(x) = \\dfrac{-4 \\cdot 2(x-1)}{\\left((x-1)^2-4\\right)^2} = \\dfrac{-8(x-1)}{\\left((x-1)^2-4\\right)^2}$. ' +
                'Le dénominateur est un carré, positif sur le domaine : f′ a le signe de $-8(x-1)$, ' +
                'et s\'annule seulement en $x = 1$.',
            },
            {
              kind: 'signTable',
              caption: 'Signe de f′(x) et variations de f',
              rows: [
                {
                  label: 'x',
                  cells: [
                    { text: '−∞', tone: 'plain' },
                    { text: '', tone: 'plain' },
                    { text: '−1', tone: 'plain' },
                    { text: '', tone: 'plain' },
                    { text: '1', tone: 'zero' },
                    { text: '', tone: 'plain' },
                    { text: '3', tone: 'plain' },
                    { text: '', tone: 'plain' },
                    { text: '+∞', tone: 'plain' },
                  ],
                },
                {
                  label: 'Signe de f′(x)',
                  cells: [
                    { text: '', tone: 'plain' },
                    { text: '+', tone: 'pos' },
                    { text: '∄', tone: 'plain' },
                    { text: '+', tone: 'pos' },
                    { text: '0', tone: 'zero' },
                    { text: '−', tone: 'neg' },
                    { text: '∄', tone: 'plain' },
                    { text: '−', tone: 'neg' },
                    { text: '', tone: 'plain' },
                  ],
                },
                {
                  label: 'Variations de f',
                  cells: [
                    { text: '', tone: 'plain' },
                    { text: '↗', tone: 'plain' },
                    { text: '∄', tone: 'plain' },
                    { text: '↗', tone: 'plain' },
                    { text: 'max (−1)', tone: 'zero' },
                    { text: '↘', tone: 'plain' },
                    { text: '∄', tone: 'plain' },
                    { text: '↘', tone: 'plain' },
                    { text: '', tone: 'plain' },
                  ],
                },
              ],
            },
            {
              kind: 'para',
              text:
                'Un seul extremum : un maximum local en $x = 1$, $f(1) = \\dfrac{4}{-4} = -1$. Aux ' +
                'colonnes $-1$ et $3$, f n\'existe pas : ∄ sur chaque ligne, jamais de flèche qui les enjambe.',
            },
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — tableau de f″ : concavité et point d\'inflexion',
          blocks: [
            {
              kind: 'para',
              text:
                'Reprends $f(x) = x^3 - 3x^2 - 3x + 1$ : $f\'(x) = 3x^2 - 6x - 3$, donc ' +
                '$f\'\'(x) = 6x - 6$, qui s\'annule en $x = 1$.',
            },
            {
              kind: 'signTable',
              caption: 'Signe de f″(x) et concavité de f (∪ convexe, ∩ concave, PI = point d\'inflexion)',
              rows: [
                {
                  label: 'x',
                  cells: [
                    { text: '−∞', tone: 'plain' },
                    { text: '', tone: 'plain' },
                    { text: '1', tone: 'zero' },
                    { text: '', tone: 'plain' },
                    { text: '+∞', tone: 'plain' },
                  ],
                },
                {
                  label: 'Signe de f″(x)',
                  cells: [
                    { text: '', tone: 'plain' },
                    { text: '−', tone: 'neg' },
                    { text: '0', tone: 'zero' },
                    { text: '+', tone: 'pos' },
                    { text: '', tone: 'plain' },
                  ],
                },
                {
                  label: 'Concavité de f',
                  cells: [
                    { text: '', tone: 'plain' },
                    { text: '∩', tone: 'plain' },
                    { text: 'PI (−4)', tone: 'zero' },
                    { text: '∪', tone: 'plain' },
                    { text: '', tone: 'plain' },
                  ],
                },
              ],
            },
            {
              kind: 'para',
              text:
                'f″ change de signe en 1 : la courbe passe de concave (∩) à convexe (∪). Point d\'inflexion (PI) en $(1\\,;f(1)) = (1\\,;-4)$. Un zéro de f″ sans changement de signe ne serait **pas** un point d\'inflexion (exemple : $x^4$ en 0).',
            },
          ],
        },
        {
          kind: 'application',
          titre: "Trouver le moment où un médicament agit le plus fort",
          illustrations: [
            {
              kind: 'curvePlot',
              curves: [{ fn: (t) => (10 * t) / (t * t + 4), tone: 'accent' }],
              xMin: 0,
              xMax: 12,
              xTicks: [2, 4, 6, 8, 10, 12],
              yTicks: [2.5],
              fixedYRange: { min: 0, max: 3.6 },
              points: [{ x: 2, y: 2.5, label: '', tone: 'good' }],
              textLabels: [{ x: 2.6, y: 2.75, text: 'pic — concentration max', tone: 'good', anchor: 'start' }],
              xAxisLabel: 'temps depuis la prise (h)',
              yAxisLabel: 'concentration C(t)',
              caption:
                'Modèle simplifié $C(t)=\\dfrac{10t}{t^2+4}$. Par la règle du quotient, $C\'(t)=\\dfrac{10(4-t^2)}{(t^2+4)^2}$. Elle s\'annule en t = 2 h et passe de + à − : pic de concentration $C(2)=2{,}5$, puis élimination.',
            },
          ],
          text:
            'Après la prise d\'un médicament par la bouche, sa concentration $C(t)$ dans le sang augmente d\'abord : le corps l\'absorbe. La concentration, c\'est la quantité de médicament par litre de sang. Elle atteint un pic, puis diminue : le corps élimine le médicament. À ce pic, le médicament est le plus efficace, mais il risque aussi le plus de provoquer des effets secondaires. Ce pic est exactement un extremum local de $C(t)$. Les spécialistes des médicaments le trouvent en résolvant $C\'(t)=0$. Ils vérifient ensuite que $C\'$ change bien de signe autour de cette solution : c\'est la méthode de ce point. Ce calcul fixe le temps entre deux prises du médicament. Il doit être assez court pour que la concentration reste efficace. Il doit aussi être assez long pour éviter une accumulation dangereuse.',
          domaines: ['Pharmacologie', 'Médecine'],
        },
        {
          kind: 'entrainement',
          title: 'Étude locale (extremums et points critiques)',
          generatorId: '5gen29',
          description: [
            'Résous f′(x)=0 : solutions entières, solution double ou avec une racine carrée. Dresse le tableau de signes, avec les colonnes ∄ d\'une fonction rationnelle. Classe ensuite chaque point critique. En niveau avancé, même étude sur f″ : concavité (∪/∩) et points d\'inflexion.',
          ],
          chantier: '5e-4h',
          whereLabel: '5e (4h) → « 29. Étude locale (extremums et points critiques) »',
        },
        {
          kind: 'astuce',
          label: 'Retrouver une fonction à partir de conditions',
          text:
            'Chaque condition sur la courbe de $f(x)=ax^3+bx^2+cx+d$ donne une équation. Un point $(x_0\\,;y_0)$ donne $f(x_0)=y_0$. Une tangente horizontale en $x_0$ donne $f\'(x_0)=0$. Une tangente de pente m en $x_0$ donne $f\'(x_0)=m$. Un point d\'inflexion en $x_1$ donne $f\'\'(x_1)=0$. En $x=0$, tout se lit vite : $f(0)=d$ et $f\'(0)=c$. On résout le système, puis on **vérifie** : une tangente horizontale n\'est un extremum que si $f\'$ y change de signe.',
        },
        {
          kind: 'exemple',
          badge: 'déterminer une fonction par quatre conditions',
          formula: 'Détermine $f(x) = ax^3+bx^2+cx+d$ avec ces conditions. Sa courbe passe par $A(0\\,;2)$ et la tangente en A a pour pente $-3$. La courbe a un point d\'inflexion en $x = 1$ et passe par $B(2\\,;0)$.',
          steps: [
            { tag: 'dérivées', text: '$f\'(x) = 3ax^2+2bx+c$ ; $f\'\'(x) = 6ax+2b$' },
            { tag: 'traduire chaque condition par une équation', text: '$f(0) = d = 2$ ; $f\'(0) = c = -3$ ; $f\'\'(1) = 6a+2b = 0$ ; $f(2) = 8a+4b-6+2 = 0$' },
            { tag: 'résoudre le système', text: '$b = -3a$, puis $8a-12a = 4 \\iff a = -1$, et $b = 3$' },
            { tag: 'vérifier le point d\'inflexion', text: '$f\'\'(x) = -6x+6$ change bien de signe en 1 (+ puis −) ; $f\'(x) = -3x^2+6x-3 = -3(x-1)^2$ : la tangente y est horizontale, sans extremum' },
          ],
          result: { tag: 'fonction trouvée', text: '$f(x) = -x^3+3x^2-3x+2$ ; contrôle : $f(2) = -8+12-6+2 = 0$ ✓' },
        },
        {
          kind: 'entrainement',
          title: 'Déterminer une fonction par des conditions',
          generatorId: '5gen69',
          description: [
            'Traduis des conditions en un système : tangente donnée, tangente horizontale, point d\'inflexion, point de la courbe. Résous-le pour trouver f(x) = ax³ + bx² + cx + d. Vérifie ensuite la nature du point par le signe de f′ (ou de f″).',
          ],
          chantier: '5e-4h',
          whereLabel: '5e (4h) → « 69. Déterminer une fonction par des conditions »',
        },
        {
          kind: 'exemple',
          badge: 'un toboggan sans à-coup',
          formula: R`Un toboggan descend de 3 m de haut sur 6 m de long. Son profil est la courbe de $f(x) = ax^3+bx^2+cx+d$, pour $x \in [0\,;6]$, en mètres. Pour glisser sans à-coup, la pente doit être nulle au départ et à l'arrivée. Trouve f.`,
          steps: [
            { tag: 'traduire les quatre conditions', text: R`$f(0) = 3$ ; $f(6) = 0$ ; $f'(0) = 0$ ; $f'(6) = 0$, avec $f'(x) = 3ax^2+2bx+c$` },
            { tag: 'en x = 0', text: R`$d = 3$ et $c = 0$` },
            { tag: 'en x = 6 — résoudre le système', text: R`$216a+36b+3 = 0$ et $108a+12b = 0$. Donc $b = -9a$, puis $-108a = -3 \iff a = \dfrac{1}{36}$ et $b = -\dfrac{1}{4}$` },
            { tag: 'vérifier', text: R`$f'(x) = \dfrac{x^2}{12}-\dfrac{x}{2} = \dfrac{x(x-6)}{12} \leq 0$ sur $[0\,;6]$ : le toboggan ne remonte jamais` },
          ],
          result: {
            tag: 'profil trouvé',
            text: R`$f(x) = \dfrac{x^3}{36}-\dfrac{x^2}{4}+3$. La pente est la plus forte au point d'inflexion $(3\,;1{,}5)$ : $f'(3) = -0{,}75$.`,
          },
          illustration: {
            kind: 'curvePlot',
            curves: [{ fn: (x) => (x * x * x) / 36 - (x * x) / 4 + 3, tone: 'accent', xMin: 0, xMax: 6 }],
            xMin: -0.4,
            xMax: 6.6,
            xTicks: [3, 6],
            yTicks: [1.5, 3],
            fixedYRange: { min: -0.5, max: 3.8 },
            points: [
              { x: 0, y: 3, label: '', tone: 'good' },
              { x: 3, y: 1.5, label: '', tone: 'accent' },
              { x: 6, y: 0, label: '', tone: 'good' },
            ],
            textLabels: [
              { x: 0.3, y: 3.18, text: 'départ (0;3)', tone: 'good', anchor: 'start' },
              { x: 2.85, y: 0.95, text: 'inflexion (3;1,5)', tone: 'accent', anchor: 'end' },
              { x: 5.85, y: 0.75, text: 'arrivée (6;0)', tone: 'good', anchor: 'end' },
            ],
            xAxisLabel: 'x (m)',
            yAxisLabel: 'hauteur (m)',
            caption: R`Le profil du toboggan : tangente horizontale au départ et à l'arrivée, pente la plus forte au milieu.`,
          },
        },
      ],
    },
    {
      id: 'lecture-graphique-derivees',
      number: 13,
      title: 'Lecture graphique — dérivées et applications',
      kicker: 'lire directement sur un graphique de f : variations, extremums, concavité — sans calcul',
      titreCourt: 'Lecture graphique',
      partie: 'Signe de f′ et de f″ : étudier une fonction',
      essentiel: [
        'La courbe monte : f′ > 0. Elle descend : f′ < 0. Elle change de direction en un sommet lisse : c\'est un extremum, où f′ vaut 0 et change de signe.',
        'Forme de bol : convexe, f″ > 0. Forme de dôme : concave, f″ < 0. Le passage de l\'un à l\'autre est un point d\'inflexion.',
        'Sur le graphique de f′, un zéro où f′ change de signe donne un extremum de f. Un extremum de f′ donne un point d\'inflexion de f.',
      ],
      enTroisPhrases: [
        'On lit le signe de $f\'$ et de $f\'\'$ sur la courbe de $f$.',
        'La courbe monte : $f\' > 0$ ; elle descend : $f\' < 0$ ; en un sommet lisse, $f\'$ vaut 0.',
        'Forme de bol : $f\'\' > 0$ ; forme de dôme : $f\'\' < 0$.',
      ],
      cartes: [
        { question: 'Où est l\'erreur ? « La courbe ralentit sa montée : c\'est un maximum. »', reponse: 'Un extremum demande un changement de **direction**. Une pente qui diminue en restant positive n\'est qu\'un changement de concavité.' },
        { question: 'Le graphique de f′ coupe l\'axe en $-1$, en passant de + à −. Que fait f en $-1$ ?', reponse: 'f passe de croissante à décroissante : maximum local en $-1$.' },
        { question: 'Le graphique de f′ atteint son minimum en $x = \\frac{1}{2}$. Qu\'en déduis-tu pour f ?', reponse: 'Un point d\'inflexion en $x = \\frac{1}{2}$ : f′ décroît puis croît, f passe de concave à convexe.' },
        { question: 'Tangente horizontale en C, courbe croissante des deux côtés : C est-il un extremum ?', reponse: 'Non : $f\'(C) = 0$, mais f′ ne change pas de signe.' },
      ],
      utilise: [
        { cible: '5e-4h/limites-asymptotes#lecture-graphique', poids: 'utile', rappel: 'Sur un graphique : une verticale le long de laquelle la courbe part vers ±∞ (un seul côté suffit), une horizontale ou une oblique que la courbe rejoint aux extrémités.' },
      ],
      blocks: [
        { kind: 'video', title: 'Lecture graphique : variations, extremums, concavité et points d\'inflexion sans calcul', youtubeId: '3OzjZmJUmCU' },
        {
          kind: 'para',
          text:
            'Toutes les notions des points [[#sens-variation,#concavite,#etude-locale]] se lisent directement sur un graphique de f. Tu n\'as besoin de calculer **aucune** dérivée : il suffit de reconnaître les formes.',
        },
        {
          kind: 'methode',
          label: 'Ce qu\'il faut repérer sur un graphique de f',
          items: [
            'La courbe **monte** ⟹ f′>0 sur cet intervalle. La courbe **descend** ⟹ f′<0.',
            'Un sommet (pic ou creux), là où la courbe change de direction ⟹ extremum local. Si la courbe est lisse en ce point, f′ y vaut 0 et change de signe. En un point anguleux, f′ n\'existe pas (point [[#derivabilite]]).',
            'La courbe a la forme d\'un « bol » (au-dessus de ses tangentes) ⟹ convexe, f″>0. La forme d\'un « dôme » (en dessous de ses tangentes) ⟹ concave, f″<0.',
            'Le point où la courbe passe de « bol » à « dôme » (ou l\'inverse) ⟹ point d\'inflexion.',
          ],
        },
        {
          kind: 'exemple',
          badge: 'lecture directe, aucune formule donnée',
          formula: 'Le graphique ci-dessous représente une fonction f (sa formule n\'est pas donnée, exprès). Décris ses variations, ses extremums et sa concavité, uniquement par lecture.',
          steps: [
            { tag: 'variations — lues directement', text: 'f décroît avant A, croît entre A et B, décroît après B' },
            { tag: 'extremums — aux changements de direction', text: 'A est un minimum local (creux) ; B est un maximum local (pic)' },
          ],
          result: {
            tag: 'concavité — forme de la courbe',
            text:
              '« bol » (convexe, f″>0) à gauche du point orange, « dôme » (concave, f″<0) à droite. Ce point orange est donc un point d\'inflexion : aucun calcul n\'est nécessaire pour l\'affirmer.',
          },
          illustration: {
            kind: 'curvePlot',
            curves: [
              { fn: (x) => -(x * x * x) + 3 * x, tone: 'bad', xMin: -2.1, xMax: -1 },
              { fn: (x) => -(x * x * x) + 3 * x, tone: 'good', xMin: -1, xMax: 1 },
              { fn: (x) => -(x * x * x) + 3 * x, tone: 'bad', xMin: 1, xMax: 2.1 },
            ],
            xMin: -2.5,
            xMax: 2.5,
            xTicks: [],
            fixedYRange: { min: -3.5, max: 3.5 },
            points: [
              { x: -1, y: -2, label: 'A', tone: 'bad', labelPos: 'below' },
              { x: 1, y: 2, label: 'B', tone: 'good', labelPos: 'above' },
              { x: 0, y: 0, label: '', tone: 'accent' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: 'f(x)',
            caption: 'graphique de f — points A et B à identifier par simple lecture, sans formule ni calcul',
          },
        },
        {
          kind: 'attention',
          label: 'Un simple changement de pente n\'est pas un extremum',
          text:
            'Une courbe peut ralentir sa montée : sa pente diminue mais reste positive. Elle ne s\'arrête pas et ne redescend pas. Ce n\'est **pas** un extremum, juste un changement de concavité ! Un extremum demande un vrai changement de **direction** : la courbe monte puis redescend, ou l\'inverse. Un simple changement de vitesse ne suffit jamais.',
        },
        {
          kind: 'exemple',
          badge: 'un point critique qui n\'est PAS un extremum, à la lecture seule',
          formula: 'Second graphique de f (formule toujours non donnée). Au point C, la tangente est horizontale — est-ce pour autant un extremum ?',
          steps: [
            {
              tag: 'variations — lues directement',
              text: 'f croît **avant** C, et croît **encore** après C : aucun changement de direction nulle part',
            },
          ],
          result: {
            tag: 'conclusion',
            text:
              'la tangente en C est bien horizontale (f′(C)=0). Mais ce n\'est **pas** un extremum : la courbe ralentit un instant, puis repart exactement dans le même sens. C\'est le piège décrit dans l\'encadré ci-dessus, repéré ici par simple lecture, sans aucun calcul.',
          },
          illustration: {
            kind: 'curvePlot',
            curves: [
              { fn: (x) => x * x * x, tone: 'accent', xMin: -1.6, xMax: 1.6 },
              { fn: () => 0, tone: 'good', xMin: -0.5, xMax: 0.5 },
            ],
            xMin: -1.8,
            xMax: 1.8,
            xTicks: [],
            fixedYRange: { min: -4.5, max: 4.5 },
            points: [{ x: 0, y: 0, label: '', tone: 'accent' }],
            textLabels: [{ x: 0.12, y: -0.95, text: 'C : tangente horizontale', tone: 'accent', anchor: 'start' }],
            xAxisLabel: 'x',
            yAxisLabel: 'f(x)',
            caption:
              'graphique de f : la courbe est **toujours** croissante, même de chaque côté du point C. En C, la tangente est un instant horizontale.',
          },
        },
        {
          kind: 'astuce',
          label: 'Suis le doigt le long de la courbe, de gauche à droite',
          text:
            'Balaie la courbe de gauche à droite en observant si elle monte ou descend. Chaque ' +
            'changement de direction est un extremum à noter. Chaque changement de courbure ' +
            '(bol ↔ dôme) est un point d\'inflexion à noter. Une lecture systématique évite ' +
            'd\'en oublier un.',
        },
        {
          kind: 'exemple',
          badge: "lire le graphique de f′ pour retrouver f",
          formula:
            'Le graphique ci-dessous est celui de la **dérivée** $f\'(x) = x^2-x-2$. C\'est une parabole (une courbe en forme de U) qui coupe l\'axe en $-1$ et en $2$. Sans chercher f, déduis-en les variations de f, ses extremums et sa concavité.',
          steps: [
            {
              tag: "signe de f′ — courbe au-dessus ou en dessous de l'axe",
              text: "$f' > 0$ sur $]-\\infty\\,;-1[$ et sur $]2\\,;+\\infty[$ ; $f' < 0$ sur $]-1\\,;2[$",
            },
            {
              tag: 'variations de f',
              text: "f croît, décroît, puis croît : maximum local en $x = -1$, minimum local en $x = 2$ (f′ y change de signe)",
            },
            {
              tag: "concavité — f′ descend ou monte",
              text: "$f'$ décroît avant son sommet $x = \\frac{1}{2}$ et croît après : $f'' < 0$ puis $f'' > 0$, donc f est concave puis convexe",
            },
          ],
          result: {
            tag: "point d'inflexion",
            text:
              'en $x = \\frac{1}{2}$, là où le graphique de $f\'$ atteint son minimum. À retenir : un **zéro** de $f\'$ donne un extremum de f. Un **extremum** de $f\'$ donne un point d\'inflexion de f.',
          },
          illustration: {
            kind: 'curvePlot',
            curves: [{ fn: (x) => x * x - x - 2, tone: 'good', xMin: -2.19, xMax: 3.19 }],
            xMin: -2.5,
            xMax: 3.5,
            xTicks: [-1, 0.5, 2],
            fixedYRange: { min: -3.4, max: 5 },
            points: [
              { x: -1, y: 0, label: '', tone: 'accent' },
              { x: 2, y: 0, label: '', tone: 'accent' },
              { x: 0.5, y: -2.25, label: '', tone: 'good' },
            ],
            textLabels: [
              { x: -0.88, y: 0.35, text: '−1', tone: 'accent', anchor: 'start' },
              { x: 1.88, y: 0.35, text: '2', tone: 'accent', anchor: 'end' },
              { x: 0.62, y: -3.05, text: 'minimum de f′', tone: 'good', anchor: 'start' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: "f′(x)",
            caption:
              "Attention : c'est le graphique de f′ (pas de f). Ses zéros donnent les extremums de f, " +
              "son minimum le point d'inflexion de f.",
          },
        },
        {
          kind: 'atelier',
          tag: 'fprime-vers-f-widget',
          label: 'Manipule toi-même : du graphique de f′ à la courbe de f',
          caption:
            'Règle la parabole de $f\'$ (sens et zéros). Puis prédis, intervalle par intervalle, si f est croissante ou décroissante, et si elle est convexe ou concave. « Afficher f » révèle la courbe et juge chaque réponse. Essaie deux zéros égaux : $f\'$ s\'annule sans changer de signe.',
        },
        {
          kind: 'entrainement',
          title: 'Lecture graphique — dérivées et applications',
          generatorId: '5gen30',
          description: [
            'Un graphique de f est affiché. Lis ses asymptotes, repère ses extremums, ses paliers et ses points d\'inflexion. Déduis-en le signe de f′ et de f″ (concavité). Aucun calcul, sans calculatrice.',
          ],
          chantier: '5e-4h',
          whereLabel: '5e (4h) → « 30. Lecture graphique — dérivées et applications »',
        },
        {
          kind: 'entrainement',
          title: 'Du graphique de f′ aux variations de f',
          generatorId: '5gen74',
          description: [
            'Seul le graphique de f′ est donné. Déduis-en le signe de f′ et les extremums de f (attention aux zéros sans changement de signe). Trouve aussi sa concavité et ses points d\'inflexion.',
          ],
          chantier: '5e-4h',
          whereLabel: '5e (4h) → « 74. Du graphique de f′ aux variations de f »',
        },
        {
          kind: 'exemple',
          badge: "qui est f, qui est f′ ?",
          formula: R`Les deux courbes $C_1$ et $C_2$ ci-dessous représentent une fonction f et sa dérivée f′. On ne dit pas laquelle est laquelle. Retrouve-les par simple lecture.`,
          steps: [
            { tag: 'repérer les sommets lisses de C₁', text: R`$C_1$ a un maximum en $x = -1$ et un minimum en $x = 1$ : sa tangente y est horizontale` },
            { tag: 'que fait C₂ en ces abscisses ?', text: R`$C_2$ coupe l'axe des abscisses en $-1$ et en $1$ : elle vaut 0 là où la pente de $C_1$ est nulle` },
            { tag: 'contrôler avec les signes', text: R`$C_2$ est positive avant $-1$ et après $1$, là où $C_1$ monte. Elle est négative entre les deux, là où $C_1$ descend.` },
          ],
          result: {
            tag: 'conclusion',
            text: R`$C_1$ est la courbe de f et $C_2$ celle de f′. Ici, $f(x) = \dfrac{x^3}{3}-x$ et $f'(x) = x^2-1$.`,
          },
          illustration: {
            kind: 'curvePlot',
            curves: [
              { fn: (x) => (x * x * x) / 3 - x, tone: 'accent', xMin: -2.3, xMax: 2.3 },
              { fn: (x) => x * x - 1, tone: 'good', xMin: -2.15, xMax: 2.15 },
            ],
            xMin: -2.6,
            xMax: 2.6,
            xTicks: [-1, 1],
            fixedYRange: { min: -2.2, max: 3.8 },
            textLabels: [
              { x: 2.36, y: 1.25, text: 'C₁', tone: 'accent', anchor: 'start' },
              { x: -1.55, y: 3.1, text: 'C₂', tone: 'good', anchor: 'end' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption: R`Deux courbes : $C_1$ en orange, $C_2$ en vert. Les zéros de $C_2$ tombent sous les sommets de $C_1$.`,
          },
        },
      ],
    },
    {
      id: 'etudier-fonction',
      number: 14,
      title: 'Étudier une fonction',
      kicker: 'domaine → limites/asymptotes → f′ et variations → f″ et concavité → coordonnées → graphique',
      titreCourt: 'Étude complète',
      partie: 'Signe de f′ et de f″ : étudier une fonction',
      essentiel: [
        'Ordre fixe : domaine → limites et asymptotes → f′ et son signe → variations et extremums → f″ et concavité → coordonnées des points remarquables → synthèse et graphique.',
        'Jamais de point d\'inflexion en une valeur exclue : $f(x) = (x-1)+\\dfrac{4}{x-1}$ est concave puis convexe, sans point d\'inflexion.',
      ],
      enTroisPhrases: [
        'On fait l\'étude complète d\'une fonction, jusqu\'à son graphique.',
        'Ordre fixe : domaine, limites, $f\'$ et variations, $f\'\'$ et concavité, puis synthèse.',
        'Jamais de point d\'inflexion en une valeur exclue du domaine.',
      ],
      cartes: [
        { question: '$f(x) = (x-1)+\\dfrac{4}{x-1}$ : quelles asymptotes ?', reponse: 'Verticale $x = 1$ et oblique $y = x-1$.' },
        { question: 'Où est l\'erreur ? « f″ change de signe en 1, valeur exclue du domaine : point d\'inflexion en 1. »', reponse: 'f n\'est pas définie en 1 : il n\'y a pas de point d\'inflexion.' },
        { question: 'Extremums de $f(x) = x^3-3x^2+4$ ?', reponse: '$f\'(x) = 3x(x-2)$ : maximum local $(0\\,;4)$, minimum local $(2\\,;0)$.' },
      ],
      utilise: [
        { cible: '5e-4h/limites-asymptotes#etude-complete', poids: 'indispensable', rappel: 'Dans l\'ordre : domaine ; pour chaque valeur exclue, teste le numérateur ; degrés ; limites à chaque borne ; recoupement ; synthèse. Un point vide n\'est **pas** une asymptote verticale : si le numérateur s\'annule aussi, simplifie, puis calcule la limite : finie, c\'est un point vide ; infinie, c\'est une asymptote verticale.' },
        { cible: '5e-4h/limites-asymptotes#calcul-asymptote-oblique', poids: 'indispensable', rappel: '$a = \\lim\\limits_{x \\to \\pm\\infty} \\dfrac{f(x)}{x}$, puis $b = \\lim\\limits_{x \\to \\pm\\infty} [f(x) - ax]$ ; ou la division euclidienne : l\'asymptote est le quotient, jamais le reste.' },
      ],
      blocks: [
        { kind: 'video', title: 'Étudier une fonction : démarche complète, tableau de variations, asymptotes et synthèse', youtubeId: 'R-cGVkXmkxI' },
        {
          kind: 'para',
          text:
            'L\'étude complète d\'une fonction réunit **tout** ce qui précède, dans un ordre fixe. Pour les limites et les asymptotes, elle reprend directement les techniques de [[5e-4h/limites-asymptotes#etude-complete]]. Une asymptote est une droite dont la courbe se rapproche de plus en plus. Cela arrive quand x tend vers l\'infini ou vers une valeur exclue.',
        },
        {
          kind: 'methode',
          label: 'La démarche complète, dans l\'ordre',
          items: [
            '**Domaine** — exclus les valeurs où f n\'existe pas (dénominateur nul, etc.).',
            '**Limites aux bornes du domaine et asymptotes** — techniques de [[5e-4h/limites-asymptotes#etude-complete]].',
            '**Dérivée** f′(x) et son **signe** — tableau de signes complet, y compris les colonnes ∄.',
            '**Variations et extremums** — lus directement sur le tableau de signes de f′.',
            '**Dérivée seconde** f″(x) et son signe — concavité (∪ convexe, ∩ concave) et points d\'inflexion. Ils se trouvent là où f″ change de signe, jamais en une valeur exclue.',
            '**Coordonnées des points remarquables** — calcule f(a) pour chaque extremum et chaque ' +
              'point d\'inflexion.',
            '**Synthèse et graphique** — domaine, tableau complet, asymptotes, points remarquables ' +
              'placés, puis allure de la courbe.',
          ],
        },
        {
          kind: 'exemple',
          badge: 'étude complète — fonction rationnelle avec asymptote oblique',
          formula: '$f(x) = (x-1) + \\dfrac{4}{x-1} = \\dfrac{x^2-2x+5}{x-1}$. Mène l\'étude complète de f.',
          steps: [
            { tag: '1. domaine', text: '$x-1=0 \\iff x=1$ ⟹ $\\text{dom}\\, f = \\mathbb{R} \\setminus \\{1\\}$' },
            {
              tag: '2. asymptote verticale — x=1 (numérateur en x=1 : 1−2+5=4≠0, vraie asymptote)',
              text: '$\\displaystyle\\lim_{x \\to 1^-} f(x) = -\\infty$ ; $\\displaystyle\\lim_{x \\to 1^+} f(x) = +\\infty$',
            },
            { tag: 'asymptote oblique — le terme 4 / (x−1) tend vers 0 à l\'infini', text: '$y = x - 1$' },
            { tag: '3. dériver', text: '$f\'(x) = 1 - \\dfrac{4}{(x-1)^2}$' },
            { tag: 'zéros de f′ — résoudre f′(x)=0', text: '$1 = \\dfrac{4}{(x-1)^2} \\iff (x-1)^2 = 4 \\iff x-1 = \\pm 2 \\iff x = -1$ ou $x = 3$' },
            {
              tag: 'signe de f′ — test en x=−2, x=0, x=2, x=4',
              text: '$f\'(-2)=1-\\frac{4}{9}>0$ ; $f\'(0)=1-4<0$ ; $f\'(2)=1-4<0$ ; $f\'(4)=1-\\frac{4}{9}>0$',
            },
            { tag: '4. extremums et leurs coordonnées', text: '$f(-1)=-2+\\frac{4}{-2}=-4$ (maximum local) ; $f(3)=2+\\frac{4}{2}=4$ (minimum local)' },
            {
              tag: '5. dérivée seconde et concavité',
              text: '$f\'\'(x) = \\dfrac{8}{(x-1)^3}$ : négative pour $x<1$ (∩, concave), positive pour $x>1$ (∪, convexe). Pas de point d\'inflexion, car $x=1$ est exclu du domaine',
            },
          ],
          result: {
            tag: 'synthèse complète',
            text:
              'Domaine $\\mathbb{R} \\setminus \\{1\\}$. Asymptote verticale $x=1$ (+∞ à droite, −∞ à gauche), asymptote oblique $y=x-1$. Maximum local $(-1\\,;-4)$, minimum local $(3\\,;4)$. Concave sur $]-\\infty\\,;1[$, convexe sur $]1\\,;+\\infty[$, aucun point d\'inflexion.',
          },
          illustration: {
            kind: 'curvePlot',
            curves: [
              // Branches bornées à la fenêtre (19/12/2026) : `fixedYRange` ne coupe pas ce qui dépasse.
              { fn: (x) => (x - 1) + 4 / (x - 1), tone: 'accent', xMin: -4, xMax: 0.47 },
              { fn: (x) => (x - 1) + 4 / (x - 1), tone: 'accent', xMin: 1.42, xMax: 6 },
            ],
            xMin: -4,
            xMax: 6,
            xTicks: [1],
            fixedYRange: { min: -8, max: 10 },
            // Étiquettes posées à la main : celles des asymptotes et des extremums tombaient sur la courbe.
            verticalAsymptotes: [{ x: 1, label: '' }],
            obliqueAsymptotes: [{ a: 1, b: -1, label: '' }],
            points: [
              { x: -1, y: -4, label: '', tone: 'good' },
              { x: 3, y: 4, label: '', tone: 'bad' },
            ],
            textLabels: [
              { x: 0.85, y: 7.4, text: 'x=1', tone: 'ink', anchor: 'end' },
              { x: 5.9, y: 2.9, text: 'y=x−1', tone: 'good', anchor: 'end' },
              { x: -0.6, y: -7.1, text: 'max local (−1;−4)', tone: 'good', anchor: 'end' },
              { x: 2.2, y: 7.6, text: 'min local (3;4)', tone: 'bad', anchor: 'start' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: 'f(x)',
            caption:
              '$f(x)=(x-1)+\\frac{4}{x-1}$ — la courbe se colle peu à peu à l\'asymptote verticale x=1, des deux côtés, et à l\'asymptote oblique y=x−1.',
          },
        },
        {
          kind: 'piege',
          label: 'La colonne d\'exclusion (CE) n\'a jamais de cellule « variation »',
          text:
            'En x=1, f n\'est pas définie. La colonne de cette valeur porte le symbole ∄ (n\'existe pas) sur **chaque** ligne du tableau. Jamais de flèche de variation qui « enjamberait » la valeur exclue ! Même si les deux morceaux semblent se prolonger sur le graphique.',
        },
        {
          kind: 'astuce',
          label: 'Réutilise l\'étude des limites sans la refaire',
          text:
            'Le domaine et la nature de l\'asymptote verticale suivent **exactement** les techniques de [[5e-4h/limites-asymptotes#etude-complete]]. Vraie asymptote ou point vide ? On simplifie la fraction, puis on calcule la limite : finie, c\'est un point vide ; infinie, c\'est une asymptote verticale. L\'asymptote oblique se trouve par division euclidienne ou par la méthode des limites ([[5e-4h/limites-asymptotes#calcul-asymptote-oblique]]). L\'étude complète ajoute seulement f′, f″ et leurs tableaux de signes à ce que tu sais déjà.',
        },
        {
          kind: 'exemple',
          badge: 'étude complète — fonction polynomiale (cubique)',
          formula: '$f(x) = x^3 - 3x^2 + 4$. Mène l\'étude complète de f.',
          steps: [
            {
              tag: 'domaine et limites',
              text:
                '$\\text{dom}\\, f = \\mathbb{R}$ (polynôme) : aucune asymptote verticale ; ' +
                '$\\displaystyle\\lim_{x \\to -\\infty} f(x) = -\\infty$ et $\\displaystyle\\lim_{x \\to +\\infty} f(x) = +\\infty$ ' +
                '(terme dominant $x^3$) : ni asymptote horizontale ni oblique',
            },
            {
              tag: 'dérivée et signe',
              text: "$f'(x) = 3x^2-6x = 3x(x-2)$ : $f' > 0$ sur $]-\\infty\\,;0[$, $f' < 0$ sur $]0\\,;2[$, $f' > 0$ sur $]2\\,;+\\infty[$",
            },
            { tag: 'extremums', text: 'maximum local $(0\\,;4)$, minimum local $(2\\,;0)$' },
            {
              tag: 'dérivée seconde et concavité',
              text: "$f''(x) = 6x-6$ : concave sur $]-\\infty\\,;1[$, convexe sur $]1\\,;+\\infty[$ ; point d'inflexion $(1\\,;2)$",
            },
            {
              tag: 'points sur les axes',
              text:
                '$f(-1) = -1-3+4 = 0$ et $f(2) = 0$ : $f(x) = (x+1)(x-2)^2$. La courbe coupe l\'axe en $-1$ et le touche en $2$ (racine double : tangente horizontale). Elle coupe l\'axe des ordonnées en $(0\\,;4)$',
            },
          ],
          result: {
            tag: 'synthèse',
            text: "f croît jusqu'à $(0\\,;4)$, décroît jusqu'à $(2\\,;0)$, puis croît ; inflexion en $(1\\,;2)$ ; aucune asymptote.",
          },
          illustration: {
            kind: 'curvePlot',
            curves: [{ fn: (x) => x * x * x - 3 * x * x + 4, tone: 'accent', xMin: -1.195, xMax: 3.195 }],
            xMin: -1.6,
            xMax: 3.4,
            xTicks: [-1, 1, 2],
            fixedYRange: { min: -2, max: 6 },
            points: [
              { x: 0, y: 4, label: '', tone: 'accent' },
              { x: 2, y: 0, label: '', tone: 'accent' },
              { x: 1, y: 2, label: '', tone: 'good' },
              { x: -1, y: 0, label: '', tone: 'accent' },
            ],
            textLabels: [
              { x: 0.12, y: 4.5, text: 'max (0;4)', tone: 'accent', anchor: 'start' },
              { x: 2.15, y: -0.95, text: 'min (2;0)', tone: 'accent', anchor: 'start' },
              { x: 1.15, y: 2.3, text: 'PI (1;2)', tone: 'good', anchor: 'start' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption: 'f(x) = x³ − 3x² + 4 : maximum (0;4), minimum (2;0) sur l\'axe (racine double), point d\'inflexion (1;2).',
          },
        },
        {
          kind: 'atelier',
          tag: 'etude-complete-widget',
          label: 'Manipule toi-même : construis l\'étude complète',
          caption:
            'Les deux fonctions du cours, pas à pas : domaine, asymptotes, $f\'$ et variations, $f\'\'$ et concavité, points remarquables, courbe. Réponds à chaque question avant de « Montrer ». Le tableau se remplit et la figure se construit au fur et à mesure.',
        },
        {
          kind: 'entrainement',
          title: 'Étudier une fonction',
          generatorId: '5gen31',
          description: [
            'Étude complète : domaine, limites et asymptotes, f′ et variations, f″ et concavité, coordonnées des points remarquables. Fais ensuite la synthèse et place ces points sur le graphique.',
          ],
          chantier: '5e-4h',
          whereLabel: '5e (4h) → « 31. Étudier une fonction »',
        },
        {
          kind: 'entrainement',
          title: 'Détective d’erreurs : dérivées',
          generatorId: '5gen72',
          chantier: '5e-4h',
          description: [
            'La résolution d’un élève contient une seule ligne fausse. Ce peut être une règle mal appliquée : (uv)′ = u′v′, numérateur du quotient inversé, dérivée de l’intérieur oubliée ou (1/x)′ = 1/x². Ou une erreur d’étude : « − a » oublié dans la tangente, signe du trinôme f′ inversé, solution −k oubliée. Ou encore un zéro de f′ sans changement de signe pris pour un extremum. Trouve la ligne, nomme l’erreur, puis corrige la résolution.',
          ],
          whereLabel: '5e (4h) → « 72. Détective d’erreurs : dérivées »',
        },
      ],
    },
    {
      id: 'optimisation-geometrique',
      number: 15,
      title: 'Optimisation géométrique',
      kicker: 'maximiser/minimiser une aire ou un volume sous contrainte, dérivée nulle au point optimal',
      titreCourt: 'Optimisation géométrique',
      partie: 'Optimiser et modéliser',
      essentiel: [
        'Grâce à la contrainte, exprime la grandeur à optimiser en fonction d\'**une** seule variable, sur son domaine réaliste. Résous ensuite « dérivée = 0 ».',
        'Confirme la nature de l\'optimum par le tableau de signes de la dérivée. Il faut + puis − pour un maximum, − puis + pour un minimum : ne le suppose jamais.',
        'Pour une distance, on minimise $AM^2$ : même point optimal, et pas de racine à dériver. Si le zéro de la dérivée sort du domaine, l\'optimum est à une borne.',
      ],
      enTroisPhrases: [
        'On cherche la meilleure valeur d\'une grandeur dans une figure.',
        'Écris cette grandeur avec une seule variable, puis résous « dérivée = 0 ».',
        'Vérifie avec le tableau de signes ; si le zéro sort du domaine, l\'extremum est à une borne.',
      ],
      cartes: [
        { question: 'Rectangle de périmètre 40 m : quelle aire maximale ?', reponse: '$A(x) = x(20-x)$, maximale en $x = 10$ : un carré de 100 m².' },
        { question: 'Où est l\'erreur ? « L\'aire vaut $A = xy$ : je la dérive par rapport à x. »', reponse: 'Il faut d\'abord éliminer une variable avec la contrainte ($y = 20-x$), **avant** de dériver.' },
        { question: 'Boîte du carton de 30 cm : $V\'(x) = (30-2x)(30-6x)$. Quelle racine garder ?', reponse: '$x = 5$ : la racine $x = 15$ sort du domaine $]0\\,;15[$.' },
        { question: 'Pourquoi minimiser $AM^2$ plutôt que AM ?', reponse: 'Le point optimal est le même, et il n\'y a plus de racine à dériver.' },
      ],
      utilise: [
        { cible: '5e-4h/fonctions-composees#isoler-reinjecter', poids: 'utile', rappel: 'Écris d\'abord la relation de l\'énoncé, isole ensuite la grandeur demandée, puis réinjecte-la : avec $V = \\pi r^2 h$, on obtient $h(r) = \\dfrac{V}{\\pi r^2}$. Le domaine du modèle est souvent plus restrictif que le domaine mathématique : un rayon vérifie $r > 0$.' },
      ],
      blocks: [
        { kind: 'video', title: 'Optimisation géométrique : maximiser une aire sous contrainte avec la dérivée', youtubeId: 'rFeq-NezwlM' },
        {
          kind: 'methode',
          label: 'Optimiser une grandeur géométrique',
          items: [
            'Optimiser, c\'est chercher la plus grande ou la plus petite valeur possible. Exprime la grandeur à optimiser (aire, volume, périmètre) en fonction d\'**une seule** variable. Utilise la contrainte pour éliminer les autres : c\'est la condition imposée par l\'énoncé (un périmètre fixé, un volume fixé…).',
            'Dérive cette fonction, résous sa dérivée = 0.',
            'Confirme que c\'est bien un maximum (ou un minimum) par le **tableau de signes** de la dérivée, sur le domaine réaliste. Il faut + puis − pour un maximum, − puis + pour un minimum. Ne le suppose jamais !',
          ],
        },
        {
          kind: 'exemple',
          badge: 'rectangle de périmètre fixé, aire maximale',
          formula: 'Un rectangle a un périmètre fixé à 40 m. Quelles dimensions maximisent son aire ?',
          steps: [
            { tag: 'poser la contrainte', text: '$2x + 2y = 40 \\iff y = 20 - x$ (x = largeur, y = longueur, $x \\in \\, ]0\\,;20[$)' },
            { tag: 'exprimer l\'aire en fonction d\'UNE variable', text: '$A(x) = x(20-x) = 20x - x^2$' },
            { tag: 'dériver et résoudre A\'(x)=0', text: '$A\'(x) = 20 - 2x = 0 \\iff x = 10$' },
            { tag: 'confirmer le maximum — tableau de signes de A\'', text: '$A\'(x) > 0$ pour $0 < x < 10$ et $A\'(x) < 0$ pour $10 < x < 20$ : A croît puis décroît ⟹ $x=10$ est bien un **maximum**' },
          ],
          result: { tag: 'conclusion', text: '$x=10$ m, $y=20-10=10$ m (un **carré**) ⟹ aire maximale $A(10) = 100$ m²' },
          illustration: {
            kind: 'curvePlot',
            curves: [{ fn: (x) => 20 * x - x * x, tone: 'accent', xMin: 0, xMax: 20 }],
            xMin: -1,
            xMax: 28, // axe prolongé : son nom « x (largeur, m) » n'est plus traversé par la parabole (19/12/2026)
            xTicks: [10],
            fixedYRange: { min: -5, max: 115 },
            points: [{ x: 10, y: 100, label: '', tone: 'good' }],
            textLabels: [{ x: 10.8, y: 104, text: 'x=10 m, A=100 m²', tone: 'good', anchor: 'start' }],
            xAxisLabel: 'x (largeur, m)',
            yAxisLabel: 'A(x) (aire, m²)',
            caption: 'A(x)=20x−x² — le maximum de l\'aire est atteint au sommet de la parabole, en x=10 (rectangle carré)',
          },
        },
        {
          kind: 'attention',
          label: 'Ne jamais optimiser deux variables à la fois',
          text:
            'Tant que la fonction dépend de **deux** variables (ici x et y), on ne peut pas la dériver dans ce chapitre. Utilise **toujours** la contrainte pour éliminer une variable **avant** de dériver, jamais après !',
        },
        {
          kind: 'astuce',
          label: 'Vérifier le domaine réaliste de x',
          text:
            'Une largeur x doit être positive, sans être nulle, et plus petite que la moitié du périmètre : ici $x \\in \\, ]0\\,;20[$. Sinon, $y=20-x$ devient négatif ou nul. C\'est le **domaine réaliste** : les valeurs qui ont un sens dans le problème. Un extremum situé hors de ce domaine n\'aurait aucun sens géométrique.',
        },
        {
          kind: 'exemple',
          badge: 'affiche avec marges — surface de papier minimale',
          formula:
            'Une affiche contient une zone imprimée rectangulaire de 32 dm². Elle a une marge de 1 dm à gauche et à droite, et de 2 dm en haut et en bas. Quelles dimensions de la zone imprimée rendent la surface totale de l\'affiche minimale ?',
          steps: [
            { tag: 'contrainte — x = largeur imprimée, y = hauteur imprimée (en dm)', text: '$x \\cdot y = 32 \\iff y = \\dfrac{32}{x}$, avec $x > 0$' },
            {
              tag: 'surface totale en fonction de x seul — dimensions de l\'affiche : x+2 et y+4',
              text: '$S(x) = (x+2)\\left(\\dfrac{32}{x}+4\\right) = 4x + \\dfrac{64}{x} + 40$',
            },
            { tag: 'dériver et résoudre S\'(x)=0', text: '$S\'(x) = 4 - \\dfrac{64}{x^2} = 0 \\iff x^2 = 16 \\iff x = 4$ (on rejette $x = -4$)' },
            { tag: 'nature — tableau de signes de S\'', text: '$S\'(x) < 0$ pour $0 < x < 4$ et $S\'(x) > 0$ pour $x > 4$ ⟹ minimum en $x = 4$' },
          ],
          result: {
            tag: 'conclusion',
            text: 'zone imprimée de 4 dm sur 8 dm, affiche de 6 dm sur 12 dm : surface minimale $S(4) = 72$ dm²',
          },
        },
        {
          kind: 'exemple',
          badge: 'boîte sans couvercle — volume maximal',
          formula:
            'Dans un carton carré de 30 cm de côté, on découpe un carré de côté x à chaque coin. On relève ensuite les bords pour former une boîte sans couvercle. Quelle valeur de x rend le volume maximal ?',
          steps: [
            { tag: 'dimensions et domaine', text: 'base carrée de côté $30-2x$, hauteur $x$, avec $x \\in \\,]0\\,;15[$' },
            { tag: 'volume en fonction de x seul', text: '$V(x) = x(30-2x)^2$' },
            {
              tag: "dériver (règle du produit) et résoudre V'(x) = 0",
              text: "$V'(x) = (30-2x)^2 + x \\cdot 2(30-2x)(-2) = (30-2x)(30-6x)$ : $V'(x) = 0 \\iff x = 15$ (hors du domaine) ou $x = 5$",
            },
            { tag: "nature — tableau de signes de V'", text: "$V' > 0$ sur $]0\\,;5[$ et $V' < 0$ sur $]5\\,;15[$ : maximum en $x = 5$" },
          ],
          result: { tag: 'résultat', text: 'carrés de 5 cm : boîte de $20 \\times 20 \\times 5$ cm, volume maximal $V(5) = 2000$ cm³' },
        },
        {
          kind: 'atelier',
          tag: 'boite-carton-widget',
          label: 'Manipule toi-même : la boîte en carton',
          caption:
            'Fais glisser x : les carrés découpés grandissent, la boîte devient moins large mais plus haute. Le point suit la courbe V(x). Tant que V\'(x) > 0, le volume augmente. Il est maximal là où V\'(x) = 0 : x = 5 cm pour le carré de 30 cm. Pour une feuille A4, c\'est x ≈ 4,04 cm.',
        },
        {
          kind: 'astuce',
          label: 'Quand la grandeur dépend d\'un angle',
          text:
            'La grandeur à optimiser dépend parfois d\'un angle α : un trapèze dont on relève les côtés, par exemple. Exprime-la alors avec $\\sin\\alpha$ et $\\cos\\alpha$. Utilise ensuite $\\sin^2\\alpha = 1 - \\cos^2\\alpha$ pour n\'en garder qu\'un. Dérive avec α en **radians**. Convertis en degrés seulement à la fin, si l\'énoncé le demande.',
        },
        {
          kind: 'application',
          titre: 'Minimiser la quantité de métal d\'une canette',
          illustrations: [
            {
              kind: 'curvePlot',
              curves: [{ fn: (r) => 2 * Math.PI * r * r + (2 * 330) / r, tone: 'accent', xMin: 1.5, xMax: 8 }],
              xMin: 0,
              xMax: 8,
              xTicks: [2, 4, 6, 8],
              fixedYRange: { min: 0, max: 700 },
              points: [{ x: 3.75, y: 264, label: '', tone: 'good' }],
              textLabels: [{ x: 3.75, y: 195, text: 'minimum — r ≈ 3,75 cm', tone: 'good', anchor: 'middle' }],
              xAxisLabel: 'rayon r (cm)',
              yAxisLabel: 'aire totale (cm²)',
              caption:
                'Pour un volume fixé à 330 cm³, l\'aire vaut $A(r)=2\\pi r^2+\\frac{660}{r}$ : base, couvercle et paroi, la hauteur étant éliminée grâce au volume. Elle est minimale en r ≈ 3,75 cm, avec h = 2r ≈ 7,5 cm. Une vraie canette de 33 cl est plus haute : r ≈ 3,3 cm, h ≈ 11,5 cm, soit h ≈ 3,5r.',
            },
          ],
          text:
            'Une canette de boisson a un volume fixé par la loi (33 cl, par exemple). Mais sa forme n\'est pas imposée : seuls le rayon et la hauteur doivent donner ce volume. On veut utiliser le moins de métal possible : c\'est moins cher à fabriquer et plus léger à transporter. Il faut donc minimiser l\'aire totale de la canette (base, couvercle et paroi), avec un volume constant. C\'est le même principe que l\'exemple du rectangle ci-dessus, appliqué à un solide. On exprime l\'aire en fonction d\'une seule variable, le rayon, grâce au volume. En dérivant, les ingénieurs trouvent le meilleur rapport entre hauteur et rayon. Si le métal a partout la même épaisseur, c\'est h = 2r. Pourtant, les vraies canettes sont plus hautes (h ≈ 3,5r). Leur fond et leur couvercle sont bien plus épais que la paroi. Et le pliage qui ferme le bord consomme de la matière. Un bon modèle se critique toujours. Il faut alors compter le fond et le couvercle « plus cher » : l\'optimum se déplace vers des canettes plus hautes.',
          domaines: ['Ingénierie', 'Industrie'],
        },
        {
          kind: 'atelier',
          tag: 'canette-optimale-widget',
          label: 'Manipule toi-même : la canette optimale',
          caption:
            'Pour 330 cm³, fais varier le rayon : l\'aire de métal est minimale quand ' +
            '$h = 2r$. Coche « fond et couvercle épais » : l\'optimum passe à $h = 4r$, plus proche ' +
            'd\'une vraie canette ($\\dfrac{h}{r} \\approx 3{,}5$). Un modèle plus réaliste change la réponse.',
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — à périmètre fixé, le rectangle d’aire maximale est un carré ; la canette optimale a h = 2r',
          blocks: [
            { kind: 'para', text: '**a. Rectangle de périmètre P fixé.** Avec x la largeur, la longueur vaut $y = \\dfrac{P}{2}-x$, pour $x \\in \\left]0\\,;\\dfrac{P}{2}\\right[$. L\'aire vaut $A(x) = x\\left(\\dfrac{P}{2}-x\\right) = \\dfrac{P}{2}\\,x-x^2$.' },
            { kind: 'para', text: '$A\'(x) = \\dfrac{P}{2}-2x$ s\'annule en $x = \\dfrac{P}{4}$ ; elle est positive avant, négative après : maximum. Alors $y = \\dfrac{P}{2}-\\dfrac{P}{4} = \\dfrac{P}{4} = x$ : le rectangle est un carré, quel que soit P.' },
            { kind: 'para', text: '**b. Canette de volume V fixé.** La contrainte $\\pi r^2 h = V$ donne $h = \\dfrac{V}{\\pi r^2}$. Aire de métal (fond, couvercle et paroi) : $A(r) = 2\\pi r^2+2\\pi r h = 2\\pi r^2+\\dfrac{2V}{r}$, pour $r > 0$.' },
            { kind: 'para', text: '$A\'(r) = 4\\pi r-\\dfrac{2V}{r^2} = \\dfrac{4\\pi r^3-2V}{r^2}$ a le signe de $4\\pi r^3-2V$ : négative, puis positive. Minimum quand $r^3 = \\dfrac{V}{2\\pi}$.' },
            { kind: 'para', text: 'Alors $h = \\dfrac{V}{\\pi r^2} = \\dfrac{2\\pi r^3}{\\pi r^2} = 2r$ : la hauteur vaut le diamètre, pour tout volume V (330 cm³ donne $r \\approx 3{,}75$ cm, comme dans l\'application).' },
          ],
        },
        {
          kind: 'entrainement',
          title: 'Optimisation géométrique',
          generatorId: '5gen32',
          description: [
            'Maximise ou minimise une aire ou une surface sous contrainte : trapèze (angle α), cylindre, affiche avec marges, fenêtre surmontée d\'un demi-cercle. Exprime la grandeur en fonction d\'une seule variable et dérive. Justifie ensuite la nature de l\'extremum par le tableau de signes.',
          ],
          chantier: '5e-4h',
          whereLabel: '5e (4h) → « 32. Optimisation géométrique »',
        },
        {
          kind: 'methode',
          label: 'Minimiser une distance ou un temps',
          items: [
            'Une **distance** se calcule par Pythagore. Pour un point $M(x\\,;f(x))$ et un point $A$, on minimise le carré de la distance, $D(x)=AM^2$, avec $AM^2=(x-x_A)^2$ $+\\,(f(x)-y_A)^2$. On trouve le même point optimal que pour $AM$, et il n\'y a plus de racine à dériver. On prend la racine à la fin.',
            'Un **temps** se calcule morceau par morceau : $t=\\dfrac{d}{v}$ sur chaque portion parcourue à vitesse constante. Par exemple : sable puis eau, route puis champ…',
            'Une longueur qui contient $\\sqrt{u}$ se dérive par la règle de la chaîne : $\\left(\\sqrt{u}\\right)\'=\\dfrac{u\'}{2\\sqrt{u}}$.',
            'Le **domaine réaliste** décide. Le zéro $x_0$ de la dérivée peut sortir du domaine : par exemple, une abscisse négative alors que x ≥ 0. La dérivée garde alors un seul signe. Le minimum se trouve donc à une **borne**. Compare toujours la valeur trouvée aux valeurs aux bornes.',
          ],
        },
        {
          kind: 'exemple',
          badge: 'point d’une courbe le plus proche d’un point',
          formula: 'Quel point M de la courbe de $f(x) = \\sqrt{x}$ est le plus proche du point $A(4{,}5\\,;0)$ ?',
          steps: [
            { tag: 'distance au carré, en fonction de x seul — M(x ; √x), avec x ≥ 0', text: '$D(x) = AM^2 = (x-4{,}5)^2+(\\sqrt{x})^2$ $= x^2-9x+20{,}25+x$ $= x^2-8x+20{,}25$' },
            { tag: 'dériver et résoudre D′(x) = 0', text: '$D\'(x) = 2x-8 = 0 \\iff x = 4$' },
            { tag: 'nature et borne', text: '$D\' < 0$ sur $[0\\,;4[$ et $D\' > 0$ après : minimum en $x = 4$ ; à la borne, $D(0) = 20{,}25$ dépasse $D(4) = 4{,}25$' },
          ],
          result: { tag: 'conclusion', text: '$M(4\\,;2)$, à la distance $AM = \\sqrt{4{,}25} = \\dfrac{\\sqrt{17}}{2} \\approx 2{,}06$. Remarque : (AM), de pente $-4$, est perpendiculaire à la tangente en M, de pente $f\'(4) = \\dfrac{1}{4}$.' },
          illustration: {
            kind: 'curvePlot',
            curves: [
              { fn: (x) => Math.sqrt(Math.max(0, x)), tone: 'accent', xMin: 0, xMax: 7 },
              { fn: (x) => 2 - 4 * (x - 4), tone: 'good', xMin: 4, xMax: 4.5 },
            ],
            xMin: -0.5,
            xMax: 7,
            xTicks: [1, 2, 3, 4, 5, 6],
            yTicks: [1, 2],
            fixedYRange: { min: -0.6, max: 3 },
            points: [
              { x: 4.5, y: 0, label: 'A(4,5 ; 0)', tone: 'bad', labelPos: 'right' },
              { x: 4, y: 2, label: 'M(4 ; 2)', tone: 'good', labelPos: 'above' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption: 'La courbe de $f(x) = \\sqrt{x}$ et le segment [AM], le plus court entre A et la courbe.',
          },
        },
        {
          kind: 'entrainement',
          title: 'Optimisation : distance et temps minimaux',
          generatorId: '5gen71',
          chantier: '5e-4h',
          description: [
            'Point d’une courbe le plus proche d’un point (on minimise AM²), sauveteur qui court puis nage, câble qui passe par la rive. Construis la fonction, dérive-la et résous f′(x) = 0. Étudie le signe de la dérivée sur le domaine réaliste et compare aux bornes.',
          ],
          whereLabel: '5e (4h) → « 71. Optimisation : distance et temps minimaux »',
        },
        {
          kind: 'exemple',
          badge: 'le chemin le plus rapide : ramer, puis marcher',
          formula: R`Une barque est à 3 km du rivage, en face du point H. Un village V est sur le rivage, à 6 km de H. On rame à 3 km/h et on marche à 5 km/h. En quel point M du rivage faut-il accoster pour arriver au village le plus vite possible ?`,
          steps: [
            { tag: 'une seule variable : x = HM, avec x ∈ [0 ; 6]', text: R`trajet en barque : $\sqrt{9+x^2}$ km (Pythagore) ; trajet à pied : $6-x$ km` },
            { tag: 'durée en heures — t = d ⁄ v sur chaque morceau', text: R`$T(x) = \dfrac{\sqrt{9+x^2}}{3}+\dfrac{6-x}{5}$` },
            { tag: 'dériver (règle de la chaîne) et résoudre T′(x) = 0', text: R`$T'(x) = \dfrac{x}{3\sqrt{9+x^2}}-\dfrac{1}{5} = 0 \iff 5x = 3\sqrt{9+x^2} \iff 16x^2 = 81 \iff x = \dfrac{9}{4}$` },
            { tag: 'nature, puis bornes', text: R`$T' < 0$ avant $\dfrac{9}{4}$ et $T' > 0$ après : c'est un minimum. Aux bornes, $T(0) = 2{,}2$ h et $T(6) = \sqrt{5} \approx 2{,}24$ h.` },
          ],
          result: {
            tag: 'conclusion',
            text: R`Il faut accoster à 2,25 km de H : on rame 3,75 km, puis on marche 3,75 km. Durée minimale : $1{,}25+0{,}75 = 2$ heures.`,
          },
        },
      ],
    },
    {
      id: 'contexte-economique',
      number: 16,
      title: 'Contexte économique',
      kicker: 'coût marginal = dérivée du coût total ; profit maximal ; interprétation économique de f\'',
      titreCourt: 'Contexte économique',
      partie: 'Optimiser et modéliser',
      essentiel: [
        'Le coût marginal $C\'(q)$ est proche du coût de l\'unité suivante, $C(q+1)-C(q)$, sans lui être égal. On compare les deux par un écart en % de $C\'(q)$.',
        'Bénéfice maximal : $B\'(x) = 0$, avec B′ qui passe de + à −. Cela revient à $R\'(x) = C\'(x)$ (recette marginale = coût marginal).',
        'Le coût moyen $C_M(q) = \\dfrac{C(q)}{q}$ est minimal quand $C\'(q) = C_M(q)$. La dichotomie approche la solution en coupant l\'intervalle en deux à chaque étape.',
      ],
      enTroisPhrases: [
        'On applique les dérivées aux coûts, aux recettes et aux bénéfices.',
        'Le coût marginal $C\'(q)$ est proche du coût de l\'unité suivante, sans lui être égal.',
        'Le bénéfice est maximal quand $B\'(x) = 0$ et que $B\'$ passe de + à −.',
      ],
      cartes: [
        { question: '$C(q) = q^2+4q+100$ : que valent $C\'(10)$ et $C(11)-C(10)$ ?', reponse: '24 € et 25 € : écart $\\approx 4{,}2\\,\\%$ de $C\'(10)$.' },
        { question: 'Où est l\'erreur ? « $R\'(x) = 0$ donne la quantité qui maximise le bénéfice. »', reponse: '$R\'(x) = 0$ maximise la recette seule ; le bénéfice demande $R\'(x) = C\'(x)$.' },
        { question: 'Où le coût marginal est-il minimal ?', reponse: 'Là où $C\'\'(q) = 0$, avec C″ qui passe de − à +.' },
        { question: 'Dichotomie partie d\'un intervalle de largeur 1 : largeur après 4 étapes ?', reponse: '$\\dfrac{1}{16} = 0{,}0625$ : le milieu est à moins de $0{,}04$ de la racine.' },
      ],
      utilise: [
        { cible: '5e-4h/fonctions-composees#cout-recette-profit', poids: 'utile', rappel: 'Le coût unitaire $c(x) = \\dfrac{C(x)}{x}$ est un quotient, pas une composition. L\'entreprise est rentable quand le bénéfice $B(x) = CA(x) - C(x)$ est positif.' },
      ],
      blocks: [
        { kind: 'video', title: 'Contexte économique : coût marginal, recette marginale et bénéfice maximal', youtubeId: 'viSlSAGAl10' },
        {
          kind: 'rappel',
          label: 'Rappel — coût marginal',
          items: [
            'Le **coût marginal**, c\'est le coût de production d\'une unité **en plus**. On peut l\'estimer de deux façons. La version **discrète**, C(q+1)−C(q), est le coût réel de la (q+1)-ième unité. La version **continue**, C\'(q), est la dérivée : la pente instantanée. Les deux sont **proches**, mais pas identiques.',
            'Le coût marginal $C\'(q)$ est lui-même une fonction de q. Il est **minimal** là où sa propre dérivée $C\'\'(q)$ s\'annule en passant de − à +. Pour un coût de degré 3, $C\'\'(q)$ est du premier degré : une seule équation à résoudre.',
          ],
        },
        {
          kind: 'exemple',
          badge: 'coût marginal — discret vs dérivée',
          formula: '$C(q) = q^2+4q+100$ (coût total en €, pour q unités). Compare le coût marginal discret et la dérivée en q=10.',
          steps: [
            { tag: 'coût marginal discret — C(11)−C(10)', text: '$C(10) = 100+40+100 = 240$ € ; $C(11) = 121+44+100 = 265$ € ⟹ $C(11)-C(10) = 25$ €' },
            { tag: 'dériver', text: '$C\'(q) = 2q + 4$, donc $C\'(10) = 20+4 = 24$ €' },
          ],
          result: {
            tag: 'écart entre les deux estimations, en % de la dérivée',
            text:
              '$\\dfrac{|25 - 24|}{24} \\times 100 \\approx 4{,}2\\,\\%$. Les deux valeurs sont proches mais pas égales. La dérivée donne la pente **instantanée** en q=10. Le calcul discret donne la variation sur toute une unité.',
          },
        },
        {
          kind: 'rappel',
          label: 'Rappel — écart en pourcentage',
          items: [
            'Pour comparer les deux estimations, on calcule l\'écart en pourcentage de la dérivée : $\\text{écart} = \\dfrac{|C(q+1) - C(q) - C\'(q)|}{|C\'(q)|} \\times 100\\,\\%$. Selon la fonction de coût et la quantité q, il peut être de quelques pour cent ou bien plus grand. La dérivée ne donne qu\'une valeur approchée du coût de l\'unité suivante.',
          ],
        },
        {
          kind: 'rappel',
          label: 'Rappel — bénéfice maximal : égalité des marginales',
          items: [
            'La recette, c\'est l\'argent rapporté par les ventes. Le bénéfice $B(x)=R(x)-C(x)$, recette moins coût, est maximal quand $B\'(x)=0$ (et que B\' passe de + à −). Cela revient à $R\'(x) = C\'(x)$ : la **recette marginale égale le coût marginal**. La recette marginale est la dérivée de la recette, comme le coût marginal est celle du coût. C\'est exactement l\'instant où produire une unité de plus cesse d\'être rentable.',
          ],
        },
        {
          kind: 'exemple',
          badge: 'bénéfice maximal, vérification Rm=Cm',
          formula: 'Prix $p(x) = 50-x$ (€, décroissant avec la quantité), coût $C(x) = x^2+10x+20$. Détermine la quantité qui maximise le bénéfice.',
          steps: [
            { tag: 'recette', text: '$R(x) = x \\cdot p(x) = x(50-x) = 50x - x^2$' },
            { tag: 'bénéfice B(x)=R(x)−C(x)', text: '$B(x) = (50x-x^2) - (x^2+10x+20) = -2x^2 + 40x - 20$' },
            { tag: 'dériver et résoudre B\'(x)=0', text: '$B\'(x) = -4x + 40 = 0 \\iff x = 10$ ; B\' passe de + à − en 10 : bien un maximum' },
          ],
          result: {
            tag: 'vérification par égalité des marginales',
            text: '$R\'(x)=50-2x \\implies R\'(10)=30$ ; $C\'(x)=2x+10 \\implies C\'(10)=30$ ⟹ $\\text{Rm} = \\text{Cm} = 30$ € ✓ ; $B(10) = -200+400-20 = 180$ €',
          },
          illustration: {
            kind: 'curvePlot',
            curves: [
              { fn: (x) => 50 * x - x * x, tone: 'good', xMin: 0, xMax: 20 },
              { fn: (x) => x * x + 10 * x + 20, tone: 'bad', xMin: 0, xMax: 20 },
            ],
            xMin: -1,
            xMax: 21,
            xTicks: [10],
            fixedYRange: { min: -10, max: 650 },
            points: [
              { x: 10, y: 400, label: '', tone: 'good' },
              { x: 10, y: 220, label: '', tone: 'bad' },
            ],
            textLabels: [
              { x: 9.6, y: 450, text: 'R(10)=400 €', tone: 'good', anchor: 'end' },
              { x: 7.3, y: 105, text: 'C(10)=220 € — B(10)=180 € (max)', tone: 'bad', anchor: 'start' },
            ],
            xAxisLabel: 'x (quantité)',
            yAxisLabel: '€',
            caption:
              '$R(x)=50x-x^2$ (recette, vert) et $C(x)=x^2+10x+20$ (coût, rouge). L\'écart vertical ' +
              'entre les deux, c\'est le bénéfice B(x) — maximal en x=10 (B=180 €).',
          },
        },
        {
          kind: 'piege',
          label: 'Maximiser la RECETTE n\'est pas maximiser le BÉNÉFICE',
          text:
            '$R\'(x)=0$ donne la quantité qui maximise la recette **seule** (ici $x=25$, $R\'(25)=50-50=0$). Piège classique : confondre ce point avec le bénéfice maximal. Le bénéfice doit **toujours** tenir compte du coût (ici x=10, très différent !). Produire davantage augmente parfois la recette, tout en réduisant le bénéfice net. C\'est le cas si le coût marginal dépasse la recette marginale.',
        },
        {
          kind: 'astuce',
          label: 'Vérifie que le modèle a un sens économique',
          text:
            'Un coût total réaliste a un coût fixe positif ($C(0) > 0$). Il croît avec la quantité (coût marginal $C\'(q) > 0$) : il n\'a donc ni maximum ni minimum à chercher. Un prix de vente doit rester positif pour les quantités étudiées. Ce qu\'on optimise, c\'est le bénéfice, ou le coût **moyen** (ci-dessous).',
        },
        {
          kind: 'atelier',
          tag: 'recette-benefice-widget',
          label: 'Manipule toi-même : Rm = Cm au bénéfice maximal',
          caption:
            'Fais glisser x pour voir Rm et Cm se croiser au bénéfice maximal. Change le ' +
            'prix de départ a : l\'optimum $x^* = \\dfrac{a - 10}{4}$ se déplace. Change le coût fixe c ' +
            ': la courbe de B descend, mais $x^*$ ne bouge pas.',
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — bénéfice maximal : Rm = Cm ; coût moyen minimal : coût marginal = coût moyen',
          blocks: [
            { kind: 'para', text: '**a.** Le bénéfice $B(x) = R(x)-C(x)$ est dérivable. En un maximum intérieur, $B\'(x) = 0$ (point [[#sens-variation]]) : $R\'(x)-C\'(x) = 0$, donc $R\'(x) = C\'(x)$. La recette marginale égale le coût marginal.' },
            { kind: 'para', text: '**b.** Le coût moyen $C_M(q) = \\dfrac{C(q)}{q}$ est un quotient. Avec $u = C$ et $v = q$, la règle du quotient donne $C_M\'(q) = \\dfrac{C\'(q) \\cdot q-C(q) \\cdot 1}{q^2}$.' },
            { kind: 'para', text: 'En un minimum intérieur, $C_M\'(q) = 0$, donc $q\\,C\'(q) = C(q)$. On obtient $C\'(q) = \\dfrac{C(q)}{q} = C_M(q)$ : le coût marginal égale le coût moyen.' },
            { kind: 'para', text: 'Dans les deux cas, l\'égalité n\'est qu\'une condition nécessaire. La nature de l\'extremum se vérifie par le signe de $B\'$ ou de $C_M\'$.' },
          ],
        },
        { kind: 'subheading', text: 'Coût moyen minimal — et la dichotomie pour l\'approcher' },
        {
          kind: 'rappel',
          label: 'Rappel — coût moyen',
          items: [
            'Le **coût moyen** est le coût par unité produite : $C_M(q) = \\dfrac{C(q)}{q}$. Sa dérivée vaut $C_M\'(q) = \\dfrac{q\\,C\'(q) - C(q)}{q^2}$. Elle s\'annule quand $q\\,C\'(q) - C(q) = 0$, donc quand le **coût marginal égale le coût moyen**.',
          ],
        },
        {
          kind: 'methode',
          label: 'Méthode — la dichotomie (approcher une racine)',
          items: [
            'La **dichotomie** consiste à couper un intervalle en deux, encore et encore, pour s\'approcher d\'une racine. Trouve un intervalle $[a\\,;b]$ où la fonction P change de signe : $P(a)$ et $P(b)$ de signes contraires. Une racine s\'y trouve.',
            'Calcule P au milieu $m = \\dfrac{a+b}{2}$.',
            'Garde la moitié où P change encore de signe : $[a\\,;m]$ ou $[m\\,;b]$.',
            'Recommence : la largeur de l\'intervalle est divisée par 2 à chaque étape. Arrête-toi quand la précision demandée est atteinte. Le milieu final est alors à moins d\'une demi-largeur de la racine.',
          ],
        },
        {
          kind: 'exemple',
          badge: 'coût moyen minimal, par dichotomie',
          formula:
            '$C(q) = q^3 - 6q^2 + 20q + 50$ (coût total en centaines d\'euros, q en centaines ' +
            'd\'unités). Approche la quantité qui rend le coût moyen minimal.',
          steps: [
            { tag: 'condition — coût marginal = coût moyen', text: '$C_M\'(q) = 0 \\iff q\\,C\'(q) - C(q) = 0$' },
            {
              tag: 'équation réduite',
              text: '$q(3q^2-12q+20) - (q^3-6q^2+20q+50) = 2q^3 - 6q^2 - 50 = 0$ : aucune racine évidente',
            },
            { tag: 'intervalle de départ', text: '$P(q) = 2q^3 - 6q^2 - 50$ : $P(4) = -18 < 0$ et $P(5) = 50 > 0$ ⟹ racine dans $[4\\,;5]$' },
            {
              tag: 'quatre étapes de dichotomie',
              text:
                '$P(4{,}5) \\approx 10{,}75 > 0 \\to [4\\,;4{,}5]$ ; $P(4{,}25) \\approx -4{,}84 < 0 \\to [4{,}25\\,;4{,}5]$ ; ' +
                '$P(4{,}375) \\approx 2{,}64 > 0 \\to [4{,}25\\,;4{,}375]$ ; $P(4{,}3125) \\approx -1{,}18 < 0 \\to [4{,}3125\\,;4{,}375]$',
            },
          ],
          result: {
            tag: 'conclusion',
            text: '$q \\approx 4{,}34$, à moins de $0{,}04$ près (demi-largeur du dernier intervalle : $0{,}031\\,25$). Le coût moyen est minimal pour environ 434 unités. P passe de − à + : $C_M$ décroît puis croît, c\'est bien un minimum.',
          },
        },
        {
          kind: 'atelier',
          tag: 'dichotomie-widget',
          label: 'Manipule toi-même : la dichotomie pas à pas',
          caption:
            'Clique « Étape suivante » : l\'intervalle qui contient la racine est coupé en deux. On garde la moitié où P change de signe. La largeur est divisée par 2 à chaque étape. 4 étapes donnent déjà q ≈ 4,34, comme dans l\'exemple.',
        },
        {
          kind: 'entrainement',
          title: 'Contexte économique',
          generatorId: '5gen33',
          description: [
            'Compare le coût marginal discret et la dérivée (écart en %). Détermine un bénéfice ' +
              'maximal par l\'égalité des marginales. En bonus, approche par dichotomie la quantité ' +
              'qui rend le coût moyen minimal.',
          ],
          chantier: '5e-4h',
          whereLabel: '5e (4h) → « 33. Contexte économique »',
        },
      ],
    },
    {
      id: 'extrema-bornes',
      number: 17,
      title: 'Extrema en contexte borné',
      kicker: 'sur un intervalle fermé [a;b] : comparer les extremums locaux et les valeurs aux bornes',
      titreCourt: 'Extremums sur [a ; b]',
      partie: 'Optimiser et modéliser',
      essentiel: [
        'Sur un intervalle fermé $[a\\,;b]$, liste les extremums locaux à l\'intérieur **et** les valeurs $f(a)$ et $f(b)$. La plus grande est le maximum absolu, la plus petite le minimum absolu.',
        'L\'extremum absolu peut se trouver à une borne. Par exemple, $f(t) = t^3-6t^2+9t+2$ a un maximum local 6, mais son maximum absolu sur $[0\\,;5]$ vaut 22, en $t = 5$.',
      ],
      enTroisPhrases: [
        'On cherche la plus grande et la plus petite valeur sur un intervalle fermé.',
        'Compare les extremums locaux à l\'intérieur avec les valeurs $f(a)$ et $f(b)$ aux bornes.',
        'Le maximum absolu peut être à une borne, pas forcément en un maximum local.',
      ],
      cartes: [
        { question: 'Où est l\'erreur ? « $f(1) = 6$ est un maximum local, donc le maximum de f sur $[0\\,;5]$ vaut 6. »', reponse: 'Les bornes sont oubliées : $f(5) = 22$ dépasse 6.' },
        { question: 'Quels sont les candidats au maximum absolu sur $[a\\,;b]$ ?', reponse: 'Les extremums locaux à l\'intérieur de $]a\\,;b[$, $f(a)$ et $f(b)$.' },
        { question: 'f est croissante sur $[a\\,;b]$ : où sont ses extremums absolus ?', reponse: 'Minimum en a, maximum en b : tous deux aux bornes.' },
      ],
      blocks: [
        { kind: 'video', title: 'Extrema sur un intervalle fermé : comparer extremums locaux et valeurs aux bornes', youtubeId: 'qyRa-UM5VS0' },
        {
          kind: 'attention',
          label: 'Sur un intervalle fermé, l\'extremum ABSOLU n\'est pas toujours un extremum LOCAL',
          text:
            'Sur ℝ tout entier (point [[#etude-locale]]), le domaine « part à l\'infini ». Mais sur un intervalle **fermé et borné** [a;b], la fonction a aussi une valeur **en** a et **en** b. Un intervalle fermé contient ses deux bornes, ses deux extrémités a et b. L\'extremum absolu est la plus grande (ou la plus petite) valeur sur tout l\'intervalle. Il peut très bien se trouver à une borne, même si aucun extremum local n\'y est présent ! Comparer les valeurs aux bornes n\'est **jamais** facultatif.',
        },
        {
          kind: 'methode',
          label: 'Trouver l\'extremum absolu sur [a;b]',
          items: [
            'Trouve tous les extremums locaux **à l\'intérieur** de ]a;b[ (comme au point [[#etude-locale]]).',
            'Calcule f(a) et f(b) : les valeurs **aux** bornes.',
            'Compare **toutes** ces valeurs ensemble : extremums locaux, f(a), f(b). Le maximum absolu est la plus grande, le minimum absolu la plus petite, **où qu\'elle se trouve**.',
          ],
        },
        {
          kind: 'exemple',
          badge: 'maximum et minimum absolus sur un intervalle fermé',
          formula: '$f(t) = t^3-6t^2+9t+2$ sur l\'intervalle fermé $[0\\,;5]$. Détermine le maximum et le minimum absolus.',
          steps: [
            { tag: 'dériver et résoudre f′(t)=0', text: '$f\'(t) = 3t^2-12t+9 = 3(t-1)(t-3) = 0 \\iff t=1$ ou $t=3$ (tous deux dans $]0\\,;5[$)' },
            { tag: 'classer les extremums locaux', text: '$f(1) = 1-6+9+2 = 6$ (max local) ; $f(3) = 27-54+27+2 = 2$ (min local)' },
            { tag: 'valeurs AUX BORNES — jamais oubliées', text: '$f(0) = 2$ ; $f(5) = 125-150+45+2 = 22$' },
          ],
          result: {
            tag: 'comparaison de TOUTES les valeurs : 2, 6, 2, 22',
            text: 'Maximum **absolu** = 22, atteint en t=5 (à la borne !), bien plus grand que le maximum local (6). Minimum **absolu** = 2, atteint à la fois en t=0 **et** en t=3 (égalité entre une borne et un extremum local).',
          },
          illustration: {
            kind: 'curvePlot',
            curves: [
              { fn: (t) => t * t * t - 6 * t * t + 9 * t + 2, tone: 'accent', xMin: 0, xMax: 5 },
              { fn: () => 2, tone: 'faint', xMin: 0, xMax: 3 },
            ],
            xMin: -0.4,
            xMax: 5.4,
            xTicks: [],
            fixedYRange: { min: -1, max: 24 },
            points: [
              { x: 1, y: 6, label: 'max local (1;6)', tone: 'good', labelPos: 'above' },
              { x: 3, y: 2, label: '', tone: 'bad' },
              { x: 0, y: 2, label: '', tone: 'bad' },
              { x: 5, y: 22, label: '', tone: 'accent' },
            ],
            // Posées à la main (19/12/2026) : « f(0)=2 » barrait l'axe des y, « min local » touchait l'axe des t, la
            // parenthèse de « MAXIMUM ABSOLU » touchait la courbe.
            textLabels: [
              { x: 4.7, y: 22.2, text: 'f(5)=22 (MAXIMUM ABSOLU)', tone: 'accent', anchor: 'end' },
              { x: 0.18, y: 0.7, text: 'f(0)=2', tone: 'bad', anchor: 'start' },
              { x: 3.1, y: 0.7, text: 'min local (3;2)', tone: 'bad', anchor: 'start' },
            ],
            xAxisLabel: 't',
            yAxisLabel: 'f(t)',
            caption:
              '$f(t)=t^3-6t^2+9t+2$ sur $[0\\,;5]$ — le maximum local (t=1, f=6) n\'est **pas** le maximum absolu ! Celui-ci se trouve à la borne t=5 (f=22). Le minimum absolu, lui, est atteint à la fois en t=0 et en t=3 (valeur commune 2).',
          },
        },
        {
          kind: 'featureTable',
          headers: ['t', '0 (borne)', '1', '3', '5 (borne)'],
          rows: [
            ['f(t)', '2', '6 (max local)', '2 (min local)', '22'],
            ['Statut', 'min absolu (ex æquo)', '—', 'min absolu (ex æquo)', 'MAX ABSOLU'],
          ],
        },
        {
          kind: 'piege',
          label: 'S\'arrêter au tableau de signes de f′ sans regarder les bornes',
          text:
            'Le tableau de signes de f′ répond correctement « $f(1)=6$ est un maximum **local** ». Mais conclure « donc le maximum de f sur $[0\\,;5]$ est 6 » est **faux** ici. En effet, $f(5)=22$ dépasse largement cette valeur ! Sur un intervalle borné, la comparaison finale aux bornes n\'est jamais une formalité. Cette étape peut renverser la conclusion.',
        },
        {
          kind: 'astuce',
          label: 'Dresse une liste unique de candidats avant de comparer',
          text:
            'Regroupe **toujours** dans une seule liste les valeurs aux extremums locaux **et** aux deux bornes. Compare cette liste d\'un coup d\'œil. Le plus grand nombre est le maximum absolu, le plus petit le minimum absolu. Il n\'y a ni exception ni cas particulier à retenir.',
        },
        {
          kind: 'atelier',
          tag: 'extrema-bornes-widget',
          label: 'Manipule toi-même : le basculement vers la borne',
          caption:
            'Choisis une fonction, puis déplace les bornes a et b. Le tableau liste tous les candidats : les extremums locaux à l\'intérieur de [a ; b] et les valeurs aux deux bornes. Le maximum et le minimum absolus sont simplement le plus grand et le plus petit de ces nombres. Ils peuvent se trouver à une borne.',
        },
        {
          kind: 'entrainement',
          title: 'Extrema en contexte borné',
          generatorId: '5gen34',
          description: [
            'Sur un intervalle fermé [0 ; T] : dérive, résous f′(t)=0 et dresse le tableau de signes (de 0 à T). Calcule f aux points critiques et aux deux bornes. Trouve ensuite le maximum et le minimum absolus parmi toutes ces valeurs.',
          ],
          chantier: '5e-4h',
          whereLabel: '5e (4h) → « 34. Extrema en contexte borné »',
        },
      ],
    },
    {
      id: 'vitesse-position',
      number: 18,
      title: 'Vitesse et position',
      kicker: 's(t) position, v(t)=s\'(t) vitesse, a(t)=v\'(t)=s\'\'(t) accélération',
      titreCourt: 'Vitesse et position',
      partie: 'Optimiser et modéliser',
      essentiel: [
        '$v(t) = s\'(t)$ et $a(t) = v\'(t) = s\'\'(t)$ ; la position est maximale ou minimale quand v s\'annule en changeant de signe.',
        '$v < 0$ : le mobile recule. Il ralentit quand $|v|$ diminue, donc quand v et a sont de signes contraires.',
        'On rejette un temps négatif. $1$ m/s $= 3{,}6$ km/h. À décélération constante, la distance de freinage est proportionnelle au carré de la vitesse.',
      ],
      enTroisPhrases: [
        'On étudie un mobile avec sa position, sa vitesse et son accélération.',
        'La vitesse est la dérivée de la position : $v(t) = s\'(t)$, puis $a(t) = v\'(t)$.',
        'Si $v < 0$, le mobile recule ; on rejette un temps négatif.',
      ],
      cartes: [
        { question: '$s(t) = -t^2+8t$ : quand le mobile s\'arrête-t-il, et où ?', reponse: '$v(t) = -2t+8 = 0$ en $t = 4$ s, à la position $s(4) = 16$ m.' },
        { question: 'Où est l\'erreur ? « $v(t) < 0$, donc le mobile ralentit. »', reponse: '$v < 0$ veut dire qu\'il recule ; il ralentit seulement si v et a sont de signes contraires.' },
        { question: '14 m/s, en km/h ?', reponse: '$14 \\times 3{,}6 = 50{,}4$ km/h.' },
        { question: 'La vitesse est multipliée par 1,5 : et la distance de freinage ?', reponse: 'Elle est multipliée par $1{,}5^2 = 2{,}25$.' },
      ],
      blocks: [
        { kind: 'video', title: 'Vitesse et position : s, v = s\', a = v\' et interprétation du mouvement', youtubeId: 'iSGuNQqjnxc' },
        {
          kind: 'rappel',
          label: 'Rappel — dériver la position donne la vitesse, dériver la vitesse donne l\'accélération',
          items: [
            'Un **mobile**, c\'est un objet qui se déplace. Prends un mouvement en ligne droite, décrit par une position $s(t)$ (en mètres, t en secondes). La **vitesse** est $v(t) = s\'(t)$ et l\'**accélération** est $a(t) = v\'(t) = s\'\'(t)$. L\'accélération dit de combien la vitesse change à chaque seconde. C\'est la même logique que le sens de variation (point [[#sens-variation]]), appliquée à la physique. La vitesse v est la dérivée de la **position**, l\'accélération a est la dérivée de la **vitesse**.',
          ],
        },
        {
          kind: 'exemple',
          badge: 'position, vitesse, accélération sur un mouvement',
          formula: 'Un mobile a pour position $s(t) = -t^2+8t$ (mètres, t∈[0;8] secondes). Étudie son mouvement.',
          steps: [
            { tag: 'vitesse', text: '$v(t) = s\'(t) = -2t + 8$' },
            { tag: 'accélération', text: '$a(t) = v\'(t) = -2$ m/s² (constante)' },
            { tag: 'quand la vitesse s\'annule', text: '$v(t)=0 \\iff t=4$ s ⟹ $s(4) = -16+32 = 16$ m (position maximale : le mobile fait demi-tour)' },
            { tag: 'signe de v — sens du mouvement', text: '$v(2) = 4 > 0$ (avance) ; $v(6) = -4 < 0$ (recule)' },
          ],
          result: {
            tag: 'interprétation physique',
            text:
              'Le mobile avance (v>0) jusqu\'à t=4 s. Il atteint sa position maximale (16 m) au moment **exact** où v s\'annule, puis recule (v<0). L\'accélération négative constante (−2 m/s²) le freine, puis le fait repartir en arrière, comme un objet lancé, puis freiné.',
          },
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'curvePlot',
            curves: [{ fn: (t) => -t * t + 8 * t, tone: 'accent', xMin: 0, xMax: 8 }],
            xMin: -0.5,
            xMax: 10, // axe prolongé : son nom « t (s) » n'est plus traversé par la parabole (19/12/2026)
            xTicks: [4],
            fixedYRange: { min: -1, max: 19 },
            points: [{ x: 4, y: 16, label: 's(4)=16 m (maximum)', tone: 'good', labelPos: 'above' }],
            xAxisLabel: 't (s)',
            yAxisLabel: 's(t) (m)',
            caption: 's(t)=−t²+8t — position maximale en t=4 s',
          },
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'curvePlot',
            curves: [{ fn: (t) => -2 * t + 8, tone: 'good', xMin: 0, xMax: 8 }],
            xMin: -0.5,
            xMax: 8.5,
            xTicks: [4],
            fixedYRange: { min: -9, max: 9 },
            points: [{ x: 4, y: 0, label: '', tone: 'good' }],
            textLabels: [{ x: 4.3, y: 1.1, text: 'v(4)=0', tone: 'good', anchor: 'start' }],
            xAxisLabel: 't (s)',
            yAxisLabel: 'v(t) (m/s)',
            caption:
              '$v(t)=s\'(t)=-2t+8$ — la position est maximale **exactement** quand la vitesse s\'annule (t=4 s). La vitesse est positive avant (le mobile avance), négative après (il recule).',
          },
        },
        {
          kind: 'rappel',
          label: 'La vitesse n\'est qu\'UN exemple parmi d\'autres grandeurs reliées par une dérivée',
          items: [
            'La dérivée s\'applique chaque fois qu\'une grandeur est le **taux de variation instantané** d\'une autre. La formule $f\'(x) = \\displaystyle\\lim_{h \\to 0} \\dfrac{f(x+h)-f(x)}{h}$ ne change jamais. Seule l\'interprétation physique change de nom.',
          ],
        },
        {
          kind: 'featureTable',
          headers: ['Fonction', 'Variable', 'Dérivée'],
          rows: [
            ['Distance parcourue', 'temps', 'vitesse instantanée'],
            ['Volume', 'temps', 'débit'],
            ['Coût de production', 'quantité produite', 'coût marginal (point [[#contexte-economique]])'],
            ['Concentration d\'un produit de réaction', 'temps', 'vitesse de réaction (pour un réactif, l\'opposé de la dérivée : sa concentration diminue)'],
            ['Longueur d\'une barre métallique', 'température', 'allongement par degré : $\\alpha \\cdot L_0$ (α = coefficient de dilatation)'],
          ],
        },
        {
          kind: 'para',
          text:
            'La dérivée sert aussi à **optimiser** n\'importe laquelle de ces grandeurs : coût minimal, volume maximal, aire maximale (points [[#optimisation-geometrique,#contexte-economique]]). La méthode reste la même : dérivée nulle au point optimal, confirmée par un tableau de signes.',
        },
        {
          kind: 'attention',
          label: 'Vitesse négative ne veut pas dire « ralentir »',
          text:
            'v(t)<0 signifie que le mobile se déplace dans le sens **négatif** : il recule. Ça ne veut pas dire qu\'il ralentit ! Le mobile ralentit quand |v(t)| **diminue**. Cela dépend du signe de a(t) par rapport à celui de v(t), jamais du seul signe de v.',
        },
        {
          kind: 'astuce',
          label: 'La position est extrémale exactement quand v=0',
          text:
            'Comme pour tout extremum (point [[#sens-variation]]), la position s(t) est maximale ou minimale quand sa dérivée v(t) s\'annule **et** change de signe. Repère toujours ce moment en premier : il organise toute l\'interprétation du mouvement.',
        },
        {
          kind: 'exemple',
          badge: 'atteindre une distance, puis rouler à vitesse constante',
          formula:
            'Une voiture déjà lancée a pour position $s(t) = t^2 + 4t$ (s en m, t en s). Cette formule vaut jusqu\'à un repère situé à 45 m du départ. Elle roule ensuite à vitesse constante jusqu\'à l\'arrivée, à 115 m du départ. Quand passe-t-elle le repère, à quelle vitesse, et quand arrive-t-elle ?',
          steps: [
            {
              tag: 'résoudre s(t) = 45 — équation du second degré',
              text: '$t^2 + 4t - 45 = 0$, $\\Delta = 16 + 180 = 196$, $t = \\dfrac{-4 \\pm 14}{2}$ : $t = 5$ ou $t = -9$',
            },
            { tag: 'rejeter la racine négative', text: 'un temps négatif n\'a pas de sens ici : le repère est franchi en $t_1 = 5$ s' },
            {
              tag: 'vitesse et accélération au repère',
              text: '$v(t) = s\'(t) = 2t + 4 \\implies v(5) = 14$ m/s ; $a(t) = v\'(t) = 2$ m/s² : $v > 0$ et $a > 0$, la voiture avance de plus en plus vite',
            },
            { tag: 'convertir en km/h — multiplier par 3,6', text: '$14 \\times 3{,}6 = 50{,}4$ km/h' },
            { tag: 'segment à vitesse constante', text: 'il reste $115 - 45 = 70$ m à 14 m/s : $t_2 = \\dfrac{70}{14} = 5$ s' },
          ],
          result: { tag: 'conclusion', text: 'repère franchi à $t = 5$ s, à 50,4 km/h ; arrivée à $t = 5 + 5 = 10$ s' },
        },
        {
          kind: 'astuce',
          label: 'Convertir une vitesse',
          text:
            '$1$ m/s $= 3600$ m/h $= 3{,}6$ km/h. Pour passer des m/s aux km/h, multiplie par 3,6 ; pour revenir aux m/s, divise par 3,6. Un ordre de grandeur aide à vérifier : un sprinteur atteint environ 10 m/s, soit 36 km/h.',
        },
        {
          kind: 'exemple',
          badge: 'distance de freinage',
          formula:
            'Une voiture roule à 14 m/s (environ 50 km/h) quand elle freine, avec une décélération constante de 7 m/s². La décélération, c\'est la vitesse perdue à chaque seconde. Depuis le début du freinage, sa position vaut $s(t) = 14t - 3{,}5t^2$ (en m, t en s). Quelle distance parcourt-elle avant de s\'arrêter ? Et si elle roulait à 21 m/s (environ 75 km/h) ?',
          steps: [
            { tag: 'vitesse et accélération', text: "$v(t) = s'(t) = 14 - 7t$ ; $a(t) = -7$ m/s² : $v > 0$ et $a < 0$, la voiture ralentit" },
            { tag: 'arrêt — quand v(t) = 0', text: '$14 - 7t = 0 \\iff t = 2$ s' },
            { tag: 'distance de freinage', text: '$s(2) = 28 - 14 = 14$ m' },
            { tag: 'même freinage à 21 m/s', text: '$s(t) = 21t - 3{,}5t^2$ ; $v(t) = 21 - 7t = 0 \\iff t = 3$ s ; $s(3) = 63 - 31{,}5 = 31{,}5$ m' },
          ],
          result: {
            tag: 'conclusion',
            text:
              'vitesse multipliée par 1,5 → distance de freinage multipliée par $2{,}25 = 1{,}5^2$. Elle est proportionnelle au **carré** de la vitesse. On ne compte pas ici la distance parcourue pendant le temps de réaction.',
          },
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — à décélération constante, on s’arrête après v₀² / (2a) : proportionnel au carré de la vitesse',
          blocks: [
            { kind: 'para', text: 'Une voiture roule à la vitesse $v_0$ (en m/s) et freine avec une décélération constante $a > 0$ (en m/s²). Depuis le début du freinage, sa position vaut $s(t) = v_0\\,t-\\dfrac{a}{2}\\,t^2$.' },
            { kind: 'para', text: 'Vitesse : $v(t) = s\'(t) = v_0-at$ ; accélération : $s\'\'(t) = -a$, constante. La voiture s\'arrête quand $v(t) = 0$, en $t = \\dfrac{v_0}{a}$.' },
            { kind: 'para', text: 'Distance de freinage : $s\\left(\\dfrac{v_0}{a}\\right) = v_0 \\cdot \\dfrac{v_0}{a}-\\dfrac{a}{2} \\cdot \\dfrac{v_0^2}{a^2}$ $= \\dfrac{v_0^2}{a}-\\dfrac{v_0^2}{2a} = \\dfrac{v_0^2}{2a}$.' },
            { kind: 'para', text: 'Elle est proportionnelle au carré de $v_0$ : vitesse × 1,5 → distance × 2,25 ; vitesse doublée → distance quadruplée. Contrôle avec l\'exemple : $\\dfrac{14^2}{2 \\cdot 7} = 14$ m et $\\dfrac{21^2}{2 \\cdot 7} = 31{,}5$ m.' },
          ],
        },
        {
          kind: 'atelier',
          tag: 'mobile-piste-widget',
          label: 'Manipule toi-même : le mobile sur sa piste',
          caption:
            'Choisis un mouvement et fais avancer le temps : la voiture se déplace. Les points glissent sur s(t), v(t) = s\'(t) et a(t) = v\'(t). Le signe de v dit si le mobile avance ou recule. Il accélère quand v et a ont le même signe, il ralentit sinon. En freinage, compare la distance d\'arrêt à 50 et à 75 km/h, comme dans l\'exemple : vitesse × 1,5, distance × 2,25.',
        },
        {
          kind: 'historique',
          titre: 'Newton et les « fluxions » : la dérivée est née de la vitesse',
          text:
            'En 1665–1666, l\'université de Cambridge est fermée à cause de la peste. Le jeune **Isaac Newton** se réfugie dans la ferme de sa famille. Il y met au point sa « méthode des fluxions ». Pour lui, chaque grandeur est une quantité qui « coule » avec le temps : une fluente. Sa vitesse de variation est sa « fluxion », notée par un point au-dessus de la lettre. C\'est exactement $v(t) = s\'(t)$ : pour Newton, la dérivée est d\'abord une vitesse. Une dizaine d\'années plus tard, **Gottfried Wilhelm Leibniz** invente de son côté la notation $\\frac{dy}{dx}$, publiée en 1684. C\'est celle qu\'on utilise encore aujourd\'hui. Les deux savants, et leurs partisans, se disputeront pendant des dizaines d\'années pour savoir qui a inventé le calcul différentiel.',
        },
        {
          kind: 'entrainement',
          title: 'Vitesse et position',
          generatorId: '5gen35',
          description: [
            'Résous s(t) = D en rejetant la racine négative. Dérive pour obtenir la vitesse et l\'accélération, interprète le sens du mouvement et convertis en km/h. Selon la variante, termine le trajet à vitesse constante. Scénarios : sprint, natation, cyclisme...',
          ],
          chantier: '5e-4h',
          whereLabel: '5e (4h) → « 35. Vitesse et position »',
        },
      ],
    },
  ],

  formulaire: {
    groups: [
      {
        title: 'Nombre dérivé & tangente',
        formulas: [
          { text: R`$\dfrac{\Delta y}{\Delta x} = \dfrac{f(a+h)-f(a)}{h}$`, condition: 'taux moyen de variation entre a et a + h : pente de la sécante' },
          { text: '$f\'(a) = \\displaystyle\\lim_{h \\to 0} \\dfrac{f(a+h)-f(a)}{h}$' },
          { text: '$y = f(a) + f\'(a)(x-a)$', condition: 'équation de la tangente en x=a' },
          { text: '$f\'(a) = 0$', condition: 'tangente horizontale en x=a' },
          { text: '$f(a+h) \\approx f(a) + f\'(a)\\,h$', condition: 'approximation affine, pour h petit' },
          { text: '$f(x) - t(x) = (x-a)^2 \\cdot Q(x)$', condition: 'polynôme : racine double au point de contact a ; une racine double de Q donne un second point de tangence' },
        ],
      },
      {
        title: 'Dérivées de référence',
        formulas: [
          {
            text:
              '$(x^n)\' = n x^{n-1} \\quad (\\sqrt{x})\' = \\dfrac{1}{2\\sqrt{x}} \\quad ' +
              '\\left(\\frac{1}{x}\\right)\' = -\\dfrac{1}{x^2}$',
          },
          {
            text:
              '$(\\sin x)\' = \\cos x \\quad (\\cos x)\' = -\\sin x \\quad ' +
              '(\\tan x)\' = \\dfrac{1}{\\cos^2 x}$',
          },
          {
            text:
              '$(u^n)\' = n u^{n-1} u\' \\quad (\\sqrt{u})\' = \\dfrac{u\'}{2\\sqrt{u}} \\quad ' +
              '\\left(\\frac{1}{u}\\right)\' = -\\dfrac{u\'}{u^2}$',
            condition: 'règle de la chaîne, cas usuels (u fonction de x)',
          },
        ],
      },
      {
        title: 'Règles de calcul',
        formulas: [
          { text: '$(k \\cdot u)\' = k \\cdot u\' \\quad (u+v)\' = u\'+v\'$' },
          { text: '$(uv)\' = u\'v+uv\'$' },
          { text: '$\\left(\\dfrac{u}{v}\\right)\' = \\dfrac{u\'v-uv\'}{v^2}$' },
          { text: '$f(x)=g(u(x)) \\Rightarrow f\'(x) = u\'(x) \\cdot g\'(u(x))$' },
        ],
      },
      {
        title: 'Signe de f′ et de f″',
        formulas: [
          { text: '$f\'(x) > 0$', condition: 'f croissante' },
          { text: '$f\'(x) < 0$', condition: 'f décroissante' },
          { text: '$f\'(a) = 0$ et $f\'$ change de signe', condition: 'extremum local en a' },
          { text: '$f\'\'(x) > 0$', condition: 'f convexe (bol, ∪)' },
          { text: '$f\'\'(x) < 0$', condition: 'f concave (dôme, ∩)' },
          { text: '$f\'\'(a) = 0$ et $f\'\'$ change de signe', condition: 'point d\'inflexion en a' },
        ],
      },
      {
        title: 'Applications économiques et physiques',
        formulas: [
          { text: '$C\'(q) \\approx C(q+1) - C(q)$', condition: 'coût marginal, en q unités' },
          { text: '$\\text{écart} = \\dfrac{|C(q+1)-C(q)-C\'(q)|}{|C\'(q)|} \\times 100\\,\\%$', condition: 'écart entre les deux estimations du coût marginal' },
          { text: '$R\'(x) = C\'(x)$', condition: 'bénéfice maximal — recette marginale = coût marginal' },
          { text: '$C_M(q) = \\dfrac{C(q)}{q}$', condition: 'coût moyen — minimal quand $C\'(q) = C_M(q)$' },
          { text: '$v(t) = s\'(t) \\quad a(t) = v\'(t) = s\'\'(t)$' },
          { text: '$1$ m/s $= 3{,}6$ km/h' },
        ],
      },
      {
        title: 'Conditions, unités, distances et temps',
        formulas: [
          {
            text: 'unité de $f\'(a)$ = unité de f par unité de la variable',
            condition: 'taux de variation moyen ou instantané (°C/h, m/s, €/pièce) ; $f\'(a) > 0$ : la grandeur augmente',
          },
          {
            text: '$f(x_0) = y_0 \\quad f\'(x_0) = m \\quad f\'\'(x_1) = 0$',
            condition: 'pour $f(x) = ax^3+bx^2+cx+d$ : point $(x_0\\,;y_0)$ de la courbe, tangente de pente m en $x_0$ (horizontale si $m = 0$), point d\'inflexion en $x_1$ ; $f(0) = d$ et $f\'(0) = c$',
          },
          {
            text: '$AM^2 = (x-x_A)^2 + (f(x)-y_A)^2$',
            condition: 'distance de $M(x\\,;f(x))$ au point A : on minimise $AM^2$',
          },
          { text: '$t = \\dfrac{d}{v}$', condition: 'temps sur une portion parcourue à vitesse constante' },
        ],
      },
    ],
  },

  recap: {
    items: [
      R`**Taux de variation** — $\dfrac{\Delta y}{\Delta x} = \dfrac{f(a+h)-f(a)}{h}$ : le taux moyen entre $a$ et $a+h$, la pente de la sécante. Il s'exprime en unité de $y$ par unité de $x$.`,
      '**Définition de** $\\boldsymbol{f\'(a)}$ — la limite du taux d\'accroissement ' +
        '$\\dfrac{f(a+h)-f(a)}{h}$ quand $h \\to 0$ ([[5e-4h/limites-asymptotes#limite-en-un-reel]]). C\'est la pente de la tangente ' +
        'en $a$.',
      '**Tangente** — $y=f(a)+f\'(a)(x-a)$. Horizontale ⟺ $f\'(a)=0$. Près du point de contact, elle ne touche la courbe qu\'en ce point, mais elle peut la recouper plus loin. Une même droite peut même être tangente en deux points. Près de $a$, elle approche $f$ : $f(a+h) \\approx f(a)+f\'(a)\\,h$.',
      '**Fonction dérivée** — règles de la somme, du produit ($u\'v+uv\'$), du quotient ' +
        '($\\dfrac{u\'v-uv\'}{v^2}$) et de la chaîne ($u\'(x) \\cdot g\'(u(x))$). Jamais $(uv)\'=u\'v\'$ ni ' +
        '$\\left(\\dfrac{u}{v}\\right)\'=\\dfrac{u\'}{v\'}$ !',
      '**Signe de** $\\boldsymbol{f\'}$ / $\\boldsymbol{f\'\'}$ — $f\'>0 \\Rightarrow$ croissante, $f\'<0 \\Rightarrow$ décroissante, $f\'=0$ et change de signe $\\Rightarrow$ extremum local. $f\'\'>0 \\Rightarrow$ convexe ($\\cup$), $f\'\'<0 \\Rightarrow$ concave ($\\cap$), $f\'\'$ change de signe $\\Rightarrow$ point d\'inflexion. Point anguleux ou tangente verticale : $f\'(a)$ n\'existe pas.',
      '**Étude locale** — le tableau de signes de $f\'$ donne les variations et les extremums, en valeurs exactes. Il a une colonne $\\nexists$ pour chaque valeur exclue. Un point critique ($f\'(a)=0$) n\'est un extremum **que** si $f\'$ change vraiment de signe.',
      '**Étude complète** — domaine → limites et asymptotes ([[5e-4h/limites-asymptotes#etude-complete]]) → $f\'$ et ' +
        'variations → $f\'\'$ et concavité → coordonnées des points remarquables → graphique.',
      '**Applications en contexte** — optimisation géométrique : dérivée nulle, nature par le tableau de signes. Coût marginal $C\'(q)$ et écart en %, bénéfice maximal ⟺ $\\text{Rm} = \\text{Cm}$, coût moyen minimal ⟺ $\\text{Cm} = C_M$ (dichotomie si besoin). Extrema **bornés** : compare aussi aux bornes de l\'intervalle. Vitesse $v=s\'$, accélération $a=v\'=s\'\'$, $1\\ \\text{m/s} = 3{,}6\\ \\text{km/h}$.',
    ],
    checklist: {
      items: [
        'Ai-je vérifié que $f\'$ change bien de signe avant d\'appeler un point critique un extremum ?',
        'Pour un produit ou un quotient : ai-je utilisé la formule complète, jamais le produit/quotient des dérivées ?',
        'Sur un intervalle fermé : ai-je comparé les extremums locaux aux valeurs des deux bornes ?',
        'Ma tangente vérifie-t-elle les deux conditions (passe par le point **et** a la bonne pente) ?',
        'Pour un point remarquable, ai-je donné ses **deux** coordonnées, en valeurs exactes ?',
        'Dans un problème concret, ai-je rejeté les solutions sans sens (temps ou longueur négatifs) et donné l\'unité ?',
      ],
    },
    forward:
      'En 6e, tu dériveras de nouvelles fonctions : les exponentielles $a^x$ et $e^x$, et les logarithmes. Tu utiliseras exactement les mêmes règles. Puis tu feras le chemin inverse : retrouver une fonction à partir de sa dérivée (les primitives). Cela permet de calculer des aires (les intégrales).',
    entrainement: {
      kind: 'entrainement',
      title: 'Quiz vrai ou faux — tout le chapitre',
      generatorId: '5gen43',
      description: [
        '10 thèmes de 35 affirmations : définition, tangentes, règles de ' +
          'dérivation, signe de f′ et f″, étude locale et lecture graphique, étude complète, ' +
          'optimisation, économie, intervalle fermé, mouvement. Choisis un thème, réponds vrai ou ' +
          'faux — la justification est toujours révélée.',
      ],
      chantier: '5e-4h',
      whereLabel: '5e (4h) → « 43. Dérivées et applications — quiz vrai/faux »',
    },
  },
  lexique: lexiqueDeriveesApplications,
}

