import type { ChapterContent } from '../../types'
import { sectionsReciproque } from './fonctions-exponentielles-logarithmes/partie-reciproque'
import { sectionsExponentielles } from './fonctions-exponentielles-logarithmes/partie-exponentielles'
import { sectionsLogarithmes } from './fonctions-exponentielles-logarithmes/partie-logarithmes'
import { sectionsDerivees } from './fonctions-exponentielles-logarithmes/partie-derivees'
import { lexiqueFonctionsExponentiellesLogarithmes } from '../../lexiques/6e-4h/fonctions-exponentielles-logarithmes'

const R = String.raw

/**
 * 6e (4h) — Fonctions exponentielles et logarithmes (manuel 4h, chapitre 1 : introduction, explorations 1–7,
 * synthèses 1–13, exercices 1–50). Décisions du professeur (14/12/2026) : UN SEUL chapitre, la réciproque d'une
 * fonction au début pour faire le pont (logₐ est la réciproque de expₐ) ; plan = ordre de la synthèse du manuel
 * (15 points : les 13 synthèses, avec les puissances regroupées avec l'exponentielle de base a, plus un point
 * « Problèmes » et le point « Pour aller plus loin : inéquations » des exercices 49–50) ; textes, figures et ateliers
 * repris des chapitres 6e (6h) « Fonctions réciproques & cyclométriques » (réciproque seulement), « Fonctions
 * exponentielles » et « Fonctions logarithmes », ALLÉGÉS pour suivre le manuel 4h ; démonstrations = celles du
 * manuel 4h seulement (produit, puissance, quotient, changement de base, (aˣ)′, (logₐ x)′). Générateurs : copies
 * 64genN des générateurs 6h (chantiers GÉNÉRATEURS A et B). En français simple : déclaré dans
 * `scripts/lisibilite/chapitres-francais-simple.json`, mots du cours dans `src/content/lexiques/6e-4h/`.
 * Historique : `.claude/rules/content-history.md`, « 6e (4h), Chapitre 1 ».
 */
