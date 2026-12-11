#!/usr/bin/env python3
"""Vérifie 0022_ordre_page_classe.sql sur Postgres 16 local (faux schéma auth : faux_auth.sql), en tant que root avec un
cluster local démarré (`pg_ctlcluster 16 main start`). Usage (les fichiers doivent être lisibles par l'utilisateur postgres) :
  mkdir -p /tmp/pg0022 && cp supabase/migrations/*.sql scripts/verif-ordre-site/faux_auth.sql scripts/verif-ordre-site/test_sql.py /tmp/pg0022/
  chmod -R a+rX /tmp/pg0022 && cd /tmp && python3 /tmp/pg0022/test_sql.py
Base `essai0022` recréée à chaque lancement."""
import json, subprocess, sys

DB = 'essai0022'
DIR = '/tmp/pg0022'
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

def migrer(nom):
    out, err = psql('', fichier=f'{DIR}/{nom}')
    erreurs = [l for l in err.splitlines() if 'ERROR' in l]
    return out, erreurs, [l for l in err.splitlines() if 'NOTICE' not in l and l.strip()]

# --- base neuve, 0001 → 0021
subprocess.run(['su', 'postgres', '-c', f'psql -X -q -c "drop database if exists {DB}" -c "create database {DB}"'], capture_output=True, cwd='/tmp')
migrer('faux_auth.sql')
import glob, os
for f in sorted(glob.glob(f'{DIR}/00*.sql')):
    n = os.path.basename(f)
    if n.startswith('0022'):
        continue
    _, e, _ = migrer(n)
    verifier(not e, f'{n} sans erreur ({e[:1]})')

A = '11111111-1111-4111-8111-111111111111'
B = '22222222-2222-4222-8222-222222222222'
psql(f"""
insert into public.invitations (code, note, expire_le) values ('CODEAAAAAAAA', 'A', now() + interval '1 day'), ('CODEBBBBBBBB', 'B', now() + interval '1 day');
insert into auth.users (id, email, raw_user_meta_data) values ('{A}', 'a@x.be', '{{"code_invitation":"CODEAAAAAAAA","nom_affiche":"M. A"}}'), ('{B}', 'b@x.be', '{{"code_invitation":"CODEBBBBBBBB","nom_affiche":"Mme B"}}');
""")
verifier(val("select count(*) from public.profils") == '2', 'deux profils')
eA = val("insert into public.ecoles (nom, adresse) values ('École A', '') returning id;", role='authenticated', sub=A)
cA = val(f"insert into public.classes (ecole_id, nom, niveau) values ('{eA}', '4e B', '4e') returning id;", role='authenticated', sub=A)
code = val(f"select public.nouveau_code_classe('{cA}');", role='authenticated', sub=A)
verifier(len(code) == 6, f'code tiré ({code})')

CONTENU = {"v": 1, "interros": [], "devoirs": [], "seances": [{"date": "2026-12-01", "heure": "H2", "niveau": "4e", "chapitre": "calcul-vectoriel", "titre": "Calcul vectoriel", "etapes": []}]}
ORDRE = {"niveau": "4e", "chapitres": ["geometrie-dans-espace", "calcul-vectoriel", "fonction-second-degre"], "numeroter": True}

def ecrire(contenu, sub=A, role='authenticated'):
    j = json.dumps(contenu).replace("'", "''")
    return psql(f"update public.pages_classe set contenu = '{j}'::jsonb where classe_id = '{cA}';", role=role, sub=sub)

def code_ecrire(contenu, **kw):
    out, err = ecrire(contenu, **kw)
    for l in err.splitlines():
        if 'ERROR' in l:
            return l.split('ERROR:')[-1].strip()[:5]
    return None

def lire(c=None):
    r = val(f"select public.lire_page_classe('{c or code}');", role='anon')
    try:
        return json.loads(r)
    except Exception:
        return {'brut': r}

# --- AVANT 0022 : la clé `ordre` est refusée (c'est ce que le site détecte pour republier sans elle)
verifier(code_ecrire(CONTENU) is None, 'avant 0022 : copie sans ordre acceptée')
verifier(code_ecrire({**CONTENU, "ordre": ORDRE}) == '23514', 'avant 0022 : ordre refusé (23514)')
out, err = ecrire({**CONTENU, "ordre": ORDRE})
verifier('pages_classe_contenu_valide' in err or '23514' in err, f'avant 0022 : refus nommé par la contrainte ({err[:80]})')
avant = lire()
verifier(avant.get('statut') == 'ok' and 'ordre' not in avant, 'avant 0022 : lecture sans ordre')

