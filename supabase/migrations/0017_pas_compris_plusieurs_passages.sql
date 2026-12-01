-- =================================================================================================
-- Math-Belgium — « pas encore compris » : PLUSIEURS passages d'un même point, l'élève compté UNE fois
-- =================================================================================================
--
-- À coller APRÈS 0016_pas_compris_question.sql (il suppose 0014, 0015 et 0016 déjà exécutés : table
-- `pas_compris_signalements` avec `bloc`, `bloc_type`, `question`, fonction `nettoyer_question_pas_compris`, fonctions
-- `signaler_pas_compris` à quatre, six et sept arguments), dans l'éditeur SQL du projet Supabase (SQL Editor → New
-- query → coller TOUT ce fichier → Run). Idempotent : le relancer ne casse rien et ne perd aucune donnée (colonne
-- `add column if not exists`, index `if not exists`, fonctions `create or replace`). Aucune clé secrète, aucun jeton,
-- aucun mot de passe : rien à remplacer.
--
-- Résultat attendu : « Success. No rows returned ». Rien à régler ensuite. Tant que ce fichier n'est pas exécuté, tout
-- marche comme avant : le signalement part avec le PREMIER passage seulement (fonction à sept, six ou quatre arguments)
-- et la carte « Difficultés signalées » compte une ligne = un élève, sans erreur.
--
-- Décision du professeur (01/12/2026) : l'élève peut désigner PLUSIEURS passages d'un même point (paragraphe, exemple,
-- méthode…) ; le professeur les voit tous. Règles :
--   - un signalement porte un identifiant de LOT (uuid) tiré AU HASARD par l'appareil de l'élève, propre à CE point et à
--     CET appareil ; jamais réutilisé pour un autre point ni pour un autre chapitre : il ne relie aucun signalement entre
--     points. Ce n'est PAS un identifiant d'élève (un autre point = un autre lot) ;
--   - une ligne par passage, même lot ; le professeur compte les LOTS distincts : un élève compte toujours UNE fois par
--     point (`count(distinct coalesce(lot::text, id::text))`), et une fois par passage qu'il a désigné ;
--   - unicité (lot, passage) : relancer un envoi ne double rien ; 30 lignes au plus par lot ; un lot déjà utilisé pour
--     un autre point (ou une autre classe) fait tout ignorer ;
--   - la question (0016) reste UNE par point et par appareil : celle d'une ligne suivante du même lot est ignorée si
--     une ligne du lot en a déjà une ;
--   - limites inchangées : 200 lignes par classe et par jour, tout est effacé après 30 jours ; toujours ni nom, ni
--     identifiant d'élève, ni résultat. RLS inchangé (le propriétaire seulement : droit de SELECT donné à la TABLE en
--     0014, la nouvelle colonne est couverte) ; `anon` ne lit rien ; écriture directe refusée.
--
-- Contenu (AUCUNE donnée d'élève identifiante) :
--   pas_compris_signalements  + lot (uuid, NULL) ; index unique (lot, passage) sur les lignes qui ont un lot.
--   signaler_pas_compris      NOUVELLE signature à huit arguments (… , p_question, p_lot), SANS valeur par défaut
--                             (sinon un appel à sept arguments nommés serait ambigu pour l'API) ; celles à quatre, six
--                             et sept arguments restent et marchent toujours (sans lot) : la signature à sept est
--                             redéfinie pour passer par la nouvelle (lot NULL), celles à six et quatre passent déjà par
--                             elle (0016, 0015). Recoller 0014, 0015 ou 0016 après ce fichier remet LEUR version : rien
--                             ne casse (les envois suivants partent sans lot, un par élève comme avant).
--   lire_pas_compris          redéfinie : compte les lots distincts (même sortie qu'en 0014).
--   supprimer_question_pas_compris (0016) : inchangée, elle marche toujours.
-- =================================================================================================

alter table public.pas_compris_signalements add column if not exists lot uuid;
comment on column public.pas_compris_signalements.lot is 'Lot du signalement : uuid tiré au hasard par l''appareil de l''élève pour UN point (jamais réutilisé pour un autre point) ; une ligne par passage désigné, même lot. Le professeur compte les lots distincts. NULL avant 0017 ou pour un envoi sans lot.';

-- Une ligne par (lot, passage) : relancer un envoi ne double rien. -2 / '' = « sans passage » (hors des valeurs
-- permises par `pas_compris_bloc_valide` : −1…499, lettres).
create unique index if not exists pas_compris_signalements_lot_passage
  on public.pas_compris_signalements (lot, coalesce(bloc, -2), coalesce(bloc_type, ''))
  where lot is not null;

-- -------------------------------------------------------------------------------------------------
-- Élève (anon) : « Prévenir sans mon nom » / « Prévenir aussi pour ce passage » (huit arguments)
-- -------------------------------------------------------------------------------------------------
-- Mêmes règles que 0014 / 0015 / 0016 (code, option de la classe, compte actif, passage bien formé, question nettoyée et
-- bornée, 200 lignes par classe et par jour, ménage des 30 jours) ; en plus, avec un lot : lot d'un autre point → rien ;
-- 30 lignes déjà dans le lot → rien ; passage déjà reçu dans le lot → rien (pas de doublon) ; question si le lot en a
-- déjà une → ignorée. Ne renvoie RIEN, quel que soit le cas.
create or replace function public.signaler_pas_compris(p_code text, p_chapitre text, p_section text, p_reponse text, p_bloc int, p_bloc_type text, p_question text, p_lot uuid)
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
  v_question text;
  max_par_jour constant int := 200;
  max_question constant int := 200;
  max_par_lot constant int := 30;
begin
  delete from public.pas_compris_signalements s where s.jour < v_jour - 30;

  if v_code !~ '^[A-HJ-NP-Z2-9]{6}$'
     or coalesce(p_chapitre, '') !~ '^[a-z0-9-]{1,20}/[a-z0-9-]{1,80}$'
     or coalesce(p_section, '') !~ '^[A-Za-z0-9_.-]{1,80}$'
     or (p_reponse is not null and p_reponse not in ('mot', 'exemple', 'avant', 'sais-pas')) then
    return;
  end if;
  if (p_bloc is null) <> (p_bloc_type is null) then
    return;
  end if;
  if p_bloc is not null and not (p_bloc between -1 and 499 and p_bloc_type ~ '^[a-zA-Z]{1,30}$' and ((p_bloc = -1) = (p_bloc_type = 'essentiel'))) then
    return;
  end if;
  -- Question : bornée AVANT le nettoyage (rien d'énorme à parcourir), puis nettoyée et mesurée (comme 0016).
  if p_question is not null then
    if char_length(p_question) > 2000 then
      return;
    end if;
    v_question := public.nettoyer_question_pas_compris(p_question);
    if v_question is not null and char_length(v_question) > max_question then
      return;
    end if;
  end if;

  select p.* into v_page
    from public.pages_classe p
    join public.profils pr on pr.id = p.proprietaire and pr.actif
    where p.code = v_code and p.recevoir_pas_compris;
  if not found then
    return;
  end if;

  if p_lot is not null then
    -- Un lot n'appartient qu'à UN point d'UNE classe : sinon, rien (il ne peut relier deux points).
    if exists (
      select 1 from public.pas_compris_signalements s
       where s.lot = p_lot
         and (s.classe_id <> v_page.classe_id or s.proprietaire <> v_page.proprietaire or s.chapitre <> p_chapitre or s.section <> p_section)
    ) then
      return;
    end if;
    select count(*) into v_nombre from public.pas_compris_signalements s where s.lot = p_lot;
    if v_nombre >= max_par_lot then
      return;
    end if;
    -- Une question par point et par appareil : déjà reçue dans ce lot → celle-ci est ignorée (la ligne part quand même).
    if v_question is not null and exists (select 1 from public.pas_compris_signalements s where s.lot = p_lot and s.question is not null) then
      v_question := null;
    end if;
  end if;

  select count(*) into v_nombre
    from public.pas_compris_signalements s
    where s.proprietaire = v_page.proprietaire and s.classe_id = v_page.classe_id and s.jour = v_jour;
  if v_nombre >= max_par_jour then
    return;
  end if;

  -- Passage déjà reçu dans ce lot (index unique) : rien, sans erreur.
  insert into public.pas_compris_signalements (classe_id, proprietaire, chapitre, section, reponse, jour, bloc, bloc_type, question, lot)
    values (v_page.classe_id, v_page.proprietaire, p_chapitre, p_section, p_reponse, v_jour, p_bloc::smallint, p_bloc_type, v_question, p_lot)
    on conflict do nothing;
end;
$$;

-- -------------------------------------------------------------------------------------------------
-- Signature de 0016 (sept arguments) : GARDÉE, elle passe par la nouvelle sans lot. Celles à six (0016) et quatre (0015)
-- arguments passent déjà par celle-ci : rien à changer.
-- -------------------------------------------------------------------------------------------------
create or replace function public.signaler_pas_compris(p_code text, p_chapitre text, p_section text, p_reponse text, p_bloc int, p_bloc_type text, p_question text)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  perform public.signaler_pas_compris(p_code, p_chapitre, p_section, p_reponse, p_bloc, p_bloc_type, p_question, null::uuid);
end;
$$;

-- -------------------------------------------------------------------------------------------------
-- Professeur : comptes par classe, chapitre, point et réponse — un élève = un LOT (même sortie qu'en 0014).
-- -------------------------------------------------------------------------------------------------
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
    select s.classe_id, s.chapitre, s.section, s.reponse, count(distinct coalesce(s.lot::text, s.id::text))
      from public.pas_compris_signalements s
      where s.proprietaire = auth.uid()
        and s.jour >= (now() at time zone 'Europe/Brussels')::date - greatest(1, least(coalesce(p_jours, 14), 30))
      group by s.classe_id, s.chapitre, s.section, s.reponse;
end;
$$;

-- -------------------------------------------------------------------------------------------------
-- Droits
-- -------------------------------------------------------------------------------------------------
revoke all on function public.signaler_pas_compris(text, text, text, text, int, text, text, uuid) from public;
grant execute on function public.signaler_pas_compris(text, text, text, text, int, text, text, uuid) to anon, authenticated;
revoke all on function public.signaler_pas_compris(text, text, text, text, int, text, text) from public;
grant execute on function public.signaler_pas_compris(text, text, text, text, int, text, text) to anon, authenticated;
revoke all on function public.lire_pas_compris(int) from public, anon;
grant execute on function public.lire_pas_compris(int) to authenticated;

notify pgrst, 'reload schema';
