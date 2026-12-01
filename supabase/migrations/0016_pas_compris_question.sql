-- =================================================================================================
-- Math-Belgium — « pas encore compris » : la QUESTION de l'élève, envoyée SANS NOM (facultative)
-- =================================================================================================
--
-- À coller APRÈS 0015_pas_compris_passage.sql (il suppose 0014 et 0015 déjà exécutés : table
-- `pas_compris_signalements` avec `bloc` / `bloc_type`, fonctions `signaler_pas_compris` à quatre et six arguments),
-- dans l'éditeur SQL du projet Supabase (SQL Editor → New query → coller TOUT ce fichier → Run). Idempotent : le
-- relancer ne casse rien et ne perd aucune donnée (colonne `add column if not exists`, contrainte ajoutée seulement si
-- absente, fonctions `create or replace`). Aucune clé secrète, aucun jeton, aucun mot de passe : rien à remplacer.
--
-- Résultat attendu : « Success. No rows returned ». Rien à régler ensuite : dès les signalements suivants, la carte
-- « Difficultés signalées » de Mes classes montre les questions reçues sous chaque point. Tant que ce fichier n'est pas
-- exécuté, tout marche comme avant : le signalement part SANS la question (l'élève en est averti, sans erreur) et la
-- carte reste comme aujourd'hui.
--
-- Décision du professeur (01/12/2026) : l'élève peut ENVOYER SA QUESTION avec « Prévenir sans mon nom ». Garde-fous :
--   - côté élève : seulement avec l'option de 0014 active et un code de classe gardé ; case « Joindre ma question »
--     JAMAIS cochée d'office ; avertissement « N'écris pas ton nom ni celui d'un camarade. Ton professeur lira ta
--     question sans savoir qui l'a écrite. » ; 200 caractères au plus ; une question par point et par appareil ;
--   - ici : la question est NETTOYÉE (caractères de contrôle et de sens d'écriture retirés, espaces regroupés, bords
--     retirés), 200 caractères au plus (contrainte), sinon le signalement est IGNORÉ (la fonction ne fait rien, comme
--     pour un code inconnu) ; toujours ni nom, ni identifiant d'élève ou d'appareil, ni résultat ;
--   - lecture : le professeur propriétaire seulement (RLS de 0014, droit de SELECT donné à la TABLE : la nouvelle
--     colonne est couverte) ; il peut SUPPRIMER une question (`supprimer_question_pas_compris`, ses lignes seulement :
--     la question part, le signalement reste compté) ;
--   - limites inchangées : 200 signalements par classe et par jour, tout est effacé après 30 jours.
--
-- Contenu (AUCUNE donnée d'élève identifiante) :
--   pas_compris_signalements  + question (text, NULL) : 1 à 200 caractères, sans caractère de contrôle.
--   nettoyer_question_pas_compris(text)  nettoyage (immutable, interne : aucun droit client).
--   signaler_pas_compris      NOUVELLE signature à sept arguments (… , p_bloc, p_bloc_type, p_question), SANS valeur
--                             par défaut (sinon un appel à six arguments nommés serait ambigu pour l'API) ; les
--                             signatures à quatre et six arguments restent et marchent toujours (sans question).
--   supprimer_question_pas_compris(p_id)  professeur actif, ses lignes seulement ; renvoie vrai si une question
--                             a été retirée.
-- =================================================================================================

alter table public.pas_compris_signalements add column if not exists question text;
comment on column public.pas_compris_signalements.question is 'Question de l''élève envoyée SANS NOM avec le signalement (facultative, 200 caractères au plus, nettoyée). Supprimable par le professeur ; effacée après 30 jours avec le signalement.';

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'pas_compris_question_valide' and conrelid = 'public.pas_compris_signalements'::regclass) then
    alter table public.pas_compris_signalements add constraint pas_compris_question_valide
      check (question is null or (char_length(question) between 1 and 200 and question !~ '[\u0001-\u001f\u007f-\u009f‪-‮⁦-⁩]'));
  end if;
end;
$$;

-- -------------------------------------------------------------------------------------------------
-- Nettoyage de la question (le site nettoie aussi avant l'envoi : même règle)
-- -------------------------------------------------------------------------------------------------
-- Caractères de contrôle (retours à la ligne compris) et de sens d'écriture → espace ; espaces regroupés ; bords
-- retirés ; vide → NULL.
create or replace function public.nettoyer_question_pas_compris(p text)
returns text
language sql
immutable
set search_path = ''
as $$
  select nullif(btrim(regexp_replace(regexp_replace(coalesce(p, ''), '[\u0001-\u001f\u007f-\u009f‪-‮⁦-⁩]', ' ', 'g'), '[[:space:]]+', ' ', 'g')), '');
$$;

-- -------------------------------------------------------------------------------------------------
-- Élève (anon) : « Prévenir et envoyer ma question, sans mon nom » (sept arguments)
-- -------------------------------------------------------------------------------------------------
-- Mêmes règles que 0014 / 0015 (code, option de la classe, compte actif, passage bien formé, 200 par jour, ménage des
-- 30 jours) ; en plus, une question de plus de 200 caractères une fois nettoyée fait tout ignorer. Ne renvoie RIEN.
create or replace function public.signaler_pas_compris(p_code text, p_chapitre text, p_section text, p_reponse text, p_bloc int, p_bloc_type text, p_question text)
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
  -- Question : bornée AVANT le nettoyage (rien d'énorme à parcourir), puis nettoyée et mesurée.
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

  select count(*) into v_nombre
    from public.pas_compris_signalements s
    where s.proprietaire = v_page.proprietaire and s.classe_id = v_page.classe_id and s.jour = v_jour;
  if v_nombre >= max_par_jour then
    return;
  end if;

  insert into public.pas_compris_signalements (classe_id, proprietaire, chapitre, section, reponse, jour, bloc, bloc_type, question)
    values (v_page.classe_id, v_page.proprietaire, p_chapitre, p_section, p_reponse, v_jour, p_bloc::smallint, p_bloc_type, v_question);
end;
$$;

-- -------------------------------------------------------------------------------------------------
-- Signature de 0015 (six arguments) : GARDÉE, elle passe par la nouvelle sans question. Celle de 0014 (quatre
-- arguments, redéfinie par 0015) passe déjà par celle-ci : rien à changer.
-- -------------------------------------------------------------------------------------------------
create or replace function public.signaler_pas_compris(p_code text, p_chapitre text, p_section text, p_reponse text, p_bloc int, p_bloc_type text)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  perform public.signaler_pas_compris(p_code, p_chapitre, p_section, p_reponse, p_bloc, p_bloc_type, null::text);
end;
$$;

-- -------------------------------------------------------------------------------------------------
-- Professeur : supprimer une question reçue (le signalement reste compté)
-- -------------------------------------------------------------------------------------------------
create or replace function public.supprimer_question_pas_compris(p_id bigint)
returns boolean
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
  update public.pas_compris_signalements s
    set question = null
    where s.id = p_id and s.proprietaire = auth.uid() and s.question is not null;
  return found;
end;
$$;

-- -------------------------------------------------------------------------------------------------
-- Droits
-- -------------------------------------------------------------------------------------------------
revoke all on function public.nettoyer_question_pas_compris(text) from public, anon, authenticated;
revoke all on function public.signaler_pas_compris(text, text, text, text, int, text, text) from public;
grant execute on function public.signaler_pas_compris(text, text, text, text, int, text, text) to anon, authenticated;
revoke all on function public.signaler_pas_compris(text, text, text, text, int, text) from public;
grant execute on function public.signaler_pas_compris(text, text, text, text, int, text) to anon, authenticated;
revoke all on function public.supprimer_question_pas_compris(bigint) from public, anon;
grant execute on function public.supprimer_question_pas_compris(bigint) to authenticated;

notify pgrst, 'reload schema';