def instantane():
    return (
        val("select md5(string_agg(row_to_json(p)::text, '|' order by classe_id)) from (select classe_id, code, publier_interros, publier_devoirs, publier_matiere, publier_heure, publier_nom, recevoir_pas_compris, contenu from public.pages_classe) p"),
        val("select md5(string_agg(conname || pg_get_constraintdef(oid), '|' order by conname)) from pg_constraint where conrelid = 'public.pages_classe'::regclass"),
        val("select md5(string_agg(p.proname || pg_get_functiondef(p.oid) || coalesce(p.proacl::text, ''), '|' order by p.oid::regprocedure::text)) from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public'"),
        val("select md5(string_agg(grantee || privilege_type || table_name || coalesce(column_name, ''), '|' order by grantee, table_name, column_name, privilege_type)) from information_schema.column_privileges where table_schema = 'public' and table_name = 'pages_classe'"),
        val("select md5(string_agg(polname || pg_get_expr(polqual, polrelid), '|' order by polname)) from pg_policy where polrelid = 'public.pages_classe'::regclass"),
    )

# --- 0022 ×3 : sortie vide, tout identique
_, e, bruit = migrer('0022_ordre_page_classe.sql')
verifier(not e, f'0022 (1) sans erreur {e[:1]}')
i1 = instantane()
for k in (2, 3):
    out, e, bruit = migrer('0022_ordre_page_classe.sql')
    verifier(not e and out == '' and not bruit, f'0022 ({k}) : sortie vide ({out[:60]} {bruit[:1]})')
    ik = instantane()
    verifier(ik == i1, f'0022 ({k}) : données, contraintes, fonctions, droits, politiques identiques {[n for n in range(5) if ik[n] != i1[n]]}')
verifier(lire() == avant | {'mis_a_jour': lire()['mis_a_jour']}, 'après 0022 : même lecture qu\'avant pour une copie sans ordre')
verifier(val("select pg_get_constraintdef(oid) like '%ordre_page_classe_valide%' from pg_constraint where conname = 'pages_classe_contenu_valide'") == 't', 'contrainte avec la clé ordre')
verifier(val("select pg_get_constraintdef(oid) like '%256000%' from pg_constraint where conname = 'pages_classe_contenu_valide'") == 't', 'contrainte : 256 Ko gardés')

# --- valeurs valides
for nom, o in [
    ('ordre de 3', ORDRE),
    ('ne pas numéroter', {**ORDRE, "numeroter": False}),
    ('40 chapitres', {"niveau": "6e-6h", "chapitres": [f"c{i}" for i in range(40)], "numeroter": True}),
    ('slug de 80 caractères', {"niveau": "5e-4h", "chapitres": ["a" * 80], "numeroter": True}),
    ('niveau de 20 caractères', {"niveau": "a" * 20, "chapitres": ["x"], "numeroter": True}),
]:
    verifier(code_ecrire({**CONTENU, "ordre": o}) is None, f'valide accepté : {nom}')
verifier(code_ecrire(CONTENU) is None, 'copie sans ordre toujours acceptée')

# --- valeurs invalides (23514, superutilisateur compris)
INVALIDES = [
    ('clé en trop', {**ORDRE, "classe": "4e B"}),
    ('sans numeroter', {"niveau": "4e", "chapitres": ["a"]}),
    ('sans chapitres', {"niveau": "4e", "numeroter": True}),
    ('sans niveau', {"chapitres": ["a"], "numeroter": True}),
    ('niveau majuscules', {**ORDRE, "niveau": "4E"}),
    ('niveau de 21', {**ORDRE, "niveau": "a" * 21}),
    ('niveau nombre', {**ORDRE, "niveau": 4}),
    ('liste vide', {**ORDRE, "chapitres": []}),
    ('41 chapitres', {**ORDRE, "chapitres": [f"c{i}" for i in range(41)]}),
    ('doublon', {**ORDRE, "chapitres": ["a", "a"]}),
    ('slug majuscule', {**ORDRE, "chapitres": ["Calcul"]}),
    ('slug de 81', {**ORDRE, "chapitres": ["a" * 81]}),
    ('slug commence par -', {**ORDRE, "chapitres": ["-a"]}),
    ('slug nombre', {**ORDRE, "chapitres": [3]}),
    ('slug objet', {**ORDRE, "chapitres": [{"a": 1}]}),
    ('chapitres objet', {**ORDRE, "chapitres": {"a": 1}}),
    ('numeroter texte', {**ORDRE, "numeroter": "oui"}),
    ('numeroter nul', {**ORDRE, "numeroter": None}),
    ('ordre tableau', ["4e"]),
    ('ordre texte', "4e"),
    ('ordre nombre', 3),
    ('ordre null JSON', None),
    ('injection', {**ORDRE, "chapitres": ["a'); drop table x; --"]}),
]
for nom, o in INVALIDES:
    verifier(code_ecrire({**CONTENU, "ordre": o}) == '23514', f'invalide refusé : {nom}')
