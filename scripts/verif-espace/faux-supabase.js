/*
 * Faux client Supabase pour vérifier l'espace professeur sans serveur (NON importé par l'application).
 *
 * Injecté par Playwright (`page.addInitScript`) AVANT le démarrage du site, dans un build de DÉVELOPPEMENT
 * (`NODE_ENV=development npx vite build --mode test --outDir …`) : `src/lib/supabase.ts` lit alors
 * `window.__MB_FAUX_SUPABASE__` (jamais dans un build de production).
 *
 * - Données : `window.__MB_DONNEES__` (tables → lignes) au premier chargement de l'onglet, puis gardées dans
 *   `sessionStorage['faux-supabase:db']` (elles survivent aux navigations et rechargements du même onglet).
 * - Session : `window.__MB_DONNEES__.utilisateur` ({ id, email }) ; `window.__MB_OPTIONS__.anonyme` = pas de session.
 * - Options (`window.__MB_OPTIONS__`) : `sans0026` (colonne `pages_classe.mode_exercices` inconnue : 42703 ; `lire_page_classe`
 *   sans `mode_exercices`), `sans0013` (colonne `seances.evaluation_competences` inconnue : 42703), `sans0014`
 *   (« pas encore compris » : colonne `pages_classe.recevoir_pas_compris` 42703, table `pas_compris_signalements` PGRST205,
 *   fonction `signaler_pas_compris` 42883) ; `sans0015` (passage désigné : colonnes `bloc` / `bloc_type` inconnues 42703,
 *   `signaler_pas_compris` à six arguments PGRST202 — l'ancienne à quatre arguments marche) ; `sans0016` (question de
 *   l'élève : colonne `question` inconnue 42703, `signaler_pas_compris` à sept arguments PGRST202,
 *   `supprimer_question_pas_compris` PGRST202) ; `sans0017` (plusieurs passages : colonne `lot` inconnue 42703,
 *   `signaler_pas_compris` à huit arguments PGRST202 ; avec 0017 : unicité lot + passage, 30 lignes par lot, lot d'un
 *   autre point ignoré, une question par lot) ; `sans0018` (corrections du cours : `corrections_chapitre` PGRST202, table
 *   `corrections_cours` PGRST205) ; `sans0006` (agenda : tables `evenements`, `evenements_classes`, `periodes_bulletin`
 *   PGRST205) ; `sans0007` (colonnes de 0007 de `seances` inconnues 42703, relues sans elles ni celles de 0008 / 0013). Table `corrections_cours` : `id`, `cree_le` (horodatage croissant), `etat` 'active' et
 *   `auteur` posés à l'insertion ; seul l'administrateur (`profils.est_admin`) y lit / écrit (42501 sinon).
 * - Pannes de `lire_page_classe` (page des élèves) : `localStorage['faux-supabase:panne-page']` = `hors-ligne` (erreur réseau),
 *   `trop-essais` (statut `trop_essais`, 300 s), `absente` (0010 absente : PGRST202), lu à chaque appel.
 * - Copie figée des questions (0019) : table `plans_questions_figees` (clé `plan_id`, upsert `onConflict: 'plan_id'`,
 *   `fige_le` posé à chaque écriture, plan d'un autre ou inconnu → 23503, supprimée avec son plan) ; option `sans0019`
 *   (table inconnue : PGRST205). Partages (0009, minimal) : `partages_plans` reçoit `jeton` (64 hex), `revoque`,
 *   `nombre_ajouts`, `expire_le` (+ 30 jours) et perd `entete.cartouche` à l'insertion, comme le déclencheur.
 * - Requêtes chaînées : select / insert / update / delete / upsert, eq, neq, is, not(…, 'is', null), in, gte, lte,
 *   order, limit, single, maybeSingle (thenable comme supabase-js) ; rpc : lire_page_classe (+ `pas_compris`), signaler_pas_compris,
 *   nouveau_code_classe,
 *   couper_code_classe, definir_ecole_par_defaut ; auth : onAuthStateChange, getSession, getUser,
 *   signInWithPassword, signOut.
 * - Règles imitées : `seances.evaluation_evenement` remis à NULL quand l'événement est supprimé (ON DELETE SET NULL),
 *   liaisons `evenements_classes` supprimées avec leur événement, `publie_le` posé quand le contenu d'une page change.
 * - Annotations de projection et cours projetés (0020) : tables `projection_annotations` (unicité prof + chapitre +
 *   `classe_cle`, 23505 ; `version` +1 et `maj` posés à chaque écriture) et `projection_publications` (unicité du jour) ;
 *   `storage.from(seau)` : `upload` (son dossier seulement, sinon 403 ; `upsert`), `remove`, `createSignedUrl`
 *   (`https://stockage.faux.test/…`) — fichiers en mémoire (`__MB_FAUX_STOCKAGE__`), tailles dans `db.storage` ; rpc
 *   `lire_cours_projetes` / `lire_cours_projete` ; option `sans0020` (PGRST205 / PGRST202) ; panne réseau des annotations :
 *   `localStorage['faux-supabase:panne-annotations'] = 'hors-ligne'`.
 * - Versions des documents (0021) : table `plans_versions` (`numero` +1 par document et `enregistre_le` posés par la base,
 *   10 au plus par document — les plus anciennes partent —, plan d'un autre ou inconnu → 23503, supprimées avec leur plan) ;
 *   option `sans0021` (table inconnue : PGRST205). Filtre jsonb `eq('contenu->rattachement->>evenementId', id)` (chemins
 *   `->` / `->>` lus dans la ligne). Partages : la clé `rattachement` du contenu est retirée (déclencheur de 0021).
 * - Ordre des chapitres publié avec la page de classe (0022) : clé `contenu.ordre` contrôlée comme la contrainte
 *   `pages_classe_contenu_valide` (clés connues seules ; `ordre` = { niveau, chapitres 1–40 distincts, numeroter }) → 23514
 *   sinon ; `lire_page_classe` la renvoie ; option `sans0022` : la clé `ordre` est refusée (23514, contrainte de 0010 / 0020)
 * - « Mon ordre des points » (0023, 12/12/2026) : colonne `carnet_reglages.ordre_points` (contrainte imitée → 23514) et clé
 *   `contenu.points` de la page de classe (même forme, renvoyée par `lire_page_classe`) ; option `sans0023` : colonne
 *   inconnue (42703) et clé `points` refusée (23514)
 *   et jamais renvoyée.
 * - Classes archivées (0024, 13/12/2026) : colonnes `classes.archivee_le` / `annee_scolaire` ; nom unique parmi les classes
 *   ACTIVES de la même école (23505 `classes_nom_unique`, index partiel) ; à l'archivage, code de la page des élèves coupé et
 *   cases de l'horaire de la classe retirées (déclencheur), année posée si absente ; séance, case d'horaire ou nouveau code
 *   sur une classe archivée → 23514 « Cette classe est archivée… » ; option `sans0024` : colonnes inconnues (42703 en
 *   lecture, PGRST204 en écriture) et nom unique sur TOUTES les classes (index de 0002).
 * - Nom des documents enregistrés (0025, 17/12/2026) : colonne `carnet_reglages.nom_documents` (contrainte imitée → 23514) ;
 *   option `sans0025` : colonne inconnue (42703 en lecture comme en écriture).
 * - Journal des écritures : `window.__MB_JOURNAL__` (tableau { op, table, valeurs }) pour les vérifications.
 */
