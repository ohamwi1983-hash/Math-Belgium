-- =================================================================================================
-- Math-Belgium — « pas encore compris » : les élèves préviennent le professeur, SANS NOM (option par classe)
-- =================================================================================================
--
-- À coller APRÈS 0013_evaluation_competences.sql (il suppose 0001, 0002 et 0010 déjà exécutés : profils,
-- classes, est_actif, pages_classe, essais_page_classe, page_classe_sel), dans l'éditeur SQL du projet
-- Supabase (SQL Editor → New query → coller TOUT ce fichier → Run). Idempotent : le relancer ne casse rien
-- et ne perd aucune donnée (colonne `add column if not exists`, table `create table if not exists`,
-- contraintes ajoutées seulement si absentes, fonctions `create or replace`, politiques recréées). Aucune
-- clé secrète, aucun jeton, aucun mot de passe : rien à remplacer.
--
-- Résultat attendu : « Success. No rows returned ». Recharger /carnet → une classe → « Page des élèves » →
-- « Recevoir les « pas encore compris » de cette classe » (désactivé d'office). Tant que ce fichier n'est pas
-- exécuté, tout marche comme avant : l'interrupteur, le bouton des élèves et la carte « Ce qui coince » restent
-- cachés, sans erreur.
--
-- ATTENTION : ce fichier REDÉFINIT `lire_page_classe` (0010) pour y ajouter `pas_compris: true` quand l'option
-- est active. Si 0010 est recollé plus tard, recoller ce fichier ensuite (sinon le bouton des élèves disparaît :
-- rien d'autre ne casse).
--
-- Décisions du professeur (29/11/2026, planche 5 « Option : vous prévenir, sans nom ») :
--   - côté élève, tout ce qui concerne « Je n'ai pas compris ce point » reste SUR L'APPAREIL ; cette option
--     s'en écarte SEULEMENT sur demande de l'élève : bouton « Prévenir sans mon nom », jamais coché d'office,
--     une fois par point et par appareil ;
--   - elle ne fonctionne que si le professeur l'active pour la classe ET si l'élève a entré le code de classe ;
--   - ENVOYÉ : le code de la classe, le chapitre et le point, la réponse choisie (mot / exemple / avant / ne sait
--     pas), le jour (posé par la base) ;
--   - JAMAIS envoyé : le nom, un identifiant de l'élève ou de l'appareil, la question écrite, les résultats aux
--     exercices, la progression ;
--   - le professeur voit un compte par point et par classe sur 14 jours, jamais un nom ; signalements effacés
--     après 30 jours ; nombre de signalements limité par code et par jour.
--
-- Contenu (AUCUNE donnée d'élève) :
--   pages_classe              + recevoir_pas_compris (faux par défaut) : réglage de la classe, écrit par le
--                             professeur (droit de colonne), lu par `lire_page_classe` et `signaler_pas_compris`.
--   pas_compris_signalements  un signalement = classe (par le code), chapitre (« niveau/slug »), point (id de
--                             section), réponse, jour. Pas d'heure, pas d'adresse, pas d'identifiant. Lecture :
--                             le professeur propriétaire seulement (RLS, compte actif). Aucune écriture client :
--                             seule `signaler_pas_compris` (SECURITY DEFINER) insère.
--
-- Limites (méthode) :
--   - par classe (donc par code) et par jour : au plus 200 signalements (une classe de 30 élèves qui signale
--     plusieurs points ne l'atteint pas ; un script qui tourne en boucle est arrêté là) ;
--   - un code mal formé, inconnu, coupé, d'un compte désactivé, ou d'une classe qui n'a pas activé l'option :
--     la fonction ne fait RIEN et répond exactement pareil (rien à deviner : elle ne dit jamais si un code
--     existe) ; elle ne lit donc jamais d'autre donnée et ne peut pas servir à deviner les codes ;
--   - une limite honnête : sans identifiant, un élève qui vide son navigateur peut signaler deux fois le même
--     point ; les comptes sont des indications, pas des mesures exactes.
-- =================================================================================================

alter table public.pages_classe add column if not exists recevoir_pas_compris boolean not null default false;
comment on column public.pages_classe.recevoir_pas_compris is 'Le professeur reçoit les « pas encore compris » de cette classe (signalements sans nom). Désactivé d''office.';

create table if not exists public.pas_compris_signalements (
  id            bigint generated always as identity primary key,
  classe_id     uuid not null,
  proprietaire  uuid not null references public.profils (id) on delete cascade,
  chapitre      text not null,
  section       text not null,
  reponse       text,
  jour          date not null default ((now() at time zone 'Europe/Brussels')::date)
);
comment on table public.pas_compris_signalements is 'Signalements « pas encore compris » des élèves (sans nom ni identifiant) : classe, chapitre, point, réponse, jour. Effacés après 30 jours.';

do $$
begin
  -- Le signalement vise une classe du professeur (clé étrangère composée, comme pages_classe) ; classe ou
  -- compte supprimés → signalements supprimés.
  if not exists (select 1 from pg_constraint where conname = 'pas_compris_classe_du_proprietaire' and conrelid = 'public.pas_compris_signalements'::regclass) then
    alter table public.pas_compris_signalements add constraint pas_compris_classe_du_proprietaire
      foreign key (classe_id, proprietaire) references public.classes (id, proprietaire) on delete cascade;
  end if;
  if not exists (select 1 from pg_constraint where conname = 'pas_compris_chapitre_format' and conrelid = 'public.pas_compris_signalements'::regclass) then
    alter table public.pas_compris_signalements add constraint pas_compris_chapitre_format
      check (chapitre ~ '^[a-z0-9-]{1,20}/[a-z0-9-]{1,80}$');
  end if;
  if not exists (select 1 from pg_constraint where conname = 'pas_compris_section_format' and conrelid = 'public.pas_compris_signalements'::regclass) then
    alter table public.pas_compris_signalements add constraint pas_compris_section_format
      check (section ~ '^[A-Za-z0-9_.-]{1,80}$');
  end if;
  if not exists (select 1 from pg_constraint where conname = 'pas_compris_reponse_valide' and conrelid = 'public.pas_compris_signalements'::regclass) then
    alter table public.pas_compris_signalements add constraint pas_compris_reponse_valide
      check (reponse is null or reponse in ('mot', 'exemple', 'avant', 'sais-pas'));
  end if;
end;
$$;

create index if not exists pas_compris_signalements_classe_jour on public.pas_compris_signalements (proprietaire, classe_id, jour);
create index if not exists pas_compris_signalements_jour on public.pas_compris_signalements (jour);

-- -------------------------------------------------------------------------------------------------
-- Élève (anon) : « Prévenir sans mon nom »
-- -------------------------------------------------------------------------------------------------
-- Ne renvoie RIEN (void), quel que soit le cas : code inconnu, option désactivée, limite atteinte, données mal
-- formées → aucune ligne, même réponse. Efface au passage les signalements de plus de 30 jours.
create or replace function public.signaler_pas_compris(p_code text, p_chapitre text, p_section text, p_reponse text default null)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_code text := upper(regexp_replace(coalesce(p_code, ''), '[[:space:]-]', '', 'g'));
  v_page public.pages_classe%rowtype;
  v_jour date := (now() at time zone 'Europe/Brussels')::date;
  v_nombre int;
  max_par_jour constant int := 200;
begin
  delete from public.pas_compris_signalements s where s.jour < v_jour - 30;

  if v_code !~ '^[A-HJ-NP-Z2-9]{6}$'
     or coalesce(p_chapitre, '') !~ '^[a-z0-9-]{1,20}/[a-z0-9-]{1,80}$'
     or coalesce(p_section, '') !~ '^[A-Za-z0-9_.-]{1,80}$'
     or (p_reponse is not null and p_reponse not in ('mot', 'exemple', 'avant', 'sais-pas')) then
    return;
  end if;

  select p.* into v_page
    from public.pages_classe p
    join public.profils pr on pr.id = p.proprietaire and pr.actif
    where p.code = v_code and p.recevoir_pas_compris;
  if not found then
    return;
  end if;

  select count(*) into v_nombre
    from public.pas_compris_signalements s
    where s.proprietaire = v_page.proprietaire and s.classe_id = v_page.classe_id and s.jour = v_jour;
  if v_nombre >= max_par_jour then
    return;
  end if;

  insert into public.pas_compris_signalements (classe_id, proprietaire, chapitre, section, reponse, jour)
    values (v_page.classe_id, v_page.proprietaire, p_chapitre, p_section, p_reponse, v_jour);
end;
$$;

-- -------------------------------------------------------------------------------------------------
-- Professeur : lecture des signalements de SES classes (14 derniers jours affichés par le site)
-- -------------------------------------------------------------------------------------------------
-- Résumé par classe, chapitre, point et réponse (le site peut aussi lire la table, RLS « le sien »). Efface au
-- passage les signalements de plus de 30 jours.
create or replace function public.lire_pas_compris(p_jours int default 14)
returns table (classe_id uuid, chapitre text, section text, reponse text, nombre bigint)
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null or not public.est_actif() then
    raise exception 'compte inactif' using errcode = '42501';
  end if;
  delete from public.pas_compris_signalements s where s.jour < (now() at time zone 'Europe/Brussels')::date - 30;
  return query
    select s.classe_id, s.chapitre, s.section, s.reponse, count(*)
      from public.pas_compris_signalements s
      where s.proprietaire = auth.uid()
        and s.jour >= (now() at time zone 'Europe/Brussels')::date - greatest(1, least(coalesce(p_jours, 14), 30))
      group by s.classe_id, s.chapitre, s.section, s.reponse;
end;
$$;

-- -------------------------------------------------------------------------------------------------
-- `lire_page_classe` (0010) redéfinie : ajoute `pas_compris: true` quand l'option est active (seul changement).
-- -------------------------------------------------------------------------------------------------
create or replace function public.lire_page_classe(p_code text)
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
  v_classe text;
  v_nom text;
  v_aujourdhui text := to_char((now() at time zone 'Europe/Brussels')::date, 'YYYY-MM-DD');
  v_res jsonb;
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

  if random() < 0.02 then
    delete from public.essais_page_classe e where e.debut < now() - interval '1 day';
  end if;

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
      select c.nom into v_classe from public.classes c where c.id = v_page.classe_id;
      v_res := jsonb_build_object('statut', 'ok', 'classe', v_classe, 'mis_a_jour', v_page.publie_le);
      if v_page.publier_nom then
        select pr.nom_affiche into v_nom from public.profils pr where pr.id = v_page.proprietaire;
        v_res := v_res || jsonb_build_object('professeur', v_nom);
      end if;
      if v_page.publier_interros then
        v_res := v_res || jsonb_build_object('interros', (
          select coalesce(jsonb_agg(case when v_page.publier_heure then e else e - 'heure' end order by n), '[]'::jsonb)
          from jsonb_array_elements(coalesce(v_page.contenu -> 'interros', '[]'::jsonb)) with ordinality as t(e, n)
          where jsonb_typeof(e) = 'object' and coalesce(e ->> 'date', '') >= v_aujourdhui));
      end if;
      if v_page.publier_devoirs then
        v_res := v_res || jsonb_build_object('devoirs', (
          select coalesce(jsonb_agg(e order by n), '[]'::jsonb)
          from jsonb_array_elements(coalesce(v_page.contenu -> 'devoirs', '[]'::jsonb)) with ordinality as t(e, n)
          where jsonb_typeof(e) = 'object' and (e ->> 'pour' is null or e ->> 'pour' >= v_aujourdhui)));
      end if;
      if v_page.publier_matiere then
        v_res := v_res || jsonb_build_object('seances', (
          select coalesce(jsonb_agg(case when v_page.publier_heure then e else e - 'heure' end order by n), '[]'::jsonb)
          from jsonb_array_elements(coalesce(v_page.contenu -> 'seances', '[]'::jsonb)) with ordinality as t(e, n)
          where jsonb_typeof(e) = 'object'));
      end if;
      -- 0014 : l'option « pas encore compris » (le bouton des élèves n'apparaît que dans ce cas).
      if v_page.recevoir_pas_compris then
        v_res := v_res || jsonb_build_object('pas_compris', true);
      end if;
      return v_res;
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

-- -------------------------------------------------------------------------------------------------
-- Droits et RLS
-- -------------------------------------------------------------------------------------------------

-- Le réglage : le professeur l'écrit (droit de COLONNE, comme les autres interrupteurs de 0010).
grant insert (recevoir_pas_compris) on public.pages_classe to authenticated;
grant update (recevoir_pas_compris) on public.pages_classe to authenticated;

-- Signalements : anon RIEN ; le professeur LIT les siens (compte actif), n'écrit rien (seule la fonction insère).
revoke all on public.pas_compris_signalements from anon;
revoke all on public.pas_compris_signalements from authenticated;
grant select on public.pas_compris_signalements to authenticated;
alter table public.pas_compris_signalements enable row level security;
drop policy if exists pas_compris_lecture_proprietaire on public.pas_compris_signalements;
create policy pas_compris_lecture_proprietaire on public.pas_compris_signalements for select to authenticated
  using (proprietaire = (select auth.uid()) and (select public.est_actif()));

revoke all on function public.signaler_pas_compris(text, text, text, text) from public;
grant execute on function public.signaler_pas_compris(text, text, text, text) to anon, authenticated;
revoke all on function public.lire_pas_compris(int) from public, anon;
grant execute on function public.lire_pas_compris(int) to authenticated;
revoke all on function public.lire_page_classe(text) from public;
grant execute on function public.lire_page_classe(text) to anon, authenticated;

notify pgrst, 'reload schema';