for nom, o in INVALIDES[:3]:
    j = json.dumps({**CONTENU, "ordre": o})
    verifier(code_erreur(f"update public.pages_classe set contenu = '{j}'::jsonb where classe_id = '{cA}';") == '23514', f'invalide refusé au superutilisateur : {nom}')
verifier(code_ecrire({**CONTENU, "autre": 1}) == '23514', 'clé inconnue toujours refusée')
verifier(code_ecrire({**CONTENU, "seances": {}}) == '23514', 'séances non tableau toujours refusées')
verifier(code_ecrire({**CONTENU, "seances": [{"t": "x" * 1000}] * 260}) == '23514', 'copie > 256 Ko toujours refusée')

# --- lecture par code (anon)
verifier(code_ecrire({**CONTENU, "ordre": ORDRE}) is None, 'ordre publié')
r = lire()
verifier(r.get('ordre') == ORDRE, f'lire_page_classe renvoie l\'ordre tel quel ({r.get("ordre")})')
verifier(r.get('classe') == '4e B' and 'seances' in r and 'heure' not in r['seances'][0], 'reste de la lecture inchangé (heure retirée)')
verifier(set(r) == {'statut', 'classe', 'mis_a_jour', 'seances', 'interros', 'devoirs', 'ordre'}, f'clés renvoyées ({sorted(r)})')
psql(f"update public.pages_classe set publier_interros = false, publier_devoirs = false, publier_matiere = false, recevoir_pas_compris = true where classe_id = '{cA}';", role='authenticated', sub=A)
r = lire()
verifier(r.get('ordre') == ORDRE and 'seances' not in r and r.get('pas_compris') is True, 'rubriques coupées : ordre toujours renvoyé, pas_compris aussi')
psql(f"update public.pages_classe set publier_interros = true, publier_devoirs = true, publier_matiere = true, recevoir_pas_compris = false where classe_id = '{cA}';", role='authenticated', sub=A)
verifier(code_ecrire(CONTENU) is None and 'ordre' not in lire(), 'ordre retiré par le professeur → plus renvoyé')
verifier(lire('ZZZZZZ').get('statut') == 'inconnu', 'code inconnu → inconnu')
verifier(code_ecrire({**CONTENU, "ordre": ORDRE}) is None, 'ordre republié')
psql(f"update public.profils set actif = false where id = '{A}';")
verifier(lire().get('statut') == 'inconnu', 'compte désactivé → inconnu (pas d\'ordre)')
psql(f"update public.profils set actif = true where id = '{A}';")

# --- sécurité
verifier(code_erreur("select public.ordre_page_classe_valide('{}'::jsonb);", role='anon') == '42501', 'anon : ordre_page_classe_valide refusée (42501)')
verifier(val("select public.ordre_page_classe_valide(null);", role='authenticated', sub=A) == 't', 'authenticated : fonction exécutable (contrainte)')
verifier(code_erreur("select contenu from public.pages_classe;", role='anon') == '42501', 'anon : table toujours fermée')
verifier(val(f"with u as (update public.pages_classe set contenu = '{{}}'::jsonb where classe_id = '{cA}' returning 1) select count(*) from u;", role='authenticated', sub=B) == '0', 'autre professeur : ne modifie pas la page (0 ligne)')
verifier(lire().get('ordre') == ORDRE, 'page intacte après la tentative de B')
verifier(val("select has_function_privilege('anon', 'public.lire_page_classe(text)', 'execute')") == 't', 'anon garde lire_page_classe')
verifier(val("select prosecdef from pg_proc where proname = 'lire_page_classe'") == 't', 'lire_page_classe reste SECURITY DEFINER')
verifier(val("select proconfig::text from pg_proc where proname = 'ordre_page_classe_valide'") == '{"search_path=\\"\\""}', 'search_path vide (fonction de validité)')
# limite d'essais inchangée
psql("delete from public.essais_page_classe;")
for i in range(30):
    lire('AAAAAA' if i % 2 else 'BBBBBB')
