-- =================================================================================================
-- Math-Belgium — « Exercices en ligne » : mode montré d'office aux élèves d'une classe (Pas à pas ⁄ Énoncé complet)
-- =================================================================================================
--
-- FACULTATIF. À coller APRÈS 0023_ordre_points.sql (il suppose 0010 — pages de classe —, 0014 — colonne
-- `recevoir_pas_compris` — et 0023 — `ordre_points_valide` ; il s'arrête avec un message clair sinon), dans l'éditeur SQL
-- du projet Supabase (SQL Editor → New query → coller TOUT ce fichier → Run). Idempotent : le relancer ne casse rien et ne
-- perd aucune donnée (colonne `add column if not exists`, contrainte ajoutée si absente, fonction `create or replace`,
-- droits redonnés à l'identique). Aucune clé secrète, aucun jeton, aucun mot de passe : rien à remplacer.
--
-- Résultat attendu : « Success. No rows returned ». Ensuite : /carnet → une classe → « Page des élèves » → « Exercices en
-- ligne : façon montrée d'office » (Pas à pas ⁄ Énoncé complet). Tant que ce fichier n'est pas exécuté, TOUT marche comme
-- avant : le réglage est affiché désactivé avec cette marche à suivre, les élèves voient « Pas à pas » (ou leur propre
-- choix), l'interrupteur des générateurs fonctionne sur chaque appareil.
--
-- Décision du professeur (17/12/2026, maquette 3, volet 3 « Mode par défaut de la classe ») : dans les générateurs, un
-- interrupteur « Pas à pas ⁄ Énoncé complet » ; le professeur choisit, pour sa page de classe, le mode montré D'OFFICE à
-- ses élèves ; l'élève qui a entré le code de la classe le reçoit tant qu'il n'a pas choisi lui-même (il peut toujours
-- changer sur son appareil). AUCUNE donnée d'élève : ni le choix de l'élève, ni ce qu'il fait ne remonte.
--
-- Contenu :
--   pages_classe.mode_exercices  text, NULL = « Pas à pas » (réglage du site) ; sinon 'pas-a-pas' ou 'enonce-complet'
--                                (contrainte `pages_classe_mode_exercices_valide`). Écrit par le professeur (droits de
--                                colonne insert / update, comme `recevoir_pas_compris` de 0014) ; RLS de 0010 inchangé (la
--                                sienne, compte actif ; `anon` rien ; l'administrateur ne voit rien de plus).
--   lire_page_classe             reprise de 0023 À L'IDENTIQUE + `mode_exercices` quand il est réglé (pas une rubrique :
--                                aucun interrupteur ne le coupe ; il ne dit rien des élèves).
--
-- À savoir : recoller 0010, 0014, 0020, 0022 ou 0023 APRÈS ce fichier remet LEUR `lire_page_classe` (sans le mode : les
-- élèves reverraient « Pas à pas » d'office) — et recoller 0010 retire aussi les droits de colonne : recoller alors 0026.
-- Une autre migration qui redéfinirait `lire_page_classe` après celle-ci doit reprendre le bloc « 0026 » de la fonction.
-- =================================================================================================

do $$
begin
  if not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'pages_classe' and column_name = 'recevoir_pas_compris') then
    raise exception 'Collez d''abord 0010_page_classe.sql et 0014_pas_compris.sql (page de classe, « pas encore compris »), puis ce fichier.';
  end if;
  if to_regprocedure('public.ordre_points_valide(jsonb)') is null then
    raise exception 'Collez d''abord 0022_ordre_page_classe.sql puis 0023_ordre_points.sql, puis ce fichier.';
  end if;
end;
$$;

-- -------------------------------------------------------------------------------------------------
-- Colonne du professeur
-- -------------------------------------------------------------------------------------------------

alter table public.pages_classe add column if not exists mode_exercices text;

do $$
begin
  if not exists (
    select 1 from pg_constraint
     where conname = 'pages_classe_mode_exercices_valide' and conrelid = 'public.pages_classe'::regclass
  ) then
    alter table public.pages_classe add constraint pages_classe_mode_exercices_valide
      check (mode_exercices is null or mode_exercices in ('pas-a-pas', 'enonce-complet'));
  end if;
end;
$$;

comment on column public.pages_classe.mode_exercices is
  'Exercices en ligne : mode montré d''office aux élèves qui ont le code (pas-a-pas / enonce-complet) ; NULL = Pas à pas (réglage du site).';

-- Droits de colonne (comme `recevoir_pas_compris`, 0014) ; RLS de 0010 inchangé.
grant insert (mode_exercices) on public.pages_classe to authenticated;
grant update (mode_exercices) on public.pages_classe to authenticated;

-- -------------------------------------------------------------------------------------------------
-- `lire_page_classe` (0023) redéfinie : ajoute `mode_exercices` quand il est réglé (seul changement).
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
      -- 0026 : mode des exercices en ligne montré d'office aux élèves (pas une rubrique : renvoyé s'il est réglé).
      if v_page.mode_exercices is not null then
        v_res := v_res || jsonb_build_object('mode_exercices', v_page.mode_exercices);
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

-- La SEULE porte d'entrée des élèves (droits de 0010 / 0014 / 0022 / 0023, à l'identique).
revoke all on function public.lire_page_classe(text) from public;
grant execute on function public.lire_page_classe(text) to anon, authenticated;

-- Supabase recharge son cache de schéma à chaque DDL ; on le demande quand même (sans effet ailleurs).
-- Supabase recharge son cache de schéma à chaque DDL ; on le demande quand même (sans effet ailleurs).
notify pgrst, 'reload schema';
