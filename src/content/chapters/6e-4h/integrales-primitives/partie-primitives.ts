import type { ChapterSection } from '../../../types'

/**
 * 6e (4h) — Intégrales et primitives, partie « Les primitives » (points 4 à 8).
 * Manuel 4h, synthèses 4 à 8 (primitive et intégrale indéfinie, théorème fondamental, primitives des fonctions
 * usuelles et composées, substitution, changement de variable, intégration par parties, intégrale définie par
 * substitution), exploration 4, exercices 9 à 18 (repris avec d'autres nombres).
 * Démonstrations gardées = celles du manuel : lien ∫ₐᵇ f = F(b) − F(a) (justification à partir de la fonction aire),
 * « le nombre F(b) − F(a) ne dépend pas de la primitive » (remarque du manuel), formule des fonctions composées
 * (depuis la dérivée de F∘g), intégration par parties (depuis la dérivée d'un produit). Le théorème d'existence
 * (A′ = f) est ADMIS, comme dans le manuel ; une explication en mots seulement.
 * Notation du manuel : la constante s'appelle k (les ateliers repris la nomment C, la légende le dit).
 * Erreur du manuel non recopiée : p. 76, exemple 4, la primitive de x + 3 + 11⁄(x − 3) est x²⁄2 + 3x + 11 ln|x − 3| + k
 * (le manuel écrit x²) — exemple remplacé par (x² + 1)⁄(x − 2), division euclidienne vérifiée.
 * Allégé depuis `6e-6h/primitives-integrales` : ni arctan ⁄ arcsin, ni éléments simples, ni puissances de sin et
 * cos, ni démonstration de la fonction aire, ni parité. Ateliers repris tels quels : `famille-primitives-widget`,
 * `condition-initiale-widget`, `fonction-aire-widget`, `ipp-choix-widget`.
 * Cartes : 64gen17, 64gen18, 64gen19, 64gen16. Nombres recalculés : `scratchpad/6e4h/ch2/cours/calculs.py`.
 */

const R = String.raw

