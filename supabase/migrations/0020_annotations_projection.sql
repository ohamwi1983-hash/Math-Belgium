-- =================================================================================================
-- Math-Belgium — annotations de projection PAR CLASSE, gardées dans le compte du professeur,
--                et « Cours projetés » publiés sur la page de classe des élèves
-- =================================================================================================
--
-- À coller APRÈS 0019_questions_figees.sql (il suppose 0001 — profils, est_actif —, 0002 — classes —
-- et 0010 — pages de classe à code, compteurs d'essais), dans l'éditeur SQL du projet Supabase
-- (SQL Editor → New query → coller TOUT ce fichier → Run). Idempotent : le relancer ne casse rien et
-- ne perd aucune donnée (`create table if not exists`, contraintes ajoutées si absentes, fonctions
-- `create or replace`, politiques supprimées puis recréées, seau de stockage créé ou remis à ses
-- réglages). Aucune clé secrète, aucun jeton, aucun mot de passe : rien à remplacer.
--
-- Résultat attendu : « Success. No rows returned ». Ensuite :
--   - les annotations d'une projection sont gardées PAR CLASSE (4Gb, 4Ge… ou « Sans classe ») dans le
--     navigateur ET dans le compte du professeur : il les retrouve sur un autre navigateur ;
--   - en quittant une projection faite pour une classe, le site propose « Publier ces annotations sur
--     la page de la 4Gb ? » ; une publication apparaît dans « Cours projetés » de la page de classe des
--     élèves (lecture seule des diapos annotées + PDF).
-- Tant que ce fichier n'est pas exécuté, tout marche comme avant (annotations dans ce navigateur
-- seulement, aucune proposition de publication).
--
-- Décisions du professeur (09/12/2026) :
--   « J'ai plusieurs classes de 4e (4Gb, 4Ge). Si je projette le cours pour la 4Gb et que je fais des
--   annotations, elle sera différente de la projection pour la 4Ge ? » → oui ; « j'aimerais ne pas les
--   perdre si je passe à un autre navigateur » ; publier la projection annotée d'une classe sur sa page
--   (lecture seule ET PDF stocké), seulement avec son accord, jusqu'à ce qu'il la retire.
--
-- Contenu (AUCUNE donnée d'élève : seulement les traits, textes et pages blanches du professeur) :
--   projection_annotations   une ligne par (professeur, chapitre « niveau/slug », classe ou « Sans
--                            classe ») : annotations de TRAVAIL, compressées (gzip + base64, ou JSON si
--                            le navigateur ne compresse pas), ≤ 2 Mo ; `version` +1 à chaque écriture
--                            (posée par la base : un navigateur n'écrase jamais une version qu'il n'a pas
--                            vue — il filtre sur la version lue) ; `maj` = heure du serveur.
--                            Unicité (prof_id, chapitre, classe_cle) où classe_cle = classe_id en texte,
--                            ou '' pour « Sans classe » (colonne générée : NULL ne casse pas l'unicité).
--                            300 lignes au plus par professeur.
--   projection_publications  « Cours projetés » : COPIE FIGÉE des annotations d'une classe au moment de
--                            publier (les annotations de travail continuent d'évoluer sans rien changer
--                            pour les élèves) ; une par (professeur, classe, chapitre, jour) — republier
--                            le même jour remplace ; PDF facultatif dans le seau privé `projections`
--                            (chemin `<prof>/<classe>/<publication>.pdf`, ≤ 15 Mo) et son URL signée ;
--                            200 publications et 250 Mo de PDF au plus par professeur.
--   seau `projections`       Storage PRIVÉ, PDF seulement, 15 Mo par fichier ; le professeur ne lit,
--                            n'écrit et ne supprime que sous SON dossier (`<son id>/…`) ; aucun accès
--                            `anon` (aucune liste possible).
--   lire_cours_projetes(code), lire_cours_projete(code, id)
--                            SECURITY DEFINER, ouvertes à `anon` : MÊMES protections que
--                            `lire_page_classe` (0010) — code normalisé, compte du professeur actif, code
--                            coupé / renouvelé → « inconnu », essais RATÉS comptés dans les MÊMES
--                            compteurs (`essais_page_classe` : 30 par IP hachée / 10 min, 600 pour tout le
--                            site / heure ; au-delà « trop_essais » SANS regarder le code). Elles ne
--                            renvoient QUE les publications de la classe de ce code.
--
-- PDF des élèves : Postgres ne sait pas signer une URL de Storage (il faudrait la clé secrète, jamais
-- dans le site) et une politique `anon` sur le seau permettrait de LISTER tous les fichiers. Donc : le
-- professeur (propriétaire du fichier) crée à la publication une URL signée (365 jours, renouvelée par
-- le site quand il ouvre la page des élèves), gardée dans la ligne ; seules les fonctions ci-dessus la
-- donnent, à qui a le bon code. « Retirer » supprime la ligne ET le fichier : l'URL meurt avec lui.
--
-- RLS : chaque professeur ne lit / n'écrit QUE ses lignes (`prof_id = auth.uid()`), compte actif ;
-- `anon` : rien sur les tables ; l'administrateur ne voit rien de plus. Une classe visée doit être À SOI
-- (clé étrangère composée (classe_id, prof_id) → classes (id, proprietaire), 23503 sinon, sans rien
-- révéler) ; classe supprimée → ses annotations et publications partent (cascade ; les PDF restent dans
-- le seau tant que le professeur ne les retire pas — le site les retire avec la publication).
-- =================================================================================================

-- -------------------------------------------------------------------------------------------------
-- Annotations de travail
-- -------------------------------------------------------------------------------------------------

create table if not exists public.projection_annotations (
  id         uuid primary key default gen_random_uuid(),
  prof_id    uuid not null default auth.uid() references public.profils (id) on delete cascade,
  chapitre   text not null,
  classe_id  uuid,
  classe_cle text generated always as (coalesce(classe_id::text, '')) stored,
  format     text not null default 'gzip-base64',
  donnees    text not null,
  taille     integer not null,
  version    integer not null default 1,
  maj        timestamptz not null default now(),
  cree_le    timestamptz not null default now()
);
comment on table public.projection_annotations is 'Projection : annotations de travail du professeur par chapitre et par classe (ou « Sans classe »), compressées. Aucune donnée d''élève.';
create index if not exists projection_annotations_prof_idx on public.projection_annotations (prof_id);

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'projection_annotations_unique' and conrelid = 'public.projection_annotations'::regclass) then
    alter table public.projection_annotations add constraint projection_annotations_unique unique (prof_id, chapitre, classe_cle);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'projection_annotations_chapitre_valide' and conrelid = 'public.projection_annotations'::regclass) then
    alter table public.projection_annotations add constraint projection_annotations_chapitre_valide check (chapitre ~ '^[a-z0-9][a-z0-9-]{0,19}/[a-z0-9][a-z0-9-]{0,79}$');
  end if;
  if not exists (select 1 from pg_constraint where conname = 'projection_annotations_format_valide' and conrelid = 'public.projection_annotations'::regclass) then
    alter table public.projection_annotations add constraint projection_annotations_format_valide check (format in ('gzip-base64', 'json'));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'projection_annotations_taille_valide' and conrelid = 'public.projection_annotations'::regclass) then
    -- 2 Mo après compression (la ligne entière) : le site refuse proprement au-delà, avec un message.
    alter table public.projection_annotations add constraint projection_annotations_taille_valide
      check (taille between 0 and 2097152 and char_length(donnees) between 1 and 2097152);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'projection_annotations_classe_du_prof' and conrelid = 'public.projection_annotations'::regclass) then
    alter table public.projection_annotations add constraint projection_annotations_classe_du_prof
      foreign key (classe_id, prof_id) references public.classes (id, proprietaire) on delete cascade;
  end if;
