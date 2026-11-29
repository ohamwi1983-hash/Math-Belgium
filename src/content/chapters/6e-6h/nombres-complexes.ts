import type { ChapterContent } from '../../types'

const PI = Math.PI
const deg = (rad: number) => (rad * 180) / PI

export const nombresComplexes: ChapterContent = {
  level: '6e (6h)',
  levelSlug: '6e-6h',
  chapterNumber: 5,
  title: 'Nombres complexes',
  slug: 'nombres-complexes',
  lede:
    "$x^2=-1$ n'a aucune solution dans ℝ. Les nombres complexes comblent ce trou : tu " +
    "introduis un nouveau nombre, $i$, tel que $i^2=-1$, puis tu bâtis dessus toute une " +
    "nouvelle algèbre — avec sa propre géométrie (le plan d'Argand) et ses propres outils " +
    "(module, argument, formule de Moivre). De quoi résoudre des équations qui semblaient " +
    "impossibles, décrire des transformations du plan, et retrouver des propriétés de " +
    "figures géométriques.",

  sections: [
    {
      id: 'operationsbase',
      number: 1,
      title: 'Opérations de base et puissances de i',
      kicker: 'i²=−1, forme a+bi, conjugué, division',
      titreCourt: 'Opérations de base',
      partie: 'Calculer dans ℂ',
      essentiel: [
        '$i^2 = -1$ ; un nombre complexe s\'écrit $z = a+bi$, de partie réelle a et de partie imaginaire b. Deux complexes sont égaux si leurs parties réelles et leurs parties imaginaires le sont.',
        'Conjugué : $\\bar{z} = a-bi$ et $z\\cdot\\bar{z} = a^2+b^2$. Pour diviser, multiplie par le conjugué du **dénominateur**. Aucune relation d\'ordre dans ℂ.',
        'Les puissances de i suivent un cycle de période 4 : $1, i, -1, -i$ ; pour $i^n$, garde le reste de la division de n par 4.',
      ],
      enTroisPhrases: [
        'Les nombres complexes ajoutent un nombre $i$ tel que $i^2 = -1$.',
        'Un complexe s\'écrit $z = a+bi$ ; pour diviser, multiplie par le conjugué du **dénominateur**.',
        'Les puissances de $i$ se répètent tous les 4 : $1, i, -1, -i$.',
      ],
      cartes: [
        { question: 'Calcule $(2+i)(3-i)$.', reponse: '$6 - 2i + 3i - i^2 = 7+i$.' },
        { question: 'Écris $\\dfrac{1+i}{1-i}$ sous la forme a + bi.', reponse: '$\\dfrac{(1+i)^2}{(1-i)(1+i)} = \\dfrac{2i}{2} = i$.' },
        { question: 'Que vaut $i^{2021}$ ?', reponse: '$2021 = 4 \\times 505 + 1$, donc $i^{2021} = i$.' },
        { question: 'Où est l\'erreur dans $\\sqrt{(-1)\\cdot(-1)} = \\sqrt{-1}\\cdot\\sqrt{-1}$ ?', reponse: '$\\sqrt{ab} = \\sqrt{a}\\cdot\\sqrt{b}$ n\'est vrai que pour $a \\geq 0$ et $b \\geq 0$.' },
      ],
      blocks: [
        { kind: 'video', title: 'Le nombre i, la forme a+bi, égalité, addition et multiplication', youtubeId: 'wx8rh7lg4Ek' },
        { kind: 'video', title: 'Conjugué, division et puissances de i', youtubeId: '3wItJZm7MW0' },
        {
          kind: 'intuition',
          label: 'Une histoire déjà vécue',
          text:
            'Les nombres négatifs ont longtemps semblé absurdes : comment un nombre ' +
            'pourrait-il être « plus petit que rien » ? Ils sont pourtant devenus ' +
            'indispensables dès qu\'il a fallu représenter une dette, ou une température sous ' +
            'zéro. $i$ suit exactement le même chemin : $x^2=-1$ paraît impossible tant que tu ' +
            'restes dans ℝ, mais $i$ devient nécessaire dès que tu veux résoudre ce type ' +
            'd\'équation, ou décrire certaines rotations du plan. Ce n\'est pas un nombre ' +
            '« magique » — c\'est un nombre de plus, comme les négatifs en leur temps.',
        },
        {
          kind: 'definition',
          items: [
            'ℝ n\'a aucune solution à $x^2=-1$. Tu introduis donc un nouveau nombre, $i$, tel ' +
              'que $i^2=-1$. Tout nombre de la forme $z = a+bi$ (avec $a,b \\in \\mathbb{R}$) ' +
              's\'appelle un **nombre complexe** : $a$ est sa **partie réelle** ($Re(z)$), $b$ ' +
              'sa **partie imaginaire** ($Im(z)$). L\'ensemble des nombres complexes se note ' +
              'ℂ. ℝ en est un sous-ensemble — les complexes de partie imaginaire nulle — ' +
              'lui-même bâti sur ℕ⊂ℤ⊂ℚ⊂ℝ.',
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'numberSetsNesting',
            rings: [
              { rx: 150, ry: 125, label: 'ℂ' },
              { rx: 118, ry: 98, label: 'ℝ' },
              { rx: 84, ry: 70, label: 'ℚ' },
              { rx: 54, ry: 45, label: 'ℤ' },
              { rx: 26, ry: 22, label: 'ℕ' },
            ],
            examplePoints: [
              { dx: 0, dy: 10, label: '1 ; 2 ; 3', anchor: 'start' },
              { dx: -40, dy: 6, label: '−3', anchor: 'end' },
              { dx: 62, dy: 24, label: '1⁄2', anchor: 'start' },
              { dx: -95, dy: -50, label: '√2', anchor: 'end' },
              { dx: 128, dy: 68, label: 'i', anchor: 'start' },
            ],
            caption:
              "ℂ prolonge l'emboîtement ℕ⊂ℤ⊂ℚ⊂ℝ : chaque ensemble est inclus dans le suivant, " +
              "et ℂ contient enfin des nombres comme $i$, qu'aucun des précédents ne savait " +
              'exprimer.',
          },
        },
        {
          kind: 'historique',
          titre: "Des nombres « impossibles » pour résoudre de vraies équations",
          text:
            "Vers 1545, le mathématicien italien **Jérôme Cardan** croise deux fois des racines " +
            "carrées de nombres négatifs. D'abord dans un problème du second degré : partager 10 " +
            'en deux parts dont le produit vaut 40. Les parts devraient valoir $5+\\sqrt{-15}$ et ' +
            '$5-\\sqrt{-15}$ — leur somme fait bien 10, et leur produit $25-(-15)=40$ —, mais ' +
            'Cardan juge ces quantités « aussi subtiles qu\'inutiles ». Ensuite dans sa formule ' +
            'des équations du troisième degré : appliquée à $x^3=15x+4$, elle donne ' +
            '$x=\\sqrt[3]{2+\\sqrt{-121}}+\\sqrt[3]{2-\\sqrt{-121}}$, alors que l\'équation a ' +
            'une solution réelle évidente, $x=4$. C\'est un autre Italien, **Rafael Bombelli**, ' +
            "qui débloque la situation dans son Algebra (1572, page de titre ci-contre) : en " +
            'calculant AVEC ces racines « impossibles » comme si elles obéissaient aux règles ' +
            'habituelles, il montre que les deux racines cubiques valent $2+\\sqrt{-1}$ et ' +
            '$2-\\sqrt{-1}$, dont la somme vaut… 4. C\'est la première preuve que ces nombres, ' +
            'même incompris, sont un outil de calcul valide — l\'exemple « le calcul de Bombelli », ' +
            'plus bas dans cette section, refait son calcul.',
          image: {
            src: '/images/historique/bombelli-algebra.gif',
            alt: "Page de titre de l'Algebra de Rafael Bombelli (1572)",
            caption:
              'Rafael Bombelli, Algebra, 1572 — première manipulation systématique des racines ' +
              'carrées de nombres négatifs.',
          },
        },
        {
          kind: 'definition',
          label: 'Nombres complexes égaux',
          items: [
            '$(a_1+b_1i) = (a_2+b_2i) \\iff a_1=a_2$ et $b_1=b_2$',
            'Deux complexes sont égaux SEULEMENT s\'ils ont la même partie réelle ET la même ' +
              'partie imaginaire — jamais une égalité « globale » approchée. C\'est ce qui te ' +
              'permet d\'identifier séparément les deux parties dans une équation entre ' +
              'complexes : tu t\'en serviras pour la racine carrée, à la section 2.',
          ],
        },
        {
          kind: 'methode',
          label: 'Opérations de base',
          items: [
            '**Addition/soustraction** : traite séparément les parties réelles et ' +
              'imaginaires. $(a+bi) \\pm (c+di) = (a\\pm c) + (b\\pm d)i$',
            '**Multiplication** : développe comme un produit de binômes, puis remplace ' +
              '$i^2$ par $-1$. $(a+bi)(c+di) = ac+adi+bci+bdi^2 = (ac-bd) + (ad+bc)i$',
          ],
        },
        {
          kind: 'exemple',
          badge: 'produit de deux complexes',
          formula: 'Calcule $(2+i)(3-i)$.',
          steps: [
            { tag: 'développer comme deux binômes', text: '$(2+i)(3-i) = 2\\cdot3-2i+3i-i^2 = 6+i-i^2$' },
            { tag: 'remplacer i² par −1', text: '$6+i-(-1) = 6+i+1$' },
            { tag: 'regrouper partie réelle et partie imaginaire', text: '$(6+1)+i = 7+i$' },
          ],
          result: { tag: 'résultat', text: '$7+i$' },
        },
        {
          kind: 'piege',
          text:
            '$i^2 = 1$ est FAUX ! Par définition, $i^2=-1$ — c\'est tout l\'intérêt d\'avoir ' +
            'introduit $i$ : donner enfin une racine carrée à un nombre négatif.',
        },
        {
          kind: 'exempleLibre',
          label: 'Où est l\'erreur ? — une « démonstration » de 1 = −1',
          blocks: [
            { kind: 'para', text: '① $1 = \\sqrt{1}$' },
            { kind: 'para', text: '② $1 = \\sqrt{(-1)\\cdot(-1)}$' },
            { kind: 'para', text: '③ $1 = \\sqrt{-1}\\cdot\\sqrt{-1}$' },
            { kind: 'para', text: '④ $1 = i\\cdot i$' },
            { kind: 'para', text: '⑤ $1 = i^2$' },
            { kind: 'para', text: '⑥ $1 = -1$' },
            {
              kind: 'para',
              text:
                '**L\'erreur est au passage ② → ③.** La règle $\\sqrt{ab} = \\sqrt{a}\\cdot\\sqrt{b}$ ' +
                'n\'est vraie que pour $a \\geq 0$ et $b \\geq 0$ : sa preuve utilise que $\\sqrt{a}$ ' +
                'et $\\sqrt{b}$ sont des réels positifs (leur produit est alors positif et son carré ' +
                'vaut $ab$). Avec $a = b = -1$, cette hypothèse tombe, et la règle ne s\'applique pas. ' +
                'Toutes les autres lignes sont correctes.',
            },
            {
              kind: 'para',
              text:
                'Plus profondément : $-1$ a **deux** racines carrées dans $\\mathbb{C}$, $i$ et $-i$, et ' +
                'aucune n\'est « la positive » ($\\mathbb{C}$ n\'est pas ordonné). Le symbole ' +
                '$\\sqrt{-1}$ n\'a donc pas de sens unique, et le calcul mélange les deux racines ' +
                'carrées de 1 : $i \\cdot i = -1$ en est bien une, mais ce n\'est pas $\\sqrt{1} = 1$.',
            },
          ],
        },
        {
          kind: 'piege',
          label: 'Jamais de √ sur un nombre négatif',
          text:
            'On définit $i$ par $i^2 = -1$, jamais par $i = \\sqrt{-1}$. Pour un négatif, passe par ' +
            '$i^2$ : $-4 = 4i^2$, donc les solutions de $x^2 = -4$ sont $x = \\pm 2i$ — et non ' +
            '$\\sqrt{-4} = \\sqrt{4}\\cdot\\sqrt{-1}$. Les règles $\\sqrt{ab} = \\sqrt{a}\\cdot\\sqrt{b}$ ' +
            'et $\\sqrt{a/b} = \\sqrt{a}/\\sqrt{b}$ sont réservées aux réels positifs. (Bombelli, ' +
            'ci-dessous, écrit encore $\\sqrt{-121}$ : c\'était la notation de son époque, bien ' +
            'avant l\'introduction de $i$.)',
        },
        {
          kind: 'exemple',
          badge: 'le calcul de Bombelli',
          formula: 'Vérifie que $(2+i)^3=2+11i$, puis déduis-en une solution réelle de $x^3=15x+4$ à partir de la formule de Cardan $x=\\sqrt[3]{2+\\sqrt{-121}}+\\sqrt[3]{2-\\sqrt{-121}}$.',
          steps: [
            { tag: 'développer (2+i)³', text: '$(2+i)^2=4+4i+i^2=3+4i$, puis $(2+i)^3=(3+4i)(2+i)=6+3i+8i+4i^2=2+11i$' },
            { tag: 'même calcul avec −i', text: '$(2-i)^2=3-4i$, puis $(2-i)^3=(3-4i)(2-i)=6-3i-8i+4i^2=2-11i$' },
            {
              tag: 'remplacer dans la formule',
              text:
                '$\\sqrt{-121}=11i$, donc la formule demande une racine cubique de $2+11i$ et une de ' +
                '$2-11i$ : $2+i$ et $2-i$ conviennent, d\'où $x=(2+i)+(2-i)=4$',
            },
            { tag: 'vérifier dans l\'équation', text: '$4^3=64$ et $15\\cdot4+4=64\\ \\checkmark$' },
          ],
          result: { tag: 'solution réelle', text: '$x=4$ — les parties imaginaires se sont annulées' },
        },
        {
          kind: 'definition',
          label: 'Structure algébrique de ℂ',
          items: [
            'L\'addition et la multiplication se comportent dans ℂ exactement comme dans ℝ : ' +
              'toutes deux sont **associatives** et **commutatives**, ont un **élément ' +
              'neutre** (0 pour +, 1 pour ×), et la multiplication est **distributive** sur ' +
              'l\'addition. Tout complexe $z$ a un **opposé** $-z$, et tout complexe NON NUL a ' +
              'un **inverse** $1/z$. ℂ est donc, comme ℝ, un corps commutatif.',
          ],
        },
        {
          kind: 'piege',
          text:
            'Contrairement à ℝ, il n\'existe AUCUNE relation d\'ordre dans ℂ compatible avec ' +
            'les opérations : des écritures comme $z_1 < z_2$ ou $z > 0$ n\'ont tout simplement ' +
            'AUCUN sens pour des complexes non réels ! Seuls des nombres RÉELS (parties ' +
            'réelles, parties imaginaires, longueurs…) se comparent avec <, ≤, >, ≥ — jamais ' +
            'deux complexes quelconques entre eux.',
        },
        {
          kind: 'definition',
          label: 'Conjugué',
          items: [
            'Le conjugué de $z = a+bi$ est $\\bar{z} = a-bi$ : même partie réelle, partie ' +
              'imaginaire opposée.',
            '$z+\\bar{z} = 2a$ (réel) $\\quad z\\cdot\\bar{z} = a^2+b^2$ (réel positif ou nul)',
          ],
        },
        {
          kind: 'piege',
          text:
            'Le conjugué de $z$ n\'est PAS son opposé $-z$ ! Le conjugué change seulement le ' +
            'signe de la partie IMAGINAIRE ($a-bi$) ; l\'opposé change les DEUX signes ' +
            '($-a-bi$).',
        },
        {
          kind: 'atelier',
          tag: 'operations-plan-complexe-widget',
          label: 'Manipule toi-même : les opérations, vues dans le plan',
          caption:
            'Déplace z et w, puis choisis une opération : la somme est le 4e sommet du ' +
            'parallélogramme, le conjugué est le miroir de z sur l\'axe réel, l\'opposé son ' +
            'symétrique par rapport à O, et multiplier par i fait tourner d\'un quart de ' +
            'tour. Chaque résultat s\'affiche aussi sous la forme a + bi.',
        },
        { kind: 'subheading', text: 'Division de deux complexes' },
        {
          kind: 'definition',
          label: 'Formule générale de l\'inverse',
          items: [
            'Pour tout $z=a+bi$ NON NUL, l\'inverse de $z$ s\'obtient en multipliant par le ' +
              'conjugué : $\\dfrac{1}{z} = \\dfrac{\\bar{z}}{z\\bar{z}} = \\dfrac{a-bi}{a^2+b^2}$',
            'C\'est le même principe qui sert juste en dessous : $z\\cdot\\bar{z}$ est toujours ' +
              'réel (rappel ci-dessus), donc multiplier par $\\bar{z}$ fait disparaître $i$ du ' +
              'dénominateur.',
          ],
        },
        {
          kind: 'methode',
          label: 'Méthode',
          items: [
            'Pour diviser par $c+di$, multiplie numérateur et dénominateur par le conjugué ' +
              'du **dénominateur**, $c-di$ : le dénominateur devient réel ($c^2+d^2$).',
          ],
        },
        {
          kind: 'exemple',
          badge: 'quotient par le conjugué',
          formula: 'Écris $\\dfrac{1+i}{1-i}$ sous la forme $a+bi$.',
          steps: [
            { tag: 'multiplier par le conjugué du dénominateur', text: '$\\dfrac{1+i}{1-i} = \\dfrac{(1+i)(1+i)}{(1-i)(1+i)}$' },
            { tag: 'numérateur', text: '$(1+i)^2 = 1+2i+i^2 = 1+2i-1 = 2i$' },
            { tag: 'dénominateur, devenu réel', text: '$(1-i)(1+i) = 1-i^2 = 1+1 = 2$, d\'où $\\dfrac{2i}{2}$' },
          ],
          result: { tag: 'résultat', text: '$i$' },
        },
        { kind: 'subheading', text: 'Puissances de i' },
        {
          kind: 'intuition',
          label: '×i, c\'est tourner d\'un quart de tour',
          text:
            'Multiplier par $i$, ce n\'est pas qu\'une manipulation algébrique : ' +
            'géométriquement, ça fait tourner le point d\'un quart de tour (90°) autour de ' +
            'l\'origine, toujours dans le même sens. Pars de 1, multiplie par $i$ : tu arrives ' +
            'en $i$. Encore une fois : tu arrives en $-1$. Encore : $-i$. Encore : retour à 1. ' +
            'Quatre quarts de tour, un tour complet — exactement le cycle de période 4 que tu ' +
            'vas retrouver juste en dessous.',
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'complexPlane',
            xMin: -1.5,
            xMax: 1.5,
            yMin: -1.5,
            yMax: 1.5,
            circle: { cx: 0, cy: 0, r: 1, tone: 'faint' },
            points: [
              { x: 1, y: 0, label: '1', tone: 'accent', labelPos: 'below' },
              { x: 0, y: 1, label: 'i', tone: 'accent', labelPos: 'right' },
              { x: -1, y: 0, label: '−1', tone: 'accent', labelPos: 'below' },
              { x: 0, y: -1, label: '−i', tone: 'accent', labelPos: 'right' },
            ],
            angleArcs: [{ cx: 0, cy: 0, fromDeg: 0, toDeg: 90, radiusPx: 26, label: '×i', tone: 'good' }],
            caption:
              'Les puissances de $i$ tournent de 90° à chaque multiplication : 4 positions sur ' +
              'le cercle unité, puis le cycle recommence.',
          },
        },
        {
          kind: 'methode',
          label: 'Cycle de période 4',
          items: [
            '$i^0=1 \\quad i^1=i \\quad i^2=-1 \\quad i^3=-i \\quad i^4=1$ puis le cycle recommence',
            'Pour calculer $i^n$, garde seulement le reste de la division de $n$ par 4.',
          ],
        },
        {
          kind: 'exemple',
          badge: 'puissance de i',
          formula: 'Calcule $i^{2021}$.',
          steps: [
            { tag: 'division de l\'exposant par 4', text: '$2021 = 4 \\times 505 + 1$ : le reste vaut 1' },
            { tag: 'faire apparaître i⁴ = 1', text: '$i^{2021} = (i^4)^{505}\\cdot i^1 = 1^{505}\\cdot i$' },
          ],
          result: { tag: 'résultat', text: '$i^{2021} = i^1 = i$' },
        },
        {
          kind: 'astuce',
          label: 'Toujours vérifier',
          text:
            'Pour vérifier un calcul sur des complexes, reviens à la forme $a+bi$ et identifie ' +
            'séparément partie réelle et partie imaginaire — ne les mélange jamais dans un ' +
            'même terme.',
        },
        {
          kind: 'entrainement',
          title: 'Opérations de base et puissances de i',
          generatorId: '6gen34',
          description: ['Entraîne-toi sur les additions, produits, quotients et puissances de i — jusqu\'au cycle de période 4.'],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 34. Opérations de base et puissances de i »',
        },
      ],
    },
    {
      id: 'affixesracines',
      number: 2,
      title: 'Affixes et racines carrées',
      kicker: 'affixe, plan d\'Argand, milieu, racine carrée',
      titreCourt: 'Affixes et racines carrées',
      partie: 'Calculer dans ℂ',
      essentiel: [
        '$z = a+bi$ est l\'affixe du point $M(a;b)$ du plan d\'Argand ; $\\vec{AB}$ a pour affixe $z_B - z_A$. Milieu : $z_M = \\dfrac{z_A+z_B}{2}$ ; distance : $AB = |z_B - z_A|$.',
        'Racines carrées de $a+bi$ : $x^2-y^2 = a$, $2xy = b$ et $x^2+y^2 = \\sqrt{a^2+b^2}$ ; le signe de b fixe le signe relatif de x et y.',
        'Un complexe non nul a toujours exactement deux racines carrées, opposées.',
      ],
      enTroisPhrases: [
        'Chaque complexe $z = a+bi$ est l\'affixe d\'un point $M(a;b)$ du plan.',
        'La distance $AB$ vaut $|z_B - z_A|$, et le milieu a pour affixe $\\dfrac{z_A+z_B}{2}$.',
        'Un complexe non nul a toujours exactement deux racines carrées, opposées.',
      ],
      cartes: [
        { question: 'Distance AB pour $z_A = 1+2i$ et $z_B = 4+6i$ ?', reponse: '$|z_B - z_A| = |3+4i| = \\sqrt{9+16} = 5$.' },
        { question: 'Racines carrées de $3+4i$ ?', reponse: '$x^2 = 4$, $y^2 = 1$, x et y de même signe : $\\pm(2+i)$.' },
        { question: 'Racines carrées de $5-12i$ ?', reponse: '$3-2i$ et $-3+2i$ : $2xy < 0$, x et y de signes opposés.' },
        { question: 'Quel point a pour affixe $\\bar{z}$ ?', reponse: 'Le symétrique de M par rapport à l\'axe réel.' },
      ],
      blocks: [
        { kind: 'video', title: 'Affixes, plan d\'Argand et racine carrée d\'un complexe', youtubeId: '44TNtPom7L0' },
        {
          kind: 'intuition',
          label: 'Le plan complexe, comme une carte',
          text:
            'Pense à une carte, ou à un GPS : une position se donne par deux coordonnées, ' +
            'est-ouest et nord-sud. Dans le plan d\'Argand, c\'est pareil — la partie réelle ' +
            'joue le rôle de l\'est-ouest, la partie imaginaire celui du nord-sud. Chaque ' +
            'nombre complexe devient un point précis (ou une flèche depuis l\'origine), pas ' +
            'juste une formule abstraite avec un $i$ dedans.',
        },
        {
          kind: 'definition',
          label: 'Définition — affixe, plan d\'Argand',
          items: [
            'À tout nombre complexe $z=a+bi$, tu associes le point $M(a;b)$ du plan : $z$ est ' +
              'l\'**affixe** de $M$. Ce plan, muni des axes « Re » (partie réelle) et « Im » ' +
              '(partie imaginaire), s\'appelle le **plan d\'Argand**. Le vecteur $\\vec{OM}$ a ' +
              'la même affixe que le point $M$ ; plus généralement, le vecteur $\\vec{AB}$ a ' +
              'pour affixe $z_B - z_A$.',
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'complexPlane',
            xMin: -1,
            xMax: 5,
            yMin: -1,
            yMax: 7,
            points: [
              { x: 1, y: 2, label: 'A', tone: 'accent', labelPos: 'left' },
              { x: 4, y: 6, label: 'B', tone: 'accent', labelPos: 'right' },
              { x: 2.5, y: 4, label: 'M', tone: 'good', labelPos: 'left' },
            ],
            vectors: [{ from: { x: 1, y: 2 }, to: { x: 4, y: 6 }, tone: 'accent' }],
            caption: "Affixes de $A$ et $B$, de leur milieu $M$, et distance $AB=|z_B-z_A|$.",
          },
        },
        {
          kind: 'definition',
          label: 'Conjugué, opposé : deux symétries',
          items: [
            'Si $M$ a pour affixe $z$, le point d\'affixe $\\bar{z}$ est le **symétrique** de $M$ ' +
              '**par rapport à l\'axe réel** : même abscisse, ordonnée opposée.',
            'Le point d\'affixe $-z$ est le **symétrique** de $M$ **par rapport à l\'origine** $O$, et ' +
              'celui d\'affixe $-\\bar{z}$ son symétrique par rapport à l\'axe imaginaire.',
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'complexPlane',
            xMin: -3,
            xMax: 3,
            yMin: -2,
            yMax: 2,
            points: [
              { x: 2, y: 1, label: 'z = 2+i', tone: 'accent', labelPos: 'above' },
              { x: 2, y: -1, label: '2−i', tone: 'good', labelPos: 'below' },
              { x: -2, y: -1, label: '−2−i', tone: 'bad', labelPos: 'below' },
              { x: -2, y: 1, label: '−2+i', tone: 'ink', labelPos: 'above' },
            ],
            vectors: [
              { from: { x: 2, y: 1 }, to: { x: 2, y: -1 }, tone: 'faint', dashed: true },
              { from: { x: 2, y: 1 }, to: { x: -2, y: -1 }, tone: 'faint', dashed: true },
              { from: { x: 2, y: 1 }, to: { x: -2, y: 1 }, tone: 'faint', dashed: true },
            ],
            caption:
              'Pour $z=2+i$ : $\\bar{z}=2-i$ (vert, miroir sur l\'axe réel), $-z=-2-i$ (rouge, demi-tour autour ' +
              'de $O$) et $-\\bar{z}=-2+i$ (noir, miroir sur l\'axe imaginaire).',
          },
        },
        {
          kind: 'methode',
          label: 'Milieu, distance, parallélogramme',
          items: [
            '$z_M = \\dfrac{z_A+z_B}{2} \\qquad AB = |z_B - z_A|$',
            'La notation $|a+bi| = \\sqrt{a^2+b^2}$ désigne la LONGUEUR du vecteur d\'affixe ' +
              '$a+bi$ — c\'est simplement le théorème de Pythagore, appliqué dans le plan ' +
              'd\'Argand. Tu étudieras cette longueur pour elle-même à la section 4.',
            '**Parallélogramme** : $ABCD$ (sommets dans cet ordre) est un parallélogramme ⟺ ses ' +
              'diagonales $[AC]$ et $[BD]$ ont le même milieu ⟺ $z_A+z_C = z_B+z_D$. D\'où le ' +
              '4e sommet : $z_D = z_A-z_B+z_C$.',
          ],
        },
        {
          kind: 'exemple',
          badge: 'distance entre deux points',
          formula: 'Calcule la distance $AB$, pour $z_A=1+2i$ et $z_B=4+6i$.',
          steps: [
            { tag: 'différence des affixes', text: '$z_B-z_A = (4-1)+(6-2)i = 3+4i$' },
            { tag: 'module = Pythagore', text: '$|3+4i| = \\sqrt{3^2+4^2} = \\sqrt{9+16} = \\sqrt{25}$' },
          ],
          result: { tag: 'résultat', text: '$AB = \\sqrt{3^2+4^2} = 5$' },
        },
        {
          kind: 'piege',
          text:
            'La distance $AB$ utilise la DIFFÉRENCE des affixes ($|z_B-z_A|$), jamais leur ' +
            'somme ! $|z_A+z_B|$ n\'est la distance entre aucune paire de points simplement ' +
            'reliés à $A$ et $B$.',
        },
        { kind: 'subheading', text: 'Racine carrée d\'un nombre complexe' },
        {
          kind: 'methode',
          label: 'Méthode',
          items: [
            'Pour trouver $x+iy$ tel que $(x+iy)^2 = a+bi$ : développe $(x^2-y^2) + 2xyi = ' +
              'a+bi$, puis identifie les parties réelle et imaginaire. Une 3e équation ' +
              'apparaît en ÉLEVANT AU CARRÉ ces deux équations puis en les ADDITIONNANT membre ' +
              'à membre (démonstration ci-dessous) :',
            '$x^2-y^2 = a \\qquad 2xy = b \\qquad x^2+y^2 = \\sqrt{a^2+b^2}$',
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — pourquoi la 3e équation débloque le système',
          blocks: [
            { kind: 'para', text: '$(x^2-y^2)^2 = a^2$ — 1re équation élevée au carré' },
            { kind: 'para', text: '$(2xy)^2 = b^2 \\implies 4x^2y^2 = b^2$ — 2e équation élevée au carré' },
            {
              kind: 'para',
              text:
                'Développe la 1re ligne : $x^4-2x^2y^2+y^4 = a^2$. En ADDITIONNANT cette ' +
                'égalité à $4x^2y^2=b^2$, les termes en $x^2y^2$ se recombinent en carré parfait :',
            },
            { kind: 'para', text: '$x^4+2x^2y^2+y^4 = a^2+b^2$ — somme des deux lignes précédentes' },
            { kind: 'para', text: '$(x^2+y^2)^2 = a^2+b^2$ — le membre de gauche est un carré parfait' },
            {
              kind: 'para',
              text:
                'Comme $x^2+y^2 \\ge 0$ (somme de deux carrés réels), tu peux prendre la ' +
                'racine carrée RÉELLE des deux membres sans ambiguïté de signe : $x^2+y^2 = ' +
                '\\sqrt{a^2+b^2}$. Tu as alors 3 équations linéaires en $x^2$ et $y^2$ (la 1re ' +
                'et cette nouvelle 3e), qui se résolvent par somme et différence — la 2e ' +
                'équation ne sert qu\'à la toute fin, pour fixer le signe RELATIF de $x$ et $y$.',
            },
          ],
        },
        {
          kind: 'piege',
          text:
            'La 3e équation est $x^2+y^2 = \\sqrt{a^2+b^2}$ — avec la RACINE CARRÉE ! C\'est ' +
            '$(x^2+y^2)^2$ qui vaut $a^2+b^2$, pas $x^2+y^2$ tout seul. Oublier cette racine ' +
            'est l\'erreur classique.',
        },
        {
          kind: 'exemple',
          badge: 'racine carrée d\'un complexe',
          formula: 'Trouve les racines carrées de $3+4i$.',
          steps: [
            { tag: 'carrés additionnés → 3e équation', text: '$\\sqrt{3^2+4^2}=5$, d\'où le système $x^2-y^2=3,\\ 2xy=4,\\ x^2+y^2=5$' },
            { tag: 'somme / différence', text: 'En additionnant/soustrayant : $x^2=4,\\ y^2=1$, donc $x=\\pm2,\\ y=\\pm1$' },
            { tag: 'signe relatif via 2xy=4>0', text: '$x$ et $y$ ont le MÊME signe' },
          ],
          result: { tag: 'racines carrées de 3+4i', text: '$\\pm(2+i)$' },
        },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu, en détail — racines carrées de 5−12i',
          blocks: [
            { kind: 'para', text: 'Poser $z=x+iy$ dans $z^2=5-12i$ : $x^2-y^2+2xyi = 5-12i$' },
            { kind: 'para', text: 'Égaler parties réelle et imaginaire : $x^2-y^2=5$ (1) $\\quad 2xy=-12$ (2)' },
            { kind: 'para', text: 'Élever (1) et (2) au carré, puis additionner membre à membre : $(x^2+y^2)^2 = 5^2+12^2 = 169$' },
            { kind: 'para', text: '3e équation : $x^2+y^2 = \\sqrt{169} = 13$ (3)' },
            { kind: 'para', text: '(1)+(3), divisé par 2 : $x^2 = (5+13)/2 = 9$ — (3)−(1), divisé par 2 : $y^2 = (13-5)/2 = 4$' },
            { kind: 'para', text: 'D\'où $x=\\pm3,\\ y=\\pm2$. Signe relatif via (2) : $2xy=-12<0 \\implies x$ et $y$ de signes OPPOSÉS' },
            { kind: 'para', text: 'Conclusion : racines carrées de $5-12i$ : $z_1=3-2i$ et $z_2=-3+2i$' },
            { kind: 'para', text: 'Vérification : $(3-2i)^2 = 9-12i+4i^2 = 9-12i-4 = 5-12i$ ✓' },
          ],
        },
        {
          kind: 'astuce',
          label: 'Toujours deux racines, opposées',
          text:
            'Un nombre complexe non nul a toujours EXACTEMENT deux racines carrées, opposées ' +
            'l\'une de l\'autre : si $z_0$ convient, $-z_0$ convient aussi (car $(-z_0)^2 = ' +
            'z_0^2$) — jamais une seule.',
        },
        {
          kind: 'atelier',
          tag: 'racine-carree-complexe-widget',
          label: 'Manipule toi-même : la racine carrée, vue dans le plan',
          caption:
            'Les deux racines carrées de z ont pour module √|z| et pour argument la moitié ' +
            'de celui de z (plus un demi-tour pour la seconde). Fais faire un tour complet ' +
            'à z : chaque racine n\'en fait qu\'un demi, et les deux racines échangent leurs ' +
            'places.',
        },
        {
          kind: 'astuce',
          label: 'Autre chemin : la forme trigonométrique',
          text:
            'Quand $z$ s\'écrit $re^{i\\theta}$ (section 4), ses deux racines carrées sont ' +
            '$\\pm\\sqrt{r}\\,e^{i\\theta/2}$ : le module prend sa racine carrée, l\'argument est ' +
            'divisé par 2. Pour $3+4i$, l\'argument n\'est pas remarquable : la méthode du ' +
            'système reste alors la plus directe. Cette idée se généralise aux racines ' +
            '$n$-ièmes, à la section 6.',
        },
        {
          kind: 'entrainement',
          title: 'Affixes et racines carrées',
          generatorId: '6gen35',
          description: ['Calcule un milieu ou une distance, trouve le 4e sommet d\'un parallélogramme, ou détermine les deux racines carrées d\'un nombre complexe grâce au système x² − y² = a, 2xy = b, x² + y² = √(a² + b²).'],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 35. Affixes et racines carrées »',
        },
      ],
    },
    {
      id: 'equationscomplexes',
      number: 3,
      title: 'Équations dans ℂ',
      kicker: 'Δ<0, deux solutions conjuguées ; équations bicarrées',
      titreCourt: 'Équations dans ℂ',
      partie: 'Calculer dans ℂ',
      essentiel: [
        '$az^2+bz+c=0$ à coefficients réels, avec $\\Delta<0$ : deux solutions conjuguées, $z = \\dfrac{-b \\pm i\\sqrt{|\\Delta|}}{2a}$.',
        'Bicarrée $az^4+bz^2+c=0$ : pose $u = z^2$ ; chaque $u \\neq 0$ donne deux valeurs de z, même si u est négatif.',
        'Dans ℂ, un polynôme de degré n a exactement n racines, comptées avec multiplicité. Contrôle : $z_1+z_2 = -\\dfrac{b}{a}$ et $z_1z_2 = \\dfrac{c}{a}$.',
      ],
      enTroisPhrases: [
        'Dans $\\mathbb{C}$, toute équation du second degré a des solutions.',
        'Si $\\Delta<0$, les deux solutions sont conjuguées : $z = \\dfrac{-b \\pm i\\sqrt{|\\Delta|}}{2a}$.',
        'Un polynôme de degré $n$ a exactement $n$ racines, comptées avec multiplicité.',
      ],
      cartes: [
        { question: 'Résous $z^2+2z+5=0$ dans ℂ.', reponse: '$\\Delta = -16$, donc $z = -1\\pm2i$.' },
        { question: 'Résous $z^4+5z^2+4=0$ dans ℂ.', reponse: '$u = -1$ ou $u = -4$, donc $z = \\pm i$ ou $z = \\pm2i$.' },
        { question: '$z_0$ est une racine non réelle d\'un polynôme à coefficients réels : quelle autre racine ?', reponse: 'Son conjugué $\\bar{z}_0$.' },
        { question: 'Résous $z^2-3z+(3+i)=0$ dans ℂ.', reponse: '$\\Delta = -3-4i$ et $\\delta = \\pm(1-2i)$ : $z_1 = 2-i$ et $z_2 = 1+i$.' },
      ],
      blocks: [
        { kind: 'video', title: 'Équations dans ℂ : Δ < 0, bicarrées, racines conjuguées', youtubeId: 'o3zky-zKVCo' },
        {
          kind: 'definition',
          label: 'Second degré à discriminant négatif',
          items: [
            'Pour $az^2+bz+c=0$ ($a,b,c$ réels), si $\\Delta<0$ : AUCUNE solution réelle, mais ' +
              'exactement DEUX solutions complexes, conjuguées l\'une de l\'autre :',
            '$z = \\dfrac{-b \\pm i\\sqrt{|\\Delta|}}{2a}$',
            'On écrit $\\Delta = -|\\Delta| = i^2|\\Delta|$, d\'où $\\sqrt{\\Delta} = ' +
              'i\\sqrt{|\\Delta|}$ — jamais de racine carrée réelle laissée sur un nombre ' +
              'négatif.',
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — la même mise sous forme canonique que dans ℝ, poursuivie dans ℂ',
          blocks: [
            { kind: 'para', text: '$az^2+bz+c = a[z^2+\\dfrac{b}{a}z]+c$ — on factorise $a$ dans les 2 premiers termes' },
            { kind: 'para', text: '$= a[(z+\\dfrac{b}{2a})^2 - \\dfrac{b^2}{4a^2}]+c$ — carré parfait, identité $(u+v)^2=u^2+2uv+v^2$' },
            { kind: 'para', text: '$= a(z+\\dfrac{b}{2a})^2 - \\dfrac{b^2-4ac}{4a} = a(z+\\dfrac{b}{2a})^2 - \\dfrac{\\Delta}{4a}$ — on regroupe et on nomme $\\Delta=b^2-4ac$' },
            {
              kind: 'para',
              text:
                'L\'équation $az^2+bz+c=0$ équivaut donc à $(z+\\dfrac{b}{2a})^2 = ' +
                '\\dfrac{\\Delta}{4a^2}$. Jusqu\'ici, RIEN ne dépend du signe de $\\Delta$ — ' +
                'c\'est exactement la même identité que dans ℝ. La différence n\'apparaît ' +
                'qu\'à l\'étape suivante : dans ℝ, tu t\'arrêtes si $\\Delta<0$ (pas de racine ' +
                'carrée réelle) ; dans ℂ, tu continues, en écrivant $\\Delta/4a^2 = ' +
                'i^2|\\Delta|/4a^2$ — ce qui EST un carré parfait complexe : ' +
                '$(i\\sqrt{|\\Delta|}/2a)^2$. Tu en tires $z+b/2a = \\pm i\\sqrt{|\\Delta|}/2a$, ' +
                'd\'où la formule annoncée.',
            },
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'complexPlane',
            xMin: -4,
            xMax: 2,
            yMin: -3,
            yMax: 3,
            points: [
              { x: -1, y: 2, label: 'z₁', tone: 'accent', labelPos: 'above' },
              { x: -1, y: -2, label: 'z₂', tone: 'good', labelPos: 'below' },
              { x: -1, y: 0, label: '−1', tone: 'ink', labelPos: 'right' },
            ],
            vectors: [{ from: { x: -1, y: 2 }, to: { x: -1, y: -2 }, tone: 'faint', dashed: true }],
            caption:
              'Les 2 solutions complexes de $z^2+2z+5=0$, $z_1=-1+2i$ et $z_2=-1-2i=\\bar{z}_1$, ' +
              'sont symétriques par rapport à l\'axe réel — la partie réelle commune $-1$ ' +
              'marque leur milieu.',
          },
        },
        {
          kind: 'exemple',
          badge: 'équation à discriminant négatif',
          formula: 'Résous $z^2+2z+5=0$ dans ℂ.',
          steps: [
            { tag: 'discriminant', text: '$\\Delta=2^2-4\\cdot1\\cdot5=4-20=-16<0$, et $\\sqrt{|\\Delta|}=\\sqrt{16}=4$' },
            { tag: 'formule', text: '$z = \\dfrac{-2\\pm4i}{2\\cdot1} = -1\\pm2i$' },
            {
              tag: 'vérification par somme et produit',
              text: '$z_1+z_2=-2=-\\dfrac{b}{a}$ et $z_1z_2=(-1)^2+2^2=5=\\dfrac{c}{a}\\ \\checkmark$',
            },
          ],
          result: { tag: 'résultat', text: '$z_1=-1+2i$ et $z_2=-1-2i$' },
        },
        {
          kind: 'atelier',
          tag: 'racines-qui-se-rencontrent-widget',
          label: 'Manipule toi-même : les racines qui se rencontrent',
          caption:
            'Fais varier b et c dans z² + bz + c = 0 : tant que Δ > 0, les deux racines ' +
            'glissent sur l\'axe réel ; quand Δ = 0, elles se rejoignent ; dès que Δ < 0, ' +
            'elles repartent en paire conjuguée, symétriques par rapport à l\'axe réel. ' +
            'Coche la trace pour voir leur chemin.',
        },
        { kind: 'subheading', text: 'Équations bicarrées' },
        {
          kind: 'methode',
          label: 'Méthode',
          items: [
            'Une équation bicarrée $az^4+bz^2+c=0$ se ramène à une équation du second degré ' +
              'grâce au changement de variable $u=z^2$. Chaque solution $u\\ne0$ te donne ' +
              'ensuite EXACTEMENT 2 valeurs de $z$ — ses 2 racines carrées.',
          ],
        },
        {
          kind: 'piege',
          text:
            'Le changement de variable est $u=z^2$, jamais $u=z$ (l\'équation resterait de ' +
            'degré 4) ! Et si une valeur de $u$ est NÉGATIVE, ses racines carrées sont ' +
            'simplement imaginaires pures — aucune raison de la rejeter, tu es dans ℂ.',
        },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — deux équations bicarrées',
          blocks: [
            {
              kind: 'para',
              text:
                'Pose $u=z^2$ dans $z^4-5z^2+4=0$ : $u^2-5u+4=0$ donne $u=1$ ou $u=4$, d\'où ' +
                '$z = \\pm1$ ou $\\pm2$ — 4 solutions réelles.',
            },
            {
              kind: 'para',
              text:
                'Pour $z^4+5z^2+4=0$ : ici $u^2+5u+4=0$ donne $u=-1$ ou $u=-4$, toutes deux ' +
                'négatives — les 4 solutions sont $z = \\pm i$ ou $\\pm2i$, purement ' +
                'imaginaires : aucune n\'est réelle.',
            },
          ],
        },
        {
          kind: 'definition',
          label: 'Théorème fondamental de l\'algèbre',
          items: [
            'Dans ℂ, tout polynôme de degré $n$ ($n\\ge1$) a exactement $n$ racines, comptées ' +
              'avec multiplicité — contrairement à ℝ, où un polynôme peut n\'avoir aucune ' +
              'racine réelle du tout.',
          ],
        },
        {
          kind: 'methode',
          label: 'Racines conjuguées d\'un polynôme réel',
          items: [
            'Si $z_0$ est une racine NON RÉELLE d\'un polynôme à coefficients RÉELS, son ' +
              'conjugué $\\bar{z}_0$ en est forcément une racine aussi. Tu peux alors ' +
              'factoriser : $a(z-z_0)(z-\\bar{z}_0)$.',
            'Ce produit redonne bien un polynôme à coefficients RÉELS en $z$, puisque ' +
              '$z_0+\\bar{z}_0$ et $z_0\\cdot\\bar{z}_0$ sont tous deux réels.',
          ],
        },
        {
          kind: 'methode',
          label: 'Vérifier ses solutions : somme et produit',
          items: [
            'Les relations de Viète restent vraies dans ℂ : si $z_1$ et $z_2$ sont les deux ' +
              'solutions de $az^2+bz+c=0$, alors $z_1+z_2=-\\dfrac{b}{a}$ et $z_1z_2=\\dfrac{c}{a}$.',
            'Deux calculs rapides suffisent donc à contrôler une résolution — c\'est la dernière ' +
              'étape des deux exemples de cette section.',
          ],
        },
        {
          kind: 'piege',
          text:
            'Cette propriété exige des coefficients RÉELS ! Pour un polynôme à coefficients ' +
            'vraiment complexes, rien ne garantit que le conjugué d\'une racine en soit une ' +
            'aussi.',
        },
        { kind: 'subheading', text: 'Équation du second degré à coefficients complexes' },
        {
          kind: 'methode',
          label: 'Méthode',
          items: [
            'Pour $az^2+bz+c=0$ avec $a,b,c$ complexes ($a\\ne0$), calcule $\\Delta=b^2-4ac$ : ' +
              'c\'est en général un complexe NON RÉEL — ni positif, ni négatif.',
            'Cherche une racine carrée $\\delta$ de $\\Delta$ (un complexe tel que ' +
              '$\\delta^2=\\Delta$) par la méthode de la section 2 : système $x^2-y^2$, $2xy$, ' +
              '$x^2+y^2$.',
            'Les solutions sont $z=\\dfrac{-b\\pm\\delta}{2a}$ — la même formule que dans ℝ, ' +
              '$\\delta$ jouant le rôle de $\\sqrt{\\Delta}$. Vérifie-les avec la somme ' +
              '$z_1+z_2=-\\dfrac{b}{a}$ et le produit $z_1z_2=\\dfrac{c}{a}$.',
          ],
        },
        {
          kind: 'attention',
          text:
            'N\'écris jamais $\\sqrt{\\Delta}$ quand $\\Delta$ est un complexe non réel : le ' +
            'symbole $\\sqrt{\\phantom{x}}$ est réservé aux réels positifs. Et ne cherche pas ' +
            'deux solutions conjuguées : avec des coefficients non réels, elles ne le sont en ' +
            'général pas.',
        },
        {
          kind: 'exemple',
          badge: 'équation à coefficients complexes',
          formula: 'Résous $z^2-3z+(3+i)=0$ dans ℂ.',
          steps: [
            { tag: 'discriminant', text: '$\\Delta=(-3)^2-4(3+i)=9-12-4i=-3-4i$' },
            {
              tag: 'racine carrée de Δ (section 2)',
              text:
                '$x^2-y^2=-3$, $2xy=-4$, $x^2+y^2=\\sqrt{(-3)^2+(-4)^2}=5$ : $x^2=1$, $y^2=4$, ' +
                'et $x$, $y$ de signes opposés car $2xy<0$, d\'où $\\delta=\\pm(1-2i)$',
            },
            { tag: 'formule', text: '$z=\\dfrac{3\\pm(1-2i)}{2}$ : $z_1=\\dfrac{4-2i}{2}=2-i$ et $z_2=\\dfrac{2+2i}{2}=1+i$' },
            {
              tag: 'vérification par somme et produit',
              text: '$z_1+z_2=3=-\\dfrac{b}{a}$ et $z_1z_2=(2-i)(1+i)=2+2i-i-i^2=3+i=\\dfrac{c}{a}\\ \\checkmark$',
            },
          ],
          result: { tag: 'solutions', text: '$z_1=2-i$ et $z_2=1+i$' },
        },
        {
          kind: 'entrainement',
          title: 'Équations dans ℂ',
          generatorId: '6gen36',
          description: ['Résous dans ℂ une équation du second degré à discriminant négatif ou une équation bicarrée, à coefficients réels. En approfondissement : équation du premier degré à coefficients complexes (avec z̄), équation rationnelle, équation du second degré à discriminant complexe, équation de degré 4.'],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 36. Équations dans ℂ »',
        },
      ],
    },
    {
      id: 'formetrigonometrique',
      number: 4,
      title: 'Forme trigonométrique, module, argument',
      kicker: 'module, argument, forme trigonométrique et exponentielle',
      titreCourt: 'Module et argument',
      partie: 'Module, argument, puissances',
      essentiel: [
        'Module : $|z| = \\sqrt{a^2+b^2}$, la distance à l\'origine. Argument : l\'angle entre l\'axe des réels positifs et $\\vec{OM}$, donné dans $]-\\pi\\,;\\pi]$.',
        '$z = r(\\cos\\theta+i\\sin\\theta) = re^{i\\theta}$, avec $r \\geq 0$. Si $a<0$, corrige $\\arctan(b/a)$ de $+\\pi$ (si $b\\ge0$) ou de $-\\pi$ (si $b<0$).',
        'Un produit **multiplie** les modules et **additionne** les arguments ; un quotient divise les modules et soustrait les arguments.',
      ],
      enTroisPhrases: [
        'Un complexe se repère aussi par une longueur, le module, et un angle, l\'argument.',
        '$|z| = \\sqrt{a^2+b^2}$ et $z = r(\\cos\\theta+i\\sin\\theta) = re^{i\\theta}$.',
        'Un produit **multiplie** les modules et **additionne** les arguments.',
      ],
      cartes: [
        { question: 'Forme exponentielle de $1+i\\sqrt{3}$ ?', reponse: '$2e^{i\\pi/3}$.' },
        { question: 'Argument de $-1-i$ ?', reponse: '$\\dfrac{\\pi}{4} - \\pi = -\\dfrac{3\\pi}{4}$ : troisième quadrant.' },
        { question: 'Calcule $2e^{i\\pi/3} \\cdot 3e^{i\\pi/6}$.', reponse: '$6e^{i\\pi/2} = 6i$ : modules multipliés, arguments additionnés.' },
        { question: 'Module et argument de $\\bar{z}$ ?', reponse: '$|\\bar{z}| = |z|$ et $\\arg(\\bar{z}) = -\\arg(z)$.' },
      ],
      utilise: [
        { cible: '6e-6h/fonctions-reciproques-cyclometriques#cyclometriques', poids: 'indispensable', rappel: 'arcsin : $[-1 ; 1] \\to [-\\pi/2 ; \\pi/2]$ ; arccos : $[-1 ; 1] \\to [0 ; \\pi]$ ; arctan : $\\mathbb{R} \\to \\; ]-\\pi/2 ; \\pi/2[$. arcsin(x) est l\'**unique** angle de son image dont le sinus vaut x.' },
        { cible: '6e-6h/fonctions-exponentielles#limites', poids: 'utile', rappel: 'Pour $a>0$ : $a^p \\cdot a^q = a^{p+q}$ et $(a^p)^r = a^{pr}$ — la forme $re^{i\\theta}$ suit les mêmes règles.' },
      ],
      blocks: [
        { kind: 'video', title: 'Forme trigonométrique, module, argument, produit et quotient', youtubeId: 'vu9w4a5RF20' },
        {
          kind: 'intuition',
          label: 'Le module, c\'est juste une distance',
          text:
            'Ne te laisse pas intimider par le mot « module » : $|z|$ répond simplement à la ' +
            'question « à quelle distance de l\'origine ? ». Tu la calcules exactement comme ' +
            'n\'importe quelle distance dans le plan, avec Pythagore — rien de neuf ici, ' +
            'seulement un nouveau nom pour une idée que tu maîtrises déjà.',
        },
        {
          kind: 'definition',
          label: 'Module et argument',
          items: [
            'Le **module** de $z=a+bi$ est sa distance à l\'origine : $|z| = \\sqrt{a^2+b^2}$, ' +
              'toujours positif ou nul — c\'est la même longueur qu\'à la section 2, pour la ' +
              'distance $AB=|z_B-z_A|$, qui reçoit ici enfin son nom. L\'**argument** $\\arg(z)$ ' +
              'est l\'angle (à $2\\pi$ près) entre l\'axe des réels positifs et le vecteur ' +
              '$\\vec{OM}$.',
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'complexPlane',
            xMin: -1,
            xMax: 4,
            yMin: -1,
            yMax: 3,
            points: [{ x: 3, y: 2, label: 'M(z)', tone: 'accent', labelPos: 'right' }],
            vectors: [
              { from: { x: 0, y: 0 }, to: { x: 3, y: 2 }, tone: 'accent' },
              { from: { x: 3, y: 2 }, to: { x: 3, y: 0 }, tone: 'faint', dashed: true },
              { from: { x: 3, y: 2 }, to: { x: 0, y: 2 }, tone: 'faint', dashed: true },
            ],
            angleArcs: [{ cx: 0, cy: 0, fromDeg: 0, toDeg: deg(Math.atan2(2, 3)), radiusPx: 22, label: 'θ', tone: 'accent' }],
            caption: 'Module $r=|z|$ et argument $\\theta$ : $a=r\\cos\\theta$, $b=r\\sin\\theta$.',
          },
        },
        {
          kind: 'definition',
          label: 'Forme trigonométrique et forme exponentielle',
          items: [
            '$z = r(\\cos\\theta+i\\sin\\theta) = re^{i\\theta}$',
            'La seconde écriture, la forme exponentielle, vient directement de la formule ' +
              'd\'Euler : $e^{i\\theta}=\\cos\\theta+i\\sin\\theta$.',
          ],
        },
        {
          kind: 'historique',
          titre: 'La formule élue la plus belle des mathématiques',
          text:
            'La relation $e^{i\\theta}=\\cos\\theta+i\\sin\\theta$ porte le nom du mathématicien ' +
            'suisse **Leonhard Euler**, qui la publie en 1748. Elle relie trois domaines qui ' +
            "semblaient n'avoir rien en commun : l'exponentielle (algèbre), le cosinus et le " +
            'sinus (trigonométrie), et $i$ (les nombres complexes). Son cas particulier pour ' +
            '$\\theta=\\pi$, $e^{i\\pi}+1=0$, est resté célèbre : il réunit en une seule égalité ' +
            'les cinq constantes fondamentales $e$, $i$, $\\pi$, $1$ et $0$. Un sondage mené en ' +
            '1990 auprès des lecteurs de la revue Mathematical Intelligencer a classé cette ' +
            'égalité en tête des **plus belles formules des mathématiques**.',
          image: {
            src: '/images/historique/euler.jpg',
            alt: 'Portrait de Leonhard Euler',
            caption:
              'Leonhard Euler (1707–1783), portrait attribué à Jakob Emanuel Handmann, vers 1753.',
          },
        },
        {
          kind: 'atelier',
          tag: 'euler-cercle-widget',
          label: 'Manipule toi-même : eⁱᶿ, le point qui tourne',
          caption:
            'Fais varier θ : le point eⁱᶿ parcourt le cercle unité, et ses projections sur ' +
            'les axes donnent cos θ et sin θ. En θ = π, le point arrive en −1 : c\'est ' +
            'l\'identité d\'Euler, e puissance iπ plus 1 égale 0.',
        },
        {
          kind: 'piege',
          text:
            'Dans $z=r(\\cos\\theta+i\\sin\\theta)$, $r$ est TOUJOURS positif ou nul, jamais ' +
            'négatif ! C\'est l\'angle $\\theta$ qui code la position (le quadrant), pas le ' +
            'signe de $r$.',
        },
        { kind: 'subheading', text: 'Retrouver l\'argument depuis a et b' },
        {
          kind: 'methode',
          label: 'Méthode',
          items: [
            'Si $a>0$ : $\\arg(z) = \\arctan(b/a)$ directement.',
            'Si $a<0$ : $\\arg(z) = \\arctan(b/a)+\\pi$ si $b\\ge0$, et $\\arctan(b/a)-\\pi$ si ' +
              '$b<0$ — sans cette correction, tu obtiendrais l\'argument du complexe opposé $-z$, ' +
              'pas celui de $z$.',
            'Si $a=0$ ($z=bi$ imaginaire pur, $b\\ne0$) : $b/a$ n\'existe pas, mais le point est ' +
              'sur l\'axe imaginaire, donc $\\arg(z)=\\dfrac{\\pi}{2}$ si $b>0$ et ' +
              '$-\\dfrac{\\pi}{2}$ si $b<0$.',
            '**Convention** : on donne l\'argument dans $]-\\pi\\,;\\pi]$ (argument principal). ' +
              'Tout angle qui en diffère d\'un multiple de $2\\pi$ repère le même point.',
          ],
        },
        {
          kind: 'astuce',
          label: 'Angles remarquables',
          text:
            'Les multiples de $\\pi/6$ ou $\\pi/4$ sont dits « remarquables » : leur cosinus et ' +
            'leur sinus s\'expriment exactement (racines, fractions), sans aucune ' +
            'approximation décimale — retiens-les, ce sont les angles les plus utiles de tout ' +
            'le chapitre.',
        },
        {
          kind: 'featureTable',
          caption: 'Valeurs exactes du cosinus et du sinus des angles remarquables',
          headers: ['θ', '0', 'π⁄6', 'π⁄4', 'π⁄3', 'π⁄2'],
          rows: [
            ['$\\cos\\theta$', '$1$', '$\\dfrac{\\sqrt{3}}{2}$', '$\\dfrac{\\sqrt{2}}{2}$', '$\\dfrac{1}{2}$', '$0$'],
            ['$\\sin\\theta$', '$0$', '$\\dfrac{1}{2}$', '$\\dfrac{\\sqrt{2}}{2}$', '$\\dfrac{\\sqrt{3}}{2}$', '$1$'],
          ],
        },
        {
          kind: 'exemple',
          badge: 'passer à la forme exponentielle',
          formula: 'Écris sous forme exponentielle $z_1=1+i\\sqrt{3}$, $z_2=-1-i$ et $z_3=\\sqrt{3}-i$.',
          steps: [
            {
              tag: 'z₁ = 1+i√3 : a > 0',
              text:
                '$|z_1|=\\sqrt{1+3}=2$ et $\\arg(z_1)=\\arctan\\sqrt{3}=\\dfrac{\\pi}{3}$ — contrôle : ' +
                '$\\cos\\dfrac{\\pi}{3}=\\dfrac{1}{2}=\\dfrac{a}{r}$ et $\\sin\\dfrac{\\pi}{3}=\\dfrac{\\sqrt{3}}{2}=\\dfrac{b}{r}$',
            },
            {
              tag: 'z₂ = −1−i : a < 0 et b < 0',
              text:
                '$|z_2|=\\sqrt{1+1}=\\sqrt{2}$ ; $\\arctan\\dfrac{-1}{-1}=\\dfrac{\\pi}{4}$, et comme ' +
                '$a<0$, $b<0$ : $\\arg(z_2)=\\dfrac{\\pi}{4}-\\pi=-\\dfrac{3\\pi}{4}$ (3e quadrant)',
            },
            {
              tag: 'z₃ = √3−i : a > 0',
              text: '$|z_3|=\\sqrt{3+1}=2$ et $\\arg(z_3)=\\arctan\\dfrac{-1}{\\sqrt{3}}=-\\dfrac{\\pi}{6}$ (4e quadrant)',
            },
          ],
          result: {
            tag: 'formes exponentielles',
            text: '$z_1=2e^{i\\pi/3} \\qquad z_2=\\sqrt{2}\\,e^{-3i\\pi/4} \\qquad z_3=2e^{-i\\pi/6}$',
          },
        },
        {
          kind: 'methode',
          label: 'Produit et quotient',
          items: [
            'Multiplier deux complexes MULTIPLIE leurs modules et ADDITIONNE leurs arguments. ' +
              'Diviser DIVISE les modules et SOUSTRAIT les arguments.',
            '$r_1e^{i\\theta_1} \\cdot r_2e^{i\\theta_2} = r_1r_2 e^{i(\\theta_1+\\theta_2)} ' +
              '\\qquad \\dfrac{r_1e^{i\\theta_1}}{r_2e^{i\\theta_2}} = \\dfrac{r_1}{r_2} e^{i(\\theta_1-\\theta_2)}$',
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — pourquoi le produit additionne les arguments',
          blocks: [
            { kind: 'para', text: '$z_1z_2 = r_1(\\cos\\theta_1+i\\sin\\theta_1) \\cdot r_2(\\cos\\theta_2+i\\sin\\theta_2)$ — on part des deux formes trigonométriques' },
            { kind: 'para', text: '$= r_1r_2[\\cos\\theta_1\\cos\\theta_2 + i\\cos\\theta_1\\sin\\theta_2 + i\\sin\\theta_1\\cos\\theta_2 + i^2\\sin\\theta_1\\sin\\theta_2]$ — on développe le produit des 2 binômes, terme à terme (4 termes)' },
            { kind: 'para', text: '$= r_1r_2[(\\cos\\theta_1\\cos\\theta_2-\\sin\\theta_1\\sin\\theta_2) + i(\\sin\\theta_1\\cos\\theta_2+\\sin\\theta_2\\cos\\theta_1)]$ — on remplace $i^2$ par $-1$, puis on regroupe partie réelle / partie en $i$' },
            {
              kind: 'para',
              text:
                'Les deux parenthèses sont exactement les formules d\'addition trigonométrique ' +
                '— celles que la formule de Moivre redémontre par récurrence à la section 5 : ' +
                '$\\cos(\\theta_1+\\theta_2) = \\cos\\theta_1\\cos\\theta_2-' +
                '\\sin\\theta_1\\sin\\theta_2$ et $\\sin(\\theta_1+\\theta_2) = ' +
                '\\sin\\theta_1\\cos\\theta_2+\\sin\\theta_2\\cos\\theta_1$. D\'où $z_1z_2 = ' +
                'r_1r_2[\\cos(\\theta_1+\\theta_2)+i\\sin(\\theta_1+\\theta_2)]$ : c\'est de ' +
                'nouveau une forme trigonométrique valide (le facteur devant est bien ' +
                'positif), de module $r_1r_2$ et d\'argument $\\theta_1+\\theta_2$.',
            },
            {
              kind: 'para',
              text:
                'Pour le quotient, multiplie numérateur et dénominateur par le conjugué de ' +
                '$z_2$ : $z_1/z_2 = z_1\\bar{z}_2/(z_2\\bar{z}_2) = z_1\\bar{z}_2/r_2^2$. Or ' +
                '$\\bar{z}_2 = r_2(\\cos\\theta_2-i\\sin\\theta_2) = ' +
                'r_2(\\cos(-\\theta_2)+i\\sin(-\\theta_2))$, puisque $\\cos(-\\theta)=' +
                '\\cos\\theta$ et $\\sin(-\\theta)=-\\sin\\theta$ : le conjugué a donc le MÊME ' +
                'module $r_2$ et l\'argument OPPOSÉ $-\\theta_2$. Le produit $z_1\\bar{z}_2$ ' +
                'a alors pour module $r_1r_2$ et pour argument $\\theta_1-\\theta_2$ ' +
                '(démonstration ci-dessus) ; diviser par le réel positif $r_2^2$ divise le ' +
                'module par $r_2^2$ sans toucher l\'argument — d\'où le module final ' +
                '$r_1r_2/r_2^2 = r_1/r_2$.',
            },
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'complexPlane',
            xMin: -3,
            xMax: 4,
            yMin: -1,
            yMax: 7,
            vectors: [
              { from: { x: 0, y: 0 }, to: { x: 2 * Math.cos(PI / 3), y: 2 * Math.sin(PI / 3) }, tone: 'accent' },
              { from: { x: 0, y: 0 }, to: { x: 3 * Math.cos(PI / 6), y: 3 * Math.sin(PI / 6) }, tone: 'good' },
              { from: { x: 0, y: 0 }, to: { x: 0, y: 6 }, tone: 'bad' },
            ],
            points: [
              { x: 2 * Math.cos(PI / 3), y: 2 * Math.sin(PI / 3), label: 'z₁', tone: 'accent', labelPos: 'left' },
              { x: 3 * Math.cos(PI / 6), y: 3 * Math.sin(PI / 6), label: 'z₂', tone: 'good', labelPos: 'right' },
              { x: 0, y: 6, label: 'z₁z₂', tone: 'bad', labelPos: 'left' },
            ],
            angleArcs: [
              { cx: 0, cy: 0, fromDeg: 0, toDeg: 60, radiusPx: 16, label: 'θ₁', tone: 'accent' },
              { cx: 0, cy: 0, fromDeg: 0, toDeg: 30, radiusPx: 28, label: 'θ₂', tone: 'good' },
            ],
            caption: 'Le produit $z_1z_2$ : les modules se multiplient, les arguments s\'additionnent.',
          },
        },
        {
          kind: 'exemple',
          badge: 'produit en forme exponentielle',
          formula: 'Calcule $z_1z_2$, pour $z_1=2e^{i\\pi/3}$ et $z_2=3e^{i\\pi/6}$.',
          steps: [
            { tag: 'multiplier les modules', text: '$|z_1z_2| = 2\\times3 = 6$' },
            { tag: 'additionner les arguments', text: '$\\arg(z_1z_2) = \\dfrac{\\pi}{3}+\\dfrac{\\pi}{6} = \\dfrac{2\\pi}{6}+\\dfrac{\\pi}{6} = \\dfrac{\\pi}{2}$' },
            { tag: 'revenir à la forme algébrique', text: '$6e^{i\\pi/2} = 6\\left(\\cos\\dfrac{\\pi}{2}+i\\sin\\dfrac{\\pi}{2}\\right) = 6(0+i)$' },
          ],
          result: { tag: 'résultat', text: '$z_1z_2 = 6e^{i\\pi/2} = 6i$' },
        },
        {
          kind: 'piege',
          text:
            'Les modules se MULTIPLIENT dans un produit ($2\\times3=6$), ils ne s\'additionnent ' +
            'JAMAIS ($2+3=5$ serait faux !). C\'est l\'inverse pour les arguments : ils ' +
            's\'ADDITIONNENT, ils ne se multiplient jamais.',
        },
        {
          kind: 'atelier',
          tag: 'produit-modules-arguments-widget',
          label: 'Manipule toi-même : modules et arguments',
          caption:
            'Fais glisser r₁, θ₁, r₂, θ₂, puis bascule entre produit et quotient. Le ' +
            'réglage de départ (r₁ = 2, θ₁ = 60°, r₂ = 3, θ₂ = 30°) reproduit exactement ' +
            'l\'exemple ci-dessus : $z_1z_2$ a pour module 6 et pour argument $\\dfrac{\\pi}{2}$. Le mode « × i ' +
            'répété » montre le quart de tour et le cycle 1, i, −1, −i.',
        },
        {
          kind: 'featureTable',
          caption: 'Récapitulatif : effet de chaque opération sur module et argument',
          headers: ['Opération', 'Module', 'Argument (à 2π près)'],
          rows: [
            ['Conjugué $\\bar{z}$', '$|\\bar{z}|=|z|$', '$\\arg(\\bar{z})=-\\arg(z)$'],
            ['Opposé $-z$', '$|-z|=|z|$', '$\\arg(-z)=\\pi+\\arg(z)$'],
            ['Produit $z_1z_2$', '$|z_1z_2|=|z_1|\\cdot|z_2|$', '$\\arg(z_1z_2)=\\arg(z_1)+\\arg(z_2)$'],
            ['Inverse $1/z$', '$|1/z|=1/|z|$', '$\\arg(1/z)=-\\arg(z)$'],
            ['Puissance $z^n$', '$|z^n|=|z|^n$', '$\\arg(z^n)=n\\cdot \\arg(z)$'],
            ['Quotient $z_1/z_2$', '$|z_1/z_2|=|z_1|/|z_2|$', '$\\arg(z_1/z_2)=\\arg(z_1)-\\arg(z_2)$'],
          ],
        },
        { kind: 'subheading', text: 'Deux écritures d\'un même nombre : des valeurs exactes' },
        {
          kind: 'para',
          text:
            'L\'angle $\\dfrac{\\pi}{12}$ n\'est pas remarquable : son cosinus ne se lit pas sur le ' +
            'cercle. Mais $\\dfrac{\\pi}{12}=\\dfrac{\\pi}{4}-\\dfrac{\\pi}{6}$, la différence de deux ' +
            'angles remarquables. Un quotient de deux complexes d\'arguments $\\dfrac{\\pi}{4}$ et ' +
            '$\\dfrac{\\pi}{6}$ a donc $\\dfrac{\\pi}{12}$ pour argument : en l\'écrivant sous forme ' +
            'algébrique ET sous forme trigonométrique, puis en **identifiant** les deux écritures ' +
            '(mêmes parties réelles, mêmes parties imaginaires), on obtient les valeurs exactes.',
        },
        {
          kind: 'exemple',
          badge: 'cos(π⁄12) et sin(π⁄12) par deux écritures',
          formula: 'Calcule les valeurs exactes de $\\cos\\dfrac{\\pi}{12}$ et $\\sin\\dfrac{\\pi}{12}$ à l\'aide de $z=\\dfrac{1+i}{\\sqrt{3}+i}$.',
          steps: [
            {
              tag: 'forme algébrique (conjugué)',
              text:
                '$z=\\dfrac{(1+i)(\\sqrt{3}-i)}{(\\sqrt{3}+i)(\\sqrt{3}-i)}=\\dfrac{\\sqrt{3}-i+i\\sqrt{3}+1}{4}' +
                '=\\dfrac{\\sqrt{3}+1}{4}+\\dfrac{\\sqrt{3}-1}{4}\\,i$',
            },
            { tag: 'module et argument des facteurs', text: '$1+i=\\sqrt{2}\\,e^{i\\pi/4}$ et $\\sqrt{3}+i=2\\,e^{i\\pi/6}$' },
            {
              tag: 'forme trigonométrique (quotient)',
              text:
                '$|z|=\\dfrac{\\sqrt{2}}{2}$ et $\\arg z=\\dfrac{\\pi}{4}-\\dfrac{\\pi}{6}=\\dfrac{3\\pi}{12}-\\dfrac{2\\pi}{12}=\\dfrac{\\pi}{12}$, ' +
                'donc $z=\\dfrac{\\sqrt{2}}{2}\\left(\\cos\\dfrac{\\pi}{12}+i\\sin\\dfrac{\\pi}{12}\\right)$',
            },
            {
              tag: 'identifier les deux écritures',
              text:
                '$\\dfrac{\\sqrt{2}}{2}\\cos\\dfrac{\\pi}{12}=\\dfrac{\\sqrt{3}+1}{4}$, donc ' +
                '$\\cos\\dfrac{\\pi}{12}=\\dfrac{\\sqrt{3}+1}{2\\sqrt{2}}=\\dfrac{\\sqrt{6}+\\sqrt{2}}{4}$ ' +
                '(on multiplie haut et bas par $\\sqrt{2}$) ; de même avec les parties imaginaires, ' +
                '$\\sin\\dfrac{\\pi}{12}=\\dfrac{\\sqrt{3}-1}{2\\sqrt{2}}=\\dfrac{\\sqrt{6}-\\sqrt{2}}{4}$',
            },
          ],
          result: {
            tag: 'valeurs exactes',
            text: '$\\cos\\dfrac{\\pi}{12}=\\dfrac{\\sqrt{6}+\\sqrt{2}}{4}\\approx 0{,}966 \\qquad \\sin\\dfrac{\\pi}{12}=\\dfrac{\\sqrt{6}-\\sqrt{2}}{4}\\approx 0{,}259$',
          },
        },
        {
          kind: 'piege',
          text:
            'En identifiant, n\'oublie pas le module : $r\\cos\\theta$ est la partie réelle, donc ' +
            '$\\cos\\theta=\\dfrac{\\mathrm{Re}(z)}{r}$. Recopier la partie réelle ne donne le cosinus ' +
            'que si $|z|=1$.',
        },
        {
          kind: 'application',
          titre: 'Décrire un courant électrique alternatif',
          illustrations: [
            {
              kind: 'complexPlane',
              xMin: -1,
              xMax: 5.5,
              yMin: -1,
              yMax: 5.5,
              vectors: [
                { from: { x: 0, y: 0 }, to: { x: 3, y: 4 }, tone: 'accent' },
                { from: { x: 3, y: 4 }, to: { x: 3, y: 0 }, tone: 'faint', dashed: true },
                { from: { x: 3, y: 4 }, to: { x: 0, y: 4 }, tone: 'faint', dashed: true },
              ],
              points: [
                { x: 3, y: 4, label: 'Z = 3+4j', tone: 'accent', labelPos: 'above' },
                { x: 3, y: 0, label: 'R = 3 Ω', tone: 'ink', labelPos: 'below', node: false },
                { x: 0, y: 4, label: 'X = 4 Ω', tone: 'ink', labelPos: 'left', node: false },
              ],
              angleArcs: [{ cx: 0, cy: 0, fromDeg: 0, toDeg: 53, radiusPx: 28, label: 'φ', tone: 'good' }],
              caption:
                "L'impédance Z = 3+4j comme point du plan complexe : sa partie réelle R = 3 Ω " +
                '(résistance) et sa partie imaginaire X = 4 Ω (réactance) se lisent en projetant Z ' +
                'sur les deux axes. Le module |Z| = 5 Ω — la longueur du vecteur — est ' +
                "l'opposition totale au courant.",
            },
            {
              kind: 'curvePlot',
              curves: [
                { fn: (t) => Math.cos(t), tone: 'accent' },
                { fn: (t) => Math.cos(t - Math.atan(4 / 3)), tone: 'good' },
              ],
              xMin: 0,
              xMax: 2 * PI,
              xTicks: [PI, 2 * PI],
              xTickLabels: { [PI]: 'π', [2 * PI]: '2π' },
              fixedYRange: { min: -1.3, max: 1.3 },
              points: [
                { x: 0, y: 1, label: '', tone: 'accent' },
                { x: Math.atan(4 / 3), y: 1, label: '', tone: 'good' },
              ],
              xAxisLabel: 't',
              yAxisLabel: 'amplitude',
              caption:
                'Ce que Z résume en un seul nombre : la tension V(t) (orange) et le courant ' +
                'I(t) (vert) sont deux sinusoïdes de même fréquence, mais le courant atteint ' +
                'son maximum avec un retard φ ≈ 53° sur la tension — exactement ' +
                "l'argument de Z lu sur le premier diagramme.",
            },
          ],
          text:
            "En électricité, un courant alternatif ne se décrit pas par un seul nombre : il a " +
            'une amplitude ET une phase (son décalage dans le temps par rapport à la tension). ' +
            'Les ingénieurs représentent une grandeur sinusoïdale par un nombre complexe — son ' +
            "module donne l'amplitude, son argument donne la phase. L'**impédance** $Z$ d'un " +
            'circuit généralise la résistance : $Z=R+jX$ (les électriciens notent $j$ au lieu ' +
            "de $i$, pour ne pas confondre avec l'intensité du courant). $R$ est la résistance " +
            'pure (partie réelle), $X$ est la **réactance** (partie imaginaire), due aux ' +
            "bobines et aux condensateurs. Pour une résistance de $3\\,\\Omega$ en série avec " +
            'une réactance de $4\\,\\Omega$ : $Z=3+4j$, donc $|Z|=\\sqrt{3^2+4^2}=5$ Ω ' +
            "(l'opposition totale au courant) et $\\arg(Z)$ vaut environ 53° (le décalage entre " +
            'tension et courant). Sans les complexes, calculer cette combinaison résistance + ' +
            'bobine + condensateur demanderait de refaire de la trigonométrie à chaque étape — ' +
            'ici, une seule addition de complexes suffit.',
          domaines: ['Électricité', 'Physique'],
        },
        {
          kind: 'entrainement',
          title: 'Forme trigonométrique, module et argument',
          generatorId: '6gen37',
          description: ['Calcule module et argument (accepté à 2π près, ou réduit quand l\'énoncé le demande), convertis entre les formes algébrique, trigonométrique et exponentielle, et multiplie ou divise des complexes sous forme exponentielle.'],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 37. Forme trigonométrique, module et argument »',
        },
        {
          kind: 'entrainement',
          title: 'Valeurs exactes par deux écritures d\'un même complexe',
          generatorId: '6gen94',
          description: ['Écris z = (1 + i) / (√3 + i), ou un produit du même genre, sous forme algébrique puis sous forme trigonométrique (modules et arguments des facteurs), et identifie les deux écritures pour obtenir cos(π⁄12), sin(5π⁄12)… en valeurs exactes.'],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 94. Valeurs exactes par deux écritures d\'un même complexe »',
        },
      ],
    },
    {
      id: 'formulemoivre',
      number: 5,
      title: 'Formule de Moivre',
      kicker: '(cos θ + i sin θ)ⁿ = cos(nθ) + i sin(nθ)',
      titreCourt: 'Formule de Moivre',
      partie: 'Module, argument, puissances',
      essentiel: [
        '$(\\cos\\theta+i\\sin\\theta)^n = \\cos(n\\theta) + i\\sin(n\\theta)$, pour tout entier n.',
        'Développe $(\\cos x+i\\sin x)^n$ par le binôme de Newton : les termes à k pair donnent $\\cos(nx)$, ceux à k impair $i\\sin(nx)$.',
        'Linéariser : $\\cos x = \\dfrac{e^{ix}+e^{-ix}}{2}$, puis regrouper $e^{ikx}+e^{-ikx} = 2\\cos(kx)$.',
      ],
      enTroisPhrases: [
        'La formule de Moivre élève un complexe de module 1 à une puissance.',
        '$(\\cos\\theta+i\\sin\\theta)^n = \\cos(n\\theta) + i\\sin(n\\theta)$, pour tout entier $n$.',
        'Avec le binôme de Newton, elle donne $\\cos(nx)$ et $\\sin(nx)$ à partir de $\\cos x$ et $\\sin x$.',
      ],
      cartes: [
        { question: 'Développe $\\cos(2x)$ et $\\sin(2x)$.', reponse: '$\\cos(2x) = \\cos^2x-\\sin^2x$ et $\\sin(2x) = 2\\sin x\\cos x$.' },
        { question: 'Linéarise $\\cos^2x$.', reponse: '$\\dfrac{1+\\cos(2x)}{2}$.' },
        { question: 'Linéarise $\\cos^3x$.', reponse: '$\\dfrac{3\\cos x+\\cos(3x)}{4}$.' },
        { question: 'Comment s\'écrit $\\sin x$ avec les formules d\'Euler ?', reponse: '$\\sin x = \\dfrac{e^{ix}-e^{-ix}}{2i}$.' },
      ],
      utilise: [
        { cible: '6e-6h/analyse-combinatoire#binomenewton', poids: 'indispensable', rappel: '$(a+b)^n = \\displaystyle\\sum_{k=0}^{n} C_n^k \\times a^{n-k} \\times b^k$, de terme général $T_{k+1} = C_n^k \\times a^{n-k} \\times b^k$. Relation de Pascal $C_n^k = C_{n-1}^{k-1}+C_{n-1}^k$ ; symétrie $C_n^k = C_n^{n-k}$ ; la somme d\'une ligne vaut $2^n$.' },
        { cible: '6e-6h/primitives-integrales#primitives', poids: 'utile', rappel: 'Une primitive de $f(ax+b)$ est $\\dfrac{1}{a}F(ax+b)$ : $\\int \\cos(2x)\\,dx = \\dfrac{\\sin(2x)}{2} + C$.' },
      ],
      blocks: [
        { kind: 'video', title: 'Formule de Moivre', youtubeId: 'u4Zek-B6nnk' },
        {
          kind: 'definition',
          label: 'Formule de Moivre',
          items: ['$(\\cos\\theta+i\\sin\\theta)^n = \\cos(n\\theta) + i\\sin(n\\theta)$, pour tout entier $n$'],
        },
        {
          kind: 'historique',
          titre: 'Abraham de Moivre et la formule qui porte son nom',
          text:
            'Le mathématicien français **Abraham de Moivre**, protestant réfugié à Londres après ' +
            "la révocation de l'édit de Nantes, établit dès 1707 la relation " +
            '$(\\cos\\theta+i\\sin\\theta)^n=\\cos(n\\theta)+i\\sin(n\\theta)$ qui porte aujourd\'hui ' +
            'son nom — sans jamais l\'écrire avec la notation $i$ moderne, introduite plus tard ' +
            "par Euler. Une anecdote restée célèbre raconte sa propre mort : vers la fin de sa " +
            'vie, de Moivre aurait remarqué qu\'il dormait chaque jour un quart d\'heure de plus ' +
            "que la veille. En prolongeant cette progression arithmétique jusqu'à ce que la " +
            "durée de sommeil atteigne 24 heures, il aurait calculé — et prédit avec exactitude " +
            '— la date de sa propre mort, le 27 novembre 1754.',
          image: {
            src: '/images/historique/demoivre.jpg',
            alt: 'Portrait d\'Abraham de Moivre',
            caption:
              "Abraham de Moivre (1667–1754), gravure d'après un portrait de Joseph Highmore.",
          },
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'complexPlane',
            xMin: -1.3,
            xMax: 1.3,
            yMin: -1.3,
            yMax: 1.3,
            circle: { cx: 0, cy: 0, r: 1, tone: 'faint' },
            points: [
              { x: Math.cos((25 * PI) / 180), y: Math.sin((25 * PI) / 180), label: 'z', tone: 'accent', labelPos: 'right' },
              { x: Math.cos((75 * PI) / 180), y: Math.sin((75 * PI) / 180), label: 'z³', tone: 'good', labelPos: 'above' },
            ],
            angleArcs: [
              { cx: 0, cy: 0, fromDeg: 0, toDeg: 25, radiusPx: 18, label: 'θ', tone: 'accent' },
              { cx: 0, cy: 0, fromDeg: 0, toDeg: 75, radiusPx: 36, label: '3θ', tone: 'good' },
            ],
            caption:
              'Élever à la puissance $n$ un point du cercle unité d\'angle $\\theta$ multiplie ' +
              'son angle par $n$ — ici $n=3$.',
          },
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — via la forme exponentielle',
          blocks: [
            { kind: 'para', text: '$\\cos\\theta+i\\sin\\theta = e^{i\\theta}$ — formule d\'Euler (section 4) : c\'est la définition même de $e^{i\\theta}$' },
            { kind: 'para', text: '$(\\cos\\theta+i\\sin\\theta)^n = (e^{i\\theta})^n$ — on élève les deux membres à la puissance $n$' },
            { kind: 'para', text: '$(e^{i\\theta})^n = e^{i\\theta}\\cdot e^{i\\theta}\\cdots e^{i\\theta}$ ($n$ facteurs) $= e^{i(\\theta+\\theta+\\ldots+\\theta)} = e^{in\\theta}$ — propriété des puissances : les exposants s\'additionnent, $n$ fois le même angle' },
            {
              kind: 'para',
              text:
                'Reste à réécrire $e^{in\\theta}$ sous forme trigonométrique : par la formule ' +
                'd\'Euler, appliquée cette fois à l\'angle $n\\theta$, $e^{in\\theta} = ' +
                '\\cos(n\\theta)+i\\sin(n\\theta)$. En combinant les deux bouts de la chaîne ' +
                'd\'égalités : $(\\cos\\theta+i\\sin\\theta)^n = \\cos(n\\theta)+i\\sin(n\\theta)$ ' +
                '— exactement la formule de Moivre.',
            },
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration alternative — par récurrence sur n, sans passer par eⁱᶿ',
          blocks: [
            { kind: 'para', text: '$(\\cos\\theta+i\\sin\\theta)^1 = \\cos(1\\cdot\\theta)+i\\sin(1\\cdot\\theta)$ — initialisation : vrai trivialement pour $n=1$' },
            { kind: 'para', text: 'Hérédité — tu supposes la propriété vraie au rang $n-1$ : $(\\cos\\theta+i\\sin\\theta)^{n-1} = \\cos((n-1)\\theta)+i\\sin((n-1)\\theta)$' },
            { kind: 'para', text: '$(\\cos\\theta+i\\sin\\theta)^n = (\\cos\\theta+i\\sin\\theta)^{n-1}\\cdot(\\cos\\theta+i\\sin\\theta)^1$ — tu sépares un facteur, pour appliquer l\'hypothèse de récurrence' },
            { kind: 'para', text: '$= [\\cos((n-1)\\theta)+i\\sin((n-1)\\theta)]\\cdot[\\cos\\theta+i\\sin\\theta]$ — tu remplaces le premier facteur par l\'hypothèse de récurrence' },
            {
              kind: 'para',
              text:
                'C\'est exactement le produit de deux complexes trigonométriques traité à la ' +
                'section 4 (module 1 ici, aux angles $(n-1)\\theta$ et $\\theta$) : il vaut ' +
                '$\\cos[(n-1)\\theta+\\theta]+i\\sin[(n-1)\\theta+\\theta] = ' +
                '\\cos(n\\theta)+i\\sin(n\\theta)$. La propriété est donc vraie au rang $n$ dès ' +
                'qu\'elle l\'est au rang $n-1$ ; comme elle est vraie au rang 1, elle est ' +
                'vraie pour tout entier $n\\ge1$ — c\'est le principe de récurrence.',
            },
            {
              kind: 'para',
              text:
                '**Et pour les entiers négatifs ?** Pour $n=0$, les deux membres valent 1. Pour $n=-m$ ($m\\ge1$) : ' +
                '$(\\cos\\theta+i\\sin\\theta)^{-m} = \\dfrac{1}{\\cos(m\\theta)+i\\sin(m\\theta)} = ' +
                '\\cos(m\\theta)-i\\sin(m\\theta) = \\cos(-m\\theta)+i\\sin(-m\\theta)$ — l\'inverse ' +
                'd\'un complexe de module 1 est son conjugué ($\\bar{u}=1/u$). La formule vaut donc ' +
                'bien pour tout entier $n$.',
            },
          ],
        },
        { kind: 'subheading', text: 'Développer cos(nx) et sin(nx)' },
        {
          kind: 'methode',
          label: 'Méthode',
          items: [
            'Développe $(\\cos x+i\\sin x)^n$ par le binôme de Newton : $(\\cos x+i\\sin ' +
              'x)^n = \\sum_{k=0}^{n} C(n,k)\\cdot\\cos^{n-k}x\\cdot(i\\sin x)^k$',
            'Chaque terme contient $i^k$ : simplifie-le grâce au cycle de période 4 ' +
              '(section 1). Les termes à $k$ PAIR redonnent un réel (la partie $\\cos(nx)$) ; ' +
              'les termes à $k$ IMPAIR redonnent un imaginaire pur (la partie $i\\cdot\\sin(nx)$). ' +
              'Il ne reste plus qu\'à identifier les deux parties séparément.',
          ],
        },
        {
          kind: 'piege',
          label: 'Piège central de cette technique',
          text:
            'Oublier UN SEUL signe issu d\'un $i^2$ ou $i^4$ (le traiter comme $+1$ au lieu de ' +
            '$-1$, par exemple) rend le résultat final faux — même si tous les autres termes ' +
            'sont exacts ! Chaque puissance de $i$ doit être résolue une par une.',
        },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — développer cos(2x) et sin(2x)',
          blocks: [
            {
              kind: 'para',
              text:
                '$(\\cos x+i\\sin x)^2 = \\cos^2x + 2i\\sin x\\cos x + i^2\\sin^2x = ' +
                '(\\cos^2x-\\sin^2x) + i(2\\sin x\\cos x)$ :',
            },
            { kind: 'para', text: '$\\cos(2x) = \\cos^2x-\\sin^2x \\qquad \\sin(2x) = 2\\sin x\\cos x$' },
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — développer cos(3x) et sin(3x)',
          blocks: [
            {
              kind: 'para',
              text:
                'Développe $(\\cos x+i\\sin x)^3$ et sépare les termes à $k$ pair (0 et 2) de ' +
                'ceux à $k$ impair (1 et 3) :',
            },
            { kind: 'para', text: '$\\cos(3x) = \\cos^3x-3\\cos x\\sin^2x \\qquad \\sin(3x) = 3\\cos^2x\\sin x-\\sin^3x$' },
          ],
        },
        {
          kind: 'astuce',
          label: 'Les coefficients ne dépendent jamais de x',
          text:
            'Les coefficients binomiaux $C(n,k)$ sont purement COMBINATOIRES : ils ne ' +
            'dépendent que de $n$ et $k$, jamais de l\'angle $x$ — exactement comme dans le ' +
            'développement classique de $(a+b)^n$.',
        },
        { kind: 'subheading', text: 'Le chemin inverse : linéariser cosⁿx' },
        {
          kind: 'methode',
          label: 'Méthode',
          items: [
            'Les formules d\'Euler donnent $\\cos x = \\dfrac{e^{ix}+e^{-ix}}{2}$ et ' +
              '$\\sin x = \\dfrac{e^{ix}-e^{-ix}}{2i}$ (additionne ou soustrais $e^{ix}$ et $e^{-ix}$).',
            'Pour **linéariser** $\\cos^nx$ — l\'écrire sans puissance, comme une somme de ' +
              '$\\cos(kx)$ —, élève cette expression à la puissance $n$ par le binôme de Newton, ' +
              'puis regroupe les termes deux à deux : $e^{ikx}+e^{-ikx}=2\\cos(kx)$.',
          ],
        },
        {
          kind: 'exemple',
          badge: 'linéariser cos²x et cos³x',
          formula: 'Linéarise $\\cos^2x$ et $\\cos^3x$, puis déduis-en une primitive de $\\cos^2x$.',
          steps: [
            {
              tag: 'cos²x',
              text:
                '$\\cos^2x=\\dfrac{(e^{ix}+e^{-ix})^2}{4}=\\dfrac{e^{2ix}+2+e^{-2ix}}{4}=' +
                '\\dfrac{2\\cos(2x)+2}{4}=\\dfrac{1+\\cos(2x)}{2}$',
            },
            {
              tag: 'cos³x — coefficients 1, 3, 3, 1',
              text:
                '$\\cos^3x=\\dfrac{e^{3ix}+3e^{ix}+3e^{-ix}+e^{-3ix}}{8}=\\dfrac{2\\cos(3x)+6\\cos x}{8}=' +
                '\\dfrac{3\\cos x+\\cos(3x)}{4}$',
            },
            {
              tag: 'intégrer cos²x',
              text: '$\\displaystyle\\int\\cos^2x\\,dx=\\int\\dfrac{1+\\cos(2x)}{2}\\,dx=\\dfrac{x}{2}+\\dfrac{\\sin(2x)}{4}+C$',
            },
          ],
          result: {
            tag: 'linéarisations',
            text: '$\\cos^2x=\\dfrac{1+\\cos(2x)}{2} \\qquad \\cos^3x=\\dfrac{3\\cos x+\\cos(3x)}{4}$',
          },
        },
        {
          kind: 'astuce',
          label: 'Avec des sinus : 2i sin(kx)',
          text:
            'Quand l\'expression contient $\\sin x$, son dénominateur $2i$ entre dans le facteur ' +
            'constant : calcule les puissances de $i$ une par une, $(2i)^2=-4$ et $(2i)^3=-8i$. Les ' +
            'termes du développement se regroupent alors aussi par différences : ' +
            '$e^{ikx}-e^{-ikx}=2i\\sin(kx)$. Par exemple, $\\sin^3x=\\dfrac{(e^{ix}-e^{-ix})^3}{(2i)^3}=' +
            '\\dfrac{2i\\sin(3x)-6i\\sin x}{-8i}=\\dfrac{3\\sin x-\\sin(3x)}{4}$.',
        },
        {
          kind: 'astuce',
          label: 'Pourquoi linéariser ?',
          text:
            'Une puissance $\\cos^nx$ ne s\'intègre pas directement, alors que $\\cos(kx)$ a une ' +
            'primitive immédiate, $\\dfrac{\\sin(kx)}{k}$. Linéariser, c\'est exactement l\'outil ' +
            'qui manquait pour calculer des intégrales comme $\\displaystyle\\int_0^{\\pi}\\cos^2x\\,dx=\\dfrac{\\pi}{2}$ ' +
            '(chapitre « Intégrales et primitives »).',
        },
        {
          kind: 'application',
          titre: 'Comprendre si un cycle économique s\'amortit ou s\'amplifie',
          illustrations: [
            {
              kind: 'complexPlane',
              xMin: -2.6,
              xMax: 2.3,
              yMin: -3,
              yMax: 1.6,
              vectors: [
                { from: { x: 1, y: 0 }, to: { x: 0.35, y: 0.606 }, tone: 'good' },
                { from: { x: 0.35, y: 0.606 }, to: { x: -0.245, y: 0.424 }, tone: 'good' },
                { from: { x: -0.245, y: 0.424 }, to: { x: -0.343, y: 0 }, tone: 'good' },
                { from: { x: -0.343, y: 0 }, to: { x: -0.12, y: -0.208 }, tone: 'good' },
                { from: { x: -0.12, y: -0.208 }, to: { x: 0.084, y: -0.146 }, tone: 'good' },
                { from: { x: 0.084, y: -0.146 }, to: { x: 0.118, y: 0 }, tone: 'good' },
                { from: { x: 1, y: 0 }, to: { x: 0.625, y: 1.083 }, tone: 'bad' },
                { from: { x: 0.625, y: 1.083 }, to: { x: -0.781, y: 1.353 }, tone: 'bad' },
                { from: { x: -0.781, y: 1.353 }, to: { x: -1.953, y: 0 }, tone: 'bad' },
                { from: { x: -1.953, y: 0 }, to: { x: -1.221, y: -2.114 }, tone: 'bad' },
                { from: { x: -1.221, y: -2.114 }, to: { x: 1.526, y: -2.643 }, tone: 'bad' },
              ],
              points: [
                { x: 1, y: 0, label: 'année 0', tone: 'ink', labelPos: 'below' },
                { x: 0.118, y: 0, label: '', tone: 'good' },
                { x: -0.75, y: -0.45, label: 'r < 1', tone: 'good', node: false },
                { x: 1.526, y: -2.643, label: 'r > 1', tone: 'bad', labelPos: 'above' },
              ],
              caption:
                'Deux cycles économiques partis du même point (année 0, $z_0=1$), dont la racine ' +
                'complexe a le même argument $\\theta=\\pi/3$ mais un module différent. Chaque ' +
                'année, le point est multiplié par $re^{i\\theta}$ : il tourne de $\\theta$ ET change ' +
                "de taille d'un facteur $r$. Avec $r=0{,}7$ (vert), il s'enroule vers l'équilibre " +
                "(l'origine) ; avec $r=1{,}25$ (rouge), il s'en éloigne de plus en plus — le cycle " +
                'explose au lieu de se stabiliser.',
            },
            {
              kind: 'curvePlot',
              curves: [],
              xMin: -0.3,
              xMax: 9,
              xTicks: [1, 2, 3, 4, 5, 6],
              fixedYRange: { min: -2.3, max: 4.2 },
              points: [
                { x: 0, y: 1, label: '', tone: 'accent' },
                { x: 1, y: 0.35, label: '', tone: 'good' },
                { x: 2, y: -0.245, label: '', tone: 'good' },
                { x: 3, y: -0.343, label: '', tone: 'good' },
                { x: 4, y: -0.12, label: '', tone: 'good' },
                { x: 5, y: 0.084, label: '', tone: 'good' },
                { x: 6, y: 0.118, label: '', tone: 'good' },
                { x: 1, y: 0.625, label: '', tone: 'bad' },
                { x: 2, y: -0.781, label: '', tone: 'bad' },
                { x: 3, y: -1.953, label: '', tone: 'bad' },
                { x: 4, y: -1.221, label: '', tone: 'bad' },
                { x: 5, y: 1.526, label: '', tone: 'bad' },
                { x: 6, y: 3.815, label: '', tone: 'bad' },
              ],
              textLabels: [
                { x: 0.3, y: 1.1, text: 'année 0', tone: 'accent', anchor: 'start' },
                { x: 6.7, y: 3.2, text: 'r > 1 : amplification', tone: 'bad', anchor: 'start' },
                { x: 6.7, y: 2.3, text: 'r < 1 : amortissement', tone: 'good', anchor: 'start' },
              ],
              xAxisLabel: 'année n',
              yAxisLabel: 'revenu (écart à la tendance)',
              caption:
                'Le revenu réel au fil des années — la partie réelle de $r^ne^{in\\theta}$, ' +
                'mêmes $r$ et $\\theta$ que ci-dessus — pour les deux cas : la suite à r < 1 (vert) ' +
                "oscille en revenant vite près de 0, celle à r > 1 (rouge) oscille avec une " +
                "amplitude qui grandit d'année en année au lieu de se stabiliser.",
            },
          ],
          text:
            "Certains modèles économiques décrivent le revenu national d'une année sur la " +
            "suivante par une relation de récurrence (il dépend des deux années précédentes). " +
            "L'équation qui caractérise cette récurrence a parfois des racines COMPLEXES " +
            "plutôt que réelles — et c'est exactement là que la formule de Moivre devient " +
            'utile : si une racine a pour module $r$ et pour argument $\\theta$, sa puissance ' +
            "$n$-ième (son effet $n$ années plus tard) vaut $r^n(\\cos(n\\theta)+i\\sin(n\\theta))$, " +
            'la formule du haut de cette section. Le comportement du revenu au fil du temps ne ' +
            'dépend donc que de $r$ et $\\theta$ : si $r<1$, les cycles économiques ' +
            's\'amortissent peu à peu vers un équilibre stable ; si $r>1$, ils s\'amplifient ' +
            '(cycle explosif) ; si $r=1$, le même cycle se répète indéfiniment. L\'argument ' +
            '$\\theta$, lui, fixe la durée de ce cycle. Un économiste qui teste la stabilité ' +
            "d'un modèle regarde donc exactement les deux mêmes nombres que toi dans cette " +
            'section.',
          domaines: ['Économie', 'Modélisation'],
        },
        {
          kind: 'atelier',
          tag: 'spirale-puissances-widget',
          label: 'Manipule toi-même : la spirale des puissances',
          caption:
            'Règle le module r et l\'argument θ de z : les points 1, z, z², …, z¹² dessinent ' +
            'une spirale. Si r < 1, elle s\'enroule vers 0 (cycle amorti) ; si r = 1, elle ' +
            'reste sur le cercle unité (Moivre) ; si r > 1, elle s\'éloigne (cycle ' +
            'amplifié). Le curseur n met zⁿ en évidence, avec son module rⁿ et son argument ' +
            'nθ.',
        },
        {
          kind: 'entrainement',
          title: 'Formule de Moivre',
          generatorId: '6gen38',
          description: ['Applique la formule de Moivre, et développe cos(nx) ou sin(nx) grâce au binôme de Newton.'],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 38. Formule de Moivre »',
        },
        {
          kind: 'entrainement',
          title: 'Linéariser avec les formules d\'Euler',
          generatorId: '6gen93',
          description: ['Linéarise cos²x, sin³x, cos²x·sin²x… en quatre étapes (formules d\'Euler, binôme, regroupement en 2cos(kx) ou 2i·sin(kx), forme linéarisée), puis intègre : primitive et intégrale exacte sur un intervalle remarquable.'],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 93. Linéariser avec les formules d\'Euler »',
        },
      ],
    },
    {
      id: 'racinesniemes',
      number: 6,
      title: 'Racines n-ièmes d\'un nombre complexe',
      kicker: 'zₖ = ⁿ√r · exp(i(θ + 2kπ) / n) — polygone régulier',
      titreCourt: 'Racines n-ièmes',
      partie: 'Module, argument, puissances',
      essentiel: [
        'Les n racines n-ièmes de $z=re^{i\\theta}$ : $z_k = r^{1/n}\\cdot e^{i(\\theta+2k\\pi)/n}$, pour $k=0,1,\\ldots,n-1$.',
        'Elles ont le même module et sont espacées de $2\\pi/n$ : ce sont les sommets d\'un polygone régulier à n côtés.',
        'Racines n-ièmes de l\'unité : $e^{2ik\\pi/n}$ ; leur somme vaut 0 dès que $n\\ge2$.',
      ],
      enTroisPhrases: [
        'Un complexe non nul a exactement $n$ racines $n$-ièmes.',
        '$z_k = r^{1/n}\\cdot e^{i(\\theta+2k\\pi)/n}$, pour $k$ allant de 0 à $n-1$.',
        'Elles forment un polygone régulier à $n$ côtés : elles sont espacées de $2\\pi/n$.',
      ],
      cartes: [
        { question: 'Quelles sont les racines quatrièmes de l\'unité ?', reponse: '$1, i, -1, -i$ : les sommets d\'un carré.' },
        { question: 'Racines cubiques de $-8$ ?', reponse: '$1+i\\sqrt{3}$, $-2$ et $1-i\\sqrt{3}$.' },
        { question: 'Écart angulaire entre deux racines n-ièmes consécutives ?', reponse: '$\\dfrac{2\\pi}{n}$, et non $\\dfrac{\\pi}{n}$.' },
        { question: 'i est-elle une racine cubique de l\'unité ?', reponse: 'Non : $i^3 = -i$ ; i est une racine quatrième.' },
      ],
      blocks: [
        { kind: 'video', title: 'Racines n-ièmes d\'un nombre complexe', youtubeId: 'nMCp_ZjrrjQ' },
        {
          kind: 'definition',
          label: 'Formule générale',
          items: [
            'Les $n$ racines n-ièmes d\'un nombre complexe non nul $z=re^{i\\theta}$ sont : ' +
              '$z_k = r^{1/n}\\cdot e^{i(\\theta+2k\\pi)/n}$, pour $k=0,1,\\ldots,n-1$',
            'Pour trouver ces racines, tu dois d\'abord écrire $z$ sous forme trigonométrique ' +
              'ou exponentielle (module et argument) — il n\'existe aucune formule directe ' +
              'depuis $a+bi$ tout seul.',
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'complexPlane',
            xMin: -1.3,
            xMax: 1.3,
            yMin: -1.3,
            yMax: 1.3,
            circle: { cx: 0, cy: 0, r: 1, tone: 'faint' },
            polygon: { points: Array.from({ length: 6 }, (_, k) => ({ x: Math.cos((k * PI) / 3), y: Math.sin((k * PI) / 3) })), tone: 'accent' },
            points: Array.from({ length: 6 }, (_, k) => ({ x: Math.cos((k * PI) / 3), y: Math.sin((k * PI) / 3), tone: 'accent' as const })),
            caption:
              'Les 6 racines sixièmes de l\'unité, régulièrement réparties sur le cercle ' +
              'unité (angles espacés de $2\\pi/6$).',
          },
        },
        {
          kind: 'methode',
          label: 'Une répartition géométrique régulière',
          items: [
            'Toutes les racines partagent le MÊME module $r^{1/n}$ — seul l\'argument change ' +
              '— et se répartissent régulièrement sur un cercle de centre $O$ : l\'angle ' +
              'entre deux racines consécutives vaut toujours $2\\pi/n$. Relie-les entre elles ' +
              ': tu obtiens un polygone régulier à $n$ côtés, inscrit dans ce cercle.',
          ],
        },
        {
          kind: 'piege',
          text:
            'L\'espacement angulaire correct est en $2k\\pi$, pas $k\\pi$ — une erreur d\'un ' +
            'facteur 2 donnerait un espacement deux fois trop petit ! Au-delà de $k=n-1$, les ' +
            'angles se répètent modulo $2\\pi$ : il n\'y a jamais plus de $n$ racines ' +
            'distinctes.',
        },
        { kind: 'subheading', text: 'Racines n-ièmes de l\'unité' },
        {
          kind: 'definition',
          label: 'Cas particulier z=1 (r=1, θ=0)',
          items: ['racines n-ièmes de 1 : $e^{2ik\\pi/n}$, pour $k=0,1,\\ldots,n-1$'],
        },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — racines quatrièmes et cubiques de l\'unité',
          blocks: [
            {
              kind: 'para',
              text:
                'Pour $n=4$ : les 4 racines quatrièmes de l\'unité sont $1, i, -1, -i$ — les 4 ' +
                'sommets d\'un carré. Pour $n=3$ : les 3 racines cubiques de l\'unité sont ' +
                '$1, e^{2i\\pi/3}, e^{4i\\pi/3}$ — un triangle équilatéral. Attention : $i$ ' +
                'et $-i$ sont des racines QUATRIÈMES, jamais cubiques !',
            },
          ],
        },
        {
          kind: 'astuce',
          label: 'La somme des racines n-ièmes de l\'unité vaut 0',
          text:
            'C\'est une identité classique, valable dès que $n\\ge2$ : géométriquement, leur ' +
            'isobarycentre est le centre du cercle, l\'origine $O$.',
        },
        {
          kind: 'exemple',
          badge: 'racines cubiques de −8',
          formula: 'Détermine les racines cubiques de $-8$, sous forme exponentielle puis algébrique.',
          steps: [
            { tag: 'forme exponentielle de −8', text: '$-8 = 8e^{i\\pi}$ : $r=8$, $\\theta=\\pi$' },
            {
              tag: 'appliquer la formule, n = 3',
              text:
                '$z_k = \\sqrt[3]{8}\\,e^{i(\\pi+2k\\pi)/3}$ : $z_0=2e^{i\\pi/3}$, $z_1=2e^{i\\pi}$, ' +
                '$z_2=2e^{5i\\pi/3}=2e^{-i\\pi/3}$',
            },
            {
              tag: 'forme algébrique',
              text: '$z_0=2\\left(\\dfrac{1}{2}+i\\dfrac{\\sqrt{3}}{2}\\right)=1+i\\sqrt{3}$, $z_1=-2$, $z_2=1-i\\sqrt{3}$',
            },
            {
              tag: 'contrôle par factorisation',
              text:
                '$z^3+8=(z+2)(z^2-2z+4)$ : la racine réelle $-2$, puis $z^2-2z+4=0$ ($\\Delta=-12$) ' +
                'donne $z=\\dfrac{2\\pm2i\\sqrt{3}}{2}=1\\pm i\\sqrt{3}$ — 3 racines pour un degré 3, ' +
                'comme l\'annonce le théorème fondamental (section 3)',
            },
          ],
          result: { tag: '3 racines — un triangle équilatéral', text: '$1+i\\sqrt{3}, \\quad -2, \\quad 1-i\\sqrt{3}$' },
        },
        {
          kind: 'atelier',
          tag: 'racines-niemes-widget',
          label: 'Manipule toi-même : n racines, un polygone régulier',
          caption:
            'Fais glisser n, r et θ. Le réglage de départ (n = 4, r = 1, θ = 0) reproduit ' +
            'les 4 racines quatrièmes de l\'unité citées plus haut : 1, i, −1, −i. Essaie ' +
            'les racines cubiques de −8 et de 8i, puis coche « Vérifier » : chaque racine ' +
            'élevée à la puissance n retombe sur z.',
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — pourquoi cette somme est nulle',
          blocks: [
            { kind: 'para', text: '$S = \\sum_{k=0}^{n-1} e^{2ik\\pi/n} = \\sum_{k=0}^{n-1} (e^{2i\\pi/n})^k$ — pose $\\omega=e^{2i\\pi/n}$ : chaque racine est une puissance de $\\omega$' },
            { kind: 'para', text: '$S = 1+\\omega+\\omega^2+\\ldots+\\omega^{n-1}$ — somme géométrique de raison $\\omega$, $n$ termes' },
            { kind: 'para', text: '$(\\omega-1)\\cdot S = \\omega^n - 1$ — identité de la somme géométrique : $(\\omega-1)(1+\\omega+\\ldots+\\omega^{n-1}) = \\omega^n-1$ (les termes intermédiaires se télescopent)' },
            {
              kind: 'para',
              text:
                'Or $\\omega^n = (e^{2i\\pi/n})^n = e^{2i\\pi} = 1$ — formule de Moivre, ' +
                'section 5, ou simplement un tour complet du cercle — donc $\\omega^n-1 = 0$. ' +
                'Comme $n\\ge2$, $\\omega=e^{2i\\pi/n}\\ne1$ (l\'angle $2\\pi/n$ n\'est pas un ' +
                'multiple de $2\\pi$), donc $\\omega-1\\ne0$ : tu peux diviser, et $S = ' +
                '0/(\\omega-1) = 0$.',
            },
          ],
        },
        {
          kind: 'entrainement',
          title: 'Racines n-ièmes d\'un nombre complexe',
          generatorId: '6gen39',
          description: ['Calcule les n racines n-ièmes d\'un nombre complexe, ou celles de l\'unité.'],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 39. Racines n-ièmes d\'un nombre complexe »',
        },
        {
          kind: 'methode',
          label: 'Polygone régulier de centre quelconque : sommets, côté, aire',
          items: [
            'Polygone régulier à $n$ sommets de centre $C$ (affixe $c$) et de sommet $Z_0=A$ (affixe $a$), ' +
              'numérotés dans le sens trigonométrique : on passe d\'un sommet au suivant par la rotation de ' +
              'centre $C$ et d\'angle $\\frac{2\\pi}{n}$. On fait tourner le vecteur $\\overrightarrow{CA}$ ' +
              '(affixe $a-c$), puis on ajoute $c$ : $z_k=c+(a-c)\\,e^{2ik\\pi/n}$, pour $k=0,1,\\ldots,n-1$.',
            'Polygone inscrit dans un cercle de centre $O$ et de rayon $r$, avec $z_k=z_0\\,e^{2ik\\pi/n}$ : ' +
              'le côté vaut $|z_1-z_0|=r\\,|e^{2i\\pi/n}-1|=2r\\sin\\frac{\\pi}{n}$ (factorise ' +
              '$e^{i\\pi/n}$ et utilise $e^{i\\alpha}-e^{-i\\alpha}=2i\\sin\\alpha$) ; l\'aire est celle de $n$ ' +
              'triangles isocèles de sommet $O$ : $\\mathcal{A}=\\frac{n}{2}\\,r^2\\sin\\frac{2\\pi}{n}$.',
            'Somme des affixes des sommets, avec $\\omega=e^{2i\\pi/n}$ : $z_0+\\cdots+z_{n-1}=nc+(a-c)\\,S$, où ' +
              '$S=1+\\omega+\\cdots+\\omega^{n-1}$ est la somme des racines n-ièmes de l\'unité, nulle : la somme ' +
              'des affixes des sommets vaut donc $nc$.',
          ],
        },
        {
          kind: 'entrainement',
          title: 'Polygones réguliers et racines n-ièmes',
          generatorId: '6gen97',
          description: [
            'Calcule les affixes exactes des sommets d\'un polygone régulier de centre C par une rotation, son côté 2r·sin(π⁄n), son périmètre et son aire, puis justifie que la somme des racines n-ièmes de l\'unité est nulle.',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 97. Polygones réguliers et racines n-ièmes »',
        },
      ],
    },
    {
      id: 'transformationsplan',
      number: 7,
      title: 'Transformations du plan',
      kicker: 'translation, rotation, homothétie, similitude',
      titreCourt: 'Transformations du plan',
      partie: 'Géométrie avec les complexes',
      essentiel: [
        'Translation : $z\' = z+b$. Rotation de centre $\\Omega(z_0)$ et d\'angle θ : $z\' = e^{i\\theta}(z-z_0)+z_0$. Homothétie de rapport k réel : $z\' = k(z-z_0)+z_0$.',
        'Similitude $z\' = az+b$ ($a \\neq 0$) : angle $\\arg(a)$, rapport $|a|$ et, si $a \\neq 1$, centre $z_0 = \\dfrac{b}{1-a}$.',
        'Multiplier par i, c\'est tourner d\'un quart de tour autour de O.',
      ],
      enTroisPhrases: [
        'Les complexes décrivent les transformations du plan : translation, rotation, homothétie.',
        'Rotation de centre $z_0$ et d\'angle $\\theta$ : $z\' = e^{i\\theta}(z-z_0)+z_0$.',
        'Multiplier par $i$, c\'est tourner d\'un quart de tour autour de O.',
      ],
      cartes: [
        { question: 'Nature de $z\' = (1+i)z + 2$ ?', reponse: 'Similitude de centre $\\Omega(2i)$, d\'angle $\\dfrac{\\pi}{4}$ et de rapport $\\sqrt{2}$.' },
        { question: '$z\' = -z$ : quelle transformation ?', reponse: 'La symétrie centrale de centre O, rotation d\'angle π.' },
        { question: 'Rotation de centre $A(1)$ et d\'angle $\\dfrac{\\pi}{2}$ ?', reponse: '$z\' = i(z-1)+1 = iz+1-i$.' },
        { question: 'À quelle condition $z\' = az+b$ est-elle une rotation ?', reponse: '$|a| = 1$ et $a \\neq 1$.' },
      ],
      blocks: [
        { kind: 'video', title: 'Transformations du plan : translation, rotation, homothétie, similitude', youtubeId: 'C9EqFs1JjSA' },
        {
          kind: 'intuition',
          label: 'Une idée déjà familière : tourner, agrandir, glisser',
          text:
            'Translation, rotation, homothétie : tu connais déjà ces trois transformations ' +
            'depuis la géométrie. Ce qui change ici, c\'est l\'outil — au lieu de manipuler ' +
            'des coordonnées, UNE SEULE multiplication (ou addition) complexe suffit à décrire ' +
            'chacune d\'elles. Multiplier par un nombre de module 1, c\'est tourner ; ' +
            'multiplier par un réel, c\'est agrandir ou réduire ; additionner un complexe, ' +
            'c\'est glisser. Les nombres complexes ne sont pas là pour compliquer la ' +
            'géométrie — ils la rendent plus rapide à calculer.',
        },
        {
          kind: 'definition',
          label: 'Trois transformations de base',
          items: [
            '**Translation** de vecteur d\'affixe $b$ : $z\' = z+b$.',
            '**Rotation** de centre $\\Omega$ (affixe $z_0$) et d\'angle $\\theta$ : $z\' = ' +
              'e^{i\\theta}(z-z_0)+z_0$.',
            '**Homothétie** de centre $\\Omega$ et de rapport $k$ RÉEL : $z\' = k(z-z_0)+z_0$.',
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'complexPlane',
            xMin: -1,
            xMax: 5,
            yMin: -1,
            yMax: 3,
            polygon: { points: [{ x: 1, y: 1 }, { x: 0, y: 0 }, { x: 3, y: 1 }, { x: 4, y: 2 }], tone: 'faint' },
            points: [
              { x: 1, y: 1, label: 'M(z)', tone: 'accent', labelPos: 'left' },
              { x: 0, y: 0, label: 'O', tone: 'ink', labelPos: 'below' },
              { x: 3, y: 1, label: 'A(c)', tone: 'good', labelPos: 'below' },
              { x: 4, y: 2, label: 'P(z+c)', tone: 'accent', labelPos: 'right' },
            ],
            vectors: [
              { from: { x: 0, y: 0 }, to: { x: 3, y: 1 }, tone: 'good' },
              { from: { x: 1, y: 1 }, to: { x: 4, y: 2 }, tone: 'accent', dashed: true },
            ],
            caption:
              "Addition $z+c$ = translation de vecteur d'affixe $c$ : $P$ est le 4e sommet du " +
              'parallélogramme $MOAP$.',
          },
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — l\'addition correspond à une translation',
          blocks: [
            { kind: 'para', text: '$M(z),\\ z=x+yi \\qquad A(c),\\ c=a+bi \\qquad P(z+c)$ — nomme les 3 points par leurs affixes' },
            { kind: 'para', text: '$z+c = (x+a)+(y+b)i$ — développe l\'affixe de $P$, partie réelle + partie imaginaire' },
            { kind: 'para', text: 'affixe de $\\vec{MP}$ = affixe($P$) − affixe($M$) = $(z+c) - z = c$ — rappel : l\'affixe d\'un vecteur $\\vec{UV}$ est affixe($V$)−affixe($U$) (section 2)' },
            { kind: 'para', text: 'affixe de $\\vec{OA}$ = affixe($A$) − affixe($O$) = $c - 0 = c$ — même calcul pour le vecteur de référence $\\vec{OA}$' },
            {
              kind: 'para',
              text:
                '$\\vec{MP}$ et $\\vec{OA}$ ont donc TOUJOURS la même affixe $c$, quel que soit ' +
                'le point $M$ de départ — ils sont donc toujours égaux comme vecteurs (même ' +
                'direction, même sens, même longueur). Deux vecteurs égaux, c\'est exactement ' +
                'dire que $P$ est l\'image de $M$ par la translation de vecteur $\\vec{OA}$ : ' +
                'c\'est la définition même d\'une translation. Comme ça vaut pour tout $M$, la ' +
                'transformation $z\\mapsto z+c$ tout entière EST cette translation.',
            },
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'complexPlane',
            xMin: -1,
            xMax: 5,
            yMin: -1,
            yMax: 3,
            points: [
              { x: 1, y: 1, label: 'Ω', tone: 'ink', labelPos: 'below' },
              { x: 3.5, y: 1, label: 'M', tone: 'accent', labelPos: 'right' },
              { x: 1 + 2.5 * Math.cos((50 * PI) / 180), y: 1 + 2.5 * Math.sin((50 * PI) / 180), label: 'M′', tone: 'good', labelPos: 'above' },
            ],
            vectors: [
              { from: { x: 1, y: 1 }, to: { x: 3.5, y: 1 }, tone: 'accent' },
              { from: { x: 1, y: 1 }, to: { x: 1 + 2.5 * Math.cos((50 * PI) / 180), y: 1 + 2.5 * Math.sin((50 * PI) / 180) }, tone: 'good' },
            ],
            angleArcs: [{ cx: 1, cy: 1, fromDeg: 0, toDeg: 50, radiusPx: 20, label: 'θ', tone: 'accent' }],
            caption: 'Rotation de centre $\\Omega$ et d\'angle $\\theta$ : on ramène le centre à l\'origine, on tourne, on translate de retour.',
          },
        },
        {
          kind: 'piege',
          text:
            'Dans la formule de rotation, c\'est $(z-z_0)$ qu\'il faut utiliser, jamais ' +
            '$(z_0-z)$ ! Inverser l\'ordre revient à ajouter $\\pi$ à l\'angle appliqué. Le ' +
            'multiplicateur $e^{i\\theta}$ a toujours pour module 1 : une rotation conserve ' +
            'les distances.',
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — pourquoi multiplier par un complexe combine rotation et homothétie',
          blocks: [
            { kind: 'para', text: 'Cas $z_0=0$ (centre $O$) : $z = \\rho(\\cos\\theta+i\\sin\\theta), \\ c = r(\\cos\\alpha+i\\sin\\alpha)$ — écris $z$ et le multiplicateur $c$ sous forme trigonométrique' },
            { kind: 'para', text: '$zc = r\\rho[\\cos(\\theta+\\alpha)+i\\sin(\\theta+\\alpha)]$ — formule du produit (section 4)' },
            {
              kind: 'para',
              text:
                'Le point d\'affixe $zc$ a donc pour module $r\\rho$ (celui de $z$, multiplié ' +
                'par $r=|c|$) et pour argument $\\theta+\\alpha$ (celui de $z$, augmenté de ' +
                '$\\alpha=\\arg(c)$). Ajouter $\\alpha$ à l\'argument SANS toucher au module, ' +
                'c\'est une rotation de centre $O$ et d\'angle $\\alpha$ ; multiplier ensuite ' +
                'le module par $r$ SANS toucher à l\'argument, c\'est une homothétie de ' +
                'centre $O$ et de rapport $r$. Les deux effets se produisent en même temps ' +
                'dans $zc$ : c\'est bien la composée des deux.',
            },
            { kind: 'para', text: 'Cas général (centre $\\Omega$ d\'affixe $z_0$) : $z\'-z_0 = c(z-z_0)$ — applique le cas $z_0=0$ ci-dessus au vecteur $\\vec{\\Omega M}$, d\'affixe $z-z_0$' },
            {
              kind: 'para',
              text:
                'Le vecteur $\\vec{\\Omega M}$ subit la rotation+homothétie de centre $O$ ' +
                'tout juste démontrée (tout vecteur peut se traiter comme si son origine ' +
                'était $O$) : il devient $\\vec{\\Omega M\'}$, d\'affixe $c(z-z_0)$. Il ne ' +
                'reste qu\'à retranslater l\'origine en $\\Omega$ (translation, ci-dessus) ' +
                'pour obtenir $z\' = z_0 + c(z-z_0)$ : exactement la formule annoncée en tête ' +
                'de section, avec $c=e^{i\\theta}$ pour une rotation pure, ou $c=k$ réel pour ' +
                'une homothétie pure.',
            },
          ],
        },
        {
          kind: 'astuce',
          label: 'Deux cas particuliers utiles',
          text:
            '$z\'=iz$ : comme $i=e^{i\\pi/2}$, c\'est la rotation de centre $O$ et d\'angle ' +
            '$\\pi/2$ (module 1 : pas d\'homothétie). $z\'=i^2z=-z$ : deux rotations de ' +
            '$\\pi/2$ composées, donc une rotation de $\\pi$ — c\'est la symétrie centrale de ' +
            'centre $O$ : $M$ et $M\'$ alignés avec $O$, à égale distance de part et d\'autre.',
        },
        {
          kind: 'atelier',
          tag: 'transformation-az-b-widget',
          label: 'Manipule toi-même : classer et composer z′ = az + b',
          caption:
            'Fais glisser |a|, arg(a), Re(b), Im(b). Le réglage de départ (|a| = 1, arg(a) ' +
            '= 90°, b = 0) reproduit le cas z′ = iz de l\'astuce ci-dessus : rotation de ' +
            'centre $O$ et d\'angle $\\dfrac{\\pi}{2}$. Fais glisser M pour voir son image M′, le centre Ω, ' +
            'l\'angle et le rapport ; le mode « Composer » montre que l\'ordre compte quand ' +
            'les centres diffèrent.',
        },
        {
          kind: 'definition',
          label: 'Similitude directe',
          items: [
            'Une similitude directe s\'écrit $z\' = az+b$, avec $a$ un complexe NON NUL. En ' +
              'écrivant $a = |a|e^{i\\theta}$, tu vois qu\'elle combine une rotation d\'angle ' +
              '$\\theta = \\arg(a)$ et une homothétie de rapport $|a|$, de même centre.',
            '$|a|$ = rapport d\'agrandissement $\\qquad \\arg(a)$ = angle de rotation',
          ],
        },
        {
          kind: 'featureTable',
          headers: ['Transformation', 'Condition sur a (dans z′=az+b)'],
          rows: [
            ['Translation', '$a=1$'],
            ['Rotation', '$|a|=1,\\ a\\ne1$'],
            ['Homothétie', '$a$ réel, $a\\ne0$, $a\\ne1$'],
            ['Similitude générale', '$a$ complexe quelconque, $a\\ne0$'],
          ],
        },
        {
          kind: 'methode',
          label: 'Retrouver le centre d\'une transformation',
          items: ['Pour $a\\ne1$, le centre $\\Omega$ est l\'unique point FIXE de la transformation : résous $z_0=az_0+b$, ce qui donne $z_0 = \\dfrac{b}{1-a}$.'],
        },
        {
          kind: 'astuce',
          label: 'Composer, c\'est multiplier les multiplicateurs',
          text:
            'Deux transformations de MÊME centre $\\Omega$ (multiplicateurs $a$ et $k$) ' +
            'commutent toujours : leur composée a pour multiplicateur $ak=ka$, puisque la ' +
            'multiplication complexe est commutative. En revanche, une rotation et une ' +
            'translation ne commutent PAS en général — l\'ordre de composition compte.',
        },
        {
          kind: 'exemple',
          badge: 'composer deux rotations de centres différents',
          formula:
            '$r_1$ est la rotation de centre $O$ et d\'angle $\\dfrac{\\pi}{2}$, $r_2$ celle de centre ' +
            '$A(1)$ et d\'angle $\\dfrac{\\pi}{2}$. Détermine $r_2\\circ r_1$ et $r_1\\circ r_2$.',
          steps: [
            { tag: 'écritures complexes', text: '$r_1 : z\' = iz \\qquad r_2 : z\' = i(z-1)+1 = iz+1-i$' },
            {
              tag: 'r₂ ∘ r₁ : d\'abord r₁',
              text:
                '$z\'\' = i(iz)+1-i = -z+1-i$ : multiplicateur $-1=e^{i\\pi}$, rotation d\'angle ' +
                '$\\dfrac{\\pi}{2}+\\dfrac{\\pi}{2}=\\pi$, de centre $\\dfrac{1-i}{1-(-1)}=\\dfrac{1-i}{2}$',
            },
            {
              tag: 'r₁ ∘ r₂ : d\'abord r₂',
              text: '$z\'\' = i(iz+1-i) = -z+1+i$ : même angle $\\pi$, mais centre $\\dfrac{1+i}{2}$',
            },
          ],
          result: {
            tag: 'à retenir',
            text:
              'Les angles s\'additionnent (multiplicateur $e^{i\\theta_1}e^{i\\theta_2}$) : la composée ' +
              'est une rotation d\'angle $\\theta_1+\\theta_2$ si cet angle n\'est pas un multiple de ' +
              '$2\\pi$, une translation sinon — mais son centre dépend de l\'ordre.',
          },
        },
        {
          kind: 'application',
          titre: 'Faire tourner un objet dans un jeu vidéo ou un bras robotisé',
          illustrations: [
            {
              kind: 'complexPlane',
              xMin: -0.6,
              xMax: 2.6,
              yMin: -0.6,
              yMax: 2.6,
              vectors: [
                { from: { x: 0, y: 0 }, to: { x: 2.2, y: 0 }, tone: 'accent' },
                { from: { x: 0, y: 0 }, to: { x: 0, y: 2.2 }, tone: 'good' },
              ],
              points: [
                { x: 2.2, y: 0, label: 'z', tone: 'accent', labelPos: 'below' },
                { x: 2.125, y: 0.569, tone: 'ink' },
                { x: 1.905, y: 1.1, tone: 'ink' },
                { x: 1.556, y: 1.556, tone: 'ink' },
                { x: 1.1, y: 1.905, tone: 'ink' },
                { x: 0.569, y: 2.125, tone: 'ink' },
                { x: 0, y: 2.2, label: 'après n images', tone: 'good', labelPos: 'above' },
              ],
              angleArcs: [
                { cx: 0, cy: 0, fromDeg: 0, toDeg: 90, radiusPx: 220 },
                { cx: 0, cy: 0, fromDeg: 0, toDeg: 15, radiusPx: 22, label: 'θ', tone: 'accent' },
                { cx: 0, cy: 0, fromDeg: 0, toDeg: 90, radiusPx: 60, label: 'nθ', tone: 'good' },
              ],
              caption:
                'Multiplier z par $e^{i\\theta}$ fait pivoter le point de θ sur le cercle de ' +
                'rayon |z| (ici 6 petits pas de 15°, un par image affichée). Par la formule de ' +
                'Moivre, ces 6 petites rotations équivalent à UNE seule rotation de 6θ = 90°.',
            },
            {
              kind: 'complexPlane',
              xMin: -0.4,
              xMax: 1.9,
              yMin: -0.3,
              yMax: 2.4,
              vectors: [
                { from: { x: 0, y: 0 }, to: { x: 1.229, y: 0.86 }, tone: 'accent' },
                { from: { x: 1.229, y: 0.86 }, to: { x: 1.229, y: 2.06 }, tone: 'good' },
              ],
              points: [
                { x: 1.229, y: 0.86, label: 'articulation', tone: 'accent', labelPos: 'right' },
                { x: 1.229, y: 2.06, label: 'pince', tone: 'good', labelPos: 'above' },
              ],
              angleArcs: [
                { cx: 0, cy: 0, fromDeg: 0, toDeg: 35, radiusPx: 24, label: 'θ₁', tone: 'accent' },
                { cx: 1.229, cy: 0.86, fromDeg: 35, toDeg: 90, radiusPx: 22, label: 'θ₂', tone: 'good' },
              ],
              caption:
                "Un bras à 2 articulations compose 2 rotations : le premier segment tourne de " +
                "θ₁ depuis l'origine (orange), le second tourne de θ₂ EN PLUS depuis le bout du " +
                'premier (vert) — la position finale de la pince est le résultat des deux ' +
                'multiplications par un nombre complexe de module 1, appliquées l\'une après ' +
                "l'autre.",
            },
          ],
          text:
            "Dans un moteur de jeu vidéo en 2D ou pour commander un bras robotisé, faire " +
            'pivoter un objet revient exactement à la rotation que tu viens de voir : on ' +
            'représente sa position par un nombre complexe $z$, et on le multiplie par ' +
            "$e^{i\\theta}$ pour le faire tourner de l'angle $\\theta$ voulu. Comme " +
            "$|e^{i\\theta}|=1$, cette multiplication ne change jamais la distance au centre " +
            "de rotation — seul l'argument change, exactement la définition d'une rotation " +
            'donnée plus haut. Un moteur de jeu répète cette opération à chaque image ' +
            'affichée, avec un tout petit $\\theta$ à chaque fois : par la formule de Moivre, ' +
            '$n$ petites rotations d\'angle $\\theta$ équivalent à une seule rotation d\'angle ' +
            '$n\\theta$, ce qui garantit une animation fluide et prévisible. Un bras robotisé ' +
            'articulé fonctionne sur le même principe : la position de sa pince se calcule en ' +
            'composant, articulation par articulation, une suite de rotations — chacune une ' +
            'simple multiplication par un nombre complexe de module 1.',
          domaines: ['Informatique', 'Robotique', 'Jeux vidéo'],
        },
        {
          kind: 'exemple',
          badge: 'classer une transformation z′ = az + b',
          formula: 'Détermine la nature, le centre, l\'angle et le rapport de la transformation $z\' = (1+i)z + 2$.',
          steps: [
            { tag: 'lire a et b', text: '$a = 1+i$ et $b = 2$ : $a \\neq 1$, a n\'est pas réel et $|a| = \\sqrt{2} \\neq 1$ : c\'est une similitude (rotation ET homothétie)' },
            { tag: 'centre — point fixe', text: '$z_0 = \\dfrac{b}{1-a} = \\dfrac{2}{-i} = \\dfrac{2i}{-i \\cdot i} = 2i$' },
            { tag: 'angle et rapport', text: '$\\arg(a) = \\arg(1+i) = \\dfrac{\\pi}{4}$ ; $|a| = \\sqrt{2}$' },
          ],
          result: { tag: 'résultat', text: 'similitude de centre $\\Omega(2i)$, d\'angle $\\dfrac{\\pi}{4}$ et de rapport $\\sqrt{2}$ : $z\' - 2i = \\sqrt{2}\\,e^{i\\pi/4}(z - 2i)$' },
        },
        {
          kind: 'entrainement',
          title: 'Transformations du plan via les nombres complexes',
          generatorId: '6gen40',
          description: ['Écris une translation, une rotation, une homothétie ou une similitude sous forme complexe — ou, à partir de z′ = az + b, retrouve le type de la transformation, son centre, son angle et son rapport.'],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 40. Transformations du plan via les nombres complexes »',
        },
        {
          kind: 'featureTable',
          caption:
            'Lire une opération sur le quadrillage : point obtenu à partir de M(a ; b), d\'affixe z = a + bi ' +
            '(w = c + di est l\'affixe d\'un point B). Module et argument : section 4.',
          headers: ['Opération', 'Point obtenu', 'Transformation du plan'],
          rows: [
            ['$\\bar{z}$', '$(a\\,;-b)$', 'symétrie orthogonale d\'axe réel'],
            ['$-z$', '$(-a\\,;-b)$', 'symétrie centrale de centre O'],
            ['$-\\bar{z}$', '$(-a\\,;b)$', 'symétrie orthogonale d\'axe imaginaire'],
            ['$iz$', '$(-b\\,;a)$', 'rotation de centre O et d\'angle $\\frac{\\pi}{2}$'],
            ['$2z$', '$(2a\\,;2b)$', 'homothétie de centre O et de rapport 2'],
            ['$z+w$', '$(a+c\\,;b+d)$', 'translation de vecteur $\\overrightarrow{OB}$'],
            ['$z-w$', '$(a-c\\,;b-d)$', 'translation de vecteur $\\overrightarrow{BO}$'],
          ],
        },
        {
          kind: 'entrainement',
          title: 'Lire et placer dans le plan complexe',
          generatorId: '6gen95',
          description: ['Lis l\'affixe d\'un ou deux points sur le quadrillage, place au doigt les points d\'affixes z̄, −z, −z̄, iz, 2z, z + w ou z − w, associe chaque opération à sa transformation (symétrie, rotation, translation, homothétie), puis lis le module et un argument d\'un point.'],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 95. Lire et placer dans le plan complexe »',
        },
      ],
    },
    {
      id: 'trianglescomplexes',
      number: 8,
      title: 'Propriétés géométriques de triangles',
      kicker: 'alignement, orthogonalité, isocèle, rectangle, équilatéral',
      titreCourt: 'Triangles et affixes',
      partie: 'Géométrie avec les complexes',
      essentiel: [
        '$(\\overrightarrow{AB},\\overrightarrow{AC}) = \\arg\\left(\\dfrac{z_C-z_A}{z_B-z_A}\\right)$, et le module de ce rapport vaut $\\dfrac{AC}{AB}$.',
        'Rapport **réel** : alignement ; rapport **imaginaire pur** : orthogonalité.',
        'Isocèle en A : $|z_B-z_A| = |z_C-z_A|$. Isocèle rectangle : rapport $i$ ou $-i$. Équilatéral : rapport $e^{i\\pi/3}$ ou $e^{-i\\pi/3}$.',
      ],
      enTroisPhrases: [
        'On étudie la forme d\'un triangle avec les affixes de ses sommets.',
        'Regarde le rapport $\\dfrac{z_C-z_A}{z_B-z_A}$ : son argument est l\'angle en A.',
        'Rapport **réel** : points alignés ; rapport **imaginaire pur** : angle droit en A.',
      ],
      cartes: [
        { question: '$A(1)$, $B(3)$ et $C(2+i\\sqrt{3})$ : nature du triangle ABC ?', reponse: '$\\dfrac{z_C-z_A}{z_B-z_A} = \\dfrac{1+i\\sqrt{3}}{2} = e^{i\\pi/3}$ : équilatéral.' },
        { question: '$\\dfrac{z_C-z_A}{z_B-z_A}$ est imaginaire pur : que conclure ?', reponse: 'ABC est rectangle en A.' },
        { question: '$\\dfrac{z_C-z_A}{z_B-z_A} = i$ : que conclure ?', reponse: 'ABC est isocèle rectangle en A.' },
        { question: 'Comment construire F pour que OBF soit équilatéral ?', reponse: '$F = B\\cdot e^{i\\pi/3}$ : la rotation de centre O et d\'angle $\\dfrac{\\pi}{3}$.' },
      ],
      blocks: [
        { kind: 'video', title: 'Propriétés géométriques de triangles', youtubeId: 'ajlCdHMn4No' },
        {
          kind: 'definition',
          label: 'Critères par un rapport d\'affixes',
          items: [
            '**Angle orienté** : pour des points $A,B,C$ distincts, ' +
              '$(\\overrightarrow{AB},\\overrightarrow{AC}) = \\arg\\left(\\dfrac{z_C-z_A}{z_B-z_A}\\right)$ ' +
              '(à $2\\pi$ près), et $\\left|\\dfrac{z_C-z_A}{z_B-z_A}\\right| = \\dfrac{AC}{AB}$.',
            'Les critères ci-dessous en sont des cas particuliers — argument $0$ ou $\\pi$ (rapport ' +
              'réel), argument $\\pm\\dfrac{\\pi}{2}$ (rapport imaginaire pur). Pour des vecteurs ' +
              'non nuls d\'affixes $z_U, z_V$ :',
          ],
        },
        {
          kind: 'featureTable',
          headers: ['Rapport', 'Signifie'],
          rows: [
            ['$\\dfrac{z_C-z_A}{z_B-z_A}$ réel', '$A,B,C$ alignés'],
            ['$\\dfrac{z_V}{z_U}$ réel', 'vecteurs colinéaires (parallèles)'],
            ['$\\dfrac{z_V}{z_U}$ imaginaire pur', 'vecteurs orthogonaux'],
          ],
        },
        {
          kind: 'piege',
          text:
            'Un rapport RÉEL signale un alignement (ou une colinéarité), un rapport ' +
            'IMAGINAIRE PUR signale une orthogonalité — les deux se confondent facilement, ' +
            'fais bien attention !',
        },
        {
          kind: 'methode',
          label: 'Triangle isocèle, rectangle, isocèle rectangle, équilatéral',
          items: [
            '$ABC$ est isocèle en $A$ ⟺ $|z_B-z_A| = |z_C-z_A|$ — égalité des MODULES, jamais ' +
              'des complexes eux-mêmes ! (ça forcerait $B=C$).',
            '$ABC$ est rectangle en $A$ ⟺ $\\dfrac{z_B-z_A}{z_C-z_A}$ imaginaire pur ' +
              '(orthogonalité de $AB$ et $AC$).',
            '$ABC$ est isocèle rectangle en $A$ ⟺ $\\dfrac{z_C-z_A}{z_B-z_A} = i$ ou $-i$ : le ' +
              'module 1 donne $AC=AB$, l\'argument $\\pm\\dfrac{\\pi}{2}$ donne l\'angle droit en $A$.',
            '$ABC$ est équilatéral ⟺ $\\dfrac{z_C-z_A}{z_B-z_A} = e^{i\\pi/3}$ ou $e^{-i\\pi/3}$ : ' +
              'module 1 ($AC=AB$) et angle $\\pm\\dfrac{\\pi}{3}$ en $A$ — un triangle isocèle dont ' +
              'l\'angle au sommet vaut $\\dfrac{\\pi}{3}$ a ses trois angles égaux.',
          ],
        },
        {
          kind: 'atelier',
          tag: 'triangle-rapport-affixes-widget',
          label: 'Manipule toi-même : le triangle et son rapport d\'affixes',
          caption:
            'Fais glisser A, B et C : le quotient $q = \\dfrac{z_C - z_A}{z_B - z_A}$ s\'affiche comme ' +
            'un point. $q$ réel : points alignés ; $q$ imaginaire pur : rectangle en A ; ' +
            '$|q| = 1$ : isocèle en A ; $q = i$ ou $-i$ : isocèle rectangle ; $q = e^{i\\pi/3}$ ou $e^{-i\\pi/3}$ ' +
            ': équilatéral. Les aimants t\'aident à atteindre ces cas exacts.',
        },
        {
          kind: 'exemple',
          badge: 'reconnaître un triangle équilatéral',
          formula:
            'Soit $A(1)$, $B(3)$ et $C(2+i\\sqrt{3})$. Calcule $\\dfrac{z_C-z_A}{z_B-z_A}$ et déduis-en ' +
            'l\'angle orienté $(\\overrightarrow{AB},\\overrightarrow{AC})$ et la nature du triangle $ABC$.',
          steps: [
            { tag: 'différences d\'affixes', text: '$z_C-z_A = 1+i\\sqrt{3}$ et $z_B-z_A = 2$' },
            {
              tag: 'rapport sous forme exponentielle',
              text: '$\\dfrac{1+i\\sqrt{3}}{2} = \\dfrac{1}{2}+i\\dfrac{\\sqrt{3}}{2} = \\cos\\dfrac{\\pi}{3}+i\\sin\\dfrac{\\pi}{3} = e^{i\\pi/3}$',
            },
            {
              tag: 'lire module et argument',
              text: 'module 1 : $AC=AB$ ; argument $\\dfrac{\\pi}{3}$ : $(\\overrightarrow{AB},\\overrightarrow{AC})=\\dfrac{\\pi}{3}$',
            },
          ],
          result: { tag: 'conclusion', text: '$ABC$ est équilatéral (de côté $AB=2$)' },
        },
        { kind: 'subheading', text: 'Construire un triangle équilatéral par rotation' },
        {
          kind: 'illustration',
          illustration: {
            kind: 'complexPlane',
            xMin: -1,
            xMax: 3,
            yMin: -1,
            yMax: 3,
            polygon: { points: [{ x: 0, y: 0 }, { x: 2, y: 0 }, { x: 2 * Math.cos(PI / 3), y: 2 * Math.sin(PI / 3) }], tone: 'faint' },
            points: [
              { x: 0, y: 0, label: 'O', tone: 'ink', labelPos: 'below' },
              { x: 2, y: 0, label: 'B', tone: 'accent', labelPos: 'below' },
              { x: 2 * Math.cos(PI / 3), y: 2 * Math.sin(PI / 3), label: 'F', tone: 'good', labelPos: 'above' },
            ],
            vectors: [
              { from: { x: 0, y: 0 }, to: { x: 2, y: 0 }, tone: 'accent', tick: true },
              { from: { x: 0, y: 0 }, to: { x: 2 * Math.cos(PI / 3), y: 2 * Math.sin(PI / 3) }, tone: 'good', tick: true },
              { from: { x: 2, y: 0 }, to: { x: 2 * Math.cos(PI / 3), y: 2 * Math.sin(PI / 3) }, tone: 'bad', tick: true },
            ],
            angleArcs: [{ cx: 0, cy: 0, fromDeg: 0, toDeg: 60, radiusPx: 24, label: 'π⁄3', tone: 'accent' }],
            caption: '$OBF$ est équilatéral pour tout $B\\ne O$, avec $F=B\\cdot e^{i\\pi/3}$.',
          },
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — le triangle OBF est équilatéral',
          blocks: [
            { kind: 'para', text: '$F = B\\cdot e^{i\\pi/3}$ — définition de $F$ : l\'image de $B$ par la rotation de centre $O$ et d\'angle $\\pi/3$' },
            { kind: 'para', text: '$OF = |F-0| = |B\\cdot e^{i\\pi/3}| = |B|\\cdot|e^{i\\pi/3}| = |B| = OB$ — module d\'un produit = produit des modules (section 4), et $|e^{i\\pi/3}|=1$' },
            { kind: 'para', text: 'Premier côté déjà acquis : une rotation conserve les distances au centre, donc $OF=OB$ — c\'était prévisible sans calcul, mais le calcul confirme la valeur commune.' },
            { kind: 'para', text: '$BF = |F-B| = |B\\cdot e^{i\\pi/3} - B| = |B|\\cdot|e^{i\\pi/3}-1|$ — mets $B$ en évidence, puis module d\'un produit = produit des modules' },
            { kind: 'para', text: 'Reste à évaluer $|e^{i\\pi/3}-1|$. Méthode générale, pour tout angle $\\theta$ : factorise par $e^{i\\theta/2}$.' },
            { kind: 'para', text: '$e^{i\\theta}-1 = e^{i\\theta/2}(e^{i\\theta/2}-e^{-i\\theta/2})$ — mise en évidence de $e^{i\\theta/2}$ (vérifiable en redéveloppant)' },
            { kind: 'para', text: '$e^{i\\theta/2}-e^{-i\\theta/2} = [\\cos(\\theta/2)+i\\sin(\\theta/2)] - [\\cos(\\theta/2)-i\\sin(\\theta/2)] = 2i\\sin(\\theta/2)$ — formule d\'Euler sur chaque terme, puis $\\cos(-x)=\\cos x$ et $\\sin(-x)=-\\sin x$' },
            {
              kind: 'para',
              text:
                'Donc $e^{i\\theta}-1 = 2i\\cdot e^{i\\theta/2}\\cdot\\sin(\\theta/2)$, un ' +
                'produit de trois facteurs dont tu connais chaque module : $|2i|=2$, ' +
                '$|e^{i\\theta/2}|=1$, et $\\sin(\\theta/2)$ est ici un réel. D\'où ' +
                '$|e^{i\\theta}-1| = 2|\\sin(\\theta/2)|$. Pour $\\theta=\\pi/3\\in]0;2\\pi[$, ' +
                '$\\sin(\\theta/2)=\\sin(\\pi/6)=1/2>0$, donc $|e^{i\\pi/3}-1| = 2\\times(1/2) = 1$.',
            },
            { kind: 'para', text: 'Conclusion : $BF = |B|\\times1 = |B| = OB = OF$ — les 3 côtés du triangle $OBF$ sont égaux, il est bien équilatéral, et ça marche pour n\'importe quel $B\\ne O$ de départ.' },
          ],
        },
        {
          kind: 'astuce',
          label: 'Loi des cosinus depuis les affixes',
          text:
            'Une fois les 3 longueurs d\'un triangle obtenues comme modules de différences ' +
            'd\'affixes, la loi des cosinus te permet de retrouver un angle — sans garantie ' +
            'que cet angle soit remarquable, même avec des côtés entiers (le seul type ' +
            'd\'exercice de ce chapitre vérifié par tolérance décimale plutôt que par égalité ' +
            'exacte).',
        },
        {
          kind: 'entrainement',
          title: 'Propriétés géométriques de triangles',
          generatorId: '6gen41',
          description: ['Montre que des points sont alignés ou que des vecteurs sont orthogonaux grâce à un rapport d\'affixes, et reconnais la nature d\'un triangle (isocèle, rectangle, isocèle rectangle, équilatéral ou quelconque) à partir des affixes de ses sommets.'],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 41. Propriétés géométriques de triangles »',
        },
      ],
    },
    {
      id: 'problemesavances',
      number: 9,
      title: 'Nombres complexes : problèmes avancés',
      kicker: 'zⁿ réel/positif, lieux géométriques, transformations avancées',
      titreCourt: 'Problèmes avancés',
      partie: 'Géométrie avec les complexes',
      essentiel: [
        '$z^n$ réel ⟺ $n\\theta \\equiv 0 \\pmod{\\pi}$ ; $z^n$ réel **positif** ⟺ $n\\theta \\equiv 0 \\pmod{2\\pi}$.',
        '$|z-a| = k$ : cercle de centre A ; $|z-a| = |z-b|$ : médiatrice de [AB] ; $\\arg(z-a) \\equiv \\theta_0 \\pmod{2\\pi}$ : demi-droite. Une inégalité décrit une région, de frontière le lieu correspondant.',
        '$|z+w| \\le |z|+|w|$ : le module d\'une somme n\'est pas la somme des modules. En électricité, $j^2=-1$ et $Z_C = \\dfrac{1}{jC\\omega} = -\\dfrac{j}{C\\omega}$.',
      ],
      enTroisPhrases: [
        'On résout des problèmes plus riches avec les modules et les arguments.',
        '$|z-a| = k$ décrit un cercle de centre A ; $|z-a| = |z-b|$, la médiatrice de [AB].',
        'Piège : le module d\'une somme n\'est pas la somme des modules.',
      ],
      cartes: [
        { question: '$z = e^{i\\theta}$, $\\theta\\in[0;2\\pi[$ : quand $z^3$ est-il réel positif ?', reponse: '$3\\theta = 2k\\pi$ : $\\theta \\in \\{0,\\ 2\\pi/3,\\ 4\\pi/3\\}$.' },
        { question: 'Lieu des points tels que $|z-1| = |z+i|$ ?', reponse: 'La médiatrice de [AB], avec $A(1)$ et $B(-i)$ : la droite $y=-x$.' },
        { question: '$|3+4i|$ vaut-il $|3|+|4i|$ ?', reponse: 'Non : $|3+4i| = 5$, alors que $|3|+|4i| = 7$.' },
        { question: 'Circuit RLC série : $Z = 40+30j$ sous 230 V. Module et intensité ?', reponse: '$|Z| = 50$ Ω et $I = \\dfrac{230}{50} = 4{,}6$ A.' },
      ],
      utilise: [
        { cible: '6e-6h/fonctions-reciproques-cyclometriques#cyclometriques', poids: 'utile', rappel: 'arcsin : $[-1 ; 1] \\to [-\\pi/2 ; \\pi/2]$ ; arccos : $[-1 ; 1] \\to [0 ; \\pi]$ ; arctan : $\\mathbb{R} \\to \\; ]-\\pi/2 ; \\pi/2[$. arcsin(x) est l\'**unique** angle de son image dont le sinus vaut x.' },
      ],
      blocks: [
        { kind: 'video', title: 'Problèmes avancés et synthèse du chapitre', youtubeId: 'QEzQJzT83TQ' },
        {
          kind: 'definition',
          label: 'Quand zⁿ est-il réel ? réel positif ?',
          items: [
            'Pour $z=re^{i\\theta}$ non nul ($r>0$), $z^n = r^ne^{in\\theta}$ :',
            '$z^n$ réel ⟺ $n\\theta \\equiv 0 \\pmod{\\pi}$ ⟺ $\\theta \\equiv 0 \\ [\\pi/n]$',
            '$z^n$ réel POSITIF ⟺ $n\\theta \\equiv 0 \\pmod{2\\pi}$ ⟺ $\\theta \\equiv 0 \\ [2\\pi/n]$',
          ],
        },
        {
          kind: 'piege',
          text:
            '« Réel » (mod $\\pi$) et « réel POSITIF » (mod $2\\pi$) ne demandent PAS la même ' +
            'condition ! Un angle qui rend $z^n$ réel NÉGATIF vérifie $n\\theta \\equiv \\pi ' +
            '\\pmod{2\\pi}$, pas 0 — il satisfait la condition « réel » mais pas « réel ' +
            'positif ». Confondre les deux modules ($\\pi$ contre $2\\pi$) est l\'erreur la ' +
            'plus fréquente sur ce type d\'exercice.',
        },
        {
          kind: 'exemple',
          badge: 'z³ réel positif',
          formula: 'Pour $z=e^{i\\theta}$ avec $\\theta\\in[0;2\\pi[$, trouve les valeurs de $\\theta$ pour lesquelles $z^3$ est un réel positif.',
          steps: [
            { tag: 'Moivre', text: '$z^3=e^{3i\\theta}$, de module 1 et d\'argument $3\\theta$' },
            { tag: 'réel positif : argument ≡ 0 mod 2π', text: '$3\\theta = 2k\\pi$ ($k\\in\\mathbb{Z}$), donc $\\theta = \\dfrac{2k\\pi}{3}$' },
            { tag: 'garder θ dans [0 ; 2π[', text: '$k=0,1,2$ conviennent ; $k=3$ redonne $2\\pi$, hors intervalle' },
          ],
          result: { tag: 'résultat — 3 valeurs', text: '$\\theta \\in \\{0,\\ 2\\pi/3,\\ 4\\pi/3\\}$' },
        },
        {
          kind: 'definition',
          label: 'Lieux géométriques',
          items: ['Un point $M$ d\'affixe $z$ qui vérifie une condition sur $z-a$ (où $a$ est l\'affixe d\'un point fixe $A$, et $b$ celle d\'un point fixe $B$) décrit une courbe simple, selon la nature de cette condition :'],
        },
        {
          kind: 'featureTable',
          headers: ['Condition', 'Lieu décrit'],
          rows: [
            ['$|z-a| = k$ ($k>0$)', 'cercle de centre $A$, rayon $k$'],
            ['$\\arg(z-a) \\equiv \\theta_0 \\pmod{2\\pi}$', 'demi-droite d\'origine $A$ (exclue), d\'angle $\\theta_0$'],
            ['$\\arg(z-a) \\equiv \\theta_0 \\pmod{\\pi}$', 'droite complète passant par $A$ (privée de $A$), de direction $\\theta_0$'],
            ['$|z-a| = |z-b|$ ($a\\ne b$)', 'médiatrice du segment $[AB]$ : $AM=BM$'],
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'complexPlane',
            xMin: -1,
            xMax: 4,
            yMin: -2,
            yMax: 3,
            circle: { cx: 1, cy: 1, r: 1.3, tone: 'accent' },
            points: [{ x: 1, y: 1, label: 'A', tone: 'ink', labelPos: 'left' }],
            vectors: [{ from: { x: 1, y: 1 }, to: { x: 1 + 2.2 * Math.cos((40 * PI) / 180), y: 1 + 2.2 * Math.sin((40 * PI) / 180) }, tone: 'good' }],
            caption:
              'Cercle $|z-a|=k$ et demi-droite $\\arg(z-a)\\equiv\\theta_0 \\pmod{2\\pi}$, tous ' +
              'deux issus du même point $A$.',
          },
        },
        {
          kind: 'piege',
          text:
            '« mod $2\\pi$ » ne retient qu\'UN SEUL des deux rayons opposés issus de $A$ — une ' +
            'DEMI-droite ; « mod $\\pi$ » retient les DEUX à la fois, ce qui forme une droite ' +
            'complète. Prendre « mod $\\pi$ » là où l\'énoncé impose « mod $2\\pi$ » ajoute au ' +
            'lieu la moitié qui ne convient pas !',
        },
        {
          kind: 'atelier',
          tag: 'lieux-complexes-widget',
          label: 'Manipule toi-même : lieux géométriques',
          caption:
            'Choisis une condition sur z, puis fais glisser M : il devient vert quand il la ' +
            'vérifie, et chaque position valide laisse un point — le lieu se dessine. ' +
            'Compare « mod 2π » (une demi-droite) et « mod π » (la droite entière) en ' +
            'plaçant M de l\'autre côté de A.',
        },
        {
          kind: 'exemple',
          badge: 'lieu |z−1| = |z+i|',
          formula: 'Détermine le lieu des points $M$ d\'affixe $z$ tels que $|z-1|=|z+i|$.',
          steps: [
            {
              tag: 'lecture géométrique',
              text: '$|z-1|=AM$ avec $A(1)$, et $|z+i|=|z-(-i)|=BM$ avec $B(-i)$ : $M$ est à égale distance de $A$ et $B$',
            },
            {
              tag: 'contrôle algébrique, z = x+iy',
              text: '$(x-1)^2+y^2 = x^2+(y+1)^2 \\iff -2x+1 = 2y+1 \\iff y=-x$',
            },
            {
              tag: 'cohérence',
              text: 'le milieu $\\left(\\dfrac{1}{2};-\\dfrac{1}{2}\\right)$ de $[AB]$ vérifie $y=-x$, et la direction $(1;-1)$ est orthogonale à $\\overrightarrow{AB}(-1;-1)$',
            },
          ],
          result: { tag: 'lieu', text: 'la médiatrice de $[AB]$, la droite d\'équation $y=-x$' },
        },
        { kind: 'subheading', text: 'Une transformation qui conserve le cercle unité' },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — pour |a|≠1, si |z|=1 alors |z′|=1 avec z′ = (z − a) / (1 − āz)',
          blocks: [
            { kind: 'para', text: 'Hypothèse : $|z|=1$, c\'est-à-dire $z\\cdot\\bar{z}=1$ — définition du module au carré (section 1), appliquée à $|z|=1$' },
            { kind: 'para', text: '$z\\cdot\\bar{z}=1 \\implies \\bar{z} = 1/z$ — divise les deux membres par $z$ (non nul, car $|z|=1$)' },
            { kind: 'para', text: 'Tu veux calculer $|z\'| = |z-a| / |1-\\bar{a}z|$. Le numérateur est déjà simple ; transforme le DÉNOMINATEUR pour faire apparaître ce même $|z-a|$.' },
            { kind: 'para', text: '$|1-\\bar{a}z| = |z|\\cdot|1/z-\\bar{a}|$ — mets $z$ en évidence dans $1-\\bar{a}z = z(1/z-\\bar{a})$, puis module d\'un produit' },
            { kind: 'para', text: '$= 1\\cdot|\\bar{z}-\\bar{a}| = |\\bar{z}-\\bar{a}|$ — $|z|=1$ (hypothèse), et $1/z=\\bar{z}$ (étape précédente)' },
            { kind: 'para', text: '$|\\bar{z}-\\bar{a}| = |\\overline{z-a}| = |z-a|$ — conjugué d\'une différence, puis même module (section 4)' },
            {
              kind: 'para',
              text:
                'En combinant toute la chaîne : $|1-\\bar{a}z| = |z-a|$ — le dénominateur vaut ' +
                'exactement le numérateur ! Donc $|z\'| = |z-a| / |z-a| = 1$ (le quotient est ' +
                'bien défini car $z\\ne a$ : sinon $|a|=|z|=1$, exclu par hypothèse). Tout ' +
                'point du cercle unité est donc envoyé par cette transformation sur un AUTRE ' +
                'point du cercle unité.',
            },
          ],
        },
        {
          kind: 'astuce',
          label: 'Toujours repartir de la définition du module',
          text:
            'Sur un problème avancé, la seule stratégie vraiment sûre reste d\'écrire $|u|^2 = ' +
            'u\\cdot\\bar{u}$ (ou, pour $|u|=1$, $\\bar{u}=1/u$) et de manipuler des égalités, ' +
            'plutôt que de deviner un résultat — les raccourcis mémorisés sur des cas ' +
            'particuliers ne se généralisent pas toujours.',
        },
        {
          kind: 'entrainement',
          title: 'Nombres complexes — problèmes avancés',
          generatorId: '6gen42',
          description: ['Détermine quand une puissance zⁿ est réelle ou réelle positive, décris un lieu géométrique (cercle |z − a| = k, demi-droite ou droite arg(z − a) ≡ θ), ou démontre une propriété d\'une transformation complexe. En approfondissement : lieux de Thalès et d\'Apollonius.'],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 42. Nombres complexes — problèmes avancés »',
        },
        { kind: 'subheading', text: 'Application : les impédances complexes en électricité' },
        {
          kind: 'para',
          text:
            "En électricité, l'unité imaginaire se note $j$ (avec $j^2=-1$) : $j$ joue le rôle de $i$, car " +
            "la lettre $i$ désigne l'intensité du courant. Toutes les règles de ce chapitre restent valables : " +
            "on écrit $Z=a+bj$, on calcule $|Z|=\\sqrt{a^2+b^2}$ et un argument comme d'habitude. Sous une " +
            'tension alternative de pulsation $\\omega$ (en rad/s), chaque composant a une **impédance** ' +
            'complexe ($R$ en ohms, $L$ en henrys, $C$ en farads) : réelle pour une résistance, de partie ' +
            "imaginaire positive pour une bobine, négative pour un condensateur. L'impédance d'un circuit se " +
            'calcule comme une résistance équivalente : en série, $Z=Z_1+Z_2$ ; en parallèle, ' +
            "$\\dfrac{1}{Z}=\\dfrac{1}{Z_1}+\\dfrac{1}{Z_2}$, c'est-à-dire $Z=\\dfrac{Z_1Z_2}{Z_1+Z_2}$.",
        },
        {
          kind: 'featureTable',
          headers: ['Composant', 'Impédance', 'Courant'],
          rows: [
            ['résistance $R$', '$Z_R=R$', 'en phase avec la tension'],
            ['bobine $L$', '$Z_L=jL\\omega$', 'en retard'],
            ['condensateur $C$', '$Z_C=\\dfrac{1}{jC\\omega}$', 'en avance'],
          ],
        },
        {
          kind: 'para',
          text:
            "Le module $|Z|$ (en Ω) donne l'intensité efficace par la loi d'Ohm $I=\\dfrac{U}{|Z|}$ ; " +
            "l'argument $\\varphi=\\arg Z$ est le **déphasage** entre la tension et le courant. Comme " +
            '$\\mathrm{Re}(Z)>0$, $\\varphi=\\arctan\\dfrac{\\mathrm{Im}(Z)}{\\mathrm{Re}(Z)}$ est compris entre ' +
            '$-90^\\circ$ et $90^\\circ$. Le circuit est **inductif** si $\\varphi>0$, **capacitif** si ' +
            "$\\varphi<0$ et **résistif** si $\\varphi=0$ — pour un circuit RLC série, c'est la résonance, " +
            '$L\\omega=\\dfrac{1}{C\\omega}$.',
        },
        {
          kind: 'piege',
          text:
            "$\\dfrac{1}{j}=\\dfrac{j}{j^2}=-j$, donc $Z_C=-\\dfrac{j}{C\\omega}$ : l'impédance d'un condensateur a une partie imaginaire " +
            "NÉGATIVE — l'écrire positive change la nature du circuit. Et en parallèle, on n'additionne jamais " +
            "les impédances elles-mêmes : ce sont leurs inverses qui s'additionnent.",
        },
        {
          kind: 'exemple',
          badge: 'circuit RLC série',
          formula:
            'Un circuit RLC série ($R=40\\,\\Omega$, $L=50\\,\\text{mH}$, $C=50\\,\\mu\\text{F}$) est alimenté ' +
            'sous une tension efficace $U=230$ V de pulsation $\\omega=1000$ rad/s. Calcule son impédance, le ' +
            "déphasage et l'intensité efficace du courant.",
          steps: [
            { tag: 'impédance de chaque composant', text: '$Z_L=j\\times0{,}05\\times1000=50j$ et $Z_C=\\dfrac{1}{j\\times50\\cdot10^{-6}\\times1000}=\\dfrac{20}{j}=-20j$ (en Ω)' },
            { tag: 'en série, on additionne', text: '$Z=40+50j-20j=40+30j$ (en Ω)' },
            { tag: 'module et argument', text: '$|Z|=\\sqrt{40^2+30^2}=50$ Ω et $\\varphi=\\arctan\\dfrac{30}{40}\\approx36{,}9^\\circ$' },
            { tag: "loi d'Ohm", text: '$I=\\dfrac{U}{|Z|}=\\dfrac{230}{50}=4{,}6$ A' },
          ],
          result: { tag: 'circuit inductif', text: '$\\varphi\\approx36{,}9^\\circ>0$ : le courant est en retard sur la tension' },
        },
        {
          kind: 'entrainement',
          title: 'Électricité : impédances complexes',
          generatorId: '6gen96',
          description: ["Avec la notation j des électriciens (j² = −1), calcule l'impédance de chaque composant d'un circuit RL, RC, RLC série ou à deux branches en parallèle, puis l'impédance totale, son module et le déphasage, l'intensité efficace et la nature du circuit (inductif, capacitif ou résistif)."],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 96. Électricité : impédances complexes »',
        },
        { kind: 'subheading', text: 'Régions du plan complexe' },
        {
          kind: 'para',
          text:
            'Une **inégalité** sur $z$ ne décrit plus une courbe mais une **région** du plan. Sa ' +
            '**frontière** est le lieu obtenu en remplaçant l\'inégalité par une égalité — un lieu ' +
            'que tu sais déjà reconnaître (tableau des lieux géométriques ci-dessus).',
        },
        {
          kind: 'featureTable',
          headers: ['Condition', 'Région', 'Frontière'],
          rows: [
            ['$|z-a|\\leq r$', 'disque de centre $A$ et de rayon $r$', 'cercle (inclus)'],
            ['$|z-a|>r$', 'extérieur de ce disque', 'cercle (exclu)'],
            ['$\\mathrm{Re}(z)\\geq k$', 'demi-plan à droite de la droite $x=k$', 'droite verticale $x=k$ (incluse)'],
            ['$\\mathrm{Im}(z)<k$', 'demi-plan sous la droite $y=k$', 'droite horizontale $y=k$ (exclue)'],
            ['$|z-a|<|z-b|$', 'demi-plan des points plus proches de $A$ que de $B$', 'médiatrice de $[AB]$ (exclue)'],
            ['$\\theta_1\\leq\\arg(z-a)\\leq\\theta_2$', 'secteur angulaire de sommet $A$, de $\\theta_1$ à $\\theta_2$ dans le sens trigonométrique', 'deux demi-droites d\'origine $A$ ($A$ exclu)'],
          ],
        },
        {
          kind: 'methode',
          label: 'Représenter une région du plan complexe',
          items: [
            '**Frontière** : remplace l\'inégalité par une égalité et traduis-la en géométrie — $|z-a|$ est la distance $AM$ (réécris $|z+2-i|=|z-(-2+i)|$ pour lire le centre), $\\mathrm{Re}(z)=x$ et $\\mathrm{Im}(z)=y$, $\\arg(z-a)$ est l\'angle de la demi-droite $[AM)$.',
            '**Bord** : inégalité large ($\\leq$, $\\geq$) → frontière incluse, en trait plein ; inégalité stricte ($<$, $>$) → frontière exclue, en pointillés.',
            '**Côté** : teste un point qui n\'est pas sur la frontière (souvent $O$). S\'il vérifie la condition, la région est le côté qui le contient ; sinon, c\'est l\'autre côté.',
            '**Plusieurs conditions** reliées par « et » : la région est la **partie commune** des régions de chaque condition.',
          ],
        },
        {
          kind: 'exemple',
          badge: 'région |z−1−i| ≤ 2 et Im z > 1',
          formula: 'Représente l\'ensemble $E$ des points $M$ d\'affixe $z$ tels que $|z-1-i|\\leq 2$ et $\\mathrm{Im}(z)>1$.',
          steps: [
            { tag: 'première condition', text: '$|z-1-i|=|z-(1+i)|=\\Omega M$ avec $\\Omega(1+i)$ : $\\Omega M\\leq 2$, c\'est le disque de centre $\\Omega$ et de rayon 2 ; inégalité large, le cercle est inclus (trait plein)' },
            { tag: 'deuxième condition', text: 'avec $z=x+yi$, $\\mathrm{Im}(z)=y$ : $y>1$, le demi-plan au-dessus de la droite $y=1$ ; inégalité stricte, la droite est exclue (pointillés). Test : $O$ a $y=0$, $0>1$ est faux, donc la région est du côté opposé à $O$' },
            { tag: 'partie commune', text: 'le demi-disque supérieur : arc de cercle compris, diamètre (sur la droite $y=1$) exclu, de même que ses extrémités $-1+i$ et $3+i$' },
          ],
          result: { tag: 'région', text: '$E$ est le demi-disque supérieur de centre $\\Omega(1+i)$ et de rayon 2, arc compris, diamètre exclu' },
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'complexPlane',
            xMin: -2.2,
            xMax: 4.2,
            yMin: -1.5,
            yMax: 4.5,
            region: { points: Array.from({ length: 25 }, (_, i) => ({ x: 1 + 2 * Math.cos((PI * i) / 24), y: 1 + 2 * Math.sin((PI * i) / 24) })) },
            circle: { cx: 1, cy: 1, r: 2, tone: 'accent' },
            vectors: [{ from: { x: -2.2, y: 1 }, to: { x: 4.2, y: 1 }, tone: 'accent', dashed: true }],
            points: [
              { x: 1, y: 1, label: 'Ω', tone: 'ink', labelPos: 'below' },
              { x: 0, y: 0, label: 'O', tone: 'ink', labelPos: 'left', node: false },
            ],
            caption:
              'Région $|z-1-i|\\leq 2$ et $\\mathrm{Im}(z)>1$ : le demi-disque colorié. Le cercle ' +
              '(inclus) est en trait plein, la droite $y=1$ (exclue) en pointillés.',
          },
        },
        {
          kind: 'entrainement',
          title: 'Régions du plan complexe',
          generatorId: '6gen98',
          description: [
            'Reconnais la frontière d\'une région définie par une inégalité (|z − a| ≤ r, Re(z) ≥ k, |z − a| < |z − b|, θ₁ ≤ arg(z − a) ≤ θ₂, ou deux conditions à la fois), donne ses éléments, dis si le bord est inclus, puis choisis la bonne région parmi quatre figures.',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 98. Régions du plan complexe »',
        },
        { kind: 'subheading', text: 'Repérer les erreurs classiques' },
        {
          kind: 'attention',
          text:
            'Le module d\'une somme n\'est PAS la somme des modules : on calcule d\'abord $z+w$, puis son ' +
            'module. Par exemple, pour $z=3$ et $w=4i$ : $|z+w|=|3+4i|=5$, alors que $|z|+|w|=7$. On a ' +
            'seulement $|z+w|\\le|z|+|w|$ (inégalité triangulaire : dans le plan complexe, un côté d\'un ' +
            'triangle est plus court que la somme des deux autres), avec égalité seulement si $z$ et $w$ ont ' +
            'le même argument. De même, $\\sqrt{a^2+b^2}$ ne vaut jamais $|a|+|b|$ quand $a$ et $b$ sont non nuls.',
        },
        {
          kind: 'entrainement',
          title: 'Détective d\'erreurs : nombres complexes',
          generatorId: '6gen99',
          description: ['La résolution d\'un élève contient une seule ligne fausse : trouve-la, nomme l\'erreur (argument sans correction de quadrant, i² = 1, conjugué oublié, rⁿ oublié dans Moivre, pas de 2π au lieu de 2π⁄n, |z + w| = |z| + |w|…) et corrige le résultat. Forme trigonométrique, quotient, puissance, Moivre, racines n-ièmes, module d\'une somme, et la célèbre « démonstration » de 1 = −1 (√(ab) = √a·√b appliquée à des négatifs).'],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 99. Détective d\'erreurs : nombres complexes »',
        },
      ],
    },
  ],

  formulaire: {
    groups: [
      {
        title: 'Forme algébrique',
        formulas: [
          { text: '$i^2=-1$' },
          { text: '$\\bar{z}=a-bi$', condition: 'pour $z=a+bi$' },
          { text: '$z+\\bar{z}=2a \\quad z\\cdot\\bar{z}=a^2+b^2$' },
          { text: '$\\dfrac{1}{z} = \\dfrac{a-bi}{a^2+b^2}$', condition: 'pour $z=a+bi$ non nul' },
        ],
      },
      {
        title: 'Affixes et racine carrée',
        formulas: [
          { text: '$z_M = \\dfrac{z_A+z_B}{2} \\quad AB = |z_B-z_A|$' },
          {
            text: '$x^2-y^2=a \\quad 2xy=b \\quad x^2+y^2=\\sqrt{a^2+b^2}$',
            condition: 'racine carrée $x+iy$ de $a+bi$ — toujours 2 solutions opposées',
          },
        ],
      },
      {
        title: 'Équations dans ℂ',
        formulas: [
          {
            text: '$z = \\dfrac{-b \\pm i\\sqrt{|\\Delta|}}{2a}$',
            condition: 'si $\\Delta<0$ — 2 solutions complexes conjuguées',
          },
          {
            text: '$u=z^2$',
            condition: 'équation bicarrée $az^4+bz^2+c=0$ — chaque $u\\ne0$ donne 2 valeurs de $z$',
          },
        ],
      },
      {
        title: 'Module, argument, forme trigonométrique',
        formulas: [
          { text: '$|z|=\\sqrt{a^2+b^2} \\quad z = r(\\cos\\theta+i\\sin\\theta) = re^{i\\theta}$' },
          {
            text: '$\\arg(z)=\\arctan\\dfrac{b}{a}$',
            condition: 'si $a>0$ ; $\\pm\\pi$ si $a<0$ ($+$ si $b\\ge0$) ; $\\pm\\dfrac{\\pi}{2}$ si $a=0$ — dans $]-\\pi\\,;\\pi]$',
          },
          {
            text: '$r_1e^{i\\theta_1} \\cdot r_2e^{i\\theta_2} = r_1r_2\\, e^{i(\\theta_1+\\theta_2)}$',
            condition: 'produit : modules multipliés, arguments additionnés (quotient : divisés, soustraits)',
          },
        ],
      },
      {
        title: 'Moivre et racines n-ièmes',
        formulas: [
          { text: '$(\\cos\\theta+i\\sin\\theta)^n = \\cos(n\\theta)+i\\sin(n\\theta)$' },
          {
            text: '$z_k = r^{1/n}\\cdot e^{i(\\theta+2k\\pi)/n}$',
            condition: '$k=0,1,\\ldots,n-1$ — polygone régulier',
          },
        ],
      },
      {
        title: 'Transformations et géométrie',
        formulas: [
          { text: '$z\' = z+b$', condition: 'translation' },
          { text: '$z\' = e^{i\\theta}(z-z_0)+z_0$', condition: 'rotation de centre $\\Omega(z_0)$, angle $\\theta$' },
          { text: '$z\' = az+b$', condition: 'similitude — centre $z_0 = b/(1-a)$ si $a\\ne1$' },
          { text: '$\\dfrac{z_C-z_A}{z_B-z_A}$ réel $\\Rightarrow$ alignés, imaginaire pur $\\Rightarrow$ orthogonaux' },
          { text: '$\\dfrac{z_C-z_A}{z_B-z_A}=e^{\\pm i\\pi/3}$', condition: 'triangle $ABC$ équilatéral' },
          { text: '$|z-a|=k \\Rightarrow$ cercle', condition: 'centre $A$, rayon $k$' },
          { text: '$|z-a|=|z-b| \\Rightarrow$ médiatrice', condition: 'du segment $[AB]$' },
        ],
      },
    ],
  },

  recap: {
    items: [
      '**Définition** — $i^2=-1$, $z=a+bi$, conjugué $\\bar{z}=a-bi$.',
      '**Puissances de** $\\boldsymbol{i}$ — cycle de période 4 : $1, i, -1, -i$.',
      '**Affixe** — $M(a;b) \\leftrightarrow z=a+bi$ ; $AB=|z_B-z_A|$.',
      '**Racine carrée** — système $x^2-y^2=a$, $2xy=b$, $x^2+y^2=|z|$ — toujours 2 racines opposées.',
      '$\\boldsymbol{\\Delta<0}$ — $z = \\dfrac{-b\\pm i\\sqrt{|\\Delta|}}{2a}$, 2 solutions conjuguées.',
      '**Module, argument** — $|z|=\\sqrt{a^2+b^2}$, $z=re^{i\\theta}$ ; produit → modules $\\times$, ' +
        'arguments $+$.',
      '**Moivre** — $(\\cos\\theta+i\\sin\\theta)^n = \\cos(n\\theta)+i\\sin(n\\theta)$ ; en sens inverse, Euler linéarise : $\\cos^2x=\\dfrac{1+\\cos(2x)}{2}$.',
      '**Racines n-ièmes** — $z_k = r^{1/n}e^{i(\\theta+2k\\pi)/n}$, $k=0,\\ldots,n-1$ — polygone régulier.',
      '**Transformations** — $z\'=az+b$ : rotation $|a|=1$, homothétie $a$ réel, similitude sinon.',
      '**Triangles** — $\\arg\\dfrac{z_C-z_A}{z_B-z_A}$ = angle en $A$ : réel ↔ aligné ; imaginaire pur ↔ orthogonal ; $e^{\\pm i\\pi/3}$ ↔ équilatéral.',
      '**Lieux géométriques** — $|z-a|=k$ → cercle ; $|z-a|=|z-b|$ → médiatrice ; $\\arg(z-a)$ mod $2\\pi$ → demi-droite, mod $\\pi$ → droite.',
    ],
    checklist: {
      items: [
        'Ai-je bien écrit une racine carrée d\'un nombre négatif avec $i$, jamais laissée telle quelle ?',
        'Pour un rapport d\'affixes : ai-je bien distingué « réel » (alignement/colinéarité) et « imaginaire pur » (orthogonalité) ?',
        'Pour un produit ou un quotient : ai-je multiplié/divisé les MODULES et additionné/soustrait les ARGUMENTS (jamais l\'inverse) ?',
        'Pour un lieu géométrique en argument : ai-je bien distingué mod $2\\pi$ (demi-droite) et mod $\\pi$ (droite complète) ?',
      ],
    },
    forward:
      'Le plan d\'Argand, le module et l\'argument reviennent dans les problèmes de synthèse ' +
      'qui combinent géométrie et algèbre — les nombres complexes offrent souvent le chemin ' +
      'le plus court vers une propriété qu\'une preuve purement géométrique rendrait longue ' +
      'et pénible.',
    entrainement: {
      kind: 'entrainement',
      title: 'Quiz de révision — vrai ou faux sur tout le chapitre',
      generatorId: '6gen68',
      description: ['Choisis un thème et teste-toi sur tout le chapitre — affirmations pré-écrites, une seule tentative par question, justification toujours révélée.'],
      chantier: '6e-6h',
      whereLabel: '6e (6h) → « 68. Quiz vrai/faux — Nombres complexes »',
    },
  },
}
