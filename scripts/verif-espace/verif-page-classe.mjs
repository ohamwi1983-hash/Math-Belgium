/*
 * Vérification Playwright de la page d'UNE classe refondue (01/12/2026, proposition A « Aujourd'hui d'abord »,
 * vouvoiement, séances et progression regroupées). NON importé par l'application. Usage :
 *   NODE_ENV=development npx vite build --mode test --outDir <build>
 *   node scripts/verif-espace/verif-page-classe.mjs <build> [dossier des captures]
 * Faux client : `faux-supabase.js` ; données : `donnees.mjs` (vendredi 27/11/2026 10 h) + une interro et des
 * « pas encore compris » pour la 4e C, une séance de plus pour la 6e B (plus rien à noter : « Prochain cours »).
 * iPhone 13 et 1 280 px (dsf 3), clair et sombre : en-tête court (fil d'Ariane, pas de bandeau « journal de classe »),
 * carte Aujourd'hui (cours à noter nommé, UN bouton principal ; sans cours à noter : Prochain cours), À surveiller
 * (3 lignes → `?devoir=`, `?fiche=`, `#ce-qui-coince`), quatre blocs repliables avec résumé, mémoire de l'état
 * (localStorage), bascule Par séance / Par point (téléphone) ou les deux (ordinateur), ancres `#evaluation` et
 * `#ce-qui-coince`, `?fiche=` / `?devoir=`, menu « Plus » au clavier, élèves sur cet appareil, vouvoiement, jamais
 * « étape », cibles ≥ 44 px, `scrollWidth` = largeur, 0 erreur console.
 */
