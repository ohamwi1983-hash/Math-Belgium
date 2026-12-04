import type { ChapterSection, FormulaireGroupe } from '../../../types'

/**
 * 5e (6h) — Limites et asymptotes, partie « Opérations et composition » (points 1 et 2).
 * Squelette du coordinateur (04/12/2026, chantier C56L) : COPIE des chapitres 5e (4h) « Limites et asymptotes » et
 * « Fonctions : rappels et compléments » (texte en français simple, exemples et figures repris tels quels), adaptée à
 * la 5e (6h), plus les points nouveaux du manuel (chapitre « Limites et asymptotes », p. 102–179). Décisions du
 * professeur (04/12/2026) : partie formelle complète « en douceur » ; continuité HORS de ce chapitre.
 * Cartes : identifiants des copies 56gen51–56gen65 (plan du chantier D, alias provisoires vers les applis 4h dans
 * `entrainement/registry.ts`). Marqueurs `// ⟨à rédiger (R) : …⟩` = chantier de rédaction ; `// ⟨carte …⟩` et
 * `// ⟨atelier …⟩` = emplacements réservés aux chantiers E et G. Garder `// ⟨fin-point …⟩` en dernière ligne de
 * chaque `blocks`. Plan : `scratchpad/c56-limites/plan.md` (et `.claude/rules/content-history.md`).
 */

