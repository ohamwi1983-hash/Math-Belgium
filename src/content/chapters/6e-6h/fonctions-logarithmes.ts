import type { ChapterContent } from '../../types'
import { lexiqueFonctionsLogarithmes } from '../../lexiques/6e-6h/fonctions-logarithmes'

const R = String.raw

const E = Math.E

export const fonctionsLogarithmes: ChapterContent = {
  level: '6e (6h)',
  levelSlug: '6e-6h',
  chapterNumber: 3,
  title: 'Fonctions logarithmes',
  slug: 'fonctions-logarithmes',
  lede:
    "Le logarithme népérien est la fonction **réciproque** de l'exponentielle : il fait le " +
    'chemin inverse. Là où $e^x$ transforme une somme en produit, $\\ln$ transforme un ' +
    'produit en somme. Il te permet de « défaire » une exponentielle. Tu pourras enfin ' +
    "résoudre les équations, les comparaisons et les modèles où l'inconnue se cache dans un " +
    'exposant.',

  sections: [
    {
      id: 'definir-logarithme',
      number: 1,
      title: R`Définir le logarithme de base a`,
      kicker: R`réciproque de expₐ, principe d’équivalence fondamental, logarithme décimal`,
      titreCourt: R`Définition`,
      partie: 'Définir et représenter',
      essentiel: [
        R`Pour $a>0$ et $a \neq 1$, $\log_a$ est la fonction réciproque de $\exp_a$. Elle est définie sur $]0\,;+\infty[$.`,
        R`Principe d'équivalence fondamental : $\log_a(x) = y \iff a^y = x$, pour $x>0$ et $y$ réel.`,
        R`Le logarithme décimal $\log$ est le logarithme de base 10 : $\log(10^k) = k$.`,
      ],
      enTroisPhrases: [
        'Le logarithme répond à la question : à quelle puissance élever $a$ pour obtenir $x$ ?',
        R`$\log_a(x) = y$ veut dire exactement $a^y = x$.`,
        R`Le logarithme décimal, noté $\log$, est le logarithme de base 10.`,
      ],
      cartes: [
        { question: R`Que veut dire $\log_a(x) = y$ ?`, reponse: R`$a^y = x$ : $y$ est l'exposant à donner à $a$ pour obtenir $x$.` },
        { question: R`Calcule $\log(10\,000)$ et $\log(0{,}1)$.`, reponse: R`$4$ et $-1$, car $10^4 = 10\,000$ et $10^{-1} = 0{,}1$.` },
        { question: R`Pourquoi $\log_2(-8)$ n'existe-t-il pas ?`, reponse: R`Une puissance de 2 est toujours plus grande que 0 : aucune ne vaut $-8$.` },
      ],
      origineCartes: [null, null, null],
      utilise: [
        { cible: '6e-6h/fonctions-exponentielles#deriver-exponentielle', poids: 'indispensable', rappel: '$(a^x)\' = \\ln(a) \\cdot a^x$ ; comme $\\ln(e) = 1$, $(e^x)\' = e^x$. Exposant composé : $\\left(a^{f(x)}\\right)\' = f\'(x) \\cdot a^{f(x)} \\cdot \\ln(a)$. $\\ln(a)$ est, par définition, la pente de la tangente à la courbe de $a^x$ en $(0\\,;1)$ : positif si $a > 1$ (croissante), négatif si $0 < a < 1$ (décroissante).' },
        { cible: '6e-6h/fonctions-reciproques-cyclometriques#definir-reciproque', poids: 'utile', rappel: 'f est **injective** si deux entrées différentes ne donnent jamais la même image : toute droite horizontale coupe son graphe en au plus un point. Seule une fonction bijective a une réciproque $f^{-1}$, qui « défait » f : $f^{-1}(f(x)) = x$. dom($f^{-1}$) = Image($f$) et Image($f^{-1}$) = dom($f$) ; les deux graphes sont symétriques par rapport à $y = x$. Pour trouver $f^{-1}$ : permute x et y dans $y = f(x)$, puis isole y.' },
      ],
      origineBlocs: ['proprietes:0', 'proprietes:4', 'proprietes:5', 'proprietes:6', 'proprietes:7', null, null, 'proprietes:8'],
      blocks: [
        { kind: 'video', title: 'Définition du logarithme et premières propriétés (1/4)', youtubeId: 'Xg5LQ6_GBRg' },
        { kind: 'subheading', text: 'Définition : l\'exposant qu\'il faut donner à a' },
        {
          kind: 'intuition',
          label: 'La question que pose un logarithme',
          text:
            'Une exponentielle $a^x$ répond à la question : « $a$ multiplié par lui-même $x$ fois, ' +
            'ça donne quoi ? ». Le logarithme pose la question **inverse**. « Combien de fois ' +
            "faut-il multiplier $a$ par lui-même pour tomber sur ce nombre ? ». $\\log_a(x)$, c'est " +
            "cette réponse : l'exposant à donner à $a$ pour obtenir $x$.",
        },
        {
          kind: 'para',
          text:
            'On sait ([[6e-6h/fonctions-exponentielles#deriver-exponentielle]]) que $\\exp_a$ ($a>0$, $a \\neq 1$) ' +
            'est strictement croissante si $a>1$. Elle est strictement décroissante si $0<a<1$. « ' +
            'Strictement » veut dire : elle monte (ou descend) toujours, sans jamais rester à plat. ' +
            'Dans les deux cas, elle est strictement monotone : elle va toujours dans le même sens. ' +
            'Elle est donc **injective** : deux nombres différents ont toujours deux images ' +
            'différentes. Elle a donc une fonction réciproque, qui fait le chemin inverse. On ' +
            "l'appelle **logarithme de base a**, notée $\\log_a$. Elle existe pour **toute** base " +
            '$a>0$, $a \\neq 1$.',
        },
        {
          kind: 'definition',
          label: 'Définition — logarithme de base a',
          items: [
            'Pour $a>0$, $a \\neq 1$, $\\log_a$ est la seule fonction définie sur $\\mathbb{R}_0^+ = ' +
              ']0;+\\infty[$ qui vérifie, pour tout $x>0$ et tout $y \\in \\mathbb{R}$ : $\\log_a(x) = y ' +
              "\\iff a^y = x$. Retiens bien cette équivalence : c'est le **principe d'équivalence " +
              "fondamental**. Tout le chapitre s'appuie dessus. Il dit juste ceci. Prends un réel plus " +
              "grand que 0. Son logarithme de base $a$, c'est l'exposant à donner à $a$ pour retomber " +
              'sur ce réel.',
          ],
        },
        {
          kind: 'definition',
          label: 'Le logarithme décimal',
          items: [
            R`Le logarithme de base 10 s'appelle le **logarithme décimal**. On l'écrit simplement $\log$, sans le 10 en indice.`,
            R`Le principe d'équivalence devient : $\log(x) = y \iff 10^y = x$. Par exemple, $\log(1\,000) = 3$ car $10^3 = 1\,000$. Et $\log(0{,}01) = -2$ car $10^{-2} = 0{,}01$.`,
            R`Pour tout réel $k$, $\log(10^k) = k$ : le logarithme décimal d'une puissance de 10 est son exposant. Ta calculatrice donne les autres valeurs avec la touche « log ».`,
          ],
        },
        {
          kind: 'exemple',
          badge: 'logarithme décimal sans calculatrice',
          formula: R`Sans calculatrice, calcule $\log(100\,000)$, $\log(1)$, $\log\left(\sqrt{10}\right)$, $\log\left(\sqrt[3]{100}\right)$ et $\log\left(10^{5/3}\right)$.`,
          steps: [
            { tag: 'écrire chaque nombre comme une puissance de 10', text: R`$100\,000 = 10^5$, $1 = 10^0$, $\sqrt{10} = 10^{1/2}$ et $\sqrt[3]{100} = \left(10^2\right)^{1/3} = 10^{2/3}$` },
            { tag: 'principe d’équivalence', text: R`Le logarithme décimal d'une puissance de 10 est son exposant : $\log(10^k) = k$.` },
          ],
          result: { tag: 'résultat', text: R`$\log(100\,000) = 5$, $\log(1) = 0$, $\log\left(\sqrt{10}\right) = \dfrac{1}{2}$, $\log\left(\sqrt[3]{100}\right) = \dfrac{2}{3}$ et $\log\left(10^{5/3}\right) = \dfrac{5}{3}$.` },
        },
        {
          kind: 'historique',
          titre: 'Vingt ans de calculs pour en épargner aux autres',
          text:
            "En 1614, l'Écossais **John Napier** (ou Neper) publie Mirifici Logarithmorum Canonis " +
            "Descriptio. Dans ce livre, il présente pour la première fois l'idée de logarithme. Son " +
            'but est pratique. À cette époque, astronomes et marins passent des heures à multiplier ' +
            'de grands nombres à la main. Napier cherche un moyen de remplacer ces multiplications ' +
            'par de simples additions. Il aurait passé plus de vingt ans à calculer, à la main, les ' +
            'tables de logarithmes. Ce travail énorme est fini juste avant sa mort en 1617. Le mot « ' +
            'logarithme » vient du grec logos (rapport) et arithmos (nombre).',
          image: {
            src: '/images/historique/napier.jpg',
            alt: 'Portrait de John Napier',
            caption: "John Napier (1550–1617), portrait d'époque, auteur du logarithme.",
          },
        },
      ],
    },
    {
      id: 'caracteristiques-graphiques',
      number: 2,
      title: R`Les caractéristiques graphiques des logarithmes`,
      kicker: R`symétrie avec expₐ par rapport à y = x, points (1 ; 0) et (a ; 1), asymptote x = 0, sens selon la base`,
      titreCourt: R`Le graphique`,
      partie: 'Définir et représenter',
      essentiel: [
        R`Les graphiques de $\exp_a$ et de $\log_a$ sont symétriques par rapport à la droite $y = x$ : si $(r\,;s)$ est sur l'un, $(s\,;r)$ est sur l'autre.`,
        R`$\text{dom}\ \log_a = ]0\,;+\infty[$ et $\text{im}\ \log_a = \mathbb{R}$. Le graphique passe par $(1\,;0)$ et $(a\,;1)$. La droite $x = 0$ est asymptote verticale.`,
        R`Si $a>1$, $\log_a$ est croissante. Si $0<a<1$, elle est décroissante.`,
      ],
      enTroisPhrases: [
        R`Le graphique de $\log_a$ est le reflet de celui de $\exp_a$ dans la droite $y = x$.`,
        R`Il passe toujours par $(1\,;0)$ et a l'axe $Oy$ pour asymptote verticale.`,
        R`La base décide du sens : croissante si $a>1$, décroissante si $0<a<1$.`,
      ],
      cartes: [
        { question: R`Par quel point passent toutes les fonctions logarithmes ?`, reponse: R`$(1\,;0)$, car $\log_a(1) = 0$ pour toute base $a$.` },
        { question: R`$(r\,;s)$ est sur le graphique de $\exp_a$. Quel point est sur celui de $\log_a$ ?`, reponse: R`$(s\,;r)$ : les deux graphiques sont symétriques par rapport à $y = x$.` },
        { question: R`Quelle est la concavité de $\log_a$ si $a>1$ ?`, reponse: R`Tournée vers le bas : la courbe monte de moins en moins vite.` },
      ],
      origineCartes: [null, null, null],
      utilise: [
        { cible: '6e-6h/fonctions-reciproques-cyclometriques#trouver-reciproque', poids: 'utile', rappel: 'f est **injective** si deux entrées différentes ne donnent jamais la même image : toute droite horizontale coupe son graphe en au plus un point. Seule une fonction bijective a une réciproque $f^{-1}$, qui « défait » f : $f^{-1}(f(x)) = x$. dom($f^{-1}$) = Image($f$) et Image($f^{-1}$) = dom($f$) ; les deux graphes sont symétriques par rapport à $y = x$. Pour trouver $f^{-1}$ : permute x et y dans $y = f(x)$, puis isole y.' },
      ],
      origineBlocs: ['proprietes:11', 'proprietes:12', 'proprietes:13', 'proprietes:14', 'proprietes:15', 'proprietes:16', null, 'proprietes:17', 'proprietes:18', 'proprietes:19', 'proprietes:20', null],
      blocks: [
        { kind: 'subheading', text: 'Graphique et réciprocité avec expₐ' },
        {
          kind: 'illustration',
          illustration: {
            kind: 'curvePlot',
            curves: [{ fn: (x) => Math.log(x) / Math.log(2), tone: 'accent', xMin: 0.03, xMax: 6 }],
            xMin: -0.6,
            xMax: 6,
            xTicks: [1, 2],
            fixedYRange: { min: -3.3, max: 3.3 },
            verticalAsymptotes: [{ x: 0, label: 'asymptote x=0' }],
            points: [
              { x: 1, y: 0, label: '(1;0)', tone: 'accent', labelPos: 'above' },
              { x: 2, y: 1, label: '(2;1)', tone: 'accent' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption: 'a > 1 (ici a=2) : logₐ croissante',
          },
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'curvePlot',
            curves: [{ fn: (x) => Math.log(x) / Math.log(0.5), tone: 'accent', xMin: 0.03, xMax: 6 }],
            xMin: -0.6,
            xMax: 6,
            xTicks: [0.5, 1],
            fixedYRange: { min: -3.3, max: 3.3 },
            verticalAsymptotes: [{ x: 0, label: 'asymptote x=0' }],
            points: [
              { x: 1, y: 0, label: '(1;0)', tone: 'accent' },
              { x: 0.5, y: 1, label: '(0,5;1)', tone: 'accent', labelPos: 'above' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption: '0 < a < 1 (ici a=0,5) : logₐ décroissante, comportement inversé',
          },
        },
        {
          kind: 'intuition',
          label: 'Pourquoi le domaine s\'arrête pile en 0',
          text:
            "Ce n'est pas une règle à apprendre par cœur sans raison. $\\log_a(x)$ demande à quelle " +
            "puissance élever $a$ pour obtenir $x$. Or une puissance d'un nombre $a>0$ ne peut " +
            '**jamais** valoir 0, ni un nombre négatif. Essaie un exposant positif, négatif ou nul : ' +
            "le résultat reste toujours plus grand que 0. Il n'y a donc aucune réponse si $x \\le 0$. " +
            "Le domaine $]0;+\\infty[$ n'est pas un choix : il vient directement de la question posée.",
        },
        {
          kind: 'definition',
          label: 'Caractéristiques graphiques',
          items: [
            'Pour **toute** base $a>0$, $a \\neq 1$ : $\\text{dom}\\ \\log_a = \\mathbb{R}_0^+$, ' +
              "$\\text{im}\\ \\log_a = \\mathbb{R}$. Le domaine est l'ensemble des x permis ; l'ensemble " +
              "image est l'ensemble des valeurs obtenues. Un point est commun à **toutes** les " +
              'fonctions logarithmes, quelle que soit leur base : $(1;0)$, puisque $\\log_a(1)=0$. ' +
              "L'axe $Oy$ est une asymptote verticale ($x=0$) : la courbe s'en approche sans jamais la " +
              "toucher. Il n'y en a **aucune autre**.",
          ],
        },
        {
          kind: 'featureTable',
          headers: ['', '0 < a < 1', 'a > 1'],
          rows: [
            ['Monotonie', 'strictement décroissante', 'strictement croissante'],
            ['Concavité', 'tournée vers le haut (convexe)', 'tournée vers le bas (concave)'],
            ['lim en x→0⁺', '+∞', '−∞'],
            ['lim en x→+∞', '−∞', '+∞'],
          ],
        },
        {
          kind: 'definition',
          label: 'Deux points à repérer : (1 ; 0) et (a ; 1)',
          items: [
            R`Le graphique de $\log_a$ passe toujours par $(1\,;0)$, car $\log_a(1) = 0$. Il passe aussi par $(a\,;1)$, car $\log_a(a) = 1$.`,
            R`Si $a>1$ : quand $x$ va de $0$ à $+\infty$, $\log_a(x)$ part de $-\infty$, vaut $0$ en $x = 1$, vaut $1$ en $x = a$, puis tend vers $+\infty$.`,
            R`Si $0<a<1$ : $\log_a(x)$ part de $+\infty$, vaut $1$ en $x = a$ (avant 1), vaut $0$ en $x = 1$, puis tend vers $-\infty$.`,
          ],
        },
        {
          kind: 'intuition',
          label: 'Le pont avec le chapitre sur les exponentielles',
          text:
            'log et exp ne sont pas juste deux fonctions qui se ressemblent. Ce sont des ' +
            "**réciproques** l'une de l'autre : chacune défait ce que fait l'autre. Tu l'as déjà vu " +
            "pour d'autres couples de fonctions. Leurs deux graphiques sont donc **symétriques par " +
            "rapport à la droite** $y=x$. C'est ce que montrent les deux figures ci-dessous. Défaire " +
            "une exponentielle, c'est prendre son logarithme. Défaire un logarithme, c'est en " +
            "prendre l'exponentielle. Tu vas t'appuyer sur cet aller-retour dans tout le reste du " +
            'chapitre.',
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'curvePlot',
            curves: [
              { fn: (x) => x, tone: 'faint' },
              { fn: (x) => Math.pow(2, x), tone: 'good', xMax: 1.7 },
              { fn: (x) => Math.log(x) / Math.log(2), tone: 'accent', xMin: 0.04 },
            ],
            xMin: -2.5,
            xMax: 3.2,
            xTicks: [],
            fixedYRange: { min: -2.5, max: 3.2 },
            textLabels: [
              { x: 0.55, y: 2.95, text: 'y = 2ˣ', tone: 'good', anchor: 'start' },
              { x: 2.55, y: 2.15, text: 'y=x', tone: 'faint', anchor: 'start' },
              { x: 2.35, y: 0.3, text: 'y=log₂x', tone: 'accent', anchor: 'start' },
            ],
            points: [
              { x: 0.8, y: Math.pow(2, 0.8), label: '(r;s)', tone: 'bad' },
              { x: Math.pow(2, 0.8), y: 0.8, label: '(s;r)', tone: 'accent', labelPos: 'below' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption:
              'Cas a > 1 (ici a=2) : exp₂ et log₂ sont symétriques par rapport à la droite y=x. Si ' +
              "(r;s) est sur le graphique de exp₂, alors (s;r) est sur celui de log₂. C'est ce que " +
              'veut dire « fonctions réciproques » sur un graphique.',
          },
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'curvePlot',
            curves: [
              { fn: (x) => x, tone: 'faint' },
              { fn: (x) => Math.pow(0.5, x), tone: 'good', xMin: -1.7 },
              { fn: (x) => Math.log(x) / Math.log(0.5), tone: 'accent', xMin: 0.04 },
            ],
            xMin: -2.5,
            xMax: 3.2,
            xTicks: [],
            fixedYRange: { min: -2.5, max: 3.2 },
            textLabels: [
              { x: -2.4, y: 2.55, text: 'y = 0,5ˣ', tone: 'good', anchor: 'start' },
              { x: 2.55, y: 2.15, text: 'y=x', tone: 'faint', anchor: 'start' },
              { x: 0.7, y: -1.95, text: 'y=log₀,₅x', tone: 'accent', anchor: 'start' },
            ],
            points: [
              { x: -1.2, y: Math.pow(0.5, -1.2), label: '(r;s)', tone: 'bad' },
              { x: Math.pow(0.5, -1.2), y: -1.2, label: '(s;r)', tone: 'accent', labelPos: 'right' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption:
              'Cas 0 < a < 1 (ici a=0,5) : même symétrie par rapport à y=x, mais les deux courbes sont ' +
              'maintenant décroissantes. Cette symétrie ne dépend pas de la base. Seul le sens de ' +
              'variation change.',
          },
        },
        {
          kind: 'atelier',
          tag: 'log-exp-miroir-widget',
          label: 'Manipule toi-même — le miroir expₐ / logₐ',
          caption:
            'Fais glisser $r$ : le point $(r\\,;a^r)$ sur $\\exp_a$ a toujours son symétrique ' +
            '$(a^r\\,;r)$ sur $\\log_a$. Coche « Afficher les tangentes » : elles sont symétriques ' +
            'elles aussi. Leurs pentes sont inverses ($m$ et $\\dfrac{1}{m}$). Appuie sur « a = e » : ' +
            "la pente de $\\ln$ en $x$ vaut exactement $\\dfrac{1}{x}$. C'est $(\\ln x)' = " +
            '\\dfrac{1}{x}$, démontré au point [[#deriver-logarithmes]].',
        },
        {
          kind: 'exemple',
          badge: 'trouver la base sur un graphique',
          formula: R`Le graphique d'une fonction $\log_a$ passe par le point $(9\,;2)$. Trouve la base $a$. Même question si le graphique passe par $\left(\dfrac{1}{4}\,;2\right)$.`,
          steps: [
            { tag: 'principe d’équivalence', text: R`$\log_a(9) = 2 \iff a^2 = 9$` },
            { tag: 'une base est plus grande que 0', text: R`$a = 3$ : on rejette $-3$. Pour le second point, $a^2 = \dfrac{1}{4}$ donne $a = \dfrac{1}{2}$.` },
          ],
          result: { tag: 'résultat', text: R`$a = 3$ : la fonction $\log_3$ est croissante. $a = \dfrac{1}{2}$ : la fonction $\log_{1/2}$ est décroissante.` },
        },
      ],
    },
    {
      id: 'echelle-logarithmique',
      number: 3,
      title: R`Échelle logarithmique et repère semi-logarithmique`,
      kicker: R`même distance = même rapport : N est placé à la distance log N ; une croissance exponentielle devient une droite`,
      titreCourt: R`Échelle logarithmique`,
      partie: 'Définir et représenter',
      essentiel: [
        R`Sur une échelle logarithmique, la même distance sépare deux nombres de même rapport. Le nombre $N$ est placé à la distance $\log(N)$ de l'origine, qui est le nombre 1.`,
        R`Dans un repère semi-logarithmique, une croissance exponentielle devient une droite. Des taux de croissance égaux donnent des segments parallèles.`,
      ],
      enTroisPhrases: [
        R`Une échelle logarithmique place chaque nombre selon son logarithme.`,
        R`Le nombre $N$ est à la distance $\log(N)$ de l'origine, qui est le nombre 1.`,
        R`En repère semi-logarithmique, une croissance exponentielle se voit comme une droite.`,
      ],
      cartes: [
        { question: R`Sur une échelle logarithmique d'origine 1 et d'unité 1 cm, où est placé $1\,000$ ?`, reponse: R`À 3 cm de l'origine, car $\log(1\,000) = 3$.` },
        { question: R`Que devient $y = 5 \cdot 2^t$ dans un repère semi-logarithmique ?`, reponse: R`Une droite, de pente $\log(2) \approx 0{,}30$.` },
        { question: R`Deux grandeurs augmentent chacune de 3 % par an. Que voit-on en repère semi-logarithmique ?`, reponse: R`Deux segments parallèles, de même pente $\log(1{,}03)$.` },
      ],
      origineCartes: [null, null, null],
      origineBlocs: ['proprietes:52', null, null, 'proprietes:53', null, null, 'proprietes:54', null, null, null, 'proprietes:55', 'proprietes:56', null],
      blocks: [
        { kind: 'subheading', text: 'Échelles logarithmiques' },
        {
          kind: 'para',
          text: R`Sur une règle ordinaire, la même distance sépare 1 et 2, 2 et 3, 3 et 4 : la **différence** est toujours la même. Une échelle logarithmique fonctionne autrement. La même distance sépare deux nombres qui ont le même **rapport** : 1 et 10, 10 et 100, 100 et 1 000.`,
        },
        {
          kind: 'methode',
          label: 'Construire une échelle logarithmique',
          items: [
            R`Choisis une unité, par exemple 1 cm. Le nombre $N$ est placé à la distance $\log(N)$ de l'origine, en centimètres.`,
            R`L'origine de l'échelle est le nombre 1, car $\log(1) = 0$. Le nombre $1\,000$ est à 3 cm au-dessus, car $\log(1\,000) = 3$. Le nombre $0{,}1$ est à 1 cm en dessous, car $\log(0{,}1) = -1$.`,
            R`Entre 1 et 10, les graduations se resserrent : 2 est à $\log(2) \approx 0{,}30$ cm et 3 à $\log(3) \approx 0{,}48$ cm. Entre 10 et 100, le même dessin recommence : 20 est à $\log(20) \approx 1{,}30$ cm.`,
            R`Une autre unité donne une autre échelle logarithmique. Cela revient à remplacer $\log(N)$ par $\log_a(N)$ pour une autre base $a$. En pratique, on garde presque toujours la base 10.`,
          ],
        },
        {
          kind: 'astuce',
          label: 'Pour aller plus loin — repère semi-logarithmique',
          text:
            'Un repère **semi-logarithmique** gradue un axe (souvent $Oy$) selon une **échelle ' +
            'logarithmique**. Sur cette échelle, une même distance sépare deux graduations de même ' +
            "**rapport**, et non de même différence. Il y a autant de place entre 1 et 10 qu'entre " +
            '10 et 100, ou entre 100 et 1 000. Une telle échelle se construit avec le logarithme de ' +
            "base 10. La distance entre l'origine et une valeur $N$ vaut $\\log(N)$. L'origine est " +
            'donc en 1, car $\\log(1)=0$. Ce repère montre un phénomène exponentiel par une droite. ' +
            'Il permet aussi de comparer des taux de croissance très différents sur un même ' +
            'graphique.',
        },
        {
          kind: 'definition',
          label: 'À quoi sert un repère semi-logarithmique ?',
          items: [
            R`Dans un repère semi-logarithmique, un axe garde une échelle ordinaire, souvent l'axe $Ox$ du temps. L'autre axe, souvent $Oy$, reçoit une échelle logarithmique.`,
            R`Un phénomène exponentiel y devient une droite.`,
            R`Des taux de croissance égaux y donnent des segments de même pente : on compare des vitesses de croissance d'un seul coup d'œil.`,
            R`Des valeurs très étalées, de 1 à un million, tiennent sur un seul graphique. Les petites valeurs restent lisibles.`,
          ],
        },
        {
          kind: 'intuition',
          label: 'Pourquoi une exponentielle devient une droite',
          text: R`Prends $y = C \cdot q^t$, avec $C>0$ et $q>0$. Sur l'axe logarithmique, le point est placé à la hauteur $\log(y)$. Or $\log(y) = \log(C) + t \cdot \log(q)$, par les propriétés du point [[#calculer-logarithmes]]. C'est une fonction du premier degré en $t$, de pente $\log(q)$. Deux grandeurs qui augmentent du même pourcentage ont le même $q$ : leurs segments ont la même pente.`,
        },
        {
          kind: 'atelier',
          tag: 'echelle-semi-log-widget',
          label: 'Manipule toi-même — repère normal ou semi-logarithmique',
          caption:
            'La même croissance exponentielle, dans deux repères. En repère normal, la courbe se ' +
            'creuse et une série en écrase vite une autre. En repère semi-logarithmique, chaque ' +
            'série devient une droite. Sa pente donne directement le taux r. Ajoute une 2ᵉ série ' +
            'pour comparer deux taux.',
        },
        {
          kind: 'exemple',
          badge: 'deux entreprises, même taux de croissance',
          formula: R`Deux entreprises ont un chiffre d'affaires de $200\,000$ € et de $3\,000\,000$ €. Chacun augmente de 12 % par an, pendant 5 ans. Comment ces deux évolutions se présentent-elles dans un repère semi-logarithmique ?`,
          steps: [
            { tag: 'modèle', text: R`$y_1 = 200\,000 \cdot 1{,}12^t$ et $y_2 = 3\,000\,000 \cdot 1{,}12^t$, avec $t$ en années` },
            { tag: 'hauteurs sur l’axe logarithmique', text: R`$\log(y_1) \approx 5{,}30 + 0{,}049\,t$ et $\log(y_2) \approx 6{,}48 + 0{,}049\,t$` },
            { tag: 'lecture', text: R`Même pente $\log(1{,}12) \approx 0{,}049$ par an. L'écart vertical reste $\log(15) \approx 1{,}18$, car l'un vaut toujours 15 fois l'autre.` },
          ],
          result: { tag: 'résultat', text: R`Deux segments parallèles : le même taux de croissance, même si les montants sont très différents.` },
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'curvePlot',
            curves: [
              { fn: (t) => Math.log10(200000 * Math.pow(1.12, t)) - 5, tone: 'accent', xMin: 0, xMax: 5 },
              { fn: (t) => Math.log10(3000000 * Math.pow(1.12, t)) - 5, tone: 'good', xMin: 0, xMax: 5 },
            ],
            xMin: 0,
            xMax: 5.6,
            xTicks: [1, 2, 3, 4, 5],
            yTicks: [0, 1, 2],
            yTickLabels: { 0: '10⁵', 1: '10⁶', 2: '10⁷' },
            fixedYRange: { min: -0.25, max: 2.35 },
            textLabels: [
              { x: 3.0, y: 0.74, text: '200 000 · 1,12ᵗ', tone: 'accent', anchor: 'start' },
              { x: 3.2, y: 1.96, text: '3 000 000 · 1,12ᵗ', tone: 'good', anchor: 'start' },
            ],
            xAxisLabel: 't (années)',
            yAxisLabel: 'y (€)',
            caption: R`Les deux chiffres d'affaires dans un repère semi-logarithmique : l'axe vertical est gradué en puissances de 10. Les deux segments sont parallèles, de pente $\log(1{,}12) \approx 0{,}049$ par an.`,
          },
        },
        {
          kind: 'exemple',
          badge: 'lire et placer sur une échelle logarithmique',
          formula: R`Sur une échelle logarithmique d'unité 1 cm et d'origine 1, quel nombre est placé à 2,5 cm de l'origine ? À quelle distance de l'origine place-t-on $150\,000$ ?`,
          steps: [
            { tag: 'principe d’équivalence', text: R`$\log(N) = 2{,}5 \iff N = 10^{2{,}5} \approx 316$` },
            { tag: 'distance d’un nombre', text: R`$\log(150\,000) \approx 5{,}18$` },
          ],
          result: { tag: 'résultat', text: R`Le nombre $316$ environ est à 2,5 cm. Le nombre $150\,000$ est à 5,18 cm environ, entre $100\,000$ (5 cm) et $1\,000\,000$ (6 cm).` },
        },
        {
          kind: 'historique',
          titre: 'Une règle à calcul... construite entièrement sur cette propriété',
          text:
            "Dès 1622, l'Anglais **William Oughtred** utilise directement la propriété $\\log(ab) = " +
            '\\log(a) + \\log(b)$. Il invente ainsi la règle à calcul : deux réglettes graduées selon ' +
            "une échelle logarithmique. On les fait glisser l'une contre l'autre. Une multiplication " +
            "devient alors une simple addition de longueurs. L'outil reste indispensable pendant " +
            'plus de trois siècles : ingénieurs, architectes, et même les équipes de la mission ' +
            "Apollo s'en servent. Dans les années 1970, les calculatrices électroniques de poche le " +
            'remplacent presque du jour au lendemain.',
          image: {
            src: '/images/historique/oughtred.jpg',
            alt: 'Portrait de William Oughtred',
            caption:
              'William Oughtred (1574–1660), gravure de Wenceslaus Hollar, inventeur de la ' +
              'règle à calcul.',
          },
        },
        {
          kind: 'atelier',
          tag: 'regle-a-calcul-widget',
          label: 'Manipule toi-même — la règle à calcul',
          caption:
            'La règle à calcul transforme une multiplication en addition de longueurs : chaque ' +
            "nombre N est placé à la distance log N. Place l'index de la réglette mobile sous a, " +
            'puis lis au-dessus de b : log a + log b = log(ab). Si le produit dépasse 10, prends ' +
            "l'index 10 et multiplie la lecture par 10.",
        },
        {
          kind: 'historique',
          titre: 'Kepler et la droite des planètes',
          text: R`**Johannes Kepler** (1571–1630) est l'un des premiers grands utilisateurs des logarithmes. En 1624, il publie même ses propres tables. En 1619, il avait énoncé sa troisième loi. Le carré de la durée $T$ d'un tour d'une planète autour du Soleil est proportionnel au cube de sa distance moyenne $a$ au Soleil. Mets les deux axes en échelle logarithmique : les planètes s'alignent. En effet, $T^2 = k \cdot a^3$ donne $\log(T) = 1{,}5 \cdot \log(a) + c$, avec $c$ constant. Par exemple, Jupiter est environ 5,2 fois plus loin du Soleil que la Terre. Son année dure donc environ $5{,}2^{1{,}5} \approx 11{,}9$ années terrestres.`,
          image: {
            src: '/images/historique/kepler.jpg',
            alt: 'Portrait de Johannes Kepler',
            caption: "Johannes Kepler (1571–1630), portrait d'après un original de 1620.",
          },
        },
      ],
    },
    {
      id: 'calculer-logarithmes',
      number: 4,
      title: R`Calculer avec les logarithmes`,
      kicker: R`propriétés immédiates, logarithme d’un produit, d’une puissance, d’un quotient ; nombre de chiffres d’un grand nombre`,
      titreCourt: R`Propriétés du logarithme`,
      partie: 'Calculer avec les logarithmes',
      // Redécoupage du 16/12/2026 (synthèses du manuel) : héritier principal de l'ancien point « proprietes ».
      anciensIds: ['proprietes'],
      essentiel: [
        R`Propriétés immédiates : $\log_a(1) = 0$, $\log_a(a) = 1$, $\log_a(a^r) = r$ et $a^{\log_a(x)} = x$.`,
        '$\\log_a(xy) = \\log_a(x) + \\log_a(y)$, $\\log_a(x/y) = \\log_a(x) - \\log_a(y)$ et ' +
          '$\\log_a(x^r) = r \\cdot \\log_a(x)$. Mais $\\log_a(x+y)$ ne se sépare jamais.',
        R`Le nombre de chiffres d'un entier $N$ est la partie entière de $\log(N)$, plus 1.`,
      ],
      enTroisPhrases: [
        'Le logarithme d\'un produit est la somme des logarithmes : $\\log_a(xy) = \\log_a(x) + \\log_a(y)$.',
        R`L'exposant descend devant le logarithme : $\log_a(x^r) = r \cdot \log_a(x)$.`,
        'Piège : $\\log_a(x+y)$ ne se sépare jamais.',
      ],
      cartes: [
        { question: 'Calcule $\\log_4(8)$ sans calculatrice.', reponse: '$8 = 4^{3/2}$, donc $\\log_4(8) = \\dfrac{3}{2}$.' },
        { question: R`Complète : $\log_a(xy) = \ldots$ et $\log_a\left(\dfrac{x}{y}\right) = \ldots$, pour $x,y>0$.`, reponse: R`$\log_a(x) + \log_a(y)$ et $\log_a(x) - \log_a(y)$.` },
        { question: R`Vrai ou faux : $\log_a(x+y) = \log_a(x) + \log_a(y)$.`, reponse: R`Faux : la règle porte sur un produit, jamais sur une somme.` },
        { question: 'Combien de chiffres compte $2^{1000}$ ?', reponse: '$1000\\log(2) \\approx 301{,}03$ : $301 + 1 = 302$ chiffres.' },
      ],
      origineCartes: ['proprietes:0', null, null, 'proprietes:3'],
      utilise: [
        { cible: '6e-6h/fonctions-exponentielles#puissances-reelles', poids: 'indispensable', rappel: 'Pour $a>0$ : $a^p \\cdot a^q = a^{p+q}$, $\\dfrac{a^p}{a^q} = a^{p-q}$, $(a^p)^r = a^{pr}$, pour tous exposants réels ; $a^x$ est toujours strictement positif.' },
      ],
      origineBlocs: ['proprietes:1', 'proprietes:9', 'proprietes:10', 'proprietes:21', 'proprietes:22', 'proprietes:23', 'proprietes:24', 'proprietes:25', 'proprietes:26', 'proprietes:27', 'proprietes:28', null, 'proprietes:57', 'proprietes:58', 'proprietes:59', 'proprietes:60', 'proprietes:61', 'proprietes:63'],
      blocks: [
        { kind: 'video', title: 'Propriétés algébriques : produit, quotient, puissance (2/4)', youtubeId: 'nei3-hTjJl4' },
        {
          kind: 'definition',
          label: 'Propriétés immédiates',
          items: [
            "Quatre égalités se lisent directement sur le principe d'équivalence fondamental (point [[#definir-logarithme]]). Elles " +
              'sont vraies pour toute base $a>0$, $a \\neq 1$, tout $x>0$ et tout $r \\in \\mathbb{R}$ :',
            '**(P1)** $\\log_a(1) = 0$ — car $a^0 = 1$.',
            '**(P2)** $\\log_a(a) = 1$ — car $a^1 = a$.',
            '**(P3)** $\\log_a(a^r) = r$ — logique : l\'exposant à donner à $a$ pour obtenir ' +
              '$a^r$, c\'est $r$ ! $\\log_a$ **défait** $\\exp_a$.',
            '**(P4)** $a^{\\log_a(x)} = x$ — pose $y = \\log_a(x)$ : le principe ' +
              'd\'équivalence donne directement $a^y = x$. $\\exp_a$ **défait** $\\log_a$.',
            "Retiens bien ces quatre propriétés. Tu t'appuieras dessus dans **toutes** les " +
              'démonstrations de ce chapitre, citées par leur numéro, (P1) à (P4).',
          ],
        },
        {
          kind: 'exemple',
          badge: 'calculer un logarithme',
          formula:
            'Calcule, sans calculatrice : $\\log_2(32)$, $\\log_3\\left(\\dfrac{1}{81}\\right)$, ' +
            '$\\log_4(8)$, $\\log_{1/2}(8)$ et $\\log(0{,}001)$.',
          steps: [
            { tag: 'écrire l\'argument comme une puissance de la base', text: '$32 = 2^5$ et $\\dfrac{1}{81} = 3^{-4}$' },
            { tag: 'une base qui n\'est pas « visible »', text: '$8 = 2^3 = \\left(4^{1/2}\\right)^3 = 4^{3/2}$ et $8 = 2^3 = \\left(\\dfrac{1}{2}\\right)^{-3}$' },
            { tag: 'puissance de 10', text: '$0{,}001 = 10^{-3}$' },
          ],
          result: {
            tag: 'résultat — lire l\'exposant (P3)',
            text:
              '$\\log_2(32) = 5$, $\\log_3\\left(\\dfrac{1}{81}\\right) = -4$, $\\log_4(8) = \\dfrac{3}{2}$, ' +
              '$\\log_{1/2}(8) = -3$, $\\log(0{,}001) = -3$.',
          },
        },
        { kind: 'subheading', text: 'Propriétés algébriques' },
        {
          kind: 'intuition',
          label: 'L\'astuce qui a rendu le log indispensable, avant les calculatrices',
          text:
            "Multiplier deux grands nombres à la main, c'est long et on se trompe vite. Additionner, " +
            'beaucoup moins. Or le logarithme **transforme une multiplication en addition** ' +
            '($\\log_a(xy)=\\log_a(x)+\\log_a(y)$, démontré juste en dessous). Pendant des siècles, ' +
            'avant les calculatrices, ingénieurs et savants ont utilisé des tables de logarithmes. ' +
            'Ils ont aussi utilisé la fameuse **règle à calcul**. Ainsi, ils remplaçaient des ' +
            'multiplications pénibles par de simples additions, bien plus rapides et plus sûres.',
        },
        {
          kind: 'methode',
          label: 'Propriétés algébriques',
          items: [
            'Pour toute base $a>0$, $a \\neq 1$, tous $x,y>0$ et tout $r \\in \\mathbb{R}$ :',
            '$\\log_a(xy) = \\log_a(x) + \\log_a(y) \\qquad \\log_a(x/y) = \\log_a(x) - \\log_a(y) ' +
              '\\qquad \\log_a(x^r) = r \\cdot \\log_a(x)$',
            'Avec les cas particuliers $\\log_a(1)=0$ et $\\log_a(a)=1$, vrais pour toute base $a>0$, ' +
              '$a \\neq 1$.',
            "Racine $n$-ième ($n \\geq 2$ entier) : c'est un cas particulier de la puissance avec $r " +
              '= 1/n$, puisque $\\sqrt[n]{x} = x^{1/n}$. On a $\\log_a\\!\\left(\\sqrt[n]{x}\\right) = ' +
              '\\dfrac{\\log_a(x)}{n}$ (par exemple $\\ln(\\sqrt{x}) = \\tfrac{1}{2}\\ln(x)$).',
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — logarithme d\'un produit',
          blocks: [
            {
              kind: 'para',
              text:
                'Prends $a>0$, $a \\neq 1$, et $x,y>0$. Toute la démonstration tient en une seule idée. ' +
                'Réécris $x$ et $y$ comme des **puissances de la base** $a$. Puis utilise les règles de ' +
                'calcul sur les exposants ([[6e-6h/fonctions-exponentielles#puissances-reelles]]).',
            },
            {
              kind: 'para',
              text:
                '**Étape 1.** Par **(P4)**, $x = a^{\\log_a(x)}$ et $y = a^{\\log_a(y)}$. ' +
                'Remplace $x$ et $y$ par ces écritures dans $\\log_a(xy)$ :',
            },
            {
              kind: 'para',
              text: '$\\log_a(xy) = \\log_a\\!\\left(a^{\\log_a(x)} \\cdot a^{\\log_a(y)}\\right)$',
            },
            {
              kind: 'para',
              text:
                "**Étape 2.** L'argument (le nombre dans la parenthèse du logarithme) est maintenant un " +
                'produit de deux puissances de même base $a$. La règle $a^p \\cdot a^q = a^{p+q}$ permet ' +
                "de n'en garder qu'une seule. On **additionne** les exposants :",
            },
            {
              kind: 'para',
              text: '$= \\log_a\\!\\left(a^{\\log_a(x) + \\log_a(y)}\\right)$',
            },
            {
              kind: 'para',
              text:
                "**Étape 3.** L'argument a maintenant la forme $a^r$, avec $r = \\log_a(x) + \\log_a(y)$. " +
                'Par **(P3)**, $\\log_a(a^r) = r$ :',
            },
            { kind: 'para', text: '$= \\log_a(x) + \\log_a(y) \\qquad \\blacksquare$' },
            {
              kind: 'para',
              text:
                "C'est bien la propriété annoncée : le logarithme **transforme un produit en somme**. " +
                "Tout se joue au passage de $\\cdot$ à $+$, à l'étape 2. Les étapes 1 et 3 servent " +
                "seulement à entrer dans l'écriture « puissance de $a$ », puis à en sortir.",
            },
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — logarithme d\'une puissance',
          blocks: [
            {
              kind: 'para',
              text:
                'Prends $a>0$, $a \\neq 1$, $x>0$ et $r \\in \\mathbb{R}$. On suit le même plan en trois ' +
                "étapes que pour le produit. Cette fois, on utilise la règle d'une puissance de " +
                'puissance.',
            },
            {
              kind: 'para',
              text:
                '**Étape 1.** Par **(P4)**, $x = a^{\\log_a(x)}$. Remplace $x$ par cette ' +
                'écriture dans $\\log_a(x^r)$ :',
            },
            {
              kind: 'para',
              text: '$\\log_a(x^r) = \\log_a\\!\\left(\\left(a^{\\log_a(x)}\\right)^r\\right)$',
            },
            {
              kind: 'para',
              text:
                '**Étape 2.** L\'argument est une puissance de puissance : par ' +
                '$(a^p)^r = a^{p \\cdot r}$, les deux exposants se **multiplient** :',
            },
            {
              kind: 'para',
              text: '$= \\log_a\\!\\left(a^{r \\cdot \\log_a(x)}\\right)$',
            },
            {
              kind: 'para',
              text:
                '**Étape 3.** L\'argument est de la forme $a^t$ avec $t = r \\cdot \\log_a(x)$. ' +
                'Par **(P3)**, $\\log_a(a^t) = t$ :',
            },
            { kind: 'para', text: '$= r \\cdot \\log_a(x) \\qquad \\blacksquare$' },
            {
              kind: 'para',
              text:
                "Le logarithme **transforme une puissance en produit** : l'exposant $r$ « descend » " +
                "devant le logarithme. Tu vas t'appuyer sur cette propriété au point [[#equations]], pour faire " +
                "sortir l'inconnue d'un exposant.",
            },
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — logarithme d\'un quotient',
          blocks: [
            {
              kind: 'para',
              text:
                'Prends $a>0$, $a \\neq 1$, et $x,y>0$. Le plan est exactement le même que pour le ' +
                "produit. Seule change la règle des puissances utilisée à l'étape 2.",
            },
            {
              kind: 'para',
              text:
                '**Étape 1.** Par **(P4)**, $x = a^{\\log_a(x)}$ et $y = a^{\\log_a(y)}$, d\'où :',
            },
            {
              kind: 'para',
              text:
                '$\\log_a\\!\\left(\\dfrac{x}{y}\\right) = ' +
                '\\log_a\\!\\left(\\dfrac{a^{\\log_a(x)}}{a^{\\log_a(y)}}\\right)$',
            },
            {
              kind: 'para',
              text:
                "**Étape 2.** L'argument est un quotient (une division) de deux puissances de même base " +
                '$a$. Par $a^p / a^q = a^{p-q}$, les exposants se **soustraient** :',
            },
            {
              kind: 'para',
              text: '$= \\log_a\\!\\left(a^{\\log_a(x) - \\log_a(y)}\\right)$',
            },
            {
              kind: 'para',
              text:
                '**Étape 3.** Par **(P3)** appliquée à $t = \\log_a(x) - \\log_a(y)$ :',
            },
            { kind: 'para', text: '$= \\log_a(x) - \\log_a(y) \\qquad \\blacksquare$' },
            {
              kind: 'para',
              text:
                'Tu aurais aussi pu trouver ce résultat avec les deux précédents, sans repartir de ' +
                '**(P4)** : $\\log_a(x/y) = \\log_a(x \\cdot y^{-1}) = \\log_a(x) + \\log_a(y^{-1})$ ' +
                "(logarithme d'un produit) $= \\log_a(x) + (-1) \\cdot \\log_a(y)$ (logarithme d'une " +
                'puissance, avec $r=-1$) $= \\log_a(x) - \\log_a(y)$.',
            },
          ],
        },
        {
          kind: 'exempleLibre',
          blocks: [
            {
              kind: 'para',
              text:
                '$\\log_2(8) - \\log_2(2) = \\log_2(8/2) = \\log_2(4) = \\log_2(2^2) = ' +
                '2 \\cdot \\log_2(2) = 2$ (car $\\log_2(2)=1$).',
            },
          ],
        },
        {
          kind: 'piege',
          text:
            "$\\log_a(x+y)$ **n'est pas** $\\log_a(x) + \\log_a(y)$, quelle que soit la base $a$. La " +
            "règle de l'addition concerne un **produit** $xy$, jamais une somme.",
        },
        {
          kind: 'exemple',
          badge: 'trouver des logarithmes à partir de deux autres',
          formula: R`On sait que $\log_a(2) \approx 0{,}431$ et $\log_a(3) \approx 0{,}683$. Sans connaître $a$, calcule $\log_a(6)$, $\log_a(18)$, $\log_a\left(\dfrac{2}{3}\right)$ et $\log_a\left(\sqrt{3}\right)$.`,
          steps: [
            { tag: 'produit', text: R`$\log_a(6) = \log_a(2 \cdot 3) = \log_a(2) + \log_a(3) \approx 1{,}11$` },
            { tag: 'produit et puissance', text: R`$\log_a(18) = \log_a\left(2 \cdot 3^2\right) = \log_a(2) + 2\log_a(3) \approx 1{,}80$` },
            { tag: 'quotient', text: R`$\log_a\left(\dfrac{2}{3}\right) = \log_a(2) - \log_a(3) \approx -0{,}25$` },
            { tag: 'une racine est une puissance 1⁄2', text: R`$\log_a\left(\sqrt{3}\right) = \dfrac{1}{2}\log_a(3) \approx 0{,}34$` },
          ],
          result: { tag: 'résultat', text: R`$\log_a(6) \approx 1{,}11$, $\log_a(18) \approx 1{,}80$, $\log_a\left(\dfrac{2}{3}\right) \approx -0{,}25$ et $\log_a\left(\sqrt{3}\right) \approx 0{,}34$.` },
        },
        { kind: 'subheading', text: 'Le logarithme décimal et les très grands nombres' },
        {
          kind: 'methode',
          label: 'Méthode — nombre de chiffres, écriture scientifique et comparaison',
          items: [
            'Un entier $N$ compte $k$ chiffres quand $10^{k-1} \\le N < 10^{k}$, autrement dit quand ' +
              '$k-1 \\le \\log(N) < k$. Le **nombre de chiffres** de $N$ est donc la **partie entière** ' +
              'de $\\log(N)$, **plus 1**.',
            'Pour $N = a^n$, trop grand pour la calculatrice, la règle de la puissance donne ' +
              "$\\log(a^n) = n\\log(a)$. Calcule ce produit d'un seul coup, sans arrondir $\\log(a)$ " +
              'avant.',
            'Si $\\log(N) = E + f$ avec $E$ entier et $0 \\le f < 1$, alors $N = 10^{f} \\times 10^{E}$ ' +
              "avec $1 \\le 10^{f} < 10$. C'est l'**écriture scientifique** de $N$. Le premier chiffre " +
              'de $N$ est celui de $10^{f}$.',
            'Pour **comparer** $a^n$ et $b^m$, compare $n\\log(a)$ et $m\\log(b)$. En effet, la ' +
              'fonction $\\log$ est strictement croissante.',
          ],
        },
        {
          kind: 'exemple',
          badge: 'nombre de chiffres de 2¹⁰⁰⁰',
          formula: 'Combien de chiffres compte $2^{1000}$ ? Par quel chiffre commence-t-il ?',
          steps: [
            { tag: 'propriété de la puissance', text: '$\\log\\left(2^{1000}\\right) = 1000\\log(2) \\approx 301{,}030$' },
            { tag: 'partie entière', text: '$301 \\le \\log\\left(2^{1000}\\right) < 302$, donc $10^{301} \\le 2^{1000} < 10^{302}$' },
            { tag: 'écriture scientifique', text: '$2^{1000} \\approx 10^{0{,}030} \\times 10^{301} \\approx 1{,}07 \\times 10^{301}$' },
          ],
          result: { tag: 'conclusion', text: '$2^{1000}$ compte $301 + 1 = 302$ chiffres et commence par 1.' },
        },
        {
          kind: 'piege',
          text:
            'N\'oublie pas le « + 1 » : $100 = 10^2$ compte **trois** chiffres, alors que ' +
            '$\\log(100) = 2$. Et la partie entière n\'est pas l\'arrondi : celle de $126{,}76$ est $126$.',
        },
        {
          kind: 'entrainement',
          title: 'Propriétés du logarithme',
          generatorId: '6gen13',
          description: [
            "Reconnais à chaque étape la propriété qui s'applique : produit, quotient, puissance, " +
              'racine ou changement de base. Puis applique-la pour décomposer une expression avec des ' +
              'logarithmes, étape par étape.',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 13. Propriétés du logarithme »',
        },
        {
          kind: 'entrainement',
          title: 'Grands nombres et logarithme décimal',
          generatorId: '6gen92',
          description: [
            'Le logarithme décimal pour des nombres trop grands pour la calculatrice. Nombre de ' +
              'chiffres de aⁿ, comparaison de deux grands nombres (avec ou sans calculatrice), ' +
              "écriture scientifique et premier chiffre. Temps de calcul d'un algorithme en 2ⁿ " +
              'opérations.',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 92. Grands nombres et logarithme décimal »',
        },
      ],
    },
    {
      id: 'changement-de-base',
      number: 5,
      title: R`Changer de base`,
      kicker: R`aˣ = b^(x·log_b a) et logₐ x = log_b x ⁄ log_b a ; encadrer et comparer sans calculatrice`,
      titreCourt: R`Changement de base`,
      partie: 'Calculer avec les logarithmes',
      essentiel: [
        R`Changement de base : $a^x = b^{x \cdot \log_b(a)}$ et $\log_a(x) = \dfrac{\log_b(x)}{\log_b(a)}$.`,
        R`Toutes les fonctions logarithmes sont des multiples les unes des autres : $\log_a = \dfrac{1}{\log_b(a)} \cdot \log_b$.`,
        R`Pour encadrer $\log_a(x)$ sans calculatrice, encadre $x$ entre deux puissances de $a$ qui se suivent.`,
      ],
      enTroisPhrases: [
        R`Le changement de base écrit un logarithme avec une autre base.`,
        R`$\log_a(x) = \dfrac{\log_b(x)}{\log_b(a)}$ : on divise par le logarithme de l'ancienne base.`,
        R`Pour comparer sans calculatrice, encadre chaque logarithme entre deux entiers.`,
      ],
      cartes: [
        { question: R`Complète : $a^x = b^{\ldots}$ et $\log_a(x) = \ldots$`, reponse: R`$a^x = b^{x \cdot \log_b(a)}$ et $\log_a(x) = \dfrac{\log_b(x)}{\log_b(a)}$.` },
        { question: R`Calcule $\log_2(10)$ avec la touche « log ».`, reponse: R`$\log_2(10) = \dfrac{\log(10)}{\log(2)} = \dfrac{1}{\log(2)} \approx 3{,}32$.` },
        { question: R`Sans calculatrice, compare $\log_2(10)$ et $\log_3(10)$.`, reponse: R`$3 < \log_2(10) < 4$ et $2 < \log_3(10) < 3$, donc $\log_3(10) < \log_2(10)$.` },
      ],
      origineCartes: [null, null, null],
      utilise: [
        { cible: '6e-6h/fonctions-exponentielles#puissances-reelles', poids: 'indispensable', rappel: 'Pour $a>0$ : $a^p \\cdot a^q = a^{p+q}$, $\\dfrac{a^p}{a^q} = a^{p-q}$, $(a^p)^r = a^{pr}$, pour tous exposants réels ; $a^x$ est toujours strictement positif.' },
      ],
      origineBlocs: ['proprietes:2', 'proprietes:32', null, 'proprietes:33', 'proprietes:34', 'proprietes:35', 'proprietes:36', 'proprietes:37', 'proprietes:38', null, 'proprietes:39', 'proprietes:40', 'proprietes:41', 'proprietes:42', 'proprietes:43', 'proprietes:44', 'proprietes:62'],
      blocks: [
        { kind: 'video', title: 'Changement de base (3/4)', youtubeId: 'tXCMV-nBNVk' },
        { kind: 'subheading', text: 'Changement de base' },
        {
          kind: 'para',
          text: R`Changer de base est souvent utile. On s'en sert pour simplifier un calcul. On s'en sert aussi pour passer à une base de la calculatrice : 10 (touche « log ») ou $e$ (touche « ln »).`,
        },
        {
          kind: 'definition',
          label: 'Changement de base — pour les exponentielles',
          items: [
            'Pour deux bases $a,b>0$, $a \\neq 1$, $b \\neq 1$, et tout $x$ réel : ' +
              '$a^x = b^{\\,x \\cdot \\log_b(a)}$.',
            "Autrement dit : **toute** exponentielle peut se réécrire dans **n'importe quelle** " +
              "autre base. Il suffit de multiplier l'exposant par le nombre fixe $\\log_b(a)$.",
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — changement de base pour les exponentielles',
          blocks: [
            {
              kind: 'para',
              text: 'Prends $a,b>0$ avec $a \\neq 1$ et $b \\neq 1$, et $x$ un réel au choix.',
            },
            {
              kind: 'para',
              text:
                "**Étape 1.** Réécris d'abord la **base** $a$ comme une puissance de $b$. Comme $a>0$, " +
                'la propriété **(P4)** en base $b$ donne $a = b^{\\log_b(a)}$. Élève les deux côtés à la ' +
                'puissance $x$ :',
            },
            {
              kind: 'para',
              text: '$a^x = \\left(b^{\\log_b(a)}\\right)^{x}$',
            },
            {
              kind: 'para',
              text:
                '**Étape 2.** Le côté droit est une puissance de puissance. Par $(b^p)^x = b^{p \\cdot ' +
                'x}$, les exposants se multiplient :',
            },
            { kind: 'para', text: '$= b^{\\,x \\cdot \\log_b(a)} \\qquad \\blacksquare$' },
            {
              kind: 'para',
              text:
                'Sur le graphique : passer de $\\exp_b$ à $\\exp_a$ revient à **diviser toutes les ' +
                'abscisses par** $\\log_b(a)$. En effet, $a^x = b^{x \\cdot \\log_b(a)}$. La valeur que ' +
                "$\\exp_a$ atteint en $x$, $\\exp_b$ ne l'atteint qu'en $x \\cdot \\log_b(a)$.",
            },
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'curvePlot',
            curves: [
              { fn: (x) => Math.pow(2, x), tone: 'accent', xMax: 1.85 },
              { fn: (x) => Math.pow(3, x), tone: 'good', xMax: 1.18 },
            ],
            xMin: -2,
            xMax: 2.4,
            xTicks: [],
            fixedYRange: { min: -0.5, max: 3.6 },
            textLabels: [
              { x: -1.95, y: 3.2, text: 'g(x) = 3ˣ', tone: 'good', anchor: 'start' },
              { x: -1.95, y: 2.5, text: 'f(x) = 2ˣ', tone: 'accent', anchor: 'start' },
            ],
            points: [
              { x: 1, y: 3, label: '(1;3)', tone: 'good', labelPos: 'left' },
              { x: Math.log(3) / Math.log(2), y: 3, label: '(log₂3;3)', tone: 'accent', labelPos: 'below' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption:
              'Changement de base en action : $3^x = 2^{x\\log_2 3}$. La hauteur 3 est atteinte par ' +
              "$3^x$ dès x=1. Elle n'est atteinte par $2^x$ qu'en $x=\\log_2 3 \\approx 1{,}58$. Le " +
              "graphique de $3^x$ s'obtient donc à partir de celui de $2^x$ en divisant toutes les " +
              'abscisses par log₂3 (soit ≈ ×0,63).',
          },
        },
        {
          kind: 'definition',
          label: 'Changement de base — pour les logarithmes',
          items: [
            'Pour deux bases $a,b>0$, $a \\neq 1$, $b \\neq 1$, tout logarithme de base $a$ peut ' +
              "s'écrire avec n'importe quelle autre base $b$ : $\\log_a(x) = " +
              '\\dfrac{\\log_b(x)}{\\log_b(a)}$ pour tout $x>0$.',
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — changement de base pour les logarithmes',
          blocks: [
            {
              kind: 'para',
              text:
                'Prends $a,b>0$ avec $a \\neq 1$ et $b \\neq 1$, et $x>0$. **Pose** $y = \\log_a(x)$. ' +
                'Démontrer la formule revient alors à calculer $y$ avec des logarithmes de base $b$ ' +
                "seulement. Voici la suite d'égalités équivalentes, une idée par ligne.",
            },
            {
              kind: 'para',
              text:
                '**Étape 1.** $y = \\log_a(x)$ signifie exactement, par le principe ' +
                'd\'équivalence fondamental :',
            },
            { kind: 'para', text: '$a^{y} = x$' },
            {
              kind: 'para',
              text:
                '**Étape 2.** Applique au côté gauche le changement de base des exponentielles, démontré ' +
                'ci-dessus, $a^{y} = b^{\\,y \\cdot \\log_b(a)}$ :',
            },
            { kind: 'para', text: '$b^{\\,y \\cdot \\log_b(a)} = x$' },
            {
              kind: 'para',
              text:
                '**Étape 3.** Cette égalité a la forme $b^{\\,\\square} = x$. Utilise le principe ' +
                "d'équivalence fondamental, **cette fois en base** $b$. L'exposant $\\square$ est " +
                'exactement $\\log_b(x)$ :',
            },
            { kind: 'para', text: '$y \\cdot \\log_b(a) = \\log_b(x)$' },
            {
              kind: 'para',
              text:
                '**Étape 4.** Enfin, $\\log_b(a) \\neq 0$. En effet, par **(P1)**, $\\log_b$ ne vaut 0 ' +
                "qu'en 1, et $a \\neq 1$ au départ. Tu peux donc diviser les deux côtés par $\\log_b(a)$ :",
            },
            { kind: 'para', text: '$y = \\dfrac{\\log_b(x)}{\\log_b(a)}$' },
            {
              kind: 'para',
              text:
                'Comme $y = \\log_a(x)$ par construction, tu conclus $\\log_a(x) = ' +
                '\\dfrac{\\log_b(x)}{\\log_b(a)}$. $\\qquad \\blacksquare$',
            },
            {
              kind: 'para',
              text:
                'Conséquence importante : $\\log_b(a)$ est une **constante**, un nombre fixe qui ne ' +
                "dépend pas de $x$. L'égalité se lit donc $\\log_a = \\dfrac{1}{\\log_b(a)} \\cdot \\log_b$. " +
                'Toutes les fonctions logarithmes, quelle que soit leur base, sont des **multiples** les ' +
                'unes des autres.',
            },
            {
              kind: 'para',
              text:
                "Dans l'autre sens, c'est vrai aussi : tout multiple non nul $k \\cdot \\log_b$ est encore " +
                'une fonction logarithme. Il suffit de choisir la base $a$ telle que $k = ' +
                '\\dfrac{1}{\\log_b(a)}$. Autrement dit, $\\log_b(a) = \\dfrac{1}{k}$, donc $a = b^{1/k}$. ' +
                "C'est bien un réel plus grand que 0 et différent de 1 dès que $k \\neq 0$.",
            },
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'curvePlot',
            curves: [
              { fn: (x) => Math.log(x) / Math.log(2), tone: 'good', xMin: 0.15 },
              { fn: (x) => Math.log(x), tone: 'accent', xMin: 0.09 },
              { fn: (x) => Math.log10(x), tone: 'bad', xMin: 0.004 },
              { fn: (x) => Math.log(x) / Math.log(0.5), tone: 'faint', xMin: 0.15 },
            ],
            xMin: -0.5,
            xMax: 4,
            xTicks: [2, 3],
            fixedYRange: { min: -2.4, max: 2.4 },
            textLabels: [
              { x: 3.2, y: 1.95, text: 'log₂', tone: 'good', anchor: 'start' },
              { x: 3.2, y: 1.3, text: 'ln', tone: 'accent', anchor: 'start' },
              { x: 3.2, y: 0.18, text: 'log', tone: 'bad', anchor: 'start' },
              { x: 2.35, y: -2.1, text: 'log₀,₅', tone: 'faint', anchor: 'start' },
            ],
            points: [{ x: 1, y: 0, label: '(1;0)', tone: 'accent', labelPos: 'below' }],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption:
              'Quatre fonctions logarithmes (bases 2, e, 10 et 0,5) sur les mêmes axes. Elles passent ' +
              'toutes par (1;0). Elles sont toutes multiples les unes des autres : en chaque x, leurs ' +
              'ordonnées sont proportionnelles. Prends le cas de $\\log_{0{,}5}$ : son coefficient vaut ' +
              "$\\dfrac{1}{\\ln(0{,}5)} < 0$. Ce coefficient négatif retourne la courbe autour de l'axe " +
              'des abscisses.',
          },
        },
        {
          kind: 'exemple',
          badge: 'un logarithme comme multiple d’un autre',
          formula: R`Écris $\log_8(x)$ comme un multiple de $\log_2(x)$. Puis trouve la base $a$ telle que $5\log_3(x) = \log_a(x)$ pour tout $x>0$.`,
          steps: [
            { tag: 'changement de base vers la base 2', text: R`$\log_8(x) = \dfrac{\log_2(x)}{\log_2(8)} = \dfrac{\log_2(x)}{3}$` },
            { tag: 'le coefficient vaut 1 sur log₃(a)', text: R`$\log_a(x) = \dfrac{1}{\log_3(a)} \cdot \log_3(x)$ : il faut $\dfrac{1}{\log_3(a)} = 5$, soit $\log_3(a) = \dfrac{1}{5}$` },
            { tag: 'principe d’équivalence', text: R`$a = 3^{1/5} = \sqrt[5]{3} \approx 1{,}25$` },
          ],
          result: { tag: 'résultat', text: R`$\log_8 = \dfrac{1}{3} \cdot \log_2$ et $5\log_3 = \log_{\sqrt[5]{3}}$ : chaque multiple non nul d'un logarithme est encore un logarithme.` },
        },
        {
          kind: 'historique',
          titre: 'Un simple choix de base, devenu la norme mondiale',
          text:
            "En 1615, l'Anglais **Henry Briggs** voyage jusqu'en Écosse pour rencontrer Napier. Les " +
            "deux hommes se mettent d'accord sur un grand progrès. Les tables de Napier " +
            "n'utilisaient pas la base 10, ce qui compliquait les calculs pratiques. Briggs propose " +
            "de tout recalculer avec la base 10. C'est le **logarithme décimal**, noté $\\log$ (ou « " +
            'logarithme vulgaire »), visible dans le graphique ci-dessus. En 1624, il publie une ' +
            'table de logarithmes décimaux de 30 000 nombres. Chaque nombre est calculé à 14 ' +
            "décimales près, entièrement à la main. La base 10 a été choisie parce qu'elle est " +
            'pratique, pas pour une raison mathématique profonde. Elle reste la plus utilisée ' +
            "aujourd'hui, sauf en sciences (où $e$ domine) et en informatique (où 2 domine).",
          image: {
            src: '/images/historique/briggs.jpg',
            alt: 'Portrait de Henry Briggs',
            caption: "Henry Briggs (1561–1630), portrait d'époque, inventeur du logarithme décimal.",
          },
        },
        { kind: 'subheading', text: 'Encadrer et comparer des logarithmes sans calculatrice' },
        {
          kind: 'para',
          text:
            'On note simplement $\\log$ le logarithme décimal, de base 10 : $\\log(10^k) = k$. Sans ' +
            'calculatrice, on ne connaît exactement que les logarithmes des puissances de la base. ' +
            "Mais cela suffit pour **situer** n'importe quel logarithme. On utilise le sens de " +
            'variation de $\\log_a$ : strictement croissante si $a>1$, strictement décroissante si ' +
            '$0<a<1$.',
        },
        {
          kind: 'methode',
          label: 'Encadrer un logarithme entre deux entiers consécutifs',
          items: [
            "Encadre l'argument entre deux puissances de la base qui se suivent : $a^k < x < a^{k+1}$.",
            "Applique $\\log_a$ aux trois parties de l'encadrement. Si $a>1$, l'ordre est gardé : $k " +
              '< \\log_a(x) < k+1$ par (P3). Si $0<a<1$, $\\log_a$ est décroissante : les inégalités ' +
              '**changent de sens**.',
            'Pour comparer deux logarithmes, encadre-les. Si les encadrements sont séparés, ils ' +
              "suffisent. S'ils sont les mêmes, ramène les deux logarithmes à une même base par le " +
              'changement de base. Puis compare les arguments.',
          ],
        },
        {
          kind: 'exemple',
          badge: 'encadrer et comparer des logarithmes',
          formula:
            'Sans calculatrice, compare $\\log_2(10)$ et $\\log_3(10)$, puis $\\log_4(10)$ et ' +
            '$\\log_2(3)$.',
          steps: [
            { tag: 'encadrer par des puissances', text: '$2^3 = 8 < 10 < 16 = 2^4$ donc $3 < \\log_2(10) < 4$ ; $3^2 = 9 < 10 < 27 = 3^3$ donc $2 < \\log_3(10) < 3$' },
            { tag: 'les encadrements se séparent', text: '$\\log_3(10) < 3 < \\log_2(10)$' },
            { tag: 'encadrements identiques', text: '$1 < \\log_4(10) < 2$ et $1 < \\log_2(3) < 2$ : il faut un autre argument' },
            { tag: 'changement de base vers la base 2', text: '$\\log_4(10) = \\dfrac{\\log_2(10)}{\\log_2(4)} = \\dfrac{\\log_2(10)}{2}$ et $\\log_2(3) = \\dfrac{2\\log_2(3)}{2} = \\dfrac{\\log_2(9)}{2}$' },
          ],
          result: {
            tag: 'résultat — log₂ est croissante et 10 > 9',
            text: '$\\log_3(10) < \\log_2(10)$ et $\\log_4(10) > \\log_2(3)$.',
          },
        },
        {
          kind: 'exemple',
          badge: 'valeur approchée par le changement de base',
          formula: 'Sachant que $\\log(2) \\approx 0{,}301$ et $\\log(3) \\approx 0{,}477$, calcule sans calculatrice une valeur approchée de $\\log_6(12)$, arrondie au centième.',
          steps: [
            { tag: 'changement de base', text: '$\\log_6(12) = \\dfrac{\\log(12)}{\\log(6)}$' },
            { tag: 'propriétés du produit et de la puissance', text: '$\\log(12) = 2\\log(2) + \\log(3) \\approx 1{,}079$ et $\\log(6) = \\log(2) + \\log(3) \\approx 0{,}778$' },
          ],
          result: { tag: 'résultat', text: '$\\log_6(12) \\approx \\dfrac{1{,}079}{0{,}778} \\approx 1{,}39$' },
        },
        {
          kind: 'entrainement',
          title: 'Comparer et encadrer des logarithmes sans calculatrice',
          generatorId: '6gen86',
          description: [
            'Encadre un logarithme entre deux entiers qui se suivent, grâce aux puissances de la ' +
              "base. Compare deux logarithmes de bases différentes. Range des nombres dans l'ordre " +
              'croissant. Calcule une valeur approchée par le changement de base. Le tout sans ' +
              'calculatrice.',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 86. Comparer et encadrer des logarithmes sans calculatrice »',
        },
      ],
    },
    {
      id: 'logarithme-neperien',
      number: 6,
      title: R`Le logarithme népérien ln`,
      kicker: R`ln = logₑ, points (1 ; 0) et (e ; 1), mêmes propriétés que tout logarithme, logₐ = ln ⁄ ln a`,
      titreCourt: R`Logarithme népérien`,
      partie: 'Calculer avec les logarithmes',
      essentiel: [
        R`$\ln = \log_e$ : $\ln(x) = y \iff e^y = x$. Son graphique passe par $(1\,;0)$ et $(e\,;1)$.`,
        R`$\ln$ a toutes les propriétés des logarithmes, et $\log_a(x) = \dfrac{\ln(x)}{\ln(a)}$.`,
        R`$\ln\left(x^2\right) = 2\ln|x|$ pour $x \neq 0$ : regrouper ou séparer des logarithmes peut changer le domaine.`,
      ],
      enTroisPhrases: [
        R`Le logarithme népérien $\ln$ est le logarithme de base $e$.`,
        R`Il a toutes les propriétés des logarithmes : $\ln(xy) = \ln(x) + \ln(y)$.`,
        R`Tout logarithme s'écrit avec $\ln$ : $\log_a(x) = \dfrac{\ln(x)}{\ln(a)}$.`,
      ],
      cartes: [
        { question: R`Que valent $\ln(1)$, $\ln(e)$ et $\ln\left(e^5\right)$ ?`, reponse: R`$0$, $1$ et $5$.` },
        { question: 'Écris $2\\ln(3) - \\ln(6) + \\ln(4)$ en un seul logarithme.', reponse: '$\\ln\\left(\\dfrac{9\\times4}{6}\\right) = \\ln(6)$.' },
        { question: '$\\ln\\left(x^2\\right) = 2\\ln(x)$ : est-ce toujours vrai ?', reponse: 'Seulement si $x > 0$. Pour tout $x \\neq 0$, $\\ln\\left(x^2\\right) = 2\\ln|x|$.' },
        { question: R`Comment montre-t-on que $\ln = \log_e$ ?`, reponse: R`On dérive $a^x$ de deux façons : $a^x \cdot \log_e(a) = a^x \cdot \ln(a)$, donc $\log_e(a) = \ln(a)$.` },
      ],
      origineCartes: [null, 'proprietes:1', 'proprietes:2', null],
      utilise: [
        { cible: '6e-6h/fonctions-exponentielles#deriver-exponentielle', poids: 'indispensable', rappel: '$(a^x)\' = \\ln(a) \\cdot a^x$ ; comme $\\ln(e) = 1$, $(e^x)\' = e^x$. Exposant composé : $\\left(a^{f(x)}\\right)\' = f\'(x) \\cdot a^{f(x)} \\cdot \\ln(a)$. $\\ln(a)$ est, par définition, la pente de la tangente à la courbe de $a^x$ en $(0\\,;1)$ : positif si $a > 1$ (croissante), négatif si $0 < a < 1$ (décroissante).' },
      ],
      origineBlocs: ['proprietes:3', 'proprietes:45', 'proprietes:46', 'proprietes:47', 'proprietes:48', 'proprietes:49', null, null, 'proprietes:29', 'proprietes:30', 'proprietes:31', 'proprietes:51'],
      blocks: [
        { kind: 'video', title: 'Le logarithme népérien ln = log_e (4/4)', youtubeId: 's1JTV94t6D8' },
        { kind: 'subheading', text: 'Le logarithme népérien' },
        {
          kind: 'astuce',
          label: 'Le logarithme népérien : le cas particulier a = e',
          text:
            "Le nombre $e$ est la seule base pour laquelle $\\exp_a' = \\exp_a$ (voir " +
            '[[6e-6h/fonctions-exponentielles#deriver-exponentielle]]). Il donne un logarithme très important : ' +
            '$\\log_e$, la fonction réciproque de $\\exp$. Le **logarithme népérien** $\\ln$, lui, est ' +
            "arrivé par un tout autre chemin ([[6e-6h/fonctions-exponentielles#deriver-exponentielle]]). C'est le " +
            "nombre qui apparaît dans la dérivée $(a^x)' = a^x \\cdot \\ln(a)$. Ces deux fonctions, " +
            "définies chacune de leur côté, sont en fait **la même**. C'est ce que dit le théorème " +
            'démontré juste après. Tu notes donc $\\ln$ plutôt que $\\log_e$. Le changement de base ' +
            '(point [[#changement-de-base]]), avec $b=e$, écrit alors **tout** logarithme avec $\\ln$ seulement : ' +
            "$\\log_a(x) = \\dfrac{\\ln(x)}{\\ln(a)}$. C'est pour cela que $\\ln$ est si pratique : une " +
            "calculatrice n'a souvent qu'une touche $\\ln$. Pour obtenir $\\log_2(10)$, par exemple, " +
            'tu calcules $\\ln(10)/\\ln(2) \\approx 3{,}32$.',
        },
        {
          kind: 'definition',
          label: 'Identification du logarithme népérien avec le logarithme de base e',
          items: ['Pour tout $a>0$ : $\\ln(a) = \\log_e(a)$.'],
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — pourquoi ln est exactement logₑ',
          blocks: [
            {
              kind: 'para',
              text:
                "Prends $a>0$, $a \\neq 1$. L'idée : **calculer la dérivée de** $\\exp_a$ **de deux façons " +
                'différentes**. Puis comparer les deux résultats.',
            },
            {
              kind: 'para',
              text:
                '**Premier calcul** : avec le changement de base. Le théorème démontré au point [[#changement-de-base]], avec ' +
                '$b=e$, donne $a^x = e^{\\,x \\cdot \\log_e(a)}$. Dérive cette écriture :',
            },
            {
              kind: 'para',
              text: '$(a^x)\' = \\left(e^{\\,x \\cdot \\log_e(a)}\\right)\'$ — changement de base',
            },
            {
              kind: 'para',
              text:
                "$= e^{\\,x \\cdot \\log_e(a)} \\cdot \\left(x \\cdot \\log_e(a)\\right)'$ — règle de la chaîne " +
                "(dérivée d'une fonction dans une fonction), et $\\exp' = \\exp$ " +
                '([[6e-6h/fonctions-exponentielles#deriver-exponentielle]])',
            },
            {
              kind: 'para',
              text:
                '$= e^{\\,x \\cdot \\log_e(a)} \\cdot \\log_e(a)$ — dérivée d\'une fonction du ' +
                'premier degré : $\\log_e(a)$ est une **constante**, donc ' +
                '$(x \\cdot \\log_e(a))\' = \\log_e(a)$',
            },
            {
              kind: 'para',
              text:
                '$= a^x \\cdot \\log_e(a)$ — on revient à la base $a$ par le même changement de base, dans ' +
                "l'autre sens",
            },
            {
              kind: 'para',
              text:
                '**Deuxième calcul** : la formule déjà connue. Le cours sur les exponentielles ' +
                '([[6e-6h/fonctions-exponentielles#deriver-exponentielle]]) donne directement, pour toute base $a>0$ : ' +
                "$(a^x)' = a^x \\cdot \\ln(a)$.",
            },
            {
              kind: 'para',
              text:
                '**Comparaison.** Les deux calculs donnent la dérivée de la même fonction. Donc, pour ' +
                'tout $x$ réel : $a^x \\cdot \\log_e(a) = a^x \\cdot \\ln(a)$. Comme $a^x > 0$ (jamais nul), ' +
                'tu peux diviser les deux côtés par $a^x$ :',
            },
            { kind: 'para', text: '$\\log_e(a) = \\ln(a) \\qquad \\blacksquare$' },
            {
              kind: 'para',
              text:
                'Le cas $a=1$ se vérifie à part, sans calcul : $\\ln(1)=0$ et $\\log_e(1)=0$ par **(P1)**. ' +
                "L'égalité est donc vraie pour tout $a>0$.",
            },
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'curvePlot',
            curves: [
              { fn: (x) => x, tone: 'faint' },
              { fn: Math.exp, tone: 'good', xMax: 1.5 },
              { fn: Math.log, tone: 'accent', xMin: 0.09 },
            ],
            xMin: -1.6,
            xMax: 4,
            xTicks: [],
            fixedYRange: { min: -2.5, max: 4 },
            textLabels: [
              { x: 1.35, y: 3.55, text: 'exp', tone: 'good', anchor: 'start' },
              { x: 2.75, y: 3.35, text: 'y=x', tone: 'faint', anchor: 'start' },
              { x: 3.45, y: 0.72, text: 'ln', tone: 'accent', anchor: 'start' },
            ],
            points: [
              { x: 0, y: 1, label: '(0;1)', tone: 'good', labelPos: 'left' },
              { x: 1, y: E, label: '(1;e)', tone: 'good', labelPos: 'above' },
              { x: 1, y: 0, label: '(1;0)', tone: 'accent', labelPos: 'below' },
              { x: E, y: 1, label: '(e;1)', tone: 'accent', labelPos: 'right' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption:
              'Le cas particulier a=e : exp et ln, symétriques par rapport à y=x. Les points ' +
              'remarquables se répondent deux à deux. (0;1) et (1;e) sur exp deviennent (1;0) et (e;1) ' +
              'sur ln : les coordonnées sont échangées.',
          },
        },
        {
          kind: 'definition',
          label: 'Le graphique de ln',
          items: [
            R`$\text{dom}\ \ln = \mathbb{R}_0^+$ et $\text{im}\ \ln = \mathbb{R}$. Comme $e \approx 2{,}718 > 1$, la fonction $\ln$ est strictement croissante. Sa concavité est tournée vers le bas.`,
            R`Deux points à retenir : $(1\,;0)$, car $\ln(1) = 0$, et $(e\,;1)$, car $\ln(e) = 1$.`,
            R`L'axe $Oy$ est asymptote verticale ($x = 0$). Il n'y a aucune autre asymptote : $\ln(x)$ tend vers $+\infty$ en $+\infty$, très lentement.`,
          ],
        },
        {
          kind: 'methode',
          label: 'Les propriétés de ln',
          items: [
            R`Puisque $\ln = \log_e$, toutes les propriétés des logarithmes valent pour $\ln$. Pour tous $x,y>0$ et tout réel $r$ :`,
            R`$\ln(1) = 0 \qquad \ln(e) = 1 \qquad \ln(e^r) = r \qquad e^{\ln(x)} = x$`,
            R`$\ln(xy) = \ln(x) + \ln(y) \qquad \ln\left(\dfrac{x}{y}\right) = \ln(x) - \ln(y) \qquad \ln(x^r) = r \cdot \ln(x)$`,
            R`Pour toute base $a>0$, $a \neq 1$ : $\log_a(x) = \dfrac{\ln(x)}{\ln(a)}$. Chaque fonction logarithme est donc un multiple de $\ln$ : $\log_a = \dfrac{1}{\ln(a)} \cdot \ln$.`,
          ],
        },
        {
          kind: 'exemple',
          badge: 'développer un logarithme',
          formula: 'Développe $\\ln\\left(\\dfrac{x^3\\sqrt{y}}{z^2}\\right)$, pour $x,y,z>0$.',
          steps: [
            { tag: 'quotient', text: '$\\ln\\left(\\dfrac{x^3\\sqrt{y}}{z^2}\\right) = \\ln\\left(x^3\\sqrt{y}\\right) - \\ln\\left(z^2\\right)$' },
            { tag: 'produit', text: '$= \\ln\\left(x^3\\right) + \\ln\\left(\\sqrt{y}\\right) - \\ln\\left(z^2\\right)$' },
          ],
          result: { tag: 'puissance et racine', text: '$= 3\\ln(x) + \\dfrac{1}{2}\\ln(y) - 2\\ln(z)$' },
        },
        {
          kind: 'exemple',
          badge: 'réduire en un seul logarithme',
          formula: 'Écris $2\\ln(3) - \\ln(6) + \\ln(4)$ sous la forme d\'un seul logarithme.',
          steps: [
            { tag: 'faire rentrer les coefficients (puissance)', text: '$2\\ln(3) = \\ln\\left(3^2\\right) = \\ln(9)$' },
            { tag: 'regrouper (produit et quotient)', text: '$\\ln(9) - \\ln(6) + \\ln(4) = \\ln\\left(\\dfrac{9\\times4}{6}\\right)$' },
          ],
          result: { tag: 'résultat', text: '$2\\ln(3) - \\ln(6) + \\ln(4) = \\ln(6)$' },
        },
        {
          kind: 'attention',
          label: 'Attention — les propriétés supposent des arguments strictement positifs',
          text:
            "$\\ln\\left(x^2\\right) = 2\\ln(x)$ n'est vrai que si $x > 0$. Or $\\ln\\left(x^2\\right)$ " +
            'existe pour tout $x \\neq 0$. La bonne écriture est donc $\\ln\\left(x^2\\right) = 2\\ln|x|$ ' +
            '(avec la valeur absolue : le nombre sans son signe). De même, $\\ln\\big(x(x-3)\\big)$ ' +
            "existe si $x < 0$ ou $x > 3$. Mais $\\ln(x) + \\ln(x-3)$ n'existe que si $x > 3$. " +
            "Regrouper ou séparer des logarithmes peut donc **changer le domaine**. C'est de là que " +
            'viennent les fausses solutions du point [[#equations]].',
        },
        {
          kind: 'application',
          titre: 'Mesurer l\'information en bits avec le logarithme en base 2',
          image: {
            src: '/images/application/punchcard.png',
            alt: 'Carte perforée, chaque trou codant un bit d\'information',
            caption: 'Une carte perforée : chaque position codait un bit (trou ou pas de trou), l\'unité même que log₂(N) permet de compter. Domaine public.',
          },
          illustrations: [
            {
              kind: 'vectorPlane',
              xMin: -0.3,
              xMax: 7.5,
              yMin: -0.8,
              yMax: 3.8,
              vectors: [
                { from: { x: 0, y: 3 }, to: { x: 7, y: 3 }, tone: 'accent', arrow: false },
                { from: { x: 4, y: 2 }, to: { x: 7, y: 2 }, tone: 'accent', arrow: false },
                { from: { x: 6, y: 1 }, to: { x: 7, y: 1 }, tone: 'accent', arrow: false },
              ],
              points: [
                { x: 7, y: 0, label: 'trouvé !', tone: 'good', labelPos: 'below' },
                { x: 0, y: 3.35, label: '8 possibilités', tone: 'accent', labelPos: 'right', node: false },
                { x: 0, y: 2.35, label: '4 restantes — question 1', tone: 'accent', labelPos: 'right', node: false },
                { x: 0, y: 1.35, label: '2 restantes — question 2', tone: 'accent', labelPos: 'right', node: false },
              ],
              caption:
                "Deviner un chiffre parmi 8 (0 à 7) en demandant à chaque fois « c'est dans la moitié " +
                'haute ou basse ? ». 3 questions suffisent toujours : exactement log₂(8) = 3 bits.',
            },
          ],
          text:
            "En informatique, on mesure en bits l'information qu'il faut pour distinguer N " +
            'possibilités égales. Cette mesure vaut $\\log_2(N)$. Le changement de base que tu viens ' +
            'de voir sert donc tout le temps : $\\log_2(N) = \\dfrac{\\ln(N)}{\\ln(2)}$. Par exemple, ' +
            "pour coder un chiffre parmi 8 possibilités (0 à 7), il faut $\\log_2(8)=3$ bits. C'est " +
            'exactement le nombre de questions « oui/non » pour deviner le bon chiffre par ' +
            'dichotomie. La dichotomie consiste à diviser à chaque fois par 2 les possibilités qui ' +
            "restent. L'ingénieur **Claude Shannon** a mis cette idée en forme en 1948, dans sa " +
            "théorie de l'information. Elle est à la base de toute l'informatique moderne. On " +
            "l'utilise pour réduire la taille des fichiers et corriger les erreurs dans les codes. " +
            'Elle sert aussi à choisir la taille des mots mémoire des ordinateurs.',
          domaines: ['Informatique', 'Théorie de l\'information'],
        },
      ],
    },
    {
      id: 'equations',
      number: 7,
      title: 'Résoudre une équation exponentielle ou logarithmique',
      kicker: 'appliquer logₐ ou expₐ aux deux côtés',
      titreCourt: 'Résoudre une équation',
      partie: 'Résoudre des équations et des inéquations',
      essentiel: [
        '$a^x = b$ (avec $b>0$) donne $x = \\log_a(b) = \\dfrac{\\ln(b)}{\\ln(a)}$. $\\log_a(u) = b$ ' +
          'donne $u = a^b$.',
        "D'abord la CE (condition d'existence) : chaque argument de logarithme de l'équation " +
          '**de départ** doit être plus grand que 0. $\\log_a(x) = \\log_a(y) \\iff x = y$. Puis on ' +
          'rejette les solutions hors CE.',
        'Regrouper des logarithmes peut changer le domaine et créer une solution parasite (une ' +
          "fausse solution). Avec $t = \\log_a(x)$, aucune racine t n'est à rejeter.",
      ],
      enTroisPhrases: [
        'On résout des équations avec une exponentielle ou un logarithme.',
        '$a^x = b$ donne $x = \\dfrac{\\ln(b)}{\\ln(a)}$ ; $\\log_a(u) = b$ donne $u = a^b$.',
        'Pose d\'abord la CE : chaque argument d\'un logarithme doit être $> 0$.',
      ],
      cartes: [
        { question: 'Résous $3^x = 20$.', reponse: '$x = \\log_3(20) = \\dfrac{\\ln(20)}{\\ln(3)} \\approx 2{,}727$.' },
        { question: 'Résous $\\ln(2x-1) = 3$.', reponse: '$2x - 1 = e^3$, donc $x = \\dfrac{e^3+1}{2} \\approx 10{,}54$.' },
        { question: 'Résous $\\log_2(x) + \\log_2(x-2) = 3$.', reponse: 'CE : $x > 2$. $x(x-2) = 8$ donne 4 ou −2. On rejette −2 : $S = \\{4\\}$.' },
        { question: 'Résous $(\\ln(x))^2 - \\ln(x) - 2 = 0$.', reponse: 'Avec $t = \\ln(x)$ : $t = 2$ ou $t = -1$, donc $x = e^2$ ou $x = e^{-1}$.' },
        { question: R`Résous $\log_x(27) = \dfrac{3}{2}$.`, reponse: R`$x>0$ et $x \neq 1$ ; $x^{3/2} = 27$ donne $x = 9$.` },
      ],
      utilise: [
        { cible: '6e-6h/fonctions-exponentielles#equations', poids: 'utile', rappel: 'Même base : $a^x = a^y \\iff x = y$ (pour $a > 0$, $a \\neq 1$), car une exponentielle est injective. Substitution : si $a^x$ et son carré apparaissent, pose $t = a^x$ ; rejette toute racine $t \\le 0$.' },
      ],
      blocks: [
        { kind: 'video', title: 'Résoudre une équation exponentielle ou logarithmique', youtubeId: 'X26gAVNimiU' },
        {
          kind: 'para',
          text:
            'Tu sais déjà résoudre en rendant les bases égales ' +
            "([[6e-6h/fonctions-exponentielles#equations]]). Deux nouvelles techniques s'ajoutent. " +
            'Pour une équation exponentielle de base $a$, applique $\\log_a$ aux deux côtés. Pour une ' +
            'équation logarithmique de base $a$, applique $\\exp_a$ aux deux côtés. Cela marche car ' +
            "les deux fonctions sont réciproques l'une de l'autre, pour **toute** base $a>0$, $a " +
            '\\neq 1$.',
        },
        {
          kind: 'methode',
          label: 'Méthode 1 — équation exponentielle',
          items: [
            'Pour $a^x = b$ ($a>0$, $a \\neq 1$, $b>0$), applique $\\log_a$ aux deux côtés. Tu obtiens ' +
              'directement x, car $\\log_a$ est la réciproque de $\\exp_a$ : $\\log_a(a^x) = \\log_a(b) ' +
              '\\implies x = \\log_a(b)$.',
            'Tu préfères une valeur décimale approchée ? Le changement de base donne $x = ' +
              '\\ln(b)/\\ln(a)$, que ta calculatrice sait calculer.',
          ],
        },
        {
          kind: 'exempleLibre',
          blocks: [{ kind: 'para', text: '$3^x = 20 \\implies x = \\log_3(20) = \\dfrac{\\ln(20)}{\\ln(3)} \\approx 2{,}727$' }],
        },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — deux bases différentes',
          blocks: [
            { kind: 'para', text: '$2^{x+1} = 3^x$' },
            {
              kind: 'para',
              text:
                'Les deux côtés sont plus grands que 0. Applique $\\ln$ aux deux côtés, puis la règle de ' +
                'la puissance : $(x+1)\\ln(2) = x\\ln(3)$.',
            },
            {
              kind: 'para',
              text:
                'Regroupe les termes en x : $x\\ln(3) - x\\ln(2) = \\ln(2)$, soit $x\\big(\\ln(3) - ' +
                '\\ln(2)\\big) = \\ln(2)$. Donc $x = \\dfrac{\\ln(2)}{\\ln(3) - \\ln(2)} = ' +
                '\\dfrac{\\ln(2)}{\\ln(3/2)} \\approx 1{,}71$.',
            },
          ],
        },
        {
          kind: 'methode',
          label: 'Méthode 2 — équation logarithmique',
          items: [
            'Pour $\\log_a(u) = b$ ($a>0$, $a \\neq 1$), applique $\\exp_a$ des deux côtés : $u = a^b$. ' +
              "Or $a^b$ est toujours plus grand que 0. Cette solution respecte donc **d'office** la " +
              'condition de domaine $u>0$.',
          ],
        },
        {
          kind: 'exempleLibre',
          blocks: [
            { kind: 'para', text: '$\\ln(2x-1) = 3$' },
            {
              kind: 'para',
              text:
                'Domaine : $2x-1 > 0$. On applique exp (base e) : $2x-1 = e^3 \\implies x = ' +
                '\\dfrac{e^3+1}{2} \\approx 10{,}54$. Vérification : $2x-1 = e^3 > 0$ ✓.',
            },
          ],
        },
        {
          kind: 'piege',
          text:
            'Tu as résolu avec $\\log_a$ ou $\\exp_a$, quelle que soit la base $a$ ? Vérifie ' +
            "**toujours** la solution dans l'équation **de départ** : chaque argument de logarithme " +
            'doit rester plus grand que 0. Une solution trouvée par le calcul peut ne pas respecter ' +
            'cette condition. Il faut alors la rejeter.',
        },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — condition d\'existence sur un argument du second degré',
          blocks: [
            { kind: 'para', text: '$\\log_3(2w^2-1) = 4$' },
            {
              kind: 'para',
              text:
                'CE : $2w^2-1>0$, autrement dit $w < -\\sqrt{2}/2$ ou $w > \\sqrt{2}/2$. Écris ensuite les ' +
                'égalités équivalentes, une par une :',
            },
            { kind: 'para', text: '$2w^2-1 = 3^4 = 81 \\implies w^2 = 41 \\implies w = \\pm\\sqrt{41}$' },
            {
              kind: 'para',
              text:
                'Les deux valeurs $w = \\pm\\sqrt{41} \\approx \\pm6{,}40$ respectent bien la CE. En valeur ' +
                'absolue (sans le signe), elles dépassent largement $\\sqrt{2}/2 \\approx 0{,}71$. $S = ' +
                '\\{-\\sqrt{41}\\,;\\,\\sqrt{41}\\}$.',
            },
          ],
        },
        {
          kind: 'definition',
          label: 'Égalité de deux logarithmes de même base',
          items: ['Pour tout $a>0$, $a \\neq 1$, et tous $x,y>0$ : $\\log_a(x) = \\log_a(y) \\iff x = y$.'],
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — égalité de deux logarithmes',
          blocks: [
            {
              kind: 'para',
              text:
                "Prends $a>0$, $a \\neq 1$, et $x,y>0$. C'est une **équivalence** (un « si et seulement " +
                "si ») : il faut donc démontrer les deux sens, l'un après l'autre.",
            },
            {
              kind: 'para',
              text:
                "**1) Sens** $\\implies$ : de $\\log_a(x) = \\log_a(y)$ vers $x = y$. C'est le sens utile " +
                "en pratique. C'est lui qui permet de « supprimer les deux logarithmes ».",
            },
            {
              kind: 'para',
              text:
                'Pars de ce qui est donné et applique $\\exp_a$ aux deux côtés. On en a le droit, car ' +
                '$\\exp_a$ est une **fonction** : deux nombres égaux ont forcément la même image.',
            },
            {
              kind: 'para',
              text: '$\\log_a(x) = \\log_a(y) \\implies a^{\\log_a(x)} = a^{\\log_a(y)}$',
            },
            {
              kind: 'para',
              text:
                'Or **(P4)** donne $a^{\\log_a(x)} = x$ pour le côté gauche et $a^{\\log_a(y)} = y$ pour ' +
                'le côté droit. En remplaçant :',
            },
            { kind: 'para', text: '$\\implies x = y$' },
            {
              kind: 'para',
              text:
                'On peut dire la même chose autrement. $\\log_a$ est strictement monotone (croissante si ' +
                '$a>1$, décroissante si $0<a<1$), donc injective. Deux nombres **différents** ne peuvent ' +
                "pas avoir le même logarithme. Si leurs logarithmes sont égaux, c'est donc que les " +
                "nombres l'étaient déjà.",
            },
            {
              kind: 'para',
              text:
                "**2) Sens** $\\impliedby$ : de $x = y$ vers $\\log_a(x) = \\log_a(y)$. C'est évident : " +
                '$\\log_a$ est une fonction, elle donne une seule image à chaque antécédent. Deux ' +
                'écritures du même nombre ont donc le même logarithme. $\\qquad \\blacksquare$',
            },
            {
              kind: 'para',
              text:
                'Cas particulier $a=e$ : pour tous $x,y>0$, $\\ln(x)=\\ln(y) \\iff x=y$.',
            },
            {
              kind: 'para',
              text:
                'Attention à ce que dit vraiment cette propriété : elle suppose **dès le départ** $x>0$ ' +
                "et $y>0$. Dans une équation, $x$ et $y$ sont des expressions avec l'inconnue. La " +
                'propriété ne vaut alors que **sur le domaine** où ces deux expressions sont plus ' +
                "grandes que 0. C'est pourquoi il faut poser les conditions d'existence avant de « " +
                'supprimer les logarithmes ».',
            },
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — égalité de deux logarithmes, avec rejet d\'une racine',
          blocks: [
            { kind: 'para', text: '$\\log_3(6w-1) = \\log_3(-4w^2+3)$' },
            {
              kind: 'para',
              text:
                'CE : il faut à la fois $6w-1>0$ (soit $w>1/6$) et $-4w^2+3>0$ (soit $-\\sqrt{3}/2 < w < ' +
                '\\sqrt{3}/2$). Donc $1/6 < w < \\sqrt{3}/2$.',
            },
            {
              kind: 'para',
              text:
                'Par le principe ci-dessus : $6w-1 = -4w^2+3 \\implies 4w^2+6w-4=0$. Puis ' +
                '$\\Delta=36+64=100 \\implies w = \\dfrac{-6+10}{8} = \\dfrac{1}{2}$ ou $w = ' +
                '\\dfrac{-6-10}{8} = -2$.',
            },
            {
              kind: 'para',
              text:
                'Seule $w=1/2$ respecte la CE ($1/6 < 1/2 < \\sqrt{3}/2 \\approx 0{,}87$). $w=-2$ doit ' +
                'être **rejetée**. $S = \\{1/2\\}$.',
            },
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — regrouper deux logarithmes, puis vérifier la CE',
          blocks: [
            { kind: 'para', text: '$\\log_2(x) + \\log_2(x-2) = 3$' },
            { kind: 'para', text: 'CE : $x > 0$ et $x - 2 > 0$, donc $x > 2$.' },
            {
              kind: 'para',
              text:
                'Regroupe (logarithme d\'un produit) : $\\log_2\\big(x(x-2)\\big) = 3 \\iff x(x-2) = 2^3 = 8 ' +
                '\\iff x^2 - 2x - 8 = 0 \\iff (x-4)(x+2) = 0$.',
            },
            {
              kind: 'para',
              text:
                '$x = -2$ vérifie l\'équation **regroupée** (car $(-2)(-4) = 8$), mais pas l\'équation de ' +
                'départ : $\\log_2(-2)$ n\'existe pas. Elle est **rejetée** par la CE. Vérification de ' +
                '$x = 4$ : $\\log_2(4) + \\log_2(2) = 2 + 1 = 3$. $S = \\{4\\}$.',
            },
          ],
        },
        {
          kind: 'atelier',
          tag: 'solution-parasite-log-widget',
          label: 'Manipule toi-même — d\'où vient la solution parasite ?',
          caption:
            "Compare l'équation de départ et sa forme regroupée. Là où les deux existent, leurs " +
            'courbes sont les mêmes. Mais la forme regroupée existe aussi sur une autre branche. La ' +
            "droite y = k la coupe là une deuxième fois : c'est la solution parasite. Le domaine de " +
            "l'équation de départ suffit à l'écarter. Le second onglet compare 2·ln(x) et ln(x²).",
        },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — substitution t = logₐ(x)',
          blocks: [
            {
              kind: 'para',
              text:
                "Une équation peut contenir $\\log_a(x)$ et son carré, pour n'importe quelle base $a>0$, " +
                "$a \\neq 1$. On remplace alors ce logarithme par une nouvelle inconnue : c'est la " +
                'substitution $t=\\log_a(x)$. On obtient une équation du second degré en t. Ici, en base ' +
                'e :',
            },
            { kind: 'para', text: '$(\\ln(x))^2 - \\ln(x) - 2 = 0$' },
            {
              kind: 'para',
              text:
                'Avec $t = \\ln(x)$ : $t^2-t-2=0 \\implies (t-2)(t+1)=0 \\implies t=2$ ou $t=-1$.',
            },
            {
              kind: 'para',
              text:
                '$x = e^2$ ou $x = e^{-1}$. Avec la substitution $t=e^x$ ' +
                '([[6e-6h/fonctions-exponentielles#equations]]), il fallait parfois rejeter une racine. ' +
                "Ici, **aucune racine t n'est à rejeter**. En effet, $\\log_a(x)$ peut prendre n'importe " +
                'quelle valeur réelle. Et $x=a^t$ reste positif quel que soit t et quelle que soit la ' +
                'base a.',
            },
          ],
        },
        {
          kind: 'astuce',
          label: 'Combiner les deux chapitres',
          text:
            '$e^{2x} - 3e^x + 2 = 0$ ([[6e-6h/fonctions-exponentielles#equations]], $t=e^x$) donnait ' +
            "$x=0$ ou $x=\\ln(2)$. La solution non nulle s'écrit ici tout naturellement avec $\\ln$. " +
            "C'est exactement le genre de réponse que ce chapitre permet enfin d'écrire simplement.",
        },
        {
          kind: 'methode',
          label: 'Équation toujours vraie ou jamais vraie',
          items: [
            'Tu as regroupé les logarithmes et rendu les arguments égaux ? Compare **toujours** le ' +
              "résultat à la condition d'existence (CE) de l'équation **de départ**. Trois cas mènent " +
              'à un ensemble-solution particulier :',
            "**La solution trouvée ne respecte pas la CE** : elle est rejetée. Si c'était la seule, " +
              '$S = \\varnothing$.',
            "**L'équation simplifiée n'a aucune solution réelle**, par exemple $x^2 = $ un nombre " +
              "négatif. Alors $S = \\varnothing$, même si la CE, elle, n'est pas vide.",
            "**L'équation devient une égalité toujours vraie** ($0 = 0$, ou $\\log_a(A) + \\log_a(B) = " +
              '\\log_a(AB)$). Elle est vraie pour **tout** $x$ de la CE, et **seulement** là. $S$ est ' +
              'alors toute la CE, jamais $\\mathbb{R}$.',
          ],
        },
        {
          kind: 'entrainement',
          title: 'Résoudre une équation exponentielle ou logarithmique',
          generatorId: '6gen14',
          description: [
            'Résous une équation exponentielle ou logarithmique en appliquant logₐ ou expₐ aux deux ' +
              "côtés. Puis compare le résultat à la condition d'existence : solution rejetée, aucune " +
              'solution, ou égalité vraie sur toute la CE.',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 14. Résoudre une équation exponentielle ou logarithmique »',
        },
        {
          kind: 'exemple',
          badge: 'isoler la puissance avant le logarithme',
          formula: R`Résous $4 \cdot 3^{2x-1} + 7 = 15$.`,
          steps: [
            { tag: 'isoler la puissance', text: R`$4 \cdot 3^{2x-1} = 8$, donc $3^{2x-1} = 2$` },
            { tag: 'principe d’équivalence', text: R`$2x - 1 = \log_3(2)$` },
            { tag: 'isoler x', text: R`$x = \dfrac{1 + \log_3(2)}{2} = \dfrac{1}{2} + \dfrac{\ln(2)}{2\ln(3)} \approx 0{,}815$` },
          ],
          result: { tag: 'résultat', text: R`$S = \left\{\dfrac{1 + \log_3(2)}{2}\right\}$` },
        },
        {
          kind: 'exemple',
          badge: 'la base est l’inconnue',
          formula: R`Résous $\log_x(27) = \dfrac{3}{2}$.`,
          steps: [
            { tag: 'condition d’existence d’une base', text: R`La base doit vérifier $x>0$ et $x \neq 1$.` },
            { tag: 'principe d’équivalence', text: R`$x^{3/2} = 27$` },
            { tag: 'élever à la puissance 2⁄3', text: R`$x = 27^{2/3} = \left(\sqrt[3]{27}\right)^2 = 3^2 = 9$` },
          ],
          result: { tag: 'résultat', text: R`$9 > 0$ et $9 \neq 1$ : $S = \{9\}$.` },
        },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — base inconnue : changer de base, puis poser t',
          blocks: [
            { kind: 'para', text: R`$\log_x(16) - \log_2(x) = 3$` },
            {
              kind: 'para',
              text: R`CE : $x>0$ et $x \neq 1$, car $x$ est une base. Écris tout en base 2 : $\log_x(16) = \dfrac{\log_2(16)}{\log_2(x)} = \dfrac{4}{\log_2(x)}$.`,
            },
            {
              kind: 'para',
              text: R`Pose $t = \log_2(x)$, avec $t \neq 0$ car $x \neq 1$. L'équation devient $\dfrac{4}{t} - t = 3$. Multiplie par $t$ : $4 - t^2 = 3t$, donc $t^2 + 3t - 4 = 0$ et $(t+4)(t-1) = 0$.`,
            },
            {
              kind: 'para',
              text: R`$t = 1$ donne $x = 2$ et $t = -4$ donne $x = 2^{-4} = \dfrac{1}{16}$. Les deux respectent la CE. Vérification pour $x = 2$ : $\log_2(16) - \log_2(2) = 4 - 1 = 3$. $S = \left\{\dfrac{1}{16}\,;2\right\}$.`,
            },
          ],
        },
      ],
    },
    {
      id: 'inequations',
      number: 8,
      title: 'Résoudre une inéquation logarithmique',
      kicker: 'le sens dépend de la base — domaine d\'abord, toujours',
      titreCourt: 'Inéquations logarithmiques',
      partie: 'Résoudre des équations et des inéquations',
      essentiel: [
        "Le domaine d'abord, toujours. Puis on résout l'inégalité à l'intérieur de ce domaine.",
        "Si $a>1$ : $\\log_a(u) \\le \\log_a(v) \\iff u \\le v$. Si $0<a<1$, le sens s'inverse. Avec " +
          'une constante : $\\log_a(u) \\le y \\iff u \\le a^y$ si $a>1$.',
        '$\\ln(u) > 0 \\iff u > 1$ et $\\ln(u) < 0 \\iff 0 < u < 1$. Diviser par un logarithme négatif, comme $\\ln(0{,}8)$, inverse le sens.',
      ],
      enTroisPhrases: [
        'On résout une inéquation avec des logarithmes.',
        'Cherche d\'abord le domaine, puis résous l\'inégalité à l\'intérieur de ce domaine.',
        'Si $0<a<1$, le sens s\'inverse ; diviser par un logarithme négatif l\'inverse aussi.',
      ],
      cartes: [
        { question: 'Résous $\\ln(x) \\le 2$.', reponse: 'Domaine $x > 0$, puis $x \\le e^2$ : $S = ]0\\,;\\,e^2]$.' },
        { question: 'Résous $\\ln(x-1) > 0$.', reponse: 'Domaine $x > 1$. Puis $x - 1 > 1$, donc $S = ]2\\,;\\,+\\infty[$.' },
        { question: 'Résous $\\log_{0,5}(x) \\le 2$.', reponse: 'Base < 1, sens inversé : $x \\ge 0{,}5^2 = 0{,}25$, soit $S = [0{,}25\\,;+\\infty[$.' },
        { question: 'À partir de quel entier n a-t-on $0{,}8^n < 0{,}05$ ?', reponse: '$n > \\dfrac{\\ln(0{,}05)}{\\ln(0{,}8)} \\approx 13{,}4$ (sens inversé), donc $n \\ge 14$.' },
        { question: R`Résous $\left(e^x - 2\right)\left(4 - e^x\right) \le 0$.`, reponse: R`$S = \left]-\infty\,;\ln(2)\right] \cup \left[\ln(4)\,;+\infty\right[$.` },
      ],
      utilise: [
        { cible: '6e-6h/fonctions-exponentielles#inequations', poids: 'indispensable', rappel: 'Si $a > 1$, l\'inégalité sur les exposants garde le même sens ; si $0 < a < 1$, il faut **inverser** le comparateur.' },
      ],
      blocks: [
        { kind: 'video', title: 'Résoudre une inéquation logarithmique', youtubeId: 'te3WQrHiU1c' },
        {
          kind: 'intuition',
          label: 'Le même réflexe qu\'avec les exponentielles',
          text:
            'Tu as déjà utilisé ce changement de sens pour comparer deux exponentielles de même base ' +
            '([[6e-6h/fonctions-exponentielles#inequations]]). Une fonction croissante garde le sens ' +
            "d'une inégalité. Une fonction décroissante l'inverse. $\\log_a$ suit la même logique. " +
            'Rien de nouveau à apprendre : tu appliques ce réflexe une fois de plus, cette fois aux ' +
            'logarithmes.',
        },
        {
          kind: 'methode',
          label: 'À retenir — le sens dépend de la base a',
          items: [
            'Pour toute base $a>0$, $a \\neq 1$, $\\log_a$ est strictement **croissante** si $a>1$, et ' +
              "strictement **décroissante** si $0<a<1$. C'est exactement comme pour l'exponentielle de " +
              'base a ([[6e-6h/fonctions-exponentielles#inequations]]). Comparer deux logarithmes de ' +
              "même base **garde** donc le sens de l'inégalité si $a>1$. Cela l'**inverse** si $0<a<1$ " +
              ':',
            'Si $a>1$ : $\\log_a(u) \\le \\log_a(v) \\iff u \\le v$. Si $0<a<1$ : ' +
              '$\\log_a(u) \\le \\log_a(v) \\iff u \\ge v$.',
            'Le même principe vaut pour la comparaison avec une constante : $\\log_a(u) \\le y \\iff u ' +
              '\\le a^y$ si $a>1$, et $\\iff u \\ge a^y$ si $0<a<1$.',
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — cas 0 < a < 1 (le sens s\'inverse)',
          blocks: [
            {
              kind: 'para',
              text:
                "Prends $0<a<1$ et $u,v>0$. Démontrons l'équivalence $\\log_a(u) < \\log_a(v) \\iff u > v$. " +
                "Les trois autres signes de comparaison s'en déduisent ensuite. On démontre les deux " +
                "sens l'un après l'autre. Point délicat : **chaque sens s'appuie sur une fonction " +
                'différente**.',
            },
            {
              kind: 'para',
              text:
                '**1) Sens** $\\implies$, avec $\\exp_a$. Puisque $0<a<1$, la fonction $\\exp_a$ est ' +
                "strictement **décroissante**. Appliquée aux deux côtés d'une inégalité stricte, elle en " +
                '**inverse** le sens.',
            },
            {
              kind: 'para',
              text: '$\\log_a(u) < \\log_a(v) \\implies a^{\\log_a(u)} > a^{\\log_a(v)}$',
            },
            {
              kind: 'para',
              text:
                'Par **(P4)**, $a^{\\log_a(u)} = u$ et $a^{\\log_a(v)} = v$. En remplaçant les deux côtés :',
            },
            { kind: 'para', text: '$\\implies u > v$' },
            {
              kind: 'para',
              text:
                '**2) Sens** $\\impliedby$, cette fois avec $\\log_a$ elle-même. Puisque $0<a<1$, la ' +
                'fonction $\\log_a$ est strictement **décroissante** sur $\\mathbb{R}_0^+$ (point [[#caracteristiques-graphiques]]). De ' +
                '$u > v$ (avec $u,v>0$), on tire directement $\\log_a(u) < \\log_a(v)$. $\\qquad ' +
                '\\blacksquare$',
            },
            {
              kind: 'para',
              text:
                '**Les trois autres signes de comparaison.** On obtient $\\log_a(u) \\le \\log_a(v) \\iff u ' +
                "\\ge v$ avec ce qui précède et l'égalité de deux logarithmes ($\\log_a(u) = \\log_a(v) " +
                '\\iff u = v$, point [[#equations]]). En effet, « $\\le$ » veut dire « $<$ ou $=$ », et les deux cas ' +
                'sont déjà traités. Les signes $>$ et $\\ge$ donnent les mêmes énoncés, en échangeant les ' +
                'rôles de $u$ et $v$.',
            },
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — cas a > 1 (le sens est conservé)',
          blocks: [
            {
              kind: 'para',
              text:
                'Prends $a>1$ et $u,v>0$. Démontrons cette fois $\\log_a(u) < \\log_a(v) \\iff u < v$. Le ' +
                'plan est **le même** que dans le cas précédent. Seul le sens de variation de $\\exp_a$ ' +
                "et de $\\log_a$ change, et avec lui le sens de l'inégalité obtenue.",
            },
            {
              kind: 'para',
              text:
                '**1) Sens** $\\implies$. Puisque $a>1$, la fonction $\\exp_a$ est strictement ' +
                "**croissante**. Appliquée aux deux côtés, elle **garde** le sens de l'inégalité.",
            },
            {
              kind: 'para',
              text: '$\\log_a(u) < \\log_a(v) \\implies a^{\\log_a(u)} < a^{\\log_a(v)}$',
            },
            {
              kind: 'para',
              text: 'Par **(P4)**, $a^{\\log_a(u)} = u$ et $a^{\\log_a(v)} = v$, d\'où :',
            },
            { kind: 'para', text: '$\\implies u < v$' },
            {
              kind: 'para',
              text:
                '**2) Sens** $\\impliedby$. Puisque $a>1$, la fonction $\\log_a$ est strictement ' +
                '**croissante** sur $\\mathbb{R}_0^+$ (point [[#caracteristiques-graphiques]]). De $u < v$ (avec $u,v>0$), on tire ' +
                'directement $\\log_a(u) < \\log_a(v)$. $\\qquad \\blacksquare$',
            },
            {
              kind: 'para',
              text:
                "Les signes $\\le$, $>$ et $\\ge$ se déduisent comme dans le cas $0<a<1$. L'égalité de " +
                "deux logarithmes permet de passer de l'inégalité stricte (sans égalité) à l'inégalité " +
                'large (avec égalité). Échanger $u$ et $v$ retourne le signe. Le cas $a=e$ est un cas ' +
                'particulier de celui-ci, puisque $e \\approx 2{,}718 > 1$ : pour tous $u,v>0$, $\\ln(u) < ' +
                '\\ln(v) \\iff u < v$.',
            },
          ],
        },
        {
          kind: 'featureTable',
          headers: ['Comparateur (u,v > 0)', '0 < a < 1', 'a > 1 (dont a=e)'],
          rows: [
            ['logₐ(u) < logₐ(v)', 'u > v', 'u < v'],
            ['logₐ(u) ≤ logₐ(v)', 'u ≥ v', 'u ≤ v'],
            ['logₐ(u) > logₐ(v)', 'u < v', 'u > v'],
            ['logₐ(u) ≥ logₐ(v)', 'u ≤ v', 'u ≥ v'],
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — comparaison avec une constante',
          blocks: [
            {
              kind: 'para',
              text:
                'Regarde la troisième ligne de la méthode ci-dessus : $\\log_a(u) < y \\iff u > a^y$ si ' +
                "$0<a<1$. Ce n'est pas un résultat nouveau. Elle se **déduit** de ce qui précède, sans " +
                'repartir de zéro. Prends $0<a<1$, $u>0$ et $y$ un réel au choix.',
            },
            {
              kind: 'para',
              text:
                "**Étape 1.** Le côté droit $y$ n'est pas encore un logarithme : réécris-le comme un " +
                'logarithme. Par **(P3)**, $\\log_a(a^{y}) = y$. Tu peux donc remplacer $y$ par ' +
                '$\\log_a(a^{y})$ :',
            },
            { kind: 'para', text: '$\\log_a(u) < y \\iff \\log_a(u) < \\log_a(a^{y})$' },
            {
              kind: 'para',
              text:
                "**Étape 2.** Les deux côtés sont maintenant des logarithmes de même base. C'est la " +
                'situation de la démonstration précédente, avec $v = a^{y}$. Ce nombre est bien plus ' +
                'grand que 0, comme toute puissance de $a>0$. Le cas $0<a<1$ inverse le sens :',
            },
            { kind: 'para', text: '$\\iff u > a^{y} \\qquad \\blacksquare$' },
            {
              kind: 'para',
              text:
                'Le même raisonnement en deux étapes, avec $a>1$, donne $\\log_a(u) < y \\iff u < a^{y}$. ' +
                "Les signes $\\le$, $>$, $\\ge$ s'obtiennent de la même façon. Cas particulier $a=e$ : " +
                'pour tout $u>0$ et tout $y$ réel, $\\ln(u) < y \\iff u < e^{y}$.',
            },
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'curvePlot',
            curves: [
              { fn: Math.log, tone: 'accent', xMin: 0.075 },
              { fn: (x) => Math.log(x) / Math.log(0.5), tone: 'bad', xMin: 0.075, xMax: 6.1 },
            ],
            xMin: -0.8,
            xMax: 9,
            xTicks: [1, Math.exp(2)],
            xTickLabels: { [Math.exp(2)]: 'e²' },
            fixedYRange: { min: -2.6, max: 3.2 },
            testLine: { y: 2, points: [{ x: 0.25 }, { x: Math.exp(2) }] },
            textLabels: [
              { x: -0.72, y: 2.28, text: 'y=2', tone: 'faint', anchor: 'start' },
              { x: 0.45, y: 2.55, text: 'x=0,25', tone: 'bad', anchor: 'start' },
              { x: 8.75, y: 2.55, text: 'x=e²≈7,39', tone: 'accent', anchor: 'end' },
              { x: 8.1, y: 1.35, text: 'ln', tone: 'accent', anchor: 'start' },
              { x: 3.35, y: -2.15, text: 'log₀,₅', tone: 'bad', anchor: 'start' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption:
              'Une même comparaison à la constante 2, dans deux bases. La fonction ln (base e > 1) est ' +
              'croissante. Donc ln(x) ≤ 2 est vrai à gauche du point de rencontre : S = ]0;e²]. La ' +
              'fonction log₀,₅ (base < 1) est décroissante. Donc log₀,₅(x) ≤ 2 est vrai à droite du ' +
              "sien : S = [0,25;+∞[. Le signe écrit est le même, mais l'ensemble-solution part du côté " +
              'opposé.',
          },
        },
        {
          kind: 'atelier',
          tag: 'inequation-logarithmique-widget',
          label: 'Manipule toi-même — domaine d\'abord, solution ensuite',
          caption:
            "Fais glisser a d'un côté puis de l'autre de 1 : S bascule sans que le symbole ni k " +
            "changent. Décale ensuite l'argument avec c. La zone hachurée est hors domaine. La " +
            'solution (en vert) se cherche toujours dans le domaine (en violet). Pour 0 < a < 1, le ' +
            "crochet ouvert en c vient du domaine, pas de l'inéquation.",
        },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — base e > 1 (sens conservé)',
          blocks: [
            { kind: 'para', text: '$\\ln(x) \\le 2$' },
            {
              kind: 'para',
              text:
                'Domaine : $x>0$. On applique exp (base e > 1, le sens ne change pas) : $x \\le e^2$. ' +
                'Ensemble-solution : $S = ]0\\,;\\,e^2]$.',
            },
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — domaine plus restrictif que la solution',
          blocks: [
            { kind: 'para', text: '$\\ln(x-1) > 0$' },
            {
              kind: 'para',
              text:
                'Domaine : $x-1>0 \\implies x>1$. Puis $\\ln(x-1) > 0 \\iff x-1>1 \\implies x>2$. ' +
                'Ensemble-solution : $S = ]2\\,;\\,+\\infty[$. Il est **strictement inclus** dans le ' +
                'domaine $]1\\,;\\,+\\infty[$ : il en est une partie, plus petite.',
            },
          ],
        },
        {
          kind: 'rappel',
          label: 'Signe de ln(u) — à connaître par cœur',
          items: [
            '$\\ln(u) > 0 \\iff u > 1$. $\\ln(u) = 0 \\iff u = 1$. $\\ln(u) < 0 \\iff 0 < u < 1$.',
            "C'est pareil pour toute base $a > 1$. Pour $0 < a < 1$, les signes sont échangés. Tu " +
              "t'en serviras dans chaque étude de signe (points [[#deriver-logarithmes,#graphique,#etude]]).",
          ],
        },
        {
          kind: 'piege',
          label: 'Piège central du chapitre',
          text:
            'Ne confonds jamais **domaine de validité** (là où chaque logarithme existe) et ' +
            "**ensemble-solution** (là où l'inégalité est vraie) ! Cherche toujours le domaine **en " +
            "premier**. Puis résous l'inégalité à l'intérieur de ce domaine.",
        },
        {
          kind: 'astuce',
          label: 'Vérification finale',
          text:
            "Avec un domaine plus petit que ℝ, vérifie toujours que l'ensemble-solution trouvé par " +
            'le calcul est bien inclus dans le domaine de départ. Ici, $S=]2;+\\infty[$ est bien ' +
            'inclus dans $]1;+\\infty[$ : le résultat est cohérent.',
        },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — même inéquation, deux bases différentes',
          blocks: [
            {
              kind: 'para',
              text:
                'Résous $\\log_{0,5}(6w-1) \\ge \\log_{0,5}(-4w^2+3)$, puis la même inéquation en base ' +
                '$e$ : $\\ln(6w-1) \\ge \\ln(-4w^2+3)$.',
            },
            {
              kind: 'para',
              text:
                'CE commune : $6w-1>0$ et $-4w^2+3>0$, soit $1/6 < w < \\sqrt{3}/2$.',
            },
            {
              kind: 'para',
              text:
                '**Base 0,5 < 1 (sens inversé)** : $\\log_{0,5}(6w-1) \\ge \\log_{0,5}(-4w^2+3) \\implies ' +
                '6w-1 \\le -4w^2+3 \\implies 4w^2+6w-4 \\le 0$. Les solutions de cette inéquation forment ' +
                '$[-2\\,;\\,1/2]$. Avec la CE : $S = ]1/6\\,;\\,1/2]$.',
            },
            {
              kind: 'para',
              text:
                '**Base e > 1 (sens gardé)** : $\\ln(6w-1) \\ge \\ln(-4w^2+3) \\implies 6w-1 \\ge -4w^2+3 ' +
                '\\implies 4w^2+6w-4 \\ge 0$. Les solutions forment $]-\\infty;-2] \\cup [1/2;+\\infty[$. ' +
                'Avec la CE : $S = [1/2\\,;\\,\\sqrt{3}/2[$.',
            },
            {
              kind: 'para',
              text:
                'La **même** équation du second degré donne deux ensembles-solutions **différents**, ' +
                "selon que la base est < 1 ou > 1. C'est tout l'enjeu de ce point.",
            },
          ],
        },
        { kind: 'subheading', text: 'Inéquations exponentielles : attention au signe de ln(a)' },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — diviser par un logarithme négatif',
          blocks: [
            { kind: 'para', text: 'À partir de quel entier $n$ a-t-on $0{,}8^n < 0{,}05$ ?' },
            {
              kind: 'para',
              text:
                'Applique $\\ln$ aux deux côtés. $\\ln$ est croissante, donc le sens est gardé : ' +
                '$n\\ln(0{,}8) < \\ln(0{,}05)$.',
            },
            {
              kind: 'para',
              text:
                'Or $\\ln(0{,}8) < 0$ (car $0{,}8 < 1$). Diviser par ce nombre **négatif inverse le ' +
                'sens**. $n > \\dfrac{\\ln(0{,}05)}{\\ln(0{,}8)} \\approx \\dfrac{-2{,}996}{-0{,}223} \\approx ' +
                '13{,}4$, donc $n \\ge 14$. Contrôle : $0{,}8^{13} \\approx 0{,}055$ et $0{,}8^{14} ' +
                '\\approx 0{,}044$.',
            },
            {
              kind: 'para',
              text:
                'En 5e, sans logarithme, il fallait calculer les termes un à un (balayage numérique). Le ' +
                'logarithme donne le rang **directement**.',
            },
          ],
        },
        {
          kind: 'entrainement',
          title: 'Résoudre une inéquation logarithmique',
          generatorId: '6gen15',
          description: [
            'Résous une inéquation logarithmique. Tiens compte de la base pour inverser (ou non) le ' +
              "signe de comparaison. Cherche le domaine avant l'ensemble-solution, même quand ce " +
              'domaine est vide.',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 15. Résoudre une inéquation logarithmique »',
        },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — comparer à une constante, dans deux bases',
          blocks: [
            { kind: 'para', text: R`Résous $\log_{0{,}5}(4x-2) \ge 3$, puis $\ln(4x-2) > 1$.` },
            { kind: 'para', text: R`Domaine commun : $4x - 2 > 0$, donc $x > \dfrac{1}{2}$.` },
            {
              kind: 'para',
              text: R`**Base 0,5 < 1 (sens inversé)** : $4x - 2 \le 0{,}5^3 = \dfrac{1}{8}$, donc $4x \le \dfrac{17}{8}$ et $x \le \dfrac{17}{32}$. Avec le domaine : $S = \left]\dfrac{1}{2}\,;\dfrac{17}{32}\right]$.`,
            },
            {
              kind: 'para',
              text: R`**Base e > 1 (sens gardé)** : $4x - 2 > e^1 = e$, donc $x > \dfrac{e+2}{4} \approx 1{,}18$. Ces valeurs sont toutes dans le domaine : $S = \left]\dfrac{e+2}{4}\,;+\infty\right[$.`,
            },
          ],
        },
        {
          kind: 'exemple',
          badge: 'signe d’un produit avec des exponentielles',
          formula: R`Résous $\left(e^x - 2\right)\left(4 - e^x\right) \le 0$.`,
          steps: [
            { tag: 'zéro de chaque facteur', text: R`$e^x - 2 = 0 \iff x = \ln(2)$ et $4 - e^x = 0 \iff x = \ln(4)$` },
            { tag: 'signe de chaque facteur (ln est croissante)', text: R`$e^x - 2 > 0 \iff x > \ln(2)$ et $4 - e^x > 0 \iff x < \ln(4)$` },
            { tag: 'tableau de signes', text: R`Le produit est négatif pour $x < \ln(2)$, positif entre $\ln(2)$ et $\ln(4)$, puis négatif pour $x > \ln(4)$.` },
          ],
          result: { tag: 'résultat', text: R`$S = \left]-\infty\,;\ln(2)\right] \cup \left[\ln(4)\,;+\infty\right[$` },
        },
      ],
    },
    {
      id: 'deriver-logarithmes',
      number: 9,
      title: R`Domaine, dérivée et dérivation logarithmique`,
      kicker: R`(ln x)′ = 1⁄x, (logₐ x)′ = 1⁄(x ln a), (ln u)′ = u′⁄u, tangentes`,
      titreCourt: R`Dérivée du logarithme`,
      partie: 'Dériver et comparer',
      // Redécoupage du 16/12/2026 (synthèses du manuel) : héritier principal de l'ancien point « derivee ».
      anciensIds: ['derivee'],
      essentiel: [
        '$(\\ln(x))\' = \\dfrac{1}{x}$ et $(\\log_a(x))\' = \\dfrac{1}{x \\cdot \\ln(a)}$, pour $x > 0$.',
        "$(\\ln(u(x)))' = \\dfrac{u'(x)}{u(x)}$ là où $u(x) > 0$. $(\\ln|u(x)|)' = " +
          "\\dfrac{u'(x)}{u(x)}$ là où $u(x) \\neq 0$.",
        R`$\left(\log_a(u(x))\right)' = \dfrac{u'(x)}{u(x) \cdot \ln(a)}$ là où $u(x)>0$.`,
      ],
      enTroisPhrases: [
        'On dérive une fonction logarithme.',
        '$(\\ln(x))\' = \\dfrac{1}{x}$, et $(\\ln(u(x)))\' = \\dfrac{u\'(x)}{u(x)}$ là où $u(x) > 0$.',
        R`Le signe de $\log_a'(x) = \dfrac{1}{x\ln(a)}$ donne le sens de variation de $\log_a$.`,
      ],
      cartes: [
        { question: 'Dérive $\\ln(x^2+1)$.', reponse: '$\\dfrac{2x}{x^2+1}$, sur $\\mathbb{R}$.' },
        { question: 'Domaine et dérivée de $\\ln\\left|x^2-4\\right|$ ?', reponse: '$\\mathbb{R} \\setminus \\{-2;2\\}$ et $\\dfrac{2x}{x^2-4}$.' },
        { question: '$f(x) = x\\ln(x) - x$ : où est son minimum ?', reponse: "$f'(x) = \\ln(x)$ vaut 0 en 1 : minimum $f(1) = -1$." },
        { question: 'Quelle tangente à la courbe de ln passe par l\'origine ?', reponse: '$y = \\dfrac{x}{e}$, la tangente au point $(e\\,;1)$.' },
      ],
      origineCartes: ['derivee:0', 'derivee:1', 'derivee:2', 'derivee:3'],
      utilise: [
        { cible: '6e-6h/fonctions-reciproques-cyclometriques#deriver-reciproque', poids: 'indispensable', rappel: 'Dérivée d\'une réciproque : $(f^{-1})\'(x) = \\dfrac{1}{f\'(f^{-1}(x))}$, si $f\'(f^{-1}(x)) \\neq 0$ — la pente s\'inverse.' },
        { cible: '6e-6h/fonctions-exponentielles#deriver-exponentielle', poids: 'indispensable', rappel: '$(a^x)\' = \\ln(a) \\cdot a^x$ ; comme $\\ln(e) = 1$, $(e^x)\' = e^x$. Exposant composé : $\\left(a^{f(x)}\\right)\' = f\'(x) \\cdot a^{f(x)} \\cdot \\ln(a)$.' },
      ],
      origineBlocs: ['derivee:0', 'derivee:1', 'derivee:2', 'derivee:3', 'derivee:4', 'derivee:5', 'derivee:6', 'derivee:7', 'derivee:8', null, 'derivee:9', 'derivee:10', 'derivee:11', 'derivee:12', 'derivee:13', 'derivee:14', 'derivee:15', 'derivee:16', 'derivee:20', 'derivee:21', 'derivee:22'],
      blocks: [
        { kind: 'video', title: 'Domaine, dérivée et dérivation logarithmique', youtubeId: 'Pnu9FWGFghw' },
        {
          kind: 'definition',
          label: 'Dérivée de ln (cas particulier a = e)',
          items: [
            '$(\\ln(x))\' = \\dfrac{1}{x}$ pour $x \\in ]0;+\\infty[$.',
            'Cette dérivée très simple, sans aucun nombre devant, est **propre à la base e**. Pour ' +
              'une autre base a>0, a≠1, la formule générale (démontrée plus bas) fait apparaître le ' +
              'facteur $1/\\ln(a)$.',
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration de ln\'(x) = 1⁄x',
          blocks: [
            {
              kind: 'para',
              text:
                "Prends $x>0$. Cette démonstration n'utilise **aucun calcul de limite**. Elle combine " +
                'trois résultats déjà connus, un par ligne.',
            },
            {
              kind: 'para',
              text:
                "**Le point de départ** est le théorème de la dérivée d'une fonction réciproque. Si $f$ " +
                "est dérivable et bijective, sa réciproque $f^{-1}$ vérifie $(f^{-1})'(x) = " +
                "\\dfrac{1}{f'\\!\\left(f^{-1}(x)\\right)}$. La dérivée de la réciproque est l'**inverse** " +
                'de la dérivée de $f$. Mais on la calcule en $f^{-1}(x)$, pas en $x$.',
            },
            {
              kind: 'para',
              text:
                '**Étape 1.** Applique ce théorème à $f = \\exp$, dont la réciproque est $f^{-1} = \\ln$ ' +
                '(point [[#logarithme-neperien]]). Remplace $f$ par $\\exp$ et $f^{-1}$ par $\\ln$ :',
            },
            { kind: 'para', text: '$\\ln\'(x) = \\dfrac{1}{\\exp\'(\\ln(x))}$' },
            {
              kind: 'para',
              text:
                '**Étape 2.** On sait ([[6e-6h/fonctions-exponentielles#deriver-exponentielle]]) que $\\exp$ est **sa ' +
                "propre dérivée** : $\\exp' = \\exp$. Tu peux donc remplacer $\\exp'$ par $\\exp$ au " +
                "dénominateur (le bas de la fraction), sans rien changer d'autre :",
            },
            { kind: 'para', text: '$= \\dfrac{1}{\\exp(\\ln(x))}$' },
            {
              kind: 'para',
              text:
                '**Étape 3.** Le dénominateur est maintenant $\\exp(\\ln(x))$, autrement dit $e^{\\ln(x)}$. ' +
                "C'est exactement **(P4)** écrite en base $e$ : cela vaut $x$. On utilise une deuxième " +
                'fois que $\\exp$ et $\\ln$ sont réciproques :',
            },
            { kind: 'para', text: '$= \\dfrac{1}{x} \\qquad \\blacksquare$' },
            {
              kind: 'para',
              text:
                "Remarque : la formule n'a de sens que pour $x>0$, et c'est bien le domaine de $\\ln$. " +
                "Sur ce domaine, $1/x > 0$ est **toujours plus grand que 0**. C'est la vraie preuve que " +
                "$\\ln$ est strictement croissante. Jusqu'ici, on l'avait seulement lu sur le graphique.",
            },
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'curvePlot',
            curves: [
              { fn: Math.log, tone: 'accent', xMin: 0.06 },
              { fn: (x) => 1 / x, tone: 'good', xMin: 0.26 },
            ],
            xMin: -0.7,
            xMax: 7,
            xTicks: [1],
            fixedYRange: { min: -2.8, max: 3.6 },
            textLabels: [
              { x: 5.9, y: 2.35, text: 'ln x', tone: 'accent', anchor: 'start' },
              { x: 5.9, y: 0.55, text: "ln'x = 1⁄x", tone: 'good', anchor: 'start' },
              { x: 1.6, y: 2.9, text: "ln'(x) > 0 partout", tone: 'good', anchor: 'start' },
            ],
            points: [{ x: 1, y: 1, label: '', tone: 'good' }],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption:
              '$\\ln$ et sa dérivée $\\dfrac{1}{x}$. La dérivée reste plus grande que 0 sur tout ' +
              '$]0\\,;+\\infty[$. $\\ln$ est donc strictement croissante partout, même là où elle est ' +
              'négative. Et cette dérivée est elle-même décroissante (elle tend vers 0). La croissance ' +
              "de ln ralentit donc sans jamais s'arrêter. C'est ce que veut dire « concavité tournée " +
              'vers le bas » : la courbe est bombée vers le haut, comme un toit.',
          },
        },
        {
          kind: 'definition',
          label: 'Dérivée du logarithme de base a — pour toute base a > 0, a ≠ 1',
          items: ['$(\\log_a(x))\' = \\dfrac{1}{x \\cdot \\ln(a)}$ pour $x \\in ]0;+\\infty[$.'],
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration de logₐ\'(x) = 1 / (x·ln(a))',
          blocks: [
            {
              kind: 'para',
              text:
                "Prends $a>0$, $a \\neq 1$, et $x>0$. Aucun calcul nouveau n'est nécessaire. Il suffit de " +
                'ramener $\\log_a$ à $\\ln$, dont on vient de trouver la dérivée.',
            },
            {
              kind: 'para',
              text:
                '**Étape 1.** Le changement de base, avec $b=e$, écrit $\\log_a$ avec $\\ln$ seulement :',
            },
            { kind: 'para', text: '$\\log_a(x) = \\dfrac{\\ln(x)}{\\ln(a)}$' },
            {
              kind: 'para',
              text:
                '**Étape 2.** Le point clé : $\\ln(a)$ est une **constante**, elle ne dépend pas de $x$. ' +
                "L'écriture ci-dessus est donc simplement $\\dfrac{1}{\\ln(a)} \\cdot \\ln(x)$, un multiple " +
                "de $\\ln$ par un nombre fixe. Or $(k \\cdot f)' = k \\cdot f'$ pour toute constante $k$. " +
                "La constante reste devant, et il ne reste qu'à dériver $\\ln$.",
            },
            { kind: 'para', text: '$\\log_a\'(x) = \\dfrac{1}{\\ln(a)} \\cdot \\ln\'(x) = \\dfrac{\\ln\'(x)}{\\ln(a)}$' },
            {
              kind: 'para',
              text:
                '**Étape 3.** Remplace $\\ln\'(x)$ par sa valeur $\\dfrac{1}{x}$, démontrée ' +
                'plus haut :',
            },
            {
              kind: 'para',
              text:
                '$= \\dfrac{1}{\\ln(a)} \\cdot \\dfrac{1}{x} = \\dfrac{1}{x \\cdot \\ln(a)} ' +
                '\\qquad \\blacksquare$',
            },
            {
              kind: 'para',
              text:
                'Cette formule redonne, sans aucun graphique, tous les résultats de sens de variation et ' +
                "de concavité du point [[#caracteristiques-graphiques]]. Comme $x>0$, le signe de $\\log_a'(x)$ est celui de $\\ln(a)$. " +
                'Il est **positif** si $a>1$ (donc $\\log_a$ croissante), **négatif** si $0<a<1$ (donc ' +
                "décroissante). On dérive une deuxième fois : $\\log_a''(x) = \\dfrac{-1}{x^2 \\cdot " +
                '\\ln(a)}$, de signe **opposé**. La concavité est donc tournée vers le bas si $a>1$, vers ' +
                'le haut si $0<a<1$. Tu retrouves ligne par ligne le tableau du point [[#caracteristiques-graphiques]].',
            },
            {
              kind: 'para',
              text:
                "Vérification sur le cas $a=e$ : $\\ln(e)=1$ par **(P2)**, donc $\\log_e'(x) = \\dfrac{1}{x " +
                "\\cdot 1} = \\dfrac{1}{x}$. C'est bien la dérivée de $\\ln$. Voilà ce qui rend la base $e$ " +
                "pratique : c'est **la seule** pour laquelle le facteur $1/\\ln(a)$ disparaît.",
            },
          ],
        },
        {
          kind: 'methode',
          label: 'Règle de la chaîne',
          items: [
            "Pour u dérivable et plus grande que 0 sur un intervalle : $(\\ln(u(x)))' = \\dfrac{u'(x)}{u(x)}$.",
            "Le domaine de $x \\mapsto \\ln(u(x))$ est l'ensemble des x tels que $u(x)>0$. Ce n'est " +
              'jamais simplement le domaine de u.',
          ],
        },
        {
          kind: 'exempleLibre',
          blocks: [
            {
              kind: 'para',
              text:
                '$f(x) = \\ln(x^2+1)$ : domaine ℝ tout entier (car $x^2+1 \\ge 1 > 0$ toujours) $\\implies ' +
                "f'(x) = \\dfrac{2x}{x^2+1}$.",
            },
            { kind: 'para', text: "$g(x) = \\ln(x-3)$ : domaine $]3;+\\infty[$ $\\implies g'(x) = \\dfrac{1}{x-3}$." },
          ],
        },
        {
          kind: 'piege',
          text: "$(\\ln(x))'$ **n'est pas** x : c'est $\\dfrac{1}{x}$ ! Quand on se presse, on confond " +
            'souvent la fonction avec sa dérivée.',
        },
        {
          kind: 'methode',
          label: 'Dériver logₐ(u(x))',
          items: [
            R`Pour $u$ dérivable et plus grande que 0 : $\left(\log_a(u(x))\right)' = \dfrac{u'(x)}{u(x) \cdot \ln(a)}$. C'est la règle de la chaîne, avec en plus le facteur $\dfrac{1}{\ln(a)}$.`,
            R`Par exemple, $\left(\log_2\left(3x^2+1\right)\right)' = \dfrac{6x}{\left(3x^2+1\right)\ln(2)}$, sur $\mathbb{R}$ tout entier.`,
          ],
        },
        {
          kind: 'methode',
          label: 'Logarithme d\'une valeur absolue',
          items: [
            "$(\\ln|x|)' = \\dfrac{1}{x}$ pour **tout** $x \\neq 0$. Sur $]0;+\\infty[$, c'est $(\\ln " +
              "x)'$. Sur $]-\\infty;0[$, $\\ln|x| = \\ln(-x)$. Sa dérivée est $\\dfrac{-1}{-x} = " +
              '\\dfrac{1}{x}$ (règle de la chaîne).',
            "Plus généralement, $(\\ln|u(x)|)' = \\dfrac{u'(x)}{u(x)}$ là où $u(x) \\neq 0$. Le domaine " +
              "de $\\ln|u|$ est l'ensemble des x tels que $u(x) \\neq 0$.",
            "Lien avec les primitives ([[6e-6h/primitives-integrales#primitives-usuelles]]) : lue à l'envers, " +
              "$(\\ln|x|)' = \\dfrac{1}{x}$ dit qu'une primitive de $\\dfrac{1}{x}$ est $\\ln|x|$.",
          ],
        },
        {
          kind: 'exemple',
          badge: 'ln|x² − 4|',
          formula:
            'Détermine le domaine et la dérivée de $f(x) = \\ln\\left|x^2-4\\right|$. Puis décris son ' +
            'comportement près de $x = -2$ et de $x = 2$.',
          steps: [
            { tag: 'domaine — l\'argument doit être non nul', text: '$x^2 - 4 \\neq 0 \\iff x \\neq \\pm2$ : $\\text{dom} f = \\mathbb{R} \\setminus \\{-2;2\\}$' },
            { tag: 'dérivée — (ln|u|)′ = u′⁄u', text: '$f\'(x) = \\dfrac{2x}{x^2-4}$' },
            { tag: 'près de ±2', text: '$\\left|x^2-4\\right| \\to 0^+$, donc $f(x) \\to -\\infty$ : asymptotes verticales $x = -2$ et $x = 2$' },
          ],
          result: { tag: 'résultat', text: '$f\'(x) = \\dfrac{2x}{x^2-4}$ sur $\\mathbb{R} \\setminus \\{-2;2\\}$, deux asymptotes verticales' },
        },
        {
          kind: 'methode',
          label: 'Dérivation logarithmique',
          items: [
            'Pour dériver un produit ou un quotient compliqué, on peut poser $g = \\ln|f|$ (avec $f ' +
              "\\neq 0$ sur l'intervalle). On dérive g, souvent beaucoup plus simple grâce aux " +
              "propriétés du logarithme. Puis on revient à $f' = f \\cdot g'$.",
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — dérivation logarithmique',
          blocks: [
            { kind: 'para', text: '$f(x) = x^2 \\cdot \\sqrt{x+1}$, pour $x>0$ (où $f(x)>0$).' },
            {
              kind: 'para',
              text:
                '$\\ln(f(x)) = 2\\ln(x) + \\dfrac{1}{2} \\cdot \\ln(x+1) \\implies ' +
                '\\dfrac{f\'(x)}{f(x)} = \\dfrac{2}{x} + \\dfrac{1}{2(x+1)}$',
            },
            {
              kind: 'para',
              text:
                "D'où $f'(x) = f(x) \\cdot \\left(\\dfrac{2}{x} + \\dfrac{1}{2(x+1)}\\right)$. C'est bien " +
                'plus direct que la règle du produit avec celle de la racine.',
            },
          ],
        },
        {
          kind: 'exemple',
          badge: 'étudier un signe avec ln',
          formula: 'Étudie les variations de $f(x) = x\\ln(x) - x$ sur $]0;+\\infty[$.',
          steps: [
            { tag: 'dérivée — règle du produit', text: '$f\'(x) = \\ln(x) + x\\cdot\\dfrac{1}{x} - 1 = \\ln(x)$' },
            { tag: 'signe de ln (point [[#inequations]])', text: '$f\'(x) < 0$ sur $]0;1[$ et $f\'(x) > 0$ sur $]1;+\\infty[$' },
          ],
          result: { tag: 'résultat', text: 'f décroît puis croît : **minimum en x = 1**, $f(1) = 0 - 1 = -1$.' },
        },
        {
          kind: 'methode',
          label: 'Tangente à une courbe logarithmique',
          items: [
            "Au point d'abscisse $x_0$ du domaine, la tangente a pour équation $y = f'(x_0)(x - x_0) " +
              "+ f(x_0)$. Il suffit de calculer $f(x_0)$ et $f'(x_0)$, en valeurs exactes.",
            'Tangente **parallèle** à une droite $y = mx + q$ : elle a la même pente. On résout donc ' +
              "$f'(x) = m$ **dans le domaine** de f. Chaque solution gardée donne une tangente.",
            "Tangente **passant par un point** P qui n'est pas sur la courbe : écris la tangente au " +
              "point d'abscisse $a$ (inconnue). Écris que P vérifie cette équation. Puis résous en $a$.",
          ],
        },
        {
          kind: 'exemple',
          badge: 'tangente à ln passant par l\'origine',
          formula: 'Détermine la tangente au graphique de $f(x) = \\ln(x)$ qui passe par l\'origine du repère.',
          steps: [
            {
              tag: 'tangente au point d\'abscisse a',
              text: '$f(a) = \\ln(a)$ et $f\'(a) = \\dfrac{1}{a}$, donc $y = \\dfrac{1}{a}(x - a) + \\ln(a)$',
            },
            {
              tag: 'O(0 ; 0) vérifie cette équation',
              text: '$0 = \\dfrac{1}{a}(0 - a) + \\ln(a) \\iff -1 + \\ln(a) = 0 \\iff a = e$',
            },
          ],
          result: { tag: 'résultat', text: '$y = \\dfrac{x}{e}$ : la tangente au point $(e\\,;1)$ passe par l\'origine.' },
        },
        {
          kind: 'application',
          titre: 'Lire un taux de croissance directement sur un graphique économique',
          illustrations: [
            {
              kind: 'curvePlot',
              curves: [{ fn: (t) => 100 * Math.exp(0.05 * t), tone: 'accent' }],
              xMin: 0,
              xMax: 40,
              xTicks: [0, 20, 40],
              fixedYRange: { min: 0, max: 800 },
              points: [
                { x: 0, y: 100, label: 'f(0)=100', tone: 'accent', labelPos: 'right' },
                { x: 40, y: 739, label: 'f(40)≈739', tone: 'accent', labelPos: 'left' },
              ],
              xAxisLabel: 't (années)',
              yAxisLabel: 'f(t)',
              caption:
                "Un chiffre d'affaires qui croît à taux constant de 5 %/an : $f(t) = 100\\,e^{0{,}05t}$. " +
                "La courbe se creuse de plus en plus. Il est difficile d'y lire une pente précise.",
            },
            {
              kind: 'curvePlot',
              curves: [{ fn: (t) => Math.log(100 * Math.exp(0.05 * t)), tone: 'good' }],
              xMin: 0,
              xMax: 40,
              xTicks: [0, 20, 40],
              fixedYRange: { min: 0, max: 7 },
              xAxisLabel: 't (années)',
              yAxisLabel: 'ln(f(t))',
              caption:
                'La **même** croissance, mais en traçant $\\ln(f(t))$ : une droite. Sa pente (0,05) ' +
                '**est** directement le taux de croissance relatif. Plus besoin de calculer ' +
                "$\\dfrac{f'(t)}{f(t)}$ : il suffit de lire la pente sur ce graphique.",
            },
          ],
          text:
            "En économie, le rapport $\\dfrac{f'(x)}{f(x)}$ que tu viens de calculer s'appelle la " +
            "dérivée logarithmique. Il a un sens concret très utilisé : c'est le **taux de " +
            "croissance relatif** (ou instantané) de la grandeur f. On l'exprime souvent en pour " +
            "cent. Prends un chiffre d'affaires, un PIB ou une population $f(t)$ au temps t. Alors " +
            "$f'(t)/f(t)$ donne sa vitesse de croissance **par rapport à** sa taille actuelle. Ce " +
            "n'est pas sa variation en nombre, mais en part de sa taille. C'est pour cela que les " +
            'économistes tracent souvent $\\ln(f(t))$ plutôt que $f(t)$. Sur un tel graphique, une ' +
            'croissance à taux constant (exponentielle) devient une simple droite. Sa pente **est** ' +
            "directement ce taux de croissance. C'est le même principe que le repère " +
            'semi-logarithmique du point [[#echelle-logarithmique]].',
          domaines: ['Économie', 'Finance'],
        },
        {
          kind: 'entrainement',
          title: 'Domaine, dérivée et dérivation logarithmique',
          generatorId: '6gen16',
          description: [
            "Trouve le domaine et calcule la dérivée d'une fonction logarithme composée. Utilise " +
              'aussi la dérivée logarithmique pour un exposant qui contient x.',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 16. Domaine, dérivée et dérivation logarithmique »',
        },
        {
          kind: 'entrainement',
          title: 'Tangentes aux courbes logarithmiques',
          generatorId: '6gen87',
          description: [
            "Écris l'équation d'une tangente à une courbe logarithme. En un point donné, parallèle à " +
              'une droite (une ou deux tangentes ?), ou passant par un point hors de la courbe.',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 87. Tangentes aux courbes logarithmiques »',
        },
        {
          kind: 'historique',
          titre: 'Deux savants flamands trouvent un logarithme sous une hyperbole',
          text:
            '**Grégoire de Saint-Vincent** (1584–1667) est né à Bruges. ' +
            'Ce jésuite enseigne les mathématiques à Anvers, à Louvain, puis à Gand. ' +
            'En 1647, il publie à Anvers un très gros livre de géométrie, l\'« Opus geometricum ». ' +
            'Il y étudie l\'aire sous l\'hyperbole $y = \\dfrac{1}{x}$. Il découvre une régularité étonnante. ' +
            'L\'aire entre $1$ et $2$ est la même qu\'entre $2$ et $4$, ou entre $4$ et $8$. ' +
            'Quand on multiplie les bornes par un même nombre, on ajoute toujours la même aire. ' +
            'En 1649, son ancien élève **Alphonse Antoine de Sarasa**, né à Nieuport, fait le lien. ' +
            'Cette aire change les produits en sommes, comme un logarithme ! ' +
            'Aujourd\'hui, on le comprend grâce à ce point : $(\\ln x)\' = \\dfrac{1}{x}$. ' +
            'Avec les intégrales, on montre que l\'aire sous $\\dfrac{1}{x}$, entre $1$ et $x$, vaut $\\ln x$.',
          image: {
            src: '/images/historique/saint-vincent.jpg',
            alt: 'Portrait gravé de Grégoire de Saint-Vincent, de profil, dans un médaillon ovale',
            caption:
              'Grégoire de Saint-Vincent, gravure de Gerard de Groos (Rijksmuseum, Amsterdam, CC0). Domaine public.',
          },
        },
      ],
    },
    {
      id: 'croissances-comparees',
      number: 10,
      title: R`Limites et croissances comparées`,
      kicker: R`exponentielles ≫ puissances ≫ logarithmes, en limites et en dérivées ; formes ∞ − ∞ et 0 × ∞`,
      titreCourt: R`Croissances comparées`,
      partie: 'Dériver et comparer',
      // Redécoupage du 16/12/2026 (synthèses du manuel) : héritier principal de l'ancien point « limites ».
      anciensIds: ['limites'],
      essentiel: [
        'Pour $a>1$ : $\\log_a(x)$ tend vers −∞ en $0^+$ et vers +∞ en +∞ (très lentement). La ' +
          'droite $x = 0$ est asymptote verticale.',
        'Croissance comparée : $\\lim\\limits_{x \\to +\\infty} \\dfrac{\\ln(x)}{x^k} = 0$ pour $k>0$, et $\\lim\\limits_{x \\to 0^+} x\\ln(x) = 0$. Les exponentielles dominent les puissances, qui dominent les logarithmes.',
      ],
      enTroisPhrases: [
        'On cherche les limites des fonctions logarithmes.',
        'Pour $a>1$, $\\log_a(x)$ tend vers $-\\infty$ en $0^+$ et vers $+\\infty$ en $+\\infty$, très lentement.',
        'Les exponentielles dominent les puissances, qui dominent les logarithmes.',
      ],
      cartes: [
        { question: '$\\lim\\limits_{x \\to +\\infty} x\\ln(x)$ : est-ce une forme indéterminée ?', reponse: 'Non : les deux facteurs tendent vers +∞, donc le produit aussi.' },
        { question: '$\\lim\\limits_{x \\to +\\infty} \\left(x - \\ln(x)\\right)$ ?', reponse: '$x\\left(1 - \\dfrac{\\ln(x)}{x}\\right) \\to +\\infty$.' },
        { question: R`Range $e^x$, $x^{10}$ et $\ln(x)$ pour $x$ très grand.`, reponse: R`$\ln(x) < x^{10} < e^x$ pour $x$ assez grand.` },
        { question: R`$\lim\limits_{x \to +\infty} \dfrac{\ln(x)}{\sqrt{x}}$ ?`, reponse: R`$0$ : croissance comparée avec $k = \dfrac{1}{2}$.` },
      ],
      origineCartes: ['limites:2', 'limites:3', null, null],
      utilise: [
        { cible: '6e-6h/fonctions-exponentielles#calcul-limites', poids: 'indispensable', rappel: 'Dominance ($a > 1$) : $\\lim\\limits_{x \\to +\\infty} \\dfrac{x^n}{a^x} = 0$. Limite fondamentale : $\\lim\\limits_{x \\to 0} \\dfrac{e^x - 1}{x} = 1$.' },
      ],
      origineBlocs: ['limites:0', 'limites:1', 'limites:2', 'limites:3', 'limites:4', 'limites:5', 'limites:6', 'limites:7', 'limites:8', null, null, 'limites:9', 'limites:10', 'limites:11', 'limites:12', null, 'limites:13', 'limites:17', null],
      blocks: [
        { kind: 'video', title: 'Calculer des limites', youtubeId: '7sw4Ch5blnY' },
        {
          kind: 'definition',
          label: 'Limites fondamentales',
          items: [
            "Pour toute base a>0, a≠1, le sens des limites dépend de a. C'est exactement comme le " +
              'sens de variation vu au point [[#caracteristiques-graphiques]] :',
            'Si $a>1$ : $\\displaystyle\\lim_{x \\to 0^+} \\log_a(x) = -\\infty$, ' +
              '$\\displaystyle\\lim_{x \\to +\\infty} \\log_a(x) = +\\infty$.',
            'Si $0<a<1$ : $\\displaystyle\\lim_{x \\to 0^+} \\log_a(x) = +\\infty$, ' +
              '$\\displaystyle\\lim_{x \\to +\\infty} \\log_a(x) = -\\infty$.',
            'Dans les deux cas, la limite en $0^+$ donne au graphique son asymptote verticale en ' +
              'x=0. Celle en +∞ est infinie, mais la courbe y monte **très, très lentement** si a>1. ' +
              'Cas particulier a=e (>1, donc premier cas) : $\\displaystyle\\lim_{x \\to 0^+} \\ln(x) = ' +
              '-\\infty$, $\\displaystyle\\lim_{x \\to +\\infty} \\ln(x) = +\\infty$.',
          ],
        },
        {
          kind: 'methode',
          label: 'Croissance comparée',
          items: [
            "Pour toute base a>1, $\\log_a(x)$ est dominé par **n'importe quelle** puissance de x " +
              "d'exposant positif, même tout petit. « Dominé » veut dire : il finit par être tout " +
              "petit à côté d'elle.",
            '$\\displaystyle\\lim_{x \\to +\\infty} \\dfrac{\\log_a(x)}{x^k} = 0$ pour tout réel k>0, pour ' +
              'toute base a>1 (dont a=e).',
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'curvePlot',
            curves: [
              { fn: Math.sqrt, tone: 'good', xMin: 0 },
              { fn: Math.cbrt, tone: 'bad', xMin: 0 },
              { fn: Math.log, tone: 'accent', xMin: 0.05 },
            ],
            xMin: -10,
            xMax: 220,
            xTicks: [100, 200],
            fixedYRange: { min: -3.5, max: 16 },
            textLabels: [
              { x: 8, y: 14.6, text: 'y=√x', tone: 'good', anchor: 'start' },
              { x: 8, y: 12.6, text: 'y=∛x', tone: 'bad', anchor: 'start' },
              { x: 8, y: 10.6, text: 'y=ln x', tone: 'accent', anchor: 'start' },
              { x: 55, y: 2, text: 'ln repasse sous ∛x (x≈93)', tone: 'accent', anchor: 'start' },
            ],
            points: [{ x: 93.3, y: Math.log(93.3), label: '', tone: 'accent' }],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption:
              'ln comparée à deux fonctions « racines », elles-mêmes déjà très lentes. La racine ' +
              'carrée reste au-dessus de ln pour tout x>0. La racine cubique, elle, se laisse dépasser ' +
              'un moment (entre x≈6 et x≈93). Mais elle finit par repasser devant et ne redescend plus ' +
              'jamais. La fonction ln croît plus lentement que √x et que ∛x. Elle croît plus lentement ' +
              'que toute puissance $x^k$ avec k>0, même pour k tout petit.',
          },
        },
        {
          kind: 'atelier',
          tag: 'croissance-comparee-log-widget',
          label: 'Manipule toi-même — qui finit par gagner ?',
          caption:
            "Élargis la fenêtre jusqu'à 10⁶ et regarde l'ordre des courbes changer. La racine ∛x se " +
            'laisse dépasser par ln x entre 6,4 et 93,4, puis repasse devant pour toujours. Avec xᵏ ' +
            "et k = 0,1, il faut attendre environ 3,4 × 10¹⁵. Sur une petite fenêtre, l'ordre " +
            'observé peut tromper : seule la limite en +∞ décide.',
        },
        {
          kind: 'application',
          titre: 'Pourquoi un algorithme « en log n » est redoutablement rapide',
          image: {
            src: '/images/application/dictionary.jpg',
            alt: 'Dictionnaire ouvert',
            caption: 'Un dictionnaire — chercher un mot en l\'ouvrant d\'abord au milieu, puis en répétant, est exactement la recherche dichotomique du texte. Photo : Dr. Marcus Gossler, CC BY-SA 3.0, via Wikimedia Commons.',
          },
          illustrations: [
            {
              kind: 'curvePlot',
              curves: [
                { fn: (n) => Math.log2(Math.max(n, 1)), tone: 'good' },
                { fn: (n) => n, tone: 'bad' },
              ],
              xMin: 0,
              xMax: 100,
              xTicks: [0, 50, 100],
              fixedYRange: { min: 0, max: 60 },
              textLabels: [
                { x: 30, y: 10, text: 'dichotomique : log₂(n)', tone: 'good', anchor: 'start' },
                { x: 5, y: 50, text: 'naïve : n', tone: 'bad', anchor: 'start' },
              ],
              xAxisLabel: 'n (taille des données)',
              yAxisLabel: 'comparaisons',
              caption:
                'Nombre de comparaisons nécessaires selon la taille n. La recherche naïve (rouge) monte ' +
                'en ligne droite : elle sort même du cadre dès n = 60. La recherche dichotomique (verte) ' +
                'reste presque plate.',
            },
            {
              kind: 'curvePlot',
              curves: [{ fn: (k) => Math.log2(Math.pow(10, k)), tone: 'good' }],
              xMin: 0,
              xMax: 9,
              xTicks: [0, 3, 6, 9],
              fixedYRange: { min: 0, max: 32 },
              points: [{ x: 9, y: 29.9, label: '10⁹ données → ≈30 comparaisons', tone: 'good', labelPos: 'left' }],
              xAxisLabel: 'n = 10ᵏ',
              yAxisLabel: 'comparaisons (log₂n)',
              caption:
                'Chaque facteur 10 de plus sur la taille des données (k+1) ne coûte que +log₂(10)≈3,32 ' +
                'comparaisons en plus. On obtient une droite très plate, alors que la taille des ' +
                'données, elle, est multipliée à chaque pas.',
            },
          ],
          text:
            'En informatique, la recherche dichotomique cherche par exemple un mot dans un ' +
            'dictionnaire trié. À chaque étape, elle divise par 2 les possibilités qui restent. Elle ' +
            "ne demande jamais plus d'environ $\\log_2(n)$ étapes pour trouver un élément parmi n. " +
            "C'est exactement la croissance très lente que tu viens de voir sur le graphique " +
            'ci-dessus. Par exemple, chercher un élément parmi un **milliard** ($10^9$) de données ' +
            'triées prend au plus 30 comparaisons environ ($\\log_2(10^9)\\approx 29{,}9$). Une ' +
            "recherche naïve, élément par élément, pourrait en demander jusqu'à un milliard. Ici, la " +
            'lenteur du logarithme devient un avantage. Grâce à elle, la recherche dichotomique, les ' +
            "arbres binaires ou certaines bases de données traitent d'énormes quantités de données " +
            'presque instantanément.',
          domaines: ['Informatique', 'Algorithmique'],
        },
        {
          kind: 'methode',
          label: 'Classement complet des croissances',
          items: [
            'On sait ([[6e-6h/fonctions-exponentielles#calcul-limites]]) que $e^x$ finit toujours par ' +
              'dominer tout polynôme. Ce point ajoute le troisième étage du classement. Les fonctions ' +
              'logarithmes sont, à leur tour, dominées par **toute** fonction puissance de degré plus ' +
              'grand que 0. Plus précisément, pour a>1, n>0, b>1, et x assez grand : $a^x > x^n > ' +
              '\\log_b(x)$.',
            'Les exponentielles (base > 1) dominent toujours les puissances (degré > 0). Les ' +
              'puissances dominent toujours les logarithmes (base > 1). Cet ordre reste vrai même si, ' +
              "au départ, la base ou le degré semblent avantager l'un des deux camps.",
            "Le mot important est **« finit par »** : sur un petit intervalle, l'ordre observé peut " +
              "être tout autre. Les deux graphiques ci-dessous montrent cet écart. D'un côté, ce qu'on " +
              "voit près de l'origine. De l'autre, ce qui se passe vraiment en $+\\infty$.",
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'curvePlot',
            curves: [
              { fn: (x) => x, tone: 'faint' },
              { fn: (x) => x * x, tone: 'good', xMax: 3.28 },
              { fn: (x) => x * x * x, tone: 'bad', xMin: -1.27, xMax: 2.2 },
              { fn: Math.exp, tone: 'accent', xMax: 2.36 },
            ],
            xMin: -1.6,
            xMax: 3.6,
            xTicks: [1, 2, 3],
            fixedYRange: { min: -2, max: 10.5 },
            textLabels: [
              { x: -1.55, y: 9.6, text: 'y=eˣ', tone: 'accent', anchor: 'start' },
              { x: -1.55, y: 8.4, text: 'y=x³', tone: 'bad', anchor: 'start' },
              { x: -1.55, y: 7.2, text: 'y=x²', tone: 'good', anchor: 'start' },
              { x: -1.55, y: 6, text: 'y=x', tone: 'faint', anchor: 'start' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption:
              'Vue rapprochée. Sur cette fenêtre, eˣ ne domine pas du tout : x³ la rattrape en x≈1,86 ' +
              'et passe devant. Elle ne repasse derrière que bien plus loin. Conclure ici « eˣ croît ' +
              "moins vite que x³ » serait une erreur de lecture. Il faut regarder plus loin : c'est ce " +
              'que fait le graphique suivant.',
          },
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'curvePlot',
            curves: [
              { fn: (x) => x, tone: 'faint' },
              { fn: (x) => x * x, tone: 'good' },
              { fn: (x) => x * x * x, tone: 'bad', xMin: -1.2 },
              { fn: Math.exp, tone: 'accent', xMax: 6.15 },
            ],
            xMin: -1.8,
            xMax: 6.2,
            xTicks: [2, 4, 6],
            fixedYRange: { min: -45, max: 440 },
            textLabels: [
              { x: -1.75, y: 415, text: 'y=eˣ', tone: 'accent', anchor: 'start' },
              { x: -1.75, y: 355, text: 'y=x³', tone: 'bad', anchor: 'start' },
              { x: -1.75, y: 295, text: 'y=x²', tone: 'good', anchor: 'start' },
              { x: -1.75, y: 235, text: 'y=x', tone: 'faint', anchor: 'start' },
            ],
            points: [
              { x: 4.5364, y: Math.exp(4.5364), label: 'eˣ dépasse x³', tone: 'accent', labelPos: 'right' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption:
              "Même famille de courbes, fenêtre élargie (attention : l'échelle verticale va maintenant " +
              "jusqu'à 440). La courbe de eˣ rattrape puis dépasse pour toujours x³ en x≈4,54. " +
              "Ensuite, elle s'en écarte de plus en plus vite. Pendant ce temps, y=x et y=x² sont " +
              "écrasées par le changement d'échelle : elles semblent collées à l'axe. C'est exactement " +
              'ce que veut dire « dominées ».',
          },
        },
        {
          kind: 'definition',
          label: 'Le même classement pour les dérivées',
          items: [
            R`Prends une base $a>1$, un degré $n>0$ et une base $b>1$. Les trois fonctions $a^x$, $x^n$ et $\log_b(x)$ tendent vers $+\infty$ en $+\infty$.`,
            R`Leurs dérivées se classent dans le même ordre : $\displaystyle\lim_{x \to +\infty} \dfrac{\left(a^x\right)'}{\left(x^n\right)'} = +\infty$ et $\displaystyle\lim_{x \to +\infty} \dfrac{\left(x^n\right)'}{\left(\log_b(x)\right)'} = +\infty$.`,
            R`Autrement dit, loin vers la droite, une exponentielle monte infiniment plus vite qu'une puissance. Et une puissance monte infiniment plus vite qu'un logarithme.`,
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'curvePlot',
            curves: [
              { fn: (x) => Math.log10(x), tone: 'faint', xMin: 1 },
              { fn: (x) => 2 * Math.log10(x), tone: 'good', xMin: 1 },
              { fn: (x) => 3 * Math.log10(x), tone: 'bad', xMin: 1 },
              { fn: (x) => x * Math.LOG10E, tone: 'accent', xMin: 0, xMax: 9.2 },
            ],
            xMin: 0,
            xMax: 12.5,
            xTicks: [2, 4, 6, 8, 10, 12],
            yTicks: [0, 1, 2, 3, 4],
            yTickLabels: { 0: '1', 1: '10', 2: '100', 3: '1 000', 4: '10 000' },
            fixedYRange: { min: -0.25, max: 4.2 },
            textLabels: [
              { x: 7.0, y: 3.85, text: 'y=eˣ', tone: 'accent', anchor: 'start' },
              { x: 11.0, y: 3.55, text: 'y=x³', tone: 'bad', anchor: 'start' },
              { x: 11.0, y: 2.45, text: 'y=x²', tone: 'good', anchor: 'start' },
              { x: 11.0, y: 1.3, text: 'y=x', tone: 'faint', anchor: 'start' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption: R`Les mêmes fonctions $x$, $x^2$, $x^3$ et $e^x$ dans un repère semi-logarithmique : l'axe vertical est gradué en puissances de 10. La courbe de $e^x$ devient une droite. Les puissances, elles, s'aplatissent. Après $x \approx 4{,}5$, $e^x$ dépasse $x^3$ et ne se fait plus jamais rattraper.`,
          },
        },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — forme indéterminée 0 × (−∞)',
          blocks: [
            { kind: 'para', text: '$\\displaystyle\\lim_{x \\to 0^+} x \\cdot \\ln(x) = 0$' },
            {
              kind: 'para',
              text:
                "Bien que $\\ln(x) \\to -\\infty$, le facteur $x \\to 0$ l'emporte et « écrase » cette " +
                "chute. C'est un résultat classique de croissance comparée, qui répond à celui en " +
                "l'infini.",
            },
          ],
        },
        {
          kind: 'exemple',
          badge: 'forme ∞ − ∞ : regrouper',
          formula: 'Calcule $\\displaystyle\\lim_{x \\to +\\infty} \\left[\\ln\\left(x^2+1\\right) - 2\\ln(x)\\right]$.',
          steps: [
            { tag: 'forme indéterminée ∞ − ∞ : regrouper en un seul ln', text: '$\\ln\\left(x^2+1\\right) - 2\\ln(x) = \\ln\\left(\\dfrac{x^2+1}{x^2}\\right) = \\ln\\left(1 + \\dfrac{1}{x^2}\\right)$' },
            { tag: 'limite de l\'argument', text: '$1 + \\dfrac{1}{x^2} \\to 1$, et $\\ln(1) = 0$' },
          ],
          result: { tag: 'résultat', text: '$\\displaystyle\\lim_{x \\to +\\infty} \\left[\\ln\\left(x^2+1\\right) - 2\\ln(x)\\right] = 0$' },
        },
        {
          kind: 'exemple',
          badge: 'forme ∞ − ∞ : factoriser',
          formula: 'Calcule $\\displaystyle\\lim_{x \\to +\\infty} \\left(x - \\ln(x)\\right)$.',
          steps: [
            { tag: 'mettre le terme dominant en évidence', text: '$x - \\ln(x) = x\\left(1 - \\dfrac{\\ln(x)}{x}\\right)$' },
            { tag: 'croissance comparée (k = 1)', text: '$\\dfrac{\\ln(x)}{x} \\to 0$, donc la parenthèse tend vers 1' },
          ],
          result: { tag: 'résultat', text: '$\\displaystyle\\lim_{x \\to +\\infty} \\left(x - \\ln(x)\\right) = +\\infty$' },
        },
        {
          kind: 'exemple',
          badge: 'une puissance du logarithme',
          formula: 'Calcule $\\displaystyle\\lim_{x \\to +\\infty} \\dfrac{(\\ln x)^2}{x}$.',
          steps: [
            { tag: 'faire apparaître une croissance comparée connue', text: '$\\dfrac{(\\ln x)^2}{x} = \\left(\\dfrac{\\ln(x)}{\\sqrt{x}}\\right)^2$' },
            { tag: 'croissance comparée (k = 1⁄2)', text: '$\\dfrac{\\ln(x)}{x^{1/2}} \\to 0$' },
          ],
          result: { tag: 'résultat', text: '$\\displaystyle\\lim_{x \\to +\\infty} \\dfrac{(\\ln x)^2}{x} = 0^2 = 0$' },
        },
        {
          kind: 'exemple',
          badge: 'une exponentielle au dénominateur',
          formula: R`Calcule $\displaystyle\lim_{x \to +\infty} \dfrac{4x^3 + 5x^2}{3x^2 + 1{,}5^x}$.`,
          steps: [
            { tag: 'repérer le terme qui domine', text: R`En haut, une puissance : $4x^3$. En bas, une exponentielle de base $1{,}5 > 1$ : $1{,}5^x$ domine $3x^2$.` },
            { tag: 'mettre ces termes en évidence', text: R`$\dfrac{4x^3 + 5x^2}{3x^2 + 1{,}5^x} = \dfrac{x^3}{1{,}5^x} \cdot \dfrac{4 + \frac{5}{x}}{\frac{3x^2}{1{,}5^x} + 1}$` },
            { tag: 'croissance comparée', text: R`$\dfrac{x^3}{1{,}5^x} \to 0$ et $\dfrac{3x^2}{1{,}5^x} \to 0$ : la seconde fraction tend vers $4$.` },
          ],
          result: { tag: 'résultat', text: R`$\displaystyle\lim_{x \to +\infty} \dfrac{4x^3 + 5x^2}{3x^2 + 1{,}5^x} = 0 \cdot 4 = 0$` },
        },
        {
          kind: 'piege',
          text:
            "$\\displaystyle\\lim_{x \\to +\\infty} x \\cdot \\ln(x)$ **n'est pas** une forme indéterminée " +
            '! Les deux facteurs tendent vers +∞, donc leur produit tend directement vers +∞. ' +
            "Inutile (et faux) d'utiliser la croissance comparée ici.",
        },
        {
          kind: 'astuce',
          label: 'Un domaine, pas une frontière',
          text:
            "$\\ln$ n'existe tout simplement pas pour les réels négatifs. Une expression comme " +
            "$\\displaystyle\\lim_{x \\to -\\infty} \\ln(x)$ n'a donc **aucun sens** : ni +∞, ni −∞, ni " +
            "0. C'est la question elle-même qui est mal posée.",
        },
        {
          kind: 'astuce',
          label: 'Dans une même famille',
          text: R`Compare deux fonctions de la même famille, pour $x$ assez grand. Entre deux exponentielles, la plus grande base gagne. Entre deux puissances, le plus grand degré gagne. Entre deux logarithmes de base plus grande que 1, c'est la plus **petite** base qui gagne : $\log_2(x) > \log_{10}(x)$ dès que $x>1$.`,
        },
      ],
    },
    {
      id: 'exprimer-avec-exp',
      number: 11,
      title: R`Exprimer une fonction avec l’exponentielle de base e`,
      kicker: R`aˣ = e^(x ln a), r·a^(sx+t) = C·e^(kx), g(x)^h(x) = e^(h(x)·ln g(x)) ; dérivées logarithmiques et formes 1^∞, 0⁰, ∞⁰`,
      titreCourt: R`Passer par la base e`,
      partie: 'Dériver et comparer',
      essentiel: [
        R`$a^x = e^{x\ln(a)}$ et, si $g(x)>0$, $(g(x))^{h(x)} = e^{h(x)\ln(g(x))}$. On dérive alors par la règle de la chaîne.`,
        '$\\lim\\limits_{u \\to 0} \\dfrac{\\ln(1+u)}{u} = 1$. Formes $1^{\\infty}$, $0^{0}$, $(+\\infty)^{0}$ : écris $f(x)^{g(x)} = e^{g(x)\\ln f(x)}$.',
      ],
      enTroisPhrases: [
        R`Toute exponentielle s'écrit avec $e$ : $a^x = e^{x\ln(a)}$.`,
        'Avec un exposant variable, écris $(g(x))^{h(x)} = e^{h(x) \\cdot \\ln(g(x))}$ avant de dériver.',
        R`Les formes $1^{\infty}$, $0^{0}$ et $(+\infty)^{0}$ se calculent aussi avec cette écriture.`,
      ],
      cartes: [
        { question: R`Écris $3^x$ avec l'exponentielle de base $e$.`, reponse: R`$3^x = e^{x\ln(3)}$.` },
        { question: R`Comment dériver $x^x$, pour $x>0$ ?`, reponse: R`$x^x = e^{x\ln(x)}$, donc $\left(x^x\right)' = \left(\ln(x) + 1\right) \cdot x^x$.` },
        { question: '$\\lim\\limits_{x \\to 0^+} x^{x}$ ?', reponse: '$x^{x} = e^{x\\ln x}$ et $x\\ln x \\to 0$ : la limite vaut $e^0 = 1$.' },
        { question: '$\\lim\\limits_{x \\to +\\infty} \\left(1+\\dfrac{1}{x}\\right)^{x}$ ?', reponse: '$e$ : la forme $1^{\\infty}$ ne vaut pas 1.' },
      ],
      origineCartes: [null, null, 'limites:0', 'limites:1'],
      utilise: [
        { cible: '6e-6h/fonctions-exponentielles#deriver-exponentielle', poids: 'indispensable', rappel: '$(a^x)\' = \\ln(a) \\cdot a^x$ ; comme $\\ln(e) = 1$, $(e^x)\' = e^x$. Exposant composé : $\\left(a^{f(x)}\\right)\' = f\'(x) \\cdot a^{f(x)} \\cdot \\ln(a)$.' },
        { cible: '6e-6h/fonctions-exponentielles#calcul-limites', poids: 'indispensable', rappel: 'Dominance ($a > 1$) : $\\lim\\limits_{x \\to +\\infty} \\dfrac{x^n}{a^x} = 0$. Limite fondamentale : $\\lim\\limits_{x \\to 0} \\dfrac{e^x - 1}{x} = 1$.' },
      ],
      origineBlocs: [null, 'proprietes:50', 'derivee:17', 'derivee:18', 'derivee:19', 'limites:14', 'limites:15', 'limites:16', 'limites:18', 'limites:19', 'limites:20', 'limites:21', 'limites:22', 'limites:23', null, null, 'limites:24', 'limites:25'],
      blocks: [
        {
          kind: 'definition',
          label: 'Toute exponentielle s’écrit avec e',
          items: [
            R`Le changement de base des exponentielles, avec $b = e$, donne pour $a>0$ et tout réel $x$ : $a^x = e^{x\ln(a)}$. Par exemple, $2^x = e^{x\ln(2)} \approx e^{0{,}693\,x}$.`,
            R`Le graphique de $\exp_a$ s'obtient donc à partir de celui de $\exp$ : on divise toutes les abscisses par $\ln(a)$.`,
            R`De même, si $g(x)>0$, une puissance dont l'exposant contient $x$ s'écrit $(g(x))^{h(x)} = e^{h(x)\ln(g(x))}$. Cette écriture sert à dériver et à calculer des limites.`,
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — réécrire une exponentielle avec une base choisie',
          blocks: [
            {
              kind: 'para',
              text:
                'Toute fonction $f(x) = r \\cdot a^{sx+t}$ ($a>0$, $a \\neq 1$, et $r,s,t$ réels) peut ' +
                "s'écrire $f(x) = C \\cdot b^{kx}$ dans n'importe quelle autre base $b>0$, $b \\neq 1$. " +
                'Voici pourquoi, ligne par ligne :',
            },
            { kind: 'para', text: '$f(x) = r \\cdot a^{sx+t}$' },
            {
              kind: 'para',
              text:
                "$= \\left(r \\cdot a^{t}\\right) \\cdot a^{sx}$ — on **sépare l'exposant** : par $a^{p+q} = " +
                "a^p \\cdot a^q$, $a^{sx+t} = a^{sx} \\cdot a^{t}$. Et $a^{t}$ est une constante, que l'on " +
                'regroupe avec $r$',
            },
            {
              kind: 'para',
              text:
                '$= \\left(r \\cdot a^{t}\\right) \\cdot b^{\\,(s \\cdot \\log_b(a))\\,x}$ — changement de base ' +
                'des exponentielles appliqué à $a^{sx} = \\left(a^{s}\\right)^{x}$, ou directement $a^{u} ' +
                '= b^{\\,u \\cdot \\log_b(a)}$ avec $u = sx$',
            },
            {
              kind: 'para',
              text:
                '$= C \\cdot b^{kx}$ — en **posant** $C = r \\cdot a^{t}$ et $k = s \\cdot \\log_b(a)$. Ce ' +
                'sont deux constantes, qui ne dépendent pas de $x$. $\\qquad \\blacksquare$',
            },
            {
              kind: 'para',
              text:
                'Application numérique en base $e$, avec $f(x) = 4 \\cdot 3^{5x+2}$ (donc $r=4$, ' +
                '$a=3$, $s=5$, $t=2$) :',
            },
            {
              kind: 'para',
              text:
                '$f(x) = 4 \\cdot 3^{5x+2} = \\left(4 \\cdot 3^{2}\\right) \\cdot 3^{5x} = ' +
                '36 \\cdot 3^{5x}$ — séparation de l\'exposant, avec $4 \\cdot 3^2 = 36$',
            },
            {
              kind: 'para',
              text:
                '$= 36 \\cdot e^{\\,(5\\ln(3))\\,x} \\approx 36 \\cdot e^{5{,}493\\,x}$ — ' +
                'changement de base vers $e$, avec $k = 5\\ln(3) \\approx 5{,}493$',
            },
            {
              kind: 'para',
              text:
                'Le coefficient obtenu est ici un logarithme, ensuite arrondi. En pratique, on ajuste ' +
                'souvent un modèle sur des données réelles. Rien ne dit alors que les constantes de $r ' +
                '\\cdot a^{sx+t}$ soient plus « simples » que celles de $C \\cdot e^{kx}$. Les deux ' +
                'modèles sont exactement équivalents.',
            },
          ],
        },
        {
          kind: 'methode',
          label: 'Pour aller plus loin — exposant lui-même variable',
          items: [
            "Prends une fonction $f(x) = (g(x))^{h(x)}$ (avec $g(x)>0$) : l'exposant dépend lui " +
              'aussi de x. Aucune règle de dérivation « de base » ne couvre ce cas. Mais on peut ' +
              "toujours écrire $f(x) = e^{h(x) \\cdot \\ln(g(x))}$. On obtient une composée, que l'on " +
              'dérive par la règle de la chaîne :',
            '$((g(x))^{h(x)})\' = \\left(h\'(x) \\cdot \\ln(g(x)) + \\dfrac{h(x) \\cdot g\'(x)}{g(x)}\\right) \\cdot (g(x))^{h(x)}$',
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — dérivée d\'une puissance à exposant variable',
          blocks: [
            {
              kind: 'para',
              text:
                'Prends $g$ une fonction dérivable et **toujours plus grande que 0**, et $h$ une ' +
                "fonction dérivable. Il faut absolument que $g$ soit plus grande que 0 : c'est ce qui " +
                "permet d'écrire $\\ln(g(x))$.",
            },
            {
              kind: 'para',
              text:
                '**Étape 1.** Réécris la puissance en base $e$. Par **(P4)** en base $e$, $g(x) = ' +
                'e^{\\ln(g(x))}$. Élève à la puissance $h(x)$ et multiplie les exposants :',
            },
            {
              kind: 'para',
              text: '$\\left((g(x))^{h(x)}\\right)\' = \\left(e^{\\,h(x) \\cdot \\ln(g(x))}\\right)\'$',
            },
            {
              kind: 'para',
              text:
                '**Étape 2.** C\'est maintenant une composée $e^{u(x)}$, avec ' +
                '$u(x) = h(x) \\cdot \\ln(g(x))$. La règle de la chaîne, avec $\\exp\'=\\exp$, ' +
                'donne $(e^{u})\' = u\' \\cdot e^{u}$ :',
            },
            {
              kind: 'para',
              text:
                '$= \\left(h(x) \\cdot \\ln(g(x))\\right)\' \\cdot e^{\\,h(x) \\cdot \\ln(g(x))}$',
            },
            {
              kind: 'para',
              text:
                "**Étape 3.** L'exposant $u$ est un **produit** de deux fonctions. On le dérive par la " +
                "règle du produit $(pq)' = p'q + pq'$, avec $p = h$ et $q = \\ln \\circ\\, g$ :",
            },
            {
              kind: 'para',
              text:
                '$\\left(h(x) \\cdot \\ln(g(x))\\right)\' = h\'(x) \\cdot \\ln(g(x)) + h(x) ' +
                '\\cdot \\left(\\ln(g(x))\\right)\'$',
            },
            {
              kind: 'para',
              text:
                '**Étape 4.** Le dernier morceau se dérive par la règle de la chaîne (point [[#deriver-logarithmes]]) : ' +
                "$\\left(\\ln(g(x))\\right)' = \\dfrac{g'(x)}{g(x)}$. En remplaçant :",
            },
            {
              kind: 'para',
              text:
                '$= h\'(x) \\cdot \\ln(g(x)) + \\dfrac{h(x) \\cdot g\'(x)}{g(x)}$',
            },
            {
              kind: 'para',
              text:
                '**Étape 5.** Il reste à revenir de $e^{\\,h(x) \\cdot \\ln(g(x))}$ à $(g(x))^{h(x)}$ : ' +
                "c'est l'étape 1 lue dans l'autre sens. En regroupant :",
            },
            {
              kind: 'para',
              text:
                '$\\left((g(x))^{h(x)}\\right)\' = \\left(h\'(x) \\cdot \\ln(g(x)) + ' +
                '\\dfrac{h(x) \\cdot g\'(x)}{g(x)}\\right) \\cdot (g(x))^{h(x)} ' +
                '\\qquad \\blacksquare$',
            },
            {
              kind: 'para',
              text:
                "Vérifions sur deux cas connus. Si $h$ est **constante** égale à $n$, alors $h'=0$. Il " +
                "reste $\\dfrac{n \\cdot g'}{g} \\cdot g^{n} = n \\cdot g^{n-1} \\cdot g'$ : la dérivée d'une " +
                "puissance habituelle. Si $g$ est **constante** égale à $a>0$, alors $g'=0$. Il reste " +
                "$h' \\cdot \\ln(a) \\cdot a^{h}$ : la dérivée d'une exponentielle composée " +
                '([[6e-6h/fonctions-exponentielles#deriver-exponentielle]]). La formule générale contient bien les ' +
                'deux règles connues comme cas particuliers.',
            },
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — exposant variable, dérivée logarithmique complète',
          blocks: [
            {
              kind: 'para',
              text:
                '$f(x) = (1+\\sqrt{x})^{2x}$, pour $x>0$. Écris $f(x) = e^{2x \\cdot \\ln(1+\\sqrt{x})}$.',
            },
            {
              kind: 'para',
              text:
                "Dérive d'abord l'exposant, par la règle du produit puis celle de la chaîne : $(2x \\cdot " +
                "\\ln(1+\\sqrt{x}))' = 2\\ln(1+\\sqrt{x}) + 2x \\cdot \\dfrac{1}{2\\sqrt{x}} \\cdot " +
                '\\dfrac{1}{1+\\sqrt{x}} = 2\\ln(1+\\sqrt{x}) + \\dfrac{\\sqrt{x}}{1+\\sqrt{x}}$.',
            },
            {
              kind: 'para',
              text:
                "D'où $f'(x) = \\left(2\\ln(1+\\sqrt{x}) + \\dfrac{\\sqrt{x}}{1+\\sqrt{x}}\\right) \\cdot " +
                '(1+\\sqrt{x})^{2x}$. On peut aussi tout mettre au même dénominateur : $[2(1+\\sqrt{x}) ' +
                '\\cdot \\ln(1+\\sqrt{x}) + \\sqrt{x}] \\cdot (1+\\sqrt{x})^{2x-1}$. Ces dérivées, obtenues ' +
                "avec $\\ln$, s'appellent des **dérivées logarithmiques**.",
            },
          ],
        },
        { kind: 'subheading', text: 'La limite fondamentale en 1' },
        {
          kind: 'definition',
          label: 'À retenir — spécifique à la base e',
          items: [
            'Pour une base a>0, a≠1 au choix, $\\displaystyle\\lim_{u \\to 0} \\log_a(1+u)/u$ vaut ' +
              "$\\log_a'(1) = 1/\\ln(a)$ (point [[#deriver-logarithmes]]). Cette valeur ne vaut exactement 1 que si $\\ln(a)=1$, " +
              "autrement dit pour a=e. C'est justement ce qui rend la base e si pratique :",
            '$\\displaystyle\\lim_{u \\to 0} \\dfrac{\\ln(1+u)}{u} = 1$',
            "C'est le nombre dérivé de $\\ln$ en 1. Cette limite ressemble exactement à la limite " +
              'fondamentale $(e^x-1)/x \\to 1$ ([[6e-6h/fonctions-exponentielles#calcul-limites]], elle aussi ' +
              'propre à la base e).',
          ],
        },
        {
          kind: 'exempleLibre',
          blocks: [{ kind: 'para', text: '$\\displaystyle\\lim_{x \\to 1} \\dfrac{\\ln(x)}{x-1} = 1$ (poser $u = x-1 \\to 0$)' }],
        },
        { kind: 'subheading', text: 'Puissances : les formes $1^{\\infty}$, $0^{0}$ et $(+\\infty)^{0}$' },
        {
          kind: 'para',
          text:
            "Parfois, la base **et** l'exposant varient tous les deux, comme dans $f(x)^{g(x)}$. " +
            'Trois situations ne se règlent pas « de tête ». Une base qui tend vers 1 avec un ' +
            "exposant infini : c'est la forme $1^{\\pm\\infty}$. Une base et un exposant qui tendent " +
            "vers 0 : c'est la forme $0^{0}$. Une base qui tend vers $+\\infty$ avec un exposant qui " +
            "tend vers 0 : c'est la forme $(+\\infty)^{0}$. Ce sont des **formes indéterminées** : on " +
            "ne peut pas connaître la limite sans calcul. Selon l'exercice, elle peut valoir 1, un " +
            'autre nombre plus grand que 0, $+\\infty$ ou 0.',
        },
        {
          kind: 'intuition',
          label: 'Pourquoi « 1 exposant l\'infini » ne vaut-il pas 1 ?',
          text:
            "$1^{n}=1$ pour tout n, mais une base qui **tend vers** 1 n'est jamais égale à 1. Place " +
            "un capital à 100 % par an, avec des intérêts versés n fois dans l'année. En un an, il " +
            'est multiplié par $\\left(1+\\frac{1}{n}\\right)^{n}$ : 2 pour un versement, $2{,}613$ ' +
            'pour 12 versements, $2{,}7146$ pour 365. La base se rapproche de 1 pendant que ' +
            "l'exposant grandit. Les deux effets s'équilibrent… et c'est $e \\approx 2{,}718$ qui " +
            'sort, pas 1.',
        },
        {
          kind: 'methode',
          label: 'Calculer la limite d\'une puissance dont la base et l\'exposant varient',
          items: [
            'Vérifier que la base est plus grande que 0 près du point. Puis calculer séparément ' +
              '$\\lim f(x)$ et $\\lim g(x)$ pour reconnaître la forme ($1^{\\pm\\infty}$, $0^{0}$ ou ' +
              '$(+\\infty)^{0}$).',
            'Réécrire la puissance avec l\'exponentielle : $f(x)^{g(x)} = e^{g(x)\\ln f(x)}$ (valable ' +
              'car $f(x)>0$).',
            "Calculer $L = \\lim g(x)\\ln f(x)$ : c'est une forme « l'infini fois 0 ». On la lève avec " +
              'les outils de ce point et du point [[#croissances-comparees]]. Par exemple, la limite fondamentale $\\dfrac{\\ln(1+u)}{u} \\to 1$ ' +
              '(forme $1^{\\infty}$). Ou les croissances comparées $x\\ln x \\to 0$ en $0^+$ et ' +
              '$\\dfrac{\\ln x}{x^{k}} \\to 0$ en $+\\infty$. Ou encore $\\ln\\left(e^{u}\\right)=u$.',
            "Conclure grâce à la continuité de l'exponentielle : sa courbe se trace sans lever le " +
              'crayon. La limite vaut $e^{L}$ si L est fini, $+\\infty$ si $L=+\\infty$, et 0 si ' +
              '$L=-\\infty$.',
          ],
        },
        {
          kind: 'exemple',
          badge: 'forme « 1 exposant l\'infini » : la limite qui définit e',
          formula: 'Calcule $\\displaystyle\\lim_{x \\to +\\infty} \\left(1+\\dfrac{1}{x}\\right)^{x}$.',
          steps: [
            {
              tag: 'reconnaître la forme',
              text: '$1+\\dfrac{1}{x} \\to 1$ et $x \\to +\\infty$ : forme indéterminée $1^{+\\infty}$ (la base est positive pour $x>0$).',
            },
            { tag: 'réécrire avec l\'exponentielle', text: '$\\left(1+\\dfrac{1}{x}\\right)^{x} = e^{x\\ln\\left(1+\\frac{1}{x}\\right)}$' },
            {
              tag: 'changement de variable u = 1 sur x',
              text: 'Avec $u=\\dfrac{1}{x} \\to 0^+$ : $x\\ln\\left(1+\\dfrac{1}{x}\\right) = \\dfrac{\\ln(1+u)}{u} \\to 1$ (limite fondamentale en 1).',
            },
            { tag: 'continuité de l\'exponentielle', text: 'L\'exposant tend vers 1, donc la puissance tend vers $e^{1}=e$.' },
          ],
          result: { tag: 'résultat', text: '$\\displaystyle\\lim_{x \\to +\\infty} \\left(1+\\dfrac{1}{x}\\right)^{x} = e \\approx 2{,}718$' },
        },
        {
          kind: 'exemple',
          badge: 'forme 0⁰ : x exposant x',
          formula: 'Calcule $\\displaystyle\\lim_{x \\to 0^+} x^{x}$.',
          steps: [
            { tag: 'reconnaître la forme', text: 'La base $x$ et l\'exposant $x$ tendent tous les deux vers 0 : forme indéterminée $0^{0}$.' },
            { tag: 'réécrire avec l\'exponentielle', text: '$x^{x} = e^{x\\ln x}$, car $x>0$' },
            { tag: 'croissance comparée', text: '$\\displaystyle\\lim_{x \\to 0^+} x\\ln x = 0$ (forme 0 × (−∞), point [[#croissances-comparees]])' },
          ],
          result: { tag: 'résultat', text: '$\\displaystyle\\lim_{x \\to 0^+} x^{x} = e^{0} = 1$' },
        },
        {
          kind: 'exemple',
          badge: 'forme ∞⁰ : x exposant 1⁄x',
          formula: R`Calcule $\displaystyle\lim_{x \to +\infty} x^{1/x}$.`,
          steps: [
            { tag: 'reconnaître la forme', text: R`La base $x$ tend vers $+\infty$ et l'exposant $\dfrac{1}{x}$ tend vers 0 : forme indéterminée $(+\infty)^{0}$.` },
            { tag: 'réécrire avec l’exponentielle', text: R`$x^{1/x} = e^{\frac{\ln(x)}{x}}$, car $x>0$` },
            { tag: 'croissance comparée', text: R`$\dfrac{\ln(x)}{x} \to 0$, donc l'exposant tend vers 0.` },
          ],
          result: { tag: 'résultat', text: R`$\displaystyle\lim_{x \to +\infty} x^{1/x} = e^{0} = 1$` },
        },
        {
          kind: 'exemple',
          badge: 'forme 1 exposant l’infini avec un cosinus',
          formula: R`Calcule $\displaystyle\lim_{x \to 0} \left(\cos^2(x)\right)^{\frac{1}{x^2}}$.`,
          steps: [
            { tag: 'reconnaître la forme', text: R`$\cos^2(x) \to 1$ et $\dfrac{1}{x^2} \to +\infty$ : forme $1^{+\infty}$. Près de 0, la base est plus grande que 0.` },
            { tag: 'réécrire avec l’exponentielle', text: R`$\left(\cos^2(x)\right)^{\frac{1}{x^2}} = e^{\frac{\ln\left(\cos^2(x)\right)}{x^2}}$` },
            { tag: 'faire apparaître ln(1 + u) ⁄ u', text: R`$\cos^2(x) = 1 - \sin^2(x)$. Avec $u = -\sin^2(x)$, qui tend vers 0 : $\dfrac{\ln(1+u)}{x^2} = \dfrac{\ln(1+u)}{u} \cdot \left(-\left(\dfrac{\sin(x)}{x}\right)^2\right)$` },
            { tag: 'limites connues', text: R`$\dfrac{\ln(1+u)}{u} \to 1$ et $\dfrac{\sin(x)}{x} \to 1$ : l'exposant tend vers $-1$.` },
          ],
          result: { tag: 'résultat', text: R`$\displaystyle\lim_{x \to 0} \left(\cos^2(x)\right)^{\frac{1}{x^2}} = e^{-1} = \dfrac{1}{e}$` },
        },
        {
          kind: 'piege',
          text:
            "$1^{\\infty}$ **ne vaut pas** 1. Si tu remplaces d'abord la base par sa limite, tu " +
            'obtiens $1^{x}=1$. Tu trouverais donc 1 au lieu de $e$ dans le premier exemple. De ' +
            "même, $0^{0}$ et $(+\\infty)^{0}$ ne valent pas « d'office » 1. En $+\\infty$, " +
            '$\\left(e^{x}\\right)^{\\frac{2}{x}} = e^{2}$ et $\\left(e^{x^{2}}\\right)^{\\frac{1}{x}} = ' +
            'e^{x} \\to +\\infty$. Passe toujours par $e^{g(x)\\ln f(x)}$.',
        },
        {
          kind: 'entrainement',
          title: 'Calculer des limites',
          generatorId: '6gen17',
          description: [
            'Calcule des limites de fonctions logarithmes. Croissance comparée (exponentielle > ' +
              'puissance > logarithme), limite de référence ln(1 + u) / u → 1. Limites qui ressemblent ' +
              "à des formes indéterminées mais n'en sont pas. Limites de puissances dont la base et " +
              "l'exposant varient (formes « 1 exposant l'infini », 0⁰ et ∞⁰).",
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 17. Calculer des limites »',
        },
      ],
    },
    {
      id: 'parametres',
      number: 12,
      title: 'Paramètres depuis des conditions graphiques',
      kicker: 'f(x) = a + b·ln(x) — f(1)=a, f\'(1)=b',
      titreCourt: 'Retrouver des paramètres',
      partie: 'Pour aller plus loin',
      essentiel: [
        'Pour $f(x) = a + b \\cdot \\ln(x)$ : $f(1) = a$, car $\\ln(1)=0$, et $f\'(1) = b$.',
        'Un point en $x = e$ donne $f(e) = a + b$, et non a, car $\\ln(e)=1$.',
        '$f(x) = \\log_a(x - c) + d$ : asymptote $x = c$, point $(c+1\\,;\\,d)$, puis la base lue une unité plus haut ou plus bas.',
      ],
      enTroisPhrases: [
        'On trouve les paramètres d\'une fonction logarithme à partir de son graphique.',
        'Pour $f(x) = a + b \\cdot \\ln(x)$ : $f(1) = a$, car $\\ln(1) = 0$.',
        'Piège : en $x = e$, on a $f(e) = a + b$, et non $a$.',
      ],
      cartes: [
        { question: '$f(x) = a + b\\ln(x)$ passe par $(1;4)$, avec une tangente de pente 3 en x = 1 : f(x) ?', reponse: '$f(x) = 4 + 3\\ln(x)$.' },
        { question: '$a = 2$ et la courbe passe par $(e;5)$ : que vaut b ?', reponse: '$a + b = 5$, donc $b = 3$.' },
        { question: 'La courbe passe par $(e;5)$ et $\\left(e^3;11\\right)$ : a et b ?', reponse: '$a + b = 5$ et $a + 3b = 11$ : $b = 3$ et $a = 2$.' },
        { question: '$f(x) = a + b\\ln(x - c)$ a pour asymptote $x = 2$ : que vaut c ?', reponse: '$c = 2$ : l\'argument $x - c$ s\'annule en $x = c$.' },
      ],
      utilise: [
        { cible: '6e-6h/fonctions-exponentielles#modeles-exponentiels', poids: 'utile', rappel: 'Modèle $Q(t) = Q_0 \\cdot r^t$ : $r > 1$ pour une croissance, $0 < r < 1$ pour une décroissance. $T(t) = L + C \\cdot q^t$, avec $0 < q < 1$, tend vers L : asymptote $y = L$. Le maximum de $t^n \\cdot e^{-at}$ est atteint en $t = \\dfrac{n}{a}$.' },
      ],
      blocks: [
        { kind: 'video', title: 'Retrouver des paramètres depuis des conditions graphiques', youtubeId: 'U54C7GsoHs4' },
        {
          kind: 'para',
          text:
            'Comme pour les exponentielles ([[6e-6h/fonctions-exponentielles#courbe-exponentielle]]), tu peux ' +
            "retrouver des paramètres inconnus d'une fonction. Un paramètre est une lettre qui " +
            "remplace un nombre fixe, comme a ou b. On les retrouve avec ce qu'on lit sur le " +
            'graphique : un point, une tangente, une asymptote. Pour une fonction du type $f(x) = a ' +
            '+ b \\cdot \\ln(x)$, le fait que $\\ln(1)=0$ rend la lecture très directe.',
        },
        {
          kind: 'methode',
          label: 'À retenir',
          items: [
            'Pour $f(x) = a + b \\cdot \\ln(x)$ : $f(1) = a$ (car $\\ln(1)=0$, le terme en b ' +
              "disparaît). Et $f'(x) = b/x$, donc $f'(1) = b$ directement.",
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'curvePlot',
            curves: [
              { fn: (x) => 1 + 2 * Math.log(x), tone: 'accent', xMin: 0.05 },
              { fn: (x) => 1 + 2 * (x - 1), tone: 'good', xMin: 0.35, xMax: 2.1 },
            ],
            xMin: -0.5,
            xMax: 4,
            xTicks: [1],
            fixedYRange: { min: -3, max: 4 },
            verticalAsymptotes: [{ x: 0, label: 'asymptote x=0' }],
            points: [
              { x: 1, y: 1, label: '(1;1)', tone: 'accent' },
              { x: E, y: 3, label: '(e;3)', tone: 'bad' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption:
              'f(x) = 1 + 2·ln(x) : en x=1, f(1)=1=a donne directement a. La pente de la tangente en ' +
              'x=1 vaut 2=b.',
          },
        },
        {
          kind: 'atelier',
          tag: 'parametres-graphiques-widget',
          label: 'Manipule toi-même — a, b et le piège du point en x = e',
          caption:
            'En mode Libre, fais varier $a$ et $b$ : le point $(1\\,;a)$ et la tangente de pente $b$ ' +
            'suivent. Coche « Révéler le point en x = e » pour voir que $f(e) = a + b$. En mode ' +
            'Défi, recouvre la courbe en pointillés à partir de deux points pris en $x = e$, $e^2$ ' +
            'ou $\\dfrac{1}{e}$. Utilise $\\ln(e) = 1$, $\\ln(e^2) = 2$ et ' +
            '$\\ln\\left(\\dfrac{1}{e}\\right) = -1$.',
        },
        {
          kind: 'exempleLibre',
          blocks: [
            {
              kind: 'para',
              text:
                'Un graphique de $f(x) = a + b \\cdot \\ln(x)$ passe par $(1;4)$ et sa ' +
                'tangente en x=1 a pour pente 3.',
            },
            { kind: 'para', text: '$f(1) = a = 4$. $f\'(1) = b = 3$. D\'où $f(x) = 4 + 3\\ln(x)$.' },
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — point en x = e',
          blocks: [
            {
              kind: 'para',
              text:
                'Sachant $a=2$ et que le graphique de $f(x) = a + b \\cdot \\ln(x)$ passe par $(e;5)$ :',
            },
            {
              kind: 'para',
              text: '$f(e) = a + b\\ln(e) = a+b$ (car $\\ln(e)=1$) $= 5 \\implies b = 5-2 = 3$.',
            },
          ],
        },
        {
          kind: 'piege',
          text:
            'Ne confonds pas le point en x=1 et le point en x=e. En x=1, $\\ln(1)=0$ fait disparaître ' +
            "b : on lit directement a. En x=e, $\\ln(e)=1$, donc b compte bel et bien : c'est a+b, " +
            'pas simplement a !',
        },
        {
          kind: 'exemple',
          badge: 'deux points, aucun en x = 1',
          formula:
            'Le graphique de $f(x) = a + b\\ln(x)$ passe par les points $(e;5)$ et $\\left(e^3;11\\right)$. ' +
            'Détermine $a$ et $b$.',
          steps: [
            { tag: 'traduire chaque point — ln(e) = 1, ln(e³) = 3', text: '$a + b = 5$ et $a + 3b = 11$' },
            { tag: 'soustraire les deux équations', text: '$2b = 6 \\implies b = 3$, puis $a = 5 - 3 = 2$' },
          ],
          result: { tag: 'résultat', text: '$f(x) = 2 + 3\\ln(x)$ — contrôle : $f\\left(e^3\\right) = 2 + 9 = 11$' },
        },
        {
          kind: 'exemple',
          badge: 'une asymptote verticale donnée',
          formula:
            'Le graphique de $f(x) = a + b\\ln(x - c)$ a la droite $x = 2$ comme asymptote verticale. ' +
            'Il passe par $(3;1)$ et $(e+2;4)$. Détermine $a$, $b$ et $c$.',
          steps: [
            { tag: 'asymptote — l\'argument s\'annule en x = c', text: '$c = 2$' },
            { tag: 'point (3 ; 1) — ln(1) = 0', text: '$f(3) = a + b\\ln(1) = a = 1$' },
            { tag: 'point (e + 2 ; 4) — ln(e) = 1', text: '$f(e+2) = a + b = 4 \\implies b = 3$' },
          ],
          result: { tag: 'résultat', text: '$f(x) = 1 + 3\\ln(x-2)$, définie sur $]2;+\\infty[$' },
        },
        {
          kind: 'astuce',
          label: 'Toujours vérifier',
          text:
            'Une fois les paramètres calculés, remets leurs valeurs dans les conditions de départ. ' +
            'Tu repères ainsi une erreur de calcul avant de conclure.',
        },
        {
          kind: 'entrainement',
          title: 'Paramètres depuis des conditions graphiques',
          generatorId: '6gen18',
          description: [
            'Retrouve les paramètres a et b de f(x) = a + b·ln(x) à partir d\'un point et ' +
              'd\'une pente lus sur un graphique.',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 18. Paramètres depuis des conditions graphiques »',
        },
        {
          kind: 'methode',
          label: 'Lire une courbe f(x) = logₐ(x − c) + d',
          items: [
            "**Asymptote et domaine** : l'argument $x - c$ vaut 0 en $x = c$. La droite $x = c$ est " +
              "l'asymptote verticale, et $\\text{dom}\\,f = \\mathopen{]}c\\,;+\\infty\\mathclose{[}$ (borne " +
              'exclue).',
            '**Le point où l\'argument vaut 1** : en $x = c + 1$, $\\log_a(1) = 0$, donc ' +
              '$f(c+1) = d$. Ce point $(c+1\\,;\\,d)$ donne d.',
            '**La base** : cherche le point de la courbe une unité plus haut, ou plus bas. Plus ' +
              'haut, $\\log_a(x - c) = 1$, donc $a = x - c$. Plus bas, $\\log_a(x - c) = -1$, donc $a = ' +
              '\\dfrac{1}{x - c}$. Par exemple, une courbe décroissante qui passe par $(c+1\\,;\\,d)$ et ' +
              'par $(c+3\\,;\\,d-1)$ a pour base $a = \\dfrac{1}{3}$.',
            '**Contrôle** : la courbe monte si $a > 1$ et descend si $0 < a < 1$.',
          ],
        },
        {
          kind: 'entrainement',
          title: 'Lire une courbe logarithmique',
          generatorId: '6gen85',
          description: [
            "À partir du graphique de f(x) = logₐ(x − c) + d, retrouve l'asymptote, le domaine, la " +
              "base et l'expression. Ou associe quatre courbes à leurs expressions.",
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 85. Lire une courbe logarithmique »',
        },
      ],
    },
    {
      id: 'hyperboliques',
      number: 13,
      title: 'Sinus et cosinus hyperboliques',
      kicker: 'ch²−sh²=1, dérivées croisées, rien à voir avec les angles',
      titreCourt: 'Fonctions hyperboliques',
      partie: 'Pour aller plus loin',
      essentiel: [
        '$\\text{ch}(x) = \\dfrac{e^x+e^{-x}}{2}$, paire, toujours $\\ge 1$. $\\text{sh}(x) = ' +
          '\\dfrac{e^x-e^{-x}}{2}$, impaire.',
        '$\\text{ch}^2(x) - \\text{sh}^2(x) = 1$ : il y a un signe moins, pas comme dans ' +
          "$\\cos^2+\\sin^2=1$. Dérivées croisées : $\\text{sh}' = \\text{ch}$ et $\\text{ch}' = " +
          '\\text{sh}$.',
        'La réciproque de sh est $x \\mapsto \\ln\\left(x + \\sqrt{x^2+1}\\right)$.',
      ],
      enTroisPhrases: [
        'Le sinus et le cosinus hyperboliques sont faits avec $e^x$ et $e^{-x}$.',
        '$\\text{ch}(x) = \\dfrac{e^x+e^{-x}}{2}$ et $\\text{sh}(x) = \\dfrac{e^x-e^{-x}}{2}$.',
        'Attention au signe moins : $\\text{ch}^2(x) - \\text{sh}^2(x) = 1$.',
      ],
      cartes: [
        { question: 'Que vaut $\\text{ch}^2(x) - \\text{sh}^2(x)$ ?', reponse: '1, pour tout x réel.' },
        { question: 'Quelle est la dérivée de ch ?', reponse: 'sh : en dérivant, les deux fonctions échangent leurs rôles.' },
        { question: 'ch peut-elle être négative ?', reponse: 'Non : $\\text{ch}(x) \\ge 1$, avec un minimum en x = 0.' },
        { question: 'Quelle courbe parcourt le point $(\\text{ch}\\,t;\\text{sh}\\,t)$ ?', reponse: 'La branche droite de l\'hyperbole $x^2 - y^2 = 1$.' },
      ],
      utilise: [
        { cible: '6e-6h/fonctions-exponentielles#deriver-exponentielle', poids: 'indispensable', rappel: '$(a^x)\' = \\ln(a) \\cdot a^x$ ; comme $\\ln(e) = 1$, $(e^x)\' = e^x$. Exposant composé : $\\left(a^{f(x)}\\right)\' = f\'(x) \\cdot a^{f(x)} \\cdot \\ln(a)$.' },
        { cible: '6e-6h/fonctions-reciproques-cyclometriques#trouver-reciproque', poids: 'utile', rappel: 'dom($f^{-1}$) = Image($f$) et Image($f^{-1}$) = dom($f$) ; les deux graphes sont symétriques par rapport à $y = x$. Pour trouver $f^{-1}$ : permute x et y dans $y = f(x)$, puis isole y.' },
      ],
      blocks: [
        { kind: 'video', title: 'Sinus et cosinus hyperboliques', youtubeId: 'g_DEAA_S8vA' },
        {
          kind: 'para',
          text:
            'Voici deux fonctions construites à partir de $e^x$ et $e^{-x}$. Leur nom rappelle la ' +
            "trigonométrie du cercle, mais elles n'ont aucun lien avec des angles.",
        },
        {
          kind: 'definition',
          label: 'Définitions',
          items: ['$\\text{ch}(x) = \\dfrac{e^x+e^{-x}}{2} \\qquad \\text{sh}(x) = \\dfrac{e^x-e^{-x}}{2}$'],
        },
        {
          kind: 'intuition',
          label: 'Pourquoi « hyperboliques » ?',
          text:
            "Le point $(\\cos t;\\sin t)$ parcourt le cercle d'équation $x^2 + y^2 = 1$. Le point " +
            "$(\\text{ch}\\,t;\\text{sh}\\,t)$, lui, parcourt la branche droite de l'**hyperbole** $x^2 " +
            "- y^2 = 1$. Une hyperbole est une courbe à deux branches. C'est d'elle que vient le nom " +
            "« hyperbolique ». Mais ici, t n'est pas un angle : rien ne tourne.",
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'curvePlot',
            curves: [
              { fn: (x) => (Math.exp(x) + Math.exp(-x)) / 2, tone: 'accent' },
              { fn: (x) => (Math.exp(x) - Math.exp(-x)) / 2, tone: 'good' },
            ],
            xMin: -2.2,
            xMax: 2.2,
            xTicks: [],
            fixedYRange: { min: -4, max: 4.5 },
            points: [{ x: 0, y: 1, label: '(0;1)', tone: 'accent' }],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption: "En orange, ch (paire, minimum en (0;1)). En vert, sh (impaire, passe par l'origine).",
          },
        },
        {
          kind: 'methode',
          label: 'Propriétés',
          items: [
            "La fonction ch est **paire** : sa courbe est symétrique par rapport à l'axe vertical. " +
              "La fonction sh est **impaire** : sa courbe est symétrique par rapport à l'origine. On a " +
              "ch(0)=1 et sh(0)=0. Et surtout, on a l'identité fondamentale (une égalité vraie pour " +
              'tout x) :',
            '$\\text{ch}^2(x) - \\text{sh}^2(x) = 1$ pour tout x réel. Elle ressemble à ' +
              '$\\cos^2+\\sin^2=1$, mais avec un **signe moins**.',
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — ch²(x) − sh²(x) = 1',
          blocks: [
            {
              kind: 'para',
              text:
                'Développe chaque carré, avec $e^x \\cdot e^{-x} = e^0 = 1$ : ' +
                '$\\text{ch}^2(x) = \\dfrac{e^{2x} + 2 + e^{-2x}}{4}$ et $\\text{sh}^2(x) = \\dfrac{e^{2x} - 2 + e^{-2x}}{4}$.',
            },
            {
              kind: 'para',
              text:
                'Soustrais : les termes $e^{2x}$ et $e^{-2x}$ disparaissent. Il reste $\\text{ch}^2(x) - ' +
                '\\text{sh}^2(x) = \\dfrac{2 - (-2)}{4} = 1$. $\\qquad \\blacksquare$',
            },
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — vérification numérique',
          blocks: [
            {
              kind: 'para',
              text:
                'En x=1 : ch(1) ≈ 1,5431, sh(1) ≈ 1,1752. ch²(1) − sh²(1) ≈ 2,381 − 1,381 = 1 ✓.',
            },
          ],
        },
        {
          kind: 'definition',
          label: 'Dérivées',
          items: [
            '$\\text{sh}\'(x) = \\text{ch}(x) \\qquad \\text{ch}\'(x) = \\text{sh}(x)$',
            'En dérivant, les deux fonctions **échangent leurs rôles**. Aucune des deux ne redonne ' +
              'elle-même, comme le fait $e^x$. Preuve immédiate : $\\left(\\dfrac{e^x - ' +
              "e^{-x}}{2}\\right)' = \\dfrac{e^x + e^{-x}}{2}$, puisque $(e^{-x})' = -e^{-x}$.",
          ],
        },
        {
          kind: 'piege',
          text:
            'ch(x) ≥ 1 **toujours** (minimum en x=0). Ne la confonds jamais avec cos, qui oscille ' +
            'entre −1 et 1 ! ch ne devient jamais négative.',
        },
        { kind: 'subheading', text: 'Le lien avec le logarithme : la réciproque de sh' },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — la réciproque de sh est x ↦ ln(x + √(x² + 1))',
          blocks: [
            {
              kind: 'para',
              text:
                "$\\text{sh}'(x) = \\text{ch}(x) > 0$ : sh est strictement croissante de $\\mathbb{R}$ dans " +
                '$\\mathbb{R}$. Elle a donc une réciproque. Pour un réel x donné, cherche y tel que ' +
                '$\\text{sh}(y) = x$, autrement dit $\\dfrac{e^y - e^{-y}}{2} = x$.',
            },
            {
              kind: 'para',
              text:
                'Multiplie par $2e^y$ : $e^{2y} - 2x\\,e^y - 1 = 0$. Avec $t = e^y > 0$ (une ' +
                'substitution, comme au point [[#equations]]) : $t^2 - 2xt - 1 = 0$. Donc $t = x + \\sqrt{x^2+1}$ ou ' +
                '$t = x - \\sqrt{x^2+1}$.',
            },
            {
              kind: 'para',
              text:
                'Comme $\\sqrt{x^2+1} > |x|$, la deuxième racine est négative. Elle est **rejetée**, car ' +
                "$t = e^y > 0$. Il reste $e^y = x + \\sqrt{x^2+1}$, d'où $y = \\ln\\left(x + " +
                '\\sqrt{x^2+1}\\right)$. $\\qquad \\blacksquare$',
            },
            {
              kind: 'para',
              text:
                "Cette réciproque s'appelle **argument sinus hyperbolique** (argsh). Les fonctions " +
                'hyperboliques sont construites avec $\\exp$, leurs réciproques avec $\\ln$.',
            },
          ],
        },
        {
          kind: 'application',
          titre: 'La forme exacte d\'un câble ou d\'une chaîne suspendus',
          text:
            "Une chaîne, un câble électrique ou un fil tenu par ses deux bouts prend la forme d'une " +
            '**chaînette**. Dans un repère bien choisi, son équation est $y = ' +
            "a\\,\\text{ch}\\left(\\dfrac{x}{a}\\right)$. Galilée pensait que c'était une parabole. En " +
            '1691, Huygens, Leibniz et Jean Bernoulli trouvent la vraie réponse, chacun de son côté. ' +
            "Retournée, la chaînette donne l'arche la plus solide sous son propre poids. C'est la " +
            'forme de la Gateway Arch de Saint-Louis (192 m) et de nombreuses voûtes.',
          domaines: ['Physique', 'Architecture'],
        },
        {
          kind: 'atelier',
          tag: 'chainette-widget',
          label: 'Manipule toi-même — chaînette ou parabole ?',
          caption:
            "Une chaîne suspendue prend la forme d'une chaînette, écrite avec ch. Fais varier la " +
            "tension. Plus la chaîne est détendue, plus elle s'écarte de la parabole tracée par les " +
            "mêmes points (jusqu'à environ 1 m ici). Retourne-la : tu obtiens la forme d'arche la " +
            'plus solide, celle de la Gateway Arch de Saint-Louis.',
        },
        {
          kind: 'entrainement',
          title: 'Sinus et cosinus hyperboliques',
          generatorId: '6gen19',
          description: [
            'Manipule les fonctions ch et sh : identité fondamentale, parité, dérivées croisées.',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 19. Sinus et cosinus hyperboliques »',
        },
      ],
    },
    {
      id: 'graphique',
      number: 14,
      title: 'Graphique de la fonction dérivée',
      kicker: 'le signe de f\' donne la variation, jamais directement la concavité',
      titreCourt: 'Graphique de la dérivée',
      partie: 'Pour aller plus loin',
      essentiel: [
        'f′ > 0 : f croissante. f′ < 0 : f décroissante. f′ vaut 0 en changeant de signe : extremum de f.',
        "Un extremum de f′ donne un point d'inflexion de f. La concavité se lit sur f″, jamais " +
          'sur le signe de f′.',
        'Le minimum de $x - \\ln(x)$ vaut 1 : $\\ln(x) \\le x - 1$ pour tout $x > 0$.',
      ],
      enTroisPhrases: [
        'On relie le graphique de $f$ à celui de sa dérivée $f\'$.',
        'Si $f\' > 0$, $f$ est croissante ; si $f\'$ s\'annule en changeant de signe, $f$ a un extremum.',
        'Un extremum de $f\'$ donne un point d\'inflexion de $f$.',
      ],
      cartes: [
        { question: '$f(x) = x - \\ln(x)$ : minimum ?', reponse: "$f'(x) = 1 - \\dfrac{1}{x}$ vaut 0 en 1 : minimum $f(1) = 1$." },
        { question: '$f(x) = \\ln(x) - \\dfrac{x}{2}$ : maximum ?', reponse: '$f\'(x) = \\dfrac{2-x}{2x}$ : maximum en $x = 2$, $f(2) = \\ln(2) - 1$.' },
        { question: 'Que fait $|f\'|$ près d\'une asymptote verticale de f ?', reponse: 'Il devient très grand : la courbe y devient presque verticale.' },
        { question: 'f′ est décroissante sur un intervalle : que dire de f ?', reponse: 'f y est concave.' },
      ],
      utilise: [
        { cible: '6e-6h/fonctions-exponentielles#graphique', poids: 'utile', rappel: 'Courbe de f′ au-dessus de l\'axe : f croissante ; en dessous : f décroissante. Un zéro de f′ avec changement de signe donne un extremum de f. f′ croissante : f convexe ; f′ décroissante : f concave ; un extremum de f′ donne un point d\'inflexion de f. Le graphique de f′ ne dit ni le signe ni la hauteur de f.' },
      ],
      blocks: [
        { kind: 'video', title: 'Graphique de la fonction dérivée', youtubeId: 'zCtu1A2BCy0' },
        {
          kind: 'para',
          text:
            'Même principe que pour les exponentielles ' +
            "([[6e-6h/fonctions-exponentielles#graphique]]). Le signe de f' donne le sens de " +
            "variation de f. Un changement de signe de f' montre un extremum : un maximum ou un " +
            'minimum.',
        },
        {
          kind: 'exempleLibre',
          blocks: [
            { kind: 'para', text: '$f(x) = x - \\ln(x)$, pour $x>0$' },
            {
              kind: 'para',
              text:
                "$f'(x) = 1 - \\dfrac{1}{x}$, qui vaut 0 exactement en x=1. On a f' < 0 sur ]0;1[ et f' > " +
                '0 sur ]1;+∞[ $\\implies$ **minimum en x=1**. Et f(1) = 1 (car $\\ln(1)=0$).',
            },
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'curvePlot',
            curves: [{ fn: (x) => x - Math.log(x), tone: 'accent', xMin: 0.04 }],
            xMin: -0.4,
            xMax: 4,
            xTicks: [1],
            fixedYRange: { min: -1, max: 4 },
            verticalAsymptotes: [{ x: 0, label: 'asymptote x=0' }],
            points: [{ x: 1, y: 1, label: 'min (1;1)', tone: 'accent' }],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption: 'f(x) = x−ln(x) : minimum en (1;1). Elle tend vers +∞ quand x→0⁺ (le terme −ln(x) ' +
              "l'emporte).",
          },
        },
        {
          kind: 'astuce',
          label: 'Une conséquence utile : ln(x) ≤ x − 1',
          text:
            'Le minimum de $f(x) = x - \\ln(x)$ vaut 1, donc $x - \\ln(x) \\ge 1$. Autrement dit, ' +
            '$\\ln(x) \\le x - 1$ pour tout $x > 0$, avec égalité seulement en $x = 1$. Sur le ' +
            "graphique : la courbe de $\\ln$ reste sous sa tangente en $(1;0)$, d'équation $y = x - " +
            '1$. En particulier, $\\ln(x) < x$.',
        },
        {
          kind: 'exemple',
          badge: 'lire f′ pour ln(x) − x⁄2',
          formula:
            'Pour $f(x) = \\ln(x) - \\dfrac{x}{2}$ ($x > 0$), étudie le signe et les variations de ' +
            "$f'$. Déduis-en l'allure du graphique de f.",
          steps: [
            { tag: 'dérivée', text: '$f\'(x) = \\dfrac{1}{x} - \\dfrac{1}{2} = \\dfrac{2-x}{2x}$' },
            { tag: 'signe de f′ → variations de f', text: '$f\' > 0$ sur $]0;2[$, $f\' < 0$ sur $]2;+\\infty[$ : maximum en $x = 2$, $f(2) = \\ln(2) - 1 \\approx -0{,}31$' },
            { tag: 'variations de f′ → concavité de f', text: '$f\'$ est décroissante ($f\'\'(x) = -\\dfrac{1}{x^2} < 0$) : f est concave, sans point d\'inflexion' },
            { tag: 'bords', text: '$f\' \\to +\\infty$ en $0^+$ (asymptote verticale de f) et $f\' \\to -\\dfrac{1}{2}$ en $+\\infty$' },
          ],
          result: {
            tag: 'résultat',
            text:
              'f monte presque à la verticale depuis $-\\infty$. Elle atteint son maximum $\\ln(2) - 1$ ' +
              'en $x = 2$. Puis elle redescend, avec une pente qui se rapproche de $-\\dfrac{1}{2}$.',
          },
        },
        {
          kind: 'methode',
          label: 'À retenir',
          items: [
            "$f' > 0$ sur un intervalle : f y est croissante. $f' < 0$ : f y est décroissante.",
            "$f'$ vaut 0 en changeant de signe : f a un **extremum** (tangente horizontale).",
            "$f'$ atteint un maximum ou un minimum : f change de concavité. C'est un **point d'inflexion**.",
            'Près d\'une asymptote verticale de f, $|f\'|$ devient très grand : la courbe y devient ' +
              'presque verticale.',
          ],
        },
        {
          kind: 'atelier',
          tag: 'f-et-fprime-widget',
          label: 'Manipule toi-même — dessiner f′ à partir de f',
          caption:
            'Fais glisser le point sur f. La pente de la tangente est reportée sur le graphique du ' +
            'bas, qui dessine f′ au fur et à mesure. Point dans la bande verte : f monte. Dans la ' +
            'bande rouge : f descend. Quand f′ vaut 0, f a un extremum. Quand f′ atteint un ' +
            'extremum, f change de concavité.',
        },
        {
          kind: 'piege',
          text:
            'La **concavité** de f (le sens dans lequel sa courbe est bombée) se lit sur le signe de ' +
            "f″. Autrement dit, on regarde si f' elle-même est croissante ou décroissante. On ne la " +
            "lit jamais directement sur le signe de f'.",
        },
        {
          kind: 'entrainement',
          title: 'Graphique de la fonction dérivée',
          generatorId: '6gen20',
          description: [
            "À partir du graphique d'une fonction logarithme, choisis celui de sa dérivée grâce au " +
              "signe et aux extremums. Puis confirme par le calcul de f'.",
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 20. Graphique de la fonction dérivée »',
        },
      ],
    },
    {
      id: 'etude',
      number: 15,
      title: 'Étudier une fonction (synthèse)',
      kicker: 'domaine, limites et asymptotes, dérivée, concavité — dans l\'ordre',
      titreCourt: 'Étude complète',
      partie: 'Pour aller plus loin',
      essentiel: [
        "Dans l'ordre : domaine, limites et asymptotes, dérivée et variations, concavité. " +
          "Vérifie à la fois ce qu'impose le logarithme et ce qu'impose un dénominateur.",
        'Pour trouver la meilleure valeur en contexte : le domaine tient compte de la situation. ' +
          "La réponse se donne dans les unités de l'énoncé.",
      ],
      enTroisPhrases: [
        'On fait l\'étude complète d\'une fonction avec un logarithme.',
        'Dans l\'ordre : domaine, limites et asymptotes, dérivée et variations, concavité.',
        'Vérifie à la fois les conditions du logarithme et celles d\'un dénominateur.',
      ],
      cartes: [
        { question: '$f(x) = \\dfrac{\\ln(x)}{x}$ : maximum ?', reponse: '$f\'(x) = \\dfrac{1-\\ln(x)}{x^2}$ : maximum en $x = e$, $f(e) = \\dfrac{1}{e}$.' },
        { question: 'Même f : quelles asymptotes ?', reponse: 'Verticale $x = 0$. Horizontale $y = 0$ en $+\\infty$, par croissance comparée.' },
        { question: '$f(x) = x\\ln(x)$ : minimum ?', reponse: '$f\'(x) = \\ln(x) + 1$ : minimum en $x = e^{-1}$, de valeur $-\\dfrac{1}{e}$.' },
        { question: '$D(v) = 5v - 2v\\ln(v)$ : où le débit est-il maximal ?', reponse: '$D\'(v) = 3 - 2\\ln(v)$ s\'annule en $v = e^{3/2} \\approx 4{,}48$.' },
      ],
      utilise: [
        { cible: '6e-6h/fonctions-exponentielles#etude', poids: 'utile', rappel: 'Dans l\'ordre : domaine, limites, asymptotes, sens de variation (signe de f′), concavité (signe de f″). Un changement de signe de f′ donne un extremum ; de f″, un point d\'inflexion. Comme $e^{u} > 0$, le signe d\'un produit par $e^{u}$ est celui de l\'autre facteur.' },
      ],
      blocks: [
        { kind: 'video', title: 'Étudier une fonction : f(x) = ln(x) / x', youtubeId: 'uZjWAZVXFTA' },
        {
          kind: 'para',
          text:
            'Une étude complète détermine, dans l\'ordre : domaine, limites et asymptotes, ' +
            'dérivée et sens de variation, concavité.',
        },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — étude complète',
          blocks: [
            { kind: 'para', text: '$f(x) = \\dfrac{\\ln(x)}{x}$' },
            { kind: 'para', text: '**1. Domaine :** $]0;+\\infty[$. Le logarithme **et** le dénominateur imposent tous les ' +
              "deux que x soit plus grand que 0 : ici, c'est la même condition." },
            {
              kind: 'para',
              text:
                '**2. Limites et asymptotes :** en x→0⁺, $\\ln(x) \\to -\\infty$ divisé par x→0⁺ donne ' +
                '$f(x) \\to -\\infty$ (asymptote verticale x=0). En x→+∞, la croissance comparée donne ' +
                '$\\implies$ $f(x) \\to 0$ (asymptote horizontale y=0). Zéro : $f(x) = 0 \\iff \\ln(x) = 0 ' +
                '\\iff x = 1$.',
            },
            {
              kind: 'para',
              text:
                "**3. Dérivée et variations :** $f'(x) = \\dfrac{\\frac{1}{x}\\cdot x - \\ln(x)}{x^2} = " +
                '\\dfrac{1-\\ln(x)}{x^2}$. Son signe est celui de $1 - \\ln(x)$ : positif si $x < e$, nul ' +
                'en $x = e$, négatif si $x > e$. Donc $\\implies$ **maximum en x=e**, $f(e) = 1/e \\approx ' +
                '0{,}368$.',
            },
            {
              kind: 'signTable',
              caption: 'Signe de f′ et variations de f',
              rows: [
                {
                  label: 'x',
                  cells: [
                    { text: '0', tone: 'plain' },
                    { text: '', tone: 'plain' },
                    { text: 'e', tone: 'zero' },
                    { text: '', tone: 'plain' },
                    { text: '+∞', tone: 'plain' },
                  ],
                },
                {
                  label: 'Signe de f′(x)',
                  cells: [
                    { text: '‖', tone: 'indef' },
                    { text: '+', tone: 'pos' },
                    { text: '0', tone: 'zero' },
                    { text: '−', tone: 'neg' },
                    { text: '', tone: 'plain' },
                  ],
                },
                {
                  label: 'Variations de f',
                  cells: [
                    { text: '−∞', tone: 'plain' },
                    { text: '↗', tone: 'plain' },
                    { text: 'max (1⁄e)', tone: 'zero' },
                    { text: '↘', tone: 'plain' },
                    { text: '0', tone: 'plain' },
                  ],
                },
              ],
            },
            {
              kind: 'para',
              text:
                "**4. Concavité :** $f''(x) = \\dfrac{-\\frac{1}{x}\\cdot x^2 - (1-\\ln(x))\\cdot 2x}{x^4} = " +
                '\\dfrac{2\\ln(x) - 3}{x^3}$. Pour $x > 0$, son signe est celui de $2\\ln(x) - 3$. Il est ' +
                'négatif si $x < e^{3/2}$ (f concave) et positif au-delà (f convexe). **Point ' +
                "d'inflexion** en $x = e^{3/2} \\approx 4{,}48$, où $f = \\dfrac{3}{2e^{3/2}} \\approx " +
                '0{,}335$.',
            },
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'curvePlot',
            curves: [{ fn: (x) => Math.log(x) / x, tone: 'accent', xMin: 0.04 }],
            xMin: -0.7,
            xMax: 8,
            xTicks: [],
            fixedYRange: { min: -3, max: 1 },
            verticalAsymptotes: [{ x: 0, label: 'asymptote x=0' }],
            horizontalAsymptotes: [{ y: 0, label: 'asymptote y=0' }],
            points: [
              { x: E, y: 1 / E, label: 'max (e ; 1⁄e)', tone: 'accent', labelPos: 'above' },
              { x: Math.exp(1.5), y: 1.5 / Math.exp(1.5), label: 'inflexion', tone: 'good', labelPos: 'right' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption: '$f(x) = \\dfrac{\\ln(x)}{x}$ : maximum en $\\left(e\\,;\\dfrac{1}{e}\\right)$, point d\'inflexion en $x = e^{3/2} \\approx 4{,}48$, asymptote verticale $x=0$, asymptote horizontale $y=0$ en $+\\infty$',
          },
        },
        {
          kind: 'piege',
          text:
            'Une fonction contient un logarithme **et** une fraction ? Vérifie **à la fois** ce ' +
            "qu'impose le logarithme **et** ce qu'impose un éventuel dénominateur. Ici, les deux " +
            "sont les mêmes par chance, mais ce n'est pas toujours le cas !",
        },
        {
          kind: 'exemple',
          badge: 'étude courte de x·ln(x)',
          formula: 'Étudie la fonction $f(x) = x\\ln(x)$ : domaine, limites, variations, concavité.',
          steps: [
            { tag: 'domaine et limites', text: '$]0;+\\infty[$ ; $\\displaystyle\\lim_{x\\to0^+} x\\ln(x) = 0$ (croissance comparée) et $\\displaystyle\\lim_{x\\to+\\infty} x\\ln(x) = +\\infty$' },
            { tag: 'dérivée et variations', text: '$f\'(x) = \\ln(x) + 1$, nulle en $x = e^{-1}$ : minimum $f\\left(e^{-1}\\right) = -\\dfrac{1}{e} \\approx -0{,}368$' },
            { tag: 'concavité', text: '$f\'\'(x) = \\dfrac{1}{x} > 0$ : f est convexe sur tout son domaine' },
          ],
          result: {
            tag: 'résultat',
            text:
              "La courbe part de l'origine, sans l'atteindre : 0 est exclu du domaine. Elle descend " +
              "jusqu'à $\\left(e^{-1};-e^{-1}\\right)$. Elle recoupe l'axe en $x = 1$, puis monte vers " +
              '$+\\infty$.',
          },
        },
        {
          kind: 'exemple',
          badge: 'étude de ln|x² − 4|',
          formula: 'Étudie les variations de $f(x) = \\ln\\left|x^2 - 4\\right|$ (dérivée calculée au point [[#deriver-logarithmes]]).',
          steps: [
            { tag: 'domaine, parité, asymptotes', text: '$\\mathbb{R}\\setminus\\{-2;2\\}$. f est paire. Asymptotes verticales $x = \\pm2$ ($f \\to ' +
              '-\\infty$), et $f \\to +\\infty$ en $\\pm\\infty$' },
            { tag: 'signe de f′(x) = 2x / (x² − 4)', text: '$f\' < 0$ sur $]-\\infty;-2[$ et $]0;2[$, $f\' > 0$ sur $]-2;0[$ et $]2;+\\infty[$' },
            { tag: 'zéros — |x² − 4| = 1', text: '$x^2 = 5$ ou $x^2 = 3$ : $x = \\pm\\sqrt{5}$ ou $x = \\pm\\sqrt{3}$' },
          ],
          result: {
            tag: 'résultat',
            text:
              'Maximum local en $x = 0$ : $f(0) = \\ln(4) \\approx 1{,}39$. Entre les asymptotes, la ' +
              "courbe forme une « bosse ». À l'extérieur, deux branches montent vers $+\\infty$.",
          },
        },
        { kind: 'subheading', text: 'Optimiser un modèle en contexte' },
        {
          kind: 'para',
          text:
            "Une étude de fonction sert aussi à **optimiser**. Optimiser, c'est trouver la meilleure " +
            'dose, production ou vitesse : celle qui rend une grandeur maximale ou minimale. La ' +
            'démarche est la même, avec deux soins en plus. Le domaine tient compte de la ' +
            '**situation** : une quantité positive, une valeur qui ne peut pas dépasser un plafond. ' +
            "Et la réponse finale se donne **dans les unités de l'énoncé**.",
        },
        {
          kind: 'exemple',
          badge: 'vitesse qui maximise le débit',
          formula:
            'Sur une route limitée à 90 km/h, le débit (en centaines de véhicules par heure) est ' +
            '$D(v) = 5v - 2v\\ln(v)$. Ici, $v$ est la vitesse en dizaines de km/h. À quelle vitesse ' +
            'le débit est-il maximal ?',
          steps: [
            { tag: 'domaine dans le contexte', text: '$\\ln(v)$ impose $v > 0$. La limitation impose $v \\le 9$. $D$ est donc définie sur ' +
              '$\\mathopen{]}0;9]$' },
            { tag: 'dérivée (règle du produit)', text: '$D\'(v) = 5 - 2\\left(\\ln(v) + v \\cdot \\dfrac{1}{v}\\right) = 3 - 2\\ln(v)$' },
            { tag: 'valeur qui annule la dérivée', text: '$3 - 2\\ln(v) = 0 \\iff \\ln(v) = \\dfrac{3}{2} \\iff v = e^{3/2} \\approx 4{,}48$' },
            { tag: 'signe : maximum', text: "$\\ln$ est croissante : $D'(v) > 0$ si $v < e^{3/2}$ et $D'(v) < 0$ si $v > e^{3/2}$. " +
              'Donc $D$ a un **maximum** en $v = e^{3/2}$' },
            { tag: 'valeur optimale', text: '$D\\left(e^{3/2}\\right) = 5e^{3/2} - 2 \\cdot \\dfrac{3}{2} \\cdot e^{3/2} = 2e^{3/2} \\approx 8{,}96$' },
          ],
          result: {
            tag: 'interprétation',
            text: 'Le débit est maximal à $10e^{3/2} \\approx 45$ km/h : environ $896$ véhicules par heure.',
          },
        },
        {
          kind: 'entrainement',
          title: 'Étudier une fonction (synthèse)',
          generatorId: '6gen21',
          description: [
            'Mène une étude complète en 6 écrans (domaine, limites, asymptotes, variation, extremum, ' +
              'concavité). Cinq familles de fonctions logarithmes : k(ln x + c) / x, (bx)ᵃˣ + c, ' +
              'ln|trinôme|, ln(trinôme toujours positif), m(ln x + c⁄x). Puis choisis le bon ' +
              'graphique, en une seule tentative.',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 21. Étudier une fonction (synthèse) »',
        },
        {
          kind: 'entrainement',
          title: 'Optimiser un modèle logarithmique',
          generatorId: '6gen91',
          description: [
            "Trouve la meilleure valeur d'une grandeur en contexte, en 5 écrans. Domaine dans la " +
              "situation, dérivée, valeur exacte qui l'annule (fraction ou eᵏ). Maximum ou minimum par " +
              'le signe de la dérivée (une seule tentative). Puis la meilleure valeur dans les unités ' +
              "de l'énoncé. Cinq modèles : rendement d'un engrais, bénéfice, bénéfice moyen ln(x) / x, " +
              "coût moyen x·ln(x), débit d'une route.",
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 91. Optimiser un modèle logarithmique »',
        },
      ],
    },
    {
      id: 'problemes',
      number: 16,
      title: 'Logarithmes : problèmes',
      kicker: 'échelles logarithmiques, demi-vie, croissance logistique',
      titreCourt: 'Échelles et demi-vie',
      partie: 'Pour aller plus loin',
      essentiel: [
        'Échelle logarithmique $L = a \\cdot \\log(X) + b$ : multiplier X par k **ajoute** $a \\cdot \\log(k)$ à L. Deux sources sonores identiques : environ +3 dB.',
        'Demi-vie de $N(t) = N_0 \\cdot e^{-\\lambda t}$ : $T = \\dfrac{\\ln(2)}{\\lambda}$, qui ne ' +
          "dépend pas de $N_0$. Inconnue dans un exposant : isole l'exponentielle, puis applique " +
          'ln.',
        'Rendre linéaire : points $(x\\,;\\ln(y))$ alignés, modèle $y = k\\cdot a^x$. Points ' +
          '$(\\ln(x)\\,;\\ln(y))$ alignés, modèle $y = k\\cdot x^n$.',
      ],
      enTroisPhrases: [
        'Les logarithmes servent dans des problèmes réels : son, radioactivité, croissance.',
        'Pour trouver une inconnue dans un exposant, isole l\'exponentielle, puis applique $\\ln$.',
        'La demi-vie de $N_0 \\cdot e^{-\\lambda t}$ vaut $T = \\dfrac{\\ln(2)}{\\lambda}$, quel que soit $N_0$.',
      ],
      cartes: [
        { question: 'La concentration $[H^+]$ est multipliée par 10 : que devient le pH ?', reponse: 'Il diminue de 1 : la solution est plus acide.' },
        { question: 'Séisme de magnitude 7 contre 5 : combien de fois plus d\'énergie ?', reponse: '$10^{1{,}5\\times 2} = 10^3$ fois plus.' },
        { question: 'Deux machines de 60 dB fonctionnent ensemble : quel niveau ?', reponse: '$60 + 10\\log(2) \\approx 63$ dB, jamais 120.' },
        { question: 'Capital $C_0\\,e^{0{,}035t}$ : en combien de temps double-t-il ?', reponse: '$t = \\dfrac{\\ln(2)}{0{,}035} \\approx 19{,}8$ ans.' },
      ],
      utilise: [
        { cible: '6e-6h/fonctions-exponentielles#modeles-exponentiels', poids: 'utile', rappel: 'Modèle $Q(t) = Q_0 \\cdot r^t$ : $r > 1$ pour une croissance, $0 < r < 1$ pour une décroissance. $T(t) = L + C \\cdot q^t$, avec $0 < q < 1$, tend vers L : asymptote $y = L$. Le maximum de $t^n \\cdot e^{-at}$ est atteint en $t = \\dfrac{n}{a}$.' },
      ],
      blocks: [
        { kind: 'video', title: 'Problèmes : pH, demi-vie et croissance logistique', youtubeId: 'HLIc56bYNr0' },
        {
          kind: 'para',
          text:
            "Dans certaines situations, l'inconnue se « cache dans un exposant ». C'est le cas des " +
            'échelles logarithmiques (pH, magnitude de Richter, décibels), de la demi-vie ' +
            "radioactive et de la croissance logistique. Pour retrouver l'inconnue, il faut passer " +
            'par ln.',
        },
        {
          kind: 'intuition',
          label: 'Pourquoi tant de grandeurs physiques passent par le log',
          text:
            "Un séisme peut libérer une énergie 1 000, 100 000 ou 10 000 000 fois plus grande qu'un " +
            'autre. Impossible de mettre des écarts pareils sur une seule échelle lisible ! Le ' +
            'logarithme règle exactement ce problème. Il **resserre** des écarts énormes en petits ' +
            "nombres faciles à lire : un facteur ×10 devient un simple +1. C'est pour ça que la " +
            'magnitude de Richter, les décibels et le pH sont tous construits avec un log. Une ' +
            "magnitude 6, ce n'est pas « un peu plus » qu'une magnitude 5. L'amplitude des ondes " +
            "(leur hauteur) est 10 fois plus grande, et l'énergie libérée environ 32 fois plus " +
            "grande. Pourtant, le chiffre n'augmente que d'une unité.",
        },
        {
          kind: 'definition',
          label: 'Échelle logarithmique',
          items: [
            '$L = a \\cdot \\log(X) + b$',
            'Multiplier la grandeur physique X par un nombre k change L par une **addition** ' +
              '($\\Delta L = a \\cdot \\log(k)$), jamais par une multiplication.',
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — pH',
          blocks: [
            {
              kind: 'para',
              text:
                'Le pH d\'une solution vaut $pH = -\\log([H^+])$. Si la concentration ' +
                '$[H^+]$ est multipliée par 10 :',
            },
            {
              kind: 'para',
              text: '$pH_{nouveau} = -\\log(10 \\cdot [H^+]) = -(1+\\log([H^+])) = pH_{ancien} - 1$',
            },
            { kind: 'para', text: "Le pH **diminue** de 1 (solution plus acide). Il n'est jamais « multiplié par 10 »." },
          ],
        },
        {
          kind: 'exemple',
          badge: 'magnitude et énergie',
          formula:
            "L'énergie E (en joules) libérée par un séisme de magnitude M vérifie $\\log(E) = 1{,}5M " +
            "+ 4{,}8$. Combien de fois plus d'énergie libère un séisme de magnitude 7, par rapport à " +
            'un séisme de magnitude 5 ?',
          steps: [
            { tag: 'écart des logarithmes', text: '$\\log(E_7) - \\log(E_5) = 1{,}5\\times(7-5) = 3$' },
            { tag: 'quotient', text: '$\\log\\left(\\dfrac{E_7}{E_5}\\right) = 3 \\iff \\dfrac{E_7}{E_5} = 10^3$' },
          ],
          result: { tag: 'résultat', text: '1 000 fois plus d\'énergie (et environ 32 fois plus pour un seul degré, car $10^{1{,}5} \\approx 31{,}6$).' },
        },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — demi-vie radioactive',
          blocks: [
            {
              kind: 'para',
              text:
                'Prends un modèle de décroissance $N(t) = N_0 \\cdot e^{-\\lambda t}$. La demi-vie T est ' +
                'le temps au bout duquel il reste la moitié. Elle vérifie $N(T) = N_0/2$ :',
            },
            {
              kind: 'para',
              text:
                '$e^{-\\lambda T} = \\dfrac{1}{2} \\implies -\\lambda T = \\ln(1/2) = -\\ln(2) ' +
                '\\implies T = \\dfrac{\\ln(2)}{\\lambda}$',
            },
            {
              kind: 'para',
              text:
                "Ordres de grandeur réels : le **carbone 14** a une demi-vie d'environ **5 730 ans** " +
                "(datation des restes d'êtres vivants). L'**iode 131** a une demi-vie d'environ **8,02 " +
                'jours** (médecine nucléaire). La demi-vie ne dépend que de $\\lambda$, jamais de la ' +
                'quantité de départ $N_0$.',
            },
          ],
        },
        {
          kind: 'exemple',
          badge: 'datation au carbone 14',
          formula:
            'Un os ne contient plus que 30 % du carbone 14 qu\'il contenait à la mort de l\'animal. La ' +
            'demi-vie du carbone 14 vaut 5 730 ans. Quel est l\'âge de l\'os ?',
          steps: [
            { tag: 'constante de désintégration — T = ln(2) / λ', text: '$\\lambda = \\dfrac{\\ln(2)}{5730}$' },
            { tag: 'il reste 30 %', text: '$e^{-\\lambda t} = 0{,}3 \\iff -\\lambda t = \\ln(0{,}3) \\iff t = \\dfrac{\\ln(1/0{,}3)}{\\lambda} = 5730\\times\\dfrac{\\ln(10/3)}{\\ln(2)}$' },
          ],
          result: { tag: 'résultat', text: '$t \\approx 9\\,950$ ans.' },
        },
        {
          kind: 'atelier',
          tag: 'datation-carbone14-widget',
          label: 'Manipule toi-même — dater un reste organique',
          caption:
            "Règle le pourcentage de carbone 14 encore présent : l'âge se lit sur la courbe et se " +
            'calcule en appliquant ln. Chaque palier en pointillés est une demi-vie. La quantité est ' +
            'divisée par 2 tous les 5 730 ans, quelle que soit la quantité de départ. Avec 30 %, tu ' +
            "retrouves l'exemple ci-dessus.",
        },
        {
          kind: 'exemple',
          badge: 'temps de doublement',
          formula:
            'Un capital placé à intérêts composés en continu évolue selon $C(t) = C_0\\,e^{rt}$, avec ' +
            '$r = 0{,}035$ (3,5 % par an). Avec des intérêts composés, les intérêts gagnés ' +
            'rapportent à leur tour des intérêts. En combien de temps le capital double-t-il ?',
          steps: [
            { tag: 'traduire « double »', text: '$C_0\\,e^{rt} = 2C_0 \\iff e^{rt} = 2$' },
            { tag: 'appliquer ln', text: '$rt = \\ln(2) \\iff t = \\dfrac{\\ln(2)}{r} = \\dfrac{\\ln(2)}{0{,}035}$' },
          ],
          result: { tag: 'résultat', text: '$t \\approx 19{,}8$ ans. Ce temps ne dépend pas de $C_0$, comme une demi-vie.' },
        },
        {
          kind: 'astuce',
          label: 'La règle de 70',
          text:
            'Comme $\\ln(2) \\approx 0{,}693$, le temps de doublement vaut environ 70 divisé par le ' +
            'taux en % : $70 \\div 3{,}5 = 20$ ans. Banquiers, démographes et économistes font ce ' +
            'calcul de tête.',
        },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — combiner deux niveaux sonores',
          blocks: [
            {
              kind: 'para',
              text:
                'Le niveau sonore vaut $L = 10 \\cdot \\log(I/I_0)$ dB, où $I$ est l\'intensité. ' +
                'Deux machines produisent chacune **60 dB**. Quel est le niveau quand elles ' +
                'fonctionnent ensemble ?',
            },
            {
              kind: 'para',
              text:
                "Ce sont les **intensités** qui s'additionnent, pas les niveaux. $I_{total} = 2I$, donc " +
                '$L_{total} = 10\\log(2I/I_0) = 60 + 10\\log(2) \\approx 63$ dB.',
            },
            { kind: 'para', text: 'Jamais 120 dB : doubler l\'intensité n\'ajoute qu\'environ 3 dB.' },
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Modèle de croissance logistique',
          blocks: [
            { kind: 'para', text: '$y(t) = \\dfrac{k}{1+a \\cdot e^{-rt}}$' },
            {
              kind: 'para',
              text:
                "La croissance la plus rapide (point d'inflexion) a lieu exactement en $y = " +
                "\\dfrac{k}{2}$, à l'instant $t = \\ln(a)/r$. Avec $k=10$, $a=9$, $r=1$ : inflexion en $t " +
                "= \\ln(9) \\approx 2{,}20$, $y=5$. L'asymptote horizontale est $y=10$ en $+\\infty$ (la " +
                'capacité limite).',
            },
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'curvePlot',
            curves: [{ fn: (t) => 10 / (1 + 9 * Math.exp(-t)), tone: 'accent', xMin: 0 }],
            xMin: -1,
            xMax: 8,
            xTicks: [Math.log(9)],
            xTickLabels: { [Math.log(9)]: '2,20' },
            fixedYRange: { min: -0.6, max: 11 },
            horizontalAsymptotes: [{ y: 10, label: 'asymptote y=10' }],
            points: [
              { x: 0, y: 1, label: '(0;1)', tone: 'accent' },
              { x: Math.log(9), y: 5, label: 'inflexion (2,20;5)', tone: 'bad', labelPos: 'right' },
            ],
            xAxisLabel: 't',
            yAxisLabel: 'y',
            caption: "Courbe logistique : départ lent, croissance de plus en plus rapide jusqu'au point " +
              "d'inflexion, puis ralentissement vers l'asymptote y=10.",
          },
        },
        {
          kind: 'astuce',
          label: 'Trouver un instant précis',
          text:
            'Question : « à partir de quel instant une quantité dépasse-t-elle un seuil donné ? ». ' +
            "Isole le terme exponentiel, puis applique ln. C'est la même démarche que pour les " +
            'exponentielles ([[6e-6h/fonctions-exponentielles#modeles-exponentiels]]), mais menée cette fois ' +
            "jusqu'au bout.",
        },
        {
          kind: 'exemple',
          badge: 'un instant précis dans le modèle logistique',
          formula: 'Pour $y(t) = \\dfrac{10}{1 + 9e^{-t}}$, à quel instant $y$ atteint-il 9 ?',
          steps: [
            { tag: 'isoler le terme exponentiel', text: '$1 + 9e^{-t} = \\dfrac{10}{9} \\iff 9e^{-t} = \\dfrac{1}{9} \\iff e^{-t} = \\dfrac{1}{81}$' },
            { tag: 'appliquer ln', text: '$-t = \\ln\\left(\\dfrac{1}{81}\\right) = -\\ln(81)$' },
          ],
          result: { tag: 'résultat', text: "$t = \\ln(81) \\approx 4{,}39$ : c'est deux fois l'instant d'inflexion $\\ln(9)$, car $81 " +
            '= 9^2$.' },
        },
        {
          kind: 'entrainement',
          title: 'Logarithmes : problèmes',
          generatorId: '6gen22',
          description: [
            "Modélise une situation concrète racontée dans un énoncé, en isolant l'inconnue grâce à " +
              'ln. Échelles logarithmiques comme le pH ou les décibels, y compris deux niveaux sonores ' +
              "ensemble. Demi-vies réelles comme le carbone 14 ou l'iode 131. Croissance logistique.",
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 22. Logarithmes : problèmes »',
        },
        {
          kind: 'methode',
          label: 'Raisonner sur une échelle logarithmique : écart ↔ rapport',
          items: [
            'Repère ce que donne l\'énoncé : deux valeurs sur l\'échelle (un **écart**) ou un facteur sur la grandeur physique (un **rapport**).',
            'Sur une échelle $L = a\\log(X) + b$ (log en base 10), multiplier $X$ par $k$ **ajoute** ' +
              "$a\\log(k)$ à $L$. Deux sources sonores identiques au lieu d'une, c'est environ $+3$ dB. " +
              'Dix sources, $+10$ dB.',
            "Dans l'autre sens, un écart $\\Delta L$ sur l'échelle donne " +
              '$\\log\\left(\\dfrac{X_2}{X_1}\\right) = \\dfrac{\\Delta L}{a}$, donc $\\dfrac{X_2}{X_1} = ' +
              '10^{\\Delta L / a}$. On ne compare jamais deux niveaux par leur quotient.',
            "Réponds dans le contexte : nouveau niveau (avec son unité et l'arrondi demandé), « " +
              "combien de fois plus », ou nombre entier. Arrondis à l'entier **supérieur** s'il faut " +
              'atteindre au moins un niveau.',
          ],
        },
        {
          kind: 'featureTable',
          headers: ['Échelle', 'Un écart sur l\'échelle donne le rapport'],
          rows: [
            ['Décibels : $L = 10\\log(I/I_0)$', '$\\dfrac{I_2}{I_1} = 10^{(L_2 - L_1)/10}$'],
            ['Séisme (amplitude) : $M = \\log(A/A_0)$', '$\\dfrac{A_2}{A_1} = 10^{M_2 - M_1}$'],
            ['Séisme (énergie) : $\\log(E) = 1{,}5M + 4{,}8$', '$\\dfrac{E_2}{E_1} = 10^{1{,}5(M_2 - M_1)}$'],
            ['pH : $\\mathrm{pH} = -\\log(c)$', '$\\dfrac{c_A}{c_B} = 10^{\\mathrm{pH}_B - \\mathrm{pH}_A}$'],
            ['Étoiles : $m = -2{,}5\\log(E) + C$', '$\\dfrac{E_A}{E_B} = 10^{0{,}4(m_B - m_A)}$'],
          ],
          caption: "Un même écart sur l'échelle correspond toujours au même rapport, quel que soit le " +
            "niveau de départ. Attention au sens : pour le pH et les magnitudes d'étoiles, la plus " +
            'petite valeur va avec la plus grande grandeur.',
        },
        {
          kind: 'entrainement',
          title: 'Échelles logarithmiques : rapports et sommes',
          generatorId: '6gen90',
          description: [
            'Raisonne sur une échelle logarithmique sans repartir de la formule. Exemples : n ' +
              'sources sonores identiques, intensité divisée par un nombre, nombre de sources pour ' +
              "atteindre un niveau. Rapport d'intensités, d'amplitudes ou d'énergies de séismes. " +
              'Concentrations en ions H₃O⁺ et dilution, éclat et magnitude des étoiles. Traduis ' +
              "l'écart en rapport (ou l'inverse), calcule, puis réponds dans le contexte.",
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 90. Échelles logarithmiques : rapports et sommes »',
        },
        {
          kind: 'entrainement',
          title: 'Le détective d\'erreurs : logarithmes',
          generatorId: '6gen88',
          description: [
            'Une résolution rédigée par un élève contient une ligne fausse : trouve-la et nomme ' +
              "l'erreur. Erreurs possibles : ln d'une somme, ln(x²) sans valeur absolue, CE oubliée, " +
              'sens non inversé pour une base < 1. Ou encore : (ln x)² confondu avec ln(x²), quotient ' +
              'de logarithmes, dérivée de ln(u), changement de base inversé. Puis corrige la ' +
              'résolution.',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 88. Le détective d\'erreurs : logarithmes »',
        },
        { kind: 'subheading', text: 'Linéariser des données : du tableau au modèle' },
        {
          kind: 'methode',
          label: 'Linéariser des données',
          items: [
            'Passe aux logarithmes. Si les points $(x\\,;\\ln(y))$ sont alignés (représentation ' +
              '**semi-logarithmique**), le modèle est exponentiel : $y = k\\cdot a^x$. Si ce sont les ' +
              'points $(\\ln(x)\\,;\\ln(y))$ (représentation **log-log**), le modèle est une puissance : ' +
              '$y = k\\cdot x^n$. Si les mesures de départ sont déjà alignées, le modèle est affine.',
            'Trouve la droite $Y = mX + p$ à partir de deux lignes bien éloignées du tableau. ' +
              "D'abord la pente $m = \\dfrac{Y_2-Y_1}{X_2-X_1}$, puis l'ordonnée à l'origine $p = Y_1 - " +
              'mX_1$.',
            "Reviens au modèle avec l'exponentielle : $\\ln(y) = mx + p \\iff y = " +
              'e^p\\cdot\\left(e^m\\right)^x$, donc $k = e^p$ et $a = e^m$. Et $\\ln(y) = m\\ln(x) + p \\iff ' +
              'y = e^p\\cdot x^m$, donc $k = e^p$ et $n = m$.',
            "Fais une prévision avec le modèle obtenu, dans l'unité du contexte, en gardant assez de " +
              'décimales. Une extrapolation (une prévision hors du tableau) grossit les erreurs ' +
              "d'arrondi.",
          ],
        },
        {
          kind: 'exemple',
          badge: 'linéariser un refroidissement',
          formula:
            "Un café refroidit dans une pièce à 20 °C. On mesure l'écart $\\theta$ (en °C) entre sa " +
            'température et celle de la pièce. Il vaut 48,6 à $t = 2$ min, 39,4 à $t = 4$, 31,9 à $t ' +
            '= 6$, 25,8 à $t = 8$ et 20,9 à $t = 10$. Trouve un modèle $\\theta = k\\cdot a^t$. Puis ' +
            'estime la température du café après 20 minutes.',
          steps: [
            { tag: 'passer aux logarithmes', text: '$\\ln(48{,}6) \\approx 3{,}884$ et $\\ln(20{,}9) \\approx 3{,}040$ : les points $(t\\,;\\ln(\\theta))$ du tableau sont alignés.' },
            { tag: 'pente et ordonnée à l\'origine', text: '$m = \\dfrac{3{,}040-3{,}884}{10-2} \\approx -0{,}105$ et $p = 3{,}884-(-0{,}105)\\times 2 \\approx 4{,}095$' },
            { tag: 'retour au modèle', text: '$k = e^{4{,}095} \\approx 60{,}0$ et $a = e^{-0{,}105} \\approx 0{,}900$, donc $\\theta \\approx 60{,}0\\cdot 0{,}900^t$' },
          ],
          result: { tag: 'résultat', text: '$\\theta(20) \\approx 60{,}0\\times 0{,}900^{20} \\approx 7{,}3$ : le café est à environ $27{,}3$ °C (on ajoute les 20 °C de la pièce).' },
        },
        {
          kind: 'entrainement',
          title: 'Linéariser des données : du tableau au modèle',
          generatorId: '6gen89',
          description: [
            "Pars d'un tableau de mesures en contexte. Par exemple : refroidissement, loi de Moore, " +
              "bactéries, décharge d'un condensateur, désintégration, 3e loi de Kepler, métabolisme, " +
              'chute libre, éclairement. Passe aux logarithmes (semi-log ou log-log, ou choisis la ' +
              'bonne représentation). Trouve la droite puis le modèle y = k·aˣ ou y = k·xⁿ. Fais une ' +
              "prévision dans l'unité du contexte.",
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 89. Linéariser des données »',
        },
        {
          kind: 'historique',
          titre: 'Verhulst, le Bruxellois de la courbe logistique',
          text: R`En 1838, le mathématicien bruxellois **Pierre-François Verhulst** (1804–1849) propose un modèle de population qui ne grandit pas sans fin. Il part d'une idée d'Adolphe Quetelet : plus une population grandit, plus des obstacles freinent sa croissance. Au début, la population croît presque comme une exponentielle. Puis la place et la nourriture manquent, et la croissance ralentit jusqu'à un plafond. En 1845, Verhulst donne à sa courbe le nom de courbe logistique. Elle sert aujourd'hui en biologie, en médecine et en économie.`,
          image: {
            src: '/images/historique/quetelet.jpg',
            alt: 'Portrait d’Adolphe Quételet',
            caption: 'Adolphe Quételet (1796–1874), dont les idées ont inspiré Verhulst. Photographie d’époque.',
          },
        },
      ],
    },
  ],

  formulaire: {
    groups: [
      {
        title: 'Définition et propriétés immédiates',
        formulas: [
          { text: '$\\log_a(x) = y \\iff a^y = x$', condition: '$a>0$, $a \\neq 1$, $x>0$' },
          { text: '$\\log_a(1) = 0 \\qquad \\log_a(a) = 1$' },
          { text: '$\\log_a(a^r) = r \\qquad a^{\\log_a(x)} = x$' },
        ],
      },
      {
        title: 'Propriétés algébriques et changement de base',
        formulas: [
          { text: '$\\log_a(xy) = \\log_a(x) + \\log_a(y)$' },
          { text: '$\\log_a(x/y) = \\log_a(x) - \\log_a(y)$' },
          { text: '$\\log_a(x^r) = r \\cdot \\log_a(x)$' },
          { text: '$\\log_a(x) = \\dfrac{\\ln(x)}{\\ln(a)}$', condition: 'changement de base' },
          { text: R`$\log_a(x) = \dfrac{\log_b(x)}{\log_b(a)} \qquad a^x = b^{x \cdot \log_b(a)}$`, condition: R`changement de base vers une base $b>0$, $b \neq 1$` },
          { text: R`$a^x = e^{x\ln(a)}$`, condition: R`toute exponentielle s'écrit avec $e$` },
        ],
      },
      {
        title: 'Équations et inéquations logarithmiques',
        formulas: [
          { text: '$\\log_a(x) = \\log_a(y) \\iff x = y$', condition: '$x,y>0$' },
          { text: '$\\log_a(u) \\le \\log_a(v) \\iff u \\le v$', condition: 'si $a>1$ — sens conservé' },
          { text: '$\\log_a(u) \\le \\log_a(v) \\iff u \\ge v$', condition: 'si $0<a<1$ — sens inversé' },
        ],
      },
      {
        title: 'Dérivée et dérivation logarithmique',
        formulas: [
          { text: "$(\\ln(x))' = \\dfrac{1}{x}$" },
          { text: "$(\\log_a(x))' = \\dfrac{1}{x \\cdot \\ln(a)}$" },
          { text: "$(\\ln(u(x)))' = \\dfrac{u'(x)}{u(x)}$" },
          { text: R`$\left(\log_a(u(x))\right)' = \dfrac{u'(x)}{u(x) \cdot \ln(a)}$`, condition: R`là où $u(x)>0$` },
          { text: "$(\\ln|u(x)|)' = \\dfrac{u'(x)}{u(x)}$", condition: 'là où $u(x) \\neq 0$ — en particulier $(\\ln|x|)\' = \\dfrac{1}{x}$' },
          {
            text: "$((g(x))^{h(x)})' = \\left(h'(x)\\ln(g(x)) + \\dfrac{h(x)g'(x)}{g(x)}\\right)(g(x))^{h(x)}$",
            condition: 'dérivation logarithmique, exposant variable',
          },
        ],
      },
      {
        title: 'Limites et croissance comparée',
        formulas: [
          {
            text: '$\\lim_{x \\to 0^+} \\log_a(x) = -\\infty \\quad \\lim_{x \\to +\\infty} \\log_a(x) = +\\infty$',
            condition: 'si $a>1$',
          },
          {
            text: '$\\lim_{x \\to 0^+} \\log_a(x) = +\\infty \\quad \\lim_{x \\to +\\infty} \\log_a(x) = -\\infty$',
            condition: 'si $0<a<1$',
          },
          {
            text: '$\\displaystyle\\lim_{x \\to +\\infty} \\dfrac{\\log_a(x)}{x^k} = 0$',
            condition: 'pour $a>1$ et tout $k>0$',
          },
          { text: '$a^x > x^n > \\log_b(x)$', condition: 'pour $x$ assez grand, $a>1$, $b>1$, $n>0$' },
          { text: '$\\displaystyle\\lim_{x \\to 0^+} x\\ln(x) = 0 \\qquad \\lim_{u \\to 0} \\dfrac{\\ln(1+u)}{u} = 1$' },
          {
            text: '$f(x)^{g(x)} = e^{g(x)\\ln f(x)}$',
            condition:
              'pour $f(x)>0$ — formes indéterminées $1^{\\pm\\infty}$, $0^{0}$, $(+\\infty)^{0}$ : si ' +
              '$g(x)\\ln f(x) \\to L$, la puissance tend vers $e^{L}$ ($+\\infty$ si $L=+\\infty$, 0 si $L=-\\infty$)',
          },
          { text: '$\\displaystyle\\lim_{x \\to \\pm\\infty} \\left(1+\\dfrac{a}{x}\\right)^{x} = e^{a}$', condition: 'pour tout réel $a$ (forme $1^{\\infty}$)' },
          { text: '$\\ln(x) \\le x - 1$', condition: 'pour tout $x>0$ — égalité seulement en $x=1$' },
        ],
      },
      {
        title: 'Hyperboliques et modèles',
        formulas: [
          { text: '$\\text{ch}(x) = \\dfrac{e^x+e^{-x}}{2} \\qquad \\text{sh}(x) = \\dfrac{e^x-e^{-x}}{2}$' },
          { text: '$\\text{ch}^2(x) - \\text{sh}^2(x) = 1$' },
          { text: "$\\text{sh}'(x) = \\text{ch}(x) \\qquad \\text{ch}'(x) = \\text{sh}(x)$" },
          { text: '$T = \\dfrac{\\ln(2)}{\\lambda}$', condition: 'demi-vie, pour $N(t)=N_0 e^{-\\lambda t}$' },
          { text: '$t = \\dfrac{\\ln(2)}{r}$', condition: 'temps de doublement, pour $C(t)=C_0 e^{rt}$' },
          { text: '$\\text{argsh}(x) = \\ln\\left(x + \\sqrt{x^2+1}\\right)$', condition: 'réciproque de sh' },
        ],
      },
    ],
  },

  recap: {
    table: {
      headers: ['Propriété', 'Énoncé'],
      rows: [
        ['Domaine', '$]0\\,;+\\infty[$'],
        ['Valeurs particulières', '$\\ln(1)=0$, $\\ln(e)=1$'],
        ['Somme / différence', '$\\ln(ab)=\\ln(a)+\\ln(b)$'],
        ['Dérivée', '$\\dfrac{1}{x}$ (et $(\\ln|x|)\' = \\dfrac{1}{x}$ pour $x \\neq 0$)'],
        ['Limite en $0^+$', '$-\\infty$'],
        ['Limite en $+\\infty$', '$+\\infty$ (très lente)'],
      ],
    },
    checklist: {
      label: 'Astuce — avant de rendre ta copie',
      items: [
        'Ai-je cherché le domaine (CE) **avant** de résoudre ? Ai-je comparé chaque solution à ' +
          "la CE de l'équation de départ ?",
        'Après avoir regroupé ou séparé des logarithmes, ai-je vérifié que le domaine n\'a pas ' +
          'changé ($\\ln(x^2) = 2\\ln|x|$, pas $2\\ln x$) ?',
        'Pour une inéquation, ai-je tenu compte de la base (sens inversé si $0 < a < 1$) ? Ai-je ' +
          'inversé le sens en divisant par $\\ln(a) < 0$ ?',
        'Ai-je évité $\\ln(x + y) = \\ln(x) + \\ln(y)$ ? La propriété porte sur un produit, jamais sur ' +
          'une somme.',
        'Pour une étude de fonction : domaine, limites et asymptotes, dérivée et variations, concavité — dans cet ordre ?',
      ],
    },
    forward:
      "$\\ln$ et $\\exp$ se défont l'une l'autre, et $\\ln$ est dominée par toute puissance de " +
      '$x$ en $+\\infty$. Dans [[6e-6h/primitives-integrales#primitives-usuelles]], la dérivée ' +
      "$(\\ln|x|)' = \\dfrac{1}{x}$ se lira à l'envers : une primitive de $\\dfrac{1}{x}$ est " +
      '$\\ln|x|$. Le logarithme reviendra dans toutes les intégrales de la forme ' +
      "$\\dfrac{u'}{u}$.",
    entrainement: {
      kind: 'entrainement',
      title: 'Quiz vrai/faux : réviser tout le chapitre',
      generatorId: '6gen66',
      description: [
        'Choisis un thème et teste-toi sur tout le chapitre : 354 affirmations déjà écrites en ' +
          '10 thèmes (35 à 39 par thème). Une seule tentative par question, et la justification ' +
          'est toujours montrée.',
      ],
      chantier: '6e-6h',
      whereLabel: '6e (6h) → « 66. Quiz vrai/faux — Fonctions logarithmes »',
    },
  },
  lexique: lexiqueFonctionsLogarithmes,
}
