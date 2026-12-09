-- =================================================================================================
-- Math-Belgium — coffre : versions d'un document (« chaque Enregistrer garde une version »)
-- =================================================================================================
--
-- À coller APRÈS 0020_annotations_projection.sql (il ne dépend que de 0001 : profils, plans, est_actif ;
-- 0009 facultative), dans l'éditeur SQL du projet Supabase (SQL Editor → New query → coller TOUT ce
-- fichier → Run). Idempotent : le relancer ne casse rien et ne perd aucune donnée (table `create table
-- if not exists`, contraintes ajoutées seulement si absentes, fonctions `create or replace`, politique et
-- déclencheurs recréés). Aucune clé secrète, aucun jeton, aucun mot de passe : rien à remplacer.
--
-- Résultat attendu : « Success. No rows returned ». Ensuite, chaque « Enregistrer » du panneau des
-- évaluations / examens / feuilles garde une VERSION du document (10 au plus par document : la plus
-- ancienne part quand une onzième arrive) ; la fiche de « Mes documents » liste ces versions (date) et
-- permet de « Revenir à cette version ». Tant que ce fichier n'est pas exécuté, « Enregistrer » marche
-- (le document est mis à jour) mais aucune version n'est gardée, et le panneau comme la fiche le disent.
--
-- Demande du professeur (09/12/2026) : sauvegarde « liée au carnet + versions ». Le RATTACHEMENT d'un
-- document à une évaluation annoncée du carnet et sa classe ne demandent AUCUNE table : ils vont dans
-- `plans.contenu` (clé `rattachement` : quelques dizaines d'octets, lue par la fiche du carnet avec un
-- filtre jsonb). Seules les versions ont besoin de ce fichier.
--
-- Pourquoi une table À PART et pas une liste dans `plans.contenu` :
--   - la liste du coffre et celle du panneau lisent `contenu` de TOUS les enregistrements à chaque
--     ouverture : dix versions dans chaque ligne la rendraient jusqu'à dix fois plus lourde ; ici, les
--     versions ne sont lues que pour la fiche ouverte (et seulement leur date, le contenu à la demande) ;
--   - le partage entre collègues (0009) copie `plans.contenu` : une table à part, jamais lue par
--     `lire_partage` / `ajouter_partage`, garantit qu'un lien ne transmet pas l'historique.
--
-- Contenu (AUCUNE donnée d'élève) :
--   plans_versions   une ligne par « Enregistrer » : id, plan_id, propriétaire, numéro (1, 2, 3… par
--                    document, posé par la base), enregistré le (posé par la base), motif
--                    ('enregistrement', 'creation', 'retour', 'rattrapage'), titre (1–200), contenu (le
--                    PlanDocument de ce moment, objet ≤ 2 Mo comme `plans.contenu`).
--   cohérence        clé étrangère composée (plan_id, proprietaire) → plans (id, proprietaire), ON DELETE
--                    CASCADE : une version ne vise qu'un document À SOI (sinon 23503, sans rien révéler) et
--                    part avec lui (suppression du document, du compte : `supprimer_mon_compte()` inchangé).
--   borne            10 versions par document : après chaque ajout, les plus anciennes au-delà de 10 sont
--                    supprimées (déclencheur, avec les droits de l'appelant : seulement SES lignes).
--   droits           `authenticated` : select, delete, insert (plan_id, motif, titre, contenu) SEULEMENT
--                    (numéro, date, propriétaire : posés par la base — 42501 si le client les envoie) ;
--                    pas d'update (une version ne change jamais) ; `anon` : rien.
--   RLS              la sienne, compte actif (lecture et écriture), comme `plans` ; l'administrateur ne
--                    voit rien de plus qu'avant.
--   partage (0009)   si la table `partages_plans` existe : un déclencheur de plus retire aussi la clé
--                    `rattachement` (classe, évaluation du carnet) du contenu partagé, comme le cartouche
--                    (le site la retire déjà ; la base le garantit).
-- =================================================================================================

-- Clé (id, proprietaire) des plans (déjà posée par 0009 ou 0019 si elles ont été collées) : cible de la
-- clé étrangère composée ci-dessous.
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'plans_id_proprietaire_uniq' and conrelid = 'public.plans'::regclass) then
    alter table public.plans add constraint plans_id_proprietaire_uniq unique (id, proprietaire);
  end if;
end;
$$;

create table if not exists public.plans_versions (
  id            uuid primary key default gen_random_uuid(),
  plan_id       uuid not null,
  proprietaire  uuid not null default auth.uid() references public.profils (id) on delete cascade,
  numero        integer not null default 0,
  enregistre_le timestamptz not null default now(),
  motif         text not null default 'enregistrement',
  titre         text not null,
  contenu       jsonb not null
);
comment on table public.plans_versions is 'Coffre : versions d''un document (une par « Enregistrer », 10 au plus par document). Jamais lue par le partage entre collègues.';
create index if not exists plans_versions_plan_idx on public.plans_versions (plan_id, numero desc);
create index if not exists plans_versions_proprietaire_idx on public.plans_versions (proprietaire);

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'plans_versions_motif_valide' and conrelid = 'public.plans_versions'::regclass) then
    alter table public.plans_versions add constraint plans_versions_motif_valide check (motif in ('enregistrement', 'creation', 'retour', 'rattrapage'));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'plans_versions_titre_valide' and conrelid = 'public.plans_versions'::regclass) then
    alter table public.plans_versions add constraint plans_versions_titre_valide check (char_length(btrim(titre)) between 1 and 200);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'plans_versions_contenu_valide' and conrelid = 'public.plans_versions'::regclass) then
    alter table public.plans_versions add constraint plans_versions_contenu_valide check (jsonb_typeof(contenu) = 'object' and octet_length(contenu::text) <= 2000000);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'plans_versions_numero_uniq' and conrelid = 'public.plans_versions'::regclass) then
    alter table public.plans_versions add constraint plans_versions_numero_uniq unique (plan_id, numero);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'plans_versions_plan_du_proprietaire' and conrelid = 'public.plans_versions'::regclass) then
    alter table public.plans_versions add constraint plans_versions_plan_du_proprietaire
      foreign key (plan_id, proprietaire) references public.plans (id, proprietaire) on delete cascade;
  end if;
