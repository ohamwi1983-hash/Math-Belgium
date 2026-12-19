import type { ChapterContent } from '../../content/types'
import { avecFiguresDeReference } from '../../components/illustrations/groupeIllustrations'

/**
 * Export HTML (A4) — seul format d'export du site. Le fichier téléchargé reste du vrai DOM/CSS,
 * jamais rasterisé : une formule reste du vrai HTML KaTeX (sélectionnable, net à toute résolution
 * d'impression), pas une image — même principe que `genererFeuilleExercicesHtml.ts` côté
 * plateforme-maths (projet jumeau du même auteur), adapté ici pour reprendre l'INTÉGRALITÉ du CSS
 * du site (typographie, `.diagram-frame`, `.callout`, `.exemple`, tableaux...) plutôt qu'un CSS
 * minimal reconstruit à la main, puisqu'on exporte un chapitre déjà mis en forme et pas une
 * feuille d'exercices générée.
 */

/** Toutes les règles CSS déjà chargées par le site (Vite bundle `index.css` + `katex.min.css` dans
 * le(s) même(s) `<style>` en prod) — il en faut l'intégralité ici, pas seulement les règles
 * `.katex` (contrairement à `katexImage.ts` côté plateforme-maths, qui ne rasterise QUE la formule
 * elle-même) : le fichier exporté doit reproduire la mise en page complète du chapitre. */
export function toutesLesReglesCss(): string {
  const regles: string[] = []
  for (const feuille of Array.from(document.styleSheets)) {
    let ensemble: CSSRuleList
    try {
      ensemble = feuille.cssRules
    } catch {
      continue // feuille cross-origin (ex. police Google Fonts servie en <link>) — sans objet ici.
    }
    if (!ensemble) continue
    for (const regle of Array.from(ensemble)) regles.push(regle.cssText)
  }
  return regles.join('\n')
}

/** Retire le bloc de préférence sombre du CSS copié. L'export est TOUJOURS en thème clair : un
 * fichier HTML téléchargé n'a plus le JS de ce site pour forcer un thème à l'ouverture, donc on
 * retire directement la règle plutôt que de compter sur un attribut/mécanisme runtime. */
export function retirerPreferenceSombre(css: string): string {
  return css.replace(/@media\s*\(prefers-color-scheme:\s*dark\)\s*\{[\s\S]*?\n\}\n?/g, '')
}

async function urlVersDataUrl(url: string): Promise<string> {
  const reponse = await fetch(url)
  const blob = await reponse.blob()
  return new Promise((resolve, reject) => {
    const lecteur = new FileReader()
    lecteur.onload = () => resolve(lecteur.result as string)
    lecteur.onerror = () => reject(lecteur.error ?? new Error('Échec de lecture de police.'))
    lecteur.readAsDataURL(blob)
  })
}

/** Inline chaque police référencée par `url(...)` en `data:` URI — fichier téléchargé totalement
 * autonome (aucune requête réseau à l'ouverture, y compris hors ligne). Même technique que
 * `plateforme-maths/src/export/katexImage.ts` (`construireCssKatexAutonome`), appliquée ici à
 * l'ensemble du CSS du site plutôt qu'au seul CSS KaTeX. */
