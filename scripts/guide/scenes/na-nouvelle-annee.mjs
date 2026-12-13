/*
 * Captures du guide pour « Passer à la nouvelle année scolaire » (0024, 13/12/2026) — préfixe `na-`.
 * Build de TEST + faux Supabase (`scripts/verif-espace/`). Heure figée au lundi 5 juillet 2027 (rentrée en vue : les
 * classes du compte d'exemple sont de 2026-2027), données d'exemple + une « 4Gb » (4e) annotée en projection, posées par
 * `faux-supabase:db-suivante`. `na-assistant` : image de la carte du domaine « Mes classes » (16:9) ; `na-etape-1`,
 * `na-etape-2`, `na-annees` : captures de la fiche « Passer à la nouvelle année scolaire » (repères mesurés).
 */
const JUILLET = '2027-07-05T10:00:00+02:00'
const C4GB = 'c0000000-0000-4000-8000-0000000004b0'

export function scenes(o) {
  const { pause, donnees } = o
  const UID = donnees().utilisateur.id

  function tables() {
    const d = donnees()
    const t = d.tables
    const ecole = t.ecoles[0].id
    const ancien = '2026-09-01T08:00:00+02:00'
    t.classes.push({ id: C4GB, proprietaire: UID, ecole_id: ecole, nom: '4Gb', niveau: '4e', cree_le: ancien })
    const base = t.seances.find((s) => s.niveau === '4e')
    t.seances.push({ ...base, id: 'b0000000-0000-4000-8000-4b0000000001', classe_id: C4GB, date_seance: '2027-06-14', chapitre: 'fonction-second-degre', parties: ['etudier'], devoir: '', devoir_pour: null, devoir_generateurs: [] })
    const annot = JSON.stringify({ v: 1, pages: [['d:etudier:titre', [{ id: 't1', couleur: '#b23a3a', gomme: false, points: [[100, 100], [300, 140]] }]]], blanches: {}, vues: {}, fond: 'uni', maj: 1 })
    const ligne = (n, classe, chapitre) => ({ id: `d0000000-0000-4000-8000-00000000000${n}`, prof_id: UID, proprietaire: UID, chapitre, classe_id: classe, classe_cle: classe, format: 'json', donnees: annot, taille: annot.length, version: 1, maj: ancien, cree_le: ancien })
    t.projection_annotations = [ligne(1, C4GB, '4e/fonction-second-degre'), ligne(2, C4GB, '4e/calcul-vectoriel'), ligne(3, t.classes.find((c) => c.nom === '4e C').id, '4e/fonction-second-degre')]
    return t
  }

  async function aller(p, base, chemin, attendre) {
    await p.clock.setFixedTime(new Date(JUILLET))
    await p.goto(base + '/guide', { waitUntil: 'domcontentloaded' })
    await p.evaluate((t) => {
      try {
        localStorage.setItem('espace:visite', '1')
        localStorage.setItem('faux-supabase:db-suivante', t)
      } catch {}
    }, JSON.stringify(tables()))
    await p.goto(base + chemin, { waitUntil: 'networkidle' }).catch(() => {})
    if (attendre) await p.waitForSelector(attendre, { timeout: 60000 })
    await pause(p, 1200)
  }

  /** Étape 2 remplie : 6e B et 5e A gardées, une nouvelle « 4Gb » (4e) — annotations de l'ancienne 4Gb proposées. */
  async function etape2(p) {
    await p.locator('.na-case', { hasText: '6e B' }).click()
    await p.locator('.na-case', { hasText: '5e A' }).click()
    await p.getByRole('button', { name: /Suivant/ }).click()
    await p.waitForSelector('.na-titre-etape:has-text("Nouvelles classes")')
    await p.getByRole('button', { name: /Ajouter une nouvelle classe/ }).click()
    const l = p.locator('.na-ligne').first()
    await l.getByLabel('Nom de la classe').fill('4Gb')
    await l.getByLabel('Niveau').selectOption('4e')
    await p.locator('h1').first().click() // ôte le focus du champ
    await pause(p, 500)
  }

  const scene = (id, prep, vue = [1280, 1000], reperes = {}) => {
    const sc = { id, qui: 'prof', vue, url: null, reperes }
    sc.preparer = (p, b) => prep(p, b, sc)
    return sc
  }

  return [
    scene('na-assistant', async (p, base, sc) => {
      await aller(p, base, '/carnet/nouvelle-annee', '.na-case')
      await etape2(p)
      await p.evaluate(() => window.scrollTo(0, 0))
      await pause(p, 300)
      const bb = await p.locator('.na').boundingBox()
      const largeur = 990
      sc.cadre = [280, Math.max(0, Math.round(bb.y + 24)), largeur, Math.round(largeur * 0.5625)]
    }),
    scene(
      'na-etape-1',
      async (p, base) => {
        await aller(p, base, '/carnet/nouvelle-annee', '.na-case')
      },
      [1280, 1180],
      { cases: '.na-liste', suivant: '.na-pied .ep-bouton.principal', etapes: '.na-etapes' },
    ),
    scene(
      'na-etape-2',
      async (p, base) => {
        await aller(p, base, '/carnet/nouvelle-annee', '.na-case')
        await etape2(p)
      },
      [1280, 1000],
      { ajouter: '.na-ajouter', annotations: '.na-champ-annot select', nom: '.na-champ-nom input' },
    ),
    scene(
      'na-annees',
      async (p, base) => {
        await aller(p, base, '/carnet/nouvelle-annee', '.na-case')
        await etape2(p)
        for (let i = 0; i < 3; i++) await p.getByRole('button', { name: /Suivant/ }).click()
        await p.getByRole('button', { name: 'Passer à la nouvelle année' }).click()
        await p.waitForSelector('.na-titre-etape:has-text("Bienvenue")', { timeout: 30000 })
        await p.locator('.na-carte a[href="/carnet#annees-precedentes"]').click()
        await p.waitForSelector('details#annees-precedentes', { timeout: 30000 })
        // Ouverte d'office par le lien « Années précédentes » (ancre) ; sinon, on l'ouvre.
        if (!(await p.locator('details#annees-precedentes').evaluate((e) => e.open))) await p.locator('details#annees-precedentes summary').click()
        await p.locator('details#annees-precedentes').scrollIntoViewIfNeeded()
        await p.evaluate(() => window.scrollBy(0, 200))
        await pause(p, 600)
      },
      [1280, 900],
      { annees: 'details#annees-precedentes', lien: '.na-pied-ensemble a' },
    ),
  ]
}
