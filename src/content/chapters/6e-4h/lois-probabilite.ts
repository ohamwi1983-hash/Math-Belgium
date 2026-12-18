import type { ChapterContent } from '../../types'
import { sectionsDiscretes } from './lois-probabilite/partie-discretes'
import { sectionsContinues } from './lois-probabilite/partie-continues'
import { sectionsNormale } from './lois-probabilite/partie-normale'
import { sectionsPoisson } from './lois-probabilite/partie-poisson'
import { lexiqueLoisProbabilite } from '../../lexiques/6e-4h/lois-probabilite'

const R = String.raw

/**
 * 6e (4h) — Variables aléatoires et lois de probabilités (manuel 4h, chapitre 7 : introduction p. 215, explorations 1–4
 * p. 216–220, synthèses 1–11 p. 221–233, exercices 1–43 p. 239–253 ; p. 234–238 « Outils numériques » non fournies).
 * Décision du professeur (15/12/2026) : c'est le chapitre suivant de 6e math 4h. On part de `6e-6h/variables-aleatoires`
 * (inchangé) et on garde ce que fait le manuel 4h, dans SON ordre et avec SES notations (X, xᵢ, pᵢ, E(X), V(X), σ(X),
 * F(x), B(n ; p), N(μ ; σ), T = (X − μ)/σ, Cₙᵏ, épreuve et schéma de Bernoulli, densité de probabilité).
 * Retirés : Bayes, correction de continuité, inégalité de Tchebychev, transformation affine comme notion, tirage sans
 * remise comme loi nommée, valeur la plus probable, seuil d'alerte, choix du modèle comme théorie, « trouver n » comme
 * théorie, retrouver μ et σ par un système.
 * 12 points en 4 parties : « Variables aléatoires discrètes » 1–4 (synthèses 1 à 4), « Variables aléatoires continues »
 * 5–7 (synthèses 5 à 7), « La loi normale » 8–11 (synthèses 8 à 11), « Pour aller plus loin » 12 (complément : la loi de
 * Poisson, exercices 34–43).
 * SLUG `lois-probabilite` (et non `variables-aleatoires`, pris par la 6e (6h)) : plusieurs registres du site cherchent un
 * chapitre par son slug SEUL ; deux chapitres de même slug s'y écraseraient. Le titre reste celui du manuel.
 * En français simple : déclaré dans `scripts/lisibilite/chapitres-francais-simple.json`, mots du cours dans
 * `src/content/lexiques/6e-4h/lois-probabilite.ts`. Historique : `.claude/rules/content-history.md`, « 6e (4h), Chapitre 7 ».
 */