export async function inlinerPolices(css: string): Promise<string> {
  const urls = new Set<string>()
  const motif = /url\(\s*(['"]?)([^'")]+)\1\s*\)/g
  let correspondance: RegExpExecArray | null
  while ((correspondance = motif.exec(css))) {
    const url = correspondance[2]
    if (!url.startsWith('data:')) urls.add(url)
  }

  const remplacements = new Map<string, string>()
  await Promise.all(
    Array.from(urls).map(async (url) => {
      try {
        const absolue = new URL(url, document.baseURI).href
        remplacements.set(url, await urlVersDataUrl(absolue))
      } catch {
        // Police non essentielle (variante non prioritaire pour ce navigateur) — ignorée plutôt que bloquante.
      }
    }),
  )

  let resultat = css
  for (const [url, dataUrl] of remplacements) resultat = resultat.split(url).join(dataUrl)
  return resultat
}

/** Pagination A4 propre à l'impression (ou "Enregistrer en PDF" depuis le navigateur) — sans ce
 * bloc, Chrome coupe un `.diagram-frame`/`.callout`/`.exemple` pile à cheval sur un saut de page,
 * et les fonds colorés des callouts peuvent ne pas s'imprimer sans `print-color-adjust`. Le fond
 * quadrillé décoratif du `<body>` (`repeating-linear-gradient`, copié depuis `src/index.css`) doit
 * être neutralisé explicitement : sans ce `background: #fff`, ce motif traverse visuellement les
 * boîtes opaques (`.diagram-frame` etc.) à l'impression — confirmé empiriquement (rendu PDF
 * inspecté page par page), pas juste théorique.
 *
 * Numérotation "n / total" en bas de chaque page (`@bottom-center` + `counter(page)`/
 * `counter(pages)`, CSS Paged Media) — confirmé empiriquement fonctionner sous Chromium (testé via
 * Playwright, `page.pdf()`, texte extrait page par page). Support inégal hors Chromium/Edge (ex.
 * Firefox l'ignore silencieusement à ce jour) : dégradation gracieuse, la page s'imprime
 * normalement, seule la numérotation manque — jamais bloquant. `var(--mono)`/`var(--ink)` ne sont
 * pas garantis résolus dans une boîte de marge `@page` par tous les moteurs, donc valeurs en dur
 * ici plutôt que les tokens du reste du fichier (même noir que `--ink`, défini plus haut dans le
 * CSS copié — pas de gris `--ink-faint`, demande explicite). */
const STYLE_IMPRESSION = `
@page {
  size: A4;
  margin: 9mm 17mm 11mm 17mm;
  @bottom-center {
    content: counter(page) " / " counter(pages);
    font-family: "Andika", "Work Sans", sans-serif;
    font-size: 9.5pt;
    color: #182430;
  }
}
@media print {
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  body { background: #ffffff !important; }
  /* Pleine largeur utile : la colonne de lecture de l'écran (.page : max-width 760px, marges
     intérieures 56/24/96px) s'ajoutait aux marges @page — demande utilisateur : moins de pages,
     juste la place de perforer. */
  .page { max-width: none !important; padding: 0 !important; margin: 0 !important; }
  .chapter-head { margin-bottom: 14px !important; }
  .chapter-section { margin-top: 18px !important; padding-top: 10px !important; }
  .section-head { margin-bottom: 10px !important; }
  .section-kicker { margin: -6px 0 10px 0 !important; }
  p { margin-bottom: 0.55em !important; }
  .callout, .exemple, .wrong-right, figure, .diagram-frame, .table-scroll, .historique, .application,
  .illustration, .diag-multi { margin-top: 9px !important; margin-bottom: 9px !important; }
  .callout { padding: 9px 12px !important; }
  .exemple-head { padding: 7px 12px !important; }
  .exemple-body { padding: 10px 12px !important; }
  .diagram-frame { padding: 10px !important; }
  .synthese { margin-top: 20px !important; padding: 14px 16px !important; }
  .formulaire { margin-top: 16px !important; }
  /* Seuls les blocs COURTS restent insécables (figure, tableau de signes, carte) : un exemple ou un
     callout long qui refuse de se couper laissait des demi-pages blanches. Titres solidaires de la
     suite, pas de ligne orpheline ni veuve. */
  figure, .diagram-frame, .cas-item, table.tableau, .generator-card, .generator-pair, .wrong-right {
    break-inside: avoid;
    page-break-inside: avoid;
  }
  h1, h2, h3, .section-head, .exemple-head, .callout-label { break-after: avoid; page-break-after: avoid; }
  p, li { orphans: 3; widows: 3; }
}
`

/** Règle générale de taille des diagrammes à l'impression : assez grands pour que le texte du
 * diagramme (graduations, étiquettes) reste lisible à côté du corps de texte environnant, sans
 * prendre pour autant une pleine largeur de page inutile. Calibrée empiriquement (captures d'écran
 * en simulation d'impression A4, comparées côte à côte avec le texte voisin) : à 40% (réglage
 * précédent), les graduations/étiquettes d'un diagramme ressortaient nettement plus petites que le
 * texte courant — illisibles à l'impression — alors qu'à 70% un diagramme simple (ex. une seule
 * parabole) occupait une hauteur de page disproportionnée par rapport à son contenu réel. 55% est
 * le point où le texte du diagramme rejoint la taille du texte courant, vérifié à la fois sur un
 * diagramme simple (`fonction-second-degre`) et sur un diagramme dense à plusieurs étiquettes
 * (`lieux-geometriques`). Ramené à 52 % quand la colonne imprimée s'est élargie (marges @page
 * 17 mm, `.page` sans marge intérieure) : même taille absolue de figure qu'avant (≈ 92 mm). Porté à
 * 66 % quand le corps imprimé est passé de 13 px à 11,5 pt (demande utilisateur : texte et
 * graphes trop petits) — même rapport que le texte, pour garder des graduations à sa taille. Réduit le CADRE (`.diagram-frame`, bordure + fond) lui-même et le centre,
 * pas seulement le SVG à l'intérieur (sinon le cadre resterait pleine largeur avec le dessin
 * flottant au milieu, entouré de vide) ; le SVG repasse à 100% pour remplir son cadre déjà réduit.
 * Exclut les mini-diagrammes d'un `illustrationGroup` (`.diag-multi`) : déjà réduits par leur
 * propre colonne de grille, un second rétrécissement à cette échelle les rendrait illisibles.
 *
 * Ce format reste du vrai DOM/CSS — jamais rasterisé — donc un `width` en `%` sur un `<svg>` s'y
 * résout normalement, sans risque de mauvaise résolution/déformation. */
const ECHELLE_DIAGRAMMES_HTML = 66
const STYLE_DIAGRAMMES = `
.diagram-frame { width: ${ECHELLE_DIAGRAMMES_HTML}% !important; margin: 0 auto !important; }
.diagram-frame svg { width: 100% !important; margin: 0 !important; }
.diag-multi .diagram-frame { width: 100% !important; margin: 0 !important; }
`

function echapperHtml(texte: string): string {
  return texte.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

/** Construit le fichier HTML A4 complet (`Blob`, type `text/html`) à partir du chapitre déjà
 * affiché à l'écran. `.no-export` (nav, cartes vers les générateurs, widgets interactifs) est
 * retiré du clone AVANT sérialisation. `amenage` : `<body class="print-amenage">` — le fichier
 * s'affiche comme la version normale à l'écran mais s'imprime en version aménagée (mêmes règles
 * `@media print` que `imprimerChapitreAmenage`, recopiées avec le reste du CSS du site). */
export async function buildHtmlBlob(chapter: ChapterContent, amenage = false): Promise<Blob> {
  const page = document.querySelector('.page')
  if (!page) throw new Error('buildHtmlBlob : .page introuvable dans le DOM')
  return buildHtmlBlobDepuis(page, chapter.title, amenage ? ['print-amenage'] : [])
}

/** Même fichier à partir d'une `.page` donnée (panneau « Imprimer le chapitre » du professeur : document déjà
 * choisi et transformé) et des classes de `body` voulues (`print-amenage`, taille du texte du panneau). */
export async function buildHtmlBlobDepuis(page: Element, titreDocument: string, classesCorps: string[]): Promise<Blob> {
  // Figures remises à leur rendu de référence le temps du clone : un graphe d'un groupe adapté à la largeur de l'écran
  // (`groupeIllustrations.ts`) sort dans le fichier exactement comme avant.
  const clone = avecFiguresDeReference(() => page.cloneNode(true) as HTMLElement)
  clone.querySelectorAll('.no-export, iframe').forEach((el) => el.remove())
  // Numéro du site (repère d'écran) retiré ; le texte prévu pour l'impression s'affiche aussi à l'écran.
  clone.querySelectorAll('.ecran-seul').forEach((el) => el.remove())
  clone.querySelectorAll('.impression-seule').forEach((el) => el.classList.remove('impression-seule'))
  // Lien nommé vers un autre chapitre (`[[…]]`) : son texte seul (l'adresse interne ne mènerait nulle part hors du site).
  clone.querySelectorAll('a.lien-chapitre').forEach((el) => el.replaceWith(...Array.from(el.childNodes)))
  // Mot du cours souligné (français simple, `motsDuCoursContexte.tsx`) : son texte seul, comme à l'impression.
  clone.querySelectorAll('.mot-cours').forEach((el) => el.replaceWith(...Array.from(el.childNodes)))

  const css = await inlinerPolices(retirerPreferenceSombre(toutesLesReglesCss()))
  const titre = echapperHtml(titreDocument)

  const html = `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${titre}</title>
<style>${css}${STYLE_IMPRESSION}${STYLE_DIAGRAMMES}</style>
</head>
<body${classesCorps.length ? ` class="${classesCorps.join(' ')}"` : ''}>
${clone.outerHTML}
</body>
</html>`

  return new Blob([html], { type: 'text/html;charset=utf-8' })
}
