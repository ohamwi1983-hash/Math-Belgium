import type { ChapterSection, FormulaireGroupe } from '../../../types'

/**
 * 5e (6h) — Équations et inéquations trigonométriques, partie A « Formules trigonométriques » (points 1 à 3).
 * Manuel du professeur, chapitre « Équations et inéquations trigonométriques » : introduction p. 286–287 (Ptolémée,
 * Simpson, Carnot), explorations 1 à 3 p. 288–289, synthèses 1 à 5 p. 291–292, exercices 1, 2, 4, 5, 6, 16
 * p. 302–309. Décisions du professeur (08/12/2026) : démonstrations complètes, en douceur, repliables ; formules de
 * Simpson démontrées par p = a + b et q = a − b ; exercice 2 (Ptolémée) et exercice 4 (dérivée de sin par Simpson)
 * en approfondissement facultatif. Cartes : 56gen122 aux trois points. Nombres recalculés :
 * `scratchpad/c56-eqtrig/cours/calculs.py`.
 */

const R = String.raw
const RAD = Math.PI / 180

/** Points de la figure du point 1 : a = 210°, b = 130°, a − b = 80°. */
const FA = 210 * RAD
const FB = 130 * RAD
const FC = 80 * RAD

/** Figure de Ptolémée : diamètre [AC] = 1, angle BAC = 50°, angle DAC = 35°. */
const PB = { x: -0.5 + Math.cos(50 * RAD) ** 2, y: Math.cos(50 * RAD) * Math.sin(50 * RAD) }
const PD = { x: -0.5 + Math.cos(35 * RAD) ** 2, y: -Math.cos(35 * RAD) * Math.sin(35 * RAD) }

const carte122 = {
  kind: 'entrainement' as const,
  title: 'Formules trigonométriques',
  generatorId: '56gen122',
  description: [
    'Valeur exacte par une formule (sin 15°, cos 7π⁄12…). Calcul de sin(a ± b) ou de cos 2a avec les quadrants. Passage d’un produit à une somme, ou l’inverse.',
  ],
  chantier: '5e-6h',
  whereLabel: '5e (6h) → « 122. Formules trigonométriques »',
}