export const sectionsOperations: ChapterSection[] = [
  // ═══════════════════════════════════════════════════════════════════════════════════════════
  // Point 1 — 4h « Fonctions : rappels et compléments », point 1 (domaine), COPIÉ tel quel (sans la carte 5gen59)
  // + NOUVEAU : opérations sur les fonctions (manuel : synthèses 1 à 3 p. 123–126, exploration 1 p. 104,
  // exercices 1 et 14 p. 160 et 168).
  {
    id: 'domaine-operations',
    number: 1,
    title: 'Domaine et opérations sur les fonctions',
    kicker: 'dom f — ce que la fonction accepte ; f + g, f · g, f ⁄ g et leurs domaines',
    titreCourt: 'Domaine et opérations',
    partie: 'Opérations et composition',
    essentiel: [
      'dom f est l\'ensemble des x pour lesquels on peut calculer f(x). Un dénominateur doit être ' +
        '$\\ne 0$. Sous une racine d\'indice pair, le radicande doit être $\\ge 0$. Une racine ' +
        'impaire ou une valeur absolue n\'impose aucune condition.',
      'On pose une condition par opération à risque, on résout chacune, puis on combine par **intersection**. Une racine au dénominateur impose $\\text{radicande} > 0$, une inégalité stricte.',
      '$f + g$ et $f \\cdot g$ sont définies sur $\\operatorname{dom} f \\cap \\operatorname{dom} g$. Pour $\\dfrac{f}{g}$, on retire en plus les zéros de $g$.',
    ],
    enTroisPhrases: [
      'Le domaine d\'une fonction est l\'ensemble des $x$ pour lesquels on peut calculer $f(x)$.',
      'Dénominateur $\\ne 0$, racine paire $\\ge 0$ : on garde l\'**intersection** de ces conditions.',
      '$f + g$ et $f \\cdot g$ vivent sur $\\operatorname{dom} f \\cap \\operatorname{dom} g$ ; pour $\\dfrac{f}{g}$, on retire les zéros de $g$.',
    ],
    cartes: [
      { question: 'Quelle condition d\'existence impose $\\sqrt[3]{x-5}$ ?', reponse: 'Aucune : une racine d\'indice impair est toujours définie.' },
      { question: 'Domaine de $f(x) = \\dfrac{x+4}{\\sqrt{6-2x}}$ ?', reponse: '$6-2x > 0$, donc $\\operatorname{dom} f = \\mathopen{]}-\\infty\\,;\\,3\\mathclose{[}$.' },
      { question: 'Domaine de $f(x) = \\dfrac{2x+1}{x^2-5x+6}$ ?', reponse: '$\\mathbb{R}\\setminus\\{2\\,;\\,3\\}$ : on retire les zéros du dénominateur.' },
      {
        question: '$\\operatorname{dom} f = [4\\,;\\,7]$, $\\operatorname{dom} g = [5\\,;\\,9]$ et $g$ s\'annule en $6$ et en $7$. Domaine de $\\dfrac{f}{g}$ ?',
        reponse: '$[5\\,;\\,7]$ sans $6$ ni $7$ : $\\operatorname{dom} \\dfrac{f}{g} = [5\\,;\\,6\\mathclose{[}\\ \\cup\\ \\mathopen{]}6\\,;\\,7\\mathclose{[}$.',
      },
    ],
    blocks: [
      { kind: 'video', title: 'Le domaine de définition', youtubeId: 'hqFK11mLsYE' },
      {
        kind: 'intuition',
        label: "Pourquoi s'en soucier ?",
        text:
          'Si tu oublies une condition, tu peux trouver une réponse pour un x qui n\'a en réalité aucun ' +
          'sens ! C\'est un peu comme chercher « combien de temps pour vider une baignoire » et obtenir ' +
          'un temps négatif. Le domaine dom f, c\'est simplement la liste des valeurs de x pour ' +
          'lesquelles f(x) veut vraiment dire quelque chose.',
      },
      {
        kind: 'para',
        text:
          '**dom f** est l\'ensemble de toutes les valeurs de **x** pour lesquelles **f(x)** peut ' +
          'vraiment être calculé. La plupart du temps, une expression se calcule pour **tout** réel. Le ' +
          'travail consiste à repérer les quelques opérations qui posent problème. Elles imposent une ' +
          '**condition d\'existence** (CE) : une règle à respecter pour que le calcul existe.',
      },
      {
        kind: 'rappel',
        label: 'Rappel — 2 opérations à surveiller, 2 sans danger',
        items: [
          '**Un dénominateur** : ne doit jamais valoir 0.',
          '**Une racine d’indice pair** (carrée, quatrième…) : le radicande (le nombre sous la racine) ' +
            'doit être **≥ 0**.',
          '**Une racine d’indice impair** (cubique, cinquième…) : toujours définie, aucune CE.',
          '**Une valeur absolue** : toujours définie, aucune CE.',
        ],
      },
      {
        kind: 'intuition',
        label: 'Pourquoi ces deux-là ?',
        text:
          "Un dénominateur à 0 : diviser par 0 n'a pas de sens. Essaie sur ta calculatrice, " +
          'elle refuse ! Une racine carrée d\'un nombre négatif : aucun nombre réel, mis au ' +
          'carré, ne donne un résultat négatif. $(-2)^2 = 4$, jamais $-4$. Donc $\\sqrt{-4}$ ' +
          "n'existe pour aucun réel.",
      },
      {
        kind: 'attention',
        label: "Attention — large ou strict, ce n'est pas pareil",
        text:
          'Une racine paire impose $\\text{radicande} \\ge 0$. C’est une inégalité **large** : le 0 ' +
          'lui-même est accepté. Un dénominateur impose $\\text{dénominateur} \\ne 0$. Ce n’est **pas** ' +
          'une inégalité : on retire seulement des valeurs isolées. Ce sont les zéros du dénominateur ' +
          '(les valeurs qui l’annulent), comme 2 et 3 pour $x^2-5x+6$. On ne retire jamais tout un côté ' +
          'de la droite. Ne recopie jamais « ≠ 0 » là où il fallait « ≥ 0 », ou l\'inverse.',
      },
      {
        kind: 'methode',
        items: [
          "Repérer, dans l'expression de f(x), chaque opération à risque (dénominateur, racine paire).",
          'Poser une condition par opération repérée.',
          'Résoudre chaque condition séparément.',
          'Combiner les solutions par **intersection** (toutes les conditions à la fois).',
        ],
      },
      {
        kind: 'exemple',
        badge: 'domaine non borné',
        formula: '$f(x) = \\dfrac{\\sqrt{2x+6}}{x-1}$',
        steps: [
          { tag: 'CE 1 — le radicande de la racine carrée', text: '$2x+6 \\ge 0 \\iff x \\ge -3$' },
          { tag: 'CE 2 — le dénominateur', text: '$x-1 \\ne 0 \\iff x \\ne 1$' },
        ],
        result: {
          tag: 'dom f — intersection des deux conditions',
          text: '$\\operatorname{dom} f = [-3\\,;\\,1[\\ \\cup\\ ]1\\,;\\,+\\infty[$',
        },
        illustration: {
          kind: 'domainLine',
          min: -5,
          max: 3.5,
          segments: [
            { from: -3, to: 1 },
            { from: 1, to: 'max' },
          ],
          points: [
            { value: -3, closed: true, label: '−3', tone: 'good' },
            { value: 1, closed: false, label: '1', tone: 'bad' },
          ],
          axisLabel: 'dom f',
          caption: 'trait plein = valeurs acceptées — rond vide = point exclu (x = 1)',
        },
      },
      { kind: 'subheading', text: 'Quand la racine borne le domaine des deux côtés' },
      {
        kind: 'para',
        text:
          'Ci-dessus, la racine ne bornait le domaine que d\'un côté. Le domaine était une **réunion** ' +
          'de deux intervalles (signe ∪) : les x de l\'un **ou** de l\'autre. Ici, la racine enferme le ' +
          'domaine dans un segment **borné des deux côtés**. Si le point exclu par le dénominateur ' +
          'tombe **à l\'intérieur** de ce segment, il le coupe en deux. Vérifie donc toujours qu\'il ' +
          'est bien dedans. S\'il tombait à l\'extérieur, il n\'y aurait rien à retirer.',
      },
      {
        kind: 'exemple',
        badge: 'domaine borné, exclusion interne',
        formula: '$f(x) = \\dfrac{\\sqrt{9-x^2}}{x+1}$',
        steps: [
          { tag: 'CE 1 — le radicande de la racine carrée', text: '$9-x^2 \\ge 0 \\iff x^2 \\le 9$ $\\iff -3 \\le x \\le 3$' },
          { tag: 'CE 2 — le dénominateur', text: '$x+1 \\ne 0 \\iff x \\ne -1$' },
        ],
        result: {
          tag: 'dom f — intersection : on retire x = −1, qui tombe dans [−3 ; 3]',
          text: '$\\operatorname{dom} f = [-3\\,;\\,-1[\\ \\cup\\ ]-1\\,;\\,3]$',
        },
        illustration: {
          kind: 'domainLine',
          min: -5,
          max: 5,
          segments: [
            { from: -3, to: -1 },
            { from: -1, to: 3 },
          ],
          points: [
            { value: -3, closed: true, label: '−3', tone: 'good' },
            { value: -1, closed: false, label: '−1', tone: 'bad' },
            { value: 3, closed: true, label: '3', tone: 'good' },
          ],
          extraTicks: [{ value: 0, label: '0' }],
          axisLabel: 'dom f',
          caption: "l'exclusion x = −1 coupe l'intervalle [−3;3] en deux morceaux",
        },
      },
      { kind: 'subheading', text: 'Trois autres formes à reconnaître' },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — une fraction sous une racine : le tableau de signes',
        blocks: [
          {
            kind: 'para',
            text:
              'Pour $f(x) = \\sqrt{\\dfrac{x-1}{x+2}}$, il faut deux choses. La fraction doit être ' +
              '**positive ou nulle**. Et son dénominateur ne doit pas s\'annuler. On étudie le signe du ' +
              'quotient (le résultat de la division). On s\'aide des zéros du numérateur ($x = 1$) et du ' +
              'dénominateur ($x = -2$).',
          },
          {
            kind: 'signTable',
            caption: 'Signe de (x − 1) / (x + 2) — la double barre marque la valeur interdite x = −2',
            rows: [
              {
                label: 'x',
                cells: [
                  { text: '−∞', tone: 'plain' },
                  { text: '', tone: 'plain' },
                  { text: '−2', tone: 'plain' },
                  { text: '', tone: 'plain' },
                  { text: '1', tone: 'plain' },
                  { text: '', tone: 'plain' },
                  { text: '+∞', tone: 'plain' },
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
                  { text: '', tone: 'plain' },
                ],
              },
              {
                label: 'x + 2',
                cells: [
                  { text: '', tone: 'plain' },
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
            kind: 'para',
            text:
              'On garde les colonnes « + » et le « 0 » du numérateur, jamais la double barre : ' +
              '$\\operatorname{dom} f = \\mathopen{]}-\\infty\\,;\\,-2\\mathclose{[}\\ \\cup\\ ' +
              '[1\\,;\\,+\\infty[$. La borne $1$ est fermée : le quotient y vaut 0, et $\\sqrt{0}$ existe. ' +
              'La borne $-2$ est ouverte : le dénominateur y est nul.',
          },
        ],
      },
      {
        kind: 'exemple',
        badge: 'racine au dénominateur — condition stricte',
        formula: '$f(x) = \\dfrac{x+4}{\\sqrt{6-2x}}$',
        steps: [
          {
            tag: 'une seule opération, deux contraintes',
            text: 'la racine exige $6-2x \\ge 0$, le dénominateur exige $\\sqrt{6-2x} \\ne 0$ : ensemble, $6-2x > 0$',
          },
          {
            tag: 'diviser par −2 : le sens de l’inégalité change',
            text: '$-2x > -6 \\iff x < 3$',
          },
        ],
        result: {
          tag: 'dom f — inégalité stricte, 3 est exclu',
          text: '$\\operatorname{dom} f = \\mathopen{]}-\\infty\\,;\\,3\\mathclose{[}$',
        },
        illustration: {
          kind: 'domainLine',
          min: -3,
          max: 5,
          segments: [{ from: 'min', to: 3 }],
          points: [{ value: 3, closed: false, label: '3', tone: 'bad' }],
          extraTicks: [{ value: 0, label: '0' }],
          axisLabel: 'dom f',
          caption: 'rond vide en 3 : le radicande y vaut 0, et l’on diviserait par $\\sqrt{0} = 0$',
        },
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — une racine au dénominateur impose radicande > 0',
        blocks: [
          { kind: 'para', text: '**Ce qu\'il faut montrer.** Prends $f(x) = \\dfrac{N(x)}{\\sqrt{u(x)}}$, avec un numérateur ' +
            '$N$ défini pour tout réel. C\'est le cas d\'un polynôme (une somme de termes en x, x², x³…). ' +
            'Les deux conditions « $u(x) \\ge 0$ » et « $\\sqrt{u(x)} \\ne 0$ » reviennent alors à une ' +
            'seule condition : $u(x) > 0$.' },
          { kind: 'para', text: "**Étape 1 — la racine.** $\\sqrt{u(x)}$ existe si et seulement si $u(x) \\ge 0$." },
          { kind: 'para', text: '**Étape 2 — quand une racine vaut-elle 0 ?** Si $\\sqrt{a} = 0$, on élève au carré : $a = ' +
            '\\left(\\sqrt{a}\\right)^2 = 0^2 = 0$. Dans l\'autre sens, $\\sqrt{0} = 0$. Donc $\\sqrt{a} ' +
            '= 0 \\iff a = 0$. La condition du dénominateur s\'écrit donc $\\sqrt{u(x)} \\ne 0 \\iff u(x) ' +
            '\\ne 0$.' },
          { kind: 'para', text: '**Étape 3 — combiner.** Les deux conditions doivent être vraies en même temps : $u(x) \\ge ' +
            '0$ **et** $u(x) \\ne 0$. Un nombre positif ou nul qui n\'est pas nul est plus grand que 0 : ' +
            'il reste $u(x) > 0$.' },
          { kind: 'para', text: '**Conclusion.** $\\operatorname{dom} f = \\{x : u(x) > 0\\}$, avec une inégalité **stricte** ' +
            '(sans le « égal »). Écrire « $u(x) \\ge 0$ » garderait les valeurs qui annulent $u$. Pour ' +
            'elles, on diviserait par $\\sqrt{0} = 0$. Pour $\\dfrac{x+4}{\\sqrt{6-2x}}$, ce serait ' +
            'garder $x = 3$. Si le numérateur a lui-même une condition, on l\'ajoute par intersection.' },
        ],
      },
      {
        kind: 'exemple',
        badge: 'dénominateur du second degré',
        formula: '$f(x) = \\dfrac{2x+1}{x^2-5x+6}$',
        steps: [
          { tag: 'CE — le dénominateur ne doit pas s’annuler', text: '$x^2-5x+6 \\ne 0$' },
          { tag: 'discriminant', text: '$\\Delta = (-5)^2 - 4\\cdot1\\cdot6 = 1$' },
          { tag: 'racines à exclure', text: '$x = \\dfrac{5 \\pm 1}{2}$, soit $x = 2$ et $x = 3$' },
        ],
        result: {
          tag: 'dom f — deux valeurs retirées',
          text: '$\\operatorname{dom} f = \\mathbb{R}\\setminus\\{2\\,;\\,3\\}$',
        },
      },
      {
        kind: 'piege',
        text:
          'Pour résoudre $-2x+6 \\ge 0$, on isole x en divisant par $-2$, un nombre **négatif**. Le ' +
          'sens de l\'inégalité **change** : $-2x \\ge -6 \\iff x \\le 3$. Écrire $x \\ge 3$ ' +
          'inverserait tout le domaine. C\'est l\'erreur la plus fréquente sur les racines.',
      },
      {
        kind: 'atelier',
        tag: 'detecteur-domaine-widget',
        label: 'Manipule toi-même : le détecteur de domaine',
        caption:
          'Choisis une famille et règle les coefficients. Chaque condition d\'existence s\'affiche en ' +
          'bande sur sa propre droite graduée. Leur intersection donne $\\operatorname{dom} f$. Pour ' +
          '$\\sqrt{\\dfrac{N}{D}}$, le tableau de signes se construit en direct. Déplace x : f(x) est ' +
          'calculé, ou l\'atelier dit pourquoi c\'est impossible (dénominateur nul, racine d\'un ' +
          'négatif).',
      },
      {
        kind: 'piege',
        text:
          'Une racine **impaire** (cubique, par exemple) ne demande **aucune** condition, même si elle ' +
          'a l’air « dangereuse ». Le réflexe « racine ⟹ le radicande doit être ≥ 0 » ne vaut que ' +
          'pour les racines d’indice **pair**.',
      },
      {
        kind: 'astuce',
        text:
          'Même quand la racine est au dénominateur (comme ci-dessus), pose **d’abord** les deux ' +
          'conditions : radicande $\\ge 0$ et dénominateur $\\ne 0$. Puis combine-les : c’est leur ' +
          'intersection qui donne « radicande $> 0$ ». Écrire directement « radicande $\\ge 0$ » oublie ' +
          'la seconde condition. On laisse alors dans le domaine la valeur qui annule le dénominateur.',
      },
      {
        kind: 'historique',
        titre: 'Qui a le droit de diviser par zéro ?',
        text:
          'Le mathématicien indien **Brahmagupta**, en 628, est l\'un des premiers à donner des règles ' +
          'de calcul pour le nombre 0. Il explique les additions, les soustractions et les ' +
          'multiplications. Sur la division, il hésite. Il pose $0 \\div 0 = 0$. Il laisse $n \\div 0$ ' +
          'sous la forme d\'une fraction « de dénominateur nul », sans lui donner de valeur. Cinq ' +
          'siècles plus tard, **Bhāskara II** affirme que $n \\div 0$ est une quantité infinie. Aucune ' +
          'de ces deux règles ne tient. $n \\div 0 = q$ voudrait dire $q \\times 0 = n$, impossible si ' +
          '$n \\ne 0$. Et $0 \\div 0 = q$ marcherait pour **tous** les nombres $q$ à la fois, puisque ' +
          '$q \\times 0 = 0$ toujours. Il faudra attendre l\'analyse moderne pour trancher : diviser ' +
          'par 0 n\'est tout simplement **pas défini**. C\'est exactement pour cela qu\'un dénominateur ' +
          'ne peut jamais valoir 0 dans le domaine d\'une fonction.',
      },
      {
        kind: 'entrainement',
        title: 'Domaine de définition',
        generatorId: '56gen51',
        chantier: '5e-6h',
        description: [
          'Détermine le domaine de définition de fonctions variées : fractions, racines carrées, racines d’indice impair, valeurs absolues.',
          'Tu rencontres aussi les fonctions irrationnelles du manuel : deux racines, la racine d’un quotient, une racine au dénominateur.',
          'L’exercice te guide : d’abord les conditions d’existence, puis le domaine, pas à pas.',
        ],
        whereLabel: '5e (6h) → « 51. Domaine de définition »',
      },
      { kind: 'subheading', text: 'Additionner, multiplier, diviser deux fonctions' },
      {
        kind: 'para',
        text:
          'Deux fonctions $f$ et $g$ donnent deux nombres pour le même $x$. On peut les additionner, les ' +
          'multiplier ou les diviser. On obtient une nouvelle fonction : la **somme** $f + g$, le ' +
          '**produit** $f \\cdot g$ ou le **quotient** $\\dfrac{f}{g}$ des deux fonctions. Une entreprise ' +
          'fait ce calcul tous les jours : son profit est sa recette moins ses coûts.',
      },
      {
        kind: 'definition',
        label: 'Somme, produit et quotient de deux fonctions',
        items: [
          '**Somme** : $(f + g)(x) = f(x) + g(x)$, pour tout $x$ de $\\operatorname{dom} f \\cap \\operatorname{dom} g$.',
          '**Produit** : $(f \\cdot g)(x) = f(x) \\cdot g(x)$, sur le même ensemble $\\operatorname{dom} f \\cap \\operatorname{dom} g$.',
          '**Quotient** : $\\left(\\dfrac{f}{g}\\right)(x) = \\dfrac{f(x)}{g(x)}$, sur $\\operatorname{dom} f \\cap ' +
            '\\operatorname{dom} g$, sans les $x$ où $g(x) = 0$.',
          'La différence $f - g$ suit la même règle que la somme : $(f - g)(x) = f(x) - g(x)$.',
        ],
      },
      {
        kind: 'para',
        text:
          'Pourquoi l\'**intersection** ? Pour calculer $f(x) + g(x)$, il faut les deux nombres $f(x)$ ' +
          '**et** $g(x)$. Donc $x$ doit être dans les deux domaines à la fois. Pour le quotient, il y a ' +
          'une condition de plus : on ne divise jamais par $0$. On retire donc les zéros de $g$.',
      },
      {
        kind: 'featureTable',
        caption: 'En résumé : domaine et expression de chaque opération',
        headers: ['Fonction', 'Domaine', 'Expression'],
        rows: [
          ['$f + g$', '$\\operatorname{dom} f \\cap \\operatorname{dom} g$', '$(f + g)(x) = f(x) + g(x)$'],
          ['$f \\cdot g$', '$\\operatorname{dom} f \\cap \\operatorname{dom} g$', '$(f \\cdot g)(x) = f(x) \\cdot g(x)$'],
          [
            '$\\dfrac{f}{g}$',
            '$\\operatorname{dom} f \\cap \\operatorname{dom} g$, sans les zéros de $g$',
            '$\\left(\\dfrac{f}{g}\\right)(x) = \\dfrac{f(x)}{g(x)}$',
          ],
        ],
      },
      {
        kind: 'para',
        text:
          'Sur un graphique, on travaille **point par point**. On choisit une abscisse $a$. On lit $f(a)$ et ' +
          '$g(a)$ sur les deux courbes. Puis on les additionne, on les multiplie ou on les divise.',
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (x: number) => x * x - 1, tone: 'faint' },
            { fn: (x: number) => 1 + Math.sqrt(x + 1), tone: 'good', xMin: -1 },
            { fn: (x: number) => x * x + Math.sqrt(x + 1), tone: 'accent', xMin: -1 },
          ],
          xMin: -2.5,
          xMax: 2.5,
          xTicks: [-2, -1, 1, 2],
          yTicks: [4, 6],
          fixedYRange: { min: -2, max: 7 },
          points: [
            { x: 0, y: -1, label: '(0 ; −1)', tone: 'bad', labelPos: 'right' },
            { x: 0, y: 2, label: '', tone: 'good' },
            { x: 0, y: 1, label: '(0 ; 1)', tone: 'accent', labelPos: 'right' },
          ],
          textLabels: [
            { x: -2.2, y: 4.6, text: 'f', tone: 'faint', anchor: 'middle' },
            { x: -0.7, y: 2.7, text: '(0 ; 2)', tone: 'good', anchor: 'middle' },
            { x: 2.3, y: 2.3, text: 'g', tone: 'good', anchor: 'middle' },
            { x: 1.75, y: 5.6, text: 'f + g', tone: 'accent', anchor: 'end' },
          ],
          xAxisLabel: 'x',
          yAxisLabel: 'y',
          caption:
            'Somme : $f(x) = x^2 - 1$ (gris), $g(x) = 1 + \\sqrt{x+1}$ (vert). $(f + g)(0) = -1 + 2 = 1$. ' +
            'La courbe de $f + g$ commence en $x = -1$, comme celle de $g$.',
        },
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (x: number) => x + 2, tone: 'faint' },
            { fn: (x: number) => 3 - x / 2, tone: 'good' },
            { fn: (x: number) => (x + 2) * (3 - x / 2), tone: 'accent' },
          ],
          xMin: -3,
          xMax: 8,
          xTicks: [-2, 2, 5, 6],
          yTicks: [2, 4, 6, 8],
          fixedYRange: { min: -2, max: 10 },
          points: [
            { x: 5, y: 7, label: '(5 ; 7)', tone: 'bad', labelPos: 'right' },
            { x: 5, y: 3.5, label: '(5 ; 3,5)', tone: 'accent', labelPos: 'left' },
            { x: 5, y: 0.5, label: '(5 ; 0,5)', tone: 'good', labelPos: 'above' },
          ],
          textLabels: [
            { x: 7.6, y: 9, text: 'f', tone: 'faint', anchor: 'middle' },
            { x: -2.6, y: 5, text: 'g', tone: 'good', anchor: 'middle' },
            { x: 2, y: 8.8, text: 'f · g', tone: 'accent', anchor: 'middle' },
          ],
          xAxisLabel: 'x',
          yAxisLabel: 'y',
          caption:
            'Produit : $f(x) = x + 2$ (gris), $g(x) = 3 - \\dfrac{x}{2}$ (vert). $(f \\cdot g)(5) = 7 \\cdot 0{,}5 = 3{,}5$. ' +
            '$f \\cdot g$ s\'annule là où $f$ ou $g$ s\'annule : en $-2$ et en $6$.',
        },
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (x: number) => x + 3, tone: 'faint' },
            { fn: (x: number) => x - 1, tone: 'good' },
            { fn: (x: number) => (x + 3) / (x - 1), tone: 'accent', xMax: 0.97 },
            { fn: (x: number) => (x + 3) / (x - 1), tone: 'accent', xMin: 1.03 },
          ],
          xMin: -3,
          xMax: 8,
          xTicks: [-3, 1, 5],
          yTicks: [2, 4, 8],
          fixedYRange: { min: -4, max: 10 },
          verticalAsymptotes: [{ x: 1 }],
          points: [
            { x: 5, y: 8, label: '(5 ; 8)', tone: 'bad', labelPos: 'right' },
            { x: 5, y: 4, label: '(5 ; 4)', tone: 'good', labelPos: 'right' },
            { x: 5, y: 2, label: '(5 ; 2)', tone: 'accent', labelPos: 'below' },
          ],
          textLabels: [
            { x: 7.6, y: 9.4, text: 'f', tone: 'faint', anchor: 'middle' },
            { x: 7.6, y: 5.4, text: 'g', tone: 'good', anchor: 'middle' },
            { x: 2.2, y: 8.5, text: 'f ⁄ g', tone: 'accent', anchor: 'start' },
          ],
          xAxisLabel: 'x',
          yAxisLabel: 'y',
          caption:
            'Quotient : $f(x) = x + 3$ (gris), $g(x) = x - 1$ (vert). $\\left(\\dfrac{f}{g}\\right)(5) = \\dfrac{8}{4} = 2$. ' +
            'En $x = 1$ (pointillés), $g$ vaut $0$ : $\\dfrac{f}{g}$ n\'y est pas définie, sa courbe est coupée en deux.',
        },
      },
      { kind: 'subheading', text: 'Domaine et zéros, sans connaître les formules' },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — domaines et zéros de f + g, f · g et f ⁄ g',
        blocks: [
          {
            kind: 'para',
            text:
              'On sait seulement ceci : $\\operatorname{dom} f = [4\\,;\\,7]$ et $\\operatorname{dom} g = [5\\,;\\,9]$. ' +
              'Les zéros de $f$ sont $4$ et $6$. Ceux de $g$ sont $6$ et $7$. Que peut-on dire de $f + g$, ' +
              '$f \\cdot g$ et $\\dfrac{f}{g}$ ?',
          },
          {
            kind: 'para',
            text:
              '**Les domaines.** $[4\\,;\\,7] \\cap [5\\,;\\,9] = [5\\,;\\,7]$. Donc $\\operatorname{dom}(f + g) = ' +
              '\\operatorname{dom}(f \\cdot g) = [5\\,;\\,7]$. Pour le quotient, on retire $6$ et $7$, les zéros de ' +
              '$g$ : $\\operatorname{dom} \\dfrac{f}{g} = [5\\,;\\,6\\mathclose{[}\\ \\cup\\ \\mathopen{]}6\\,;\\,7\\mathclose{[}$.',
          },
          {
            kind: 'para',
            text:
              '**Les zéros du produit.** Un produit vaut $0$ quand l\'un des facteurs vaut $0$. Dans $[5\\,;\\,7]$, ' +
              '$f$ s\'annule en $6$ et $g$ en $6$ et en $7$. Les zéros de $f \\cdot g$ sont donc $6$ et $7$. Le zéro ' +
              '$4$ de $f$ ne compte pas : il est hors du domaine.',
          },
          {
            kind: 'para',
            text:
              '**Les zéros du quotient.** Un quotient vaut $0$ quand son numérateur vaut $0$. Le seul zéro de $f$ ' +
              'dans $[5\\,;\\,7]$ est $6$. Mais $6$ est retiré du domaine. Donc $\\dfrac{f}{g}$ n\'a **aucun** zéro.',
          },
          {
            kind: 'para',
            text:
              '**Les zéros de la somme.** En $6$, $f(6) + g(6) = 0 + 0 = 0$ : $6$ est un zéro. Pour les autres, ' +
              'on ne peut pas savoir. Deux fonctions qui respectent l\'énoncé le montrent.',
          },
          {
            kind: 'list',
            items: [
              'Avec $f(x) = (x-4)(x-6)$ et $g(x) = (x-6)(x-7)$ : $(f + g)(x) = (x-6)(2x-11)$. Il y a deux zéros, ' +
                '$6$ et $5{,}5$.',
              'Avec $f(x) = (x-4)(x-6)$ et $g(x) = -(x-6)(x-7)$ : $(f + g)(x) = 3(x-6)$. Il n\'y a qu\'un zéro, $6$.',
            ],
          },
        ],
      },
      {
        kind: 'piege',
        text:
          'Les zéros de $f + g$ ne sont **pas** les zéros de $f$ et de $g$. Une somme vaut $0$ quand $f(x) = ' +
          '-g(x)$, pas seulement quand les deux sont nuls. Et pour $\\dfrac{f}{g}$, n\'oublie jamais de retirer ' +
          'les zéros de $g$ du domaine.',
      },
      {
        kind: 'exemple',
        badge: 'coûts, recettes, profits',
        formula:
          'Une entreprise fabrique des sièges en plastique. La matière coûte $12{,}5$ UM par siège (UM : unités ' +
          'monétaires). Les coûts fixes (loyer, machines) valent $4\\,030$ UM par mois. Chaque siège se vend ' +
          '$28$ UM. On note $x$ le nombre de sièges fabriqués et vendus en un mois.',
        steps: [
          { tag: 'coût total et recette', text: '$C(x) = 12{,}5x + 4\\,030$ et $R(x) = 28x$' },
          { tag: 'profit : une différence de deux fonctions', text: '$P(x) = R(x) - C(x)$ $= 15{,}5x - 4\\,030$' },
          {
            tag: 'coût moyen d’un siège : un quotient',
            text: '$M(x) = \\dfrac{C(x)}{x} = 12{,}5 + \\dfrac{4\\,030}{x}$, défini pour $x > 0$',
          },
          {
            tag: 'pour 260 sièges',
            text: '$M(260) = 12{,}5 + \\dfrac{4\\,030}{260}$ $= 12{,}5 + 15{,}5 = 28$ UM, et $P(260) = 4\\,030 - 4\\,030 = 0$',
          },
        ],
        result: {
          tag: 'le seuil de rentabilité',
          text:
            'À $260$ sièges, un siège coûte en moyenne son prix de vente : le profit est nul. Au-delà, l’entreprise gagne de l’argent.',
        },
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (x: number) => 12.5 + 4030 / x, tone: 'accent', xMin: 60 },
            { fn: () => 28, tone: 'good' },
          ],
          xMin: 0,
          xMax: 1000,
          xTicks: [260, 500, 1000],
          yTicks: [12.5, 28, 50],
          yTickLabels: { 12.5: '12,5' },
          fixedYRange: { min: 0, max: 70 },
          horizontalAsymptotes: [{ y: 12.5 }],
          points: [{ x: 260, y: 28, label: '', tone: 'accent' }],
          textLabels: [
            { x: 260, y: 19, text: '260 sièges', tone: 'accent', anchor: 'middle' },
            { x: 990, y: 31, text: 'prix de vente : 28', tone: 'good', anchor: 'end' },
            { x: 990, y: 19, text: 'coût moyen M(x)', tone: 'accent', anchor: 'end' },
          ],
          xAxisLabel: 'x',
          yAxisLabel: 'UM',
          caption:
            'Le coût moyen baisse quand $x$ grandit. Il se rapproche de $12{,}5$ UM sans jamais l\'atteindre : ' +
            'c\'est une **limite**, le sujet de la suite du chapitre.',
        },
      },
      {
        kind: 'para',
        text:
          'Le **seuil de rentabilité** est le nombre d\'objets à partir duquel le profit devient positif. Ici, ' +
          'c\'est $260$ sièges.',
      },
      { kind: 'subheading', text: 'Construire la courbe d’une somme ou d’un produit' },
      {
        kind: 'intuition',
        label: 'Additionner deux courbes, point par point',
        text:
          'Pour tracer $x + \\sin x$, pars de la droite $y = x$. À chaque abscisse, ajoute la hauteur de la ' +
          'courbe de $\\sin x$. Quand $\\sin x > 0$, le point monte au-dessus de la droite. Quand $\\sin x < 0$, ' +
          'il descend en dessous. La courbe ondule donc autour de la droite $y = x$.',
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (x: number) => x, tone: 'faint' },
            { fn: (x: number) => Math.sin(x), tone: 'good' },
            { fn: (x: number) => x + Math.sin(x), tone: 'accent' },
          ],
          xMin: -2 * Math.PI,
          xMax: 2 * Math.PI,
          xTicks: [-2 * Math.PI, -Math.PI, Math.PI, 2 * Math.PI],
          xTickLabels: { [-2 * Math.PI]: '−2π', [-Math.PI]: '−π', [Math.PI]: 'π', [2 * Math.PI]: '2π' },
          yTicks: [-6, -3, 3, 6],
          fixedYRange: { min: -7.5, max: 7.5 },
          xAxisLabel: 'x',
          yAxisLabel: 'y',
          caption:
            '$h(x) = x + \\sin x$ (en couleur) ondule autour de $y = x$ (en gris) ; $\\sin x$ est en vert. Elle touche la droite là où $\\sin x = 0$.',
        },
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (x: number) => x, tone: 'faint' },
            { fn: (x: number) => -x, tone: 'faint' },
            { fn: (x: number) => x * Math.sin(x), tone: 'accent' },
          ],
          xMin: -2 * Math.PI,
          xMax: 2 * Math.PI,
          xTicks: [-2 * Math.PI, -Math.PI, Math.PI, 2 * Math.PI],
          xTickLabels: { [-2 * Math.PI]: '−2π', [-Math.PI]: '−π', [Math.PI]: 'π', [2 * Math.PI]: '2π' },
          yTicks: [-6, -3, 3, 6],
          fixedYRange: { min: -7.5, max: 7.5 },
          xAxisLabel: 'x',
          yAxisLabel: 'y',
          caption:
            '$i(x) = x \\sin x$ : comme $-1 \\le \\sin x \\le 1$, la courbe reste entre les droites $y = x$ et ' +
            '$y = -x$ (en gris). Elle s\'annule en $0$, $\\pm\\pi$, $\\pm 2\\pi$.',
        },
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (x: number) => Math.sin(x), tone: 'faint' },
            { fn: (x: number) => (Math.abs(x) < 1e-9 ? 1 : Math.sin(x) / x), tone: 'accent' },
          ],
          xMin: -2 * Math.PI,
          xMax: 2 * Math.PI,
          xTicks: [-2 * Math.PI, -Math.PI, Math.PI, 2 * Math.PI],
          xTickLabels: { [-2 * Math.PI]: '−2π', [-Math.PI]: '−π', [Math.PI]: 'π', [2 * Math.PI]: '2π' },
          yTicks: [-1, 1],
          fixedYRange: { min: -1.4, max: 1.4 },
          points: [{ x: 0, y: 1, label: '', tone: 'accent', style: 'open' }],
          xAxisLabel: 'x',
          yAxisLabel: 'y',
          caption:
            '$j(x) = \\dfrac{\\sin x}{x}$ n\'est pas définie en $0$ : rond vide. Près de $0$, ses valeurs se ' +
            'rapprochent de $1$. Plus loin, elle s\'aplatit vers $0$.',
        },
      },
      {
        kind: 'para',
        text:
          'Pour $\\dfrac{\\sin x}{x}$, on divise $\\sin x$ par $x$. En $x = 0$, on diviserait par $0$ : la fonction ' +
          'n\'y existe pas. Pourtant, $\\dfrac{\\sin 0{,}1}{0{,}1} \\approx 0{,}998$ et $\\dfrac{\\sin 0{,}01}{0{,}01} ' +
          '\\approx 0{,}99998$ (calculatrice en mode Radian). Le point 11 explique pourquoi ces valeurs ' +
          's\'approchent de $1$.',
      },
      {
        kind: 'entrainement',
        title: 'Opérations sur les fonctions : domaine et zéros',
        generatorId: '56gen66',
        description: [
          'Sans connaître les expressions, trouve le domaine et les zéros de f + g, f · g ou f ⁄ g. Puis fais-le avec des expressions données, ou en lisant deux courbes. Piège : un zéro de g n\'est jamais dans le domaine de f ⁄ g.',
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 66. Opérations sur les fonctions : domaine et zéros »',
      },
      {
        kind: 'atelier',
        tag: 'operations-courbes-widget',
        label: 'Manipule toi-même : construire une courbe point par point',
        caption:
          'Les courbes de $f(x) = x$ et de $g(x) = \\sin x$ sont tracées. Choisis une opération, puis déplace le repère vertical. ' +
          'À chaque $x$, on ajoute, on multiplie ou on divise les deux hauteurs. ' +
          'Les points obtenus dessinent $x + \\sin x$, $x \\sin x$ ou $\\dfrac{\\sin x}{x}$. ' +
          'Pour le quotient, il n\'y a pas d\'image en 0 : la courbe a un point vide.',
      },
      // ⟨fin-point domaine-operations⟩
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════════════════════
  // Point 2 — 4h « Fonctions : rappels et compléments », points 2, 3 et 4 (composer, décomposer, domaine d'une composée,
  // lecture graphique), COPIÉS par morceaux (sans les ateliers composer-en-un-point, commutent-affines,
  // constructeur-composees, image-inter-domaine, sans l'associativité ni l'application informatique, sans les cartes
  // 5gen61, 5gen62, 5gen63, 5gen58). Manuel : explorations 2 et 3 (p. 104–106), synthèses 4 et 5 (p. 126–127),
  // exercices 2, 15, 16 (p. 160, 168).
  {
    id: 'composer-decomposer',
    number: 2,
    title: 'Composer et décomposer des fonctions',
    kicker: '(g ∘ f)(x) = g(f(x)) — formules, domaine d\'une composée, lecture sur deux graphiques',
    titreCourt: 'Composer, décomposer',
    partie: 'Opérations et composition',
    essentiel: [
      '$(f\\circ g)(x) = f(g(x))$ se lit « f rond g » et se calcule de droite à gauche : d\'abord g, ensuite f. En général, $f\\circ g \\ne g\\circ f$.',
      'Décomposer : repère la toute dernière opération effectuée (la fonction la plus extérieure), enlève-la, recommence. Recompose ta chaîne à la fin : tu dois retrouver h(x) exactement.',
      'Domaine d\'une composée : $x \\in \\operatorname{dom} g$ **et** $g(x) \\in \\operatorname{dom} f$. On ne le lit jamais sur la formule simplifiée.',
    ],
    enTroisPhrases: [
      'Composer deux fonctions, c\'est les appliquer l\'une après l\'autre.',
      '$(f\\circ g)(x) = f(g(x))$ se calcule de droite à gauche : d\'abord $g$, ensuite $f$.',
      'Pour décomposer, repère la toute dernière opération, enlève-la et recommence.',
    ],
    cartes: [
      { question: '$f(x) = x+1$ et $g(x) = x^2$ : que valent $(f\\circ g)(2)$ et $(g\\circ f)(2)$ ?', reponse: '$(f\\circ g)(2) = f(4) = 5$ et $(g\\circ f)(2) = g(3) = 9$.' },
      { question: 'Décompose $h(x) = 5 - \\sqrt[3]{|x|}$.', reponse: '$g(x) = |x|$, puis $u(t) = \\sqrt[3]{t}$, puis $f(t) = 5 - t$ : $h = f\\circ u\\circ g$.' },
      {
        question: '$f(x) = x^2$ et $g(x) = \\sqrt{x}$ : que valent $(g\\circ f)(x)$ et $(f\\circ g)(x)$ ?',
        reponse: '$(g\\circ f)(x) = \\sqrt{x^2} = |x|$ sur $\\mathbb{R}$ ; $(f\\circ g)(x) = x$, mais seulement sur $[0\\,;+\\infty[$.',
      },
      { question: '$f(x) = 2x+3$ et $g(x) = x-1$ : que vaut $(f\\circ g)(x)$ ?', reponse: '$2(x-1)+3 = 2x+1$.' },
    ],
    blocks: [
      { kind: 'video', title: 'Composer deux fonctions et décomposer une écriture', youtubeId: '1jMYd8KobY8' },
      {
        kind: 'para',
        text:
          'Composer deux fonctions, c\'est enchaîner deux machines : la sortie de la première devient ' +
          'l\'entrée de la seconde. Le résultat s\'appelle la **composée**. On note $(f\\circ g)(x) = ' +
          'f(g(x))$. On lit « f rond g », et on calcule **de droite à gauche** : d’abord g, ensuite f.',
      },
      {
        kind: 'intuition',
        label: "Pour retenir l'ordre",
        text:
          'Le matin, tu mets tes chaussettes, **puis** tes chaussures. Jamais l\'inverse ! ' +
          '$(f\\circ g)(x)$, c\'est pareil : on fait g d\'abord (les chaussettes), puis f (les ' +
          'chaussures). L\'ordre compte, toujours.',
      },
      { kind: 'illustration', illustration: { kind: 'compositionIntro' } },
      {
        kind: 'para',
        text:
          'On lit aussi $g\\circ f$ « $g$ après $f$ » : on applique $f$, puis $g$. C\'est la même idée que ' +
          '$f\\circ g$, seuls les noms changent. Le domaine de $g\\circ f$ contient les $x$ de ' +
          '$\\operatorname{dom} f$ dont l\'image $f(x)$ est dans $\\operatorname{dom} g$.',
      },
      {
        kind: 'piege',
        text:
          'En général, $f\\circ g \\ne g\\circ f$ : l’ordre compte. Par exemple avec $f(x) = x+1$ ' +
          'et $g(x) = x^2$ : $(f\\circ g)(2) = f(4) = 5$ alors que $(g\\circ f)(2) = g(3) = 9$.',
      },
      {
        kind: 'atelier',
        tag: 'composition-machine-widget',
        label: 'Manipule toi-même — la machine à composer',
        caption:
          'Fais glisser a et regarde la valeur « rebondir » d\'un graphe à l\'autre. Choisis l\'ordre ' +
          '(f∘g) ou (g∘f) pour retrouver les deux résultats du piège ci-dessus (5 et 9). Le préréglage ' +
          '« hors domaine » montre une composée qui n\'existe pas. Le préréglage « hors portion tracée ' +
          '» montre une valeur qui existe, mais qu\'on ne peut pas lire sur le graphique. Essaie aussi ' +
          'le mode « un seul repère + droite y = x ».',
      },
      {
        kind: 'exemple',
        badge: 'f∘g et g∘f en expressions',
        formula: '$f(x) = x^2+1 \\qquad g(x) = 2x-3$',
        steps: [
          { tag: '(f∘g)(x) : g d’abord, puis f', text: '$f(g(x)) = (2x-3)^2+1$ $= 4x^2-12x+10$' },
          { tag: '(g∘f)(x) : f d’abord, puis g', text: '$g(f(x)) = 2(x^2+1)-3 = 2x^2-1$' },
          {
            tag: 'vérification en x = 1',
            text: '$f(g(1)) = f(-1) = 2$ et $4-12+10 = 2$ ; $g(f(1)) = g(2) = 1$ et $2-1 = 1$',
          },
        ],
        result: {
          tag: 'deux formules différentes',
          text: '$(f\\circ g)(x) = 4x^2-12x+10$, alors que $(g\\circ f)(x) = 2x^2-1$',
        },
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — la composée de deux fonctions affines est affine',
        blocks: [
          { kind: 'para', text: '**Ce qu\'il faut montrer.** Prends $f(x) = mx + p$ et $g(x) = m\'x + p\'$ (où $m$, $p$, ' +
            '$m\'$, $p\'$ sont des réels). Une fonction affine a pour graphe une droite. Sa pente dit de ' +
            'combien la droite monte quand x augmente de 1. Il faut montrer que $f\\circ g$ est encore ' +
            'une fonction affine, dont la pente est le produit $m\\cdot m\'$ des deux pentes.' },
          { kind: 'para', text: '**Étape 1 — substituer.** Substituer, c\'est remplacer. On remplace la variable de $f$ par ' +
            'l\'expression complète de $g(x)$ : $(f\\circ g)(x) = f(g(x)) = m\\,(m\'x + p\') + p$.' },
          { kind: 'para', text: "**Étape 2 — distribuer, puis regrouper.** $m\\,(m'x + p') + p = mm'x + mp' + p$ $= (mm')\\,x + (mp' + p)$." },
          { kind: 'para', text: '**Étape 3 — reconnaître la forme.** C\'est la forme $Mx + P$, avec $M = mm\'$ et $P = mp\' + ' +
            'p$. Donc $f\\circ g$ est affine, et sa pente est le **produit des pentes**. Son ordonnée à ' +
            'l\'origine (la hauteur où sa droite coupe l\'axe des y) vaut $mp\' + p = f(p\')$. C\'est ' +
            'l\'image par $f$ de l\'ordonnée à l\'origine de $g$. C\'est normal : $(f\\circ g)(0) = ' +
            'f(g(0)) = f(p\')$. Elle est définie sur $\\mathbb{R}$ : aucune condition d\'existence.' },
          { kind: 'para', text: '**Et dans l\'autre ordre ?** De la même façon, $(g\\circ f)(x) = m\'(mx + p) + p\'$ $= ' +
            '(mm\')\\,x + (m\'p + p\')$. On trouve la même pente, mais une ordonnée à l\'origine en ' +
            'général différente. Avec $f(x) = 2x + 3$ et $g(x) = x - 1$ : $(f\\circ g)(x) = 2x + 1$ et ' +
            '$(g\\circ f)(x) = 2x + 2$. Ce sont deux droites parallèles distinctes.' },
        ],
      },
      { kind: 'subheading', text: 'Des fonctions en chaîne, dans des situations concrètes' },
      {
        kind: 'exemple',
        badge: 'deux prix en chaîne',
        formula:
          'Une céramiste vend ses vases par un décorateur. Pour un vase de $x$ heures de travail, le décorateur ' +
          'l\'achète $A = -0{,}01x^2 + 9x + 52$ euros. Il le revend $V = 2{,}1A + 3$ euros. Quel est le prix de ' +
          'vente d\'un vase fait en $8$ heures ?',
        steps: [
          { tag: 'la chaîne', text: 'heures $x$ → prix d’achat $A$ → prix de vente $V$ : le prix de vente est une composée' },
          { tag: 'première fonction, en x = 8', text: '$A = -0{,}01 \\cdot 64 + 9 \\cdot 8 + 52$ $= -0{,}64 + 72 + 52 = 123{,}36$' },
          { tag: 'seconde fonction, appliquée au résultat', text: '$V = 2{,}1 \\cdot 123{,}36 + 3$ $= 259{,}056 + 3 = 262{,}056$' },
          {
            tag: 'la formule composée, pour vérifier',
            text: '$V(x) = 2{,}1\\left(-0{,}01x^2 + 9x + 52\\right) + 3$ $= -0{,}021x^2 + 18{,}9x + 112{,}2$, et $V(8) = 262{,}056$',
          },
        ],
        result: {
          tag: 'prix de vente',
          text: 'Le vase fait en $8$ heures est vendu environ $262{,}06$ €.',
        },
      },
      {
        kind: 'exemple',
        badge: 'composer pour répondre : la pression double',
        formula:
          'Un piston comprime un gaz. Après $t$ secondes ($0 \\le t \\le 4$), le volume vaut $V(t) = 0{,}020 - ' +
          '0{,}001t^2$ (en m³). La pression vaut $p = \\dfrac{5\\,432}{V}$ (en pascals). Quand la pression du ' +
          'départ a-t-elle doublé ?',
        steps: [
          { tag: 'la pression en fonction du temps : une composée', text: '$p(t) = \\dfrac{5\\,432}{0{,}020 - 0{,}001t^2}$' },
          { tag: 'au départ, t = 0', text: '$p(0) = \\dfrac{5\\,432}{0{,}020} = 271\\,600$ Pa' },
          {
            tag: 'pression double : le volume doit être divisé par 2',
            text: '$0{,}020 - 0{,}001t^2 = 0{,}010 \\iff t^2 = 10 \\iff t = \\sqrt{10}$ (car $t \\ge 0$)',
          },
        ],
        result: {
          tag: 'réponse',
          text: 'La pression a doublé après $\\sqrt{10} \\approx 3{,}16$ secondes.',
        },
      },
      { kind: 'subheading', text: 'Décomposer : remonter d’une écriture composée vers ses étages' },
      {
        kind: 'para',
        text:
          'Dans l’autre sens : on te donne une écriture composée $h(x)$. Tu dois retrouver les ' +
          'fonctions simples qui la reconstituent quand on les enchaîne. C\'est **décomposer** h. ' +
          'Chaque fonction de la chaîne est un **étage**. À chaque étage, pose-toi la question : **« ' +
          'quelle est la toute dernière opération effectuée ? »** C’est elle, la fonction la plus ' +
          'extérieure.',
      },
      {
        kind: 'methode',
        label: 'Méthode — éplucher de l’extérieur vers l’intérieur',
        items: [
          'Repère la dernière opération appliquée : c’est la fonction la plus extérieure.',
          '« Enlève-la » mentalement : il reste une écriture plus simple.',
          'Recommence sur ce qui reste, jusqu’à arriver à une expression en x toute simple.',
          'Relis ensuite tes étages **de l’intérieur vers l’extérieur** : c’est l’ordre d’application.',
        ],
      },
      {
        kind: 'astuce',
        text:
          'Donne un nom à chaque étage au fur et à mesure ($u$, $v$, $w$…), au lieu de tout garder « ' +
          'dans ta tête ». Dès qu’il y a 3 ou 4 étages, c’est ce qui t’évite de perdre le fil. Et ça te ' +
          'permet de relire ta décomposition étage par étage à la fin, pour la vérifier.',
      },
      {
        kind: 'exemple',
        badge: '3 étages',
        formula: '$h(x) = 5 - \\sqrt[3]{|x|}$',
        steps: [
          { tag: 'Dernière opération : « 5 moins (...) »', text: 'étage extérieur : $f(t) = 5 - t$' },
          { tag: 'Ce qui reste à l’intérieur : une racine cubique', text: 'étage du milieu : $u(t) = \\sqrt[3]{t}$' },
          { tag: 'Ce qui reste tout au fond : une valeur absolue', text: 'étage intérieur : $g(x) = |x|$' },
        ],
        result: {
          tag: 'décomposition, de l’intérieur vers l’extérieur',
          text: '$g(x)=|x|$ → $u(x)=\\sqrt[3]{x}$ → $f(x)=5-x$, donc $h = f\\circ u\\circ g$',
        },
      },
      {
        kind: 'attention',
        label: 'Attention — aucune opération ne doit disparaître',
        text:
          'Chaque opération de $h$ doit se retrouver dans un étage. Ce qu’il reste « en dessous » d’un ' +
          'étage doit être recopié **en entier**. Pas seulement le morceau qui te saute aux yeux ! Pour ' +
          'le vérifier, recompose ta chaîne à la fin : tu dois retrouver $h(x)$ exactement.',
      },
      {
        kind: 'wrongRight',
        wrongTag: '✗ décomposition incomplète',
        wrong:
          '$g(x) = |x|$ puis $u(t) = \\sqrt[3]{t}$, et c’est tout : en recomposant, on obtient ' +
          '$\\sqrt[3]{|x|}$, pas $h(x)$ — l’étage « 5 − » a été oublié',
        rightTag: '✓ décomposition correcte',
        right:
          '$g(x) = |x|$, $u(t) = \\sqrt[3]{t}$, puis $f(t) = 5 - t$ appliquée après u : on retrouve ' +
          'bien $5 - \\sqrt[3]{|x|}$, le « 5 − » est un étage à part entière',
      },
      {
        kind: 'para',
        text: 'Avec un étage de plus, la méthode ne change pas. Seul le nombre d’allers-retours augmente.',
      },
      {
        kind: 'exemple',
        badge: '4 étages',
        formula: '$h(x) = \\sqrt{|3x-5|+2}$',
        steps: [
          { tag: '1 — dernière opération : la racine carrée', text: 'étage extérieur : $u(t) = \\sqrt{t}$' },
          { tag: '2 — il reste : « ... + 2 »', text: 'étage suivant : $v(t) = t+2$' },
          { tag: '3 — il reste : une valeur absolue', text: 'étage suivant : $w(t) = |t|$' },
          { tag: '4 — il reste : une expression affine en x', text: 'étage intérieur : $g(x) = 3x-5$' },
        ],
        result: {
          tag: 'décomposition, de l’intérieur vers l’extérieur',
          text: '$g(x)=3x-5$ → $w(x)=|x|$ → $v(x)=x+2$ → $u(x)=\\sqrt{x}$, donc $h = u\\circ v\\circ w\\circ g$',
        },
        illustration: {
          kind: 'chain',
          stages: ['g', 'w', 'v', 'u'],
          highlightIndex: 3,
          outputLabel: 'h(x)',
          caption:
            'g agit en premier, puis w, puis v, enfin u (en couleur, la dernière opération effectuée) — h = u∘v∘w∘g',
        },
      },
      {
        kind: 'para',
        text:
          'Avec une calculette simple, tu décomposes sans y penser. Pour $\\sqrt{2x - 1}$ en $x = 5{,}34$, tu ' +
          'multiplies $5{,}34$ par $2$ et tu retires $1$. Puis tu prends la racine : $\\sqrt{9{,}68} \\approx 3{,}11$. ' +
          'Chaque calcul est un étage : $g(x) = 2x - 1$, puis $h(t) = \\sqrt{t}$.',
      },
      {
        kind: 'exemple',
        badge: 'trois étages, avec un sinus',
        formula: '$f(x) = \\sin^2(3x - 1)$. Rappel : $\\sin^2 u$ veut dire $(\\sin u)^2$.',
        steps: [
          { tag: '1 — dernière opération : le carré', text: 'étage extérieur : $i(t) = t^2$' },
          { tag: '2 — il reste : le sinus', text: 'étage du milieu : $h(t) = \\sin t$' },
          { tag: '3 — il reste : une expression affine en x', text: 'étage intérieur : $g(x) = 3x - 1$' },
          {
            tag: 'calcul en x = 1,2, étage par étage (mode Radian)',
            text: '$3 \\cdot 1{,}2 - 1 = 2{,}6$, puis $\\sin 2{,}6 \\approx 0{,}516$, puis $0{,}516^2 \\approx 0{,}266$',
          },
        ],
        result: {
          tag: 'décomposition, de l’intérieur vers l’extérieur',
          text: '$f(x) = i(h(g(x)))$, autrement dit $f = i\\circ h\\circ g$',
        },
      },
      {
        kind: 'operationChain',
        nodes: ['$1{,}2$', '$2{,}6$', '$\\approx 0{,}516$', '$\\approx 0{,}266$'],
        operations: ['g : 3x − 1', 'h : sin', 'i : au carré'],
      },
      {
        kind: 'historique',
        titre: 'Le jour où le mot « fonction » est né',
        text:
          'Le mot **« fonction »**, que tu utilises ici sans y penser, apparaît pour la première fois ' +
          'en mathématiques en 1673. On le doit au philosophe et mathématicien allemand **Gottfried ' +
          'Wilhelm Leibniz**. Au départ, il lui donne un sens encore assez vague. Il désigne ainsi une ' +
          'grandeur géométrique qui dépend d\'une courbe. C\'est par exemple une tangente (une droite ' +
          'qui frôle la courbe) ou une longueur. Ce n\'est pas encore la relation précise que tu ' +
          'étudies ici. Le sens moderne arrive peu à peu, au fil du 18e et du 19e siècle. Une fonction ' +
          'devient une règle qui associe à chaque x une seule valeur f(x).',
        image: {
          src: '/images/historique/leibniz.jpg',
          alt: 'Portrait de Gottfried Wilhelm Leibniz',
          caption:
            'Gottfried Wilhelm Leibniz (1646–1716), portrait attribué à Bernhard Christoph ' +
            'Francke, vers 1700.',
        },
      },
      {
        kind: 'entrainement',
        title: 'Décomposer une fonction composée',
        generatorId: '56gen52',
        chantier: '5e-6h',
        description: [
          'Des fonctions du même type que dans les exemples ci-dessus sont tirées au hasard. Retrouve, étage par étage, les fonctions qui les forment.',
          'Le nombre d’étages varie de 2 à 4. Certaines fonctions viennent du manuel : tan(2x − 1), cos²(x/3), 1/√x…',
          'Pour celles-là, tu calcules aussi la chaîne des valeurs en un nombre, calculatrice en mode Radian.',
        ],
        whereLabel: '5e (6h) → « 52. Décomposer une fonction composée »',
      },
      {
        kind: 'entrainement',
        title: 'Composée en un point',
        generatorId: '56gen53',
        chantier: '5e-6h',
        description: [
          'Deux fonctions f et g sont données : calcule (f∘g)(a) ou (g∘f)(a). Trouve d’abord la valeur intermédiaire.',
          'Décide si la seconde fonction peut la recevoir (racine, dénominateur). Donne la valeur exacte, ou conclus que la composée n’existe pas.',
          'Des situations du manuel s’ajoutent : le prix d’une céramique, la pression d’un gaz comprimé.',
        ],
        whereLabel: '5e (6h) → « 53. Composée en un point »',
      },
      { kind: 'subheading', text: 'Composer à partir des formules, et trouver le domaine' },
      { kind: 'video', title: 'Composer f et g à partir de leurs expressions', youtubeId: 'j4BmqIT-L3k' },
      {
        kind: 'para',
        text:
          'Quand f et g sont données par leur formule, composer revient à **substituer** (remplacer). ' +
          'On remplace le t de f(t) par l’expression complète de g(x). Dans f∘g, g est la **fonction ' +
          'intérieure** (elle agit en premier) et f la **fonction extérieure**.',
      },
      { kind: 'subheading', text: 'Le domaine d’une composée : une double condition' },
      {
        kind: 'methode',
        items: [
          'x doit d’abord appartenir à $\\operatorname{dom} g$ (sinon g(x) n’existe même pas).',
          'Il faut ensuite que la valeur $g(x)$ tombe dans $\\operatorname{dom} f$ (sinon f ne peut pas la recevoir).',
          'dom(f∘g) est l’**intersection** des deux conditions.',
        ],
      },
      {
        kind: 'exemple',
        badge: 'substituer, puis simplifier',
        formula: '$f(x) = \\dfrac{3}{x} \\qquad g(x) = \\dfrac{7}{4x+6}$ — calcule $(f\\circ g)(x)$ et son domaine.',
        steps: [
          {
            tag: '(f∘g)(x) = f(g(x)) : on remplace x par g(x) dans f',
            text: '$f(g(x)) = \\dfrac{3}{\\;\\dfrac{7}{4x+6}\\;}$',
          },
          {
            tag: 'diviser par une fraction, c’est multiplier par son inverse',
            text: '$f(g(x)) = 3\\cdot\\dfrac{4x+6}{7} = \\dfrac{12x+18}{7}$',
          },
          { tag: 'condition 1 — x ∈ dom g', text: '$4x+6 \\ne 0 \\iff x \\ne -\\dfrac{3}{2}$' },
          {
            tag: 'condition 2 — g(x) ∈ dom f, c.-à-d. g(x) ≠ 0',
            text: '$\\dfrac{7}{4x+6} \\ne 0$ pour tout $x$ : le numérateur 7 ne s’annule jamais',
          },
        ],
        result: {
          tag: 'formule simplifiée et domaine',
          text: '$(f\\circ g)(x) = \\dfrac{12x+18}{7}$ sur $\\operatorname{dom}(f\\circ g) = \\mathbb{R}\\setminus\\{-\\tfrac{3}{2}\\}$',
        },
      },
      {
        kind: 'piege',
        text:
          'La formule simplifiée $\\dfrac{12x+18}{7}$ se calcule pour **tout** réel, y compris $x = ' +
          '-\\tfrac{3}{2}$. Et pourtant, $(f\\circ g)(-\\tfrac{3}{2})$ n\'existe pas, puisque ' +
          '$g(-\\tfrac{3}{2})$ n\'existe pas. Cette exclusion vient de $\\operatorname{dom} g$. Elle ne ' +
          'se voit plus dans la formule finale. Le domaine se lit donc toujours sur les **deux ' +
          'conditions**, jamais sur la formule simplifiée.',
      },
      {
        kind: 'atelier',
        tag: 'simplification-piege-widget',
        label: 'Manipule toi-même : la simplification qui ment',
        caption:
          'La formule simplifiée (pointillés) se calcule partout. La vraie composée (trait plein) ' +
          'n\'existe que sur son domaine : morceaux manquants, points creux aux valeurs exclues. ' +
          'Déplace x pour comparer les deux : on ne lit jamais le domaine sur la formule simplifiée.',
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — pourquoi dom(f∘g) exige x ∈ dom g et g(x) ∈ dom f',
        blocks: [
          { kind: 'para', text: '**Étape 1 — ce que veut dire x ∈ dom(f∘g).** Par définition, $x \\in \\operatorname{dom}(f\\circ g)$ signifie que le nombre $(f\\circ g)(x) = f(g(x))$ existe : on peut le calculer jusqu\'au bout.' },
          { kind: 'para', text: '**Étape 2 — g d\'abord.** Pour calculer $f(g(x))$, on calcule d\'abord $g(x)$. Ce nombre n\'existe que si $x \\in \\operatorname{dom} g$ : sans lui, il n\'y a rien à donner à f. Donc, si $x \\in \\operatorname{dom}(f\\circ g)$, alors $x \\in \\operatorname{dom} g$.' },
          { kind: 'para', text: '**Étape 3 — puis f.** Le nombre $y = g(x)$ devient l\'entrée de f. Et $f(y)$ n\'existe que ' +
            'si $y \\in \\operatorname{dom} f$, autrement dit si $g(x) \\in \\operatorname{dom} f$. Donc, ' +
            'si $x \\in \\operatorname{dom}(f\\circ g)$, alors $g(x) \\in \\operatorname{dom} f$.' },
          { kind: 'para', text: '**Étape 4 — les deux conditions suffisent.** Dans l\'autre sens, suppose que $x \\in ' +
            '\\operatorname{dom} g$ et $g(x) \\in \\operatorname{dom} f$. Alors $g(x)$ existe et f peut ' +
            'le recevoir : $f(g(x))$ existe. Les deux conditions sont donc nécessaires **et** suffisantes ' +
            ': il faut les deux, et elles suffisent. Ainsi, $\\operatorname{dom}(f\\circ g)$ $= \\{x \\in ' +
            '\\operatorname{dom} g : g(x) \\in \\operatorname{dom} f\\}$.' },
          { kind: 'para', text: '**Pourquoi la formule simplifiée ne suffit pas.** Une simplification peut effacer une ' +
            'condition. Prends $f(t) = t^2$ et $g(x) = \\sqrt{x}$. La formule simplifiée $f(g(x)) = x$ ' +
            'semble définie partout. Pourtant, $g(x)$ n\'existe que pour $x \\ge 0$ : ' +
            '$\\operatorname{dom}(f\\circ g) = [0\\,;+\\infty[$. Le domaine se lit sur les **deux** ' +
            'conditions, jamais sur la seule formule finale.' },
        ],
      },
      {
        kind: 'exemple',
        badge: 'les deux ordres, deux domaines',
        formula: '$f(x) = 3x - 1 \\qquad g(x) = \\sqrt{x}$ — calcule $g\\circ f$ et $f\\circ g$, avec leurs domaines.',
        steps: [
          { tag: 'g∘f : f d’abord, puis g', text: '$(g\\circ f)(x) = g(3x - 1) = \\sqrt{3x - 1}$' },
          { tag: 'son domaine : f(x) doit être dans dom g', text: '$3x - 1 \\ge 0 \\iff x \\ge \\dfrac{1}{3}$' },
          { tag: 'f∘g : g d’abord, puis f', text: '$(f\\circ g)(x) = f(\\sqrt{x}) = 3\\sqrt{x} - 1$' },
          { tag: 'son domaine : x doit être dans dom g', text: '$x \\ge 0$ ; ensuite, $f$ accepte tous les réels' },
        ],
        result: {
          tag: 'deux formules, deux domaines',
          text:
            '$\\operatorname{dom}(g\\circ f) = \\left[\\dfrac{1}{3}\\,;+\\infty\\right[$ et $\\operatorname{dom}(f\\circ g) = [0\\,;+\\infty[$',
        },
      },
      {
        kind: 'exemple',
        badge: 'même formule que x, pas la même fonction',
        formula: '$f(x) = x^2 \\qquad g(x) = \\sqrt{x}$ — compare $g\\circ f$ et $f\\circ g$.',
        steps: [
          {
            tag: 'g∘f : un carré est toujours ≥ 0',
            text: '$(g\\circ f)(x) = \\sqrt{x^2} = |x|$, défini pour tout réel : $\\operatorname{dom}(g\\circ f) = \\mathbb{R}$',
          },
          {
            tag: 'f∘g : la racine passe en premier',
            text: '$(f\\circ g)(x) = \\left(\\sqrt{x}\\right)^2 = x$, mais seulement pour $x \\ge 0$',
          },
        ],
        result: {
          tag: 'à écrire avec la formule',
          text:
            '$f\\circ g : [0\\,;+\\infty[ \\to \\mathbb{R} : x \\mapsto x$. Ce n\'est pas la fonction $x \\mapsto x$ ' +
            'sur $\\mathbb{R}$ : le domaine fait partie de la fonction.',
        },
      },
      {
        kind: 'piege',
        text:
          '$\\sqrt{x^2}$ ne vaut pas $x$ pour tout réel. Pour $x = -3$ : $\\sqrt{(-3)^2} = \\sqrt{9} = 3 = |-3|$. ' +
          'Retiens $\\sqrt{x^2} = |x|$. Ce réflexe reviendra au point 10, avec les racines carrées en $-\\infty$.',
      },
      {
        kind: 'attention',
        label: 'Attention — le sens d’une inégalité peut se renverser',
        text:
          'Parfois, la deuxième condition t’oblige à isoler x dans une inégalité qui contient un signe ' +
          'négatif. Par exemple, tu divises les deux côtés par un nombre négatif, ou tu passes un « −x ' +
          '» de l’autre côté. Vérifie alors si le sens de l’inégalité doit **s’inverser**. C’est une ' +
          'erreur très fréquente, juste au moment où on croit avoir fini.',
      },
      {
        kind: 'exemple',
        badge: 'domaine non vide',
        formula: '$f(x) = \\sqrt{-3x+6} \\qquad g(x) = \\sqrt{-2x+4}$',
        steps: [
          {
            tag: '(g∘f)(x) = g(f(x)), par substitution',
            text: '$g(f(x)) = \\sqrt{-2\\cdot\\sqrt{-3x+6}+4}$',
          },
          { tag: 'condition 1 — x doit appartenir à dom f', text: '$-3x+6 \\ge 0 \\iff x \\le 2$' },
          {
            tag: 'condition 2 — f(x) doit appartenir à dom g, c.-à-d. être ≤ 2',
            text: '$\\sqrt{-3x+6} \\le 2 \\iff -3x+6 \\le 4$ $\\iff x \\ge \\tfrac{2}{3}$',
          },
        ],
        result: {
          tag: 'dom(g∘f) — intersection des deux conditions',
          text: '$\\operatorname{dom}(g\\circ f) = \\left[\\tfrac{2}{3}\\,;\\,2\\right]$',
        },
      },
      {
        kind: 'astuce',
        label: 'Astuce — se relire en 30 secondes',
        text:
          'Choisis une valeur de x **dans** le domaine trouvé (ici, x = 1 convient). Calcule $g(f(1))$ ' +
          'à la main, étage par étage. Puis compare avec ta formule composée simplifiée, évaluée pour ' +
          'le même x. Si les deux nombres ne sont pas d’accord, il y a une erreur quelque part dans la ' +
          'substitution. C’est bien plus rapide que de tout relire.',
      },
      {
        kind: 'exemple',
        badge: 'trois étages : h∘g∘f',
        formula:
          '$f(x) = x + 4$, $g(x) = \\dfrac{2}{x}$ et $h(x) = \\sqrt{x}$ — calcule $(h\\circ g\\circ f)(x)$ et son domaine.',
        steps: [
          { tag: 'f d’abord, puis g, puis h', text: '$x \\to x + 4 \\to \\dfrac{2}{x + 4} \\to \\sqrt{\\dfrac{2}{x + 4}}$' },
          { tag: 'étage f', text: '$x + 4$ existe pour tout réel' },
          { tag: 'étage g : on ne divise pas par 0', text: '$x + 4 \\ne 0 \\iff x \\ne -4$' },
          {
            tag: 'étage h : le radicande doit être ≥ 0',
            text: '$\\dfrac{2}{x + 4} \\ge 0$ ; le numérateur $2$ est positif, donc il faut $x + 4 > 0$, soit $x > -4$',
          },
        ],
        result: {
          tag: 'une condition par étage, puis l’intersection',
          text: '$(h\\circ g\\circ f)(x) = \\sqrt{\\dfrac{2}{x + 4}}$ sur $\\mathopen{]}-4\\,;+\\infty[$',
        },
      },
      { kind: 'subheading', text: 'Cas particulier : quand les deux conditions ne se rencontrent jamais' },
      {
        kind: 'para',
        text:
          'Rien n’oblige les deux conditions à avoir des valeurs en commun. Parfois, ' +
          '$\\operatorname{dom} g$ et l’ensemble des x qui envoient g(x) dans $\\operatorname{dom} f$ ' +
          'ne se recoupent jamais. La composée n’est alors définie **nulle part** : son domaine est ' +
          'l’**ensemble vide**, noté ∅.',
      },
      {
        kind: 'exemple',
        badge: 'domaine vide',
        formula: '$f(x) = \\sqrt{x-10} \\qquad g(x) = -x^2$',
        steps: [
          { tag: '(f∘g)(x) = f(g(x)), par substitution', text: '$f(g(x)) = \\sqrt{-x^2-10}$' },
          { tag: 'condition 1 — x ∈ dom g', text: '$g(x) = -x^2$ existe pour tout réel : $\\operatorname{dom} g = \\mathbb{R}$' },
          {
            tag: 'l’image de g',
            text: '$-x^2 \\le 0$ pour tout $x$, donc $\\operatorname{Im} g = \\mathopen{]}-\\infty\\,;\\,0]$',
          },
          {
            tag: 'condition 2 — g(x) ∈ dom f = [10 ; +∞[',
            text: '$-x^2 \\ge 10 \\iff x^2 \\le -10$ : impossible, un carré n’est jamais négatif',
          },
        ],
        result: {
          tag: 'Im g et dom f ne se rencontrent jamais',
          text: '$\\operatorname{dom}(f\\circ g) = \\varnothing$',
          isEmpty: true,
        },
        illustration: {
          kind: 'curvePlot',
          curves: [{ fn: (x: number) => -x * x, tone: 'bad' }],
          xMin: -4,
          xMax: 4,
          xTicks: [-4, -2, 0, 2, 4],
          yTicks: [-10, 0, 10],
          fixedYRange: { min: -14, max: 14 },
          shadedRegions: [
            { from: -0.1, to: 0.1, upper: () => 0, lower: () => -14, tone: 'bad' },
            { from: -0.1, to: 0.1, upper: () => 14, lower: () => 10, tone: 'good' },
          ],
          textLabels: [
            { x: -0.35, y: 11.5, text: 'dom f', tone: 'good', anchor: 'end' },
            { x: -0.35, y: -7, text: 'Im g', tone: 'bad', anchor: 'end' },
          ],
          xAxisLabel: 'x',
          yAxisLabel: 'g(x)',
          caption:
            'Sur l\'axe des y : $\\operatorname{Im} g = \\mathopen{]}-\\infty\\,;\\,0]$ (bande rouge) ne ' +
            'rencontre jamais $\\operatorname{dom} f = [10\\,;\\,+\\infty[$ (bande verte). Aucune valeur ' +
            '$g(x)$ ne peut entrer dans f.',
        },
      },
      {
        kind: 'para',
        text:
          'Ce n’est pas une erreur de calcul. L’**image** de g ne contient que des valeurs négatives ou ' +
          'nulles. Or $\\operatorname{dom} f$ exige une valeur d’au moins 10 : les deux ensembles ne se ' +
          'touchent jamais. Retiens le réflexe : la deuxième condition revient à chercher où l’image de ' +
          'g rencontre $\\operatorname{dom} f$. Une réponse « dom = ∅ » est une réponse tout à fait ' +
          'valable.',
      },
      {
        kind: 'atelier',
        tag: 'domaine-composee-widget',
        label: 'Manipule toi-même — la double condition, visualisée',
        caption:
          'Fais glisser x : le marqueur passe au vert sur chaque droite dont la condition ' +
          'est vérifiée. La dernière droite est celle des valeurs : l\'image de la ' +
          'fonction intérieure en orange, le domaine de l\'extérieure en vert. La 2e ' +
          'condition demande que la valeur tombe dans leur zone commune. Le préréglage « ' +
          'simplification piège » montre pourquoi on ne lit jamais un domaine sur la ' +
          'formule simplifiée.',
      },
      {
        kind: 'entrainement',
        title: 'Composer f et g',
        generatorId: '56gen54',
        chantier: '5e-6h',
        description: [
          'Deux fonctions f et g sont données. Écris l’expression de la composée demandée, puis détermine son domaine.',
          'La méthode de la double condition reste toujours la même. Le domaine n’est pas toujours borné, ni toujours non vide.',
          'S’ajoutent les paires du manuel, comme x² et √x, et des composées de trois fonctions.',
          'Tu peux aussi trouver le domaine à partir de l’image de la première fonction appliquée.',
        ],
        whereLabel: '5e (6h) → « 54. Composer f et g — expressions et domaines »',
      },
      { kind: 'subheading', text: 'Lire une composée sur deux graphiques' },
      { kind: 'video', title: 'Lire une composée sur un graphique', youtubeId: 'OyXADsT7-Oc' },
      {
        kind: 'para',
        text:
          'Parfois, on ne connaît f et g que par leurs graphes $C_f$ et $C_g$. On peut quand même ' +
          'calculer $(g\\circ f)(a)$, en deux lectures l\'une après l\'autre : une par graphe.',
      },
      {
        kind: 'methode',
        label: 'Méthode — deux lectures, un report',
        items: [
          'Sur le graphe de **f**, place x = a et lis l’ordonnée du point (sa hauteur) : c’est f(a).',
          'Reporte cette valeur f(a) comme nouvelle entrée, cette fois sur le graphe de **g** : ' +
            'place-la sur son axe des x.',
          'Sur le graphe de g, lis l’ordonnée en x = f(a) : c’est g(f(a)), la valeur cherchée.',
        ],
      },
      {
        kind: 'astuce',
        label: 'Astuce — le réflexe « rebond »',
        text:
          'Trace dans ta tête (ou au crayon) une ligne **verticale** depuis x = a jusqu’à la courbe de ' +
          'f. Puis trace une ligne **horizontale** jusqu’à l’axe des y pour lire f(a). Repars ensuite ' +
          'de cette valeur comme d\'un nouveau x, sur l’axe des x du second graphe. Fais une verticale, ' +
          'puis une horizontale, comme un ballon qui rebondit deux fois.',
      },
      {
        kind: 'astuce',
        label: 'Astuce — le report par la droite y = x',
        text:
          'Quand $C_f$ et $C_g$ sont tracées **dans le même repère**, trace aussi la droite $y = x$. ' +
          'Pars du point $(a\\,;\\,f(a))$ de $C_f$. Une **horizontale** jusqu’à la droite $y = x$ ' +
          't’amène au point $(f(a)\\,;\\,f(a))$, donc pile à l’abscisse $f(a)$ (sur l\'axe des x). Une ' +
          '**verticale** jusqu’à $C_g$ donne alors $g(f(a))$. La diagonale fait le report à ta place.',
      },
      {
        kind: 'atelier',
        tag: 'composition-graphique-widget',
        label: 'Manipule toi-même : lire une composée en rebondissant sur y = x',
        caption:
          'Les deux courbes sont dans le même repère. Pour (f∘g)(a), monte de a jusqu\'à la courbe de ' +
          'g. Va à l\'horizontale jusqu\'à la droite y = x : la valeur g(a) devient une abscisse. Puis ' +
          'monte ou descends jusqu\'à la courbe de f, et lis l\'ordonnée. Compare « hors domaine » ' +
          '(n\'existe pas) et « hors portion tracée » (pas lisible sur ce graphique).',
      },
      { kind: 'illustration', illustration: { kind: 'compositionSchematic' } },
      {
        kind: 'exemple',
        badge: 'lecture pas à pas',
        formula: 'Calcul de $(g\\circ f)(2)$ à partir des deux graphes ci-dessous, sans aucune formule.',
        steps: [
          { tag: '① sur la courbe de f, en x = 2', text: 'on lit l’ordonnée du point : f(2) = 4' },
          { tag: '② report', text: '4 devient la nouvelle entrée, sur l’axe des x de $C_g$ cette fois' },
          { tag: '③ sur la courbe de g, en x = 4', text: 'on lit l’ordonnée du point : g(4) = 1' },
        ],
        result: {
          tag: 'résultat',
          text: '$(g\\circ f)(2) = g(f(2)) = g(4) = 1$',
        },
        illustration: {
          kind: 'compositionNumeric',
          fLabel: 'f',
          gLabel: 'g',
          a: 2,
          fa: 4,
          gfa: 1,
          xMax: 6,
          topYMax: 4,
          bottomYMax: 2,
          caption: 'graphes gradués — la même valeur (4) sert de sortie sur $C_f$ et d’entrée sur $C_g$',
        },
      },
      {
        kind: 'piege',
        text:
          'Pour $(g\\circ f)(a)$, on lit **f d’abord**, jamais g en premier. Pourtant, il est tentant ' +
          'de lire les deux graphes « dans l’ordre où ils sont dessinés ». L’ordre de lecture suit ' +
          'l’ordre d’écriture : le rond se lit de droite à gauche.',
      },
      {
        kind: 'attention',
        label: 'Attention — hors du domaine ou hors du dessin, ce n’est pas pareil',
        text:
          'Parfois, la valeur reportée $f(a)$ est **hors du domaine** de g. L’énoncé dit que g n’existe ' +
          'pas en cette valeur, ou son graphe complet s’arrête avant. Alors $g(f(a))$ **n’existe pas**. ' +
          'Parfois, elle tombe seulement **hors de la portion tracée** (la partie dessinée de la ' +
          'courbe). Pourtant, g y est définie. Alors $g(f(a))$ existe bien, mais **n’est pas lisible ' +
          'sur ce graphique**. Dans les deux cas, ne devine jamais une valeur en prolongeant la courbe ' +
          'à l’œil.',
      },
      {
        kind: 'para',
        text:
          'Le piège arrive aussi dès la **première** lecture. Prends une fonction $g$ dont la courbe ne coupe ' +
          'jamais l\'axe des y, comme $g(x) = \\dfrac{1}{x} - 1$. Alors $g(0)$ n\'existe pas. Donc $f(g(0))$ ' +
          'n\'existe pas non plus, même si $f$ est définie partout. Dans l\'autre ordre, $g(f(0))$ peut très bien ' +
          'exister.',
      },
      {
        kind: 'entrainement',
        title: 'Composée de fonctions — lecture graphique',
        generatorId: '56gen55',
        chantier: '5e-6h',
        description: [
          'Deux graphes sont donnés, celui de f et celui de g. Calcule la composée demandée en deux lectures, sans formule.',
          'L’exercice demande aussi si l’image existe vraiment : la valeur intermédiaire peut sortir du domaine de la seconde fonction.',
          'Dans les graphiques du manuel, f est une racine et g un inverse : attention aux nombres où g n’est pas définie.',
        ],
        whereLabel: '5e (6h) → « 55. Composée de fonctions — lecture graphique »',
      },
      // ⟨fin-point composer-decomposer⟩
    ],
  },
]

