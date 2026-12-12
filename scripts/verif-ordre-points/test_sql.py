#!/usr/bin/env python3
"""Vérifie 0023_ordre_points.sql (« Mon ordre des points ») sur Postgres 16 local (faux schéma auth : faux_auth.sql), en
tant que root avec un cluster local démarré (`pg_ctlcluster 16 main start`). Usage (fichiers lisibles par postgres) :
  mkdir -p /tmp/pg0023 && cp supabase/migrations/*.sql scripts/verif-ordre-points/faux_auth.sql scripts/verif-ordre-points/test_sql.py /tmp/pg0023/
  chmod -R a+rX /tmp/pg0023 && cd /tmp && python3 /tmp/pg0023/test_sql.py
Base `essai0023` recréée à chaque lancement."""
import json, subprocess, sys, glob, os

DB = 'essai0023'
DIR = '/tmp/pg0023'
ok = ko = 0

def psql(sql, role=None, sub=None, db=DB, fichier=None):
    pre = "\\set VERBOSITY sqlstate\n"
    if role:
        pre += f"set role {role};\n"
    if sub:
        pre += f"set request.jwt.claim.sub = '{sub}';\n"
    args = ['su', 'postgres', '-c', f"psql -X -q -t -A -d {db}" + (f" -v ON_ERROR_STOP=1 -f {fichier}" if fichier else "")]
    r = subprocess.run(args, input=None if fichier else pre + sql, capture_output=True, text=True, cwd='/tmp')
    return (r.stdout.strip(), r.stderr.strip())

def val(sql, **kw):
    out, err = psql(sql, **kw)
    if 'ERROR' in err:
        return 'ERREUR ' + err
    return out.splitlines()[-1] if out else ''

def code_erreur(sql, **kw):
    out, err = psql(sql, **kw)
    for l in err.splitlines():
        if 'ERROR' in l:
            return l.split('ERROR:')[-1].strip()[:5]
    return None

def verifier(cond, msg):
    global ok, ko
    if cond:
        ok += 1
    else:
        ko += 1
        print('ÉCHEC :', msg)

def migrer(nom, db=DB):
    out, err = psql('', fichier=f'{DIR}/{nom}', db=db)
    erreurs = [l for l in err.splitlines() if 'ERROR' in l]
    return out, erreurs, [l for l in err.splitlines() if 'NOTICE' not in l and l.strip()]

def j(x):
    return json.dumps(x).replace("'", "''")

# --- base neuve, 0001 → 0022
subprocess.run(['su', 'postgres', '-c', f'psql -X -q -c "drop database if exists {DB}" -c "create database {DB}"'], capture_output=True, cwd='/tmp')
migrer('faux_auth.sql')
for f in sorted(glob.glob(f'{DIR}/00*.sql')):
    n = os.path.basename(f)
    if n.startswith('0023'):
        continue
    _, e, _ = migrer(n)
    verifier(not e, f'{n} sans erreur ({e[:1]})')

A = '11111111-1111-4111-8111-111111111111'
B = '22222222-2222-4222-8222-222222222222'
psql(f"""
insert into public.invitations (code, note, expire_le) values ('CODEAAAAAAAA', 'A', now() + interval '1 day'), ('CODEBBBBBBBB', 'B', now() + interval '1 day');
insert into auth.users (id, email, raw_user_meta_data) values ('{A}', 'a@x.be', '{{"code_invitation":"CODEAAAAAAAA","nom_affiche":"M. A"}}'), ('{B}', 'b@x.be', '{{"code_invitation":"CODEBBBBBBBB","nom_affiche":"Mme B"}}');
""")
eA = val("insert into public.ecoles (nom, adresse) values ('École A', '') returning id;", role='authenticated', sub=A)
cA = val(f"insert into public.classes (ecole_id, nom, niveau) values ('{eA}', '4e B', '4e') returning id;", role='authenticated', sub=A)
code = val(f"select public.nouveau_code_classe('{cA}');", role='authenticated', sub=A)
verifier(len(code) == 6, f'code tiré ({code})')
verifier(code_erreur("insert into public.carnet_reglages (ordre_chapitres) values (null);", role='authenticated', sub=A) is None, 'ligne de réglages de A')