end;
$$;

-- Version +1 et heure du serveur à chaque écriture ; propriétaire, chapitre et classe immuables ;
-- 300 lignes au plus par professeur. SECURITY INVOKER : ne touche que la ligne écrite.
create or replace function public.projection_annotations_avant_ecriture()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    new.version := 1;
    new.cree_le := now();
    if (select count(*) from public.projection_annotations a where a.prof_id = new.prof_id) >= 300 then
      raise exception 'Trop d''annotations gardées dans votre compte (300 chapitres et classes au plus).' using errcode = '23514';
    end if;
  else
    new.version := old.version + 1;
    new.prof_id := old.prof_id;
    new.chapitre := old.chapitre;
    new.classe_id := old.classe_id;
    new.cree_le := old.cree_le;
  end if;
  new.maj := now();
  return new;
end;
$$;

drop trigger if exists projection_annotations_avant_ecriture on public.projection_annotations;
create trigger projection_annotations_avant_ecriture before insert or update on public.projection_annotations
  for each row execute function public.projection_annotations_avant_ecriture();

-- -------------------------------------------------------------------------------------------------
-- Publications « Cours projetés » (copies figées)
-- -------------------------------------------------------------------------------------------------

create table if not exists public.projection_publications (
  id          uuid primary key default gen_random_uuid(),
  prof_id     uuid not null default auth.uid() references public.profils (id) on delete cascade,
  classe_id   uuid not null,
  chapitre    text not null,
  titre       text not null default '',
  jour        date not null default ((now() at time zone 'Europe/Brussels')::date),
  choix       jsonb not null default '{}'::jsonb,
  format      text not null default 'gzip-base64',
  donnees     text not null,
  taille      integer not null,
  pdf_chemin  text,
  pdf_taille  integer,
  pdf_url     text,
  pdf_expire  timestamptz,
  publie_le   timestamptz not null default now()
);
comment on table public.projection_publications is 'Cours projetés publiés sur la page de classe : copie figée des annotations du professeur (et PDF facultatif dans le seau privé projections). Aucune donnée d''élève.';
create index if not exists projection_publications_classe_idx on public.projection_publications (classe_id, prof_id, jour desc);

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'projection_publications_unique' and conrelid = 'public.projection_publications'::regclass) then
    alter table public.projection_publications add constraint projection_publications_unique unique (prof_id, classe_id, chapitre, jour);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'projection_publications_chapitre_valide' and conrelid = 'public.projection_publications'::regclass) then
    alter table public.projection_publications add constraint projection_publications_chapitre_valide check (chapitre ~ '^[a-z0-9][a-z0-9-]{0,19}/[a-z0-9][a-z0-9-]{0,79}$');
  end if;
  if not exists (select 1 from pg_constraint where conname = 'projection_publications_valeurs_valides' and conrelid = 'public.projection_publications'::regclass) then
    alter table public.projection_publications add constraint projection_publications_valeurs_valides check (
      char_length(titre) <= 200
      and format in ('gzip-base64', 'json')
      and taille between 0 and 2097152 and char_length(donnees) between 1 and 2097152
      and jsonb_typeof(choix) = 'object' and octet_length(choix::text) <= 8000
      and (pdf_taille is null or pdf_taille between 1 and 15728640)
      and (pdf_url is null or (char_length(pdf_url) <= 2000 and pdf_url ~ '^https://'))
      and (pdf_chemin is null or char_length(pdf_chemin) <= 300));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'projection_publications_classe_du_prof' and conrelid = 'public.projection_publications'::regclass) then
    alter table public.projection_publications add constraint projection_publications_classe_du_prof
      foreign key (classe_id, prof_id) references public.classes (id, proprietaire) on delete cascade;
  end if;
