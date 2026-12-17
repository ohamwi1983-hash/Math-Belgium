// Vérification au build — « Redécouper un chapitre : correspondance des anciens points » (15/12/2026,
// `.claude/rules/content-authoring.md`). Pour chaque chapitre dont une section porte `anciensIds`, `origineBlocs` ou
// `origineCartes` (`src/lib/correspondancePoints.ts`), échec du build si :
// - `origineBlocs` / `origineCartes` n'a pas la longueur de `blocks` / `cartes`, ou une origine est mal écrite ;
// - une origine vise un id qui EXISTE encore (un point qui garde son id ne gagne des blocs qu'à la fin : sinon une donnée
//   gardée « id:rang » deviendrait ambiguë) ;
// - les rangs d'un ancien point ne sont pas 0, 1, …, n−1 exactement une fois (un bloc perdu ou dédoublé), même chose pour
//   ses cartes ;
// - un ancien id n'a pas exactement UN héritier principal (`anciensIds`), ou cet héritier n'a reçu aucun de ses blocs ;
// - l'introduction a été redécoupée en points (origines « intro:n ») alors que le chapitre a encore une `intro` ;
// - un ancien id est encore cité par une table du site (générateurs du panneau, thèmes vrai/faux, questions « Formule »,
//   compréhension, énoncés de démonstration, lexique, cible `utilise` ou lien nommé d'un AUTRE chapitre).
// Même mécanisme que scripts/verifier-liens-chapitres.mjs (`vite.ssrLoadModule`).
import { createServer } from 'vite'

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, entries: [] } })
let erreurs = 0
let chapitres = 0
let anciens = 0
const erreur = (m) => {
  erreurs++
  console.error(`✗ ${m}`)
}
const ORIGINE = /^([a-z0-9][a-z0-9-]*):(\d+)$/
try {
  const { LEVELS_BRUTS } = await vite.ssrLoadModule('/src/content/chaptersIndex.ts')
  const payload = await vite.ssrLoadModule('/src/lib/evaluationPayload.ts')
  const { GENERATEURS_EVALUATION_PILOTE } = await vite.ssrLoadModule('/src/lib/generateursPilote.ts')
  const { QUESTIONS_FORMULES } = await vite.ssrLoadModule('/src/lib/questionsFormules/index.ts')
  const tousChapitres = LEVELS_BRUTS.flatMap((l) => l.chapters)

  for (const ch of tousChapitres) {
    const lieu = `${ch.levelSlug}/${ch.slug}`
    if (!ch.sections.some((s) => s.anciensIds?.length || s.origineBlocs || s.origineCartes)) continue
    chapitres++
    const ids = new Set(ch.sections.map((s) => s.id))
    const blocs = new Map() // ancien → rangs vus
    const cartes = new Map()
    const recus = new Map() // ancien → sections qui ont reçu un bloc
    const principaux = new Map()
    for (const s of ch.sections) {
      for (const a of s.anciensIds ?? []) {
        if (ids.has(a)) erreur(`${lieu} § ${s.id} — anciensIds « ${a} » : ce point existe encore`)
        principaux.set(a, [...(principaux.get(a) ?? []), s.id])
      }
      for (const [champ, liste, total, vus] of [['origineBlocs', s.origineBlocs, s.blocks.length, blocs], ['origineCartes', s.origineCartes, s.cartes?.length ?? 0, cartes]]) {
        if (!liste) continue
        if (liste.length !== total) erreur(`${lieu} § ${s.id} — ${champ} : ${liste.length} origines pour ${total} ${champ === 'origineBlocs' ? 'blocs' : 'cartes'}`)
        liste.forEach((o, i) => {
          if (o === null) return
          const m = ORIGINE.exec(o)
          if (!m) return erreur(`${lieu} § ${s.id} — ${champ}[${i}] mal écrit : « ${o} » (attendu « idAncien:rang »)`)
          if (ids.has(m[1])) erreur(`${lieu} § ${s.id} — ${champ}[${i}] vise « ${m[1]} », un point qui existe encore (changer d'id le point dont les blocs bougent)`)
          vus.set(m[1], [...(vus.get(m[1]) ?? []), Number(m[2])])
          if (champ === 'origineBlocs') recus.set(m[1], new Set([...(recus.get(m[1]) ?? []), s.id]))
        })
      }
    }
    const tousAnciens = new Set([...principaux.keys(), ...blocs.keys(), ...cartes.keys()])
    // Introduction redécoupée en points (pseudo-id « intro », `correspondancePoints.ts`) : le chapitre ne doit plus avoir
    // d'introduction, sinon une correction du cours « intro/blocks/n » serait ambiguë (ancien ou nouveau bloc ?).
    if (tousAnciens.has('intro') && ch.intro) erreur(`${lieu} — l'introduction est redécoupée en points (origines « intro:n ») mais le chapitre a encore une introduction`)
    for (const a of tousAnciens) {
      anciens++
      const p = principaux.get(a) ?? []
      if (p.length !== 1) erreur(`${lieu} — ancien point « ${a} » : ${p.length} héritiers principaux (anciensIds), il en faut exactement un`)
      if (p.length === 1 && blocs.has(a) && !recus.get(a)?.has(p[0])) erreur(`${lieu} — ancien point « ${a} » : son héritier principal « ${p[0]} » n'a reçu aucun de ses blocs`)
      for (const [nom, vus] of [['blocs', blocs.get(a)], ['cartes', cartes.get(a)]]) {
        if (!vus) continue
        const tries = [...vus].sort((x, y) => x - y)
        if (!tries.every((r, i) => r === i)) erreur(`${lieu} — ancien point « ${a} » : rangs de ${nom} ${tries.join(', ')} (chaque rang 0…${tries.length - 1} exactement une fois)`)
      }
    }
    // Plus aucune table ne doit citer un ancien id.
    const cite = (ou, id) => tousAnciens.has(id) && erreur(`${lieu} — ${ou} cite encore l'ancien point « ${id} »`)
    for (const g of GENERATEURS_EVALUATION_PILOTE) if (g.chapitreSlug === ch.slug) cite(`générateur du panneau ${g.generatorId}`, g.sectionId)
    for (const t of payload.QUIZ_THEMES_EVALUATION_PILOTE) if (t.chapitreSlug === ch.slug) cite(`thème vrai/faux ${t.quizTheme}`, t.sectionId)
    for (const id of Object.keys(QUESTIONS_FORMULES[ch.slug] ?? {})) cite('banque « Formule »', id)
    for (const a of tousAnciens) {
      if (payload.deriveQuestionsComprehension(ch.slug, a).length) cite('banque « Compréhension »', a)
      if (payload.apparierEnoncesDemonstration(ch.slug, { id: a, blocks: [] }).orphelins.length) cite('énoncés de démonstration', a)
    }
    for (const m of ch.lexique ?? []) if (m.etape) cite(`lexique « ${m.mot} »`, m.etape)
    // Fin d'id : ni lettre, ni chiffre, ni tiret (« #primitives » ne doit pas trouver « #primitives-usuelles »).
    const finId = '(?![a-z0-9-])'
    for (const autre of tousChapitres) {
      const texte = JSON.stringify(autre.sections)
      for (const a of tousAnciens) if (new RegExp(`${ch.levelSlug}/${ch.slug}#${a}${finId}`).test(texte)) cite(`${autre.levelSlug}/${autre.slug} (lien nommé ou « utilise »)`, a)
      // Renvoi INTERNE seulement (« [[#a]] », « [[#a,#b]] », « [[#a..#b]] ») : un lien vers un autre chapitre qui a un point de
      // même id (« [[6e-6h/fonctions-exponentielles#derivee]] » depuis les logarithmes) n'est pas un reste.
      if (autre === ch) for (const a of tousAnciens) if (new RegExp(`\\[\\[#(?:[^\\]]*(?:,|\\.\\.)#)?${a}${finId}`).test(texte)) cite('un renvoi [[#…]] du chapitre', a)
    }
  }
} finally {
  await vite.close()
}
if (erreurs > 0) {
  console.error(`verifier-correspondance-points : ${erreurs} erreur(s).`)
  process.exit(1)
}
console.log(`verifier-correspondance-points : OK (${chapitres} chapitre(s) redécoupé(s), ${anciens} ancien(s) point(s) traduit(s))`)