export const fonctionsExponentiellesLogarithmes: ChapterContent = {
  level: '6e (4h)',
  levelSlug: '6e-4h',
  chapterNumber: 1,
  title: 'Fonctions exponentielles et logarithmes',
  slug: 'fonctions-exponentielles-logarithmes',
  lede:
    'Une population qui double, un capital qui grossit, un médicament qui s\'élimine : on parle de **croissance ' +
    'exponentielle**. Derrière cette expression se cache une famille de fonctions, $f(x) = a^x$, où la variable est ' +
    'dans l\'exposant. Pour retrouver cet exposant, il faut la fonction qui « défait » l\'exponentielle : sa ' +
    'réciproque, le **logarithme**. Ce chapitre commence donc par la réciproque d\'une fonction.',
  intro: {
    title: 'Avant de commencer : deux questions en miroir',
    blocks: [
      {
        kind: 'para',
        text: R`Une population de bactéries double chaque heure. Combien y en aura-t-il dans 5 heures ? On multiplie 5 fois par 2 : la réponse s'écrit avec $2^5$. La variable est dans l'**exposant** : c'est une fonction exponentielle.`,
      },
      {
        kind: 'para',
        text: R`Retournons la question : au bout de combien d'heures y aura-t-il mille fois plus de bactéries ? Il faut trouver l'exposant $x$ tel que $2^x = 1\,000$. Pour répondre, on a besoin d'une fonction qui « défait » l'exponentielle : le **logarithme**.`,
      },
      {
        kind: 'para',
        text: R`Le chapitre suit ce chemin. D'abord, la **réciproque** d'une fonction, celle qui fait le trajet inverse (points [[#reciproque,#injective]]). Puis les fonctions exponentielles et le nombre $e$ (points [[#croissance-exponentielle..#nombre-e]]). Ensuite les logarithmes, leurs propriétés et les équations (points [[#logarithme..#problemes]]). Enfin les dérivées, la règle de l'Hospital et les échelles logarithmiques (points [[#derivees..#inequations]]).`,
      },
      {
        kind: 'intuition',
        label: 'Ce que tu sais déjà',
        text: R`En 5e, tu as vu les suites géométriques ([[5e-4h/suites#geometrique-formule]]) : chaque terme est le précédent multiplié par la même raison. Une fonction exponentielle fait la même chose, mais sa variable peut prendre toutes les valeurs réelles, pas seulement 1, 2, 3…`,
      },
    ],
  },

  sections: [...sectionsReciproque, ...sectionsExponentielles, ...sectionsLogarithmes, ...sectionsDerivees],

  formulaire: {
    groups: [
      {
        title: 'Réciproque',
        formulas: [
          { text: R`Réciproque : écrire $y = f(x)$, permuter $x$ et $y$, isoler $y$` },
          { text: R`$f$ injective : $f(x_1) = f(x_2) \implies x_1 = x_2$`, condition: R`alors la réciproque est une fonction $f^{-1}$` },
          { text: R`$(a\,;b)$ sur le graphique de $f$ $\iff$ $(b\,;a)$ sur celui de $f^{-1}$`, condition: R`symétrie par rapport à $y = x$` },
        ],
      },
      {
        title: 'Puissances et exponentielles',
        formulas: [
          { text: R`$a^r \cdot a^s = a^{r+s}$ ; $\dfrac{a^r}{a^s} = a^{r-s}$`, condition: R`$a > 0$, $r, s$ réels` },
          { text: R`$(a \cdot b)^r = a^r \cdot b^r$ ; $(a^r)^s = a^{r \cdot s}$`, condition: R`$a, b > 0$` },
          { text: R`$\exp_a : \mathbb{R} \to \mathbb{R}_0^+ : x \mapsto a^x$`, condition: R`$a \in \mathbb{R}_0^+ \setminus \{1\}$ ; croissante si $a > 1$, décroissante si $0 < a < 1$` },
          { text: R`$e = \lim\limits_{x \to +\infty} \left(1 + \dfrac{1}{x}\right)^x \approx 2{,}718$` },
          { text: R`$Q(t) = Q_0 \cdot \left(1 \pm \dfrac{p}{100}\right)^t$`, condition: R`hausse ou baisse de $p$ % par période` },
        ],
      },
      {
        title: 'Logarithmes',
        formulas: [
          { text: R`$y = \log_a x \iff x = a^y$`, condition: R`$a \in \mathbb{R}_0^+ \setminus \{1\}$, $x > 0$` },
          { text: R`$\log_a 1 = 0$ ; $\log_a a = 1$ ; $\log_a a^r = r$ ; $a^{\log_a x} = x$` },
          { text: R`$\log_a(x \cdot y) = \log_a x + \log_a y$ ; $\log_a \dfrac{x}{y} = \log_a x - \log_a y$`, condition: R`$x, y > 0$` },
          { text: R`$\log_a x^r = r \cdot \log_a x$`, condition: R`$x > 0$, $r$ réel` },
          { text: R`$\log_a x = \dfrac{\log_b x}{\log_b a} = \dfrac{\ln x}{\ln a}$`, condition: 'changement de base' },
        ],
      },
      {
        title: 'Équations et inéquations',
        formulas: [
          { text: R`$a^u = a^v \iff u = v$ ; $\log_a u = \log_a v \iff u = v$`, condition: R`$u, v > 0$ pour les logarithmes` },
          { text: R`$a^x = b \iff x = \dfrac{\ln b}{\ln a}$`, condition: R`$b > 0$` },
          { text: R`$a > 1$ : le sens se garde ; $0 < a < 1$ : le sens s'inverse` },
        ],
      },
      {
        title: 'Dérivées',
        formulas: [
          { text: R`$(e^x)' = e^x$ ; $\left(e^{f(x)}\right)' = f'(x) \cdot e^{f(x)}$` },
          { text: R`$(a^x)' = a^x \cdot \ln a$ ; $\left(a^{f(x)}\right)' = f'(x) \cdot a^{f(x)} \cdot \ln a$` },
          { text: R`$(\ln x)' = \dfrac{1}{x}$ ; $\big(\ln f(x)\big)' = \dfrac{f'(x)}{f(x)}$` },
          { text: R`$(\log_a x)' = \dfrac{1}{x \cdot \ln a}$ ; $\big(\log_a f(x)\big)' = \dfrac{f'(x)}{f(x) \cdot \ln a}$` },
        ],
      },
      {
        title: 'Limites',
        formulas: [
          { text: R`$\lim\limits_{x \to a} \dfrac{f(x)}{g(x)} = \lim\limits_{x \to a} \dfrac{f'(x)}{g'(x)}$`, condition: R`règle de l'Hospital, pour une forme $\dfrac{0}{0}$ ou $\dfrac{\infty}{\infty}$` },
          { text: R`$\lim\limits_{x \to +\infty} \dfrac{e^x}{x^n} = +\infty$ ; $\lim\limits_{x \to +\infty} \dfrac{\ln x}{x^n} = 0$`, condition: R`croissances comparées, $n > 0$` },
        ],
      },
      {
        title: 'Échelles logarithmiques',
        formulas: [
          { text: R`$N$ placé à la distance $\log N$ de l'origine`, condition: R`échelle logarithmique de base 10` },
          { text: R`$\text{pH} = -\log C$ ; $L = 10 \cdot \log \dfrac{I}{I_0}$`, condition: 'pH et décibels' },
        ],
      },
    ],
  },

  recap: {
    items: [
      R`**Réciproque** : on permute $x$ et $y$ dans $y = f(x)$ ; les deux graphiques sont symétriques par rapport à $y = x$. Si $f$ est injective, la réciproque est une fonction $f^{-1}$.`,
      R`**Exponentielle** : $\exp_a(x) = a^x$, avec $a > 0$ et $a \neq 1$ ; image $\mathbb{R}_0^+$, point $(0\,;1)$, asymptote $y = 0$ ; croissante si $a > 1$, décroissante si $0 < a < 1$.`,
      R`**Nombre** $\boldsymbol{e}$ : $e = \lim\limits_{x \to +\infty} \left(1 + \dfrac{1}{x}\right)^x \approx 2{,}718$ ; $e^x$ est l'exponentielle népérienne.`,
      R`**Logarithme** : $y = \log_a x \iff x = a^y$ ; domaine $\mathbb{R}_0^+$, point $(1\,;0)$, asymptote $x = 0$ ; $\log = \log_{10}$ et $\ln = \log_e$.`,
      R`**Règles** : $\log_a(xy) = \log_a x + \log_a y$, $\log_a \dfrac{x}{y} = \log_a x - \log_a y$, $\log_a x^r = r\log_a x$, $\log_a x = \dfrac{\ln x}{\ln a}$.`,
      R`**Dérivées** : $(e^x)' = e^x$, $(a^x)' = a^x\ln a$, $(\ln x)' = \dfrac{1}{x}$, $(\log_a x)' = \dfrac{1}{x\ln a}$.`,
      R`**Limites** : règle de l'Hospital pour $\dfrac{0}{0}$ et $\dfrac{\infty}{\infty}$ ; $e^x$ l'emporte sur $x^n$, qui l'emporte sur $\ln x$.`,
      R`**Échelle logarithmique** : $N$ est placé à la distance $\log N$ ; en repère semi-logarithmique, une exponentielle devient une droite.`,
    ],
    checklist: {
      label: 'Je sais…',
      items: [
        R`trouver la réciproque d'une fonction et dire si elle est une fonction ;`,
        R`reconnaître une croissance exponentielle dans un tableau et écrire $f(x) = b \cdot a^x$ ;`,
        R`calculer un logarithme et utiliser $\log_a(xy)$, $\log_a \dfrac{x}{y}$, $\log_a x^r$ et le changement de base ;`,
        R`résoudre une équation exponentielle ou logarithmique, sans oublier la condition d'existence ;`,
        R`dériver $e^{f(x)}$, $a^{f(x)}$, $\ln f(x)$ et $\log_a f(x)$ ;`,
        R`lever une forme $\dfrac{0}{0}$ ou $\dfrac{\infty}{\infty}$ avec la règle de l'Hospital ;`,
        R`lire et construire une échelle logarithmique.`,
      ],
    },
    entrainement: {
      kind: 'entrainement',
      title: 'Quiz vrai/faux : réviser tout le chapitre',
      generatorId: '64gen15',
      description: [
        'Choisis un thème et teste-toi sur tout le chapitre : des affirmations déjà écrites, une seule tentative par ' +
          'question. La justification est toujours montrée.',
      ],
      chantier: '6e-4h',
      whereLabel: '6e (4h) → « 1. Fonctions exponentielles et logarithmes »',
    },
  },

  lexique: lexiqueFonctionsExponentiellesLogarithmes,
}