CONTENU = {"v": 1, "interros": [], "devoirs": [], "seances": []}
ORDRE = {"niveau": "4e", "chapitres": ["geometrie-dans-espace", "calcul-vectoriel"], "numeroter": True}
POINTS = {"4e/calcul-vectoriel": {"ordre": ["composantes", "definition", "multiplicationGeometrique"], "masques": ["definition"]}}

def ecrire_page(contenu, sub=A):
    return psql(f"update public.pages_classe set contenu = '{j(contenu)}'::jsonb where classe_id = '{cA}';", role='authenticated', sub=sub)

def code_page(contenu, **kw):
    out, err = ecrire_page(contenu, **kw)
    for l in err.splitlines():
        if 'ERROR' in l:
            return l.split('ERROR:')[-1].strip()[:5]
    return None

def ecrire_points(p, sub=A):
    v = 'null' if p is None else f"'{j(p)}'::jsonb"
    return code_erreur(f"update public.carnet_reglages set ordre_points = {v} where proprietaire = '{sub}';", role='authenticated', sub=sub)

def lire(c=None):
    r = val(f"select public.lire_page_classe('{c or code}');", role='anon')
    try:
        return json.loads(r)
    except Exception:
        return {'brut': r}

# --- AVANT 0023 : colonne absente (42703), clé `points` refusée (23514) → le site republie sans elle
verifier(code_erreur("select ordre_points from public.carnet_reglages;", role='authenticated', sub=A) == '42703', 'avant 0023 : colonne ordre_points inconnue (42703)')
verifier(code_page({**CONTENU, "ordre": ORDRE}) is None, 'avant 0023 : copie avec ordre (0022) acceptée')
verifier(code_page({**CONTENU, "ordre": ORDRE, "points": POINTS}) == '23514', 'avant 0023 : points refusés (23514)')
out, err = ecrire_page({**CONTENU, "points": POINTS})
verifier('pages_classe_contenu_valide' in err or '23514' in err, f'avant 0023 : refus nommé par la contrainte ({err[:80]})')
avant = lire()
verifier(avant.get('statut') == 'ok' and 'points' not in avant and avant.get('ordre') == ORDRE, 'avant 0023 : lecture avec ordre, sans points')

def instantane():
    return (
        val("select md5(string_agg(row_to_json(p)::text, '|' order by classe_id)) from (select classe_id, code, publier_interros, publier_devoirs, publier_matiere, publier_heure, publier_nom, recevoir_pas_compris, contenu from public.pages_classe) p"),
        val("select md5(string_agg(conname || pg_get_constraintdef(oid), '|' order by conname)) from pg_constraint where conrelid in ('public.pages_classe'::regclass, 'public.carnet_reglages'::regclass)"),
        val("select md5(string_agg(p.proname || pg_get_functiondef(p.oid) || coalesce(p.proacl::text, ''), '|' order by p.oid::regprocedure::text)) from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public'"),
        val("select md5(string_agg(grantee || privilege_type || table_name || coalesce(column_name, ''), '|' order by grantee, table_name, column_name, privilege_type)) from information_schema.column_privileges where table_schema = 'public' and table_name in ('pages_classe', 'carnet_reglages')"),
        val("select md5(string_agg(polname || pg_get_expr(polqual, polrelid), '|' order by polname)) from pg_policy where polrelid in ('public.pages_classe'::regclass, 'public.carnet_reglages'::regclass)"),
        val("select md5(string_agg(row_to_json(r)::text, '|' order by proprietaire)) from public.carnet_reglages r"),
    )

# --- 0023 ×3 : sortie vide, tout identique
_, e, bruit = migrer('0023_ordre_points.sql')
verifier(not e, f'0023 (1) sans erreur {e[:1]}')
i1 = instantane()
for k in (2, 3):
    out, e, bruit = migrer('0023_ordre_points.sql')
    verifier(not e and out == '' and not bruit, f'0023 ({k}) : sortie vide ({out[:60]} {bruit[:1]})')
    ik = instantane()
    verifier(ik == i1, f'0023 ({k}) : données, contraintes, fonctions, droits, politiques identiques {[n for n in range(6) if ik[n] != i1[n]]}')
verifier(lire() == avant | {'mis_a_jour': lire()['mis_a_jour']}, "après 0023 : même lecture qu'avant pour une copie sans points")
verifier(val("select ordre_points is null from public.carnet_reglages where proprietaire = '" + A + "'") == 't', 'colonne NULL d\'office')

