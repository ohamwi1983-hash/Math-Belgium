// Nouvelle année « 6e (4h) » (chantier COURS, 14/12/2026 ; outil de vérification, non importé) : partout où le site énumère
// les années (`LEVELS`), « 6e (4h) » apparaît, au bon rang (après « 5e (6h) », avant « 6e (6h) »), sans casser la page.
// Professeur connecté par le faux client (`scripts/verif-espace/faux-supabase.js`). Serveur : build de test servi
// (`node … <build>`) ou serveur Vite de développement déjà lancé sur le port 5431 (`node … dev`).
// Pages : Ma progression (/suivi), plan de révision (/suivi/plan), M'entraîner (/entrainer), Mon ordre des chapitres
// (/profil), carnet (« Ajouter une classe » /carnet/classes : niveau de la classe), Préparer (/espace/preparer). Le coffre ne
// montre que les niveaux PRÉSENTS dans ses enregistrements et l'annonce d'une évaluation ceux d'une classe choisie : lus
// dans le code (`LEVELS`), pas ici. Panneaux /exercice et /evaluation (niveau + heures, chantier des générateurs) : à part
// (le serveur de développement ne les charge pas en entier).
// Usage : node scripts/verif-6e4h/cours-verif-annees.mjs <build|dev|adresse> [dossier des captures]
import { mkdirSync } from 'node:fs'
import * as commun from '../verif-projection/commun.mjs'
import { navigateur, serveur, contexte } from '../verif-projection/commun.mjs'

const CAP = process.argv[3] ?? null
if (CAP) mkdirSync(CAP, { recursive: true })
const ARG = process.argv[2] ?? 'dev'
// Une adresse (« http://localhost:5490 ») : serveur déjà lancé ailleurs ; sinon build de test ou « dev » (port 5431).
const srv = ARG.startsWith('http') ? { close() {} } : await serveur(ARG)
const BASE = ARG.startsWith('http') ? ARG : commun.BASE
const browser = await navigateur()
const ORDRE = ['4e', '5e (4h)', '5e (6h)', '6e (4h)', '6e (6h)']
let problemes = 0
const pages = ['/suivi', '/suivi/plan', '/entrainer', '/profil', '/carnet/classes', '/espace/preparer']

for (const largeur of [390, 1280]) {
  const { ctx, page, erreurs } = await contexte(browser, { largeur, hauteur: 900 })
  for (const chemin of pages) {
    await page.goto(`${BASE}${chemin}`, { waitUntil: 'domcontentloaded' })
    await page.waitForTimeout(2500)
    // Onglets et sélecteurs d'année : textes visibles exactement égaux à un libellé d'année (boutons, onglets, options).
    const r = await page.evaluate((ORDRE) => {
      const vus = []
      document.querySelectorAll('button, [role="tab"], option, optgroup, a, label, legend, h2, h3, summary').forEach((e) => {
        if (e.tagName !== 'OPTION' && e.tagName !== 'OPTGROUP' && !e.offsetParent) return
        const t = (e.tagName === 'OPTGROUP' ? e.label : e.innerText || e.textContent || '').trim().replace(/\s+/g, ' ')
        for (const l of ORDRE) if (t === l || t.startsWith(l + ' ') || t.startsWith(l + ' ·') || t.startsWith(l + ' —')) vus.push(l)
      })
      // Ordre de première apparition
      const ordre = [...new Set(vus)]
      return {
        ordre,
        texte: vus.includes('6e (4h)') || (document.querySelector('main')?.innerText || document.body.innerText).includes('6e (4h)'),
        hscroll: document.documentElement.scrollWidth - innerWidth,
        katex: document.querySelectorAll('.katex-error').length,
      }
    }, ORDRE)
    const i4 = r.ordre.indexOf('6e (4h)')
    const i6 = r.ordre.indexOf('6e (6h)')
    const i5 = r.ordre.indexOf('5e (6h)')
    const rang = i4 >= 0 && (i6 < 0 || i4 < i6) && (i5 < 0 || i5 < i4)
    const ok = r.texte && rang && r.hscroll <= 1 && !r.katex
    console.log(`${largeur} ${chemin.padEnd(18)} années vues ${JSON.stringify(r.ordre)} « 6e (4h) » ${r.texte ? 'présent' : 'ABSENT'} hs ${r.hscroll} ${ok ? 'OK' : '✗'}`)
    if (!ok) problemes++
    if (CAP) await page.screenshot({ path: `${CAP}/annees-${largeur}-${chemin.replace(/\//g, '_')}.png`, fullPage: true })
  }
  console.log(`${largeur} erreurs console :`, erreurs.length, erreurs.slice(0, 4))
  problemes += erreurs.length
  await ctx.close()
}
console.log(problemes === 0 ? 'OK' : `PROBLÈMES : ${problemes}`)
await browser.close()
srv.close()