export const loisProbabilite: ChapterContent = {
  level: '6e (4h)',
  levelSlug: '6e-4h',
  chapterNumber: 7,
  title: 'Variables aléatoires et lois de probabilités',
  slug: 'lois-probabilite',
  lede:
    'Combien un jeu rapporte-t-il en moyenne ? Quelle est la chance de réussir 3 questions sur 5 en répondant au hasard ? ' +
    'Ce chapitre associe un nombre à chaque issue d’une expérience : une **variable aléatoire**. Tu calcules sa loi, son ' +
    '**espérance** et sa **variance**, puis tu rencontres la **loi binomiale**, les lois continues et la **loi normale**.',
  intro: {
    title: 'Avant de commencer : de la probabilité d’un événement à une loi',
    blocks: [
      {
        kind: 'para',
        text: R`Jusqu'ici, tu as calculé la probabilité d'un événement ([[6e-4h/probabilite]]). Dans ce chapitre, on regarde **tous** les résultats possibles d'une expérience aléatoire. À chacun, on associe un nombre : un gain, un nombre de succès, une mesure. Cette fonction s'appelle une **variable aléatoire**.`,
      },
      {
        kind: 'para',
        text: R`Une variable aléatoire peut être **discrète** : elle ne prend que des valeurs isolées. On donne alors la probabilité de chaque valeur : c'est sa loi. Elle peut aussi être **continue** : elle prend toutes les valeurs d'un intervalle. On utilise alors une densité de probabilité et des intégrales ([[6e-4h/integrales-primitives]]).`,
      },
      {
        kind: 'para',
        text: R`Le chapitre suit ce chemin. D'abord les variables discrètes et la loi binomiale (points [[#variable-discrete..#loi-binomiale]]). Puis les variables continues (points [[#variable-continue..#loi-uniforme-continue]]). Ensuite la loi normale, la courbe en cloche (points [[#loi-normale..#approximation-normale]]). Enfin, un complément sur la loi de Poisson (point [[#loi-poisson]]).`,
      },
      {
        kind: 'rappel',
        label: 'Ce que tu sais déjà',
        items: [
          R`Quand toutes les issues ont la même chance, $P(A)$ $= \dfrac{\text{nombre de cas favorables}}{\text{nombre de cas possibles}}$.`,
          R`Le nombre de façons de choisir $p$ éléments parmi $n$, sans ordre, est $C_n^p = \dfrac{n!}{p!\,(n-p)!}$ ([[6e-4h/combinatoire#combinaisons]]).`,
          R`La moyenne et l'écart-type d'une série statistique ([[4e/statistique-descriptive#variance-ecart-type]]) ; l'intégrale d'une fonction positive est une aire.`,
        ],
      },
      {
        kind: 'historique',
        titre: 'Du hasard aux fréquences',
        text: R`Dans « Ars conjectandi » (1713), **Jacques Bernoulli** explique comment retrouver après coup une probabilité inconnue. Il suffit d'observer de très nombreux essais semblables. Ce chapitre arrive de la même façon à la loi normale : en partant des fréquences de 1 000 sachets de sucre. La courbe en cloche de cette loi apparaît déjà chez **Abraham de Moivre** (1667–1754). Son expression utilise la fonction exponentielle et le calcul intégral.`,
      },
    ],
  },

  sections: [...sectionsDiscretes, ...sectionsContinues, ...sectionsNormale, ...sectionsPoisson],

  formulaire: {
    groups: [
      {
        title: 'Variable aléatoire discrète',
        formulas: [
          { text: R`$p_1 + p_2 + \cdots + p_n = 1$`, condition: R`$p_i = P(X = x_i)$` },
          { text: R`$F(x) = P(X \leq x)$` },
          { text: R`$E(X) = p_1x_1 + p_2x_2 + \cdots + p_nx_n$` },
          { text: R`$V(X) = \displaystyle\sum_{i=1}^{n} p_i\,[x_i - E(X)]^2$ $= E(X^2) - [E(X)]^2$` },
          { text: R`$\sigma(X) = \sqrt{V(X)}$` },
          { text: R`$E(X) = 0$`, condition: 'jeu équitable' },
        ],
      },
      {
        title: 'Loi uniforme discrète',
        formulas: [
          { text: R`$P(X = x_i) = \dfrac{1}{n}$`, condition: R`$n$ valeurs de même probabilité` },
          { text: R`$E(X) = \dfrac{n+1}{2}$ et $V(X) = \dfrac{n^2-1}{12}$`, condition: R`valeurs $1, 2, \ldots, n$` },
        ],
      },
      {
        title: 'Loi binomiale',
        formulas: [
          { text: R`$P(X = k) = C_n^k\,p^k(1-p)^{n-k}$`, condition: R`$X \sim \mathcal{B}(n\,;p)$` },
          { text: R`$E(X) = np$ ; $V(X) = np(1-p)$ ; $\sigma(X) = \sqrt{np(1-p)}$` },
          { text: R`$P(X \geq 1) = 1 - (1-p)^n$`, condition: 'au moins un succès' },
        ],
      },
      {
        title: 'Variable aléatoire continue',
        formulas: [
          { text: R`$\displaystyle\int_u^v f(t)\,dt = 1$`, condition: R`$f$ continue et positive sur $[u\,;v]$` },
          { text: R`$P(a \leq X \leq b) = \displaystyle\int_a^b f(t)\,dt$ $= F(b) - F(a)$` },
          { text: R`$P(X = a) = 0$ ; $F' = f$` },
          { text: R`$E(X) = \displaystyle\int_u^v t\,f(t)\,dt$` },
          { text: R`$V(X)$ $= \displaystyle\int_u^v [t - E(X)]^2 f(t)\,dt$` },
        ],
      },
      {
        title: 'Loi uniforme continue',
        formulas: [
          { text: R`$f(x) = \dfrac{1}{b-a}$ sur $[a\,;b]$`, condition: R`$P(c \leq X \leq d) = \dfrac{d-c}{b-a}$` },
          { text: R`$E(X) = \dfrac{a+b}{2}$ ; $V(X) = \dfrac{(b-a)^2}{12}$ ; $\sigma(X) = \dfrac{b-a}{2\sqrt{3}}$` },
          { text: R`$P(a < X < b) = b - a$`, condition: R`loi uniforme sur $[0\,;1]$` },
        ],
      },
      {
        title: 'Loi normale',
        formulas: [
          { text: R`$f(x) = \dfrac{1}{\sigma\sqrt{2\pi}}\,e^{-\frac{1}{2}\left(\frac{x-\mu}{\sigma}\right)^2}$`, condition: R`$X \sim \mathcal{N}(\mu\,;\sigma)$` },
          { text: R`$68{,}3\,\%$ ; $95{,}4\,\%$ ; $99{,}7\,\%$`, condition: R`dans $[\mu - k\sigma\,;\mu + k\sigma]$, $k = 1$, $2$, $3$` },
          { text: R`$T = \dfrac{X - \mu}{\sigma}$ suit $\mathcal{N}(0\,;1)$`, condition: R`$\Phi(t) = P(T \leq t)$` },
          { text: R`$P(X \leq a) = \Phi\!\left(\dfrac{a - \mu}{\sigma}\right)$ ; $P(X > a) = 1 - P(X \leq a)$` },
          { text: R`$\Phi(-t) = 1 - \Phi(t)$ ; $P(a \leq T \leq b) = \Phi(b) - \Phi(a)$` },
          { text: R`$a = \mu + t\,\sigma$`, condition: R`retrouver $a$` },
          { text: R`$\mu = np$ ; $\sigma = \sqrt{np(1-p)}$`, condition: R`approcher $\mathcal{B}(n\,;p)$ : $n > 30$, $0{,}3 < p < 0{,}7$` },
        ],
      },
      {
        title: 'Loi de Poisson (complément)',
        formulas: [
          { text: R`$P(X = k) = \dfrac{\lambda^k}{k!}\,e^{-\lambda}$ ; $E(X) = V(X) = \lambda$` },
          { text: R`$\lambda = np$`, condition: R`approcher $\mathcal{B}(n\,;p)$ : $n \geq 30$, $p \leq 0{,}1$, $np \leq 15$` },
        ],
      },
    ],
  },

  recap: {
    items: [
      R`**Variable aléatoire** : $X$ associe un nombre $x_i$ à chaque issue ; **discrète** si ses valeurs sont isolées. Sa **loi** donne les $p_i = P(X = x_i)$, de somme 1 ; $F(x) = P(X \leq x)$.`,
      R`**Espérance** : $E(X) = \sum p_i\,x_i$ ; **variance** : $V(X) = \sum p_i\,[x_i - E(X)]^2$ $= E(X^2) - [E(X)]^2$ ; **écart-type** : $\sigma(X) = \sqrt{V(X)}$. Jeu équitable : $E(X) = 0$.`,
      R`**Loi uniforme discrète** sur $\{1\,;\ldots\,;n\}$ : $E(X) = \dfrac{n+1}{2}$, $V(X) = \dfrac{n^2-1}{12}$.`,
      R`**Loi binomiale** $\mathcal{B}(n\,;p)$ : $P(X = k) = C_n^k\,p^k(1-p)^{n-k}$ ; $E(X) = np$, $V(X) = np(1-p)$.`,
      R`**Variable continue** : densité $f$ d'aire 1 ; $P(a \leq X \leq b) = \displaystyle\int_a^b f(t)\,dt$ ; $P(X = a) = 0$ ; $F' = f$.`,
      R`**Loi uniforme** sur $[a\,;b]$ : densité $\dfrac{1}{b-a}$, $E(X) = \dfrac{a+b}{2}$, $V(X) = \dfrac{(b-a)^2}{12}$.`,
      R`**Loi normale** $\mathcal{N}(\mu\,;\sigma)$ : courbe en cloche, environ $68{,}3\,\%$, $95{,}4\,\%$ et $99{,}7\,\%$ dans $\mu \pm \sigma$, $\mu \pm 2\sigma$, $\mu \pm 3\sigma$.`,
      R`**Calcul** : $T = \dfrac{X - \mu}{\sigma}$ suit $\mathcal{N}(0\,;1)$ ; $P(X \leq a) = \Phi\!\left(\dfrac{a-\mu}{\sigma}\right)$ ; $\Phi(-t) = 1 - \Phi(t)$ ; $a = \mu + t\,\sigma$.`,
      R`**Approximation** : si $n > 30$ et $0{,}3 < p < 0{,}7$, $\mathcal{B}(n\,;p) \approx \mathcal{N}\big(np\,;\sqrt{np(1-p)}\big)$.`,
      R`**Loi de Poisson** (complément) : $P(X = k) = \dfrac{\lambda^k}{k!}\,e^{-\lambda}$, $E(X) = V(X) = \lambda$.`,
    ],
    checklist: {
      label: 'Je sais…',
      items: [
        R`écrire la loi d'une variable aléatoire discrète et vérifier que la somme des probabilités vaut 1 ;`,
        R`calculer $E(X)$, $V(X)$ et $\sigma(X)$, et dire si un jeu est équitable ;`,
        R`reconnaître un schéma de Bernoulli et calculer avec la loi binomiale ;`,
        R`vérifier qu'une fonction est une densité et calculer une probabilité comme une aire ;`,
        R`me ramener à la loi normale centrée réduite et lire la table dans les deux sens ;`,
        R`approcher une loi binomiale par une loi normale quand les conditions sont vérifiées.`,
      ],
    },
    forward: R`Ces lois servent partout où le hasard se mesure : jeux, contrôle de qualité, sondages, médecine, assurance.`,
    entrainement: {
      kind: 'entrainement',
      title: 'Quiz vrai/faux : réviser tout le chapitre',
      generatorId: '64gen97',
      description: [
        'Choisis un thème et teste-toi sur tout le chapitre : des affirmations déjà écrites, une seule tentative par ' +
          'question. La justification est toujours montrée.',
      ],
      chantier: '6e-4h',
      whereLabel: '6e (4h) → « 7. Variables aléatoires et lois de probabilités »',
    },
  },

  lexique: lexiqueLoisProbabilite,
}
