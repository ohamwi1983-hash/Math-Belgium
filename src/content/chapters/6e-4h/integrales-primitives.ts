import type { ChapterContent } from '../../types'
import { sectionsIntegrale } from './integrales-primitives/partie-integrale'
import { sectionsPrimitives } from './integrales-primitives/partie-primitives'
import { sectionsAiresVolumes } from './integrales-primitives/partie-aires-volumes'
import { sectionsApplications } from './integrales-primitives/partie-applications'
import { lexiqueIntegralesPrimitives } from '../../lexiques/6e-4h/integrales-primitives'

const R = String.raw

/**
 * 6e (4h) — Intégrales et primitives (manuel 4h, chapitre 2 : introduction, explorations 1–5, synthèses 1–11,
 * exercices 1–38 ; p. 82–84 « Outils numériques » non fournies). Décisions du professeur (14/12/2026) : on part de
 * la version 6e (6h) (`6e-6h/primitives-integrales`, inchangée) et on suit le manuel 4h au plus près — même ordre
 * que la synthèse (12 points : les 11 synthèses, plus un point « Intégrales en contexte » pour les exercices
 * « Transférer »), mêmes notions, rien de ce que le manuel ne fait pas. L'intégrale définie vient d'abord (limite
 * de sommes de rectangles), les primitives ensuite. Démonstrations = celles du manuel 4h seulement :
 * ∫ₐᵇ f = F(b) − F(a) (justification par la fonction aire), indépendance de la primitive, primitives des fonctions
 * composées, intégration par parties. Constante notée k, comme dans le manuel. Générateurs : copies 64gen16–27
 * des générateurs 6h (chantiers GÉNÉRATEURS). En français simple : déclaré dans
 * `scripts/lisibilite/chapitres-francais-simple.json`, mots du cours dans `src/content/lexiques/6e-4h/`.
 * Historique : `.claude/rules/content-history.md`, « 6e (4h), Chapitre 2 ».
 */
