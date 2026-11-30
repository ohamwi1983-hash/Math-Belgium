-- =================================================================================================
-- Math-Belgium — « pas encore compris » : le PASSAGE désigné par l'élève (facultatif, sans nom)
-- =================================================================================================
--
-- À coller APRÈS 0014_pas_compris.sql (il suppose 0014 déjà exécuté : table `pas_compris_signalements`, fonction
-- `signaler_pas_compris` à quatre arguments), dans l'éditeur SQL du projet Supabase (SQL Editor → New query → coller
-- TOUT ce fichier → Run). Idempotent : le relancer ne casse rien et ne perd aucune donnée (colonnes
-- `add column if not exists`, contrainte ajoutée seulement si absente, fonctions `create or replace`). Aucune clé
-- secrète, aucun jeton, aucun mot de passe : rien à remplacer.
--
-- Résultat attendu : « Success. No rows returned ». Rien à régler ensuite : la carte « Difficultés signalées » de
-- Mes classes détaille les points par passage dès les signalements suivants. Tant que ce fichier n'est pas exécuté,
-- tout marche comme avant : le signalement part sans le passage (ancienne fonction de 0014) et la carte reste comme
-- aujourd'hui, sans erreur.
--
-- Décision du professeur (29–30/11/2026, « Montre-moi ce que tu n'as pas compris ») :
--   - l'élève peut préciser QUEL passage du point il n'a pas compris (dans une liste ou en le touchant dans la page) ;
--   - si le professeur a activé l'option de 0014 et que l'élève touche « Prévenir sans mon nom », le signalement
--     porte EN PLUS le passage : son identifiant STABLE = rang du bloc dans la section (le même que les annotations
--     de projection ; −1 pour l'encadré « L'essentiel » du point) + son type (« exemple », « para », « methode »…) ;
--   - JAMAIS de texte libre : le libellé (« l'exemple résolu 2 », « le paragraphe « … » ») est recalculé côté
--     professeur à partir du contenu du cours ; toujours ni nom, ni identifiant d'élève ou d'appareil, ni question,
--     ni résultat ;
--   - limites inchangées (200 signalements par classe et par jour, effacés après 30 jours).
--
-- Contenu (AUCUNE donnée d'élève) :
--   pas_compris_signalements  + bloc (smallint, NULL) et bloc_type (text, NULL) : les deux ensemble ou aucun ;
--                             bloc de −1 à 499 ; bloc_type = lettres seules (1 à 30), « essentiel » ⟺ bloc = −1.
--   signaler_pas_compris      NOUVELLE signature à six arguments (p_code, p_chapitre, p_section, p_reponse, p_bloc,
--                             p_bloc_type), SANS valeur par défaut pour p_bloc / p_bloc_type (sinon un appel à quatre
--                             arguments nommés serait ambigu pour l'API) ; l'ANCIENNE signature à quatre arguments
--                             reste et marche toujours (signalement sans passage) : un site qui n'envoie pas le
--                             passage, ou 0014 recollée après ce fichier, ne casse rien.
--   Passage mal formé → la fonction ne fait RIEN et répond pareil (comme pour un code inconnu : rien à deviner).
--   La lecture du professeur ne change pas (RLS « le sien », droit de SELECT sur toute la table : les nouvelles
--   colonnes sont lisibles par le propriétaire seulement) ; `lire_pas_compris` est inchangée.
-- =================================================================================================

alter table public.pas_compris_signalements add column if not exists bloc smallint;
alter table public.pas_compris_signalements add column if not exists bloc_type text;
comment on column public.pas_compris_signalements.bloc is 'Passage désigné : rang du bloc dans la section (−1 = « L''essentiel » du point), NULL sans passage. Jamais de texte.';
comment on column public.pas_compris_signalements.bloc_type is 'Passage désigné : type du bloc (exemple, para, methode…, essentiel), NULL sans passage.';

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'pas_compris_bloc_valide' and conrelid = 'public.pas_compris_signalements'::regclass) then
    alter table public.pas_compris_signalements add constraint pas_compris_bloc_valide
      -- coalesce : une moitié NULL (bloc sans type, ou l'inverse) donnerait sinon NULL, qu'un CHECK laisse passer.
      check (coalesce(
        (bloc is null and bloc_type is null)
        or (bloc between -1 and 499 and bloc_type ~ '^[a-zA-Z]{1,30}$' and ((bloc = -1) = (bloc_type = 'essentiel'))),
        false
      ));
  end if;
end;
$$;

-- -------------------------------------------------------------------------------------------------
-- Élève (anon) : « Prévenir sans mon nom » AVEC le passage (six arguments)
-- -------------------------------------------------------------------------------------------------
-- Même règles que 0014 (code, option de la classe, compte actif, 200 par jour, ménage des 30 jours) ; en plus, un
-- passage mal formé fait tout ignorer. Ne renvoie RIEN (void), quel que soit le cas.
create or replace function public.signaler_pas_compris(p_code text, p_chapitre text, p_section text, p_reponse text, p_bloc int, p_bloc_type text)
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
  -- Passage : les deux ou aucun, au bon format (même règle que la contrainte `pas_compris_bloc_valide`).
  if (p_bloc is null) <> (p_bloc_type is null) then
    return;
  end if;
  if p_bloc is not null and not (p_bloc between -1 and 499 and p_bloc_type ~ '^[a-zA-Z]{1,30}$' and ((p_bloc = -1) = (p_bloc_type = 'essentiel'))) then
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

  insert into public.pas_compris_signalements (classe_id, proprietaire, chapitre, section, reponse, jour, bloc, bloc_type)
    values (v_page.classe_id, v_page.proprietaire, p_chapitre, p_section, p_reponse, v_jour, p_bloc::smallint, p_bloc_type);
end;
$$;

-- -------------------------------------------------------------------------------------------------
-- Ancienne signature (0014, quatre arguments) : GARDÉE, elle passe par la nouvelle sans passage.
-- -------------------------------------------------------------------------------------------------
create or replace function public.signaler_pas_compris(p_code text, p_chapitre text, p_section text, p_reponse text default null)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  perform public.signaler_pas_compris(p_code, p_chapitre, p_section, p_reponse, null::int, null::text);
end;
$$;

-- -------------------------------------------------------------------------------------------------
-- Droits
-- -------------------------------------------------------------------------------------------------
revoke all on function public.signaler_pas_compris(text, text, text, text, int, text) from public;
grant execute on function public.signaler_pas_compris(text, text, text, text, int, text) to anon, authenticated;
revoke all on function public.signaler_pas_compris(text, text, text, text) from public;
grant execute on function public.signaler_pas_compris(text, text, text, text) to anon, authenticated;

notify pgrst, 'reload schema';