export const sectionsPrimitives: ChapterSection[] = [
  {
    id: 'primitive',
    number: 4,
    title: 'Qu’appelle-t-on primitive d’une fonction ?',
    kicker: 'F′ = f, la famille F + k, l’intégrale indéfinie, une condition pour choisir',
    titreCourt: 'Primitive',
    partie: 'Les primitives',
    essentiel: [
      R`Une **primitive** de $f$ est une fonction $F$ telle que $F' = f$. Chercher une primitive, c'est faire le chemin inverse de la dérivée.`,
      R`Si $F$ est une primitive de $f$, toutes les primitives de $f$ s'écrivent $F(x) + k$, avec $k$ réel. Cet ensemble est l'**intégrale indéfinie** : $\int f(x)\,dx = F(x) + k$.`,
      R`Une condition $F(x_0) = y_0$ choisit une seule primitive : on résout $F(x_0) + k = y_0$ pour trouver $k$.`,
    ],
    enTroisPhrases: [
      R`Une primitive de $f$ est une fonction dont la dérivée est $f$.`,
      R`Il y en a une infinité : $F(x) + k$, pour tout réel $k$.`,
      R`$\int f(x)\,dx$ est une famille de fonctions ; $\int_a^b f(x)\,dx$ est un nombre.`,
    ],
    cartes: [
      { question: R`Donne trois primitives de $f(x) = 2x$.`, reponse: R`Par exemple $x^2$, $x^2 + 5$ et $x^2 - \sqrt{2}$ : toutes s'écrivent $x^2 + k$.` },
      { question: R`$\ln(5x)$ est-elle une primitive de $\dfrac{1}{x}$ sur $]0\,;+\infty[$ ?`, reponse: R`Oui : $\big(\ln(5x)\big)' = \dfrac{5}{5x} = \dfrac{1}{x}$.` },
      { question: R`Quelle primitive de $f(x) = 4x - 3$ vaut 1 en $x = 2$ ?`, reponse: R`$F(x) = 2x^2 - 3x + k$ et $F(2) = 2 + k = 1$, donc $F(x) = 2x^2 - 3x - 1$.` },
      { question: R`Quelle différence entre $\int f(x)\,dx$ et $\int_a^b f(x)\,dx$ ?`, reponse: R`La première est une famille de fonctions, la seconde est un nombre.` },
    ],
    utilise: [
      {
        cible: '6e-4h/fonctions-exponentielles-logarithmes#derivees',
        poids: 'utile',
        rappel: R`$(e^x)' = e^x$, $(a^x)' = a^x \cdot \ln a$ et $(\ln x)' = \dfrac{1}{x}$. Avec la règle de la chaîne : $\big(\ln f(x)\big)' = \dfrac{f'(x)}{f(x)}$.`,
      },
    ],
    blocks: [
      {
        kind: 'intuition',
        label: 'Rembobiner la vidéo',
        text: R`Imagine une vidéo qui filme la pente d'une courbe à chaque instant : c'est la dérivée de la fonction. **Trouver une primitive, c'est rembobiner cette vidéo.** Tu connais la pente partout. Tu cherches la courbe qui a exactement cette pente.`,
      },
      {
        kind: 'definition',
        label: 'Primitive d’une fonction',
        items: [R`Une **primitive** d'une fonction $f$ est une fonction $F$ telle que $F' = f$. On dit aussi : $F$ est une primitive de $f$, et $f$ est la dérivée de $F$.`],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — reconnaître une primitive',
        blocks: [
          { kind: 'para', text: R`$F(x) = x^3 - 2x + 7$ est une primitive de $f(x) = 3x^2 - 2$, car $(x^3 - 2x + 7)' = 3x^2 - 2$.` },
          { kind: 'para', text: R`$F(x) = \ln(5x)$ est une primitive de $f(x) = \dfrac{1}{x}$ sur $]0\,;+\infty[$, car $\big(\ln(5x)\big)' = \dfrac{5}{5x} = \dfrac{1}{x}$.` },
          { kind: 'para', text: R`$F(x) = \sin x$ est une primitive de $f(x) = \cos x$, car $(\sin x)' = \cos x$.` },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — vérifier une primitive en dérivant',
        blocks: [
          { kind: 'para', text: R`$F$ est-elle une primitive de $f$ ? Il suffit de dériver $F$ et de comparer avec $f$.` },
          { kind: 'para', text: R`$F(x) = (2x^2 - 1)^3$ et $f(x) = 12x(2x^2 - 1)^2$ : $F'(x) = 3(2x^2 - 1)^2 \cdot 4x$ $= 12x(2x^2 - 1)^2$. **Oui.**` },
          { kind: 'para', text: R`$F(x) = e^{-2x+3}$ et $f(x) = -2e^{-2x+3}$ : $F'(x) = -2e^{-2x+3}$. **Oui.**` },
          { kind: 'para', text: R`$F(x) = \dfrac{1}{2}\sin(4x + 1)$ et $f(x) = \cos(4x + 1)$ : $F'(x) = \dfrac{1}{2} \cdot 4\cos(4x + 1)$ $= 2\cos(4x + 1)$. **Non** : il faudrait $\dfrac{1}{4}\sin(4x + 1)$.` },
        ],
      },
      { kind: 'subheading', text: 'Toute une famille de primitives' },
      {
        kind: 'intuition',
        label: 'Pourquoi toute une famille ?',
        text: R`Fais glisser une courbe vers le haut ou vers le bas. Sa pente, en chaque point, ne change pas ! Toutes ces courbes ont donc la même dérivée. Le $+\,k$ est ce glissement vertical : il change la hauteur de la courbe, jamais sa forme.`,
      },
      {
        kind: 'definition',
        label: 'Intégrale indéfinie d’une fonction',
        items: [
          R`Si $F$ est une primitive de $f$, toutes les fonctions $F(x) + k$, avec $k$ réel, sont aussi des primitives de $f$.`,
          R`L'ensemble des primitives de $f$ est appelé **intégrale indéfinie** de $f$. On le note $\int f(x)\,dx$, et on écrit $\int f(x)\,dx = F(x) + k$. **Intégrer** une fonction, c'est chercher l'ensemble de ses primitives.`,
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
          ],
          xMin: -2.4,
          xMax: 2.4,
          xTicks: [-2, -1, 1, 2],
          fixedYRange: { min: -3.5, max: 8.3 },
          textLabels: [
            { x: 2.3, y: 2.3 * 2.3 + 2, text: 'k = 2', tone: 'good', anchor: 'end' },
            { x: 2.3, y: 2.3 * 2.3, text: 'k = 0', tone: 'accent', anchor: 'end' },
            { x: 2.3, y: 2.3 * 2.3 - 2, text: 'k = −2', tone: 'faint', anchor: 'end' },
          ],
          xAxisLabel: 'x',
          yAxisLabel: 'y',
          caption: R`Trois primitives de $f(x) = 2x$ : $x^2 - 2$, $x^2$ et $x^2 + 2$. Elles ne diffèrent que d'un glissement vertical $k$.`,
        },
      },
      {
        kind: 'atelier',
        tag: 'famille-primitives-widget',
        label: 'Manipule toi-même — fais glisser la constante',
        caption:
          'Choisis f et fais glisser la constante (notée C dans l’atelier, k dans le cours) : la courbe monte ou descend. Mais la tangente au point marqué garde toujours la même pente, celle donnée par f. Coche « Afficher f » pour voir f en pointillés.',
      },
      {
        kind: 'attention',
        label: 'Deux notations à ne pas confondre',
        text: R`$\int f(x)\,dx$, **sans bornes**, désigne une famille de fonctions. $\int_a^b f(x)\,dx$, **avec bornes**, est un nombre. Par exemple, $\int 2x\,dx = x^2 + k$, alors que $\int_1^2 x^2\,dx = \dfrac{7}{3}$.`,
      },
      { kind: 'subheading', text: 'Choisir une primitive grâce à une condition' },
      {
        kind: 'methode',
        label: 'Méthode — trouver la primitive qui vérifie F(x₀) = y₀',
        items: [
          R`Écris toutes les primitives : $F(x) + k$. N'oublie pas $k$.`,
          R`Remplace $x$ par $x_0$ : l'équation $F(x_0) + k = y_0$ est du premier degré en $k$.`,
          R`Résous-la, puis écris la primitive trouvée.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — trois primitives à choisir',
        blocks: [
          { kind: 'para', text: R`$f(x) = 4x - 3$ et $F(2) = 1$. Les primitives sont $2x^2 - 3x + k$. $F(2) = 8 - 6 + k = 2 + k = 1$, donc $k = -1$ : $F(x) = 2x^2 - 3x - 1$.` },
          { kind: 'para', text: R`$f(x) = \dfrac{3}{x}$ sur $]0\,;+\infty[$ et $F(e) = 5$. Les primitives sont $3\ln x + k$. $F(e) = 3 + k = 5$, donc $k = 2$ : $F(x) = 3\ln x + 2$.` },
          { kind: 'para', text: R`$f(x) = 2\cos x$ et $F\!\left(\dfrac{\pi}{2}\right) = 0$. Les primitives sont $2\sin x + k$. $F\!\left(\dfrac{\pi}{2}\right) = 2 + k = 0$, donc $k = -2$ : $F(x) = 2\sin x - 2$.` },
        ],
      },
      {
        kind: 'piege',
        text: R`Ne pose pas $k = 0$ « en attendant » ! La constante doit rester une lettre jusqu'à ce que la condition donne sa valeur. Contrôle ensuite deux fois : la dérivée redonne $f$, et $F(x_0)$ redonne $y_0$.`,
      },
      {
        kind: 'atelier',
        tag: 'condition-initiale-widget',
        label: 'Manipule toi-même — choisis la bonne courbe',
        caption:
          'Choisis f, puis place le point (x₀ ; y₀). La constante (notée C dans l’atelier) se calcule en direct : C = y₀ − F(x₀). Seule la primitive qui passe par ce point s’allume.',
      },
      {
        kind: 'application',
        titre: 'Retrouver une position à partir d’une vitesse',
        domaines: ['Physique'],
        image: {
          src: '/images/application/speedometre.jpg',
          alt: 'Compteur de vitesse sur le tableau de bord d’une voiture',
          caption: 'Photo : Michael Sheehan, CC BY 2.0, via Wikimedia Commons.',
        },
        text: R`En physique, la vitesse $v(t)$ d'un objet qui bouge est la **dérivée** de sa position $x(t)$. Retrouver la position à partir de la vitesse, c'est donc chercher une primitive. Une voiture roule à $v(t) = 6t$ (en m/s) et se trouve à 10 m du départ quand $t = 0$. Les primitives sont $x(t) = 3t^2 + k$, et $x(0) = 10$ donne $k = 10$. Sa position est $x(t) = 3t^2 + 10$ à chaque instant. Un GPS qui perd le signal dans un tunnel fait ce calcul : il continue à partir de la vitesse et de la dernière position connue.`,
      },
      {
        kind: 'historique',
        titre: 'Newton contre Leibniz : la querelle du calcul intégral',
        text: R`À la fin du 17e siècle, deux savants inventent le même outil, chacun de son côté. L'Anglais **Isaac Newton** le fait vers 1666. L'Allemand **Gottfried Wilhelm Leibniz** le fait vers 1675 et invente les notations $\int$ et $dx$. Quand ils publient, une dispute éclate : qui a été le premier ? Elle divise les mathématiciens européens pendant des dizaines d'années. Aujourd'hui, on sait que tous deux l'ont découvert seuls. La notation de Leibniz, plus pratique, s'est imposée partout.`,
        image: {
          src: '/images/historique/leibniz.jpg',
          alt: 'Portrait de Gottfried Wilhelm Leibniz',
          caption: 'Gottfried Wilhelm Leibniz (1646–1716), portrait attribué à Bernhard Christoph Francke, vers 1700.',
        },
      },
      {
        kind: 'entrainement',
        title: 'Quelle primitive ? (condition initiale)',
        generatorId: '64gen17',
        description: ['Écris toutes les primitives d’une fonction, puis utilise une condition donnée pour trouver la constante et la primitive qui convient.'],
        chantier: '6e-4h',
        whereLabel: '6e (4h) → « 2. Intégrales et primitives »',
      },
    ],
  },
  {
    id: 'theoreme-fondamental',
    number: 5,
    title: 'Quel est le lien entre l’intégrale définie et les primitives ?',
    kicker: 'fonction aire A(x) = ∫ₐˣ f(t) dt, théorème d’existence, ∫ₐᵇ f(x) dx = F(b) − F(a)',
    titreCourt: 'Théorème fondamental',
    partie: 'Les primitives',
    essentiel: [
      R`**Théorème d'existence** (admis) : si $f$ est continue sur $[a\,;b]$, la fonction $A(x) = \int_a^x f(t)\,dt$ est dérivable et $A'(x) = f(x)$.`,
      R`Si $F$ est une primitive de $f$ : $\int_a^b f(x)\,dx = [F(x)]_a^b = F(b) - F(a)$. Ce nombre ne dépend pas de la primitive choisie.`,
    ],
    enTroisPhrases: [
      R`Dériver et intégrer sont deux opérations qui se défont l'une l'autre.`,
      R`La fonction aire $A(x) = \int_a^x f(t)\,dt$ est une primitive de $f$.`,
      R`Pour calculer une intégrale, on prend une primitive $F$ et on calcule $F(b) - F(a)$.`,
    ],
    cartes: [
      { question: R`Calcule $\int_{-1}^{2} (3x^2 + 4x)\,dx$.`, reponse: R`$[x^3 + 2x^2]_{-1}^{2} = 16 - 1 = 15$.` },
      { question: R`Calcule $\int_0^{\pi} \sin x\,dx$.`, reponse: R`$[-\cos x]_0^{\pi} = 1 - (-1) = 2$.` },
      { question: R`Que vaut $A'(x)$ si $A(x) = \int_a^x f(t)\,dt$ et $f$ est continue ?`, reponse: R`$A'(x) = f(x)$ : la fonction aire est une primitive de $f$.` },
      { question: R`Sur le graphique de $f$, où une primitive $F$ est-elle croissante ?`, reponse: R`Là où $f$ est positive, car $F' = f$.` },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`Le **théorème fondamental** de l'analyse dit que dériver et intégrer sont, d'une certaine manière, des opérations qui se défont l'une l'autre. Il contient deux énoncés : le théorème d'existence, puis le lien entre l'intégrale définie et les primitives.`,
      },
      {
        kind: 'definition',
        label: 'Théorème d’existence (admis)',
        items: [R`Si $f$ est une fonction continue sur $[a\,;b]$, la fonction $A$ définie sur $[a\,;b]$ par $A(x) = \int_a^x f(t)\,dt$ est dérivable sur $[a\,;b]$ et $A'(x) = f(x)$.`],
      },
      {
        kind: 'para',
        text: R`Comment comprendre ce théorème ? Prends $f$ continue et positive sur $[a\,;b]$. À chaque réel $x$ de $[a\,;b]$, la **fonction aire** $A$ associe l'aire sous la courbe $y = f(t)$, entre $t = a$ et $t = x$. Le théorème dit que $A$ est une primitive de $f$ : la dérivée de la fonction « aire » est la fonction qui borde la surface.`,
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'curvePlot',
          curves: [{ fn: (t) => 1.2 + 2.4 / (t + 0.6) - 0.08 * (t - 3) * (t - 3), tone: 'accent', xMin: 0.3, xMax: 6 }],
          xMin: -0.3,
          xMax: 6.4,
          xTicks: [0.8, 3.8, 5.5],
          xTickLabels: { 0.8: 'a', 3.8: 'x', 5.5: 'b' },
          yTicks: [],
          fixedYRange: { min: -0.4, max: 3.6 },
          shadedRegions: [{ from: 0.8, to: 3.8, upper: (t) => 1.2 + 2.4 / (t + 0.6) - 0.08 * (t - 3) * (t - 3), tone: 'accent' }],
          textLabels: [
            { x: 2.2, y: 0.7, text: 'aire = A(x)', tone: 'ink', anchor: 'middle' },
            { x: 6.1, y: 2.0, text: 'y = f(t)', tone: 'accent', anchor: 'end' },
          ],
          xAxisLabel: 't',
          yAxisLabel: 'y',
          caption: R`$A(x)$ est l'aire colorée, de $t = a$ jusqu'à $t = x$. Quand $x$ avance un peu, $A$ augmente d'une bande fine de hauteur $f(x)$.`,
        },
      },
      {
        kind: 'intuition',
        label: 'Pourquoi la pente de A vaut f(x)',
        text: R`Fais avancer $x$ d'un tout petit pas $h$. L'aire grandit d'une bande très fine, presque un rectangle de hauteur $f(x)$ et de largeur $h$. Donc $A(x + h) - A(x) \approx f(x) \cdot h$, et le taux d'accroissement $\dfrac{A(x+h) - A(x)}{h}$ est proche de $f(x)$. Plus $h$ est petit, plus c'est vrai.`,
      },
      {
        kind: 'atelier',
        tag: 'fonction-aire-widget',
        label: 'Manipule toi-même — la fonction aire',
        caption:
          'Fais glisser x : l’aire hachurée sous f, de a à x, est la valeur A(x). Elle est reportée sur le graphique du bas, qui dessine la fonction aire. La pente de A en x vaut exactement f(x) : A est une primitive de f. Coche le zoom : la mince bande ressemble de plus en plus au rectangle f(x)·h.',
      },
      {
        kind: 'definition',
        label: 'Lien entre primitives et intégrale',
        items: [R`Si $F$ est une primitive de $f$, alors $A(x) = \int_a^x f(t)\,dt = F(x) - F(a)$ et $\int_a^b f(t)\,dt = F(b) - F(a)$.`],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — une intégrale se calcule avec une primitive',
        blocks: [
          { kind: 'para', text: R`**Étape 1.** $A$ et $F$ sont deux primitives de $f$ : la première par le théorème d'existence, la seconde par hypothèse. Elles sont donc égales à une constante près : $A(x) = F(x) + k$.` },
          { kind: 'para', text: R`**Étape 2.** On remplace $x$ par $a$. $A(a) = \int_a^a f(t)\,dt = 0$, donc $F(a) + k = 0$ et $k = -F(a)$. Ainsi $A(x) = F(x) - F(a)$.` },
          { kind: 'para', text: R`**Étape 3.** On remplace $x$ par $b$ : $\int_a^b f(t)\,dt = A(b) = F(b) - F(a)$. $\qquad \blacksquare$` },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — le résultat ne dépend pas de la primitive choisie',
        blocks: [
          { kind: 'para', text: R`Soit $F$ et $G$ deux primitives de $f$ sur $[a\,;b]$. Elles diffèrent d'une constante : $G(x) = F(x) + k$.` },
          { kind: 'para', text: R`Alors $G(b) - G(a) = F(b) + k - F(a) - k$ $= F(b) - F(a)$. La constante disparaît toujours. $\qquad \blacksquare$` },
        ],
      },
      {
        kind: 'definition',
        label: 'Notation des crochets',
        items: [R`Si $F$ est n'importe quelle primitive de $f$, on écrit $\int_a^b f(x)\,dx = [F(x)]_a^b = F(b) - F(a)$.`],
      },
      {
        kind: 'methode',
        label: 'Méthode — calculer une intégrale définie',
        items: [
          R`Cherche une primitive $F$ de $f$. Inutile d'écrire $+\,k$ : la constante disparaît.`,
          R`Écris $[F(x)]_a^b$.`,
          R`Calcule $F(b) - F(a)$, avec des parenthèses autour de $F(a)$ : c'est tout $F(a)$ qu'on soustrait.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — calculer des intégrales définies',
        blocks: [
          { kind: 'para', text: R`$\int_{-1}^{2} (3x^2 + 4x)\,dx = [x^3 + 2x^2]_{-1}^{2}$ $= (8 + 8) - \big((-1)^3 + 2 \cdot (-1)^2\big)$ $= 16 - 1 = 15$.` },
          { kind: 'para', text: R`$\int_0^{\pi} \sin x\,dx = [-\cos x]_0^{\pi}$ $= -\cos \pi - (-\cos 0) = 1 + 1 = 2$.` },
          { kind: 'para', text: R`$\int_1^{e} \dfrac{1}{x}\,dx = [\ln x]_1^{e} = \ln e - \ln 1 = 1$.` },
          { kind: 'para', text: R`$\int_1^{2} x^2\,dx = \left[\dfrac{x^3}{3}\right]_1^{2} = \dfrac{8}{3} - \dfrac{1}{3} = \dfrac{7}{3}$ $\approx 2{,}3333$. C'est la valeur exacte approchée au point [[#approximation]] par les rectangles et les trapèzes.` },
        ],
      },
      {
        kind: 'piege',
        text: R`Avec des bornes négatives, mets des parenthèses : $F(-1)$ se calcule en remplaçant $x$ par $(-1)$. Et c'est toujours $F(\text{borne du haut}) - F(\text{borne du bas})$, jamais l'inverse.`,
      },
      { kind: 'subheading', text: 'Lire une primitive sur le graphique de f' },
      {
        kind: 'methode',
        label: 'Méthode — de f à sa primitive F',
        items: [
          R`$F' = f$. Donc $F$ est croissante là où $f$ est positive, et décroissante là où $f$ est négative.`,
          R`$F$ a un maximum là où $f$ passe de positive à négative, et un minimum là où $f$ passe de négative à positive.`,
          R`La pente de la tangente à la courbe de $F$ en $x$ vaut $f(x)$ : une ordonnée lue sur la courbe de $f$.`,
        ],
      },
      {
        kind: 'illustrationGroup',
        items: [
          {
            kind: 'curvePlot',
            curves: [{ fn: (x) => x * x - 1, tone: 'accent', xMin: -2.2, xMax: 2.2 }],
            xMin: -2.4,
            xMax: 2.4,
            xTicks: [-1, 1],
            yTicks: [-1, 1, 2, 3],
            fixedYRange: { min: -1.8, max: 3.4 },
            grid: true,
            roots: [{ x: -1 }, { x: 1 }],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption: R`$f(x) = x^2 - 1$ : positive, puis négative entre $-1$ et $1$, puis positive.`,
          },
          {
            kind: 'curvePlot',
            curves: [{ fn: (x) => (x * x * x) / 3 - x, tone: 'good', xMin: -2.2, xMax: 2.2 }],
            xMin: -2.4,
            xMax: 2.4,
            xTicks: [-1, 1],
            yTicks: [-1, 1],
            fixedYRange: { min: -1.8, max: 1.8 },
            grid: true,
            points: [
              { x: -1, y: 2 / 3, label: 'max', tone: 'good', labelPos: 'above' },
              { x: 1, y: -2 / 3, label: 'min', tone: 'good', labelPos: 'below' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption: R`Une primitive $F(x) = \dfrac{x^3}{3} - x$ : maximum en $-1$, minimum en $1$.`,
          },
        ],
      },
      {
        kind: 'historique',
        titre: 'Barrow, le maître de Newton',
        text: R`En 1670, **Isaac Barrow** publie ses leçons de géométrie, données à l'université de Cambridge. On y trouve, sous forme de figures, un résultat étonnant. Le problème des tangentes et celui des aires sont l'inverse l'un de l'autre. C'est une première forme du théorème fondamental. Son élève Isaac Newton, puis Leibniz, en feront un outil de calcul : pour trouver une aire, il suffit de connaître une primitive.`,
        image: {
          src: '/images/historique/barrow.jpg',
          alt: 'Portrait d’Isaac Barrow',
          caption: 'Isaac Barrow (1630–1677), portrait anonyme.',
        },
      },
      {
        kind: 'application',
        titre: 'Ce que dit un compteur d’eau',
        domaines: ['Vie quotidienne', 'Physique'],
        text: R`Un compteur d'eau ne mesure pas le débit : il affiche le volume total écoulé depuis son installation. Ce nombre $V(t)$ est une primitive du débit $d(t)$, car le volume grandit au rythme du débit. La consommation entre deux relevés est $V(b) - V(a)$ : exactement $\int_a^b d(t)\,dt$. Si le compteur indique 1 487 m³ en janvier et 1 532 m³ en juillet, la famille a utilisé $1\,532 - 1\,487 = 45$ m³. Inutile de connaître le débit à chaque instant : la différence de deux valeurs d'une primitive suffit.`,
      },
      {
        kind: 'entrainement',
        title: 'La fonction aire',
        generatorId: '64gen18',
        description: ['À partir du graphique de f, étudie la fonction aire A(x) = ∫ₐˣ f(t) dt. Trouve ses valeurs, son sens de variation, ses extremums et sa pente A′ = f.'],
        chantier: '6e-4h',
        whereLabel: '6e (4h) → « 2. Intégrales et primitives »',
      },
      {
        kind: 'entrainement',
        title: 'Intégrales définies et valeur moyenne',
        generatorId: '64gen19',
        description: ['Calcule des intégrales définies avec une primitive et la formule F(b) − F(a), puis la valeur moyenne d’une fonction sur un intervalle.'],
        chantier: '6e-4h',
        whereLabel: '6e (4h) → « 2. Intégrales et primitives »',
      },
    ],
  },
  {
    id: 'primitives-usuelles',
    number: 6,
    title: 'Quelles sont les primitives des fonctions usuelles et des fonctions composées ?',
    kicker: 'tableaux des primitives, ajustement numérique, division euclidienne',
    titreCourt: 'Primitives usuelles',
    partie: 'Les primitives',
    essentiel: [
      R`On lit les primitives des fonctions usuelles dans un tableau construit à partir des dérivées : $\int x^n\,dx = \dfrac{x^{n+1}}{n+1} + k$ si $n \neq -1$, et $\int \dfrac{1}{x}\,dx = \ln|x| + k$.`,
      R`**Fonctions composées** : $\int f\big(g(x)\big) \cdot g'(x)\,dx = F\big(g(x)\big) + k$, ou $\int f(u) \cdot u'\,dx = F(u) + k$.`,
      R`S'il manque un facteur numérique, on l'**ajuste** : on multiplie et on divise par le même nombre.`,
    ],
    enTroisPhrases: [
      R`Les primitives usuelles se lisent dans un tableau, à l'envers des dérivées.`,
      R`Pour une fonction composée, on reconnaît la forme $f(u) \cdot u'$, de primitive $F(u) + k$.`,
      R`Si seul un nombre manque, on multiplie et on divise par ce nombre.`,
    ],
    cartes: [
      { question: R`Primitives de $\dfrac{1}{x}$ ?`, reponse: R`$\ln|x| + k$ : la formule des puissances ne marche pas pour $n = -1$.` },
      { question: R`Primitives de $2^x$ ?`, reponse: R`$\dfrac{2^x}{\ln 2} + k$.` },
      { question: R`Calcule $\int 3x^2 \cos(x^3)\,dx$.`, reponse: R`$\sin(x^3) + k$ : c'est la forme $u' \cos u$, avec $u = x^3$.` },
      { question: R`Calcule $\int x \cdot e^{x^2}\,dx$.`, reponse: R`$\dfrac{1}{2}e^{x^2} + k$ : on ajuste le facteur 2 de $u' = 2x$.` },
    ],
    utilise: [
      {
        cible: '6e-4h/fonctions-exponentielles-logarithmes#derivees',
        poids: 'indispensable',
        rappel: R`$(e^x)' = e^x$ et $(a^x)' = a^x \cdot \ln a$ ; $(\ln x)' = \dfrac{1}{x}$. Avec la règle de la chaîne : $\left(e^{f(x)}\right)' = f'(x) \cdot e^{f(x)}$ et $\big(\ln f(x)\big)' = \dfrac{f'(x)}{f(x)}$.`,
      },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`Chaque formule de dérivée, lue à l'envers, donne une primitive. Le tableau ci-dessous vient des dérivées vues en 5e ([[5e-4h/derivees-applications#derivees-de-reference]]) et de celles des exponentielles et des logarithmes ([[6e-4h/fonctions-exponentielles-logarithmes#derivees]]). Ici, $F$ est une primitive de $f$ et $G$ une primitive de $g$.`,
      },
      {
        kind: 'featureTable',
        caption: 'Primitives des fonctions usuelles (k réel).',
        headers: ['Fonction', 'Primitives'],
        rows: [
          ['$c$', '$c\\,x + k$'],
          ['$x$', '$\\dfrac{x^2}{2} + k$'],
          ['$x^n$, avec $n \\neq -1$', '$\\dfrac{x^{n+1}}{n+1} + k$'],
          ['$\\dfrac{1}{x}$', '$\\ln|x| + k$'],
          ['$e^x$', '$e^x + k$'],
          ['$a^x$', '$\\dfrac{a^x}{\\ln a} + k$'],
          ['$\\sin x$', '$-\\cos x + k$'],
          ['$\\cos x$', '$\\sin x + k$'],
          ['$\\dfrac{1}{\\cos^2 x} = 1 + \\tan^2 x$', '$\\tan x + k$'],
          ['$f(x) + g(x)$', '$F(x) + G(x) + k$'],
          ['$c \\cdot f(x)$', '$c \\cdot F(x) + k$'],
        ],
      },
      {
        kind: 'piege',
        text: R`La formule $\dfrac{x^{n+1}}{n+1}$ ne marche **pas** pour $n = -1$ : on diviserait par 0. Les primitives de $\dfrac{1}{x}$ sont $\ln|x| + k$. La valeur absolue est là parce que $\dfrac{1}{x}$ existe aussi pour $x < 0$, alors que $\ln x$ n'existe que pour $x > 0$.`,
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — primitives de fonctions usuelles',
        blocks: [
          { kind: 'para', text: R`**Une racine.** $\int x\sqrt{x}\,dx = \int x^{\frac{3}{2}}\,dx$ $= \dfrac{x^{\frac{5}{2}}}{\frac{5}{2}} + k = \dfrac{2}{5}x^2\sqrt{x} + k$.` },
          { kind: 'para', text: R`**Une somme.** $\int \left(3\cos x - \dfrac{5}{x}\right)dx$ $= 3\sin x - 5\ln|x| + k$.` },
          { kind: 'para', text: R`**Un produit à développer.** $\int (2x + 1)(x - 3)\,dx$ $= \int (2x^2 - 5x - 3)\,dx$ $= \dfrac{2x^3}{3} - \dfrac{5x^2}{2} - 3x + k$.` },
          { kind: 'para', text: R`**Un quotient.** On écrit $x^2 + 1 = (x - 2)(x + 2) + 5$. Donc $\dfrac{x^2 + 1}{x - 2} = x + 2 + \dfrac{5}{x - 2}$.` },
          { kind: 'para', text: R`Alors $\int \dfrac{x^2 + 1}{x - 2}\,dx$ $= \dfrac{x^2}{2} + 2x + 5\ln|x - 2| + k$.` },
        ],
      },
      {
        kind: 'astuce',
        label: '💡 Division euclidienne',
        text: R`Pour transformer le quotient $\dfrac{x^2 + 1}{x - 2}$, on peut aussi faire la **division euclidienne** de $x^2 + 1$ par $x - 2$ : quotient $x + 2$, reste $5$. On l'utilise dès que la division est plus compliquée.`,
      },
      { kind: 'subheading', text: 'Les fonctions composées' },
      {
        kind: 'para',
        text: R`Soit $u$ une variable liée à $x$ par $u = g(x)$, et $F$ une primitive de $f$. La dérivée d'une fonction composée ([[5e-4h/derivees-applications#regle-chaine]]) donne une nouvelle formule de primitive.`,
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — primitives des fonctions composées',
        blocks: [
          { kind: 'para', text: R`On dérive la fonction composée $F \circ g$ avec la règle de la chaîne : $\Big(F\big(g(x)\big)\Big)' = F'\big(g(x)\big) \cdot g'(x)$.` },
          { kind: 'para', text: R`Or $F' = f$, donc $\Big(F\big(g(x)\big)\Big)' = f\big(g(x)\big) \cdot g'(x)$.` },
          { kind: 'para', text: R`$F\big(g(x)\big)$ est donc une primitive de $f\big(g(x)\big) \cdot g'(x)$ : $\int f\big(g(x)\big) \cdot g'(x)\,dx = F\big(g(x)\big) + k$. $\qquad \blacksquare$` },
        ],
      },
      {
        kind: 'definition',
        label: 'Primitives des fonctions composées',
        items: [R`$\int f\big(g(x)\big) \cdot g'(x)\,dx = F\big(g(x)\big) + k$, qu'on écrit aussi $\int f(u) \cdot u'\,dx = F(u) + k$.`],
      },
      {
        kind: 'featureTable',
        caption: 'Primitives des fonctions composées les plus courantes (u dépend de x, k réel).',
        headers: ['Fonction', 'Primitives'],
        rows: [
          ["$u' \\cdot u^n$, avec $n \\neq -1$", '$\\dfrac{u^{n+1}}{n+1} + k$'],
          ["$\\dfrac{u'}{u}$", '$\\ln|u| + k$'],
          ["$u' \\cdot e^u$", '$e^u + k$'],
          ["$u' \\cdot a^u$", '$\\dfrac{a^u}{\\ln a} + k$'],
          ["$u' \\cdot \\sin u$", '$-\\cos u + k$'],
          ["$u' \\cdot \\cos u$", '$\\sin u + k$'],
          ["$\\dfrac{u'}{\\cos^2 u}$", '$\\tan u + k$'],
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — reconnaître la forme d’une composée',
        blocks: [
          { kind: 'para', text: R`$\int 3x^2 \cos(x^3)\,dx$ : avec $u = x^3$, on a $u' = 3x^2$. C'est la forme $u' \cos u$. Donc $\int 3x^2 \cos(x^3)\,dx = \sin(x^3) + k$.` },
          { kind: 'para', text: R`$\int \dfrac{2x + 3}{x^2 + 3x - 1}\,dx$ : avec $u = x^2 + 3x - 1$, on a $u' = 2x + 3$. C'est la forme $\dfrac{u'}{u}$. Donc l'intégrale vaut $\ln|x^2 + 3x - 1| + k$.` },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — ajuster un facteur numérique',
        blocks: [
          { kind: 'para', text: R`$\int \dfrac{1}{(3x + 1)^2}\,dx = \int (3x + 1)^{-2}\,dx$. Avec $u = 3x + 1$, il faudrait $u' = 3$ devant. On multiplie et on divise par 3 :` },
          { kind: 'para', text: R`$\dfrac{1}{3}\int 3(3x + 1)^{-2}\,dx$ $= \dfrac{1}{3} \cdot \dfrac{(3x + 1)^{-1}}{-1} + k$ $= -\dfrac{1}{3(3x + 1)} + k$.` },
          { kind: 'para', text: R`$\int x^2 e^{2x^3}\,dx$ : avec $u = 2x^3$, on a $u' = 6x^2$. On ajuste : $\dfrac{1}{6}\int 6x^2 e^{2x^3}\,dx = \dfrac{1}{6}e^{2x^3} + k$.` },
        ],
      },
      {
        kind: 'piege',
        text: R`On ne peut ajuster qu'un **nombre**, jamais une lettre. $\int x\,e^{x^2}\,dx = \dfrac{1}{2}e^{x^2} + k$, car seul le facteur 2 manque. Mais $\int e^{x^2}\,dx$ ne se calcule pas ainsi : il manque le facteur $2x$, qui contient $x$.`,
      },
      {
        kind: 'astuce',
        label: '💡 Toujours vérifier',
        text: R`Une primitive se vérifie en la **dérivant**. Si tu ne retombes pas exactement sur la fonction de départ, ta primitive est fausse.`,
      },
      {
        kind: 'entrainement',
        title: 'Calcul de primitives',
        generatorId: '64gen16',
        description: ['Calcule des primitives avec les tableaux, puis en reconnaissant une fonction composée (avec ajustement numérique). Vérifie en dérivant.'],
        chantier: '6e-4h',
        whereLabel: '6e (4h) → « 2. Intégrales et primitives »',
      },
    ],
  },
  {
    id: 'methodes',
    number: 7,
    title: 'Quelles autres méthodes pour calculer des primitives ?',
    kicker: 'substitution, changement de variable, intégration par parties',
    titreCourt: 'Autres méthodes',
    partie: 'Les primitives',
    essentiel: [
      R`**Substitution** : on pose $g(x) = t$ et $g'(x)\,dx = dt$. Alors $\int f\big(g(x)\big) \cdot g'(x)\,dx = \int f(t)\,dt$ $= F(t) + k$, puis on remplace $t$ par $g(x)$.`,
      R`**Changement de variable** : on pose $x = g(t)$ et $dx = g'(t)\,dt$, on calcule en $t$, puis on revient à $x$.`,
      R`**Intégration par parties** : $\int f(x) \cdot g'(x)\,dx$ $= f(x) \cdot g(x) - \int f'(x) \cdot g(x)\,dx$.`,
    ],
    enTroisPhrases: [
      R`Quand les tableaux ne suffisent pas, on transforme la fonction en une fonction plus simple à intégrer.`,
      R`Substitution et changement de variable remplacent $x$ par une nouvelle variable $t$.`,
      R`L'intégration par parties sert pour un produit : on dérive le facteur qui se simplifie.`,
    ],
    cartes: [
      { question: R`Calcule $\int 2x\sqrt{x^2 + 1}\,dx$.`, reponse: R`Avec $t = x^2 + 1$ : $\int \sqrt{t}\,dt = \dfrac{2}{3}t\sqrt{t} + k$ $= \dfrac{2}{3}(x^2 + 1)\sqrt{x^2 + 1} + k$.` },
      { question: R`Écris la formule de l'intégration par parties.`, reponse: R`$\int f(x) \cdot g'(x)\,dx$ $= f(x) \cdot g(x) - \int f'(x) \cdot g(x)\,dx$.` },
      { question: R`Calcule $\int x\,e^x\,dx$.`, reponse: R`Par parties, avec $f(x) = x$ et $g'(x) = e^x$ : $(x - 1)\,e^x + k$.` },
      { question: R`Calcule $\int \ln x\,dx$.`, reponse: R`Par parties, en voyant $\ln x = \ln x \cdot 1$ : $x\ln x - x + k$.` },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`Toutes les primitives ne se lisent pas dans les tableaux du point [[#primitives-usuelles]]. D'autres méthodes, tirées des formules de dérivation, transforment la fonction en une fonction **plus simple à intégrer**.`,
      },
      { kind: 'subheading', text: 'Intégration par substitution' },
      {
        kind: 'definition',
        label: 'Substitution',
        items: [
          R`Pour une primitive de la forme $\int f\big(g(x)\big) \cdot g'(x)\,dx$, on pose $g(x) = t$ et $g'(x)\,dx = dt$.`,
          R`Alors $\int f\big(g(x)\big) \cdot g'(x)\,dx = \int f(t)\,dt$ $= F(t) + k = F\big(g(x)\big) + k$.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — une substitution t = x² + 1',
        blocks: [
          { kind: 'para', text: R`Calcule $\int 2x\sqrt{x^2 + 1}\,dx$.` },
          { kind: 'para', text: R`On pose $t = x^2 + 1$. Alors $dt = (x^2 + 1)'\,dx = 2x\,dx$.` },
          { kind: 'para', text: R`$\int 2x\sqrt{x^2 + 1}\,dx = \int \sqrt{t}\,dt = \int t^{\frac{1}{2}}\,dt$ $= \dfrac{2}{3}t^{\frac{3}{2}} + k$.` },
          { kind: 'para', text: R`On revient à $x$ : $\int 2x\sqrt{x^2 + 1}\,dx$ $= \dfrac{2}{3}(x^2 + 1)\sqrt{x^2 + 1} + k$.` },
        ],
      },
      { kind: 'subheading', text: 'Intégration par changement de variable' },
      {
        kind: 'definition',
        label: 'Changement de variable',
        items: [
          R`On remplace $x$ par une fonction d'une autre variable : on pose $x = g(t)$ et on calcule $dx = g'(t)\,dt$.`,
          R`Alors $\int f(x)\,dx = \int f\big(g(t)\big) \cdot g'(t)\,dt$. Après le calcul en $t$, on revient à $x$ en remplaçant $t$ par son expression en $x$.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — un changement de variable t = x − 2',
        blocks: [
          { kind: 'para', text: R`Calcule $\int \dfrac{x}{(x - 2)^2}\,dx$.` },
          { kind: 'para', text: R`On pose $t = x - 2$. Donc $x = t + 2$ et $dx = dt$.` },
          { kind: 'para', text: R`$\int \dfrac{x}{(x - 2)^2}\,dx = \int \dfrac{t + 2}{t^2}\,dt$ $= \int \left(\dfrac{1}{t} + 2t^{-2}\right)dt$ $= \ln|t| - \dfrac{2}{t} + k$.` },
          { kind: 'para', text: R`On revient à $x$ : $\int \dfrac{x}{(x - 2)^2}\,dx$ $= \ln|x - 2| - \dfrac{2}{x - 2} + k$.` },
        ],
      },
      { kind: 'subheading', text: 'Intégration par parties' },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — formule de l’intégration par parties',
        blocks: [
          { kind: 'para', text: R`**Étape 1.** La dérivée d'un produit donne $\big(f(x) \cdot g(x)\big)'$ $= f'(x) \cdot g(x) + f(x) \cdot g'(x)$.` },
          { kind: 'para', text: R`**Étape 2.** On cherche les primitives des deux côtés. Une fonction est une primitive de sa dérivée, donc $f(x) \cdot g(x)$ $= \int f'(x) \cdot g(x)\,dx + \int f(x) \cdot g'(x)\,dx$.` },
          { kind: 'para', text: R`**Étape 3.** On isole la dernière intégrale : $\int f(x) \cdot g'(x)\,dx$ $= f(x) \cdot g(x) - \int f'(x) \cdot g(x)\,dx$. $\qquad \blacksquare$` },
        ],
      },
      {
        kind: 'definition',
        label: 'Intégration par parties',
        items: [R`$\int f(x) \cdot g'(x)\,dx$ $= f(x) \cdot g(x) - \int f'(x) \cdot g(x)\,dx$`],
      },
      {
        kind: 'methode',
        label: 'Méthode — choisir f et g′',
        items: [
          R`L'intégration par parties sert surtout pour le produit d'un polynôme par une fonction trigonométrique, un logarithme ou une exponentielle. Elle sert aussi pour le produit d'une exponentielle par une fonction trigonométrique.`,
          R`Choisis pour $f$ le facteur qui se **simplifie** quand on le dérive ($x \to 1$, $\ln x \to \dfrac{1}{x}$). Choisis pour $g'$ un facteur dont tu connais une primitive $g$.`,
          R`Inutile d'écrire $+\,k$ en calculant $g$ : on l'ajoute à la fin.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — par parties pour x · sin x',
        blocks: [
          { kind: 'para', text: R`Calcule $\int x\sin x\,dx$.` },
          { kind: 'para', text: R`On pose $f(x) = x$, donc $f'(x) = 1$. Et $g'(x) = \sin x$, donc $g(x) = -\cos x$.` },
          { kind: 'para', text: R`$\int x\sin x\,dx$ $= x \cdot (-\cos x) - \int 1 \cdot (-\cos x)\,dx$ $= -x\cos x + \sin x + k$.` },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — le facteur 1 caché dans ln x',
        blocks: [
          { kind: 'para', text: R`Calcule $\int \ln x\,dx$ sur $]0\,;+\infty[$. On voit un produit : $\ln x = \ln x \cdot 1$.` },
          { kind: 'para', text: R`On pose $f(x) = \ln x$, donc $f'(x) = \dfrac{1}{x}$. Et $g'(x) = 1$, donc $g(x) = x$.` },
          { kind: 'para', text: R`$\int \ln x\,dx = x\ln x - \int x \cdot \dfrac{1}{x}\,dx$ $= x\ln x - \int 1\,dx$ $= x\ln x - x + k$.` },
        ],
      },
      {
        kind: 'piege',
        text: R`Le mauvais choix n'est pas faux, mais il complique tout. Pour $\int x\,e^x\,dx$, prendre $f(x) = e^x$ et $g'(x) = x$ donne $\int \dfrac{x^2}{2}\,e^x\,dx$ : c'est pire ! Avec $f(x) = x$ et $g'(x) = e^x$, on trouve vite $(x - 1)\,e^x + k$.`,
      },
      {
        kind: 'atelier',
        tag: 'ipp-choix-widget',
        label: 'Manipule toi-même — quel facteur dériver ?',
        caption:
          'Dans ∫ f·g′ dx = f·g − ∫ f′·g dx, tout se joue dans le choix du facteur à dériver. Choisis-le : l’intégrale qui reste devient plus simple, ou plus compliquée. Tu n’as qu’un essai, puis la primitive complète est montrée.',
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — deux intégrations par parties qui se répondent',
        blocks: [
          { kind: 'para', text: R`Calcule $I = \int e^x \sin x\,dx$.` },
          { kind: 'para', text: R`**Première fois**, avec $f(x) = \sin x$ et $g'(x) = e^x$ : $I = e^x \sin x - \int e^x \cos x\,dx$.` },
          { kind: 'para', text: R`**Deuxième fois**, avec $f(x) = \cos x$ et $g'(x) = e^x$ : $\int e^x \cos x\,dx = e^x \cos x + \int e^x \sin x\,dx$ $= e^x \cos x + I$.` },
          { kind: 'para', text: R`On remplace : $I = e^x \sin x - e^x \cos x - I$. L'intégrale $I$ revient : on la traite comme l'inconnue d'une équation. $2I = e^x(\sin x - \cos x)$, donc $I = \dfrac{e^x(\sin x - \cos x)}{2} + k$.` },
        ],
      },
      {
        kind: 'entrainement',
        title: 'Calcul de primitives',
        generatorId: '64gen16',
        description: ['Calcule des primitives : avec les tableaux, en reconnaissant une fonction composée, par substitution ou par parties. Puis vérifie en dérivant.'],
        chantier: '6e-4h',
        whereLabel: '6e (4h) → « 2. Intégrales et primitives »',
      },
    ],
  },
  {
    id: 'changement-bornes',
    number: 8,
    title: 'Comment calculer une intégrale définie par substitution ou changement de variable ?',
    kicker: 'revenir à x, ou adapter les bornes à la nouvelle variable',
    titreCourt: 'Substitution et bornes',
    partie: 'Les primitives',
    essentiel: [
      R`Pour calculer $\int_a^b f(x)\,dx$ par substitution ou changement de variable, on peut revenir à $x$ avant d'utiliser les bornes $a$ et $b$.`,
      R`On peut aussi adapter les bornes : on calcule la nouvelle variable pour $x = a$ et pour $x = b$, puis on reste avec elle.`,
    ],
    enTroisPhrases: [
      R`Une intégrale définie par substitution se calcule de deux manières.`,
      R`Soit on revient à $x$ et on garde les bornes de départ.`,
      R`Soit on change aussi les bornes et on reste avec la nouvelle variable.`,
    ],
    cartes: [
      { question: R`Calcule $\int_1^{e^2} \dfrac{\ln x}{x}\,dx$ en posant $t = \ln x$.`, reponse: R`Bornes : $t = 0$ et $t = 2$. $\int_0^2 t\,dt = \left[\dfrac{t^2}{2}\right]_0^2 = 2$.` },
      { question: R`On pose $t = x + 1$ dans une intégrale de $x = 0$ à $x = 3$. Quelles sont les nouvelles bornes ?`, reponse: R`$t = 1$ et $t = 4$.` },
      { question: R`Calcule $\int_0^1 2x(x^2 + 1)^3\,dx$.`, reponse: R`Avec $t = x^2 + 1$ : $\int_1^2 t^3\,dt = \left[\dfrac{t^4}{4}\right]_1^2 = 4 - \dfrac{1}{4} = \dfrac{15}{4}$.` },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`Au point [[#theoreme-fondamental]], on a vu que $\int_a^b f(x)\,dx = [F(x)]_a^b = F(b) - F(a)$ quand on connaît une primitive $F$. Si cette primitive se trouve par substitution ou par changement de variable, on peut procéder de deux manières.`,
      },
      {
        kind: 'methode',
        label: 'Méthode — deux manières de faire',
        items: [
          R`**Revenir à** $\boldsymbol{x}$ : on cherche une primitive, on l'écrit avec la variable $x$ de départ, puis on calcule l'intégrale avec les bornes $a$ et $b$.`,
          R`**Adapter les bornes** : on calcule ce que vaut la nouvelle variable quand $x = a$ et quand $x = b$. On calcule ensuite toute l'intégrale avec la nouvelle variable et ces nouvelles bornes.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — deux méthodes pour la même intégrale',
        blocks: [
          { kind: 'para', text: R`Calcule $\int_1^{e^2} \dfrac{\ln x}{x}\,dx$. On pose $t = \ln x$, donc $dt = \dfrac{1}{x}\,dx$.` },
          { kind: 'para', text: R`**1re méthode : revenir à** $\boldsymbol{x}$. $\int \dfrac{\ln x}{x}\,dx = \int t\,dt = \dfrac{t^2}{2} + k$ $= \dfrac{(\ln x)^2}{2} + k$.` },
          { kind: 'para', text: R`Donc $\int_1^{e^2} \dfrac{\ln x}{x}\,dx = \left[\dfrac{(\ln x)^2}{2}\right]_1^{e^2} = \dfrac{2^2}{2} - \dfrac{0^2}{2}$ $= 2$.` },
          { kind: 'para', text: R`**2e méthode : adapter les bornes.** Si $x = 1$, alors $t = \ln 1 = 0$. Si $x = e^2$, alors $t = \ln e^2 = 2$.` },
          { kind: 'para', text: R`Donc $\int_1^{e^2} \dfrac{\ln x}{x}\,dx = \int_0^2 t\,dt = \left[\dfrac{t^2}{2}\right]_0^2 = 2$. Les deux méthodes donnent le même nombre.` },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — un changement de variable avec ses bornes',
        blocks: [
          { kind: 'para', text: R`Calcule $\int_0^3 \dfrac{x}{\sqrt{x + 1}}\,dx$. On pose $t = x + 1$ : alors $x = t - 1$ et $dx = dt$.` },
          { kind: 'para', text: R`**Bornes** : si $x = 0$, $t = 1$ ; si $x = 3$, $t = 4$.` },
          { kind: 'para', text: R`$\int_0^3 \dfrac{x}{\sqrt{x + 1}}\,dx = \int_1^4 \dfrac{t - 1}{\sqrt{t}}\,dt$ $= \int_1^4 \left(t^{\frac{1}{2}} - t^{-\frac{1}{2}}\right)dt$.` },
          { kind: 'para', text: R`$= \left[\dfrac{2}{3}t\sqrt{t} - 2\sqrt{t}\right]_1^4$ $= \left(\dfrac{16}{3} - 4\right) - \left(\dfrac{2}{3} - 2\right)$ $= \dfrac{4}{3} + \dfrac{4}{3} = \dfrac{8}{3}$.` },
        ],
      },
      {
        kind: 'piege',
        text: R`Ne mélange pas les deux méthodes ! Une primitive en $t$ s'utilise avec les bornes en $t$. Une primitive en $x$ s'utilise avec les bornes en $x$. Dans l'exemple ci-dessus, $\left[\dfrac{t^2}{2}\right]_1^{e^2}$ serait faux.`,
      },
      {
        kind: 'astuce',
        label: '💡 Un petit tableau des bornes',
        text: R`Écris les bornes sur deux lignes : « $x$ : 0 → 3 » puis « $t = x + 1$ : 1 → 4 ». Tu ne peux plus te tromper de bornes.`,
      },
      {
        kind: 'entrainement',
        title: 'Intégrales définies et valeur moyenne',
        generatorId: '64gen19',
        description: ['Calcule des intégrales définies, dont certaines par substitution : reviens à la variable x, ou adapte les bornes.'],
        chantier: '6e-4h',
        whereLabel: '6e (4h) → « 2. Intégrales et primitives »',
      },
    ],
  },
]