export const sectionsFormules: ChapterSection[] = [
  // ═══════════════════════════════════════════════════════════════════════════════════════════
  // Point 1 — exploration 1, exploration 2 (AB² = CP²), synthèse 1, exercice 1 (autre démonstration), exercice 5 A,
  // exercice 2 (Ptolémée) en facultatif.
  {
    id: 'formules-addition',
    number: 1,
    title: "Formules d'addition",
    kicker: 'sin(a + b) ≠ sin a + sin b ; cos(a − b) par AB² = CP² ; sin, cos et tan de a ± b ; valeurs exactes',
    titreCourt: "Formules d'addition",
    partie: 'Formules trigonométriques',
    essentiel: [
      R`En général, $\sin(a + b) \neq \sin a + \sin b$. Pour une somme ou une différence d'angles, on utilise les **formules d'addition**.`,
      R`$\cos(a - b) = \cos a\cos b + \sin a\sin b$ et $\sin(a + b) = \sin a\cos b + \cos a\sin b$. Pour $\cos(a + b)$ et $\sin(a - b)$, un signe change.`,
      R`$\tan(a + b) = \dfrac{\tan a + \tan b}{1 - \tan a\tan b}$, quand toutes les tangentes existent.`,
    ],
    enTroisPhrases: [
      R`Le sinus d'une somme n'est pas la somme des sinus.`,
      R`La formule de départ est $\cos(a - b) = \cos a\cos b + \sin a\sin b$.`,
      R`Avec $15^\circ = 45^\circ - 30^\circ$, ces formules donnent des valeurs exactes.`,
    ],
    cartes: [
      { question: R`Que vaut $\cos(a - b)$ ?`, reponse: R`$\cos a\cos b + \sin a\sin b$.` },
      { question: R`Que vaut $\sin(a + b)$ ? Et $\sin(a - b)$ ?`, reponse: R`$\sin a\cos b + \cos a\sin b$ ; $\sin a\cos b - \cos a\sin b$.` },
      { question: R`Donne la valeur exacte de $\sin 15^\circ$.`, reponse: R`$\sin(45^\circ - 30^\circ) = \dfrac{\sqrt{6} - \sqrt{2}}{4}$.` },
      { question: R`Pourquoi $\sin\left(\dfrac{\pi}{6} + \dfrac{\pi}{3}\right) \neq \sin\dfrac{\pi}{6} + \sin\dfrac{\pi}{3}$ ?`, reponse: R`À gauche, on trouve $\sin\dfrac{\pi}{2} = 1$. À droite, $\dfrac{1}{2} + \dfrac{\sqrt{3}}{2} \approx 1{,}366$.` },
    ],
    utilise: [
      {
        cible: '5e-6h/fonctions-trigonometriques#sinus-cosinus',
        poids: 'indispensable',
        rappel: R`Le point image de $x$ sur le cercle trigonométrique a pour coordonnées $(\cos x\,;\sin x)$. Angles associés : $\cos(-a) = \cos a$, $\sin(-a) = -\sin a$, $\cos\left(\dfrac{\pi}{2} - a\right) = \sin a$ et $\sin\left(\dfrac{\pi}{2} - a\right) = \cos a$.`,
      },
      { cible: '5e-6h/fonctions-trigonometriques#tangente', poids: 'utile' },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`Tu connais les sinus et cosinus de $30^\circ$, $45^\circ$ et $60^\circ$. Mais que vaut $\sin 15^\circ$ ? Ou $\cos 75^\circ$ ? Ce point donne le sinus, le cosinus et la tangente d'une somme $a + b$ et d'une différence $a - b$. Ce sont les **formules d'addition**.`,
      },
      {
        kind: 'wrongRight',
        wrongTag: 'faux — erreur tentante',
        wrong: R`$\sin(a + b) = \sin a + \sin b$`,
        rightTag: 'contre-exemple : a = π⁄6 et b = π⁄3',
        right: R`$\sin\dfrac{\pi}{6} + \sin\dfrac{\pi}{3} = \dfrac{1}{2} + \dfrac{\sqrt{3}}{2}$ $\approx 1{,}366$, mais $\sin\dfrac{\pi}{2} = 1$.`,
      },
      {
        kind: 'intuition',
        label: 'À la calculatrice',
        text: R`Règle la calculatrice en mode Radian. On trouve $\cos\dfrac{3\pi}{7} \approx 0{,}2225$, $\cos\dfrac{2\pi}{7} \approx 0{,}6235$ et $\cos\dfrac{5\pi}{7} \approx -0{,}6235$. La somme $\cos\dfrac{3\pi}{7} + \cos\dfrac{2\pi}{7} \approx 0{,}8460$ n'est pas $\cos\dfrac{5\pi}{7}$. La différence vaut environ $-0{,}4010$, alors que $\cos\dfrac{\pi}{7} \approx 0{,}9010$. Le cosinus d'une somme n'est donc pas la somme des cosinus.`,
      },
      { kind: 'subheading', text: 'Découvrir cos(a − b) sur le cercle' },
      {
        kind: 'para',
        text: R`Sur le cercle trigonométrique de centre O, place quatre points : $A(\cos a\,;\sin a)$, $B(\cos b\,;\sin b)$, $C\big(\cos(a - b)\,;\sin(a - b)\big)$ et $P(1\,;0)$. Une **corde** est un segment qui relie deux points d'un cercle. Les cordes [AB] et [CP] vont jouer le rôle principal.`,
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'vectorPlane',
          xMin: -1.6,
          xMax: 1.6,
          yMin: -1.5,
          yMax: 1.5,
          circle: { cx: 0, cy: 0, r: 1, tone: 'faint' },
          vectors: [
            { from: { x: 0, y: 0 }, to: { x: Math.cos(FA), y: Math.sin(FA) }, tone: 'faint', arrow: false },
            { from: { x: 0, y: 0 }, to: { x: Math.cos(FB), y: Math.sin(FB) }, tone: 'faint', arrow: false },
            { from: { x: 0, y: 0 }, to: { x: Math.cos(FC), y: Math.sin(FC) }, tone: 'faint', arrow: false },
            { from: { x: Math.cos(FA), y: Math.sin(FA) }, to: { x: Math.cos(FB), y: Math.sin(FB) }, tone: 'accent', arrow: false },
            { from: { x: Math.cos(FC), y: Math.sin(FC) }, to: { x: 1, y: 0 }, tone: 'good', arrow: false },
          ],
          angleArcs: [
            { cx: 0, cy: 0, fromDeg: 130, toDeg: 210, radiusPx: 26, tone: 'accent', label: 'a − b' },
            { cx: 0, cy: 0, fromDeg: 0, toDeg: 80, radiusPx: 26, tone: 'good', label: 'a − b' },
          ],
          points: [
            { x: 0, y: 0, label: 'O', tone: 'ink', labelPos: 'below' },
            { x: 1, y: 0, label: 'P', tone: 'good', labelPos: 'below' },
            { x: Math.cos(FA), y: Math.sin(FA), label: 'A', tone: 'accent', labelPos: 'left' },
            { x: Math.cos(FB), y: Math.sin(FB), label: 'B', tone: 'accent', labelPos: 'left' },
            { x: Math.cos(FC), y: Math.sin(FC), label: 'C', tone: 'good', labelPos: 'above' },
          ],
          caption: R`ici $a = 210^\circ$ et $b = 130^\circ$. L'angle de B à A et l'angle de P à C mesurent tous les deux $a - b = 80^\circ$. Les cordes [AB] (orange) et [CP] (vert) ont donc la même longueur`,
        },
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — cos(a − b) à partir de AB² = CP²',
        blocks: [
          {
            kind: 'para',
            text: R`**Étape 1 — deux cordes égales.** Fais tourner le cercle autour de O d'un angle $-b$. Le point B arrive en P, et le point A arrive en C. Une rotation garde les longueurs : $AB = CP$, donc $AB^2 = CP^2$.`,
          },
          {
            kind: 'para',
            text: R`**Étape 2 — calculer AB².** Avec la distance entre deux points : $AB^2 = (\cos a - \cos b)^2 + (\sin a - \sin b)^2$. On développe : $\cos^2 a - 2\cos a\cos b + \cos^2 b$ $+ \sin^2 a - 2\sin a\sin b + \sin^2 b$.`,
          },
          {
            kind: 'para',
            text: R`Or $\cos^2 a + \sin^2 a = 1$ et $\cos^2 b + \sin^2 b = 1$. Il reste $AB^2 = 2 - 2(\cos a\cos b + \sin a\sin b)$.`,
          },
          {
            kind: 'para',
            text: R`**Étape 3 — calculer CP².** $CP^2 = \big(\cos(a - b) - 1\big)^2 + \sin^2(a - b)$. On développe : $\cos^2(a - b) - 2\cos(a - b)$ $+ 1 + \sin^2(a - b)$ $= 2 - 2\cos(a - b)$.`,
          },
          {
            kind: 'para',
            text: R`**Étape 4 — conclure.** $AB^2 = CP^2$ donne $2 - 2(\cos a\cos b + \sin a\sin b)$ $= 2 - 2\cos(a - b)$. On simplifie : $\cos(a - b) = \cos a\cos b + \sin a\sin b$.`,
          },
        ],
      },
      {
        kind: 'atelier',
        tag: 'formule-addition-widget',
        label: 'Manipule toi-même : deux cordes égales, une formule',
        caption:
          'Règle les angles a et b, ou déplace A et B sur le cercle. ' +
          'Les cordes [AB] et [CP] gardent la même longueur. ' +
          'Compare ensuite cos(a − b) et cos a cos b + sin a sin b : les deux nombres sont toujours égaux.',
      },
      { kind: 'subheading', text: "Les six formules d'addition" },
      {
        kind: 'definition',
        label: "Formules d'addition",
        items: [
          R`$\cos(a - b) = \cos a\cos b + \sin a\sin b$ et $\cos(a + b) = \cos a\cos b - \sin a\sin b$.`,
          R`$\sin(a + b) = \sin a\cos b + \cos a\sin b$ et $\sin(a - b) = \sin a\cos b - \cos a\sin b$.`,
          R`$\tan(a + b) = \dfrac{\tan a + \tan b}{1 - \tan a\tan b}$ et $\tan(a - b) = \dfrac{\tan a - \tan b}{1 + \tan a\tan b}$.`,
          R`Les deux dernières formules demandent que $\tan a$, $\tan b$ et la tangente de gauche existent.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — cos(a + b), sin(a ± b) et tan(a ± b)',
        blocks: [
          {
            kind: 'para',
            text: R`**Étape 1 — cos(a + b).** On écrit $a + b = a - (-b)$. La formule de $\cos(a - b)$ donne $\cos(a + b)$ $= \cos a\cos(-b) + \sin a\sin(-b)$. Or $\cos(-b) = \cos b$ et $\sin(-b) = -\sin b$. Donc $\cos(a + b) = \cos a\cos b - \sin a\sin b$.`,
          },
          {
            kind: 'para',
            text: R`**Étape 2 — sin(a − b).** On utilise $\sin\theta = \cos\left(\dfrac{\pi}{2} - \theta\right)$. Alors $\sin(a - b) = \cos\left(\left(\dfrac{\pi}{2} - a\right) + b\right)$. Par l'étape 1, c'est $\cos\left(\dfrac{\pi}{2} - a\right)\cos b - \sin\left(\dfrac{\pi}{2} - a\right)\sin b$. Donc $\sin(a - b) = \sin a\cos b - \cos a\sin b$.`,
          },
          {
            kind: 'para',
            text: R`**Étape 3 — sin(a + b).** On remplace $b$ par $-b$ dans l'étape 2 : $\sin(a + b) = \sin a\cos(-b) - \cos a\sin(-b)$ $= \sin a\cos b + \cos a\sin b$.`,
          },
          {
            kind: 'para',
            text: R`**Étape 4 — tan(a + b).** $\tan(a + b) = \dfrac{\sin(a + b)}{\cos(a + b)}$ $= \dfrac{\sin a\cos b + \cos a\sin b}{\cos a\cos b - \sin a\sin b}$. On divise le haut et le bas par $\cos a\cos b$, qui n'est pas nul. On obtient $\dfrac{\tan a + \tan b}{1 - \tan a\tan b}$. Pour $\tan(a - b)$, on remplace $b$ par $-b$ : $\tan(-b) = -\tan b$.`,
          },
        ],
      },
      {
        kind: 'astuce',
        label: 'Pour retenir les signes',
        text: R`Pour le cosinus, on garde « cos cos » et « sin sin », et le signe change : $\cos(a - b)$ s'écrit avec $+$. Pour le sinus, on mélange « sin cos » et « cos sin », et le signe reste le même. Vérifie avec $b = 0$ : tu dois retrouver $\cos a$ et $\sin a$.`,
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — une autre preuve avec la loi des cosinus (facultatif)',
        blocks: [
          {
            kind: 'para',
            text: R`Prends le triangle OAB, avec $OA = OB = 1$ et l'angle $\widehat{AOB} = a - b$. La **loi des cosinus** donne la longueur d'un côté à partir des deux autres et de l'angle entre eux : $AB^2 = 1^2 + 1^2 - 2 \cdot 1 \cdot 1 \cdot \cos(a - b)$ $= 2 - 2\cos(a - b)$.`,
          },
          {
            kind: 'para',
            text: R`La distance entre $A(\cos a\,;\sin a)$ et $B(\cos b\,;\sin b)$ donne, comme plus haut, $AB^2 = 2 - 2(\cos a\cos b + \sin a\sin b)$. On compare les deux résultats : $\cos(a - b) = \cos a\cos b + \sin a\sin b$.`,
          },
        ],
      },
      { kind: 'subheading', text: 'Calculer des valeurs exactes' },
      {
        kind: 'exemple',
        badge: 'sin 15° = sin(45° − 30°)',
        formula: R`Calcule la valeur exacte de $\sin 15^\circ$.`,
        steps: [
          { tag: 'écrire 15° avec des angles connus', text: R`$15^\circ = 45^\circ - 30^\circ$` },
          { tag: "formule d'addition du sinus", text: R`$\sin 15^\circ$ $= \sin 45^\circ\cos 30^\circ - \cos 45^\circ\sin 30^\circ$` },
          { tag: 'valeurs remarquables', text: R`$= \dfrac{\sqrt{2}}{2} \cdot \dfrac{\sqrt{3}}{2} - \dfrac{\sqrt{2}}{2} \cdot \dfrac{1}{2}$ $= \dfrac{\sqrt{6}}{4} - \dfrac{\sqrt{2}}{4}$` },
        ],
        result: { tag: 'valeur exacte (≈ 0,2588)', text: R`$\sin 15^\circ = \dfrac{\sqrt{6} - \sqrt{2}}{4}$` },
      },
      {
        kind: 'exemple',
        badge: 'sin(a + b) avec les quadrants',
        formula: R`On sait que $\sin a = -0{,}4$ avec $180^\circ < a < 270^\circ$, et $\cos b = \dfrac{1}{3}$ avec $0^\circ < b < 90^\circ$. Calcule $\sin(a + b)$, $\cos(a + b)$ et $\tan(a + b)$.`,
        steps: [
          { tag: 'cos a : troisième quadrant, donc cos a < 0', text: R`$\cos^2 a = 1 - \dfrac{4}{25}$ $= \dfrac{21}{25}$, donc $\cos a = -\dfrac{\sqrt{21}}{5}$` },
          { tag: 'sin b : premier quadrant, donc sin b > 0', text: R`$\sin^2 b = 1 - \dfrac{1}{9}$ $= \dfrac{8}{9}$, donc $\sin b = \dfrac{2\sqrt{2}}{3}$` },
          { tag: 'sin(a + b)', text: R`$-\dfrac{2}{5} \cdot \dfrac{1}{3} + \left(-\dfrac{\sqrt{21}}{5}\right) \cdot \dfrac{2\sqrt{2}}{3}$ $= -\dfrac{2 + 2\sqrt{42}}{15}$ $\approx -0{,}9974$` },
          { tag: 'cos(a + b)', text: R`$-\dfrac{\sqrt{21}}{5} \cdot \dfrac{1}{3} - \left(-\dfrac{2}{5}\right) \cdot \dfrac{2\sqrt{2}}{3}$ $= \dfrac{4\sqrt{2} - \sqrt{21}}{15}$ $\approx 0{,}0716$` },
        ],
        result: { tag: 'tan(a + b) = sin(a + b) ⁄ cos(a + b)', text: R`$\tan(a + b) \approx -13{,}93$` },
      },
      {
        kind: 'para',
        text: R`**Pour t'entraîner.** $\tan 75^\circ = \tan(45^\circ + 30^\circ)$ $= 2 + \sqrt{3}$. $\cos 150^\circ = -\dfrac{\sqrt{3}}{2}$. $\cos\dfrac{7\pi}{12} = \cos\left(\dfrac{\pi}{3} + \dfrac{\pi}{4}\right)$ $= \dfrac{\sqrt{2} - \sqrt{6}}{4}$. $\tan\dfrac{\pi}{12} = 2 - \sqrt{3}$. $\sin 435^\circ = \sin 75^\circ$ $= \dfrac{\sqrt{6} + \sqrt{2}}{4}$, comme $\sin\dfrac{5\pi}{12}$.`,
      },
      {
        kind: 'historique',
        titre: 'Ptolémée et sa table des cordes',
        text: R`Vers 150, à Alexandrie, l'astronome grec **Claude Ptolémée** écrit l'Almageste, un grand traité d'astronomie. Il y donne une table des cordes : la longueur de la corde de chaque angle, de demi-degré en demi-degré. Pour la remplir, il utilise un théorème sur les quadrilatères inscrits dans un cercle. Ce théorème contient, cachée, une formule d'addition. C'est pourquoi on l'appelle parfois « formule de Ptolémée », même s'il ne l'a pas écrite ainsi.`,
      },
      { kind: 'subheading', text: 'Pour aller plus loin (facultatif)' },
      {
        kind: 'para',
        text: R`Cette partie est facultative. Elle démontre le théorème de Ptolémée, puis en tire la formule de $\sin(a + b)$.`,
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — le théorème de Ptolémée et sin(a + b) (facultatif)',
        blocks: [
          {
            kind: 'para',
            text: R`**Le théorème.** Dans un quadrilatère ABCD dont les quatre sommets sont sur un même cercle, on a $AB \cdot CD + AD \cdot BC = AC \cdot BD$. Autrement dit : la somme des produits des côtés opposés vaut le produit des diagonales.`,
          },
          {
            kind: 'para',
            text: R`**Étape 1 — un point E.** Place E sur [BD] tel que $\widehat{BAE} = \widehat{CAD}$. Les angles $\widehat{ABD}$ et $\widehat{ACD}$ interceptent le même arc AD : ils sont égaux. Les triangles ABE et ACD ont donc deux angles égaux : ils sont semblables. D'où $\dfrac{AB}{AC} = \dfrac{BE}{CD}$, donc $AB \cdot CD = AC \cdot BE$.`,
          },
          {
            kind: 'para',
            text: R`**Étape 2 — une deuxième paire.** On a $\widehat{DAE} = \widehat{BAC}$ (on ajoute $\widehat{EAC}$ aux deux angles égaux). Et $\widehat{ADB} = \widehat{ACB}$ (même arc AB). Les triangles ADE et ACB sont semblables : $\dfrac{AD}{AC} = \dfrac{DE}{BC}$, donc $AD \cdot BC = AC \cdot DE$.`,
          },
          {
            kind: 'para',
            text: R`**Étape 3 — additionner.** $AB \cdot CD + AD \cdot BC = AC \cdot (BE + DE)$ $= AC \cdot BD$, car E est sur [BD].`,
          },
          {
            kind: 'illustration',
            illustration: {
              kind: 'vectorPlane',
              xMin: -0.8,
              xMax: 0.8,
              yMin: -0.75,
              yMax: 0.75,
              showAxes: false,
              circle: { cx: 0, cy: 0, r: 0.5, tone: 'faint' },
              vectors: [
                { from: { x: -0.5, y: 0 }, to: { x: 0.5, y: 0 }, tone: 'accent', arrow: false },
                { from: PB, to: PD, tone: 'good', arrow: false },
                { from: { x: -0.5, y: 0 }, to: PB, tone: 'ink', arrow: false },
                { from: PB, to: { x: 0.5, y: 0 }, tone: 'ink', arrow: false },
                { from: { x: 0.5, y: 0 }, to: PD, tone: 'ink', arrow: false },
                { from: PD, to: { x: -0.5, y: 0 }, tone: 'ink', arrow: false },
              ],
              angleArcs: [
                { cx: -0.5, cy: 0, fromDeg: 0, toDeg: 50, radiusPx: 34, label: 'b', tone: 'accent' },
                { cx: -0.5, cy: 0, fromDeg: -35, toDeg: 0, radiusPx: 46, label: 'a', tone: 'good' },
              ],
              points: [
                { x: -0.5, y: 0, label: 'A', tone: 'ink', labelPos: 'left' },
                { x: 0.5, y: 0, label: 'C', tone: 'ink', labelPos: 'right' },
                { x: PB.x, y: PB.y, label: 'B', tone: 'ink', labelPos: 'above' },
                { x: PD.x, y: PD.y, label: 'D', tone: 'ink', labelPos: 'below' },
              ],
              caption: R`[AC] est un diamètre de longueur 1 ; $\widehat{BAC} = b$ et $\widehat{DAC} = a$`,
            },
          },
          {
            kind: 'para',
            text: R`**Étape 4 — retrouver sin(a + b).** Prends [AC] diamètre, de longueur 1. Les triangles ABC et ADC sont rectangles en B et en D. Donc $AB = \cos b$, $BC = \sin b$, $AD = \cos a$ et $CD = \sin a$.`,
          },
          {
            kind: 'para',
            text: R`La corde [BD] est vue depuis A sous l'angle $a + b$. Dans un cercle de diamètre 1, une corde vue sous un angle $\theta$ mesure $\sin\theta$. Donc $BD = \sin(a + b)$.`,
          },
          {
            kind: 'para',
            text: R`Le théorème donne $\cos b \sin a + \cos a\sin b = 1 \cdot \sin(a + b)$. C'est la formule $\sin(a + b) = \sin a\cos b + \cos a\sin b$.`,
          },
        ],
      },
      carte122,
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════════════════════
  // Point 2 — exploration 3 a–b, synthèses 2 et 3, exercice 5 B, exercice 6 (quelques identités), exercice 16.
  {
    id: 'duplication-carnot',
    number: 2,
    title: 'Angle double et formules de Carnot',
    kicker: 'sin 2a, cos 2a (trois formes), tan 2a ; cos² a et sin² a avec cos 2a ; identités',
    titreCourt: 'Angle double, Carnot',
    partie: 'Formules trigonométriques',
    essentiel: [
      R`$\sin 2a = 2\sin a\cos a$ et $\tan 2a = \dfrac{2\tan a}{1 - \tan^2 a}$.`,
      R`$\cos 2a = \cos^2 a - \sin^2 a$ $= 2\cos^2 a - 1$ $= 1 - 2\sin^2 a$.`,
      R`**Formules de Carnot** : $\cos^2 a = \dfrac{1 + \cos 2a}{2}$ et $\sin^2 a = \dfrac{1 - \cos 2a}{2}$.`,
    ],
    enTroisPhrases: [
      R`On cherche le sinus et le cosinus d'un **angle double** $2a$.`,
      R`On pose $b = a$ dans les formules d'addition : $\sin 2a = 2\sin a\cos a$.`,
      R`$\cos 2a$ a trois formes ; deux d'entre elles donnent les formules de Carnot.`,
    ],
    cartes: [
      { question: R`Donne les trois formes de $\cos 2a$.`, reponse: R`$\cos^2 a - \sin^2 a$ ; $2\cos^2 a - 1$ ; $1 - 2\sin^2 a$.` },
      { question: R`Que vaut $\cos^2 a$ en fonction de $\cos 2a$ ?`, reponse: R`$\cos^2 a = \dfrac{1 + \cos 2a}{2}$ (formule de Carnot).` },
      { question: R`$\sin a = 0{,}6$ et $a$ est aigu : que vaut $\sin 2a$ ?`, reponse: R`$\cos a = 0{,}8$, donc $\sin 2a = 2 \cdot 0{,}6 \cdot 0{,}8$ $= 0{,}96$.` },
      { question: R`Comment savoir vite qu'une égalité n'est **pas** une identité ?`, reponse: R`On teste une valeur. Par exemple, $2\cos^2 x + 2 = 1 - \sin 2x$ donne $4 = 1$ pour $x = 0$ : elle est fausse.` },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`Un **angle double** est un angle $2a$, le double d'un angle $a$. Ses nombres trigonométriques s'écrivent avec ceux de $a$. Il suffit de poser $b = a$ dans les formules d'addition. On obtient ainsi les formules de duplication.`,
      },
      {
        kind: 'definition',
        label: 'Formules de duplication',
        items: [
          R`$\sin 2a = 2\sin a\cos a$.`,
          R`$\cos 2a = \cos^2 a - \sin^2 a$, ou encore $\cos 2a = 2\cos^2 a - 1$, ou encore $\cos 2a = 1 - 2\sin^2 a$.`,
          R`$\tan 2a = \dfrac{2\tan a}{1 - \tan^2 a}$, quand $\tan a$ et $\tan 2a$ existent.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — les formules de duplication',
        blocks: [
          {
            kind: 'para',
            text: R`**Étape 1 — sin 2a et tan 2a.** On pose $b = a$ : $\sin 2a = \sin(a + a)$ $= \sin a\cos a + \cos a\sin a$ $= 2\sin a\cos a$. De même, $\tan 2a = \dfrac{\tan a + \tan a}{1 - \tan a\tan a}$ $= \dfrac{2\tan a}{1 - \tan^2 a}$.`,
          },
          {
            kind: 'para',
            text: R`**Étape 2 — cos 2a.** $\cos 2a = \cos a\cos a - \sin a\sin a$ $= \cos^2 a - \sin^2 a$.`,
          },
          {
            kind: 'para',
            text: R`**Étape 3 — les deux autres formes.** L'**identité fondamentale** $\cos^2 a + \sin^2 a = 1$ donne $\sin^2 a = 1 - \cos^2 a$. Donc $\cos 2a = \cos^2 a - (1 - \cos^2 a)$ $= 2\cos^2 a - 1$. De même, avec $\cos^2 a = 1 - \sin^2 a$, on trouve $\cos 2a = 1 - 2\sin^2 a$.`,
          },
        ],
      },
      {
        kind: 'exemple',
        badge: 'angle aigu : sin a = 0,6',
        formula: R`On sait que $\sin a = 0{,}6$ et que $a$ est un angle aigu. Calcule $\sin 2a$, $\cos 2a$ et $\tan 2a$.`,
        steps: [
          { tag: 'cos a > 0, car a est aigu', text: R`$\cos^2 a = 1 - 0{,}36 = 0{,}64$, donc $\cos a = 0{,}8$` },
          { tag: 'sin 2a', text: R`$\sin 2a = 2 \cdot 0{,}6 \cdot 0{,}8$ $= 0{,}96$` },
          { tag: 'cos 2a', text: R`$\cos 2a = 0{,}64 - 0{,}36$ $= 0{,}28$` },
        ],
        result: { tag: 'tan 2a = sin 2a ⁄ cos 2a', text: R`$\tan 2a = \dfrac{0{,}96}{0{,}28}$ $= \dfrac{24}{7}$ $\approx 3{,}43$` },
      },
      {
        kind: 'exemple',
        badge: 'tan a = 5⁄3 dans le troisième quadrant',
        formula: R`On sait que $\tan a = \dfrac{5}{3}$ et que $\pi < a < \dfrac{3\pi}{2}$. Calcule $\sin 2a$, $\cos 2a$ et $\tan 2a$.`,
        steps: [
          { tag: 'tan 2a directement', text: R`$\tan 2a = \dfrac{2 \cdot \frac{5}{3}}{1 - \frac{25}{9}}$ $= \dfrac{\frac{10}{3}}{-\frac{16}{9}}$ $= -\dfrac{15}{8}$` },
          { tag: 'cos a : 1 + tan² a = 1 ⁄ cos² a, et cos a < 0', text: R`$\cos^2 a = \dfrac{1}{1 + \frac{25}{9}}$ $= \dfrac{9}{34}$, donc $\cos a = -\dfrac{3}{\sqrt{34}}$` },
          { tag: 'sin a = tan a · cos a', text: R`$\sin a = -\dfrac{5}{\sqrt{34}}$` },
          { tag: 'sin 2a et cos 2a', text: R`$\sin 2a = 2 \cdot \dfrac{15}{34}$ $= \dfrac{15}{17}$ ; $\cos 2a = \dfrac{9}{34} - \dfrac{25}{34}$ $= -\dfrac{8}{17}$` },
        ],
        result: { tag: 'contrôle : 15⁄17 ÷ (−8⁄17) = −15⁄8', text: R`$\sin 2a = \dfrac{15}{17}$, $\cos 2a = -\dfrac{8}{17}$, $\tan 2a = -\dfrac{15}{8}$` },
      },
      { kind: 'subheading', text: 'Les formules de Carnot' },
      {
        kind: 'para',
        text: R`Les deux dernières formes de $\cos 2a$ permettent d'écrire un carré, $\cos^2 a$ ou $\sin^2 a$, sans carré. On remplace un carré par un cosinus de l'angle double. On dit qu'on **linéarise** : ces formules de **Carnot** servent en 6e, pour calculer des aires.`,
      },
      {
        kind: 'definition',
        label: 'Formules de Carnot',
        items: [R`$\cos^2 a = \dfrac{1 + \cos 2a}{2}$ et $\sin^2 a = \dfrac{1 - \cos 2a}{2}$.`],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — les formules de Carnot',
        blocks: [
          {
            kind: 'para',
            text: R`On part de $\cos 2a = 2\cos^2 a - 1$. On ajoute 1 des deux côtés, puis on divise par 2 : $\cos^2 a = \dfrac{1 + \cos 2a}{2}$.`,
          },
          {
            kind: 'para',
            text: R`On part de $\cos 2a = 1 - 2\sin^2 a$. On isole $2\sin^2 a = 1 - \cos 2a$, puis on divise par 2 : $\sin^2 a = \dfrac{1 - \cos 2a}{2}$.`,
          },
        ],
      },
      {
        kind: 'exemple',
        badge: 'cos 15° par Carnot',
        formula: R`Calcule $\cos 15^\circ$ avec une formule de Carnot.`,
        steps: [
          { tag: 'Carnot avec a = 15°, donc 2a = 30°', text: R`$\cos^2 15^\circ = \dfrac{1 + \cos 30^\circ}{2}$ $= \dfrac{1 + \frac{\sqrt{3}}{2}}{2}$ $= \dfrac{2 + \sqrt{3}}{4}$` },
          { tag: 'cos 15° > 0', text: R`$\cos 15^\circ = \dfrac{\sqrt{2 + \sqrt{3}}}{2}$` },
        ],
        result: { tag: 'même nombre que (√6 + √2) ⁄ 4 ≈ 0,9659', text: R`$\cos 15^\circ = \dfrac{\sqrt{2 + \sqrt{3}}}{2}$ $\approx 0{,}9659$` },
      },
      {
        kind: 'historique',
        titre: 'Carnot, gouverneur d’Anvers',
        text: R`Le Français **Lazare Carnot** (1753–1823) était physicien et mathématicien. Il étudie les machines et les lois de l'équilibre et du mouvement. Il fait aussi avancer la géométrie. Les formules de linéarisation portent son nom. C'était aussi un homme politique. Nommé gouverneur d'Anvers par Napoléon, il défend la ville pendant son siège, en 1814. Anvers lui a donné le nom d'une grande rue : la Carnotstraat.`,
      },
      { kind: 'subheading', text: 'Vérifier une identité' },
      {
        kind: 'para',
        text: R`Une **identité** est une égalité vraie pour toutes les valeurs où les deux côtés existent. Avant de la démontrer, on la teste sur une ou deux valeurs simples. Si un test échoue, l'égalité est fausse : un seul contre-exemple suffit. Si les tests réussissent, on la démontre avec les formules.`,
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — sin 3a = 3 sin a − 4 sin³ a',
        blocks: [
          {
            kind: 'para',
            text: R`**Test.** Pour $a = \dfrac{\pi}{2}$ : $\sin\dfrac{3\pi}{2} = -1$ et $3 - 4 = -1$. Le test réussit.`,
          },
          {
            kind: 'para',
            text: R`**Démonstration.** $\sin 3a = \sin(2a + a)$ $= \sin 2a\cos a + \cos 2a\sin a$. On remplace : $2\sin a\cos^2 a + (1 - 2\sin^2 a)\sin a$.`,
          },
          {
            kind: 'para',
            text: R`Avec $\cos^2 a = 1 - \sin^2 a$ : $2\sin a - 2\sin^3 a + \sin a - 2\sin^3 a$ $= 3\sin a - 4\sin^3 a$.`,
          },
        ],
      },
      {
        kind: 'exemple',
        badge: 'une égalité qui n’est pas une identité',
        formula: R`L'égalité $2\cos^2 x + 2 = 1 - \sin 2x$ est-elle une identité ?`,
        steps: [
          { tag: 'tester x = 0', text: R`À gauche : $2 \cdot 1 + 2 = 4$. À droite : $1 - 0 = 1$.` },
        ],
        result: { tag: 'un contre-exemple suffit', text: R`$4 \neq 1$ : l'égalité est fausse, ce n'est pas une identité.` },
      },
      {
        kind: 'para',
        text: R`**Pour t'entraîner.** Teste, puis démontre : $\tan\left(a + \dfrac{\pi}{4}\right) = \dfrac{1 + \tan a}{1 - \tan a}$ ; $\cos 3a = 4\cos^3 a - 3\cos a$ ; $\cos a = 1 - 2\sin^2\dfrac{a}{2}$ ; $\tan a\sin 2a = 1 - \cos 2a$. Les quatre sont vraies.`,
      },
      {
        kind: 'application',
        titre: 'Suivre une montgolfière avec un angle double',
        text: R`Aurore se tient à 100 m du point d'envol d'une montgolfière, qui monte à la verticale. Ses yeux sont à 1,6 m du sol. Quand le bas de la nacelle est à 50 m, elle le voit sous un angle $\alpha$ : $\tan\alpha = \dfrac{50 - 1{,}6}{100}$ $= 0{,}484$. Plus tard, elle le voit sous l'angle $2\alpha$. La formule $\tan 2\alpha = \dfrac{2\tan\alpha}{1 - \tan^2\alpha}$ donne $\tan 2\alpha \approx 1{,}2641$. Le bas de la nacelle est alors à environ $1{,}6 + 126{,}41 \approx 128{,}0$ m. Le ballon a donc monté d'environ $78$ m, sans jamais mesurer l'angle $\alpha$ lui-même.`,
        domaines: ['Mesures', 'Aérostation'],
      },
      carte122,
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════════════════════
  // Point 3 — exploration 3 c, synthèses 4 et 5 (Simpson démontrées par p = a + b, q = a − b), exercice 4 (dérivée de
  // sin) en facultatif, exercice 14 (deux ondes).
  {
    id: 'produit-somme',
    number: 3,
    title: 'Produit en somme, somme en produit (Simpson)',
    kicker: 'sin a cos b, cos a cos b, sin a sin b en sommes ; sin p ± sin q, cos p ± cos q en produits',
    titreCourt: 'Formules de Simpson',
    partie: 'Formules trigonométriques',
    essentiel: [
      R`On additionne deux formules d'addition : $\sin a\cos b = \dfrac{1}{2}\big(\sin(a - b) + \sin(a + b)\big)$, et de même pour $\cos a\cos b$ et $\sin a\sin b$.`,
      R`**Formules de Simpson** : $\sin p + \sin q = 2\sin\dfrac{p + q}{2}\cos\dfrac{p - q}{2}$ et $\cos p + \cos q = 2\cos\dfrac{p + q}{2}\cos\dfrac{p - q}{2}$.`,
      R`Elles transforment une somme en produit, utile pour résoudre une équation « produit nul ».`,
    ],
    enTroisPhrases: [
      R`On passe d'un produit de sinus et cosinus à une somme, ou l'inverse.`,
      R`Pour Simpson, on pose $p = a + b$ et $q = a - b$, donc $a = \dfrac{p + q}{2}$.`,
      R`Attention au signe : $\cos p - \cos q = -2\sin\dfrac{p + q}{2}\sin\dfrac{p - q}{2}$.`,
    ],
    cartes: [
      { question: R`Écris $\sin 5x + \sin 3x$ comme un produit.`, reponse: R`$2\sin 4x\cos x$.` },
      { question: R`Écris $\cos 3x\cos x$ comme une somme.`, reponse: R`$\dfrac{1}{2}(\cos 2x + \cos 4x)$.` },
      { question: R`Que vaut $\cos p - \cos q$ ?`, reponse: R`$-2\sin\dfrac{p + q}{2}\sin\dfrac{p - q}{2}$.` },
      { question: R`Quel changement de lettres donne les formules de Simpson ?`, reponse: R`$p = a + b$ et $q = a - b$, donc $a = \dfrac{p + q}{2}$ et $b = \dfrac{p - q}{2}$.` },
    ],
    utilise: [
      { cible: '5e-6h/limites-et-asymptotes#limites-trigonometriques', poids: 'utile' },
      { cible: '5e-6h/derivees-et-applications#fonction-derivee-usuelles', poids: 'utile' },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`Écris deux formules d'addition l'une sous l'autre et additionne-les. Les termes en « sin sin » disparaissent : $\cos(a + b) + \cos(a - b) = 2\cos a\cos b$. Un produit devient ainsi une somme, et une somme devient un produit.`,
      },
      {
        kind: 'definition',
        label: 'Produit en somme',
        items: [
          R`$\sin a\cos b = \dfrac{1}{2}\big(\sin(a - b) + \sin(a + b)\big)$.`,
          R`$\cos a\cos b = \dfrac{1}{2}\big(\cos(a - b) + \cos(a + b)\big)$.`,
          R`$\sin a\sin b = \dfrac{1}{2}\big(\cos(a - b) - \cos(a + b)\big)$.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — un produit devient une somme',
        blocks: [
          {
            kind: 'para',
            text: R`**Étape 1.** $\sin(a + b) = \sin a\cos b + \cos a\sin b$ et $\sin(a - b) = \sin a\cos b - \cos a\sin b$. On additionne : $\sin(a + b) + \sin(a - b) = 2\sin a\cos b$. On divise par 2.`,
          },
          {
            kind: 'para',
            text: R`**Étape 2.** $\cos(a + b) = \cos a\cos b - \sin a\sin b$ et $\cos(a - b) = \cos a\cos b + \sin a\sin b$. Leur somme vaut $2\cos a\cos b$.`,
          },
          {
            kind: 'para',
            text: R`**Étape 3.** Leur différence vaut $\cos(a - b) - \cos(a + b) = 2\sin a\sin b$. On divise par 2.`,
          },
        ],
      },
      {
        kind: 'exemple',
        badge: 'cos 3x cos x en somme',
        formula: R`Écris $\cos 3x\cos x$ comme une somme.`,
        steps: [
          { tag: 'a = 3x et b = x', text: R`$\cos 3x\cos x$ $= \dfrac{1}{2}\big(\cos(3x - x) + \cos(3x + x)\big)$` },
        ],
        result: { tag: 'somme', text: R`$\cos 3x\cos x = \dfrac{1}{2}(\cos 2x + \cos 4x)$` },
      },
      { kind: 'subheading', text: 'Les formules de Simpson' },
      {
        kind: 'para',
        text: R`Dans l'autre sens, on part d'une somme $\sin p + \sin q$ et on cherche un produit. Il suffit de renommer les angles : $p = a + b$ et $q = a - b$. Ce sont les **formules de Simpson**.`,
      },
      {
        kind: 'definition',
        label: 'Formules de Simpson',
        items: [
          R`$\sin p + \sin q = 2\sin\dfrac{p + q}{2}\cos\dfrac{p - q}{2}$ et $\sin p - \sin q = 2\cos\dfrac{p + q}{2}\sin\dfrac{p - q}{2}$.`,
          R`$\cos p + \cos q = 2\cos\dfrac{p + q}{2}\cos\dfrac{p - q}{2}$ et $\cos p - \cos q = -2\sin\dfrac{p + q}{2}\sin\dfrac{p - q}{2}$.`,
          R`$\tan p + \tan q = \dfrac{\sin(p + q)}{\cos p\cos q}$ et $\tan p - \tan q = \dfrac{\sin(p - q)}{\cos p\cos q}$, quand $\cos p \neq 0$ et $\cos q \neq 0$.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — les formules de Simpson, avec p = a + b et q = a − b',
        blocks: [
          {
            kind: 'para',
            text: R`**Étape 1 — changer de lettres.** On pose $p = a + b$ et $q = a - b$. En additionnant, $p + q = 2a$, donc $a = \dfrac{p + q}{2}$. En soustrayant, $p - q = 2b$, donc $b = \dfrac{p - q}{2}$.`,
          },
          {
            kind: 'para',
            text: R`**Étape 2 — la première formule.** On a vu $\sin(a + b) + \sin(a - b) = 2\sin a\cos b$. Avec les nouvelles lettres : $\sin p + \sin q = 2\sin\dfrac{p + q}{2}\cos\dfrac{p - q}{2}$.`,
          },
          {
            kind: 'para',
            text: R`**Étape 3 — les trois autres.** $\sin(a + b) - \sin(a - b) = 2\cos a\sin b$ donne $\sin p - \sin q$. Ensuite, $\cos(a + b) + \cos(a - b) = 2\cos a\cos b$ donne $\cos p + \cos q$. Enfin, $\cos(a + b) - \cos(a - b) = -2\sin a\sin b$ donne $\cos p - \cos q$.`,
          },
          {
            kind: 'para',
            text: R`**Étape 4 — les tangentes.** $\tan p + \tan q = \dfrac{\sin p}{\cos p} + \dfrac{\sin q}{\cos q}$ $= \dfrac{\sin p\cos q + \cos p\sin q}{\cos p\cos q}$. Le numérateur vaut $\sin(p + q)$. Même calcul pour $\tan p - \tan q$.`,
          },
        ],
      },
      {
        kind: 'exemple',
        badge: 'sin 5x + sin 3x en produit',
        formula: R`Écris $\sin 5x + \sin 3x$ et $\cos 5x - \cos x$ comme des produits.`,
        steps: [
          { tag: 'Simpson avec p = 5x et q = 3x', text: R`$\sin 5x + \sin 3x = 2\sin\dfrac{8x}{2}\cos\dfrac{2x}{2}$ $= 2\sin 4x\cos x$` },
          { tag: 'Simpson avec p = 5x et q = x : attention au signe', text: R`$\cos 5x - \cos x = -2\sin\dfrac{6x}{2}\sin\dfrac{4x}{2}$ $= -2\sin 3x\sin 2x$` },
        ],
        result: { tag: 'deux produits', text: R`$2\sin 4x\cos x$ et $-2\sin 3x\sin 2x$` },
      },
      {
        kind: 'piege',
        text: R`Le signe « moins » de $\cos p - \cos q = -2\sin\dfrac{p + q}{2}\sin\dfrac{p - q}{2}$ s'oublie très souvent. Contrôle avec $p = 0$ et $q = \pi$ : à gauche, $1 - (-1) = 2$ ; à droite, $-2\sin\dfrac{\pi}{2}\sin\left(-\dfrac{\pi}{2}\right) = 2$.`,
      },
      {
        kind: 'historique',
        titre: 'Simpson, un autodidacte',
        text: R`L'Anglais **Thomas Simpson** (1710–1761) était tisserand. En 1724, une éclipse de Soleil le passionne pour l'astronomie et les mathématiques. Il les apprend seul, dans les livres, puis publie plusieurs traités. On connaît son nom pour une méthode de calcul approché des aires. On le connaît aussi pour ces formules, qui changent une somme en produit.`,
      },
      {
        kind: 'application',
        titre: 'Deux ondes qui se superposent',
        text: R`Deux ondes parcourent une corde dans des sens opposés. Au point d'abscisse $x$ (en m) et au temps $t$ (en s), leurs écarts valent $3 \cdot 10^{-4}\sin(2x - 4t)$ et $3 \cdot 10^{-4}\sin(2x + 4t)$. Superposées, elles s'additionnent. La formule de Simpson donne $\sin(2x - 4t) + \sin(2x + 4t)$ $= 2\sin 2x\cos(-4t)$ $= 2\sin 2x\cos 4t$. L'écart total vaut donc $6 \cdot 10^{-4}\sin 2x\cos 4t$. Au point $x = 0{,}05$, c'est environ $5{,}99 \cdot 10^{-5}\cos 4t$ : une fonction sinusoïdale du temps. Ce point fait un mouvement harmonique. Les physiciens utilisent ces formules pour étudier deux sons entendus en même temps.`,
        domaines: ['Physique', 'Acoustique'],
      },
      { kind: 'subheading', text: 'Pour aller plus loin (facultatif)' },
      {
        kind: 'para',
        text: R`Le chapitre « Dérivées et applications » admet que $(\sin x)' = \cos x$ ([[5e-6h/derivees-et-applications#fonction-derivee-usuelles|dérivées usuelles]]). Avec une formule de Simpson, tu peux maintenant le démontrer.`,
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — la dérivée de sin par une formule de Simpson (facultatif)',
        blocks: [
          {
            kind: 'para',
            text: R`**Étape 1 — le taux d'accroissement.** Pour $h \neq 0$, Simpson avec $p = a + h$ et $q = a$ donne $\sin(a + h) - \sin a = 2\cos\left(a + \dfrac{h}{2}\right)\sin\dfrac{h}{2}$.`,
          },
          {
            kind: 'para',
            text: R`Donc $\dfrac{\sin(a + h) - \sin a}{h}$ $= \cos\left(a + \dfrac{h}{2}\right) \cdot \dfrac{\sin\frac{h}{2}}{\frac{h}{2}}$.`,
          },
          {
            kind: 'para',
            text: R`**Étape 2 — la limite.** Quand $h \to 0$, $\dfrac{h}{2} \to 0$. On sait que $\dfrac{\sin t}{t} \to 1$ quand $t \to 0$ ([[5e-6h/limites-et-asymptotes#limites-trigonometriques|limites trigonométriques]]). Et le cosinus est continu : $\cos\left(a + \dfrac{h}{2}\right) \to \cos a$. Donc $(\sin)'(a) = \cos a$.`,
          },
          {
            kind: 'para',
            text: R`**Étape 3 — cos et tan.** De même, $\cos(a + h) - \cos a = -2\sin\left(a + \dfrac{h}{2}\right)\sin\dfrac{h}{2}$ donne $(\cos)'(a) = -\sin a$. Enfin, la règle du quotient donne $(\tan x)' = \dfrac{\cos^2 x + \sin^2 x}{\cos^2 x}$ $= \dfrac{1}{\cos^2 x}$.`,
          },
        ],
      },
      carte122,
    ],
  },
]