# --- colonne : valeurs valides
VALIDES = [
    ('NULL', None),
    ('objet vide', {}),
    ('un chapitre', POINTS),
    ('sans masques', {"4e/calcul-vectoriel": {"ordre": ["a", "b"]}}),
    ('masques vides', {"4e/calcul-vectoriel": {"ordre": ["a", "b"], "masques": []}}),
    ('40 ids, 39 masques', {"6e-6h/x": {"ordre": [f"s{i}" for i in range(40)], "masques": [f"s{i}" for i in range(39)]}}),
    ('id camelCase / _ / 80 car.', {"4e/x": {"ordre": ["multiplicationGeometrique", "a_b", "Z" * 80]}}),
    ('120 chapitres', {f"4e/c{i}": {"ordre": ["a"]} for i in range(120)}),
    ('clé niveau 20 / slug 80', {("a" * 20) + "/" + ("b" * 80): {"ordre": ["a"]}}),
]
for nom, p in VALIDES:
    verifier(ecrire_points(p) is None, f'valide accepté : {nom}')
INVALIDES = [
    ('tableau', ["4e/x"]),
    ('texte', "4e/x"),
    ('121 chapitres', {f"4e/c{i}": {"ordre": ["a"]} for i in range(121)}),
    ('clé sans barre', {"4e": {"ordre": ["a"]}}),
    ('clé majuscule', {"4E/x": {"ordre": ["a"]}}),
    ('clé à deux barres', {"4e/x/y": {"ordre": ["a"]}}),
    ('valeur tableau', {"4e/x": ["a"]}),
    ('sans ordre', {"4e/x": {"masques": []}}),
    ('clé en trop', {"4e/x": {"ordre": ["a"], "cache": []}}),
    ('ordre vide', {"4e/x": {"ordre": []}}),
    ('41 ids', {"4e/x": {"ordre": [f"s{i}" for i in range(41)]}}),
    ('doublon', {"4e/x": {"ordre": ["a", "a"]}}),
    ('id avec espace', {"4e/x": {"ordre": ["a b"]}}),
    ('id de 81', {"4e/x": {"ordre": ["a" * 81]}}),
    ('id nombre', {"4e/x": {"ordre": [3]}}),
    ('ordre objet', {"4e/x": {"ordre": {"a": 1}}}),
    ('masques objet', {"4e/x": {"ordre": ["a", "b"], "masques": {"a": 1}}}),
    ('masque inconnu', {"4e/x": {"ordre": ["a", "b"], "masques": ["c"]}}),
    ('tout masqué', {"4e/x": {"ordre": ["a", "b"], "masques": ["a", "b"]}}),
    ('masque en double', {"4e/x": {"ordre": ["a", "b", "c"], "masques": ["a", "a"]}}),
    ('masque nombre', {"4e/x": {"ordre": ["a", "b"], "masques": [1]}}),
    ('injection', {"4e/x": {"ordre": ["a'); drop table x; --"]}}),
]
for nom, p in INVALIDES:
    verifier(ecrire_points(p) == '23514', f'invalide refusé : {nom}')
for nom, p in INVALIDES[:3]:
    verifier(code_erreur(f"update public.carnet_reglages set ordre_points = '{j(p)}'::jsonb;") == '23514', f'invalide refusé au superutilisateur : {nom}')
verifier(ecrire_points(POINTS) is None, 'réglage de A enregistré')
verifier(json.loads(val(f"select ordre_points from public.carnet_reglages where proprietaire = '{A}'", role='authenticated', sub=A)) == POINTS, 'A relit son réglage tel quel')