end;
$$;

-- Chemin du PDF imposé (`<prof>/<classe>/<publication>.pdf`), date de publication du serveur, 200
-- publications et 250 Mo de PDF au plus par professeur (offre gratuite : 1 Go de stockage pour tout le
-- projet). SECURITY INVOKER.
create or replace function public.projection_publications_avant_ecriture()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_total bigint;
begin
  if tg_op = 'INSERT' then
    if (select count(*) from public.projection_publications p where p.prof_id = new.prof_id) >= 200 then
      raise exception 'Trop de cours publiés (200 au plus) : retirez-en depuis la page des élèves d''une classe.' using errcode = '23514';
    end if;
  else
    new.prof_id := old.prof_id;
    new.classe_id := old.classe_id;
    new.chapitre := old.chapitre;
    new.jour := old.jour;
  end if;
  if new.pdf_chemin is not null and new.pdf_chemin <> new.prof_id::text || '/' || new.classe_id::text || '/' || new.id::text || '.pdf' then
    raise exception 'Chemin du PDF invalide.' using errcode = '23514';
  end if;
  if coalesce(new.pdf_taille, 0) > 0 then
    select coalesce(sum(p.pdf_taille), 0) into v_total from public.projection_publications p where p.prof_id = new.prof_id and p.id <> new.id;
    if v_total + new.pdf_taille > 262144000 then
      raise exception 'Place des PDF publiés épuisée (250 Mo au plus) : retirez d''anciens cours projetés.' using errcode = '23514';
    end if;
  end if;
  if tg_op = 'INSERT' or new.donnees is distinct from old.donnees then
    new.publie_le := now();
  end if;
  return new;