export const recapItemsFormules: string[] = [
  R`**Formules d'addition** : $\cos(a \mp b) = \cos a\cos b \pm \sin a\sin b$ ; $\sin(a \pm b) = \sin a\cos b \pm \cos a\sin b$ ; $\tan(a \pm b) = \dfrac{\tan a \pm \tan b}{1 \mp \tan a\tan b}$.`,
  R`**Angle double** : $\sin 2a = 2\sin a\cos a$ ; $\cos 2a = \cos^2 a - \sin^2 a$ $= 2\cos^2 a - 1$ $= 1 - 2\sin^2 a$ ; $\tan 2a = \dfrac{2\tan a}{1 - \tan^2 a}$.`,
  R`**Carnot** : $\cos^2 a = \dfrac{1 + \cos 2a}{2}$ et $\sin^2 a = \dfrac{1 - \cos 2a}{2}$.`,
  R`**Simpson** : $\sin p + \sin q = 2\sin\dfrac{p + q}{2}\cos\dfrac{p - q}{2}$, $\cos p - \cos q = -2\sin\dfrac{p + q}{2}\sin\dfrac{p - q}{2}$ ; un produit $\sin a\cos b$ s'écrit $\dfrac{1}{2}\big(\sin(a - b) + \sin(a + b)\big)$.`,
]

