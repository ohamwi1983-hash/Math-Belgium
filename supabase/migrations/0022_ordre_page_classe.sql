-- =================================================================================================
-- Math-Belgium — « Mon ordre des chapitres » publié avec la page de classe des élèves
-- =================================================================================================
--
-- À coller APRÈS 0021_versions_documents.sql (il suppose 0010 — pages de classe —, 0014 — l'option
-- « pas encore compris », dont `lire_page_classe` est reprise à l'identique — et, de préférence, 0011 et
-- 0020), dans l'éditeur SQL du projet Supabase (SQL Editor → New query → coller TOUT ce fichier → Run).
-- Idempotent : le relancer ne casse rien et ne perd aucune donnée (fonctions `create or replace`,
-- contrainte retirée puis reposée, droits redonnés à l'identique). Aucune clé secrète, aucun jeton, aucun
-- mot de passe : rien à remplacer.
--
-- Résultat attendu : « Success. No rows returned ». Ensuite, ouvrir le carnet (Mes classes) : la page de
-- chaque classe dont le code est actif est republiée toute seule avec l'ordre des chapitres de son année.
-- Tant que ce fichier n'est pas exécuté, tout marche comme avant : le carnet publie la page SANS l'ordre
-- (la base refuse la clé, le site republie aussitôt sans elle) et les élèves voient l'ordre du site.
--
-- Décision du professeur (11/12/2026, « votre ordre + vos numéros ») : quand il a rangé les chapitres d'une
-- année (« Mon ordre des chapitres », 0011), le site les montre dans SON ordre, numérotés 1, 2, 3… (titres
-- seuls s'il a coché « Ne pas numéroter mes documents ») — pour lui quand il est connecté, et pour l'ÉLÈVE
-- qui a entré le code de sa classe (accueil, M'entraîner, Ma progression, plan de révision, page de
-- chapitre, recherche ; seulement pour l'année de la classe). L'élève n'a pas de compte : l'ordre lui
-- arrive avec la page de classe et reste sur son appareil.
--
-- Contenu (AUCUNE donnée d'élève : des identifiants de chapitres du site) :
--   pages_classe.contenu  + clé `ordre` facultative : { "niveau": "4e", "chapitres": [slugs…],
--                           "numeroter": true } — niveau au format d'un niveau du site, 1 à 40 identifiants
--                           de chapitres distincts, booléen ; rien d'autre (fonction
--                           `ordre_page_classe_valide`). Contrainte `pages_classe_contenu_valide` reposée
--                           avec cette clé en plus (mêmes clés qu'avant, mêmes listes, 256 Ko comme 0020).
--   lire_page_classe      reprise de 0014 À L'IDENTIQUE (limites d'essais, interrupteurs, « pas encore
--                           compris ») + `ordre` quand la copie en porte un valide : toujours renvoyé (ce
--                           n'est pas une rubrique : aucun interrupteur ne le coupe, il ne dit rien des
--                           élèves).
--
-- À savoir : recoller 0014 (ou 0010) APRÈS ce fichier remet LEUR version de `lire_page_classe` (sans
-- `ordre` : les élèves reverraient l'ordre du site) — recoller alors 0022. Recoller 0020 après ce fichier ne
-- retire plus la clé (0020 ne repose sa contrainte que si elle ne connaît pas encore `ordre`). Après 0023 : ce fichier ne
-- repose plus la contrainte (elle connaît `points`), mais sa `lire_page_classe` n'a pas `points` — recoller alors 0023.
-- =================================================================================================

do $$
begin
  if to_regclass('public.pages_classe') is null then
    raise exception 'Collez d''abord 0010_page_classe.sql (table pages_classe absente).' using errcode = 'P0001';
  end if;
  if not exists (
    select 1 from information_schema.columns
     where table_schema = 'public' and table_name = 'pages_classe' and column_name = 'recevoir_pas_compris'
  ) then
    raise exception 'Collez d''abord 0014_pas_compris.sql (colonne recevoir_pas_compris absente).' using errcode = 'P0001';
  end if;
end;
$$;

-- -------------------------------------------------------------------------------------------------
-- Validité de l'ordre publié (pure, sans accès aux tables)
-- -------------------------------------------------------------------------------------------------
-- NULL (pas d'ordre) accepté ; sinon un objet aux trois clés exactement : `niveau` (texte au format d'un
-- niveau), `chapitres` (tableau de 1 à 40 textes au format d'un identifiant de chapitre, sans doublon),
-- `numeroter` (booléen). Le `case` évalue les conditions dans l'ordre : `jsonb_array_elements` ne voit
-- jamais autre chose qu'un tableau.
create or replace function public.ordre_page_classe_valide(j jsonb)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select case
           when j is null then true
           when jsonb_typeof(j) <> 'object' then false
           when (select count(*) from jsonb_object_keys(j)) <> 3 then false
           when not (j ? 'niveau' and j ? 'chapitres' and j ? 'numeroter') then false
           when jsonb_typeof(j -> 'niveau') <> 'string' or (j ->> 'niveau') !~ '^[a-z0-9][a-z0-9-]{0,19}$' then false
           when jsonb_typeof(j -> 'numeroter') <> 'boolean' then false
           when jsonb_typeof(j -> 'chapitres') <> 'array' then false
           when jsonb_array_length(j -> 'chapitres') not between 1 and 40 then false
           when exists (select 1 from jsonb_array_elements(j -> 'chapitres') x where jsonb_typeof(x) <> 'string') then false
           when exists (select 1 from jsonb_array_elements_text(j -> 'chapitres') s where s !~ '^[a-z0-9][a-z0-9-]{0,79}$') then false
           else (select count(distinct s) from jsonb_array_elements_text(j -> 'chapitres') s) = jsonb_array_length(j -> 'chapitres')
         end;
$$;

-- Une contrainte appelle la fonction avec les droits de celui qui écrit (le professeur connecté).
revoke all on function public.ordre_page_classe_valide(jsonb) from public, anon;
grant execute on function public.ordre_page_classe_valide(jsonb) to authenticated;

-- -------------------------------------------------------------------------------------------------
-- Contrainte du contenu : la clé `ordre` en plus (le reste comme 0020)
-- -------------------------------------------------------------------------------------------------
-- Retouche (12/12/2026) : reposée seulement si la contrainte en place ne connaît pas encore `points` (0023) — relancer
-- 0022 après 0023 ne retire donc pas la clé (sinon les pages déjà publiées avec leur ordre des points seraient refusées).
do $$
begin
  if not exists (
    select 1 from pg_constraint
     where conname = 'pages_classe_contenu_valide' and conrelid = 'public.pages_classe'::regclass
       and pg_get_constraintdef(oid) like '%ordre_points_valide%'
  ) then
    alter table public.pages_classe
      drop constraint if exists pages_classe_contenu_valide,
      add constraint pages_classe_contenu_valide check (
        jsonb_typeof(contenu) = 'object'
        and octet_length(contenu::text) <= 256000
        and contenu - array['v', 'interros', 'devoirs', 'seances', 'ordre'] = '{}'::jsonb
        and coalesce(jsonb_typeof(contenu -> 'interros'), 'array') = 'array'
        and coalesce(jsonb_typeof(contenu -> 'devoirs'), 'array') = 'array'
        and coalesce(jsonb_typeof(contenu -> 'seances'), 'array') = 'array'
        and public.ordre_page_classe_valide(contenu -> 'ordre')
      );
  end if;
end;
$$;

-- -------------------------------------------------------------------------------------------------
-- `lire_page_classe` (0014) redéfinie : ajoute `ordre` quand la copie en porte un (seul changement).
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

-- La SEULE porte d'entrée des élèves (droits de 0010 / 0014, à l'identique).
revoke all on function public.lire_page_classe(text) from public;
grant execute on function public.lire_page_classe(text) to anon, authenticated;

-- Supabase recharge son cache de schéma à chaque DDL ; on le demande quand même (sans effet ailleurs).
notify pgrst, 'reload schema';
