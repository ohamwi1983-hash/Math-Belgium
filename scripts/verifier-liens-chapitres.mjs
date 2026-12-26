// Vérification au build — chapitres autonomes (décision du professeur du 25/11/2026 : chacun suit son
// ordre des chapitres). Échec du build si, dans le contenu des chapitres :
// - un lien nommé `[[niveau/slug#section]]` ne se résout pas (chapitre ou étape inconnus), est écrit
//   dans un champ en texte BRUT (label, kicker, badge, tag, titre…) ou à l'intérieur d'un `**gras**` ;
// - une entrée `utilise` d'une section cite une étape inconnue, son propre chapitre, ou un générateur
//   `jeBloque` absent des cartes « S'entraîner » de la section ;
// - un texte renvoie à un chapitre par son NUMÉRO (« au chapitre 2 », « ch. 3 ») ou par sa place
//   (« chapitre précédent / suivant / prochain ») — seul le nom du chapitre est permis.
// Mêmes contrôles (liens, numéros) sur les questions « Formule ».
// Renvois à un point du même chapitre (« Renumérotation des points », 12/12/2026) : sur le texte ÉCRIT
// (`LEVELS_BRUTS`), chaque `[[#section]]` / `[[#a,#b]]` / `[[#a..#c]]` doit viser des sections du chapitre ;
// plus aucun « point 7 » en clair (sauf exceptions justifiées de `scripts/renvois-points-exceptions.json`) ;
// jamais un renvoi suivi d'un numéro en clair (« [[#a]] et 5 » : liste à moitié convertie) ; jamais dans un champ
// lu comme une clé (label, badge, titre…). Texte choisi « point 7 » d'un lien nommé : 7 = numéro de la cible.
// Même mécanisme que scripts/verifier-enonces-evaluation.mjs (`vite.ssrLoadModule`).
import { readFileSync } from 'node:fs'
import { createServer } from 'vite'

