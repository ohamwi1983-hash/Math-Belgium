import type { ChapterSection, FormulaireGroupe } from '../../../types'
import { branche, morceauxOscillants, type CourbeTracee } from './partie-decouvrir'

/**
 * 5e (6h) — Limites et asymptotes, partie « Définir et encadrer » (points 5 et 6).
 * Squelette du coordinateur (04/12/2026, chantier C56L) : COPIE des chapitres 5e (4h) « Limites et asymptotes » et
 * « Fonctions : rappels et compléments » (texte en français simple, exemples et figures repris tels quels), adaptée à
 * la 5e (6h), plus les points nouveaux du manuel (chapitre « Limites et asymptotes », p. 102–179). Décisions du
 * professeur (04/12/2026) : partie formelle complète « en douceur » ; continuité HORS de ce chapitre.
 * Cartes : identifiants des copies 56gen51–56gen65 (plan du chantier D, alias provisoires vers les applis 4h dans
 * `entrainement/registry.ts`). Marqueurs `// ⟨à rédiger (R) : …⟩` = chantier de rédaction ; `// ⟨carte …⟩` et
 * `// ⟨atelier …⟩` = emplacements réservés aux chantiers E et G. Garder `// ⟨fin-point …⟩` en dernière ligne de
 * chaque `blocks`. Plan : `scratchpad/c56-limites/plan.md` (et `.claude/rules/content-history.md`).
 * Rédaction des points 5 et 6 : chantier R2 (04/12/2026). Définition de la limite = définition B du manuel
 * (|x − a| < δ pour tout x du domaine, a compris s'il en fait partie), comme les synthèses 10 et 12 ; la définition A
 * (0 < |x − a| < δ, Weierstrass) n'apparaît que dans « Pour aller plus loin ». Nombres recalculés :
 * `scratchpad/c56-limites/R2/calc-r2.py`. Erreurs du manuel non recopiées : déf. 4.8 « ∃x ∈ dom f » (→ ∃x ∈ A),
 * déf. 4.17 « ]← ; a[ » (→ ]−∞ ; a[), th. 4.21 « g(x ≤ f(x » (→ g(x) ≤ f(x)).
 */

const R = String.raw

/** Fonction fil rouge des points 5 et 6 (exploration 11) : f(x) = 3 + 2(x − 1) sin(1 ⁄ (x − 1)), non définie en 1. */
const filRouge = (x: number) => 3 + 2 * (x - 1) * Math.sin(1 / (x - 1))
/** Ses morceaux sur [−1 ; 3] (u = 1 ⁄ |x − 1| de 0,5 à 60, une demi-période de sinus par morceau). */
const courbeFilRouge = (): CourbeTracee[] => morceauxOscillants(filRouge, 1, 0.5, 0.5 + 19 * Math.PI, Math.PI, 'accent')

/** Courbe « générique » des figures de la définition (bande ε ⁄ δ), passant par (a ; b) = (2 ; 2). */
const generique = (x: number) => 2 + 0.5 * (x - 2) + 0.12 * (x - 2) ** 3
/** Bande horizontale ε autour de b (orange) et bande verticale δ autour de a (verte), sur la fenêtre donnée. */
const bandeEpsilon = (b: number, eps: number, xMin: number, xMax: number) => ({
  from: xMin,
  to: xMax,
  upper: () => b + eps,
  lower: () => b - eps,
  tone: 'accent' as const,
})
const bandeDelta = (a: number, delta: number, yMin: number, yMax: number) => ({
  from: a - delta,
  to: a + delta,
  upper: () => yMax,
  lower: () => yMin,
  tone: 'good' as const,
})