end;
$$;

-- Numéro et date : toujours posés par la base (jamais par le client). SECURITY INVOKER : ne lit que les
-- lignes de l'appelant (RLS). Le verrou sur le document sérialise deux enregistrements simultanés.
create or replace function public.plans_versions_numeroter()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  perform 1 from public.plans p where p.id = new.plan_id for update;
  new.enregistre_le := now();
  new.numero := coalesce((select max(v.numero) from public.plans_versions v where v.plan_id = new.plan_id), 0) + 1;
  return new;
end;
$$;

-- Borne : 10 versions par document, les plus anciennes partent. SECURITY INVOKER (droits de l'appelant :
-- il ne peut supprimer que SES versions, celles du document qu'il vient d'enregistrer).
create or replace function public.plans_versions_borner()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  delete from public.plans_versions v
   where v.plan_id = new.plan_id
     and v.numero <= (select max(x.numero) from public.plans_versions x where x.plan_id = new.plan_id) - 10;
  return null;
end;
$$;

drop trigger if exists plans_versions_numeroter on public.plans_versions;
create trigger plans_versions_numeroter before insert on public.plans_versions
  for each row execute function public.plans_versions_numeroter();

drop trigger if exists plans_versions_borner on public.plans_versions;
create trigger plans_versions_borner after insert on public.plans_versions
  for each row execute function public.plans_versions_borner();

revoke all on public.plans_versions from anon;
revoke all on public.plans_versions from authenticated;
grant select, delete on public.plans_versions to authenticated;
grant insert (plan_id, motif, titre, contenu) on public.plans_versions to authenticated;

alter table public.plans_versions enable row level security;

drop policy if exists plans_versions_proprietaire on public.plans_versions;
create policy plans_versions_proprietaire on public.plans_versions for all to authenticated
  using (proprietaire = (select auth.uid()) and (select public.est_actif()))
  with check (proprietaire = (select auth.uid()) and (select public.est_actif()));

revoke all on function public.plans_versions_numeroter() from public, anon;
grant execute on function public.plans_versions_numeroter() to authenticated;
revoke all on function public.plans_versions_borner() from public, anon;
grant execute on function public.plans_versions_borner() to authenticated;

-- Partage (0009) : la classe et l'évaluation du carnet (`contenu.rattachement`) ne partent jamais avec un
-- lien. Déclencheur À CÔTÉ de celui de 0009 (qui retire le cartouche) : 0009 n'est pas modifiée, et le
-- recoller ne retire pas celui-ci.
create or replace function public.partages_plans_sans_rattachement()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if jsonb_typeof(new.contenu) = 'object' then
    new.contenu := new.contenu - 'rattachement';
  end if;
  return new;
end;
$$;

revoke all on function public.partages_plans_sans_rattachement() from public, anon;
grant execute on function public.partages_plans_sans_rattachement() to authenticated;

do $$
begin
  if to_regclass('public.partages_plans') is not null then
    execute 'drop trigger if exists partages_plans_sans_rattachement on public.partages_plans';
    execute 'create trigger partages_plans_sans_rattachement before insert on public.partages_plans for each row execute function public.partages_plans_sans_rattachement()';
  end if;
end;
$$;

-- Supabase recharge son cache de schéma à chaque DDL ; on le demande quand même (sans effet ailleurs).
notify pgrst, 'reload schema';