/** Champs rendus en texte BRUT (jamais par `RichText`) : un lien nommé y resterait affiché tel quel. */
const CHAMPS_BRUTS = new Set(['label', 'kicker', 'badge', 'tag', 'titreCourt', 'partie', 'title', 'description', 'headers', 'level', 'id', 'slug', 'generatorId', 'cible'])
/** Renvoi par numéro ou par place : interdit dans le texte (les « § 3 » / « étape 3 » internes restent permis). */
const RENVOI_CHIFFRE = /\bchapitres?\s+(?:n°\s*)?\d|\bch\.\s?\d|\bchapitre\s+(?:précédent|suivant|prochain|d'avant|d’avant|d'après|d’après)|\b(?:précédent|prochain|dernier)\s+chapitre/i

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, entries: [] } })
let erreurs = 0
let liens = 0
let entreesUtilise = 0
let renvois = 0
/** Champs où un renvoi `[[#…]]` est interdit : texte brut servant de clé ou de titre (le renvoi y est pourtant résolu). */
const CHAMPS_SANS_RENVOI = new Set(['label', 'kicker', 'badge', 'titreCourt', 'partie', 'title', 'headers', 'level', 'id', 'slug', 'generatorId', 'cible'])
const RENVOI_EN_CLAIR = /\b[Pp]oints?\s+(?:n°\s*)?\d+\b/g
const EXCEPTIONS = JSON.parse(readFileSync(new URL('./renvois-points-exceptions.json', import.meta.url), 'utf8')).exceptions
const exceptionsVues = new Set()
const erreur = (m) => {
  erreurs++
  console.error(`✗ ${m}`)
}
try {
  const { LEVELS, LEVELS_BRUTS } = await vite.ssrLoadModule('/src/content/chaptersIndex.ts')
  const { resoudreReference, referencesDe, LIEN_CHAPITRE_RE } = await vite.ssrLoadModule('/src/lib/lienChapitre.ts')
  const { lireRenvoi, renvoisDe } = await vite.ssrLoadModule('/src/lib/renvoisPoints.ts')

  // « Ma préparation » de la projection (26/12/2026) : gardée dans `projection_annotations` (0020) sous le chapitre
  // `<niveau>/<slug>--preparation`, classe NULL — sans migration. Il faut donc qu'aucun slug ne contienne « -- » (la clé ne
  // doit jamais être celle d'un vrai chapitre) et que la clé de préparation respecte la contrainte de 0020.
  {
    const { chapitrePreparation } = await vite.ssrLoadModule('/src/lib/projection/preparation.ts')
    const CONTRAINTE_0020 = /^[a-z0-9][a-z0-9-]{0,19}\/[a-z0-9][a-z0-9-]{0,79}$/
    for (const l of LEVELS) {
      for (const c of l.chapters) {
        if (c.slug.includes('--') || c.levelSlug.includes('--')) erreur(`${c.levelSlug}/${c.slug} — un slug ne doit jamais contenir « -- » (réservé à la clé « Ma préparation » de la projection)`)
        const cle = chapitrePreparation(c)
        if (!CONTRAINTE_0020.test(cle)) erreur(`${c.levelSlug}/${c.slug} — la clé « Ma préparation » « ${cle} » ne respecte pas la contrainte de projection_annotations.chapitre (0020) : slug trop long ?`)
      }
    }
  }

  /** Parcourt toutes les chaînes d'une valeur (objet de contenu), avec le nom du champ qui les porte. */
  function* chaines(valeur, champ = '', chemin = '') {
    if (typeof valeur === 'string') yield { texte: valeur, champ, chemin }
    else if (Array.isArray(valeur)) for (let i = 0; i < valeur.length; i++) yield* chaines(valeur[i], champ, `${chemin}[${i}]`)
    else if (valeur && typeof valeur === 'object') for (const [k, v] of Object.entries(valeur)) yield* chaines(v, k, chemin ? `${chemin}.${k}` : k)
  }

  function controlerTexte({ texte, champ, chemin }, lieu) {
    if (RENVOI_CHIFFRE.test(texte)) erreur(`${lieu} ${chemin} — renvoi à un chapitre par son numéro ou sa place : « ${texte.match(RENVOI_CHIFFRE)[0]} » (nommer le chapitre, lien [[niveau/slug#section]])`)
    if (!texte.includes('[[')) return
    for (const m of texte.matchAll(new RegExp(LIEN_CHAPITRE_RE.source, 'g'))) {
      const choisi = m[3] && /^[Pp]oints? (\d+)$/.exec(m[3].trim())
      if (!choisi || !m[2]) continue
      const cible = resoudreReference(`${m[1]}#${m[2]}`)
      if (cible?.section && cible.section.number !== Number(choisi[1])) erreur(`${lieu} ${chemin} — texte choisi « ${m[3]} » ≠ point ${cible.section.number} de la cible [[${m[1]}#${m[2]}]]`)
    }
    const refs = referencesDe(texte)
    if (refs.length === 0 || (texte.match(/\[\[/g) ?? []).length !== refs.length) erreur(`${lieu} ${chemin} — « [[ » mal formé : ${texte.slice(0, 80)}`)
    if (CHAMPS_BRUTS.has(champ)) erreur(`${lieu} ${chemin} — lien nommé dans un champ en texte brut (« ${champ} ») : nommer le chapitre en clair, sans lien`)
    if ([...texte.matchAll(/\$[^$]+\$|\*\*([^*]+)\*\*/g)].some((m) => m[1]?.includes('[['))) erreur(`${lieu} ${chemin} — lien nommé à l'intérieur d'un **gras** (jamais reparsé)`)
    for (const ref of refs) {
      liens++
      if (!resoudreReference(ref)) erreur(`${lieu} ${chemin} — lien cassé [[${ref}]]`)
    }
  }

  for (const level of LEVELS) {
    for (const chapitre of level.chapters) {
      const lieu = `${level.slug}/${chapitre.slug}`
      for (const c of chaines(chapitre)) {
        if (/^sections\[\d+\]\.utilise/.test(c.chemin) && (c.champ === 'cible' || c.champ === 'poids' || c.champ === 'jeBloque')) continue
        controlerTexte(c, lieu)
      }
      for (const section of chapitre.sections) {
        const generateurs = new Set(section.blocks.filter((b) => b.kind === 'entrainement').map((b) => b.generatorId))
        const vus = new Set()
        for (const u of section.utilise ?? []) {
          entreesUtilise++
          const ici = `${lieu} § ${section.id} — utilise « ${u.cible} »`
          const cible = resoudreReference(u.cible)
          if (!cible || !cible.section) erreur(`${ici} : étape inconnue (forme attendue niveau/slug#section)`)
          else if (cible.chapitre === chapitre) erreur(`${ici} : étape du même chapitre (réservé aux autres chapitres)`)
          if (u.poids !== 'indispensable' && u.poids !== 'utile') erreur(`${ici} : poids « ${u.poids} »`)
          if (vus.has(u.cible)) erreur(`${ici} : en double`)
          vus.add(u.cible)
          for (const g of u.jeBloque ?? []) if (!generateurs.has(g)) erreur(`${ici} : jeBloque « ${g} » n'a pas de carte « S'entraîner » dans l'étape`)
          if (u.rappel !== undefined && !u.rappel.trim()) erreur(`${ici} : rappel vide`)
        }
      }
    }
  }

  // Renvois calculés à un point du même chapitre, sur le texte ÉCRIT.
  for (const level of LEVELS_BRUTS) {
    for (const chapitre of level.chapters) {
      const lieu = `${level.slug}/${chapitre.slug}`
      for (const { texte, champ, chemin } of chaines(chapitre)) {
        for (const corps of renvoisDe(texte)) {
          renvois++
          if (!lireRenvoi(corps, chapitre.sections)) erreur(`${lieu} ${chemin} — renvoi [[#${corps}]] : section inconnue, plage à l'envers ou forme fausse (#a, #a,#b, #a..#c, …|ou)`)
          if (CHAMPS_SANS_RENVOI.has(champ)) erreur(`${lieu} ${chemin} — renvoi [[#${corps}]] dans un champ « ${champ} » (texte brut servant de clé ou de titre) : écrire le numéro en clair et l'ajouter aux exceptions`)
        }
        if ((texte.match(/\[\[#/g) ?? []).length !== renvoisDe(texte).length) erreur(`${lieu} ${chemin} — « [[# » mal formé : ${texte.slice(0, 80)}`)
        const suite = /\[\[#[^\]]+\]\]\s*(?:,|et|ou|à)\s*\d+\b/.exec(texte)
        if (suite) erreur(`${lieu} ${chemin} — renvoi suivi d'un numéro en clair « ${suite[0]} » : une liste s'écrit [[#a,#b]], une plage [[#a..#c]]`)
        // « point 7 » en clair, hors texte choisi d'un lien nommé (contrôlé plus haut).
        const sansLiens = texte.replace(new RegExp(LIEN_CHAPITRE_RE.source, 'g'), ' ')
        for (const m of sansLiens.matchAll(RENVOI_EN_CLAIR)) {
          const autour = sansLiens.slice(Math.max(0, m.index - 40), m.index + 40)
          const ex = EXCEPTIONS.find((e) => e.chapitre === lieu && autour.includes(e.extrait))
          if (ex) exceptionsVues.add(ex)
          else erreur(`${lieu} ${chemin} — renvoi en clair « ${m[0]} » : écrire « point [[#idSection]] » (numéro calculé dans l'ordre du professeur), ou ajouter une exception justifiée à scripts/renvois-points-exceptions.json — « …${autour}… »`)
        }
      }
    }
  }
  for (const e of EXCEPTIONS) if (!exceptionsVues.has(e)) erreur(`scripts/renvois-points-exceptions.json — exception sans objet (texte disparu ?) : ${e.chapitre} « ${e.extrait} »`)

  // Banque des questions « Formule » : textes montrés aux élèves.
  const { QUESTIONS_FORMULES } = await vite.ssrLoadModule('/src/lib/questionsFormules/index.ts')
  for (const c of chaines(QUESTIONS_FORMULES)) if (c.champ !== 'id') controlerTexte(c, 'questions « Formule »')
} finally {
  await vite.close()
}
if (erreurs > 0) {
  console.error(`\nverifier-liens-chapitres : ${erreurs} problème(s) (liens nommés, encadrés « utilise », renvois chiffrés).`)
  process.exit(1)
}
console.log(`verifier-liens-chapitres : OK (${liens} liens nommés, ${entreesUtilise} entrées « utilise », ${renvois} renvois à un point, ${EXCEPTIONS.length} exceptions)`)