end;
$$;

drop trigger if exists projection_publications_avant_ecriture on public.projection_publications;
create trigger projection_publications_avant_ecriture before insert or update on public.projection_publications
  for each row execute function public.projection_publications_avant_ecriture();

-- -------------------------------------------------------------------------------------------------
-- Droits et RLS
-- -------------------------------------------------------------------------------------------------

revoke all on public.projection_annotations, public.projection_publications from anon;
revoke all on public.projection_annotations, public.projection_publications from authenticated;
grant select, delete on public.projection_annotations to authenticated;
grant insert (chapitre, classe_id, format, donnees, taille) on public.projection_annotations to authenticated;
grant update (format, donnees, taille) on public.projection_annotations to authenticated;
grant select, delete on public.projection_publications to authenticated;
grant insert (classe_id, chapitre, titre, choix, format, donnees, taille) on public.projection_publications to authenticated;
grant update (titre, choix, format, donnees, taille, pdf_chemin, pdf_taille, pdf_url, pdf_expire) on public.projection_publications to authenticated;

alter table public.projection_annotations enable row level security;
alter table public.projection_publications enable row level security;

drop policy if exists projection_annotations_prof on public.projection_annotations;
create policy projection_annotations_prof on public.projection_annotations for all to authenticated
  using (prof_id = (select auth.uid()) and (select public.est_actif()))
  with check (prof_id = (select auth.uid()) and (select public.est_actif()));

drop policy if exists projection_publications_prof on public.projection_publications;
create policy projection_publications_prof on public.projection_publications for all to authenticated
  using (prof_id = (select auth.uid()) and (select public.est_actif()))
  with check (prof_id = (select auth.uid()) and (select public.est_actif()));

revoke all on function public.projection_annotations_avant_ecriture() from public, anon;
grant execute on function public.projection_annotations_avant_ecriture() to authenticated;
revoke all on function public.projection_publications_avant_ecriture() from public, anon;
grant execute on function public.projection_publications_avant_ecriture() to authenticated;