export const sectionsDefinir: ChapterSection[] = [
  // ═══════════════════════════════════════════════════════════════════════════════════════════
  // Point 5 — NOUVEAU (manuel : explorations 11 et 12 p. 113–114, synthèses 9 à 12 p. 132–138, exercices 6, 7, *12,
  // *13 p. 163–167). Décision du professeur (04/12/2026) : partie formelle COMPLÈTE, EN DOUCEUR — toutes les
  // définitions du manuel (adhérence 4.8, limites 4.11 à 4.15, gauche ⁄ droite 4.17–4.18, unicité 4.16, 4.19),
  // expliquées avec la bande ε ⁄ δ EN IMAGE ; démonstrations courtes rédigées ; exercices « * » (12, 13) en
  // approfondissement facultatif. + historique de Weierstrass repris du point 1 de la 4h (dernière phrase changée).
  {
    id: 'definition-formelle',
    number: 5,
    title: 'Définir une limite avec précision : ε et δ',
    kicker: 'réel adhérent ; « pour tout ε > 0, il existe δ > 0 » ; limites infinies et à l\'infini ; une seule limite',
    titreCourt: 'Définition ε–δ',
    partie: 'Définir et encadrer',
    essentiel: [
      R`$\lim\limits_{x \to a} f(x) = b$ veut dire : pour toute marge $\varepsilon > 0$, il existe une distance $\delta > 0$ telle que $|x - a| < \delta$ entraîne $|f(x) - b| < \varepsilon$.`,
      R`Si une limite existe, elle est unique : une fonction n'a jamais deux limites différentes au même endroit.`,
      R`Si la limite à gauche et la limite à droite existent et sont différentes, la limite en $a$ n'existe pas.`,
    ],
    enTroisPhrases: [
      R`Ce point dit avec des nombres ce que veut dire « aussi près qu'on veut ».`,
      R`On fixe une marge $\varepsilon$ autour de $b$, puis on cherche une distance $\delta$ autour de $a$.`,
      R`Une limite, quand elle existe, est unique : il n'y en a qu'une.`,
    ],
    cartes: [
      {
        question: R`Pour montrer que $\lim\limits_{x \to 1} (2x + 1) = 3$, quel $\delta$ convient quand $\varepsilon = 0{,}01$ ?`,
        reponse: R`$\delta = 0{,}005$, ou plus petit. En général, $\delta = \frac{\varepsilon}{2}$ convient.`,
      },
      {
        question: R`Le réel $5$ adhère-t-il à l'intervalle $]-2\,;5[$ ?`,
        reponse: R`Oui : l'intervalle a des éléments aussi proches de $5$ qu'on veut, même si $5$ n'en fait pas partie.`,
      },
      {
        question: R`Une fonction peut-elle avoir pour limite $2$ et $4$ en $1$ ?`,
        reponse: R`Non, une limite est unique. Avec $\varepsilon = 1$, les deux bandes autour de $2$ et de $4$ n'ont aucun point commun.`,
      },
      {
        question: R`Que faut-il trouver pour prouver que $\lim\limits_{x \to a} f(x) = +\infty$ ?`,
        reponse: R`Pour tout seuil $s > 0$, une distance $\delta > 0$ telle que $|x - a| < \delta$ entraîne $f(x) > s$.`,
      },
    ],
    utilise: [
      {
        cible: '5e-6h/nombres-reels-suites#valeur-absolue',
        poids: 'indispensable',
        rappel: '$|x - y|$ est la **distance** entre $x$ et $y$ sur la droite des réels. Pour $r \\geq 0$ : $|x - a| \\leq r \\iff a - r \\leq x \\leq a + r$. Inégalité triangulaire : $|x + y| \\leq |x| + |y|$.',
      },
      {
        cible: '5e-6h/nombres-reels-suites#axiomes',
        poids: 'utile',
        rappel: '$\\forall$ se lit « pour tout », $\\exists$ « il existe ». L\'ordre des quantificateurs change le sens.',
      },
    ],
    blocks: [
      {
        kind: 'intuition',
        label: 'Le défi des deux marges',
        text: R`Imagine un jeu à deux. Ton adversaire choisit une marge autour de $b$, aussi petite qu'il veut. Tu dois répondre par une distance autour de $a$. Tu gagnes si tous les $x$ assez proches de $a$ ont une image dans la marge. La limite vaut $b$ si tu gagnes à tous les coups, même contre une marge minuscule. La marge se note $\varepsilon$ (la lettre grecque « epsilon »). La distance se note $\delta$ (la lettre grecque « delta »).`,
      },
      { kind: 'subheading', text: 'Un premier exemple : trouver δ pour un ε donné' },
      {
        kind: 'para',
        text: R`Prends $f(x) = 3 + 2(x-1)\sin\frac{1}{x-1}$, avec des angles en radians. Elle n'est pas définie en $1$. Son graphique suggère que $f(x)$ tend vers $3$ quand $x$ tend vers $1$. Le calcul ci-dessous le confirme, avec des nombres.`,
      },
      {
        kind: 'exemple',
        badge: 'trouver δ pour ε = 0,01, puis pour n\'importe quel ε',
        formula: R`Quelle distance $\delta$ entre $x$ et $1$ garantit $|f(x) - 3| < 0{,}01$ ?`,
        steps: [
          {
            tag: 'la distance entre f(x) et 3',
            text: R`$|f(x) - 3| = 2\,|x - 1| \cdot \left|\sin\frac{1}{x-1}\right|$. Un sinus est toujours entre $-1$ et $1$. Donc $|f(x) - 3| \le 2\,|x - 1|$.`,
          },
          {
            tag: 'il suffit que…',
            text: R`Pour avoir $|f(x) - 3| < 0{,}01$, il suffit que $2\,|x - 1| < 0{,}01$. Autrement dit : $|x - 1| < 0{,}005$.`,
          },
          {
            tag: 'choisir δ',
            text: R`$\delta = 0{,}005$ convient : si $|x - 1| < 0{,}005$, alors $|f(x) - 3| \le 2\,|x - 1| < 0{,}01$. Tout $\delta$ plus petit, comme $0{,}001$, convient aussi.`,
          },
          {
            tag: 'une marge encore plus petite',
            text: R`Pour $|f(x) - 3| < 0{,}0001$, la distance $\delta = 0{,}00005$ convient, pour la même raison.`,
          },
        ],
        result: {
          tag: 'pour n\'importe quelle marge',
          text: R`Pour tout $\varepsilon > 0$, la distance $\delta = \frac{\varepsilon}{2}$ convient. Tu gagnes le défi à tous les coups : $\lim\limits_{x \to 1} f(x) = 3$.`,
        },
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (x) => 3 + 2 * (x - 1), tone: 'faint', xMin: -0.2, xMax: 2.2 },
            { fn: (x) => 3 - 2 * (x - 1), tone: 'faint', xMin: -0.2, xMax: 2.2 },
            ...courbeFilRouge(),
          ],
          shadedRegions: [bandeEpsilon(3, 1, -1, 3), bandeDelta(1, 0.5, 1, 5.6)],
          xMin: -1,
          xMax: 3,
          xTicks: [0.5, 1, 1.5],
          yTicks: [2, 3, 4],
          fixedYRange: { min: 1, max: 5.6 },
          points: [{ x: 1, y: 3, label: '', tone: 'accent', style: 'open' }],
          xAxisLabel: 'x',
          yAxisLabel: 'y',
          caption: R`$f(x) = 3 + 2(x-1)\sin\frac{1}{x-1}$, coincée entre les droites $y = 3 \pm 2(x - 1)$. Avec la marge $\varepsilon = 1$ (bande orange), la distance $\delta = 0{,}5$ convient (bande verte). Dans la bande verte, la courbe reste dans la bande orange`,
        },
      },
      { kind: 'subheading', text: 'Où peut-on chercher une limite ? Les réels adhérents' },
      {
        kind: 'para',
        text: R`Pour parler de limite en $a$, la fonction doit être définie pour des $x$ aussi proches de $a$ qu'on veut. Le réel $a$ lui-même peut manquer au domaine : c'était le cas de $1$ ci-dessus. On dit alors que $a$ **adhère** au domaine.`,
      },
      {
        kind: 'definition',
        label: 'Réel adhérent, ensemble majoré, ensemble minoré',
        items: [
          R`Soit $A$ une partie de $\mathbb{R}$ et $a$ un réel. On dit que $a$ **adhère** à $A$ si : $(\forall \delta \in \mathbb{R}_0^+)$ $(\exists x \in A) : |x - a| < \delta$.`,
          R`En mots : aussi petite que soit la distance $\delta > 0$, on trouve un élément de $A$ à moins de $\delta$ de $a$. Ici, $\mathbb{R}_0^+$ désigne les réels plus grands que $0$.`,
          R`Un ensemble $A$ est **majoré** s'il existe un réel plus grand que tous les éléments de $A$. Il est **minoré** s'il existe un réel plus petit que tous ses éléments.`,
          R`Par convention, $+\infty$ adhère à $A$ si $A$ n'est pas majoré. De même, $-\infty$ adhère à $A$ si $A$ n'est pas minoré.`,
        ],
      },
      {
        kind: 'list',
        items: [
          R`Les réels $-2$ et $5$ adhèrent à l'intervalle $]-2\,;5[$, sans en faire partie.`,
          R`L'intervalle $]3\,;1\,000]$ est majoré. L'intervalle $[-7\,;+\infty[$ ne l'est pas : $+\infty$ lui adhère. L'intervalle $]-\infty\,;\pi[$ n'est pas minoré : $-\infty$ lui adhère.`,
          R`Le domaine de $\dfrac{x-1}{x^2-x-6}$ est $\mathbb{R} \setminus \{-2\,;3\}$. Les réels $-2$ et $3$ n'y sont pas, mais ils y adhèrent, comme tous les réels. $+\infty$ et $-\infty$ aussi.`,
          R`Le domaine de $\dfrac{1}{\sqrt{x^2-1}}$ est $]-\infty\,;-1[\,\cup\,]1\,;+\infty[$. Les réels $-1$ et $1$ y adhèrent. Le réel $0$ n'y adhère pas : aucun élément du domaine n'est à moins de $1$ de $0$. Une limite en $0$ n'a donc pas de sens.`,
        ],
      },
      { kind: 'subheading', text: 'La définition, en image puis en symboles' },
      {
        kind: 'para',
        text: R`Les trois figures suivantes montrent le défi sur une courbe. On choisit d'abord la marge $\varepsilon$ autour de $b$. On cherche ensuite la distance $\delta$ autour de $a$.`,
      },
      {
        kind: 'illustrationGroup',
        items: [
          {
            kind: 'curvePlot',
            curves: [{ fn: generique, tone: 'accent' }],
            shadedRegions: [bandeEpsilon(2, 0.8, 0, 4)],
            horizontalAsymptotes: [{ y: 2 }],
            axisOfSymmetry: { x: 2, label: '' },
            xMin: 0,
            xMax: 4,
            xTicks: [2],
            xTickLabels: { 2: 'a' },
            yTicks: [1.2, 2, 2.8],
            yTickLabels: { 1.2: 'b − ε', 2: 'b', 2.8: 'b + ε' },
            fixedYRange: { min: 0, max: 4 },
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            compact: true,
            caption: R`On choisit une marge $\varepsilon > 0$ : la bande orange va de $b - \varepsilon$ à $b + \varepsilon$`,
          },
          {
            kind: 'curvePlot',
            curves: [{ fn: generique, tone: 'accent' }],
            shadedRegions: [bandeEpsilon(2, 0.8, 0, 4), bandeDelta(2, 1, 0, 4)],
            horizontalAsymptotes: [{ y: 2 }],
            axisOfSymmetry: { x: 2, label: '' },
            xMin: 0,
            xMax: 4,
            xTicks: [1, 2, 3],
            xTickLabels: { 1: 'a − δ', 2: 'a', 3: 'a + δ' },
            yTicks: [1.2, 2, 2.8],
            yTickLabels: { 1.2: 'b − ε', 2: 'b', 2.8: 'b + ε' },
            fixedYRange: { min: 0, max: 4 },
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            compact: true,
            caption: R`On trouve $\delta > 0$ : quand $x$ est dans la bande verte, $f(x)$ reste dans la bande orange`,
          },
          {
            kind: 'curvePlot',
            curves: [{ fn: generique, tone: 'accent' }],
            shadedRegions: [bandeEpsilon(2, 0.4, 0, 4), bandeDelta(2, 0.7, 0, 4)],
            horizontalAsymptotes: [{ y: 2 }],
            axisOfSymmetry: { x: 2, label: '' },
            xMin: 0,
            xMax: 4,
            xTicks: [1.3, 2, 2.7],
            xTickLabels: { 1.3: 'a − δ', 2: 'a', 2.7: 'a + δ' },
            yTicks: [1.6, 2, 2.4],
            yTickLabels: { 1.6: 'b − ε', 2: 'b', 2.4: 'b + ε' },
            fixedYRange: { min: 0, max: 4 },
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            compact: true,
            caption: R`Une marge plus petite demande un $\delta$ plus petit. Si on réussit pour toute marge, $\lim\limits_{x \to a} f(x) = b$`,
          },
        ],
      },
      {
        kind: 'definition',
        label: 'Limite réelle en un réel',
        items: [
          R`Soit $f$ une fonction, et $a$, $b$ deux réels. On dit que $b$ est la **limite** de $f(x)$ quand $x$ tend vers $a$ si :`,
          R`1) $a$ adhère au domaine de $f$ ;`,
          R`2) $(\forall \varepsilon \in \mathbb{R}_0^+)$ $(\exists \delta \in \mathbb{R}_0^+)$ $(\forall x \in \mathrm{dom}\, f) :$ $|x - a| < \delta \Rightarrow |f(x) - b| < \varepsilon$.`,
          R`On note $\lim\limits_{x \to a} f(x) = b$.`,
        ],
      },
      {
        kind: 'para',
        text: R`Les symboles $\forall$ (« pour tout ») et $\exists$ (« il existe ») s'appellent des **quantificateurs**. Lis la condition 2 de gauche à droite. Pour toute marge $\varepsilon > 0$, il existe une distance $\delta > 0$ qui marche. « Qui marche » veut dire : pour tout $x$ du domaine à moins de $\delta$ de $a$, $f(x)$ est à moins de $\varepsilon$ de $b$.`,
      },
      {
        kind: 'astuce',
        label: 'L\'ordre compte',
        text: R`On choisit d'abord $\varepsilon$, puis on cherche $\delta$. La distance $\delta$ dépend donc de la marge $\varepsilon$ : $\delta = \frac{\varepsilon}{2}$ dans l'exemple ci-dessus. Les $x$ testés sont ceux du domaine de $f$. Quand $f$ n'est pas définie en $a$, le cas le plus fréquent, $x = a$ n'est jamais testé.`,
      },
      {
        kind: 'exemple',
        badge: 'quand aucun δ ne marche : le saut',
        formula: R`On reprend la fonction du saut du point 3 : $f(x) = x + 3$ si $x \le 2$, et $f(x) = x - 3$ si $x > 2$. Pourquoi n'a-t-elle pas de limite en $2$ ?`,
        steps: [
          {
            tag: 'une marge de 1',
            text: R`Prends $\varepsilon = 1$. La bande autour de $b$ a une hauteur de $2$.`,
          },
          {
            tag: 'deux paquets de valeurs',
            text: R`Tout près de $2$, $f(x)$ prend des valeurs proches de $5$ (à gauche) et des valeurs proches de $-1$ (à droite). L'écart entre $5$ et $-1$ vaut $6$.`,
          },
        ],
        result: {
          tag: 'conclusion',
          text: R`Une bande de hauteur $2$ ne peut pas contenir des valeurs proches de $5$ et d'autres proches de $-1$. Quel que soit $b$, aucun $\delta$ ne marche : la limite en $2$ n'existe pas.`,
        },
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (x) => x + 3, tone: 'accent', xMin: -1, xMax: 2 },
            { fn: (x) => x - 3, tone: 'accent', xMin: 2, xMax: 5 },
          ],
          shadedRegions: [bandeEpsilon(5, 1, -1, 5), bandeDelta(2, 0.6, -3, 7)],
          xMin: -1,
          xMax: 5,
          xTicks: [],
          yTicks: [-1, 4, 5, 6],
          fixedYRange: { min: -3, max: 7 },
          points: [
            { x: 2, y: 5, label: '', tone: 'accent' },
            { x: 2, y: -1, label: '', tone: 'bad', style: 'open' },
          ],
          xAxisLabel: 'x',
          yAxisLabel: 'y',
          caption: R`Avec $b = 5$ et $\varepsilon = 1$ : dans la bande verte, la partie droite de la courbe reste près de $-1$, hors de la bande orange. Rétrécir la bande verte n'y change rien`,
        },
      },
      { kind: 'subheading', text: 'Les autres limites : même idée, autres marges' },
      {
        kind: 'para',
        text: R`Pour une limite infinie, la marge autour de $b$ devient un seuil $s$ à dépasser. Pour une limite à l'infini, la distance autour de $a$ devient un seuil $r$ : on regarde les $x$ au-delà de $r$.`,
      },
      {
        kind: 'definition',
        label: 'Limites infinies en un réel',
        items: [
          R`$+\infty$ est la limite de $f(x)$ quand $x$ tend vers $a$ si $a$ adhère au domaine de $f$ et si : $(\forall s \in \mathbb{R}_0^+)$ $(\exists \delta \in \mathbb{R}_0^+)$ $(\forall x \in \mathrm{dom}\, f) :$ $|x - a| < \delta \Rightarrow f(x) > s$. On note $\lim\limits_{x \to a} f(x) = +\infty$.`,
          R`$-\infty$ est la limite de $f(x)$ quand $x$ tend vers $a$ si $a$ adhère au domaine de $f$ et si : $(\forall s \in \mathbb{R}_0^-)$ $(\exists \delta \in \mathbb{R}_0^+)$ $(\forall x \in \mathrm{dom}\, f) :$ $|x - a| < \delta \Rightarrow f(x) < s$. Ici, $\mathbb{R}_0^-$ désigne les réels plus petits que $0$.`,
        ],
      },
      {
        kind: 'definition',
        label: 'Limites réelles à l’infini',
        items: [
          R`$b$ est la limite de $f(x)$ quand $x$ tend vers $+\infty$ si le domaine de $f$ n'est pas majoré et si : $(\forall \varepsilon \in \mathbb{R}_0^+)$ $(\exists r \in \mathbb{R}_0^+)$ $(\forall x \in \mathrm{dom}\, f) :$ $x > r \Rightarrow |f(x) - b| < \varepsilon$. On note $\lim\limits_{x \to +\infty} f(x) = b$.`,
          R`$b$ est la limite de $f(x)$ quand $x$ tend vers $-\infty$ si le domaine de $f$ n'est pas minoré et si : $(\forall \varepsilon \in \mathbb{R}_0^+)$ $(\exists r \in \mathbb{R}_0^-)$ $(\forall x \in \mathrm{dom}\, f) :$ $x < r \Rightarrow |f(x) - b| < \varepsilon$. On note $\lim\limits_{x \to -\infty} f(x) = b$.`,
        ],
      },
      {
        kind: 'illustrationGroup',
        items: [
          {
            kind: 'curvePlot',
            curves: [
              branche((x) => 1 / ((x - 2) * (x - 2)), -0.2, 1.999, -0.5, 8),
              branche((x) => 1 / ((x - 2) * (x - 2)), 2.001, 3.8, -0.5, 8),
            ],
            shadedRegions: [
              { from: -0.2, to: 3.8, upper: () => 8, lower: () => 2, tone: 'accent' },
              bandeDelta(2, 0.6, -0.5, 8),
            ],
            verticalAsymptotes: [{ x: 2 }],
            xMin: -0.2,
            xMax: 3.8,
            xTicks: [1.4, 2, 2.6],
            xTickLabels: { 1.4: 'a − δ', 2: 'a', 2.6: 'a + δ' },
            yTicks: [2],
            yTickLabels: { 2: 's' },
            fixedYRange: { min: -0.5, max: 8 },
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            compact: true,
            caption: R`$\lim\limits_{x \to a} f(x) = +\infty$ : pour tout seuil $s$, il existe $\delta$ tel que, dans la bande verte, la courbe passe au-dessus de $s$`,
          },
          {
            kind: 'curvePlot',
            curves: [{ fn: (x) => 2 + 3 / (x + 1), tone: 'accent', xMin: 0, xMax: 12 }],
            shadedRegions: [bandeEpsilon(2, 1, -0.5, 12), { from: 3, to: 12, upper: () => 5.5, lower: () => -0.5, tone: 'good' }],
            horizontalAsymptotes: [{ y: 2 }],
            xMin: -0.5,
            xMax: 12,
            xTicks: [3],
            xTickLabels: { 3: 'r' },
            yTicks: [1, 2, 3],
            yTickLabels: { 1: 'b − ε', 2: 'b', 3: 'b + ε' },
            fixedYRange: { min: -0.5, max: 5.5 },
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            compact: true,
            caption: R`$\lim\limits_{x \to +\infty} f(x) = b$ : pour toute marge $\varepsilon$, il existe $r$ tel que, au-delà de $r$, la courbe reste dans la bande orange`,
          },
        ],
      },
      {
        kind: 'para',
        text: R`Le tableau suivant range les neuf cas côte à côte. Il manque une condition à chaque ligne, toujours la même : $a$ adhère au domaine. Pour $+\infty$, le domaine ne doit pas être majoré ; pour $-\infty$, il ne doit pas être minoré.`,
      },
      {
        kind: 'featureTable',
        headers: ['Limite', 'Pour tout x du domaine'],
        rows: [
          [R`$\lim\limits_{x \to a} f(x) = b$`, R`pour tout $\varepsilon > 0$, il existe $\delta > 0$ : $|x - a| < \delta$ $\Rightarrow$ $|f(x) - b| < \varepsilon$`],
          [R`$\lim\limits_{x \to a} f(x) = +\infty$`, R`pour tout $s > 0$, il existe $\delta > 0$ : $|x - a| < \delta$ $\Rightarrow$ $f(x) > s$`],
          [R`$\lim\limits_{x \to a} f(x) = -\infty$`, R`pour tout $s < 0$, il existe $\delta > 0$ : $|x - a| < \delta$ $\Rightarrow$ $f(x) < s$`],
          [R`$\lim\limits_{x \to +\infty} f(x) = b$`, R`pour tout $\varepsilon > 0$, il existe $r > 0$ : $x > r$ $\Rightarrow$ $|f(x) - b| < \varepsilon$`],
          [R`$\lim\limits_{x \to -\infty} f(x) = b$`, R`pour tout $\varepsilon > 0$, il existe $r < 0$ : $x < r$ $\Rightarrow$ $|f(x) - b| < \varepsilon$`],
          [R`$\lim\limits_{x \to +\infty} f(x) = +\infty$`, R`pour tout $s > 0$, il existe $r > 0$ : $x > r$ $\Rightarrow$ $f(x) > s$`],
          [R`$\lim\limits_{x \to +\infty} f(x) = -\infty$`, R`pour tout $s < 0$, il existe $r > 0$ : $x > r$ $\Rightarrow$ $f(x) < s$`],
          [R`$\lim\limits_{x \to -\infty} f(x) = +\infty$`, R`pour tout $s > 0$, il existe $r < 0$ : $x < r$ $\Rightarrow$ $f(x) > s$`],
          [R`$\lim\limits_{x \to -\infty} f(x) = -\infty$`, R`pour tout $s < 0$, il existe $r < 0$ : $x < r$ $\Rightarrow$ $f(x) < s$`],
        ],
      },
      {
        kind: 'exemple',
        badge: 'vérifier une limite avec la définition — une fonction affine',
        formula: R`Montre que $\lim\limits_{x \to 1} (2x + 1) = 3$.`,
        steps: [
          { tag: 'la distance entre f(x) et 3', text: R`$|f(x) - 3| = |2x + 1 - 3|$ $= |2x - 2|$ $= 2\,|x - 1|$.` },
          { tag: 'la condition à obtenir', text: R`$2\,|x - 1| < \varepsilon \iff |x - 1| < \frac{\varepsilon}{2}$.` },
          {
            tag: 'choisir δ',
            text: R`Prends $\delta = \frac{\varepsilon}{2}$. Si $|x - 1| < \delta$, alors $|f(x) - 3| = 2\,|x - 1| < 2\delta = \varepsilon$.`,
          },
        ],
        result: {
          tag: 'conclusion',
          text: R`Pour tout $\varepsilon > 0$, la distance $\delta = \frac{\varepsilon}{2}$ convient : la limite vaut bien $3$. Pour $\varepsilon = 0{,}01$, on trouve $\delta = 0{,}005$.`,
        },
      },
      {
        kind: 'methode',
        label: 'Méthode — trouver δ pour un ε donné',
        items: [
          R`Écris la distance $|f(x) - b|$ et simplifie-la.`,
          R`Majore-la par un nombre fois $|x - a|$ : $|f(x) - b| \le k\,|x - a|$. Majorer, c'est trouver plus grand que.`,
          R`Choisis $\delta = \frac{\varepsilon}{k}$. Tout $\delta$ plus petit convient aussi.`,
          R`Vérifie : si $|x - a| < \delta$, alors $|f(x) - b| \le k\,|x - a| < k\delta = \varepsilon$.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'vérifier une limite à l\'infini avec la définition',
        formula: R`Montre que $\lim\limits_{x \to +\infty} \left(2 + \frac{1}{x}\right) = 2$.`,
        steps: [
          { tag: 'la distance entre f(x) et 2', text: R`Pour $x > 0$ : $|f(x) - 2| = \frac{1}{x}$.` },
          { tag: 'la condition à obtenir', text: R`$\frac{1}{x} < \varepsilon \iff x > \frac{1}{\varepsilon}$ (pour $x > 0$).` },
        ],
        result: {
          tag: 'conclusion',
          text: R`Le seuil $r = \frac{1}{\varepsilon}$ convient : si $x > r$, alors $|f(x) - 2| < \varepsilon$. Pour $\varepsilon = 0{,}01$, on trouve $r = 100$.`,
        },
      },
      { kind: 'subheading', text: 'Une limite est unique' },
      {
        kind: 'para',
        text: R`Une fonction peut-elle tendre vers $2$ et vers $4$ quand $x$ tend vers $1$ ? Non. On parle d'**unicité** de la limite : il n'y en a qu'une. Pour l'écrire, on utilise la **droite achevée** $\overline{\mathbb{R}} = \mathbb{R} \cup \{-\infty\,;+\infty\}$ : les réels, plus les deux infinis.`,
      },
      {
        kind: 'definition',
        label: 'Théorème — une seule limite possible',
        items: [
          R`Soit $f$ une fonction, et $\alpha$, $b$, $b'$ trois éléments de $\overline{\mathbb{R}}$. Si $b$ et $b'$ sont deux limites de $f(x)$ quand $x$ tend vers $\alpha$, alors $b = b'$.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — une limite est unique (cas réel)',
        blocks: [
          {
            kind: 'para',
            text: R`Suppose que $f(x)$ tende vers $b$ et vers $b'$ quand $x$ tend vers $a$, avec $b \neq b'$. On va arriver à une chose impossible.`,
          },
          {
            kind: 'para',
            text: R`**Étape 1 — une petite marge.** Prends $\varepsilon = \frac{|b - b'|}{2}$, la moitié de l'écart entre $b$ et $b'$. Les deux bandes, autour de $b$ et autour de $b'$, n'ont alors aucun point commun.`,
          },
          {
            kind: 'para',
            text: R`**Étape 2 — deux distances.** Comme $b$ est une limite, il existe $\delta_1 > 0$ tel que $|x - a| < \delta_1 \Rightarrow |f(x) - b| < \varepsilon$. Comme $b'$ est une limite, il existe $\delta_2 > 0$ tel que $|x - a| < \delta_2 \Rightarrow |f(x) - b'| < \varepsilon$.`,
          },
          {
            kind: 'para',
            text: R`**Étape 3 — un nombre qui gêne.** Soit $\delta$ le plus petit des deux nombres $\delta_1$ et $\delta_2$. Comme $a$ adhère au domaine, il existe un $x$ du domaine avec $|x - a| < \delta$. Pour ce $x$, les deux conditions sont vraies.`,
          },
          {
            kind: 'para',
            text: R`**Étape 4 — l'impossible.** Avec l'inégalité triangulaire : $|b - b'| \le |b - f(x)| + |f(x) - b'|$ $< \varepsilon + \varepsilon$ $= |b - b'|$. On trouve $|b - b'| < |b - b'|$ : c'est impossible. Donc $b = b'$.`,
          },
          {
            kind: 'illustration',
            illustration: {
              kind: 'curvePlot',
              curves: [],
              shadedRegions: [
                bandeEpsilon(2, 1, -0.5, 3),
                { from: -0.5, to: 3, upper: () => 5, lower: () => 3, tone: 'bad' },
                bandeDelta(1, 0.4, 0, 6),
              ],
              xMin: -0.5,
              xMax: 3,
              xTicks: [1],
              xTickLabels: { 1: 'a' },
              yTicks: [2, 4],
              yTickLabels: { 2: 'b', 4: 'b′' },
              fixedYRange: { min: 0, max: 6 },
              xAxisLabel: 'x',
              yAxisLabel: 'y',
              caption: R`Avec $\varepsilon = \frac{|b - b'|}{2}$, la bande orange autour de $b$ et la bande rouge autour de $b'$ n'ont aucun point commun. Pour un $x$ de la bande verte, $f(x)$ devrait être dans les deux à la fois`,
            },
          },
        ],
      },
      { kind: 'subheading', text: 'Limite à gauche, limite à droite : la définition' },
      {
        kind: 'para',
        text: R`Pour la limite à gauche, on ne garde que les $x$ du domaine plus petits que $a$. On remplace donc $\mathrm{dom}\, f$ par $\mathrm{dom}\, f \cap\, ]-\infty\,;a[$ dans la définition. Pour la limite à droite, on le remplace par $\mathrm{dom}\, f \cap\, ]a\,;+\infty[$.`,
      },
      {
        kind: 'definition',
        label: 'Limite à gauche et limite à droite (cas réel)',
        items: [
          R`$b$ est la **limite à gauche** de $f(x)$ en $a$ si $a$ adhère à $\mathrm{dom}\, f \cap\, ]-\infty\,;a[$ et si : $(\forall \varepsilon \in \mathbb{R}_0^+)$ $(\exists \delta \in \mathbb{R}_0^+)$ $(\forall x \in \mathrm{dom}\, f \cap\, ]-\infty\,;a[) :$ $|x - a| < \delta \Rightarrow |f(x) - b| < \varepsilon$. On note $\lim\limits_{x \to a^-} f(x) = b$.`,
          R`$b$ est la **limite à droite** de $f(x)$ en $a$ si $a$ adhère à $\mathrm{dom}\, f \cap\, ]a\,;+\infty[$ et si : $(\forall \varepsilon \in \mathbb{R}_0^+)$ $(\exists \delta \in \mathbb{R}_0^+)$ $(\forall x \in \mathrm{dom}\, f \cap\, ]a\,;+\infty[) :$ $|x - a| < \delta \Rightarrow |f(x) - b| < \varepsilon$. On note $\lim\limits_{x \to a^+} f(x) = b$.`,
          R`Les limites infinies à gauche et à droite se définissent de la même façon, à partir des limites infinies. Ce sont de vraies limites : toutes les règles sur les limites s'y appliquent.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'vérifier une limite infinie à gauche avec la définition',
        formula: R`Montre que $\lim\limits_{x \to 2^-} \dfrac{4}{x - 2} = -\infty$.`,
        steps: [
          { tag: 'un seuil négatif', text: R`Soit $s < 0$. On cherche $\delta > 0$ tel que $2 - \delta < x < 2$ entraîne $\dfrac{4}{x-2} < s$.` },
          {
            tag: 'choisir δ',
            text: R`Prends $\delta = \frac{4}{|s|}$. Si $2 - \delta < x < 2$, alors $x - 2$ est négatif et $|x - 2| < \delta$. Donc $\dfrac{4}{x-2} < -\dfrac{4}{\delta} = s$.`,
          },
          { tag: 'avec des nombres', text: R`Pour $s = -1\,000$ : $\delta = 0{,}004$. Par exemple, en $x = 1{,}999$, on trouve $\dfrac{4}{-0{,}001} = -4\,000 < -1\,000$.` },
        ],
        result: {
          tag: 'conclusion',
          text: R`Pour tout seuil $s < 0$, la distance $\delta = \frac{4}{|s|}$ convient : la limite à gauche vaut bien $-\infty$.`,
        },
      },
      {
        kind: 'definition',
        label: 'Théorème — limites à gauche et à droite différentes',
        items: [
          R`Si $\lim\limits_{x \to a^-} f(x)$ et $\lim\limits_{x \to a^+} f(x)$ existent (dans $\overline{\mathbb{R}}$) et sont différentes, alors $\lim\limits_{x \to a} f(x)$ n'existe pas.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — limites à gauche et à droite différentes : pas de limite',
        blocks: [
          {
            kind: 'para',
            text: R`On fait la preuve pour des limites réelles. Le raisonnement est le même avec des limites infinies.`,
          },
          {
            kind: 'para',
            text: R`**Étape 1 — la limite donne la limite à droite.** Suppose que $\lim\limits_{x \to a} f(x) = L$ existe, et que la limite à droite vaut $c$. Soit $\varepsilon > 0$. Il existe $\delta > 0$ tel que $|x - a| < \delta \Rightarrow |f(x) - L| < \varepsilon$ pour tout $x$ du domaine. C'est vrai en particulier pour les $x$ plus grands que $a$. Donc $L$ est aussi une limite à droite.`,
          },
          {
            kind: 'para',
            text: R`**Étape 2 — une seule limite à droite.** La limite à droite est unique, avec la même preuve que plus haut. Donc $L = c$. De la même façon, $L$ est égale à la limite à gauche.`,
          },
          {
            kind: 'para',
            text: R`**Étape 3 — conclusion.** Si la limite en $a$ existait, la limite à gauche et la limite à droite seraient toutes deux égales à $L$. Quand elles sont différentes, la limite en $a$ ne peut donc pas exister.`,
          },
        ],
      },
      {
        kind: 'exemple',
        badge: 'lire deux limites différentes sur un graphique',
        formula: R`Voici le graphique d'une fonction $f$. Le réel $-1$ adhère à son domaine. La limite de $f(x)$ en $-1$ existe-t-elle ?`,
        steps: [
          { tag: 'à gauche de −1', text: R`La courbe arrive au point $(-1\,;2)$ : $\lim\limits_{x \to -1^-} f(x) = 2$.` },
          { tag: 'à droite de −1', text: R`La courbe part du point vide $(-1\,;4)$ : $\lim\limits_{x \to -1^+} f(x) = 4$.` },
        ],
        result: {
          tag: 'conclusion',
          text: R`Les deux limites sont différentes : $\lim\limits_{x \to -1} f(x)$ n'existe pas.`,
        },
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (x) => x + 3, tone: 'accent', xMin: -3.5, xMax: -1 },
            { fn: (x) => 4.25 - (x + 0.5) ** 2, tone: 'accent', xMin: -1, xMax: 1.5 },
          ],
          xMin: -3.5,
          xMax: 1.5,
          xTicks: [-3, -2, -1, 1],
          yTicks: [2, 4],
          fixedYRange: { min: -0.5, max: 5 },
          points: [
            { x: -1, y: 2, label: '(−1 ; 2)', tone: 'accent', labelPos: 'right' },
            { x: -1, y: 4, label: '(−1 ; 4)', tone: 'accent', style: 'open', labelPos: 'left' },
          ],
          xAxisLabel: 'x',
          yAxisLabel: 'y',
          caption: R`À gauche de $-1$, la courbe monte vers $2$ ; à droite, elle repart de $4$ (point vide)`,
        },
      },
      { kind: 'subheading', text: 'Pour aller plus loin (facultatif)' },
      {
        kind: 'para',
        text: R`Cette partie est facultative. Elle démontre deux règles de calcul du point 7, puis compare deux définitions de la limite.`,
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — la limite d’une somme (facultatif)',
        blocks: [
          {
            kind: 'para',
            text: R`On suppose $\lim\limits_{x \to a} f(x) = b$ et $\lim\limits_{x \to a} g(x) = c$, avec $b$ et $c$ réels. On suppose aussi que $a$ adhère au domaine de $f + g$. Montrons que $\lim\limits_{x \to a} \big(f(x) + g(x)\big) = b + c$.`,
          },
          {
            kind: 'para',
            text: R`**Étape 1 — partager la marge.** Soit $\varepsilon > 0$. On donne la moitié de la marge à chaque fonction. Il existe $\delta_1$ tel que $|x - a| < \delta_1 \Rightarrow |f(x) - b| < \frac{\varepsilon}{2}$. Il existe $\delta_2$ tel que $|x - a| < \delta_2 \Rightarrow |g(x) - c| < \frac{\varepsilon}{2}$.`,
          },
          {
            kind: 'para',
            text: R`**Étape 2 — additionner.** Soit $\delta$ le plus petit des deux. Si $|x - a| < \delta$, l'inégalité triangulaire donne : $|f(x) + g(x) - (b + c)|$ $\le |f(x) - b| + |g(x) - c|$ $< \frac{\varepsilon}{2} + \frac{\varepsilon}{2} = \varepsilon$.`,
          },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — la limite d’une fonction composée (facultatif)',
        blocks: [
          {
            kind: 'para',
            text: R`On suppose $\lim\limits_{x \to a} f(x) = b$ et $\lim\limits_{y \to b} g(y) = c$ ($b$ et $c$ réels), et que $a$ adhère au domaine de $g \circ f$. Montrons que $\lim\limits_{x \to a} g\big(f(x)\big) = c$.`,
          },
          {
            kind: 'para',
            text: R`**Étape 1 — partir de la fin.** Soit $\varepsilon > 0$. Comme $g$ tend vers $c$, il existe $\eta > 0$ (la lettre grecque « êta ») tel que $|y - b| < \eta \Rightarrow |g(y) - c| < \varepsilon$, pour tout $y$ du domaine de $g$.`,
          },
          {
            kind: 'para',
            text: R`**Étape 2 — une marge pour la fonction du dedans.** Comme $f$ tend vers $b$, il existe $\delta > 0$ tel que $|x - a| < \delta \Rightarrow |f(x) - b| < \eta$.`,
          },
          {
            kind: 'para',
            text: R`**Étape 3 — enchaîner.** Soit $x$ dans le domaine de $g \circ f$, avec $|x - a| < \delta$. Alors $y = f(x)$ est dans le domaine de $g$ et $|y - b| < \eta$. Donc $|g(f(x)) - c| < \varepsilon$.`,
          },
        ],
      },
      {
        kind: 'para',
        text: R`Les livres ne définissent pas tous la limite de la même façon. Voici les deux définitions les plus courantes.`,
      },
      {
        kind: 'definition',
        label: 'Deux définitions de la limite en un réel',
        items: [
          R`**Définition A**, proche de celle de Weierstrass : $a$ adhère à $\mathrm{dom}\, f \setminus \{a\}$ et $(\forall \varepsilon \in \mathbb{R}_0^+)$ $(\exists \delta \in \mathbb{R}_0^+)$ $(\forall x \in \mathrm{dom}\, f) :$ $0 < |x - a| < \delta \Rightarrow |f(x) - b| < \varepsilon$.`,
          R`**Définition B**, celle de ce chapitre : $a$ adhère à $\mathrm{dom}\, f$ et $(\forall \varepsilon \in \mathbb{R}_0^+)$ $(\exists \delta \in \mathbb{R}_0^+)$ $(\forall x \in \mathrm{dom}\, f) :$ $|x - a| < \delta \Rightarrow |f(x) - b| < \varepsilon$.`,
        ],
      },
      {
        kind: 'list',
        items: [
          R`**Première différence** : avec A, la condition $0 < |x - a|$ écarte $x = a$. La valeur $f(a)$ ne compte jamais. Avec B, si $a$ est dans le domaine, $x = a$ est testé : la limite, si elle existe, vaut alors $f(a)$.`,
          R`**Deuxième différence** : A demande que $a$ adhère au domaine privé de $a$. Sans cela, il n'y aurait aucun $x$ à tester, et n'importe quel nombre serait une limite.`,
          R`**Un exemple pour A, pas pour B** : $f(x) = 2$ si $x \neq 0$, et $f(0) = 0$. Avec A, la limite en $0$ vaut $2$. Avec B, elle n'existe pas : $x = 0$ donne l'image $0$, loin de $2$.`,
          R`**Un exemple pour B, pas pour A** : le domaine de $f$ est $\{0\} \cup [1\,;2]$, et $f(0) = 5$. Avec B, la limite en $0$ vaut $5$. Avec A, il n'y en a pas : $0$ n'adhère pas à $[1\,;2]$.`,
          R`**Un avantage de B** : la démonstration de la composée, plus haut, marche telle quelle. Avec A, il faut ajouter une condition, par exemple $f(x) \neq b$ près de $a$.`,
        ],
      },
      // Historique copié du point 1 de la 4h ; formule rendue fidèle à Weierstrass (0 < |x − a| < δ, exercice 13 du
      // manuel) et dernière phrase réécrite (R2).
      {
        kind: 'historique',
        titre: 'Chasser le flou avec des epsilon et des delta',
        text:
          'Même la définition de Cauchy restait un peu floue : que veut vraiment dire ' +
          '« aussi proche qu\'on veut » ? Le mathématicien allemand **Karl ' +
          'Weierstrass** répond dans les années 1850-1860. Il transforme cette idée intuitive en ' +
          'une définition totalement rigoureuse, faite uniquement de nombres. Pour **tout** ' +
          '$\\varepsilon>0$ (une marge d\'erreur aussi petite que tu veux), il existe un ' +
          '$\\delta>0$ tel que $0<|x-a|<\\delta$ entraîne $|f(x)-L|<\\varepsilon$. Cette ' +
          'définition, dite « epsilon-delta », met fin à deux siècles de débats sur ce ' +
          "qu'est une limite. C'est encore elle qu'on enseigne partout aujourd'hui, parfois avec " +
          'de petites variantes. Ce point en utilise une, la définition B.',
        image: {
          src: '/images/historique/weierstrass.jpg',
          alt: 'Portrait de Karl Weierstrass',
          caption: 'Karl Weierstrass (1815–1897), photographie d\'époque.',
        },
      },
      {
        kind: 'atelier',
        tag: 'bande-epsilon-delta-widget',
        label: 'Manipule toi-même — la bande ε et δ',
        caption:
          'Choisis une des cinq définitions. Règle la marge ε (ou le seuil s) : c\'est la bande horizontale. ' +
          'Règle ensuite la distance δ (ou le seuil r) : c\'est la bande verticale. Dans la bande verticale, ' +
          'la courbe est verte si elle respecte la marge, rouge sinon. Essaie aussi le saut, 1⁄(x − 1) et sin x. ' +
          'Pour eux, une petite marge ne laisse aucun δ possible.',
      },
      {
        kind: 'entrainement',
        title: 'Définition ε–δ : trouver δ pour un ε donné',
        generatorId: '56gen68',
        description: [
          'Choisis la bonne définition, écris l\'écart avec une seule constante, puis trouve un δ qui convient pour une marge donnée. Tout δ plus petit est juste aussi. Termine par δ en fonction de ε.',
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 68. Définition ε–δ : trouver δ pour un ε donné »',
      },
      // ⟨fin-point definition-formelle⟩
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════════════════════
  // Point 6 — NOUVEAU (manuel : exploration 13 p. 114, synthèse 13 p. 139–140, exercice 8 p. 164, exercice 17 série 6
  // p. 170).
  {
    id: 'sandwich-comparaison',
    number: 6,
    title: 'Le théorème du sandwich et la comparaison',
    kicker: 'g(x) ≤ f(x) ≤ h(x) et même limite pour g et h : f est coincée — comparaison avec ±∞',
    titreCourt: 'Sandwich',
    partie: 'Définir et encadrer',
    essentiel: [
      R`On suppose $g(x) \le f(x) \le h(x)$ près de $\alpha$. Si $g$ et $h$ ont la même limite $L$ en $\alpha$, alors $f$ tend aussi vers $L$.`,
      R`Si $g(x) \le f(x)$ près de $\alpha$ et si $g(x)$ tend vers $+\infty$, alors $f(x)$ tend aussi vers $+\infty$.`,
    ],
    enTroisPhrases: [
      R`Une fonction coincée entre deux autres va au même endroit qu'elles.`,
      R`On **encadre** $f$ : $g(x) \le f(x) \le h(x)$, avec $g$ et $h$ de même limite.`,
      R`Pour une limite infinie, une seule fonction suffit : on compare $f$ à une fonction qui tend vers l'infini.`,
    ],
    cartes: [
      {
        question: R`Que vaut $\lim\limits_{x \to 0} x^2 \sin\frac{1}{x}$ ?`,
        reponse: R`$0$, car $-x^2 \le x^2 \sin\frac{1}{x} \le x^2$ et $\pm x^2$ tendent vers $0$.`,
      },
      {
        question: R`Que vaut $\lim\limits_{x \to +\infty} \frac{\sin x}{x}$ ?`,
        reponse: R`$0$, car $-\frac{1}{x} \le \frac{\sin x}{x} \le \frac{1}{x}$ pour $x > 0$.`,
      },
      {
        question: R`Que vaut $\lim\limits_{x \to +\infty} (x + \sin x)$ ?`,
        reponse: R`$+\infty$, car $x + \sin x \ge x - 1$ et $x - 1$ tend vers $+\infty$.`,
      },
      {
        question: R`On sait que $g \le f \le h$, $\lim g = 0$ et $\lim h = 1$. Que vaut $\lim f$ ?`,
        reponse: R`On ne peut rien dire : le théorème demande la même limite pour $g$ et pour $h$.`,
      },
    ],
    blocks: [
      {
        kind: 'intuition',
        label: 'Les deux gendarmes',
        text: R`Un suspect marche entre deux gendarmes. Les deux gendarmes vont au même poste de police. Coincé entre eux, le suspect arrive forcément au même poste. C'est l'idée du **théorème du sandwich**, qu'on appelle aussi théorème des gendarmes ou de l'étau.`,
      },
      {
        kind: 'definition',
        label: 'Théorème du sandwich',
        items: [
          R`Soit $f$, $g$, $h$ trois fonctions et $\alpha \in \overline{\mathbb{R}}$ : un réel, $+\infty$ ou $-\infty$. On suppose que :`,
          R`• $\alpha$ adhère au domaine de $f$ ;`,
          R`• $g(x) \le f(x) \le h(x)$ pour tout $x$ du domaine de $f$ assez proche de $\alpha$ ;`,
          R`• $\lim\limits_{x \to \alpha} g(x) = \lim\limits_{x \to \alpha} h(x) = L$.`,
          R`Alors $\lim\limits_{x \to \alpha} f(x) = L$.`,
        ],
      },
      {
        kind: 'para',
        text: R`On dit qu'on **encadre** $f$ entre $g$ et $h$ : c'est un **encadrement**. « Assez proche de $\alpha$ » veut dire : sur un petit intervalle autour de $\alpha$, qu'on appelle un **voisinage** de $\alpha$. Pour un réel $\alpha$, c'est un intervalle ouvert qui contient $\alpha$. Pour $+\infty$, c'est une demi-droite $]r\,;+\infty[$. Pour $-\infty$, une demi-droite $]-\infty\,;r[$. Sur ce voisinage, $g$ et $h$ doivent être définies partout où $f$ l'est.`,
      },
      {
        kind: 'exemple',
        badge: 'la fonction du point 5, sans ε ni δ',
        formula: R`Soit $f(x) = 3 + 2(x-1)\sin\frac{1}{x-1}$. Encadre $f(x)$, puis trouve sa limite en $1$.`,
        steps: [
          { tag: 'encadrer le sinus', text: R`Pour tout $x \neq 1$ : $-1 \le \sin\frac{1}{x-1} \le 1$.` },
          {
            tag: 'pour x > 1',
            text: R`On multiplie par $2(x - 1)$, qui est positif : $-2(x-1) \le 2(x-1)\sin\frac{1}{x-1}$ $\le 2(x-1)$. On ajoute $3$ : $5 - 2x \le f(x) \le 1 + 2x$.`,
          },
          {
            tag: 'pour x < 1',
            text: R`Cette fois, $2(x - 1)$ est négatif : multiplier change le sens des inégalités. On obtient $1 + 2x \le f(x) \le 5 - 2x$.`,
          },
          { tag: 'les deux limites', text: R`$\lim\limits_{x \to 1} (5 - 2x) = 3$ et $\lim\limits_{x \to 1} (1 + 2x) = 3$.` },
          {
            tag: 'en une seule ligne',
            text: R`Avec la valeur absolue, les deux cas n'en font qu'un : $3 - 2\,|x - 1| \le f(x) \le 3 + 2\,|x - 1|$.`,
          },
        ],
        result: {
          tag: 'conclusion',
          text: R`De chaque côté de $1$, $f$ est coincée entre deux fonctions qui tendent vers $3$. Par le théorème du sandwich, $\lim\limits_{x \to 1} f(x) = 3$.`,
        },
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (x) => 5 - 2 * x, tone: 'good', xMin: -0.4, xMax: 2.4 },
            { fn: (x) => 1 + 2 * x, tone: 'good', xMin: -0.4, xMax: 2.4 },
            ...courbeFilRouge(),
          ],
          xMin: -1,
          xMax: 3,
          xTicks: [1, 2],
          yTicks: [3],
          fixedYRange: { min: 0, max: 6 },
          points: [{ x: 1, y: 3, label: '(1 ; 3)', tone: 'accent', style: 'open', labelPos: 'right' }],
          xAxisLabel: 'x',
          yAxisLabel: 'y',
          caption: R`La courbe de $f$ (orange) reste entre les droites $y = 5 - 2x$ et $y = 1 + 2x$ (vert), qui se croisent en $(1\,;3)$`,
        },
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — le théorème du sandwich (cas d’un réel)',
        blocks: [
          {
            kind: 'para',
            text: R`On suppose que $g$ et $h$ tendent vers le réel $L$ quand $x$ tend vers le réel $a$. Soit $\varepsilon > 0$ : on cherche une distance $\delta$ qui marche pour $f$.`,
          },
          {
            kind: 'para',
            text: R`**Étape 1 — les deux gendarmes entrent dans la bande.** Il existe $\delta_1 > 0$ tel que $|x - a| < \delta_1 \Rightarrow L - \varepsilon < g(x) < L + \varepsilon$. De même, il existe $\delta_2 > 0$ pour $h$.`,
          },
          {
            kind: 'para',
            text: R`**Étape 2 — l'encadrement.** L'encadrement $g(x) \le f(x) \le h(x)$ est vrai sur un voisinage de $a$ : pour $|x - a| < \delta_3$.`,
          },
          {
            kind: 'para',
            text: R`**Étape 3 — le suspect suit.** Soit $\delta$ le plus petit des trois nombres. Pour tout $x$ du domaine de $f$ avec $|x - a| < \delta$ : $L - \varepsilon < g(x) \le f(x) \le h(x) < L + \varepsilon$. Donc $|f(x) - L| < \varepsilon$, et $\lim\limits_{x \to a} f(x) = L$.`,
          },
          {
            kind: 'illustration',
            illustration: {
              kind: 'curvePlot',
              curves: [
                { fn: (x) => 5 - 2 * x, tone: 'good', xMin: -0.4, xMax: 2.4 },
                { fn: (x) => 1 + 2 * x, tone: 'good', xMin: -0.4, xMax: 2.4 },
                ...courbeFilRouge(),
              ],
              shadedRegions: [bandeEpsilon(3, 1, -1, 3), bandeDelta(1, 0.5, 0, 6)],
              xMin: -1,
              xMax: 3,
              xTicks: [0.5, 1, 1.5],
              yTicks: [2, 3, 4],
              fixedYRange: { min: 0, max: 6 },
              points: [{ x: 1, y: 3, label: '', tone: 'accent', style: 'open' }],
              xAxisLabel: 'x',
              yAxisLabel: 'y',
              caption: R`Avec $\varepsilon = 1$ : dans la bande verte ($\delta = 0{,}5$), les deux droites restent dans la bande orange. La courbe de $f$, coincée entre elles, y reste aussi`,
            },
          },
        ],
      },
      {
        kind: 'exemple',
        badge: 'sin x ⁄ x en +∞',
        formula: R`Calcule $\lim\limits_{x \to +\infty} \frac{\sin x}{x}$.`,
        steps: [
          {
            tag: 'encadrer',
            text: R`Pour $x > 0$ : $-1 \le \sin x \le 1$. On divise par $x$, qui est positif : $-\frac{1}{x} \le \frac{\sin x}{x} \le \frac{1}{x}$.`,
          },
          { tag: 'les deux limites', text: R`$\lim\limits_{x \to +\infty} \left(-\frac{1}{x}\right) = \lim\limits_{x \to +\infty} \frac{1}{x} = 0$.` },
        ],
        result: {
          tag: 'conclusion',
          text: R`Par le théorème du sandwich, $\lim\limits_{x \to +\infty} \frac{\sin x}{x} = 0$. Attention : en $0$, cette limite vaut $1$ (point 11).`,
        },
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (x) => 1 / x, tone: 'good', xMin: 0.85, xMax: 20 },
            { fn: (x) => -1 / x, tone: 'good', xMin: 0.85, xMax: 20 },
            { fn: (x) => Math.sin(x) / x, tone: 'accent', xMin: 0.05, xMax: 20 },
          ],
          xMin: -0.5,
          xMax: 20,
          xTicks: [5, 20],
          yTicks: [-1, 1],
          fixedYRange: { min: -1.2, max: 1.2 },
          xAxisLabel: 'x',
          yAxisLabel: 'y',
          caption: R`$\frac{\sin x}{x}$ (orange) oscille entre $-\frac{1}{x}$ et $\frac{1}{x}$ (vert), qui se resserrent vers $0$`,
        },
      },
      {
        kind: 'exemple',
        badge: 'quatre limites par encadrement',
        formula: R`Calcule les limites de $x^2\sin\frac{1}{x}$ en $0$, de $(x-3)^2\cos(x^2+x+4)$ en $3$, de $\dfrac{x\sin(1-x)}{x^2+7x}$ en $+\infty$ et de $(x-1)\cos\frac{\pi}{x-1}$ en $1$.`,
        steps: [
          {
            tag: 'x² sin(1⁄x) en 0',
            text: R`$-x^2 \le x^2\sin\frac{1}{x} \le x^2$, car un sinus est entre $-1$ et $1$. Comme $\pm x^2$ tendent vers $0$, la limite vaut $0$.`,
          },
          {
            tag: '(x − 3)² cos(x² + x + 4) en 3',
            text: R`$-(x-3)^2 \le (x-3)^2\cos(x^2+x+4)$ $\le (x-3)^2$. Comme $\pm(x-3)^2$ tendent vers $0$, la limite vaut $0$.`,
          },
          {
            tag: 'x sin(1 − x) ⁄ (x² + 7x) en +∞',
            text: R`Pour $x > 0$, on simplifie par $x$ : $\dfrac{\sin(1-x)}{x+7}$. Donc $-\dfrac{1}{x+7} \le \dfrac{\sin(1-x)}{x+7} \le \dfrac{1}{x+7}$, et la limite vaut $0$.`,
          },
          {
            tag: '(x − 1) cos(π ⁄ (x − 1)) en 1',
            text: R`$-|x-1| \le (x-1)\cos\frac{\pi}{x-1} \le |x-1|$. Comme $\pm|x-1|$ tendent vers $0$, la limite vaut $0$.`,
          },
        ],
        result: {
          tag: 'à retenir',
          text: R`Un sinus ou un cosinus reste entre $-1$ et $1$. Multiplié par une expression qui tend vers $0$, il donne une limite nulle.`,
        },
      },
      {
        kind: 'attention',
        label: 'Le sandwich demande la même limite',
        text: R`Si $g$ et $h$ ont des limites différentes, on ne peut rien conclure. Par exemple, $-1 \le \sin x \le 1$, mais $\sin x$ n'a pas de limite en $+\infty$. Vérifie aussi l'encadrement pour tous les $x$ proches de $\alpha$. Multiplier par un nombre négatif change le sens des inégalités.`,
      },
      { kind: 'subheading', text: 'Comparer pour une limite infinie' },
      {
        kind: 'para',
        text: R`Une fonction qui reste au-dessus d'une autre, quand celle-ci monte sans fin, monte aussi sans fin. Pour une limite infinie, une seule fonction de comparaison suffit.`,
      },
      {
        kind: 'definition',
        label: 'Théorème de comparaison',
        items: [
          R`Soit $f$, $g$ deux fonctions et $\alpha \in \overline{\mathbb{R}}$. On suppose que :`,
          R`• $\alpha$ adhère au domaine de $f$ ;`,
          R`• $g(x) \le f(x)$ pour tout $x$ du domaine de $f$ assez proche de $\alpha$ ;`,
          R`• $\lim\limits_{x \to \alpha} g(x) = +\infty$.`,
          R`Alors $\lim\limits_{x \to \alpha} f(x) = +\infty$.`,
          R`De même : si $f(x) \le h(x)$ près de $\alpha$ et si $\lim\limits_{x \to \alpha} h(x) = -\infty$, alors $\lim\limits_{x \to \alpha} f(x) = -\infty$.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'x + sin x en +∞',
        formula: R`Calcule $\lim\limits_{x \to +\infty} (x + \sin x)$.`,
        steps: [
          { tag: 'comparer', text: R`$\sin x \ge -1$ pour tout $x$, donc $x + \sin x \ge x - 1$.` },
          { tag: 'la limite de la fonction du dessous', text: R`$\lim\limits_{x \to +\infty} (x - 1) = +\infty$.` },
        ],
        result: {
          tag: 'conclusion',
          text: R`Par comparaison, $\lim\limits_{x \to +\infty} (x + \sin x) = +\infty$. Une seule fonction, en dessous, a suffi.`,
        },
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (x) => x - 1, tone: 'good', xMin: 0, xMax: 14 },
            { fn: (x) => x + Math.sin(x), tone: 'accent', xMin: 0, xMax: 14 },
          ],
          xMin: -0.5,
          xMax: 14,
          xTicks: [5, 10],
          yTicks: [5, 10],
          fixedYRange: { min: -1.5, max: 15 },
          xAxisLabel: 'x',
          yAxisLabel: 'y',
          caption: R`$x + \sin x$ (orange) reste au-dessus de la droite $y = x - 1$ (vert), qui monte sans fin`,
        },
      },
      {
        kind: 'atelier',
        tag: 'gendarmes-widget',
        label: 'Manipule toi-même — les deux gendarmes',
        caption:
          'Les deux gendarmes g et h ont la même limite L. La fonction f reste coincée entre eux. ' +
          'Fais approcher x de a : les trois images se resserrent vers L. Choisis une marge ε. ' +
          'Dans la bande verticale, g et h sont dans la marge, donc f aussi. Avec x sin(1⁄x), essaie le piège −x et x.',
      },
      {
        kind: 'entrainement',
        title: 'Théorème du sandwich',
        generatorId: '56gen69',
        description: [
          'Encadre f à partir de −1 ≤ sin ≤ 1 (ou du cosinus), calcule les limites des deux bornes, puis conclus. Parfois, les deux bornes n\'ont pas la même limite : on ne peut alors rien conclure.',
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 69. Théorème du sandwich »',
      },
      // ⟨fin-point sandwich-comparaison⟩
    ],
  },
]

export const recapItemsDefinir: string[] = [
  R`**Définition** : $\lim\limits_{x \to a} f(x) = b$ si $(\forall \varepsilon > 0)$ $(\exists \delta > 0)$ $(\forall x \in \mathrm{dom}\, f) :$ $|x - a| < \delta \Rightarrow |f(x) - b| < \varepsilon$ ; une limite, si elle existe, est unique ; limites à gauche et à droite différentes : pas de limite.`,
  R`**Sandwich** : $g(x) \le f(x) \le h(x)$ près de $\alpha$ et $\lim\limits_{x \to \alpha} g(x) = \lim\limits_{x \to \alpha} h(x) = L$ $\Rightarrow$ $\lim\limits_{x \to \alpha} f(x) = L$ ; **comparaison** : $g(x) \le f(x)$ et $\lim\limits_{x \to \alpha} g(x) = +\infty$ $\Rightarrow$ $\lim\limits_{x \to \alpha} f(x) = +\infty$.`,
]

export const formulaireGroupesDefinir: FormulaireGroupe[] = [
  {
    title: 'Définitions avec ε et δ',
    formulas: [
      {
        text: R`$\lim\limits_{x \to a} f(x) = b$ : $(\forall \varepsilon > 0)$ $(\exists \delta > 0) :$ $|x - a| < \delta \Rightarrow |f(x) - b| < \varepsilon$`,
        condition: R`pour tout $x$ du domaine de $f$`,
      },
      {
        text: R`$\lim\limits_{x \to a} f(x) = +\infty$ : $(\forall s > 0)$ $(\exists \delta > 0) :$ $|x - a| < \delta \Rightarrow f(x) > s$`,
      },
      {
        text: R`$\lim\limits_{x \to +\infty} f(x) = b$ : $(\forall \varepsilon > 0)$ $(\exists r > 0) :$ $x > r \Rightarrow |f(x) - b| < \varepsilon$`,
      },
      {
        text: R`$|f(x) - b| \le k\,|x - a|$ $\Rightarrow$ $\delta = \frac{\varepsilon}{k}$ convient`,
        condition: R`$k > 0$ ; tout $\delta$ plus petit convient aussi`,
      },
    ],
  },
  {
    title: 'Sandwich et comparaison',
    formulas: [
      {
        text: R`$g(x) \le f(x) \le h(x)$ et $\lim\limits_{x \to \alpha} g(x) = \lim\limits_{x \to \alpha} h(x) = L$ $\Rightarrow$ $\lim\limits_{x \to \alpha} f(x) = L$`,
        condition: R`encadrement vrai près de $\alpha$`,
      },
      {
        text: R`$g(x) \le f(x)$ et $\lim\limits_{x \to \alpha} g(x) = +\infty$ $\Rightarrow$ $\lim\limits_{x \to \alpha} f(x) = +\infty$`,
      },
      { text: R`$-1 \le \sin x \le 1$ et $-1 \le \cos x \le 1$`, condition: R`pour encadrer` },
    ],
  },
]