;(function () {
  const CLE = 'faux-supabase:db'
  const donnees = window.__MB_DONNEES__ || {}
  const options = window.__MB_OPTIONS__ || {}
  const utilisateur = options.anonyme ? null : donnees.utilisateur || null
  let db
  try {
    db = JSON.parse(sessionStorage.getItem(CLE) || 'null')
  } catch {
    db = null
  }
  // « Serveur » remplacé au prochain chargement (deux navigateurs simulés, 0020) : `localStorage['faux-supabase:db-suivante']`
  // l'emporte sur la copie de l'onglet (celle-ci a pu être réécrite par un envoi de sortie de page), puis est oubliée.
  try {
    const suivante = localStorage.getItem('faux-supabase:db-suivante')
    if (suivante) {
      db = JSON.parse(suivante)
      localStorage.removeItem('faux-supabase:db-suivante')
      sessionStorage.setItem(CLE, suivante)
    }
  } catch {
    /* rien */
  }
  if (!db) {
    db = JSON.parse(JSON.stringify(donnees.tables || {}))
    sauver()
  }
  window.__MB_JOURNAL__ = window.__MB_JOURNAL__ || []

  function sauver() {
    try {
      sessionStorage.setItem(CLE, JSON.stringify(db))
    } catch {
      /* rien */
    }
  }
  function uuid() {
    return 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, () => ((Math.random() * 16) | 0).toString(16))
  }
  const table = (nom) => (db[nom] = db[nom] || [])
  const SANS_ID = new Set(['pages_classe', 'carnet_reglages', 'horaires_ecoles', 'evenements_classes', 'plans_questions_figees'])
  const DEFAUTS = {
    classes: options.sans0024 ? {} : { archivee_le: null, annee_scolaire: null },
    seances: {
      heure_fin: null,
      numero_heure: null,
      numero_heure_fin: null,
      parties: [],
      generateurs: [],
      devoir: '',
      remarque: '',
      devoir_pour: null,
      devoir_generateurs: [],
      objectif: '',
      competences: [],
      evaluation_type: null,
      evaluation_parties: [],
      evaluation_evenement: null,
      evaluation_generateurs: [],
      evaluation_competences: [],
    },
    evenements: { intitule: '', journee_entiere: true, heure_debut: null, heure_fin: null, toutes_classes: false, accompagne: false, classe_id: null, chapitre: null },
    corrections_cours: { etat: 'active', empreinte: '', origine: null },
    pages_classe: { code: null, publier_interros: true, publier_devoirs: true, publier_matiere: true, publier_heure: false, publier_nom: false, contenu: {}, publie_le: null, ...(options.sans0014 ? {} : { recevoir_pas_compris: false }), ...(options.sans0026 ? {} : { mode_exercices: null }) },
  }
  function erreurColonne(cols) {
    if (options.sans0013 && /evaluation_competences/.test(cols || '')) return { code: '42703', message: 'column seances.evaluation_competences does not exist' }
    if (options.sans0014 && /recevoir_pas_compris/.test(cols || '')) return { code: '42703', message: 'column pages_classe.recevoir_pas_compris does not exist' }
    // 0026 (mode des exercices en ligne de la classe, 17/12/2026) pas collée.
    if (options.sans0026 && /mode_exercices/.test(cols || '')) return { code: '42703', message: 'column pages_classe.mode_exercices does not exist' }
    if (options.sans0007 && /devoir_pour|devoir_generateurs|evaluation_type|evaluation_parties|evaluation_evenement/.test(cols || '')) return { code: '42703', message: 'column seances.devoir_pour does not exist' }
    if (options.sans0023 && /ordre_points/.test(cols || '')) return { code: '42703', message: 'column carnet_reglages.ordre_points does not exist' }
    if (options.sans0024 && /archivee_le|annee_scolaire/.test(cols || '')) return { code: '42703', message: 'column classes.archivee_le does not exist' }
    if (options.sans0025 && /nom_documents/.test(cols || '')) return { code: '42703', message: 'column carnet_reglages.nom_documents does not exist' }
    return null
  }

  // Contrainte `nom_documents_valide` (0025) : { elements: 1–6 éléments connus distincts dont « titre », separateur: « – » | « - » | « _ » }.
  function nomDocumentsValide(o) {
    if (o === null || o === undefined) return true
    if (typeof o !== 'object' || Array.isArray(o) || Object.keys(o).length !== 2 || !Array.isArray(o.elements) || typeof o.separateur !== 'string') return false
    const ids = ['numero', 'classe', 'titre', 'date', 'type', 'chapitre']
    return o.elements.length >= 1 && o.elements.length <= 6 && o.elements.every((x) => ids.includes(x)) && new Set(o.elements).size === o.elements.length && o.elements.includes('titre') && ['–', '-', '_'].includes(o.separateur)
  }

  // Contrainte `ordre_points_valide` (0023) : { "niveau/slug": { ordre: [1–40 ids distincts], masques?: [ids de l'ordre, moins nombreux] } }.
  function pointsValide(o) {
    if (o === null || o === undefined) return true
    if (typeof o !== 'object' || Array.isArray(o) || Object.keys(o).length > 120) return false
    const id = (x) => typeof x === 'string' && /^[A-Za-z0-9_-]{1,80}$/.test(x)
    return Object.entries(o).every(([cle, r]) => {
      if (!/^[a-z0-9][a-z0-9-]{0,19}\/[a-z0-9][a-z0-9-]{0,79}$/.test(cle) || !r || typeof r !== 'object' || Array.isArray(r)) return false
      if (Object.keys(r).some((k) => k !== 'ordre' && k !== 'masques') || !Array.isArray(r.ordre)) return false
      const m = r.masques === undefined ? [] : r.masques
      if (!Array.isArray(m) || r.ordre.length < 1 || r.ordre.length > 40 || m.length >= r.ordre.length) return false
      if (!r.ordre.every(id) || !m.every(id) || new Set(r.ordre).size !== r.ordre.length || new Set(m).size !== m.length) return false
      return m.every((x) => r.ordre.includes(x))
    })
  }

  // Contrainte `pages_classe_contenu_valide` (0010 / 0020, + `ordre` depuis 0022).
  function ordreValide(o) {
    if (!o || typeof o !== 'object' || Array.isArray(o)) return false
    const cles = Object.keys(o).sort().join(',')
    if (cles !== 'chapitres,niveau,numeroter') return false
    if (typeof o.niveau !== 'string' || !/^[a-z0-9][a-z0-9-]{0,19}$/.test(o.niveau) || typeof o.numeroter !== 'boolean') return false
    if (!Array.isArray(o.chapitres) || o.chapitres.length < 1 || o.chapitres.length > 40) return false
    if (!o.chapitres.every((x) => typeof x === 'string' && /^[a-z0-9][a-z0-9-]{0,79}$/.test(x))) return false
    return new Set(o.chapitres).size === o.chapitres.length
  }
  function contenuPageValide(c) {
    if (!c || typeof c !== 'object' || Array.isArray(c)) return false
    const permises = ['v', 'interros', 'devoirs', 'seances', ...(options.sans0022 ? [] : ['ordre']), ...(options.sans0022 || options.sans0023 ? [] : ['points'])]
    if (Object.keys(c).some((k) => !permises.includes(k))) return false
    if (JSON.stringify(c).length > 256000) return false
    if (['interros', 'devoirs', 'seances'].some((k) => c[k] !== undefined && !Array.isArray(c[k]))) return false
    if (c.points !== undefined && !pointsValide(c.points)) return false
    return c.ordre === undefined || ordreValide(c.ordre)
  }

  class Requete {
    constructor(nom) {
      this.nom = nom
      this.op = 'select'
      this.filtres = []
      this.tri = []
      this.valeurs = null
      this.unique = null
      this.max = null
      this.cols = '*'
      this.retour = false
    }
    select(cols) {
      if (this.op === 'select') this.cols = cols || '*'
      else this.retour = true
      this.colsRetour = cols
      return this
    }
    insert(v) {
      this.op = 'insert'
      this.valeurs = v
      return this
    }
    upsert(v, opts) {
      this.op = 'upsert'
      this.valeurs = v
      this.conflit = opts && opts.onConflict
      return this
    }
    update(v) {
      this.op = 'update'
      this.valeurs = v
      return this
    }
    delete() {
      this.op = 'delete'
      return this
    }
    eq(c, v) {
      // Chemin jsonb « contenu->rattachement->>evenementId » (PostgREST) : lu dans la ligne.
      if (/->/.test(c)) {
        const morceaux = c.split(/->>?/)
        this.filtres.push((r) => {
          let x = r
          for (const m of morceaux) x = x == null ? undefined : x[m]
          return x === v
        })
        return this
      }
      this.filtres.push((r) => r[c] === v)
      return this
    }
    neq(c, v) {
      this.filtres.push((r) => r[c] !== v)
      return this
    }
    is(c, v) {
      this.filtres.push((r) => (r[c] ?? null) === v)
      return this
    }
    not(c, op, v) {
      if (op === 'is') this.filtres.push((r) => (r[c] ?? null) !== v)
      else this.filtres.push((r) => r[c] !== v)
      return this
    }
    in(c, liste) {
      this.filtres.push((r) => liste.includes(r[c]))
      return this
    }
    gte(c, v) {
      this.filtres.push((r) => r[c] >= v)
      return this
    }
    lte(c, v) {
      this.filtres.push((r) => r[c] <= v)
      return this
    }
    order(c, o) {
      this.tri.push([c, !o || o.ascending !== false])
      return this
    }
    limit(n) {
      this.max = n
      return this
    }
    single() {
      this.unique = 'single'
      return this
    }
    maybeSingle() {
      this.unique = 'maybe'
      return this
    }
    then(ok, ko) {
      return Promise.resolve()
        .then(() => this.executer())
        .then(ok, ko)
    }
    lignes() {
      return table(this.nom).filter((r) => (r.proprietaire === undefined || !utilisateur || r.proprietaire === utilisateur.id) && this.filtres.every((f) => f(r)))
    }
    executer() {
      if (this.nom === 'pages_classe' && (this.op === 'update' || this.op === 'insert' || this.op === 'upsert')) {
        const liste = Array.isArray(this.valeurs) ? this.valeurs : [this.valeurs]
        for (const v of liste) {
          if (!v || v.contenu === undefined) continue
          if (!contenuPageValide(v.contenu)) {
            window.__MB_JOURNAL__.push({ op: 'refus', table: this.nom, valeurs: JSON.parse(JSON.stringify(v)) })
            return { data: null, error: { code: '23514', message: 'new row for relation "pages_classe" violates check constraint "pages_classe_contenu_valide"' } }
          }
        }
      }
      if (this.nom === 'carnet_reglages' && (this.op === 'update' || this.op === 'insert' || this.op === 'upsert')) {
        const liste = Array.isArray(this.valeurs) ? this.valeurs : [this.valeurs]
        for (const v of liste) {
          if (v && 'ordre_points' in v && !options.sans0023 && !pointsValide(v.ordre_points)) {
            window.__MB_JOURNAL__.push({ op: 'refus', table: this.nom, valeurs: JSON.parse(JSON.stringify(v)) })
            return { data: null, error: { code: '23514', message: 'new row for relation "carnet_reglages" violates check constraint "carnet_reglages_ordre_points_valide"' } }
          }
          if (v && 'nom_documents' in v && !options.sans0025 && !nomDocumentsValide(v.nom_documents)) {
            window.__MB_JOURNAL__.push({ op: 'refus', table: this.nom, valeurs: JSON.parse(JSON.stringify(v)) })
            return { data: null, error: { code: '23514', message: 'new row for relation "carnet_reglages" violates check constraint "carnet_reglages_nom_documents_valide"' } }
          }
        }
      }
      const err = erreurColonne(this.op === 'select' ? this.cols : JSON.stringify(this.valeurs || {}) + (this.colsRetour || ''))
      if (err && (this.nom === 'seances' || this.nom === 'pages_classe' || this.nom === 'carnet_reglages')) return { data: null, error: err }
      if (err && this.nom === 'classes') return { data: null, error: this.op === 'select' ? err : { code: 'PGRST204', message: "Could not find the 'archivee_le' column of 'classes' in the schema cache" } }
      // 0024 : nom unique parmi les classes actives (toutes sans 0024), lecture seule d'une classe archivée.
      const archivee = (cid) => !options.sans0024 && table('classes').some((k) => k.id === cid && k.archivee_le)
      const refusArchivee = { data: null, error: { code: '23514', message: 'Cette classe est archivée : remettez-la dans vos classes pour la modifier.' } }
      if ((this.nom === 'seances' || this.nom === 'horaire_cases') && (this.op === 'insert' || this.op === 'update' || this.op === 'upsert')) {
        const liste = Array.isArray(this.valeurs) ? this.valeurs : [this.valeurs]
        if (liste.some((v) => v && v.classe_id && archivee(v.classe_id))) return refusArchivee
      }
      if (this.nom === 'classes' && (this.op === 'insert' || this.op === 'update')) {
        const cibles = this.op === 'insert' ? (Array.isArray(this.valeurs) ? this.valeurs : [this.valeurs]).map((v) => ({ id: null, ...v })) : this.lignes().map((r) => ({ ...r, ...this.valeurs }))
        const norme = (n) => String(n || '').trim().toLowerCase()
        for (const v of cibles) {
          if ((v.archivee_le ?? null) !== null && !options.sans0024) continue
          const double = table('classes').some((k) => k.id !== v.id && (!utilisateur || k.proprietaire === utilisateur.id) && k.ecole_id === v.ecole_id && norme(k.nom) === norme(v.nom) && (options.sans0024 || !k.archivee_le))
          if (double) return { data: null, error: { code: '23505', message: 'duplicate key value violates unique constraint "classes_nom_unique"' } }
        }
      }
      if (this.nom === 'corrections_cours') {
        if (options.sans0018) return { data: null, error: { code: 'PGRST205', message: "Could not find the table 'public.corrections_cours' in the schema cache" } }
        const admin = !!utilisateur && table('profils').some((p) => p.id === utilisateur.id && p.est_admin && p.actif !== false)
        if (!admin && this.op !== 'select') return { data: null, error: { code: '42501', message: 'new row violates row-level security policy for table "corrections_cours"' } }
        if (!admin) return { data: this.unique ? null : [], error: null }
      }
      if (options.sans0006 && ['evenements', 'evenements_classes', 'periodes_bulletin'].includes(this.nom)) return { data: null, error: { code: 'PGRST205', message: `Could not find the table 'public.${this.nom}' in the schema cache` } }
      if (this.nom === 'plans_versions') {
        if (options.sans0021) return { data: null, error: { code: 'PGRST205', message: "Could not find the table 'public.plans_versions' in the schema cache" } }
        if (this.op === 'update') return { data: null, error: { code: '42501', message: 'permission denied for table plans_versions' } }
        if (this.op === 'insert') {
          const v = Array.isArray(this.valeurs) ? this.valeurs[0] : this.valeurs
          if (Object.keys(v).some((k) => !['plan_id', 'motif', 'titre', 'contenu'].includes(k))) return { data: null, error: { code: '42501', message: 'permission denied for table plans_versions' } }
          if (!table('plans').some((pl) => pl.id === v.plan_id && utilisateur && pl.proprietaire === utilisateur.id))
            return { data: null, error: { code: '23503', message: 'insert or update on table "plans_versions" violates foreign key constraint "plans_versions_plan_du_proprietaire"' } }
          const siennes = table('plans_versions').filter((r) => r.plan_id === v.plan_id)
          const numero = siennes.reduce((m, r) => Math.max(m, r.numero), 0) + 1
          const ligne = { id: uuid(), proprietaire: utilisateur.id, motif: 'enregistrement', ...JSON.parse(JSON.stringify(v)), numero, enregistre_le: new Date().toISOString() }
          table('plans_versions').push(ligne)
          db.plans_versions = table('plans_versions').filter((r) => r.plan_id !== v.plan_id || r.numero > numero - 10)
          window.__MB_JOURNAL__.push({ op: 'insert', table: this.nom, valeurs: [{ plan_id: v.plan_id, motif: ligne.motif, titre: ligne.titre }] })
          sauver()
          const { contenu: _c, ...sans } = ligne
          void _c
          return this.unique ? { data: { ...sans }, error: null } : { data: [{ ...sans }], error: null }
        }
      }
      if (this.nom === 'plans_questions_figees') {
        if (options.sans0019) return { data: null, error: { code: 'PGRST205', message: "Could not find the table 'public.plans_questions_figees' in the schema cache" } }
        if (this.op === 'insert' || this.op === 'upsert') {
          const liste = Array.isArray(this.valeurs) ? this.valeurs : [this.valeurs]
          for (const v of liste)
            if (!table('plans').some((pl) => pl.id === v.plan_id && utilisateur && pl.proprietaire === utilisateur.id))
              return { data: null, error: { code: '23503', message: 'insert or update on table "plans_questions_figees" violates foreign key constraint "plans_questions_figees_plan_du_proprietaire"' } }
          if (this.op === 'insert' && liste.some((v) => table(this.nom).some((r) => r.plan_id === v.plan_id))) return { data: null, error: { code: '23505', message: 'duplicate key value violates unique constraint "plans_questions_figees_pkey"' } }
        }
        if (this.op === 'select') window.__MB_JOURNAL__.push({ op: 'select', table: this.nom, cols: this.cols })
      }
      // 0020 : annotations de projection par classe (version +1 posée par la base, unicité prof + chapitre + classe) et
      // cours projetés publiés (unicité prof + classe + chapitre + jour, 200 au plus). Option `sans0020` ; panne réseau
      // simulée par `localStorage['faux-supabase:panne-annotations'] = 'hors-ligne'`.
      if (this.nom === 'projection_annotations' || this.nom === 'projection_publications') {
        if (options.sans0020) return { data: null, error: { code: 'PGRST205', message: `Could not find the table 'public.${this.nom}' in the schema cache` } }
        let panne = null
        try {
          panne = localStorage.getItem('faux-supabase:panne-annotations')
        } catch {
          panne = null
        }
        if (panne === 'hors-ligne') return { data: null, error: { code: '', message: 'TypeError: Failed to fetch' } }
        window.__MB_JOURNAL__.push({ op: this.op, table: this.nom, valeurs: this.valeurs ? JSON.parse(JSON.stringify(this.valeurs)) : null })
        const maintenant = new Date().toISOString()
        if (this.op === 'insert') {
          const v = Array.isArray(this.valeurs) ? this.valeurs[0] : this.valeurs
          if (this.nom === 'projection_annotations') {
            const cle = v.classe_id || ''
            if (table(this.nom).some((r) => r.prof_id === utilisateur.id && r.chapitre === v.chapitre && r.classe_cle === cle)) return { data: null, error: { code: '23505', message: 'duplicate key value violates unique constraint "projection_annotations_unique"' } }
            const ligne = { id: uuid(), prof_id: utilisateur.id, proprietaire: utilisateur.id, classe_id: null, ...v, classe_cle: cle, version: 1, maj: maintenant, cree_le: maintenant }
            table(this.nom).push(ligne)
            sauver()
            return this.unique ? { data: { ...ligne }, error: null } : { data: [{ ...ligne }], error: null }
          }
          const jour = JOUR()
          if (table(this.nom).some((r) => r.prof_id === utilisateur.id && r.classe_id === v.classe_id && r.chapitre === v.chapitre && r.jour === jour)) return { data: null, error: { code: '23505', message: 'duplicate key value violates unique constraint "projection_publications_unique"' } }
          const ligne = { id: uuid(), prof_id: utilisateur.id, proprietaire: utilisateur.id, titre: '', choix: {}, pdf_chemin: null, pdf_taille: null, pdf_url: null, pdf_expire: null, ...v, jour, publie_le: maintenant }
          table(this.nom).push(ligne)
          sauver()
          return this.unique ? { data: { ...ligne }, error: null } : { data: [{ ...ligne }], error: null }
        }
        if (this.op === 'update') {
          const lignes = this.lignes()
          for (const r of lignes) {
            Object.assign(r, this.valeurs)
            if (this.nom === 'projection_annotations') {
              r.version = (r.version || 1) + 1
              r.maj = maintenant
            } else if (this.valeurs.donnees !== undefined) r.publie_le = maintenant
          }
          sauver()
          const data = lignes.map((r) => ({ ...r }))
          if (this.unique) return { data: data[0] ?? null, error: null }
          return { data, error: null }
        }
      }
      if (this.nom === 'pas_compris_signalements' && options.sans0014) return { data: null, error: { code: 'PGRST205', message: "Could not find the table 'public.pas_compris_signalements' in the schema cache" } }
      if (this.nom === 'pas_compris_signalements' && options.sans0015 && this.op === 'select' && /\bbloc/.test(this.cols || '')) return { data: null, error: { code: '42703', message: 'column pas_compris_signalements.bloc does not exist' } }
      if (this.nom === 'pas_compris_signalements' && (options.sans0016 || options.sans0015) && this.op === 'select' && /\bquestion/.test(this.cols || '')) return { data: null, error: { code: '42703', message: 'column pas_compris_signalements.question does not exist' } }
      if (this.nom === 'pas_compris_signalements' && (options.sans0017 || options.sans0016 || options.sans0015) && this.op === 'select' && /\blot\b/.test(this.cols || '')) return { data: null, error: { code: '42703', message: 'column pas_compris_signalements.lot does not exist' } }
      if (this.nom === 'pas_compris_signalements' && this.op === 'select') window.__MB_JOURNAL__.push({ op: 'select', table: this.nom, cols: this.cols })
      let data
      const maintenant = new Date().toISOString()
      if (this.op === 'select') {
        data = this.lignes().map((r) => ({ ...r }))
        // Sans 0007 : les colonnes de 0007 / 0008 / 0013 n'existent pas (lecture sans elles).
        if (options.sans0007 && this.nom === 'seances') data.forEach((r) => ['devoir_pour', 'devoir_generateurs', 'objectif', 'competences', 'evaluation_type', 'evaluation_parties', 'evaluation_evenement', 'evaluation_generateurs', 'evaluation_competences'].forEach((k) => delete r[k]))
        for (const [c, asc] of [...this.tri].reverse()) data.sort((a, b) => ((a[c] ?? '') < (b[c] ?? '') ? (asc ? -1 : 1) : (a[c] ?? '') > (b[c] ?? '') ? (asc ? 1 : -1) : 0))
        if (this.max !== null) data = data.slice(0, this.max)
      } else if (this.op === 'insert' || this.op === 'upsert') {
        const liste = Array.isArray(this.valeurs) ? this.valeurs : [this.valeurs]
        data = liste.map((v) => {
          const ligne = { ...(DEFAUTS[this.nom] || {}), ...(SANS_ID.has(this.nom) ? {} : { id: uuid() }), proprietaire: utilisateur ? utilisateur.id : null, cree_le: maintenant, modifie_le: maintenant, ...v }
          if (this.nom === 'pages_classe' && v.contenu) ligne.publie_le = maintenant
          if (this.nom === 'plans_questions_figees') {
            ligne.fige_le = maintenant
            const ex = table(this.nom).find((r) => r.plan_id === ligne.plan_id)
            if (ex && this.op === 'upsert') return Object.assign(ex, v, { fige_le: maintenant })
          }
          if (this.nom === 'partages_plans') {
            ligne.jeton = Array.from({ length: 64 }, () => '0123456789abcdef'[(Math.random() * 16) | 0]).join('')
            Object.assign(ligne, { revoque: false, revoque_le: null, nombre_ajouts: 0, expire_le: new Date(Date.now() + 30 * 86400000).toISOString() })
            if (ligne.contenu && ligne.contenu.entete) {
              ligne.contenu = JSON.parse(JSON.stringify(ligne.contenu))
              delete ligne.contenu.entete.cartouche
              delete ligne.contenu.rattachement
            }
          }
          if (this.op === 'upsert' && this.nom === 'carnet_reglages') {
            const ex = table(this.nom).find((r) => r.proprietaire === ligne.proprietaire)
            if (ex) return Object.assign(ex, v)
          }
          table(this.nom).push(ligne)
          return ligne
        })
        window.__MB_JOURNAL__.push({ op: this.op, table: this.nom, valeurs: JSON.parse(JSON.stringify(liste)) })
      } else if (this.op === 'update') {
        data = this.lignes()
        // 0024 : archivage → code coupé, cases retirées, année posée si absente (déclencheurs).
        if (this.nom === 'classes' && this.valeurs && this.valeurs.archivee_le)
          for (const r of data) {
            if (r.archivee_le) continue
            for (const pg of table('pages_classe')) if (pg.classe_id === r.id) pg.code = null
            db.horaire_cases = table('horaire_cases').filter((k) => k.classe_id !== r.id)
            if (!this.valeurs.annee_scolaire) {
              const d = new Date(this.valeurs.archivee_le)
              const a = d.getMonth() + 1 >= 8 ? d.getFullYear() : d.getFullYear() - 1
              r.annee_scolaire = `${a}-${a + 1}`
            }
          }
        for (const r of data) {
          if (this.nom === 'pages_classe' && this.valeurs.contenu && JSON.stringify(this.valeurs.contenu) !== JSON.stringify(r.contenu)) r.publie_le = maintenant
          Object.assign(r, this.valeurs, { modifie_le: maintenant }, this.nom === 'plans_questions_figees' ? { fige_le: maintenant } : {})
        }
        window.__MB_JOURNAL__.push({ op: 'update', table: this.nom, valeurs: JSON.parse(JSON.stringify(this.valeurs)), ids: data.map((r) => r.id ?? r.classe_id) })
      } else if (this.op === 'delete') {
        const partants = this.lignes()
        db[this.nom] = table(this.nom).filter((r) => !partants.includes(r))
        if (this.nom === 'plans') {
          const ids = partants.map((r) => r.id)
          db.plans_questions_figees = table('plans_questions_figees').filter((f) => !ids.includes(f.plan_id))
          db.plans_versions = table('plans_versions').filter((f) => !ids.includes(f.plan_id))
        }
        if (this.nom === 'evenements')
          for (const e of partants) {
            for (const s of table('seances')) if (s.evaluation_evenement === e.id) s.evaluation_evenement = null
            db.evenements_classes = table('evenements_classes').filter((l) => l.evenement_id !== e.id)
          }
        window.__MB_JOURNAL__.push({ op: 'delete', table: this.nom, ids: partants.map((r) => r.id ?? r.classe_id) })
        data = partants
      }
      sauver()
      if (this.unique) {
        if (data.length === 0) return this.unique === 'single' ? { data: null, error: { code: 'PGRST116', message: 'no rows' } } : { data: null, error: null }
        return { data: data[0], error: null }
      }
      return { data, error: null }
    }
  }

  const JOUR = () => {
    const d = new Date()
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  }
  const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

  function rpc(nom, args) {
    const p = Promise.resolve().then(() => {
      if (nom === 'corrections_chapitre') {
        // 0018 : version en vigueur (la plus récente) de chaque cible, sans les retours à l'origine ni les intégrées.
        if (options.sans0018) return { data: null, error: { code: 'PGRST202', message: 'Could not find the function public.corrections_chapitre(p_chapitre, p_niveau) in the schema cache' } }
        const parCible = new Map()
        for (const c of table('corrections_cours')) {
          if (c.niveau !== args.p_niveau || c.chapitre !== args.p_chapitre) continue
          const avant = parCible.get(c.cible)
          if (!avant || c.cree_le > avant.cree_le) parCible.set(c.cible, c)
        }
        const data = [...parCible.values()].filter((c) => c.valeur !== null && c.etat === 'active').map((c) => ({ id: c.id, cible: c.cible, nature: c.nature, empreinte: c.empreinte, valeur: c.valeur, cree_le: c.cree_le }))
        return { data, error: null }
      }
      if (nom === 'lire_page_classe') {
        // Pannes simulées (page de classe des élèves, 04/12/2026) : drapeaux lus à chaque appel pour basculer entre deux
        // chargements sans recréer le contexte.
        const panne = (() => {
          try {
            return localStorage.getItem('faux-supabase:panne-page')
          } catch {
            return null
          }
        })()
        if (panne === 'hors-ligne') return { data: null, error: { code: '', message: 'Failed to fetch' } }
        if (panne === 'trop-essais') return { data: { statut: 'trop_essais', reessayer_dans: 300 }, error: null }
        if (panne === 'absente') return { data: null, error: { code: 'PGRST202', message: 'Could not find the function public.lire_page_classe(p_code) in the schema cache' } }
        const code = String(args.p_code || '').replace(/[\s-]/g, '').toUpperCase()
        const page = table('pages_classe').find((x) => x.code === code)
        if (!page) return { data: { statut: 'inconnu' }, error: null }
        const classe = table('classes').find((c) => c.id === page.classe_id)
        const auj = JOUR()
        const res = { statut: 'ok', classe: classe ? classe.nom : '', mis_a_jour: page.publie_le }
        const c = page.contenu || {}
        const sansHeure = (e) => {
          const x = { ...e }
          if (!page.publier_heure) delete x.heure
          return x
        }
        if (page.publier_interros) res.interros = (c.interros || []).filter((i) => i.date >= auj).map(sansHeure)
        if (page.publier_devoirs) res.devoirs = (c.devoirs || []).filter((d) => !d.pour || d.pour >= auj)
        if (page.publier_matiere) res.seances = (c.seances || []).map(sansHeure)
        if (page.recevoir_pas_compris) res.pas_compris = true
        if (!options.sans0026 && (page.mode_exercices === 'pas-a-pas' || page.mode_exercices === 'enonce-complet')) res.mode_exercices = page.mode_exercices
        if (!options.sans0022 && c.ordre && ordreValide(c.ordre)) res.ordre = c.ordre
        if (!options.sans0022 && !options.sans0023 && c.points && typeof c.points === 'object' && pointsValide(c.points)) res.points = c.points
        return { data: res, error: null }
      }
      if (nom === 'signaler_pas_compris') {
        if (options.sans0014) return { data: null, error: { code: '42883', message: 'function signaler_pas_compris does not exist' } }
        const avecQuestion = 'p_question' in args
        const avecLot = 'p_lot' in args
        if (avecLot && (options.sans0017 || options.sans0016 || options.sans0015)) {
          window.__MB_JOURNAL__.push({ op: 'rpc-refuse', table: 'signaler_pas_compris', valeurs: JSON.parse(JSON.stringify(args)) })
          return { data: null, error: { code: 'PGRST202', message: 'Could not find the function public.signaler_pas_compris(p_bloc, p_bloc_type, p_chapitre, p_code, p_lot, p_question, p_reponse, p_section) in the schema cache' } }
        }
        if (avecQuestion && (options.sans0016 || options.sans0015)) {
          window.__MB_JOURNAL__.push({ op: 'rpc-refuse', table: 'signaler_pas_compris', valeurs: JSON.parse(JSON.stringify(args)) })
          return { data: null, error: { code: 'PGRST202', message: 'Could not find the function public.signaler_pas_compris(p_bloc, p_bloc_type, p_chapitre, p_code, p_question, p_reponse, p_section) in the schema cache' } }
        }
        const avecPassage = ('p_bloc' in args || 'p_bloc_type' in args) && !(avecQuestion && args.p_bloc === null && args.p_bloc_type === null)
        if (avecPassage && options.sans0015) {
          window.__MB_JOURNAL__.push({ op: 'rpc-refuse', table: 'signaler_pas_compris', valeurs: JSON.parse(JSON.stringify(args)) })
          return { data: null, error: { code: 'PGRST202', message: 'Could not find the function public.signaler_pas_compris(p_bloc, p_bloc_type, p_chapitre, p_code, p_reponse, p_section) in the schema cache' } }
        }
        window.__MB_JOURNAL__.push({ op: 'rpc', table: 'signaler_pas_compris', valeurs: JSON.parse(JSON.stringify(args)) })
        const code = String(args.p_code || '').replace(/[\s-]/g, '').toUpperCase()
        const page = table('pages_classe').find((x) => x.code === code && x.recevoir_pas_compris)
        // 0015 : passage mal formé → rien (comme la vraie fonction).
        const passageOk = !avecPassage || (Number.isInteger(args.p_bloc) && args.p_bloc >= -1 && args.p_bloc <= 499 && /^[a-zA-Z]{1,30}$/.test(args.p_bloc_type || '') && (args.p_bloc === -1) === (args.p_bloc_type === 'essentiel'))
        // 0016 : question nettoyée comme la vraie fonction ; > 200 caractères → rien.
        let question = avecQuestion && typeof args.p_question === 'string' ? args.p_question.replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g, ' ').replace(/\s+/g, ' ').trim() || null : null
        const questionOk = !question || [...question].length <= 200
        // 0017 : lot d'un autre point → rien ; 30 lignes par lot ; (lot, passage) déjà reçu → rien ; une question par lot.
        let lotOk = true
        const lot = avecLot && typeof args.p_lot === 'string' ? args.p_lot : null
        if (page && lot) {
          const duLot = table('pas_compris_signalements').filter((x) => x.lot === lot)
          if (duLot.some((x) => x.classe_id !== page.classe_id || x.chapitre !== args.p_chapitre || x.section !== args.p_section)) lotOk = false
          if (duLot.length >= 30) lotOk = false
          const bloc = avecPassage ? args.p_bloc : null
          if (duLot.some((x) => (x.bloc ?? null) === bloc && (x.bloc_type ?? null) === (avecPassage ? args.p_bloc_type : null))) lotOk = false
          if (duLot.some((x) => x.question)) question = null
        }
        if (page && passageOk && questionOk && lotOk) table('pas_compris_signalements').push({ id: uuid(), classe_id: page.classe_id, proprietaire: page.proprietaire, chapitre: args.p_chapitre, section: args.p_section, reponse: args.p_reponse ?? null, jour: JOUR(), ...(options.sans0015 ? {} : { bloc: avecPassage ? args.p_bloc : null, bloc_type: avecPassage ? args.p_bloc_type : null }), ...(options.sans0016 || options.sans0015 ? {} : { question }), ...(options.sans0017 || options.sans0016 || options.sans0015 ? {} : { lot }) })
        sauver()
        return { data: null, error: null }
      }
      if (nom === 'supprimer_question_pas_compris') {
        if (options.sans0016 || options.sans0015 || options.sans0014) return { data: null, error: { code: 'PGRST202', message: 'Could not find the function public.supprimer_question_pas_compris(p_id) in the schema cache' } }
        window.__MB_JOURNAL__.push({ op: 'rpc', table: 'supprimer_question_pas_compris', valeurs: JSON.parse(JSON.stringify(args)) })
        const ligne = table('pas_compris_signalements').find((x) => x.id === args.p_id && utilisateur && x.proprietaire === utilisateur.id && x.question)
        if (ligne) ligne.question = null
        sauver()
        return { data: !!ligne, error: null }
      }
      if (nom === 'lire_cours_projetes' || nom === 'lire_cours_projete') {
        // 0020 : mêmes protections que lire_page_classe (code normalisé, inconnu → « inconnu ») ; seulement la classe du code.
        if (options.sans0020) return { data: null, error: { code: 'PGRST202', message: `Could not find the function public.${nom} in the schema cache` } }
        window.__MB_JOURNAL__.push({ op: 'rpc', table: nom, valeurs: JSON.parse(JSON.stringify(args)) })
        const code = String(args.p_code || '').replace(/[\s-]/g, '').toUpperCase()
        const page = /^[A-HJ-NP-Z2-9]{6}$/.test(code) ? table('pages_classe').find((x) => x.code === code) : null
        if (!page) return { data: { statut: 'inconnu' }, error: null }
        const pubs = table('projection_publications').filter((p) => p.classe_id === page.classe_id && p.prof_id === page.proprietaire)
        if (nom === 'lire_cours_projetes') {
          const cours = [...pubs]
            .sort((a, b) => (a.jour === b.jour ? (a.publie_le < b.publie_le ? 1 : -1) : a.jour < b.jour ? 1 : -1))
            .map((p) => ({ id: p.id, chapitre: p.chapitre, titre: p.titre, jour: p.jour, publie_le: p.publie_le, pdf: !!p.pdf_url }))
          return { data: { statut: 'ok', cours }, error: null }
        }
        const p = pubs.find((x) => x.id === args.p_id)
        if (!p) return { data: { statut: 'absent' }, error: null }
        return { data: { statut: 'ok', id: p.id, chapitre: p.chapitre, titre: p.titre, jour: p.jour, publie_le: p.publie_le, choix: p.choix, format: p.format, donnees: p.donnees, pdf_url: p.pdf_url }, error: null }
      }
      if (nom === 'nouveau_code_classe') {
        if (!options.sans0024 && table('classes').some((k) => k.id === args.p_classe && k.archivee_le)) return { data: null, error: { code: '23514', message: 'Cette classe est archivée : remettez-la dans vos classes pour publier sa page.' } }
        let page = table('pages_classe').find((x) => x.classe_id === args.p_classe)
        if (!page) {
          page = { ...DEFAUTS.pages_classe, classe_id: args.p_classe, proprietaire: utilisateur.id, contenu: {} }
          table('pages_classe').push(page)
        }
        page.code = Array.from({ length: 6 }, () => ALPHABET[(Math.random() * 32) | 0]).join('')
        page.code_cree_le = new Date().toISOString()
        sauver()
        return { data: page.code, error: null }
      }
      if (nom === 'couper_code_classe') {
        const page = table('pages_classe').find((x) => x.classe_id === args.p_classe)
        if (page) page.code = null
        sauver()
        return { data: null, error: null }
      }
      if (nom === 'definir_ecole_par_defaut') {
        for (const e of table('ecoles')) e.par_defaut = e.id === args.p_ecole
        sauver()
        return { data: null, error: null }
      }
      return { data: null, error: { code: '42883', message: `function ${nom} does not exist` } }
    })
    return p
  }

  const session = utilisateur ? { access_token: 'faux', user: { id: utilisateur.id, email: utilisateur.email, user_metadata: {} } } : null
  // Storage (0020, seau privé `projections`) : fichiers en mémoire de l'onglet (`__MB_FAUX_STOCKAGE__`), tailles dans
  // `db.storage` ; le professeur n'écrit / ne supprime que sous SON dossier (sinon 403, comme les politiques).
  window.__MB_FAUX_STOCKAGE__ = window.__MB_FAUX_STOCKAGE__ || {}
  const storage = {
    from(seau) {
      const autorise = (chemin) => !!utilisateur && String(chemin).split('/')[0] === utilisateur.id
      return {
        async upload(chemin, fichier, opts) {
          if (options.sans0020) return { data: null, error: { statusCode: '404', message: 'Bucket not found' } }
          if (!autorise(chemin)) return { data: null, error: { statusCode: '403', message: 'new row violates row-level security policy' } }
          const existe = table('storage').find((f) => f.seau === seau && f.chemin === chemin)
          if (existe && !(opts && opts.upsert)) return { data: null, error: { statusCode: '409', message: 'The resource already exists' } }
          const taille = fichier && fichier.size ? fichier.size : 0
          if (taille > 15 * 1024 * 1024) return { data: null, error: { statusCode: '413', message: 'Payload too large' } }
          if (existe) existe.taille = taille
          else table('storage').push({ seau, chemin, taille, type: (opts && opts.contentType) || '' })
          window.__MB_FAUX_STOCKAGE__[`${seau}/${chemin}`] = fichier
          window.__MB_JOURNAL__.push({ op: 'upload', table: 'storage', valeurs: { seau, chemin, taille } })
          sauver()
          return { data: { path: chemin }, error: null }
        },
        async remove(chemins) {
          const partis = chemins.filter((c) => autorise(c))
          db.storage = table('storage').filter((f) => !(f.seau === seau && partis.includes(f.chemin)))
          for (const c of partis) delete window.__MB_FAUX_STOCKAGE__[`${seau}/${c}`]
          window.__MB_JOURNAL__.push({ op: 'remove', table: 'storage', valeurs: { seau, chemins } })
          sauver()
          return { data: partis.map((c) => ({ name: c })), error: null }
        },
        async createSignedUrl(chemin, duree) {
          if (!autorise(chemin) || !table('storage').some((f) => f.seau === seau && f.chemin === chemin)) return { data: null, error: { statusCode: '400', message: 'Object not found' } }
          return { data: { signedUrl: `https://stockage.faux.test/${seau}/${chemin}?token=faux&duree=${duree}` }, error: null }
        },
      }
    },
  }

  const client = {
    from: (nom) => new Requete(nom),
    rpc,
    storage,
    auth: {
      onAuthStateChange(cb) {
        setTimeout(() => cb('INITIAL_SESSION', session), 0)
        return { data: { subscription: { unsubscribe() {} } } }
      },
      getSession: async () => ({ data: { session }, error: null }),
      getUser: async () => ({ data: { user: session ? session.user : null }, error: null }),
      signInWithPassword: async () => ({ data: { session }, error: null }),
      signOut: async () => ({ error: null }),
    },
  }
  window.__MB_FAUX_SUPABASE__ = client
  window.__MB_FAUX_DB__ = () => db
})()
