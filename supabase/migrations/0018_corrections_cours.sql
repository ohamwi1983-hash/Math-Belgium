-- =================================================================================================
-- 0018 — Corrections du texte des chapitres par l'administrateur (« mode correction », 02/12/2026)
--
-- Une ligne = UNE VERSION d'un texte corrigé (rien n'est jamais écrasé : c'est l'historique).
-- La version en vigueur d'un texte est la plus récente ligne de (niveau, chapitre, cible).
--   • nature 'texte'   : `valeur` remplace le texte d'origine (RichText : $…$, **…**, [[…]]) ;
--   • nature 'ajout'   : `valeur` est un paragraphe ajouté après le bloc désigné par `cible` ;
--   • nature 'masquer' : `valeur` = 'oui' (bloc masqué) ou 'non' (de nouveau visible) ;
--   • `valeur` NULL    : « revenir au texte d'origine » (ou supprimer l'ajout).
-- `empreinte` = empreinte du texte d'origine (calculée par le site) : si le code du chapitre change,
-- la correction est « mise de côté » au lieu d'écraser le nouveau texte.
-- `etat` 'integree' : la correction a été recopiée dans le code (« Intègre mes corrections ») —
-- le site ne l'applique plus.
--
-- Lecture : tout le monde, par la fonction `corrections_chapitre` (versions en vigueur seulement,
-- sans l'auteur). Écriture, historique complet : l'administrateur seul (RLS + `est_admin()`).
-- Rien sur les élèves : aucune donnée personnelle, seulement du texte de cours.
--
-- À coller UNE fois dans Supabase (SQL Editor). Rejouable sans risque.
-- =================================================================================================

create table if not exists public.corrections_cours (
  id uuid primary key default gen_random_uuid(),
  niveau text not null check (char_length(niveau) between 1 and 20),
  chapitre text not null check (char_length(chapitre) between 1 and 80),
  cible text not null check (char_length(cible) between 1 and 300),
  nature text not null check (nature in ('texte', 'ajout', 'masquer')),
  empreinte text not null default '' check (char_length(empreinte) <= 40),
  origine text check (origine is null or char_length(origine) <= 20000),
  valeur text check (valeur is null or char_length(valeur) <= 20000),
  etat text not null default 'active' check (etat in ('active', 'integree')),
  auteur uuid references auth.users (id) on delete set null default auth.uid(),
  cree_le timestamptz not null default now()
);

create index if not exists corrections_cours_chapitre on public.corrections_cours (niveau, chapitre, cible, cree_le desc);

alter table public.corrections_cours enable row level security;

drop policy if exists corrections_cours_lecture_admin on public.corrections_cours;
create policy corrections_cours_lecture_admin on public.corrections_cours
  for select to authenticated
  using ((select public.est_admin()));

drop policy if exists corrections_cours_ajout_admin on public.corrections_cours;
create policy corrections_cours_ajout_admin on public.corrections_cours
  for insert to authenticated
  with check ((select public.est_admin()) and auteur = (select auth.uid()) and etat = 'active');

-- Seul changement permis après coup : passer à « intégrée » (ou revenir à « active »).
drop policy if exists corrections_cours_etat_admin on public.corrections_cours;
create policy corrections_cours_etat_admin on public.corrections_cours
  for update to authenticated
  using ((select public.est_admin()))
  with check ((select public.est_admin()));

revoke all on public.corrections_cours from anon;
grant select, insert, update on public.corrections_cours to authenticated;

-- Une mise à jour ne touche QUE `etat` (le texte d'une version ne change jamais : on en ajoute une).
create or replace function public.corrections_cours_avant_modification()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if (new.niveau, new.chapitre, new.cible, new.nature, new.empreinte, new.origine, new.valeur, new.auteur, new.cree_le)
     is distinct from
     (old.niveau, old.chapitre, old.cible, old.nature, old.empreinte, old.origine, old.valeur, old.auteur, old.cree_le) then
    raise exception 'Une version de correction ne se modifie pas : enregistrez une nouvelle version.' using errcode = '42501';
  end if;
  return new;
end;
$$;

drop trigger if exists corrections_cours_avant_modification on public.corrections_cours;
create trigger corrections_cours_avant_modification before update on public.corrections_cours
  for each row execute function public.corrections_cours_avant_modification();
revoke all on function public.corrections_cours_avant_modification() from public, anon, authenticated;

-- Lecture publique : la version en vigueur de chaque texte corrigé d'un chapitre (pas l'auteur, pas
-- le texte d'origine). Les versions « revenir à l'origine » (valeur NULL) et intégrées sont omises.
create or replace function public.corrections_chapitre(p_niveau text, p_chapitre text)
returns table (id uuid, cible text, nature text, empreinte text, valeur text, cree_le timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  select d.id, d.cible, d.nature, d.empreinte, d.valeur, d.cree_le
  from (
    select distinct on (c.cible) c.id, c.cible, c.nature, c.empreinte, c.valeur, c.cree_le, c.etat
    from public.corrections_cours c
    where c.niveau = p_niveau and c.chapitre = p_chapitre
    order by c.cible, c.cree_le desc
  ) d
  where d.valeur is not null and d.etat = 'active'
  order by d.cible;
$$;
revoke all on function public.corrections_chapitre(text, text) from public;
grant execute on function public.corrections_chapitre(text, text) to anon, authenticated;

-- -------------------------------------------------------------------------------------------------
-- Vouvoiement côté professeur : trois messages d'erreur qui tutoyaient encore (0001, 0009, 0010).
-- Mêmes fonctions, seul le texte du message change.
-- -------------------------------------------------------------------------------------------------

create or replace function public.admin_definir_actif(p_id uuid, p_actif boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.exiger_admin();
  if p_id = auth.uid() then
    raise exception 'Impossible de désactiver votre propre compte.' using errcode = 'P0001';
  end if;
  update public.profils set actif = coalesce(p_actif, true) where id = p_id;
  if not found then
    raise exception 'Professeur introuvable.' using errcode = 'P0002';
  end if;
end;
$$;
revoke all on function public.admin_definir_actif(uuid, boolean) from public, anon;
grant execute on function public.admin_definir_actif(uuid, boolean) to authenticated;

create or replace function public.partages_plans_avant_insertion()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  -- (un contenu qui n'est pas un objet est refusé par `partages_plans_contenu_valide`, juste après)
  if jsonb_typeof(new.contenu) = 'object' then
    new.contenu := new.contenu #- '{entete,cartouche}';
  end if;
  new.revoque := false;
  new.revoque_le := null;
  new.nombre_ajouts := 0;
  new.cree_le := now();
  new.expire_le := now() + interval '30 days';
  if (select count(*) from public.partages_plans p
       where p.proprietaire = new.proprietaire and not p.revoque and p.expire_le > now()) >= 100 then
    raise exception 'Trop de partages actifs (100 au plus) : arrêtez d''abord des partages dont vous n''avez plus besoin.' using errcode = '23514';
  end if;
  return new;
end;
$$;

create or replace function public.nouveau_code_classe(p_classe uuid)
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_code text;
  essai int := 0;
begin
  if v_uid is null or not public.est_actif() then
    raise exception 'Réservé aux professeurs connectés.' using errcode = '42501';
  end if;
  if not exists (select 1 from public.classes c where c.id = p_classe and c.proprietaire = v_uid) then
    raise exception 'Classe introuvable.' using errcode = 'P0002';
  end if;
  loop
    essai := essai + 1;
    v_code := public.tirer_code_classe();
    begin
      insert into public.pages_classe (classe_id, proprietaire, code, code_cree_le)
        values (p_classe, v_uid, v_code, now())
        on conflict (classe_id, proprietaire) do update set code = excluded.code, code_cree_le = excluded.code_cree_le;
      return v_code;
    exception when unique_violation then
      -- Code déjà pris par une autre classe (rare) : on en tire un autre.
      if essai >= 20 then
        raise exception 'Impossible de tirer un code libre, réessayez.' using errcode = 'P0001';
      end if;
    end;
  end loop;
end;
$$;
revoke all on function public.nouveau_code_classe(uuid) from public, anon;
grant execute on function public.nouveau_code_classe(uuid) to authenticated;