# --- RLS : chacun le sien
verifier(val("select count(*) from public.carnet_reglages", role='authenticated', sub=B) == '0', 'B ne voit pas la ligne de A')
verifier(val(f"with u as (update public.carnet_reglages set ordre_points = null where proprietaire = '{A}' returning 1) select count(*) from u;", role='authenticated', sub=B) == '0', 'B ne modifie pas la ligne de A (0 ligne)')
verifier(code_erreur(f"insert into public.carnet_reglages (proprietaire, ordre_points) values ('{A}', null);", role='authenticated', sub=B) == '42501', 'B ne crée pas de ligne au nom de A (42501)')
verifier(code_erreur("insert into public.carnet_reglages (ordre_points) values ('{}'::jsonb);", role='authenticated', sub=B) is None, 'B crée sa propre ligne')
verifier(code_erreur("select ordre_points from public.carnet_reglages;", role='anon') == '42501', 'anon : table fermée (42501)')
verifier(code_erreur("select public.ordre_points_valide('{}'::jsonb);", role='anon') == '42501', 'anon : ordre_points_valide refusée (42501)')
verifier(val("select public.ordre_points_valide(null);", role='authenticated', sub=A) == 't', 'authenticated : fonction exécutable (contrainte)')
verifier(val("select proconfig::text from pg_proc where proname = 'ordre_points_valide'") == '{"search_path=\\"\\""}', 'search_path vide (fonction de validité)')
verifier(val("select provolatile from pg_proc where proname = 'ordre_points_valide'") == 'i', 'fonction immutable')
psql(f"update public.profils set actif = false where id = '{A}';")
verifier(val("select count(*) from public.carnet_reglages", role='authenticated', sub=A) == '0', 'compte désactivé : ne lit plus son réglage')
psql(f"update public.profils set actif = true where id = '{A}';")

# --- page de classe : clé `points`
for nom, p in [('un chapitre', POINTS), ('objet vide', {}), ('avec ordre', POINTS)]:
    verifier(code_page({**CONTENU, "ordre": ORDRE, "points": p}) is None, f'page : points valides acceptés ({nom})')
for nom, p in INVALIDES[:6] + [('tout masqué', {"4e/x": {"ordre": ["a"], "masques": ["a"]}}), ('null JSON', None)]:
    verifier(code_page({**CONTENU, "points": p}) == '23514', f'page : points invalides refusés ({nom})')
verifier(code_page({**CONTENU, "ordre": {"niveau": "4E", "chapitres": ["a"], "numeroter": True}, "points": POINTS}) == '23514', 'page : ordre invalide toujours refusé')
verifier(code_page({**CONTENU, "autre": 1}) == '23514', 'page : clé inconnue toujours refusée')
verifier(code_page({**CONTENU, "seances": [{"t": "x" * 1000}] * 260}) == '23514', 'page : > 256 Ko toujours refusée')
verifier(code_page({**CONTENU, "ordre": ORDRE, "points": POINTS}) is None, 'page publiée avec ordre et points')
r = lire()
verifier(r.get('points') == POINTS and r.get('ordre') == ORDRE, f'lire_page_classe renvoie les points tels quels ({r.get("points")})')
verifier(set(r) == {'statut', 'classe', 'mis_a_jour', 'seances', 'interros', 'devoirs', 'ordre', 'points'}, f'clés renvoyées ({sorted(r)})')
psql(f"update public.pages_classe set publier_interros = false, publier_devoirs = false, publier_matiere = false where classe_id = '{cA}';", role='authenticated', sub=A)
r = lire()
verifier(r.get('points') == POINTS and 'seances' not in r, 'rubriques coupées : points toujours renvoyés')
psql(f"update public.pages_classe set publier_interros = true, publier_devoirs = true, publier_matiere = true where classe_id = '{cA}';", role='authenticated', sub=A)
verifier(code_page({**CONTENU, "ordre": ORDRE}) is None and 'points' not in lire(), 'points retirés → plus renvoyés')
verifier(code_page({**CONTENU, "points": POINTS}) is None and lire().get('points') == POINTS and 'ordre' not in lire(), 'points sans ordre des chapitres')
verifier(code_page({**CONTENU, "ordre": ORDRE, "points": POINTS}) is None, 'republiée')
psql(f"update public.profils set actif = false where id = '{A}';")
verifier(lire().get('statut') == 'inconnu', 'compte désactivé → inconnu')
psql(f"update public.profils set actif = true where id = '{A}';")
verifier(val(f"with u as (update public.pages_classe set contenu = '{{}}'::jsonb where classe_id = '{cA}' returning 1) select count(*) from u;", role='authenticated', sub=B) == '0', 'autre professeur : ne modifie pas la page')
verifier(code_erreur("select contenu from public.pages_classe;", role='anon') == '42501', 'anon : pages fermées')
verifier(val("select has_function_privilege('anon', 'public.lire_page_classe(text)', 'execute')") == 't', 'anon garde lire_page_classe')
verifier(val("select prosecdef from pg_proc where proname = 'lire_page_classe'") == 't', 'lire_page_classe reste SECURITY DEFINER')
psql("delete from public.essais_page_classe;")
for i in range(30):
    lire('AAAAAA' if i % 2 else 'BBBBBB')
