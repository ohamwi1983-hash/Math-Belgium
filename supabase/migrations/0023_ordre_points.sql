-- =================================================================================================
-- Math-Belgium — « Mon ordre des points » (ordre et masquage des points d'un chapitre par le professeur)
-- =================================================================================================
--
-- À coller APRÈS 0022_ordre_page_classe.sql (il suppose 0011 — `carnet_reglages.ordre_chapitres` — et 0022 — l'ordre des
-- chapitres publié avec la page de classe, dont `lire_page_classe` est reprise à l'identique ; il s'arrête avec un message
-- clair sinon), dans l'éditeur SQL du projet Supabase (SQL Editor → New query → coller TOUT ce fichier → Run). Idempotent :
-- le relancer ne casse rien et ne perd aucune donnée (colonne `add column if not exists`, fonctions `create or replace`,
-- contraintes reposées, droits redonnés à l'identique). Aucune clé secrète, aucun jeton, aucun mot de passe : rien à
-- remplacer.
--
-- Résultat attendu : « Success. No rows returned ». Ensuite, recharger /profil → « Mon ordre des chapitres » → « Ordre des
-- points » d'un chapitre. Tant que ce fichier n'est pas exécuté, tout marche comme avant : la carte dit « Appliquez la
-- migration 0023… », le site garde l'ordre des points du site, le carnet publie la page de classe SANS l'ordre des points
-- (la base refuse la clé, le site republie aussitôt sans elle).
--
-- Décision du professeur (12/12/2026) : comme pour l'ordre des chapitres, il range les POINTS d'un chapitre dans l'ordre
-- où il les donne, et peut MASQUER un point qu'il ne voit pas en classe. Chaque point GARDE son numéro du site (« Point 5 »
-- reste « Point 5 » : ≈ 1 400 renvois écrits dans le cours et les générateurs). La projection, la page du chapitre (pour
-- lui quand il est connecté, et pour l'ÉLÈVE qui a entré le code de sa classe — les points masqués disparaissent pour
-- l'élève) et ses outils suivent cet ordre. Le visiteur sans compte ni code : rien ne change.
--
-- Contenu (AUCUNE donnée d'élève : des identifiants de chapitres et de points du site) :
--   carnet_reglages  + ordre_points jsonb : NULL = aucun réglage ; sinon un objet { "4e/slug": { "ordre": [ids de
--                      sections], "masques": [ids] }, … } — clé « niveau/slug » (au plus 120 chapitres), `ordre` = 1 à 40
--                      identifiants distincts (« A-Z a-z 0-9 _ - », 80 caractères au plus, les `section.id` du site),
--                      `masques` (facultatif) = identifiants distincts pris dans `ordre`, MOINS que `ordre` (au moins un
--                      point reste visible) ; contrainte `carnet_reglages_ordre_points_valide` (fonction
--                      `ordre_points_valide`). Un point absent de `ordre` (ajouté au site plus tard) vient à la fin.
--   pages_classe.contenu  + clé `points` facultative : même forme, limitée aux chapitres de l'année de la classe ;
--                      contrainte `pages_classe_contenu_valide` reposée avec cette clé en plus (le reste comme 0022).
--   lire_page_classe reprise de 0022 À L'IDENTIQUE + `points` quand la copie en porte un valide (pas une rubrique :
--                      aucun interrupteur ne le coupe, il ne dit rien des élèves).
--   RLS              inchangé : les politiques de 0002 couvrent toutes les colonnes de `carnet_reglages` (le sien, compte
--                    actif ; `anon` rien ; l'administrateur ne voit rien).
--
-- À savoir : recoller 0022 (ou 0014, ou 0010) APRÈS ce fichier remet LEUR `lire_page_classe` (sans `points` : les élèves
-- reverraient l'ordre des points du site) — recoller alors 0023. Recoller 0022 ou 0020 après ce fichier ne retire plus la
-- clé de la contrainte (elles ne la reposent que si elle ne connaît pas encore `ordre` / `points`).
-- =================================================================================================

do $$
begin
  if to_regclass('public.carnet_reglages') is null or not exists (
    select 1 from information_schema.columns
     where table_schema = 'public' and table_name = 'carnet_reglages' and column_name = 'ordre_chapitres'
  ) then
    raise exception 'Collez d''abord 0011_ordre_chapitres.sql (colonne carnet_reglages.ordre_chapitres absente).' using errcode = 'P0001';
  end if;
  if to_regclass('public.pages_classe') is null or to_regprocedure('public.ordre_page_classe_valide(jsonb)') is null then
    raise exception 'Collez d''abord 0022_ordre_page_classe.sql (fonction ordre_page_classe_valide absente).' using errcode = 'P0001';
  end if;
end;
$$;

-- -------------------------------------------------------------------------------------------------
-- Validité de l'ordre des points (pure, sans accès aux tables)
-- -------------------------------------------------------------------------------------------------
-- NULL accepté ; sinon un objet d'au plus 120 clés « niveau/slug », chaque valeur un objet aux clés `ordre` (obligatoire)
-- et `masques` (facultative) : `ordre` = tableau de 1 à 40 textes au format d'un identifiant de point, sans doublon ;
-- `masques` = tableau de textes du même format, sans doublon, tous dans `ordre`, et moins nombreux que `ordre`. Le `case`
-- évalue les conditions dans l'ordre : `jsonb_each` / `jsonb_array_elements` ne voient jamais autre chose qu'un objet /
-- des tableaux.
create or replace function public.ordre_points_valide(j jsonb)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select case
           when j is null then true
           when jsonb_typeof(j) <> 'object' then false
           when (select count(*) from jsonb_object_keys(j)) > 120 then false
           when exists (
             select 1 from jsonb_each(j) e
              where e.key !~ '^[a-z0-9][a-z0-9-]{0,19}/[a-z0-9][a-z0-9-]{0,79}$'
                 or jsonb_typeof(e.value) <> 'object'
           ) then false
           when exists (
             select 1 from jsonb_each(j) e
              where (e.value - array['ordre', 'masques']) <> '{}'::jsonb
                 or not (e.value ? 'ordre')
                 or jsonb_typeof(e.value -> 'ordre') <> 'array'
                 or (e.value ? 'masques' and jsonb_typeof(e.value -> 'masques') <> 'array')
           ) then false
           when exists (
             select 1 from jsonb_each(j) e
              where jsonb_array_length(e.value -> 'ordre') not between 1 and 40
                 or jsonb_array_length(coalesce(e.value -> 'masques', '[]'::jsonb)) >= jsonb_array_length(e.value -> 'ordre')
           ) then false
           when exists (
             select 1 from jsonb_each(j) e, jsonb_array_elements((e.value -> 'ordre') || coalesce(e.value -> 'masques', '[]'::jsonb)) x
              where jsonb_typeof(x) <> 'string'
           ) then false
           when exists (
             select 1 from jsonb_each(j) e, jsonb_array_elements_text((e.value -> 'ordre') || coalesce(e.value -> 'masques', '[]'::jsonb)) s
              where s !~ '^[A-Za-z0-9_-]{1,80}$'
           ) then false
           when exists (
             select 1 from jsonb_each(j) e
              where (select count(distinct s) from jsonb_array_elements_text(e.value -> 'ordre') s) <> jsonb_array_length(e.value -> 'ordre')
                 or (select count(distinct s) from jsonb_array_elements_text(coalesce(e.value -> 'masques', '[]'::jsonb)) s)
                    <> jsonb_array_length(coalesce(e.value -> 'masques', '[]'::jsonb))
           ) then false
           else not exists (
             select 1 from jsonb_each(j) e, jsonb_array_elements_text(coalesce(e.value -> 'masques', '[]'::jsonb)) m
              where not ((e.value -> 'ordre') ? m)
           )
         end;
$$;

-- Une contrainte appelle la fonction avec les droits de celui qui écrit (le professeur connecté).
revoke all on function public.ordre_points_valide(jsonb) from public, anon;
grant execute on function public.ordre_points_valide(jsonb) to authenticated;

-- -------------------------------------------------------------------------------------------------
-- Colonne du professeur
-- -------------------------------------------------------------------------------------------------

alter table public.carnet_reglages add column if not exists ordre_points jsonb;

do $$
begin
  if not exists (
    select 1 from pg_constraint
     where conname = 'carnet_reglages_ordre_points_valide' and conrelid = 'public.carnet_reglages'::regclass
  ) then
    alter table public.carnet_reglages add constraint carnet_reglages_ordre_points_valide
      check (public.ordre_points_valide(ordre_points));
  end if;
end;
$$;

comment on column public.carnet_reglages.ordre_points is
  'Mon ordre des points : { "niveau/slug": { ordre: [ids de points], masques: [ids] } } ; NULL ou chapitre absent = ordre du site, tous les points.';

-- Droits et RLS : ceux de 0002 (aucun changement ; rappelés comme dans 0011).
revoke all on public.carnet_reglages from anon;
grant select, insert, update, delete on public.carnet_reglages to authenticated;
alter table public.carnet_reglages enable row level security;

-- -------------------------------------------------------------------------------------------------
-- Contrainte du contenu de la page de classe : la clé `points` en plus (le reste comme 0022)
-- -------------------------------------------------------------------------------------------------
alter table public.pages_classe
  drop constraint if exists pages_classe_contenu_valide,
  add constraint pages_classe_contenu_valide check (
    jsonb_typeof(contenu) = 'object'
    and octet_length(contenu::text) <= 256000
    and contenu - array['v', 'interros', 'devoirs', 'seances', 'ordre', 'points'] = '{}'::jsonb
    and coalesce(jsonb_typeof(contenu -> 'interros'), 'array') = 'array'
    and coalesce(jsonb_typeof(contenu -> 'devoirs'), 'array') = 'array'
    and coalesce(jsonb_typeof(contenu -> 'seances'), 'array') = 'array'
    and public.ordre_page_classe_valide(contenu -> 'ordre')
    and public.ordre_points_valide(contenu -> 'points')
  );

-- -------------------------------------------------------------------------------------------------
-- `lire_page_classe` (0022) redéfinie : ajoute `points` quand la copie en porte un (seul changement).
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
      -- 0022 : « Mon ordre des chapitres » de l'année de la classe (pas une rubrique : toujours renvoyé s'il existe).
      if v_page.contenu ? 'ordre' and public.ordre_page_classe_valide(v_page.contenu -> 'ordre') and jsonb_typeof(v_page.contenu -> 'ordre') = 'object' then
        v_res := v_res || jsonb_build_object('ordre', v_page.contenu -> 'ordre');
      end if;
      -- 0023 : « Mon ordre des points » des chapitres de l'année de la classe (pas une rubrique : toujours renvoyé s'il existe).
      if v_page.contenu ? 'points' and jsonb_typeof(v_page.contenu -> 'points') = 'object' and public.ordre_points_valide(v_page.contenu -> 'points') then
        v_res := v_res || jsonb_build_object('points', v_page.contenu -> 'points');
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

-- La SEULE porte d'entrée des élèves (droits de 0010 / 0014 / 0022, à l'identique).
revoke all on function public.lire_page_classe(text) from public;
grant execute on function public.lire_page_classe(text) to anon, authenticated;

-- Supabase recharge son cache de schéma à chaque DDL ; on le demande quand même (sans effet ailleurs).
notify pgrst, 'reload schema';