export const recapItemsOperations: string[] = [
  '**Domaine et opérations** — une condition par dénominateur ($\\ne 0$) et par racine paire ($\\ge 0$, ' +
    '$> 0$ au dénominateur). On garde l’intersection. $f + g$ et $f \\cdot g$ vivent sur ' +
    '$\\operatorname{dom} f \\cap \\operatorname{dom} g$ ; pour $\\dfrac{f}{g}$, on retire en plus les zéros de $g$.',
  '**Composer, décomposer** — $(f\\circ g)(x) = f(g(x))$ : $g$ agit en premier, et l’ordre compte. ' +
    'Pour décomposer, on enlève la toute dernière opération, puis on recommence.',
  '**Domaine d’une composée** — $x \\in \\operatorname{dom} g$ **et** $g(x) \\in \\operatorname{dom} f$, ' +
    'jamais lu sur la formule simplifiée : $(\\sqrt{x})^2 = x$ seulement sur $[0\\,;+\\infty[$. Sur deux ' +
    'graphiques : hors du domaine, la valeur n’existe pas ; hors du dessin, elle n’est pas lisible.',
]

export const formulaireGroupesOperations: FormulaireGroupe[] = [
  {
    title: "Domaine de définition — conditions d'existence",
    formulas: [
      { text: 'dénominateur : $D(x) \\neq 0$', condition: 'on retire des valeurs isolées (les zéros de D), jamais un intervalle' },
      { text: "racine d'indice pair : radicande $\\ge 0$", condition: 'inégalité large, le 0 est accepté' },
      { text: 'racine au dénominateur : radicande $> 0$', condition: 'deux contraintes à la fois (≥ 0 et ≠ 0), donc stricte' },
      { text: 'diviser une inégalité par un négatif : le sens change', condition: '$-2x \\ge -6 \\iff x \\le 3$' },
      { text: "racine d'indice impair, valeur absolue : aucune CE" },
      { text: 'plusieurs CE : intersection de leurs solutions', condition: 'toutes les conditions à la fois, jamais une union' },
    ],
  },
  {
    title: 'Opérations sur les fonctions',
    formulas: [
      { text: '$(f + g)(x) = f(x) + g(x)$ et $(f \\cdot g)(x) = f(x) \\cdot g(x)$', condition: 'sur $\\operatorname{dom} f \\cap \\operatorname{dom} g$' },
      { text: '$\\left(\\dfrac{f}{g}\\right)(x) = \\dfrac{f(x)}{g(x)}$', condition: 'sur $\\operatorname{dom} f \\cap \\operatorname{dom} g$, sans les zéros de $g$' },
      { text: 'zéros de $f \\cdot g$ : les zéros de $f$ et de $g$ qui sont dans le domaine', condition: 'un produit est nul si l’un des facteurs est nul' },
      { text: 'zéros de $\\dfrac{f}{g}$ : les zéros de $f$ qui restent dans le domaine', condition: 'les zéros de $f + g$ ne se déduisent pas de ceux de $f$ et de $g$' },
    ],
  },
  {
    title: 'Signe d’un quotient, signe d’un trinôme',
    formulas: [
      { text: 'signe de $\\dfrac{N(x)}{D(x)}$ : tableau de signes de $N$ et de $D$, règle des signes colonne par colonne', condition: 'double barre sous les zéros de D (valeurs interdites), 0 sous ceux de N' },
      { text: '$\\sqrt{\\dfrac{N(x)}{D(x)}}$ : garder les colonnes « + » et les zéros de N', condition: 'jamais la double barre' },
      { text: '$ax^2 + bx + c$ avec $\\Delta > 0$ : signe de $a$ à l’extérieur des racines, signe contraire entre elles', condition: '$\\Delta = b^2 - 4ac$, racines $\\dfrac{-b \\pm \\sqrt{\\Delta}}{2a}$' },
      { text: '$\\Delta = 0$ : signe de $a$ partout sauf à la racine (où il vaut 0) ; $\\Delta < 0$ : signe de $a$ partout', condition: 'avec $\\Delta < 0$, le trinôme ne s’annule jamais' },
    ],
  },
  {
    title: 'Composer deux fonctions',
    formulas: [
      { text: '$(f\\circ g)(x) = f(g(x))$', condition: 'g agit en premier, f en second' },
      { text: '$\\operatorname{Im} f$ : l’ensemble des valeurs $f(x)$ atteintes quand x parcourt $\\operatorname{dom} f$', condition: 'sur un graphique : projection de la courbe sur l’axe des y' },
      { text: 'fonctions de référence pour décomposer : affine, polynôme simple, puissance, racine, inverse, valeur absolue', condition: 'chaque étage est l’une d’elles' },
      { text: '$f(x) = mx + p$, $g(x) = m\'x + p\'$ : $(f\\circ g)(x) = mm\'x + (mp\' + p)$', condition: 'composée de deux affines : affine, pente = produit des pentes' },
      { text: 'décomposer : repérer la dernière opération effectuée, l’éplucher, recommencer' },
    ],
  },
  {
    title: "Composer f et g — domaine d'une composée",
    formulas: [
      { text: '$\\operatorname{dom}(f\\circ g) = \\{x \\in \\operatorname{dom} g : g(x) \\in \\operatorname{dom} f\\}$', condition: 'les deux conditions à la fois' },
      { text: 'première condition : $x \\in \\operatorname{dom} g$', condition: 'sinon g(x) n’existe même pas' },
      { text: 'deuxième condition : $g(x) \\in \\operatorname{dom} f$', condition: 'la valeur g(x) doit pouvoir être reçue par f' },
      { text: 'image de g sans point commun avec dom f : la composée n’est définie nulle part', condition: '$\\operatorname{dom}(f\\circ g) = \\varnothing$' },
    ],
  },
  {
    title: "Lecture graphique d'une composée",
    formulas: [
      { text: '$(g\\circ f)(a) = g(f(a))$', condition: 'lire f(a) sur $C_f$, puis reporter cette valeur sur l’axe des x de $C_g$' },
      { text: "image hors du domaine : $(g\\circ f)(a)$ n'existe pas", condition: 'quand f(a) sort du domaine de g' },
      { text: 'hors de la portion tracée : pas lisible sur ce graphique', condition: 'g peut y être définie — ce n’est pas « n’existe pas »' },
    ],
  },
]