verifier(lire().get('statut') == 'trop_essais', 'limite d\'essais inchangée (31e essai bloqué)')
psql("delete from public.essais_page_classe;")

# --- relancer les anciennes migrations après 0023
i2 = instantane()
for n in ['0022_ordre_page_classe.sql', '0020_annotations_projection.sql', '0010_page_classe.sql', '0011_ordre_chapitres.sql', '0002_carnet.sql']:
    _, e, _ = migrer(n)
    verifier(not e, f'{n} relancée après 0023 sans erreur (page avec points gardée) {e[:1]}')
    verifier(val("select pg_get_constraintdef(oid) like '%ordre_points_valide%' from pg_constraint where conname = 'pages_classe_contenu_valide'") == 't', f'{n} relancée : contrainte de 0023 gardée')
verifier('points' not in lire(), '0022 relancée : sa lire_page_classe ne renvoie pas les points (documenté : recoller 0023)')
_, e, _ = migrer('0023_ordre_points.sql')
verifier(not e and lire().get('points') == POINTS, '0023 recollée : points de nouveau lus')
verifier(instantane()[0] == i2[0] and instantane()[5] == i2[5], 'données identiques après les relances')
for f in sorted(glob.glob(f'{DIR}/00*.sql')):
    n = os.path.basename(f)
    if n.startswith('0023'):
        continue
    _, e, _ = migrer(n)
    verifier(not e, f'relance {n} après 0023 sans erreur {e[:1]}')
_, e, _ = migrer('0023_ordre_points.sql')
verifier(not e and lire().get('points') == POINTS, '0001 → 0022 relancées puis 0023 : points lus')
verifier(instantane() == i2, 'tout identique après 0001 → 0023 relancées')

# --- 0023 sans 0022 / sans 0011 : message clair
for nom, fichiers, attendu in [('sans 0011', ['0001_comptes.sql', '0002_carnet.sql', '0010_page_classe.sql'], '0011_ordre_chapitres.sql'), ('sans 0022', ['0001_comptes.sql', '0002_carnet.sql', '0010_page_classe.sql', '0011_ordre_chapitres.sql', '0014_pas_compris.sql'], '0022_ordre_page_classe.sql')]:
    subprocess.run(['su', 'postgres', '-c', 'psql -X -q -c "drop database if exists essai0023b" -c "create database essai0023b"'], capture_output=True, cwd='/tmp')
    subprocess.run(['su', 'postgres', '-c', f'psql -X -q -d essai0023b -f {DIR}/faux_auth.sql'], capture_output=True, cwd='/tmp')
    for n in fichiers:
        subprocess.run(['su', 'postgres', '-c', f'psql -X -q -v ON_ERROR_STOP=1 -d essai0023b -f {DIR}/{n}'], capture_output=True, cwd='/tmp')
    r = subprocess.run(['su', 'postgres', '-c', f'psql -X -q -v ON_ERROR_STOP=1 -d essai0023b -f {DIR}/0023_ordre_points.sql'], capture_output=True, text=True, cwd='/tmp')
    verifier(attendu in r.stderr, f'{nom} : 0023 s\'arrête avec un message clair ({r.stderr.strip()[:90]})')
    verifier(val("select count(*) from information_schema.columns where table_name = 'carnet_reglages' and column_name = 'ordre_points'", db='essai0023b') == '0', f'{nom} : rien n\'est créé')

# --- suppression du compte : ligne et page parties (cascade)
psql(f"set request.jwt.claim.sub = '{A}'; select public.supprimer_mon_compte();")
verifier(val(f"select count(*) from public.carnet_reglages where proprietaire = '{A}'") == '0', 'compte supprimé : réglages partis')
verifier(val("select count(*) from public.pages_classe") == '0', 'compte supprimé : page partie')

print(f'{ok} vérifications réussies, {ko} échec(s)')
sys.exit(1 if ko else 0)
