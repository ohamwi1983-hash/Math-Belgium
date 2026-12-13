-- =================================================================================================
-- Math-Belgium — « Passer à la nouvelle année scolaire » (classes archivées)
-- =================================================================================================
--
-- À coller APRÈS 0023_ordre_points.sql (il ne suppose que 0002 — la table `classes` — ; 0003 — horaire —, 0010 — page de
-- classe — sont pris en compte s'ils existent), dans l'éditeur SQL du projet Supabase (SQL Editor → New query → coller TOUT
-- ce fichier → Run). Idempotent : le relancer ne casse rien et ne perd aucune donnée (colonnes `add column if not exists`,
-- contrainte ajoutée seulement si absente, index remplacé seulement s'il n'est pas encore partiel, fonctions
-- `create or replace`, déclencheurs supprimés puis recréés). Aucune clé secrète, aucun jeton, aucun mot de passe : rien à
-- remplacer.
--
-- Résultat attendu : « Success. No rows returned ». Ensuite, recharger « Mes classes » → Réglages de l'agenda → « Passer
-- à la nouvelle année scolaire… ». Tant que ce fichier n'est pas exécuté, tout marche comme avant : l'assistant dit
-- « Pour utiliser cette fonction, collez d'abord 0024_nouvelle_annee.sql dans Supabase » et ne fait rien.
--
-- Décision du professeur (13/12/2026) : archiver les classes de l'année finie (elles disparaissent du quotidien mais
-- restent consultables en lecture seule, avec leur matière vue, leurs évaluations et leurs annotations), créer les classes
-- de la nouvelle année (en reprenant au besoin les annotations de projection d'une ancienne classe), vider l'horaire de
-- la semaine. AUCUNE donnée d'élève.
--
-- Contenu :
--   classes          + archivee_le timestamptz (NULL = classe de tous les jours ; sinon « Années précédentes »)
--                    + annee_scolaire text (« 2026-2027 », années consécutives ; posée à l'archivage — par le site, ou à
--                      défaut d'après la date de l'archivage —, facultative à la création ; contrainte
--                      `classes_annee_scolaire_valide`).
--   classes_nom_unique  devient PARTIEL (`where archivee_le is null`) : on peut recréer « 4Gb » l'an prochain alors que
--                    l'ancienne « 4Gb » est archivée ; deux classes ACTIVES ne portent toujours pas le même nom dans la
--                    même école. Même nom d'index : relancer 0002 ensuite (« create unique index if not exists ») ne
--                    remet pas l'ancien index complet.
--   à l'archivage    (déclencheur `classes_apres_archivage`) : le code de la page des élèves est COUPÉ (les anciens élèves
--                    voient « Ce code ne marche plus ») et les cases de l'horaire de la classe sont retirées. Rien d'autre
--                    n'est effacé : séances, évaluations, devoirs, page de classe (contenu), annotations restent.
--   lecture seule    (déclencheurs) : une séance, une case d'horaire ou un nouveau code de page de classe sur une classe
--                    archivée sont refusés (« Cette classe est archivée… ») — « Remettre dans mes classes » (archivee_le
--                    remis à NULL) lève le refus.
--   RLS / droits     inchangés : les politiques de 0002 (le sien, compte actif ; `anon` rien ; l'administrateur ne voit
--                    rien) couvrent les nouvelles colonnes (droits donnés à la TABLE par 0002).
--   Annotations      la reprise des annotations d'une ancienne classe est faite PAR LE SITE (lecture des lignes de
--                    `projection_annotations` de l'ancienne classe, insertion pour la nouvelle avec les droits et le RLS
--                    du professeur ; une ligne qui existe déjà pour la nouvelle classe n'est jamais écrasée). Les cours
--                    projetés PUBLIÉS ne sont pas copiés. Rien à faire ici.
-- =================================================================================================

do $$
begin
  if to_regclass('public.classes') is null then
    raise exception 'Collez d''abord 0002_carnet.sql (table classes absente).' using errcode = 'P0001';
  end if;
end;
$$;

-- -------------------------------------------------------------------------------------------------
-- Colonnes
-- -------------------------------------------------------------------------------------------------

alter table public.classes add column if not exists archivee_le timestamptz;
alter table public.classes add column if not exists annee_scolaire text;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'classes_annee_scolaire_valide' and conrelid = 'public.classes'::regclass) then
    alter table public.classes add constraint classes_annee_scolaire_valide check (
      annee_scolaire is null
      or (annee_scolaire ~ '^[0-9]{4}-[0-9]{4}$'
          and substr(annee_scolaire, 6, 4)::int = substr(annee_scolaire, 1, 4)::int + 1
          and substr(annee_scolaire, 1, 4)::int between 2000 and 2099)
    );
  end if;
end;
$$;

comment on column public.classes.archivee_le is 'Classe archivée (« Années précédentes ») : NULL = classe de tous les jours. Lecture seule tant qu''elle est archivée (0024).';
comment on column public.classes.annee_scolaire is 'Année scolaire de la classe (« 2026-2027 »), posée à l''archivage (0024).';

-- -------------------------------------------------------------------------------------------------
-- Nom unique parmi les classes ACTIVES seulement (index partiel, même nom)
-- -------------------------------------------------------------------------------------------------

do $$
declare
  def text;
begin
  select indexdef into def from pg_indexes where schemaname = 'public' and indexname = 'classes_nom_unique';
  if def is not null and def !~* 'where' then
    drop index public.classes_nom_unique;
    def := null;
  end if;
  if def is null then
    create unique index classes_nom_unique on public.classes (proprietaire, ecole_id, lower(btrim(nom))) where archivee_le is null;
  end if;