-- -------------------------------------------------------------------------------------------------
-- Seau Storage privé `projections` (PDF des cours projetés)
-- -------------------------------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('projections', 'projections', false, 15728640, array['application/pdf'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- Le professeur ne voit, n'écrit, ne remplace et ne supprime que sous SON dossier ; `anon` : rien.
drop policy if exists projections_prof_lire on storage.objects;
create policy projections_prof_lire on storage.objects for select to authenticated
  using (bucket_id = 'projections' and (storage.foldername(name))[1] = (select auth.uid())::text and (select public.est_actif()));
drop policy if exists projections_prof_ajouter on storage.objects;
create policy projections_prof_ajouter on storage.objects for insert to authenticated
  with check (bucket_id = 'projections' and (storage.foldername(name))[1] = (select auth.uid())::text and (select public.est_actif()));
drop policy if exists projections_prof_remplacer on storage.objects;
create policy projections_prof_remplacer on storage.objects for update to authenticated
  using (bucket_id = 'projections' and (storage.foldername(name))[1] = (select auth.uid())::text and (select public.est_actif()))
  with check (bucket_id = 'projections' and (storage.foldername(name))[1] = (select auth.uid())::text and (select public.est_actif()));
drop policy if exists projections_prof_supprimer on storage.objects;
create policy projections_prof_supprimer on storage.objects for delete to authenticated
  using (bucket_id = 'projections' and (storage.foldername(name))[1] = (select auth.uid())::text and (select public.est_actif()));

-- -------------------------------------------------------------------------------------------------
-- Lecture par code (élèves sans compte) : mêmes protections que `lire_page_classe` (0010)
-- -------------------------------------------------------------------------------------------------

-- Interne (aucun client ne l'exécute) : code → page de classe, avec la limite d'essais de 0010
-- (mêmes compteurs `essais_page_classe`, même sel, mêmes fenêtres). Renvoie
--   {"statut":"ok","classe_id":…,"proprietaire":…} | {"statut":"inconnu"} | {"statut":"trop_essais","reessayer_dans":s}.
create or replace function public.page_classe_par_code(p_code text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_code text := upper(regexp_replace(coalesce(p_code, ''), '[[:space:]-]', '', 'g'));
  v_entetes json;
  v_ip text;
  v_cle text;
  v_sel text;
  v_essai public.essais_page_classe%rowtype;
  v_page public.pages_classe%rowtype;
  fenetre_ip constant interval := interval '10 minutes';
  max_ip constant int := 30;
  fenetre_globale constant interval := interval '1 hour';
  max_global constant int := 600;
begin
  begin
    v_entetes := nullif(current_setting('request.headers', true), '')::json;
  exception when others then
    v_entetes := null;
  end;
  v_ip := btrim(coalesce(
    nullif(v_entetes ->> 'cf-connecting-ip', ''),
    nullif(split_part(coalesce(v_entetes ->> 'x-forwarded-for', ''), ',', 1), ''),
    nullif(v_entetes ->> 'x-real-ip', ''),
    'inconnue'));
  select s.sel into v_sel from public.page_classe_sel s where s.id = 1;
  v_cle := 'ip:' || md5(coalesce(v_sel, '') || '|' || v_ip);

  select * into v_essai from public.essais_page_classe e where e.cle = v_cle;
  if found and v_essai.debut > now() - fenetre_ip and v_essai.nombre >= max_ip then
    return jsonb_build_object('statut', 'trop_essais', 'reessayer_dans', greatest(1, ceil(extract(epoch from (v_essai.debut + fenetre_ip - now())))::int));
  end if;
  select * into v_essai from public.essais_page_classe e where e.cle = 'global';
  if found and v_essai.debut > now() - fenetre_globale and v_essai.nombre >= max_global then
    return jsonb_build_object('statut', 'trop_essais', 'reessayer_dans', greatest(1, ceil(extract(epoch from (v_essai.debut + fenetre_globale - now())))::int));
  end if;

  if v_code ~ '^[A-HJ-NP-Z2-9]{6}$' then
    select p.* into v_page
      from public.pages_classe p
      join public.profils pr on pr.id = p.proprietaire and pr.actif
      where p.code = v_code;
    if found then
      return jsonb_build_object('statut', 'ok', 'classe_id', v_page.classe_id, 'proprietaire', v_page.proprietaire);
    end if;
  end if;

  insert into public.essais_page_classe as e (cle, debut, nombre) values (v_cle, now(), 1)
    on conflict (cle) do update set
      nombre = case when e.debut <= now() - fenetre_ip then 1 else e.nombre + 1 end,
      debut = case when e.debut <= now() - fenetre_ip then now() else e.debut end;
  insert into public.essais_page_classe as e (cle, debut, nombre) values ('global', now(), 1)
    on conflict (cle) do update set
      nombre = case when e.debut <= now() - fenetre_globale then 1 else e.nombre + 1 end,
      debut = case when e.debut <= now() - fenetre_globale then now() else e.debut end;
  return jsonb_build_object('statut', 'inconnu');
end;
$$;

-- Liste « Cours projetés » d'une classe (plus récent d'abord, 60 au plus) : chapitre, titre, jour,
-- heure de publication, PDF disponible ou non. Jamais les annotations elles-mêmes.
create or replace function public.lire_cours_projetes(p_code text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v jsonb := public.page_classe_par_code(p_code);
  v_classe uuid;
  v_prof uuid;
begin
  if v ->> 'statut' <> 'ok' then
    return v;
  end if;
  v_classe := (v ->> 'classe_id')::uuid;
  v_prof := (v ->> 'proprietaire')::uuid;
  return jsonb_build_object('statut', 'ok', 'cours', (
    select coalesce(jsonb_agg(jsonb_build_object(
        'id', p.id, 'chapitre', p.chapitre, 'titre', p.titre, 'jour', p.jour, 'publie_le', p.publie_le,
        'pdf', (p.pdf_url is not null and coalesce(p.pdf_expire, now()) > now()))
      order by p.jour desc, p.publie_le desc), '[]'::jsonb)
    from (select * from public.projection_publications q
          where q.classe_id = v_classe and q.prof_id = v_prof
          order by q.jour desc, q.publie_le desc limit 60) p));
end;
$$;

-- Un cours projeté (lecture seule) : copie figée des annotations, points et contenus projetés, URL du
-- PDF si elle est encore valable. Id inconnu (ou d'une autre classe) avec un bon code → « absent »
-- (non compté comme essai raté : il faut déjà connaître le code).
create or replace function public.lire_cours_projete(p_code text, p_id text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v jsonb := public.page_classe_par_code(p_code);
  p public.projection_publications%rowtype;
begin
  if v ->> 'statut' <> 'ok' then
    return v;
  end if;
  if coalesce(p_id, '') !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
    return jsonb_build_object('statut', 'absent');
  end if;
  select q.* into p from public.projection_publications q
    where q.id = p_id::uuid and q.classe_id = (v ->> 'classe_id')::uuid and q.prof_id = (v ->> 'proprietaire')::uuid;
  if not found then
    return jsonb_build_object('statut', 'absent');
  end if;
  return jsonb_build_object('statut', 'ok', 'id', p.id, 'chapitre', p.chapitre, 'titre', p.titre, 'jour', p.jour,
    'publie_le', p.publie_le, 'choix', p.choix, 'format', p.format, 'donnees', p.donnees,
    'pdf_url', case when p.pdf_url is not null and coalesce(p.pdf_expire, now()) > now() then p.pdf_url end);
end;
$$;

revoke all on function public.page_classe_par_code(text) from public, anon, authenticated;
revoke all on function public.lire_cours_projetes(text) from public;
grant execute on function public.lire_cours_projetes(text) to anon, authenticated;
revoke all on function public.lire_cours_projete(text, text) from public;
grant execute on function public.lire_cours_projete(text, text) to anon, authenticated;

-- -------------------------------------------------------------------------------------------------
-- Page de classe : toutes les séances de l'année (« Voir les séances précédentes », 09/12/2026)
-- -------------------------------------------------------------------------------------------------
-- La copie publiée garde désormais TOUTES les séances de l'année scolaire (250 au plus, compactes : date,
-- heure si publiée, chapitre, points vus ; mesuré ≈ 60 Ko pour 150 séances). La limite de 0010 (64 Ko)
-- passe à 256 Ko ; mêmes clés seules, mêmes listes. Ce qui n'est JAMAIS publié ne change pas (remarque,
-- objectif, compétences, école : le site ne les met jamais dans la copie). Relancer 0010 ensuite ne
-- rétrécit rien (sa contrainte n'est créée que si elle est absente). Retouché le 11/12/2026 : si 0022 est
-- déjà collée (sa contrainte connaît la clé `ordre`), on ne repose PAS celle-ci (elle retirerait la clé et
-- refuserait les pages déjà publiées avec leur ordre) — sans 0022, comportement inchangé.
do $$
begin
  if not exists (
    select 1 from pg_constraint
     where conname = 'pages_classe_contenu_valide' and conrelid = 'public.pages_classe'::regclass
       and pg_get_constraintdef(oid) like '%ordre%'
  ) then
    alter table public.pages_classe
      drop constraint if exists pages_classe_contenu_valide,
      add constraint pages_classe_contenu_valide check (
        jsonb_typeof(contenu) = 'object'
        and octet_length(contenu::text) <= 256000
        and contenu - array['v', 'interros', 'devoirs', 'seances'] = '{}'::jsonb
        and coalesce(jsonb_typeof(contenu -> 'interros'), 'array') = 'array'
        and coalesce(jsonb_typeof(contenu -> 'devoirs'), 'array') = 'array'
        and coalesce(jsonb_typeof(contenu -> 'seances'), 'array') = 'array'
      );
  end if;
end;
$$;

-- Supabase recharge son cache de schéma à chaque DDL ; on le demande quand même (sans effet ailleurs).
notify pgrst, 'reload schema';