export const integralesPrimitives: ChapterContent = {
  level: '6e (4h)',
  levelSlug: '6e-4h',
  chapterNumber: 2,
  title: 'Intégrales et primitives',
  slug: 'integrales-primitives',
  lede:
    'Dériver, c\'est passer d\'une fonction à sa pente. **Intégrer**, c\'est additionner une infinité de morceaux ' +
    'de plus en plus petits. On calcule ainsi l\'aire sous une courbe, le volume d\'un solide ou une distance ' +
    'parcourue. Ces deux opérations se défont l\'une l\'autre : c\'est le théorème fondamental de l\'analyse. Il permet ' +
    'de calculer une intégrale avec une **primitive**.',
  intro: {
    title: 'Avant de commencer : une somme plutôt qu’un quotient',
    blocks: [
      {
        kind: 'para',
        text: R`En 5e, le nombre dérivé est né de quotients dont le numérateur et le dénominateur deviennent de plus en plus petits ([[5e-4h/derivees-applications#derivee-en-un-point]]). Il donne une vitesse à un instant, la pente d'une tangente.`,
      },
      {
        kind: 'para',
        text: R`Ici, l'intégrale naît de **sommes** dont le nombre de termes augmente sans fin, pendant que chaque terme devient de plus en plus petit. Elle donne des aires sous des courbes, des volumes de solides, des distances parcourues.`,
      },
      {
        kind: 'para',
        text: R`Comme le nombre dérivé, l'intégrale utilise une limite : la limite d'une somme pour l'intégrale, la limite d'un quotient pour le nombre dérivé. Chercher les primitives d'une fonction s'appelle **intégrer**. Dérivation et intégration se défont l'une l'autre : en anglais, on parle d'ailleurs d'« anti-dérivation ».`,
      },
      {
        kind: 'para',
        text: R`Le chapitre suit ce chemin. D'abord l'intégrale définie, comme limite de sommes de rectangles (points [[#integrale-definie..#proprietes]]). Puis les primitives et le théorème qui relie les deux (points [[#primitive..#changement-bornes]]). Enfin les aires, les volumes et des problèmes en contexte (points [[#aire-courbe..#applications]]).`,
      },
      {
        kind: 'intuition',
        label: 'Une idée très ancienne',
        text: R`Le savant grec Archimède (3e siècle avant notre ère) calculait déjà l'aire comprise entre un morceau de parabole et une droite. Il trouvait aussi le rapport entre le volume d'une boule et celui du cylindre qui l'entoure. Sa méthode : découper en morceaux de plus en plus petits. C'est exactement l'idée de l'intégrale.`,
      },
    ],
  },

  sections: [...sectionsIntegrale, ...sectionsPrimitives, ...sectionsAiresVolumes, ...sectionsApplications],

  formulaire: {
    groups: [
      {
        title: 'Intégrale définie',
        formulas: [
          { text: R`$\int_a^b f(x)\,dx$ $= \lim\limits_{n \to +\infty} \big(f(a_1) + f(a_2) + \ldots$ $ {}+ f(a_n)\big) \cdot \Delta x$`, condition: R`$\Delta x = \dfrac{b-a}{n}$` },
          { text: R`$\int_a^b f(x)\,dx \approx \dfrac{\Delta x}{2}\Big(f(x_0) + f(x_n)$ $ {}+ 2\big(f(x_1) + \ldots + f(x_{n-1})\big)\Big)$`, condition: 'méthode des trapèzes' },
        ],
      },
      {
        title: 'Propriétés',
        formulas: [
          { text: R`$\int_a^a f(x)\,dx = 0$ ; $\int_a^b f(x)\,dx = -\int_b^a f(x)\,dx$` },
          { text: R`$\int_a^b \big(f(x) + g(x)\big)\,dx$ $= \int_a^b f(x)\,dx + \int_a^b g(x)\,dx$` },
          { text: R`$\int_a^b c \cdot f(x)\,dx = c \cdot \int_a^b f(x)\,dx$` },
          { text: R`$\int_a^b f(x)\,dx = \int_a^c f(x)\,dx + \int_c^b f(x)\,dx$`, condition: 'relation de Chasles' },
        ],
      },
      {
        title: 'Primitives et théorème fondamental',
        formulas: [
          { text: R`$F' = f$ ; $\int f(x)\,dx = F(x) + k$`, condition: R`$k$ réel` },
          { text: R`$A(x) = \int_a^x f(t)\,dt \implies A'(x) = f(x)$`, condition: R`$f$ continue sur $[a\,;b]$` },
          { text: R`$\int_a^b f(x)\,dx = [F(x)]_a^b = F(b) - F(a)$`, condition: R`$F$ primitive de $f$` },
        ],
      },
      {
        title: 'Primitives usuelles',
        formulas: [
          { text: R`$\int x^n\,dx = \dfrac{x^{n+1}}{n+1} + k$`, condition: R`$n \neq -1$` },
          { text: R`$\int \dfrac{1}{x}\,dx = \ln|x| + k$ ; $\int e^x\,dx = e^x + k$ ; $\int a^x\,dx = \dfrac{a^x}{\ln a} + k$` },
          { text: R`$\int \sin x\,dx = -\cos x + k$ ; $\int \cos x\,dx = \sin x + k$` },
          { text: R`$\int \dfrac{1}{\cos^2 x}\,dx = \tan x + k$` },
        ],
      },
      {
        title: 'Fonctions composées et méthodes',
        formulas: [
          { text: R`$\int f\big(g(x)\big) \cdot g'(x)\,dx = F\big(g(x)\big) + k$`, condition: R`$u = g(x)$ : $\int f(u) \cdot u'\,dx = F(u) + k$` },
          { text: R`$\int u' u^n\,dx = \dfrac{u^{n+1}}{n+1} + k$ ; $\int \dfrac{u'}{u}\,dx = \ln|u| + k$`, condition: R`$n \neq -1$` },
          { text: R`$\int u' e^u\,dx = e^u + k$ ; $\int u' \sin u\,dx = -\cos u + k$ ; $\int u' \cos u\,dx = \sin u + k$` },
          { text: R`$\int f(x) \cdot g'(x)\,dx = f(x) \cdot g(x)$ $ {}- \int f'(x) \cdot g(x)\,dx$`, condition: 'intégration par parties' },
        ],
      },
      {
        title: 'Aires, volumes, valeur moyenne',
        formulas: [
          { text: R`$\mathcal{A} = \int_a^b f(x)\,dx$ si $f \geq 0$ ; $\mathcal{A} = -\int_a^b f(x)\,dx$ si $f \leq 0$`, condition: 'sinon, découper aux racines' },
          { text: R`$\mathcal{A} = \int_a^b \big(f(x) - g(x)\big)\,dx$`, condition: R`$f(x) \geq g(x)$ sur $[a\,;b]$` },
          { text: R`$V = \pi \int_a^b \big(f(x)\big)^2\,dx$`, condition: R`rotation autour de l'axe $Ox$` },
          { text: R`valeur moyenne $= \dfrac{1}{b-a}\int_a^b f(x)\,dx$` },
        ],
      },
    ],
  },

  recap: {
    items: [
      R`**Intégrale définie** : $\int_a^b f(x)\,dx$ est la limite des sommes de rectangles $f(a_1)\Delta x + \ldots + f(a_n)\Delta x$ ; si $f \geq 0$, c'est l'aire sous la courbe.`,
      R`**Valeurs approchées** : rectangles (borne inférieure, borne supérieure, point milieu) ou trapèzes $\dfrac{1}{2}\big(f(x_i) + f(x_{i+1})\big)\Delta x$.`,
      R`**Propriétés** : $\int_a^a f = 0$, $\int_a^b f = -\int_b^a f$, somme, nombre devant, relation de Chasles $\int_a^b f = \int_a^c f + \int_c^b f$.`,
      R`**Primitive** : $F' = f$ ; $\int f(x)\,dx = F(x) + k$ est une famille de fonctions, $\int_a^b f(x)\,dx$ un nombre.`,
      R`**Théorème fondamental** : $A(x) = \int_a^x f(t)\,dt$ vérifie $A' = f$ ; $\int_a^b f(x)\,dx = [F(x)]_a^b = F(b) - F(a)$.`,
      R`**Calcul de primitives** : tableaux, $\int f(u) \cdot u'\,dx = F(u) + k$, substitution, changement de variable, intégration par parties.`,
      R`**Aires** : $\int_a^b f(x)\,dx$ si $f \geq 0$, $-\int_a^b f(x)\,dx$ si $f \leq 0$, $\int_a^b \big(f(x) - g(x)\big)\,dx$ si $f \geq g$.`,
      R`**Volumes** : $V = \pi\int_a^b \big(f(x)\big)^2\,dx$ ; **valeur moyenne** : $\dfrac{1}{b-a}\int_a^b f(x)\,dx$.`,
    ],
    checklist: {
      label: 'Je sais…',
      items: [
        R`encadrer une aire par des rectangles et approcher une intégrale par les trapèzes ;`,
        R`utiliser les propriétés de l'intégrale, dont la relation de Chasles ;`,
        R`vérifier une primitive en la dérivant et trouver celle qui vérifie $F(x_0) = y_0$ ;`,
        R`calculer une primitive avec les tableaux, par substitution ou par parties ;`,
        R`calculer $\int_a^b f(x)\,dx = F(b) - F(a)$, en changeant les bornes si je change de variable ;`,
        R`calculer une aire en découpant aux racines ou aux points d'intersection ;`,
        R`calculer un volume de révolution et une valeur moyenne.`,
      ],
    },
    entrainement: {
      kind: 'entrainement',
      title: 'Quiz vrai/faux : réviser tout le chapitre',
      generatorId: '64gen27',
      description: [
        'Choisis un thème et teste-toi sur tout le chapitre : des affirmations déjà écrites, une seule tentative par ' +
          'question. La justification est toujours montrée.',
      ],
      chantier: '6e-4h',
      whereLabel: '6e (4h) → « 2. Intégrales et primitives »',
    },
  },

  lexique: lexiqueIntegralesPrimitives,
}