import { chromium, devices } from 'playwright'
import { mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { demarrerServeur } from './serveur.mjs'
import { C4C, C5A, C6B, ECOLE, EV_5A, MAINTENANT, S_DEVOIR, UID, donnees } from './donnees.mjs'

const ICI = dirname(fileURLToPath(import.meta.url))
const BUILD = process.argv[2]
const CAPTURES = process.argv[3] || join(ICI, 'captures-page-classe')
const PORT = 5422
const BASE = `http://localhost:${PORT}`
const EV_4C = 'a0000000-0000-4000-8000-0000000004c9'
if (!BUILD) {
  console.error('Usage : node scripts/verif-espace/verif-page-classe.mjs <build> [captures]')
  process.exit(1)
}

let ok = 0
const echecs = []
function verifier(cond, quoi) {
  if (cond) ok++
  else {
    echecs.push(quoi)
    console.log(`  ✗ ${quoi}`)
  }
}

function donneesPage() {
  const d = donnees()
  const ancien = '2026-09-01T08:00:00+02:00'
  d.tables.pages_classe = d.tables.pages_classe.map((p) => ({ ...p, recevoir_pas_compris: false }))
  d.tables.pages_classe.push({ classe_id: C4C, proprietaire: UID, code: 'D4E7FG', code_cree_le: ancien, publier_interros: true, publier_devoirs: true, publier_matiere: true, publier_heure: false, publier_nom: false, contenu: {}, publie_le: null, recevoir_pas_compris: true })
  const s = (section, reponse, jour, question = null) => ({ id: `s-${section}-${reponse}-${jour}-${Math.random()}`, classe_id: C4C, proprietaire: UID, chapitre: '4e/statistique-descriptive', section, reponse, jour, bloc: null, bloc_type: null, question, lot: null })
  d.tables.pas_compris_signalements = [
    s('position', 'exemple', '2026-11-26', 'Je ne vois pas d’où vient le 13.'),
    s('position', 'mot', '2026-11-26'),
    s('position', 'avant', '2026-11-27'),
    s('histogramme', 'avant', '2026-11-25'),
  ]
  d.tables.evenements.push({ id: EV_4C, proprietaire: UID, ecole_id: ECOLE, type: 'interrogation', intitule: '', du: '2026-12-08', au: '2026-12-08', journee_entiere: false, heure_debut: 3, heure_fin: 3, toutes_classes: false, accompagne: false, classe_id: C4C, chapitre: '4e/fonction-second-degre', cree_le: '2026-11-26T12:00:00+01:00' })
  // 6e B : la séance du mardi 24/11 (1re heure) notée → plus rien à noter, la carte dit « Prochain cours ».
  // Tous les cours de la 6e B des 14 derniers jours de classe notés (lundi 4e h, mardi 1re h, vendredi 3e h).
  const base = d.tables.seances.find((x) => x.classe_id === C6B)
  const H = { 1: ['08:25', '09:15'], 3: ['10:20', '11:10'], 4: ['11:10', '12:00'] }
  ;[['2026-11-09', 4], ['2026-11-10', 1], ['2026-11-13', 3], ['2026-11-17', 1], ['2026-11-20', 3], ['2026-11-24', 1]].forEach(([date, h], i) =>
    d.tables.seances.push({ ...base, id: `b0000000-0000-4000-8000-00000006b9${String(i).padStart(2, '0')}`, date_seance: date, heure_debut: H[h][0], heure_fin: H[h][1], numero_heure: h, chapitre: 'fonctions-exponentielles', parties: ['etude'], cree_le: `${date}T12:00:00+01:00`, modifie_le: `${date}T12:00:00+01:00` }),
  )
  return d
}

async function navigateur() {
  try {
    return await chromium.launch()
  } catch {
    try {
      const { createRequire } = await import('node:module')
      return await createRequire('/opt/node22/lib/node_modules/')('playwright').chromium.launch()
    } catch {
      const { default: c } = await import('@sparticuz/chromium')
      return chromium.launch({ executablePath: await c.executablePath(), args: c.args.filter((a) => a !== '--single-process'), headless: true })
    }
  }
}

async function contexte(browser, { mobile = false, sombre = false } = {}) {
  const ctx = await browser.newContext({
    ...(mobile ? { ...devices['iPhone 13'], defaultBrowserType: undefined } : { viewport: { width: 1280, height: 900 }, deviceScaleFactor: 3 }),
    colorScheme: sombre ? 'dark' : 'light',
    locale: 'fr-BE',
    timezoneId: 'Europe/Brussels',
    permissions: ['clipboard-read', 'clipboard-write'],
  })
  await ctx.addInitScript(`window.__MB_DONNEES__ = ${JSON.stringify(donneesPage())}; window.__MB_OPTIONS__ = {};`)
  await ctx.addInitScript({ path: join(ICI, 'faux-supabase.js') })
  const page = await ctx.newPage()
  await page.clock.setFixedTime(new Date(MAINTENANT))
  const erreurs = []
  page.on('console', (m) => {
    if (m.type() === 'error' && !/favicon|ERR_INVALID_URL|Failed to load resource/.test(m.text())) erreurs.push(m.text())
  })
  page.on('pageerror', (e) => erreurs.push(String(e)))
  return { ctx, page, erreurs }
}

async function aller(page, chemin, attendre = '.pc-grille') {
  await page.goto(`${BASE}${chemin}`, { waitUntil: 'domcontentloaded' })
  if (attendre) await page.waitForSelector(attendre, { timeout: 20000 })
  await page.waitForTimeout(700)
}

async function largeurOk(page, quoi) {
  const r = await page.evaluate(() => ({ s: document.documentElement.scrollWidth, w: window.innerWidth }))
  verifier(r.s <= r.w, `${quoi} : scrollWidth ${r.s} = largeur ${r.w}`)
}

const ouvert = (page, id) => page.locator(`#${id} .pc-bloc-tete`).getAttribute('aria-expanded')
const visible = (page, sel) => page.locator(sel).first().isVisible()
const dansLaVue = (page, id) =>
  page.evaluate((i) => {
    const r = document.getElementById(i).getBoundingClientRect()
    return r.top >= -2 && r.top < innerHeight * 0.6
  }, id)

async function parcours(browser, { mobile, sombre }) {
  const combo = `${mobile ? 'telephone' : 'ordinateur'}-${sombre ? 'sombre' : 'clair'}`
  console.log(`\n== Page de classe (${combo})`)
  const { ctx, page, erreurs } = await contexte(browser, { mobile, sombre })

  // 1. En-tête court, 4e C : cours à rattraper, À surveiller, quatre blocs repliés (téléphone) avec résumé.
  await aller(page, `/carnet/classe/${C4C}`)
  verifier((await page.locator('.espace-bandeau-carnet').count()) === 0, 'pas de bandeau « journal de classe » sur la page d’une classe')
  const ariane = await page.locator('.pc-ariane').innerText()
  verifier(/Mes classes/i.test(ariane) && /4e C/i.test(ariane) && /Période \d/.test(ariane), `fil d’Ariane « Mes classes › 4e C » + période (${ariane.replace(/\s+/g, ' ')})`)
  verifier((await page.locator('.pc-ariane a[href="/carnet"]').count()) === 1, 'fil d’Ariane : « Mes classes » mène à la vue d’ensemble')
  verifier((await page.locator('h1.pc-nom').innerText()).trim() === '4e C', 'nom de la classe en titre')
  verifier(/4e · 4 h\/semaine · Athénée d’essai · \d+ séances? notées?/.test(await page.locator('.pc-meta').innerText()), 'ligne d’infos (niveau, heures, école, séances)')
  verifier((await page.locator('.pc-pastille.ok').innerText()).includes('Page des élèves publiée'), 'pastille « ✓ Page des élèves publiée »')
  const jour = await page.locator('.pc-jour').innerText()
  verifier(/Cours du mercredi 25\/11 \(8\sh\s25\) pas encore noté/.test(jour), `carte : cours à noter nommé (${jour.split('\n')[1]})`)
  verifier(/Dernière fois \(jeu\. 26\/11\)|Dernière fois \(lun\. 23\/11\)/.test(jour), 'carte : « Dernière fois (…) »')
  verifier(/Projeter le point \d/.test(jour), 'carte : « Projeter le point n »')
  const principaux = await page.locator('.pc .carnet-bouton.principal:visible').allInnerTexts()
  verifier(principaux.length === 1 && /^Noter la séance du mer\. 25\/11$/.test(principaux[0].trim()), `UN seul bouton principal visible (${principaux.join(' | ')})`)
  const surv = page.locator('.pc-surv-ligne')
  verifier((await surv.count()) === 3, 'À surveiller : trois lignes')
  const hrefs = await surv.evaluateAll((l) => l.map((a) => a.getAttribute('href')))
  verifier(hrefs[0]?.includes(`?devoir=${S_DEVOIR}`), 'À surveiller : devoir → ?devoir=')
  verifier(hrefs[1]?.includes(`?fiche=${EV_4C}`), 'À surveiller : évaluation → ?fiche=')
  verifier(hrefs[2] === '#ce-qui-coince', 'À surveiller : difficultés → #ce-qui-coince')
  const survTexte = await page.locator('.pc-surv').innerText()
  verifier(/Devoir à rendre mercredi 2\/12/.test(survTexte), 'À surveiller : « Devoir à rendre mercredi 2/12 »')
  verifier(/Interro mardi 8\/12\s*J−11/.test(survTexte), 'À surveiller : « Interro mardi 8/12 J−11 »')
  verifier(/3 élèves bloquent sur le point \d/.test(survTexte) && /1 question reçue/.test(survTexte), 'À surveiller : « 3 élèves bloquent sur le point n » · 1 question reçue')
  const blocs = await page.locator('.pc-bloc').evaluateAll((l) => l.map((b) => ({ id: b.id, nom: b.querySelector('.pc-bloc-nom')?.textContent, resume: b.querySelector('.pc-bloc-resume')?.textContent?.trim(), ouvert: b.querySelector('.pc-bloc-tete')?.getAttribute('aria-expanded') })))
  verifier(blocs.map((b) => b.nom).join(' | ') === 'Où en est la classe | Évaluations et devoirs | Difficultés signalées | Heures de cours', `quatre blocs dans l’ordre (${blocs.map((b) => b.nom).join(' | ')})`)
  verifier(blocs.every((b) => b.resume && b.resume.length > 3), `chaque bloc a un résumé (${blocs.map((b) => b.resume).join(' / ')})`)
  verifier(/Ch\. \d+ · \d+ \/ \d+ points/.test(blocs[0]?.resume ?? ''), 'résumé « Ch. n · a / b points »')
  verifier(/1 évaluation · 1 devoir/.test(blocs[1]?.resume ?? ''), 'résumé « 1 évaluation · 1 devoir »')
  verifier(/2 points · 14 jours/.test(blocs[2]?.resume ?? ''), 'résumé « 2 points · 14 jours »')
  verifier(/\d+ h avant la remise des points P2/.test(blocs[3]?.resume ?? ''), 'résumé « n h avant la remise des points P2 »')
  if (mobile) verifier(blocs.every((b) => b.ouvert === 'false'), 'téléphone : les quatre blocs repliés en arrivant')
  else verifier(blocs[0].ouvert === 'true' && blocs[1].ouvert === 'true' && blocs[2].ouvert === 'false' && blocs[3].ouvert === 'false', 'ordinateur : Où en est la classe + Évaluations ouverts d’office, les deux autres repliés')
  await largeurOk(page, 'arrivée')
  if (!sombre || mobile) await page.screenshot({ path: join(CAPTURES, `01-arrivee-${combo}.png`) })

  if (!mobile) {
    const g = await page.evaluate(() => {
      const r = (s) => document.querySelector(s).getBoundingClientRect()
      return { jour: r('.pc-g-jour').left, surv: r('.pc-g-surv').left, ou: r('.pc-g-ou').left, eval: r('.pc-g-eval').left, ouTop: r('.pc-g-ou').top, evalTop: r('.pc-g-eval').top }
    })
    verifier(g.jour === g.ou && g.surv === g.eval && g.surv > g.jour + 200, 'ordinateur : deux colonnes (Aujourd’hui + Où en est | À surveiller + blocs)')
    verifier(await visible(page, '.pc-ou-points') && await visible(page, '.pc-ou-seances') && !(await visible(page, '.pc-bascule')), 'ordinateur : points ET séances l’un au-dessus de l’autre, sans bascule')
    const ordre = await page.evaluate(() => document.querySelector('.pc-ou-points').getBoundingClientRect().top < document.querySelector('.pc-ou-seances').getBoundingClientRect().top)
    verifier(ordre, 'ordinateur : points du chapitre au-dessus des séances')
  }

  // 2. Où en est la classe : ouvrir, bascule, mémoire.
  if (mobile) {
    await page.locator('#ou-en-est .pc-bloc-tete').click()
    verifier((await ouvert(page, 'ou-en-est')) === 'true', 'Où en est la classe : s’ouvre')
    verifier(await visible(page, '.pc-bascule'), 'téléphone : bascule « Par séance / Par point »')
    verifier((await page.locator('.pc-bascule button[aria-pressed="true"]').innerText()) === 'Par séance', 'bascule : « Par séance » d’office')
    verifier((await visible(page, '.pc-ou-seances')) && !(await visible(page, '.pc-ou-points')), 'Par séance : le fil seul')
    await page.locator('.pc-bascule button', { hasText: 'Par point' }).click()
    verifier((await visible(page, '.pc-ou-points')) && !(await visible(page, '.pc-ou-seances')), 'Par point : la progression seule')
    verifier(await visible(page, '.pc-ou-bas .carnet-details-discret'), 'progression détaillée en bas du bloc')
    await page.reload({ waitUntil: 'domcontentloaded' })
    await page.waitForSelector('.pc-grille')
    await page.waitForTimeout(600)
    verifier((await ouvert(page, 'ou-en-est')) === 'true', 'mémoire : Où en est la classe reste ouvert après rechargement')
    verifier((await page.locator('.pc-bascule button[aria-pressed="true"]').innerText()) === 'Par point', 'mémoire : « Par point » gardé')
    const stocke = await page.evaluate(() => localStorage.getItem('carnet:page-classe:blocs'))
    verifier(/"ou":true/.test(stocke ?? '') && /"vue":"points"/.test(stocke ?? ''), `état gardé par appareil (${stocke})`)
    await page.locator('.pc-bascule button', { hasText: 'Par séance' }).click()
  } else {
    await page.locator('#ou-en-est .pc-bloc-tete').click()
    verifier((await ouvert(page, 'ou-en-est')) === 'false', 'ordinateur : Où en est la classe se replie')
    await page.reload({ waitUntil: 'domcontentloaded' })
    await page.waitForSelector('.pc-grille')
    await page.waitForTimeout(600)
    verifier((await ouvert(page, 'ou-en-est')) === 'false', 'mémoire : replié après rechargement')
    await page.locator('#ou-en-est .pc-bloc-tete').click()
  }
  const ouTexte = await page.locator('#ou-en-est').innerText()
  verifier(/Ch\. \d+ — (La )?fonction du second degré/i.test(ouTexte), 'même écriture « Ch. n — titre » (progression et fil)')
  const fil = await page.locator('.pc-ou-seances').innerText()
  verifier(/Ch\. \d+ — /.test(fil), 'fil des séances : « Ch. n — titre »')

  // 3. Tous les blocs ouverts : contenu, vouvoiement, jamais « étape », cibles.
  for (const id of ['evaluation', 'ce-qui-coince', 'heures']) if ((await ouvert(page, id)) === 'false') await page.locator(`#${id} .pc-bloc-tete`).click()
  await page.waitForTimeout(300)
  const evalTexte = await page.locator('#evaluation').innerText()
  for (const t of ['Annoncer une évaluation', 'Donner un devoir', 'Créer une évaluation sur la matière vue', 'Changer la date', 'Agenda de la classe', '+ Autre événement', 'À rendre en 4e C', 'Remise des points P2']) verifier(evalTexte.includes(t), `Évaluations et devoirs : « ${t} »`)
  verifier(/Depuis le début du chapitre en cours|Depuis la dernière évaluation/.test(evalTexte), 'matière vue datée d’office')
  await page.locator('#evaluation .pc-lien', { hasText: 'Changer la date' }).click()
  verifier(await visible(page, '#evaluation input[type="date"]'), '« Changer la date » montre le champ')
  verifier((await page.locator('#ce-qui-coince .cqc').count()) === 1 && /Signalé par vos élèves/.test(await page.locator('#ce-qui-coince').innerText()), 'Difficultés signalées : la carte dedans')
  const heuresTexte = await page.locator('#heures').innerText()
  verifier(/Heures de cours effectives/i.test(heuresTexte) && /d’après votre horaire/.test(heuresTexte), 'Heures de cours : le détail dedans, vouvoyé')
  const tout = await page.locator('.pc').innerText()
  const tutoiement = tout.match(/\b(tu|ton|ta|tes|toi|ajoute|indique|choisis|colle|sélectionne|accompagnes)\b/gi)
  verifier(!tutoiement, `vouvoiement partout (${tutoiement?.join(', ') ?? 'aucun tutoiement'})`)
  verifier(!/[Éé]tape/.test(tout), 'jamais « étape »')
  if (mobile) {
    const petits = await page.evaluate(() =>
      [...document.querySelectorAll('.pc-bloc-tete, .pc-surv-ligne, .pc-jour-actions > *, .pc-bascule button, .carnet-bouton-plus, .pc-actions > *, .pc-liens > *, .pc-ariane a')]
        .filter((e) => e.offsetParent !== null)
        .map((e) => ({ t: e.textContent.trim().slice(0, 30), h: Math.round(e.getBoundingClientRect().height) }))
        .filter((x) => x.h < 44),
    )
    verifier(petits.length === 0, `cibles ≥ 44 px (${petits.map((p) => `${p.t}:${p.h}`).join(', ') || 'toutes'})`)
  }
  await largeurOk(page, 'blocs ouverts')
  if (!sombre) await page.screenshot({ path: join(CAPTURES, `02-blocs-ouverts-${combo}.png`), fullPage: !mobile })
  if (mobile && !sombre) {
    await page.locator('#ou-en-est').scrollIntoViewIfNeeded()
    await page.evaluate(() => document.getElementById('ou-en-est').scrollIntoView({ block: 'start' }))
    await page.screenshot({ path: join(CAPTURES, `02b-ou-en-est-${combo}.png`) })
    await page.evaluate(() => document.getElementById('evaluation').scrollIntoView({ block: 'start' }))
    await page.screenshot({ path: join(CAPTURES, `02c-evaluations-${combo}.png`) })
  }

  // 4. Ancres : bloc fermé → ouvert et à l'écran.
  for (const [ancre, id] of [
    ['#evaluation', 'evaluation'],
    ['#ce-qui-coince', 'ce-qui-coince'],
  ]) {
    await page.evaluate(() => localStorage.setItem('carnet:page-classe:blocs', JSON.stringify({ ouverts: { ou: false, evaluations: false, difficultes: false, heures: false } })))
    await aller(page, `/carnet/espace-vide`, null)
    await aller(page, `/carnet/classe/${C4C}${ancre}`)
    await page.waitForTimeout(800)
    verifier((await ouvert(page, id)) === 'true', `${ancre} ouvre le bloc « ${id} »`)
    verifier(await dansLaVue(page, id), `${ancre} : le bloc est à l’écran`)
    const autres = await page.locator('.pc-bloc .pc-bloc-tete[aria-expanded="true"]').count()
    verifier(autres === 1, `${ancre} : seul ce bloc s’ouvre (${autres})`)
  }
  // La ligne « élèves qui bloquent » ouvre aussi le bloc.
  await page.evaluate(() => localStorage.setItem('carnet:page-classe:blocs', JSON.stringify({ ouverts: { difficultes: false } })))
  await aller(page, `/carnet/classe/${C4C}`)
  await page.locator('.pc-surv-ligne[href="#ce-qui-coince"]').click()
  await page.waitForTimeout(600)
  verifier((await ouvert(page, 'ce-qui-coince')) === 'true' && (await dansLaVue(page, 'ce-qui-coince')), 'À surveiller → Difficultés signalées ouvert et à l’écran')

  // 5. ?devoir= / ?fiche= et lignes d'À surveiller.
  await aller(page, `/carnet/classe/${C4C}?devoir=${S_DEVOIR}`, '.carnet-panneau.feuille')
  verifier(true, '?devoir= ouvre la fiche du devoir')
  await page.keyboard.press('Escape')
  await aller(page, `/carnet/classe/${C5A}?fiche=${EV_5A}`, '.carnet-panneau.feuille')
  verifier(true, '?fiche= ouvre la fiche de l’évaluation')
  await page.keyboard.press('Escape')
  await aller(page, `/carnet/classe/${C4C}`)
  await page.locator('.pc-surv-ligne').nth(1).click()
  verifier(await page.waitForSelector('.carnet-panneau.feuille', { timeout: 8000 }).then(() => true, () => false), 'À surveiller : la ligne de l’évaluation ouvre sa fiche')
  await page.keyboard.press('Escape')
  await page.waitForTimeout(300)
  await page.locator('.pc-surv-ligne').nth(0).click()
  verifier(await page.waitForSelector('.carnet-panneau.feuille', { timeout: 8000 }).then(() => true, () => false), 'À surveiller : la ligne du devoir ouvre sa fiche')
  await page.keyboard.press('Escape')
  await page.waitForTimeout(300)

  // 6. Menu « Plus » au clavier.
  const plus = page.locator('.carnet-bouton-plus')
  await plus.focus()
  await page.keyboard.press('Enter')
  await page.waitForSelector('.pc-plus [role="menu"]')
  {
    // 18/12/2026 : sur téléphone, le bouton est à gauche ; le menu ne doit pas sortir de l'écran.
    const r = await page.locator('.pc-plus [role="menu"]').evaluate((el) => { const b = el.getBoundingClientRect(); return { g: b.left, d: b.right, l: window.innerWidth } })
    verifier(r.g >= 0 && r.d <= r.l, `menu Plus : entièrement dans l’écran (${Math.round(r.g)} → ${Math.round(r.d)} px sur ${r.l})`)
  }
  const entrees = await page.locator('.pc-plus [role="menuitem"]').allInnerTexts()
  verifier(
    entrees.map((t) => t.replace(/\s+/g, ' ').trim()).join(' | ') === 'Modifier la classe | Page des élèves · publiée | Agenda de la classe | Élèves sur cet appareil | Imprimer l’agenda de la période',
    `menu Plus : entrées dans l’ordre (${entrees.map((t) => t.replace(/\s+/g, ' ').trim()).join(' | ')})`,
  )
  verifier(await page.evaluate(() => document.activeElement?.textContent?.trim() === 'Modifier la classe'), 'menu Plus : focus sur la première entrée')
  await page.keyboard.press('ArrowDown')
  verifier(await page.evaluate(() => /Page des élèves/.test(document.activeElement?.textContent ?? '')), 'menu Plus : flèche bas')
  await page.keyboard.press('End')
  verifier(await page.evaluate(() => /Imprimer/.test(document.activeElement?.textContent ?? '')), 'menu Plus : Fin')
  await page.keyboard.press('Escape')
  verifier((await page.locator('.pc-plus [role="menu"]').count()) === 0 && (await page.evaluate(() => document.activeElement?.classList.contains('carnet-bouton-plus'))), 'menu Plus : Échap referme et rend le focus')
  await plus.click()
  await page.locator('.pc-plus [role="menuitem"]', { hasText: 'Élèves sur cet appareil' }).click()
  verifier(await page.waitForSelector('[role="dialog"] .eleves-appareil', { timeout: 5000 }).then(() => true, () => false), 'Élèves sur cet appareil : panneau avec la liste')
  await page.keyboard.press('Escape')
  await page.waitForTimeout(200)
  await plus.click()
  await page.locator('.pc-plus [role="menuitem"]', { hasText: 'Modifier la classe' }).click()
  verifier(await visible(page, '.carnet-classe-edition'), 'Modifier la classe : formulaire ouvert')
  if (!sombre) {
    await plus.click()
    await page.waitForTimeout(200)
    await page.screenshot({ path: join(CAPTURES, `03-menu-plus-${combo}.png`) })
    await page.keyboard.press('Escape')
  }

  // 7. 5e A : cours d'aujourd'hui à noter → « Noter la séance de 8 h 25 » ouvre le panneau sur ce créneau.
  await aller(page, `/carnet/classe/${C5A}`)
  const j5 = (await page.locator('.pc-jour').textContent()).replace(/\s+/g, ' ')
  verifier(/Aujourd'hui · vendredi 27\/11 · 1re heure/.test(j5) && /Cours de 8\sh\s25 pas encore noté/.test(j5), `5e A : « Cours de 8 h 25 pas encore noté » (${j5.slice(0, 120)})`)
  await page.locator('.pc-jour button', { hasText: /Noter la séance de 8\sh\s25/ }).click()
  const panneau = await page.waitForSelector('.carnet-panneau', { timeout: 8000 }).then(() => true, () => false)
  verifier(panneau, '« Noter la séance de 8 h 25 » ouvre le panneau')
  if (panneau) {
    const t = await page.locator('.carnet-panneau').innerText()
    verifier(/5e A/.test(t) && /(1re heure|H1|08h25)/.test(t), 'panneau pré-rempli : 5e A, 1re heure')
  }
  await page.keyboard.press('Escape')
  await page.waitForTimeout(300)

  // 8. 6e B : rien à noter → « Prochain cours », Projeter en principal, « Noter la séance » secondaire.
  await aller(page, `/carnet/classe/${C6B}`)
  const j6 = (await page.locator('.pc-jour').textContent()).replace(/\s+/g, ' ')
  verifier(/Prochain cours : aujourd'hui · 3e heure \(10\sh\s20\) — point \d+ à (finir|voir)/.test(j6), `6e B : « Prochain cours … » (${j6.slice(0, 140)})`)
  const p6 = await page.locator('.pc .carnet-bouton.principal:visible').evaluateAll((l) => l.map((a) => ({ t: a.textContent.trim(), h: a.getAttribute('href') })))
  verifier(p6.length === 1 && /^Projeter le point \d+$/.test(p6[0].t) && /#projeter$/.test(p6[0].h ?? ''), `6e B : Projeter en principal (${p6.map((x) => x.t).join(' | ')})`)
  verifier((await page.locator('.pc-jour button:not(.principal)', { hasText: 'Noter la séance' }).count()) === 1, '6e B : « Noter la séance » en secondaire')
  verifier((await page.locator('#ce-qui-coince').count()) === 0, '6e B (option coupée, rien de signalé) : pas de bloc Difficultés')
  await largeurOk(page, '6e B')
  if (sombre && mobile) await page.screenshot({ path: join(CAPTURES, `04-sombre-6eB-${combo}.png`) })

  verifier(erreurs.length === 0, `0 erreur console (${erreurs.slice(0, 3).join(' | ')})`)
  await ctx.close()
}

await mkdir(CAPTURES, { recursive: true })
const serveur = await demarrerServeur(BUILD, PORT)
const browser = await navigateur()
try {
  for (const mobile of [true, false]) for (const sombre of [false, true]) await parcours(browser, { mobile, sombre })
} finally {
  await browser.close()
  serveur.close()
}
console.log(`\n${ok} vérifications réussies, ${echecs.length} échec(s).`)
if (echecs.length) process.exit(1)