end;
$$;

-- -------------------------------------------------------------------------------------------------
-- Archivage : année posée si absente (avant), page des élèves coupée et horaire retiré (après)
-- -------------------------------------------------------------------------------------------------

-- Année scolaire d'une date (août et après : l'année qui commence). Le site envoie l'année de la CLASSE (celle de sa
-- dernière séance) ; ceci n'est qu'un repli.
create or replace function public.classes_avant_archivage()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
  j date;
  a int;
begin
  if new.archivee_le is not null and old.archivee_le is null and new.annee_scolaire is null then
    j := (new.archivee_le at time zone 'Europe/Brussels')::date;
    a := extract(year from j)::int;
    if extract(month from j)::int < 8 then a := a - 1; end if;
    new.annee_scolaire := a::text || '-' || (a + 1)::text;
  end if;
  return new;
end;
$$;

-- SECURITY DEFINER : un professeur ne peut pas écrire lui-même `pages_classe.code` (droits de colonne de 0010) ; la
-- fonction ne touche QUE la page et les cases de la classe qui vient d'être archivée, par son id ET son propriétaire
-- (la mise à jour de `classes` est déjà passée par le RLS : c'est bien la classe de l'appelant).
create or replace function public.classes_apres_archivage()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.archivee_le is not null and old.archivee_le is null then
    if to_regclass('public.pages_classe') is not null then
      execute 'update public.pages_classe set code = null, code_cree_le = null where classe_id = $1 and proprietaire = $2 and code is not null'
        using new.id, new.proprietaire;
    end if;
    if to_regclass('public.horaire_cases') is not null then
      execute 'delete from public.horaire_cases where classe_id = $1 and proprietaire = $2' using new.id, new.proprietaire;
    end if;
  end if;
  return null;
end;
$$;

drop trigger if exists classes_avant_archivage on public.classes;
create trigger classes_avant_archivage before update of archivee_le on public.classes
  for each row execute function public.classes_avant_archivage();
drop trigger if exists classes_apres_archivage on public.classes;
create trigger classes_apres_archivage after update of archivee_le on public.classes
  for each row execute function public.classes_apres_archivage();

-- -------------------------------------------------------------------------------------------------
-- Lecture seule : rien de neuf sur une classe archivée
-- -------------------------------------------------------------------------------------------------

-- Vrai si la classe est archivée. Pas d'accès aux lignes des autres : appelée par des déclencheurs SECURITY INVOKER,
-- elle passe par le RLS de l'appelant (une classe d'un autre est de toute façon refusée par les clés étrangères).
create or replace function public.classe_est_archivee(p_classe uuid)
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select exists (select 1 from public.classes where id = p_classe and archivee_le is not null);
$$;

create or replace function public.refuser_classe_archivee()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if new.classe_id is not null and public.classe_est_archivee(new.classe_id) then
    raise exception 'Cette classe est archivée : remettez-la dans vos classes pour la modifier.' using errcode = '23514';
  end if;
  return new;
end;
$$;

-- Séances : une NOUVELLE séance (ou une séance déplacée vers une classe archivée) est refusée ; les séances déjà notées
-- restent modifiables par la base (les clés étrangères « on delete set null » de 0007 doivent pouvoir s'appliquer), le
-- site les montre en lecture seule.
drop trigger if exists seances_classe_archivee on public.seances;
create trigger seances_classe_archivee before insert or update of classe_id on public.seances
  for each row execute function public.refuser_classe_archivee();

do $$
begin
  if to_regclass('public.horaire_cases') is not null then
    execute 'drop trigger if exists horaire_cases_classe_archivee on public.horaire_cases';
    execute 'create trigger horaire_cases_classe_archivee before insert or update of classe_id on public.horaire_cases
               for each row execute function public.refuser_classe_archivee()';
  end if;
end;
$$;

-- Page des élèves : pas de NOUVEAU code pour une classe archivée (« Nouveau code » après « Remettre dans mes classes »).
create or replace function public.pages_classe_refuser_code_archivee()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if new.code is not null and (tg_op = 'INSERT' or new.code is distinct from old.code)
     and exists (select 1 from public.classes where id = new.classe_id and archivee_le is not null) then
    raise exception 'Cette classe est archivée : remettez-la dans vos classes pour publier sa page.' using errcode = '23514';
  end if;
  return new;
end;
$$;

do $$
begin
  if to_regclass('public.pages_classe') is not null then
    execute 'drop trigger if exists pages_classe_code_archivee on public.pages_classe';
    execute 'create trigger pages_classe_code_archivee before insert or update of code on public.pages_classe
               for each row execute function public.pages_classe_refuser_code_archivee()';
  end if;
end;
$$;

-- Droits d'exécution : fonctions de déclencheurs et d'aide, jamais pour `anon`.
revoke all on function public.classes_avant_archivage() from public, anon;
revoke all on function public.classes_apres_archivage() from public, anon, authenticated;
revoke all on function public.classe_est_archivee(uuid) from public, anon;
grant execute on function public.classe_est_archivee(uuid) to authenticated;
revoke all on function public.refuser_classe_archivee() from public, anon;
revoke all on function public.pages_classe_refuser_code_archivee() from public, anon;

-- Supabase recharge son cache de schéma à chaque DDL ; on le demande quand même (sans effet ailleurs).
notify pgrst, 'reload schema';
