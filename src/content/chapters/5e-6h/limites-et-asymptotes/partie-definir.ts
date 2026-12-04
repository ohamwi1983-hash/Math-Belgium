import type { ChapterSection, FormulaireGroupe } from '../../../types'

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
 */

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
    // ⟨à rédiger (R) : `essentiel` (« lim f(x) = b en a : pour toute marge ε > 0, on trouve une distance δ > 0 telle que
    //   |x − a| < δ entraîne |f(x) − b| < ε » ; « si une limite existe, elle est unique » ; « limites à gauche et à droite
    //   différentes : pas de limite ») ; `enTroisPhrases` ; 2 à 4 `cartes` (p. ex. « f(x) = 2x + 1, b = 3 en 1 : δ pour
    //   ε = 0,01 ? → 0,005 (δ = ε ⁄ 2) », « 5 adhère-t-il à ]−2 ; 5[ ? → oui, sans lui appartenir », « une fonction
    //   peut-elle avoir deux limites en 1 ? → non, unicité »).⟩
    utilise: [
      {
        cible: '5e-6h/nombres-reels-suites#valeur-absolue',
        poids: 'indispensable',
        rappel: '$|x - y|$ est la **distance** entre $x$ et $y$ sur la droite des réels. Pour $r \\geq 0$ : $|x - a| \\leq r \\iff a - r \\leq x \\leq a + r$.',
      },
      {
        cible: '5e-6h/nombres-reels-suites#axiomes',
        poids: 'utile',
        rappel: '$\\forall$ se lit « pour tout », $\\exists$ « il existe ». L\'ordre des quantificateurs change le sens.',
      },
    ],
    blocks: [
      {
        kind: 'para',
        text:
          '**Point en cours de rédaction.** ' +
          'La définition précise d\'une limite, avec ε et δ, arrive bientôt. ' +
          'Elle sera expliquée pas à pas, avec des images.',
      },
      // ⟨à rédiger (R) — d'après les synthèses 9 à 12, les explorations 11 et 12 et les exercices 6, 7, 12, 13.
      //   EN DOUCEUR : une idée par bloc, une image avant chaque définition, les quantificateurs lus en mots.
      //   • `intuition` « le défi » : quelqu'un fixe une marge ε autour de b, tu dois répondre par une distance δ autour
      //     de a ; la limite existe si tu gagnes à tous les coups, même pour une marge minuscule ;
      //   • exploration 11 (fil rouge) : f(x) = 3 + 2(x − 1) sin(1 ⁄ (x − 1)), non définie en 1 (fig. 15 en `curvePlot`) ;
      //     |f(x) − 3| ≤ 2|x − 1| ; ε = 0,01 → δ = 0,005 ; ε = 0,0001 → δ = 0,00005 ; en général δ = ε ⁄ 2 (calculs.py :
      //     le rapport |f(x) − 3| ⁄ |x − 1| reste ≤ 2) ; tout δ plus petit convient aussi ;
      //   • `definition` « réel adhérent » (4.8, p. 132) : a adhère à A si, pour tout δ > 0, il existe x ∈ A avec
      //     |x − a| < δ — le manuel écrit « ∃x ∈ dom f » : écrire « ∃x ∈ A » (erreur) ; exemples −2 et 5 adhèrent à
      //     ]−2 ; 5[ ; +∞ adhère à A si A n'est pas majoré (4.9, 4.10 : majoré, minoré) ;
      //   • `definition` 4.11 (limite réelle en un réel), avec la figure de la bande (figures 38–40 du manuel refaites :
      //     `curvePlot` + bandes horizontale ε et verticale δ — demander l'extension de schéma au chantier G si besoin,
      //     sinon `textLabels` et droites pointillées) ; contre-exemple du saut (fig. 41) ;
      //   • `definition` 4.12 à 4.15 (+∞ et −∞ en a ; b en +∞ et en −∞) : même schéma, une « marge » B ou r à la
      //     place de ε ou δ ; tableau qui range les 5 définitions côte à côte (featureTable : limite | on fixe |
      //     on trouve | condition) ; ex. 6 a (−∞ et +∞ en ±∞, à construire) ;
      //   • exemples courts (ex. 6 b) : lim (2x + 1) = 3 en 1 (δ = ε ⁄ 2) ; lim 4 ⁄ (x − 2) = −∞ en 2⁻ ;
      //   • unicité (th. 4.16, ℝ̄ = ℝ ∪ {−∞ ; +∞}) : `exempleLibre` « Démonstration — une limite est unique » (cas réel,
      //     ex. 12 a : ε = |b − b′| ⁄ 2, les deux bandes ne se touchent pas) ; exploration 12 (lim = 2 et lim = 4 en 1 ?
      //     impossible) ;
      //   • gauche ⁄ droite (déf. 4.17, 4.18 ; th. 4.19) : `exempleLibre` « Démonstration — limites à gauche et à droite
      //     différentes : pas de limite » (ex. 7) ; exemple fig. 45 (en −1 : 2 à gauche, 4 à droite) ; le manuel écrit
      //     « ]← ; a[ » dans 4.17 : écrire ]−∞ ; a[ ;
      //   • `subheading` « Pour aller plus loin (facultatif) » : ex. 12 b–c (démontrer les théorèmes de la somme et de la
      //     composée, renvoi au point 7) et ex. 13 (définitions A et B : « 0 < |x − a| < δ » de Weierstrass, ou
      //     « |x − a| < δ » ; la limite « épointée » ; le chapitre suit la définition B, comme le manuel).
      //   Mots du cours nouveaux : adhérent, majoré, minoré, epsilon, delta, quantificateur, unicité, ℝ̄ (droite achevée).⟩
      // Historique copié du point 1 de la 4h ; sa dernière phrase disait « Ce chapitre garde la version intuitive » :
      // remplacée au squelette (à relire par R).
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
          "qu'est une limite. C'est encore elle qu'on enseigne partout aujourd'hui. " +
          'Tu la découvres dans ce point, pas à pas.',
        image: {
          src: '/images/historique/weierstrass.jpg',
          alt: 'Portrait de Karl Weierstrass',
          caption: 'Karl Weierstrass (1815–1897), photographie d\'époque.',
        },
      },
      // ⟨atelier à poser (chantier G) : `bande-epsilon-delta-widget` — on choisit ε (curseur), la bande horizontale se
      //   resserre autour de b ; on règle δ ; les points de la courbe dans la bande verticale s'allument en vert s'ils
      //   restent dans la marge, en rouge sinon ; « δ conseillé » affiché pour les fonctions affines ; cinq onglets
      //   (b en a, +∞ en a, −∞ en a, b en +∞, b en −∞) ; exemple du saut où aucun δ ne marche.
      //   Distinct de `aussi-pres-que-tu-veux-widget` (point 3, idée intuitive) : ici les cinq définitions formelles.⟩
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
    // ⟨à rédiger (R) : `essentiel` (« si g(x) ≤ f(x) ≤ h(x) près de a et si g et h ont la même limite L en a, alors f
    //   aussi » ; « si f(x) ≥ g(x) et g(x) → +∞, alors f(x) → +∞ ») ; `enTroisPhrases` ; 2 à 4 `cartes` (p. ex.
    //   « lim de x² sin(1 ⁄ x) en 0 ? → 0, car −x² ≤ x² sin(1 ⁄ x) ≤ x² », « lim de sin x ⁄ x en +∞ ? → 0 »,
    //   « lim de x + sin x en +∞ ? → +∞, car x + sin x ≥ x − 1 »).⟩
    blocks: [
      {
        kind: 'para',
        text:
          '**Point en cours de rédaction.** ' +
          'Le théorème du sandwich, qui coince une fonction entre deux autres, arrive bientôt.',
      },
      // ⟨à rédiger (R) — d'après l'exploration 13, la synthèse 13 et les exercices 8 et 17 (série 6) :
      //   • `intuition` « les deux gendarmes » : un suspect marche entre deux gendarmes qui vont au même poste ; il y
      //     arrive aussi ;
      //   • `definition` th. 4.20 (sandwich) avec la notion de voisinage I de a (dire « un petit intervalle autour de a ») ;
      //     figure `curvePlot` à trois courbes ;
      //   • exploration 13 (fonction du point 5) : pour x > 1, 5 − 2x ≤ f(x) ≤ 1 + 2x ; pour x < 1, 1 + 2x ≤ f(x) ≤ 5 − 2x
      //     (vérifiés dans calculs.py) → lim f(x) = 3 en 1, sans ε ni δ ;
      //   • exemple sin x ⁄ x en +∞ : −1 ⁄ x ≤ sin x ⁄ x ≤ 1 ⁄ x (x > 0) → 0 ;
      //   • ex. 17 série 6 : x² sin(1 ⁄ x) en 0 → 0 ; (x − 3)² cos(x² + x + 4) en 3 → 0 ; x sin(1 − x) ⁄ (x² + 7x) en +∞ → 0 ;
      //   • ex. 8 : les limites de l'ex. 6 b qui se prêtent au sandwich ((x − 1) cos(π ⁄ (x − 1)) en 1 → 0 ;
      //     x + sin x en +∞ → +∞ par comparaison) ;
      //   • th. 4.21 (comparaison avec ±∞) — le manuel écrit « g(x ≤ f(x » : parenthèses manquantes, écrire
      //     g(x) ≤ f(x) ; `exempleLibre` « Démonstration — le théorème du sandwich » (cas réel, courte, avec la bande ε :
      //     même marge pour g et h, f coincée entre les deux).
      //   Mots du cours nouveaux : encadrer, encadrement, voisinage, théorème du sandwich (des gendarmes).⟩
      // ⟨atelier à poser (chantier G) : `gendarmes-widget` — trois courbes g ≤ f ≤ h ; on resserre g et h vers L (curseur
      //   ou zoom) ; f oscille entre elles (x² sin(1 ⁄ x), x sin(1 ⁄ x), la fonction du point 5) ; la bande ε du point 5
      //   montrée : si g et h y entrent, f aussi.⟩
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
  // ⟨à rédiger (R) : deux puces — **Définition** (pour tout ε > 0, il existe δ > 0 : |x − a| < δ ⟹ |f(x) − b| < ε ;
  //   unicité) ; **Sandwich** (g ≤ f ≤ h, même limite pour g et h). En KaTeX.⟩
]

export const formulaireGroupesDefinir: FormulaireGroupe[] = [
  // ⟨à rédiger (R) : groupe « Définitions » (4.11 et une limite infinie, en KaTeX) et groupe « Sandwich » — seulement ce
  //   que demandent 56gen68 et 56gen69.⟩
]
