-- =================================================================================================
-- Math-Belgium — coffre : « copie figée des questions » d'un enregistrement
-- =================================================================================================
--
-- À coller APRÈS 0018_corrections_cours.sql (il ne dépend que de 0001 : profils, plans, est_actif),
-- dans l'éditeur SQL du projet Supabase (SQL Editor → New query → coller TOUT ce fichier → Run).
-- Idempotent : le relancer ne casse rien et ne perd aucune donnée (table `create table if not exists`,
-- contraintes ajoutées seulement si absentes, fonction `create or replace`, politique recréée). Aucune
-- clé secrète, aucun jeton, aucun mot de passe : rien à remplacer.
--
-- Résultat attendu : « Success. No rows returned ». Ensuite, « Enregistrer dans mes documents
-- (questions comprises) » garde aussi le texte exact des documents ; la fiche de « Mes documents »
-- les montre (section « Questions ») et les imprime sans repasser par la conception. Tant que ce
-- fichier n'est pas exécuté, l'enregistrement marche comme avant (réglages et graines seulement) et le
-- dit ; la fiche affiche « Appliquez la migration 0019… ».
--
-- Décision du professeur (02/12/2026, « copie figée des questions ») : le coffre garde, À CÔTÉ du plan
-- (réglages + graines : « Ouvrir dans le panneau » marche comme avant), le texte exact des documents
-- produits (copie de chaque série, corrigé, grille, aménagée ; examen ; feuille d'exercices,
-- remédiation), à l'abri des mises à jour des générateurs.
--
-- Pourquoi une table À PART et pas une clé de `plans.contenu` (qui tiendrait : ≈ 170 Ko pour une
-- évaluation de 2 séries, ≈ 610 Ko pour un examen sur 4 chapitres, une fois compressés) :
--   - la liste du coffre et celle du panneau lisent `contenu` de TOUS les enregistrements à chaque
--     ouverture : avec l'instantané, chaque enregistrement pèserait 15 à 50 fois plus (quelques Ko
--     aujourd'hui) — ici, la ligne n'est lue que pour la fiche ouverte ;
--   - les documents figés portent l'ÉCOLE, le NOM et le logo du professeur : le partage entre
--     collègues (0009) copie `plans.contenu` ; une table à part n'est lue par AUCUNE fonction de
--     partage (`lire_partage`, `ajouter_partage`) : rien de personnel ne peut partir avec un lien.
--
-- Contenu (AUCUNE donnée d'élève) :
--   plans_questions_figees  une ligne par enregistrement du coffre (clé = plan_id) : propriétaire,
--                           figé le (posé par la base), format ('gzip-base64' ou 'json'), documents
--                           (libellés seuls : [{type, serie, libelle}], ≤ 16 Ko), donnees (instantané
--                           compressé, ≤ 3 000 000 caractères).
--   cohérence               clé étrangère composée (plan_id, proprietaire) → plans (id, proprietaire),
--                           ON DELETE CASCADE : une ligne ne vise qu'un enregistrement À SOI (sinon
--                           23503, sans rien révéler), et part avec lui (suppression de l'enregistrement,
--                           du compte : `supprimer_mon_compte()` inchangé).
--   RLS                     le sien, compte actif (lecture et écriture), comme `plans` ; `anon` : rien ;
--                           l'administrateur ne voit rien de plus qu'avant.
-- =================================================================================================

-- Clé (id, proprietaire) des plans (déjà posée par 0009 si elle a été collée) : cible de la clé
-- étrangère composée ci-dessous.
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'plans_id_proprietaire_uniq' and conrelid = 'public.plans'::regclass) then
    alter table public.plans add constraint plans_id_proprietaire_uniq unique (id, proprietaire);
  end if;
end;
$$;

create table if not exists public.plans_questions_figees (
  plan_id      uuid primary key,
  proprietaire uuid not null default auth.uid() references public.profils (id) on delete cascade,
  fige_le      timestamptz not null default now(),
  format       text not null,
  documents    jsonb not null default '[]'::jsonb,
  donnees      text not null
);
comment on table public.plans_questions_figees is 'Coffre : copie figée des documents d''un enregistrement (texte exact, compressé). Jamais lue par le partage entre collègues.';
create index if not exists plans_questions_figees_proprietaire_idx on public.plans_questions_figees (proprietaire);

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'plans_questions_figees_format_valide' and conrelid = 'public.plans_questions_figees'::regclass) then
    alter table public.plans_questions_figees add constraint plans_questions_figees_format_valide check (format in ('gzip-base64', 'json'));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'plans_questions_figees_documents_valides' and conrelid = 'public.plans_questions_figees'::regclass) then
    alter table public.plans_questions_figees add constraint plans_questions_figees_documents_valides check (jsonb_typeof(documents) = 'array' and octet_length(documents::text) <= 16000);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'plans_questions_figees_donnees_valides' and conrelid = 'public.plans_questions_figees'::regclass) then
    alter table public.plans_questions_figees add constraint plans_questions_figees_donnees_valides check (char_length(donnees) between 1 and 3000000);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'plans_questions_figees_plan_du_proprietaire' and conrelid = 'public.plans_questions_figees'::regclass) then
    alter table public.plans_questions_figees add constraint plans_questions_figees_plan_du_proprietaire
      foreign key (plan_id, proprietaire) references public.plans (id, proprietaire) on delete cascade;
  end if;
end;
$$;

-- « Figé le » : toujours l'heure du serveur (création et nouvelle copie), jamais celle du client.
-- SECURITY INVOKER : ne touche que la ligne écrite.
create or replace function public.plans_questions_figees_dater()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.fige_le := now();
  return new;
end;
$$;

drop trigger if exists plans_questions_figees_dater on public.plans_questions_figees;
create trigger plans_questions_figees_dater before insert or update on public.plans_questions_figees
  for each row execute function public.plans_questions_figees_dater();

revoke all on public.plans_questions_figees from anon;
revoke all on public.plans_questions_figees from authenticated;
grant select, insert, update, delete on public.plans_questions_figees to authenticated;

alter table public.plans_questions_figees enable row level security;

drop policy if exists plans_questions_figees_proprietaire on public.plans_questions_figees;
create policy plans_questions_figees_proprietaire on public.plans_questions_figees for all to authenticated
  using (proprietaire = (select auth.uid()) and (select public.est_actif()))
  with check (proprietaire = (select auth.uid()) and (select public.est_actif()));

revoke all on function public.plans_questions_figees_dater() from public, anon;
grant execute on function public.plans_questions_figees_dater() to authenticated;

-- Supabase recharge son cache de schéma à chaque DDL ; on le demande quand même (sans effet ailleurs).
notify pgrst, 'reload schema';