verifier(lire().get('statut') == 'trop_essais', '31e essai après 30 ratés : trop_essais même avec le bon code')
psql("delete from public.essais_page_classe;")
verifier(lire().get('ordre') == ORDRE, 'compteurs remis à zéro : lecture avec ordre')

# --- relancer les anciennes migrations après 0022
i2 = instantane()
_, e, _ = migrer('0020_annotations_projection.sql')
verifier(not e, f'0020 relancée après 0022 sans erreur (ligne avec ordre gardée) {e[:1]}')
verifier(val("select pg_get_constraintdef(oid) like '%ordre%' from pg_constraint where conname = 'pages_classe_contenu_valide'") == 't', '0020 relancée : contrainte de 0022 gardée')
verifier(lire().get('ordre') == ORDRE, '0020 relancée : ordre toujours lu')
_, e, _ = migrer('0010_page_classe.sql')
verifier(not e, f'0010 relancée après 0022 sans erreur {e[:1]}')
verifier(val("select pg_get_constraintdef(oid) like '%ordre%' from pg_constraint where conname = 'pages_classe_contenu_valide'") == 't', '0010 relancée : contrainte gardée')
_, e, _ = migrer('0014_pas_compris.sql')
verifier(not e, '0014 relancée sans erreur')
verifier('ordre' not in lire(), '0014 relancée : sa lire_page_classe ne renvoie pas l\'ordre (documenté : recoller 0022)')
_, e, _ = migrer('0022_ordre_page_classe.sql')
verifier(not e and lire().get('ordre') == ORDRE, '0022 recollée : ordre de nouveau lu')
verifier(instantane()[0] == i2[0], 'données identiques après les relances')
# 0001 → 0021 relancées, puis 0022
for f in sorted(glob.glob(f'{DIR}/00*.sql')):
    n = os.path.basename(f)
    if n.startswith('0022'):
        continue
    _, e, _ = migrer(n)
    verifier(not e, f'relance {n} après 0022 sans erreur {e[:1]}')
_, e, _ = migrer('0022_ordre_page_classe.sql')
verifier(not e and lire().get('ordre') == ORDRE, '0001 → 0021 relancées puis 0022 : ordre lu')
verifier(instantane()[0] == i2[0], 'données identiques après 0001 → 0022 relancées')

# --- 0022 sans 0014 : message clair
subprocess.run(['su', 'postgres', '-c', 'psql -X -q -c "drop database if exists essai0022b" -c "create database essai0022b"'], capture_output=True, cwd='/tmp')
r = subprocess.run(['su', 'postgres', '-c', f'psql -X -q -d essai0022b -f {DIR}/faux_auth.sql'], capture_output=True, text=True, cwd='/tmp')
for n in ['0001_comptes.sql', '0002_carnet.sql', '0010_page_classe.sql']:
    subprocess.run(['su', 'postgres', '-c', f'psql -X -q -v ON_ERROR_STOP=1 -d essai0022b -f {DIR}/{n}'], capture_output=True, cwd='/tmp')
r = subprocess.run(['su', 'postgres', '-c', f'psql -X -q -v ON_ERROR_STOP=1 -d essai0022b -f {DIR}/0022_ordre_page_classe.sql'], capture_output=True, text=True, cwd='/tmp')
verifier('0014_pas_compris.sql' in r.stderr, f'sans 0014 : 0022 s\'arrête avec un message clair ({r.stderr.strip()[:90]})')

# --- suppression du compte : la page part (cascade)
psql(f"set request.jwt.claim.sub = '{A}'; select public.supprimer_mon_compte();")
verifier(val("select count(*) from public.pages_classe") == '0', 'compte supprimé : page partie (cascade)')

print(f'{ok} vérifications réussies, {ko} échec(s)')
sys.exit(1 if ko else 0)