export const formulaireGroupesFormules: FormulaireGroupe[] = [
  {
    title: "Formules d'addition",
    formulas: [
      { text: R`$\cos(a - b) = \cos a\cos b + \sin a\sin b$` },
      { text: R`$\cos(a + b) = \cos a\cos b - \sin a\sin b$` },
      { text: R`$\sin(a + b) = \sin a\cos b + \cos a\sin b$` },
      { text: R`$\sin(a - b) = \sin a\cos b - \cos a\sin b$` },
      { text: R`$\tan(a \pm b) = \dfrac{\tan a \pm \tan b}{1 \mp \tan a\tan b}$`, condition: R`si les tangentes existent` },
    ],
  },
  {
    title: 'Angle double et Carnot',
    formulas: [
      { text: R`$\sin 2a = 2\sin a\cos a$` },
      { text: R`$\cos 2a = \cos^2 a - \sin^2 a$` },
      { text: R`$\cos 2a = 2\cos^2 a - 1$ $= 1 - 2\sin^2 a$` },
      { text: R`$\tan 2a = \dfrac{2\tan a}{1 - \tan^2 a}$` },
      { text: R`$\cos^2 a = \dfrac{1 + \cos 2a}{2}$ ; $\sin^2 a = \dfrac{1 - \cos 2a}{2}$` },
    ],
  },
  {
    title: 'Produit en somme, Simpson',
    formulas: [
      { text: R`$\sin a\cos b = \dfrac{1}{2}\big(\sin(a - b) + \sin(a + b)\big)$` },
      { text: R`$\cos a\cos b = \dfrac{1}{2}\big(\cos(a - b) + \cos(a + b)\big)$` },
      { text: R`$\sin a\sin b = \dfrac{1}{2}\big(\cos(a - b) - \cos(a + b)\big)$` },
      { text: R`$\sin p \pm \sin q = 2\sin\dfrac{p \pm q}{2}\cos\dfrac{p \mp q}{2}$` },
      { text: R`$\cos p + \cos q = 2\cos\dfrac{p + q}{2}\cos\dfrac{p - q}{2}$` },
      { text: R`$\cos p - \cos q = -2\sin\dfrac{p + q}{2}\sin\dfrac{p - q}{2}$` },
    ],
  },
]
