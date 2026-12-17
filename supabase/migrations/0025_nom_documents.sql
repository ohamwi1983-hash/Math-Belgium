-- =================================================================================================
-- Math-Belgium — « Nom des documents enregistrés » (format du nom réglé par le professeur)
-- =================================================================================================
--
-- FACULTATIF. À coller APRÈS 0024_nouvelle_annee.sql (il ne suppose que 0002 — table `carnet_reglages` ; il s'arrête avec
-- un message clair sinon), dans l'éditeur SQL du projet Supabase (SQL Editor → New query → coller TOUT ce fichier → Run).
-- Idempotent : le relancer ne casse rien et ne perd aucune donnée (colonne `add column if not exists`, fonction
-- `create or replace`, contrainte posée si absente, droits redonnés à l'identique). Aucune clé secrète, aucun jeton, aucun
-- mot de passe : rien à remplacer.
--
-- Résultat attendu : « Success. No rows returned ». Ensuite, recharger /profil → « Nom des documents enregistrés ». Tant
-- que ce fichier n'est pas exécuté, tout marche : le nom proposé suit le format par défaut « numéro – classe – titre »
-- (« 12 – 4e B – Interro trigonométrie ») et un format choisi dans « Mon profil » n'est gardé que sur l'appareil où il a
-- été choisi (la carte le dit).
--
-- Décision du professeur (17/12/2026) : le nom d'un document enregistré (Mes documents, fichiers téléchargés) n'est plus
-- le titre imprimé ; il est proposé d'office au format « numéro – classe – titre », et le professeur peut régler ce format
-- dans ses réglages (éléments et ordre, séparateur), pour qu'il le suive d'un appareil à l'autre. Le réglage ne renomme
-- JAMAIS les documents déjà enregistrés. Le numéro de chaque document est gardé dans `plans.contenu` (clé
-- `numeroDocument`, aucune migration).
--
-- Contenu (AUCUNE donnée d'élève) :
--   carnet_reglages  + nom_documents jsonb : NULL = format par défaut ; sinon un objet à EXACTEMENT deux clés :
--                      `elements` = tableau de 1 à 6 textes distincts parmi numero, classe, titre, date, type, chapitre,
--                      dont `titre` (toujours présent : deux documents ne doivent pas porter le même nom) ;
--                      `separateur` = « – », « - » ou « _ ». Contrainte `carnet_reglages_nom_documents_valide`
--                      (fonction `nom_documents_valide`, même règle que `src/lib/nomDocument.ts::formatNomValide`).
--   RLS              inchangé : les politiques de 0002 couvrent toutes les colonnes de `carnet_reglages` (chaque
--                    professeur ne lit et n'écrit QUE sa ligne, compte actif ; `anon` rien ; l'administrateur ne voit
--                    rien). Pourquoi `carnet_reglages` : ses droits sont donnés à la TABLE (0002), une colonne de plus y
--                    est couverte sans droit de colonne (voir 0011).
-- =================================================================================================

do $$
begin
  if to_regclass('public.carnet_reglages') is null then
    raise exception 'Collez d''abord 0002_carnet.sql (table carnet_reglages absente).' using errcode = 'P0001';
  end if;
end;
$$;

-- -------------------------------------------------------------------------------------------------
-- Validité du format (pure, sans accès aux tables)
-- -------------------------------------------------------------------------------------------------
-- NULL accepté ; sinon un objet aux clés `elements` et `separateur` SEULES. Le `case` évalue les conditions dans l'ordre :
-- `jsonb_array_elements` ne voit jamais autre chose qu'un tableau.
create or replace function public.nom_documents_valide(j jsonb)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select case
           when j is null then true
           when jsonb_typeof(j) <> 'object' then false
           when (select count(*) from jsonb_object_keys(j)) <> 2 then false
           when not (j ? 'elements' and j ? 'separateur') then false
           when jsonb_typeof(j -> 'elements') <> 'array' or jsonb_typeof(j -> 'separateur') <> 'string' then false
           when jsonb_array_length(j -> 'elements') not between 1 and 6 then false
           when (j ->> 'separateur') not in ('–', '-', '_') then false
           when exists (
             select 1 from jsonb_array_elements(j -> 'elements') x
              where jsonb_typeof(x) <> 'string'
           ) then false
           when exists (
             select 1 from jsonb_array_elements_text(j -> 'elements') s
              where s not in ('numero', 'classe', 'titre', 'date', 'type', 'chapitre')
           ) then false
           when (select count(distinct s) from jsonb_array_elements_text(j -> 'elements') s) <> jsonb_array_length(j -> 'elements') then false
           else (j -> 'elements') ? 'titre'
         end;
$$;

-- Une contrainte appelle la fonction avec les droits de celui qui écrit (le professeur connecté).
revoke all on function public.nom_documents_valide(jsonb) from public, anon;
grant execute on function public.nom_documents_valide(jsonb) to authenticated;

-- -------------------------------------------------------------------------------------------------
-- Colonne du professeur
-- -------------------------------------------------------------------------------------------------

alter table public.carnet_reglages add column if not exists nom_documents jsonb;

do $$
begin
  if not exists (
    select 1 from pg_constraint
     where conname = 'carnet_reglages_nom_documents_valide' and conrelid = 'public.carnet_reglages'::regclass
  ) then
    alter table public.carnet_reglages add constraint carnet_reglages_nom_documents_valide
      check (public.nom_documents_valide(nom_documents));
  end if;
end;
$$;

comment on column public.carnet_reglages.nom_documents is
  'Format du nom des documents enregistrés : { "elements": ["numero","classe","titre"], "separateur": "–" } ; NULL = ce format par défaut.';

-- Droits et RLS : ceux de 0002 (aucun changement ; rappelés comme dans 0011 et 0023).
revoke all on public.carnet_reglages from anon;
grant select, insert, update, delete on public.carnet_reglages to authenticated;
alter table public.carnet_reglages enable row level security;

-- Supabase recharge son cache de schéma à chaque DDL ; on le demande quand même (sans effet ailleurs).
notify pgrst, 'reload schema';
