import { useState } from "react";
import type { ReactNode } from "react";
import type { FragmentConsigne } from "../../export/genererFeuilleExercices";
import { PiedEcranFonctions } from "../../5e-4h/components5e/PiedEcranFonctions";
import type { ChampSaisieLimites } from "../../5e-4h/components5e/EcranSaisieLimites";
import { EcranChoixLimites, EcranSaisieLimites } from "../../5e-4h/components5e/EcranSaisieLimites";
import type { Frag } from "../../5e-4h/ui5e/ecransTrigo.types";
import { encoderLigne, VALEUR_VIDE } from "../../5e-4h/ui5e/ecransTrigo.types";
import type { ContexteVoie1 } from "./AppVoie156";
import { RenduFragments } from "../../4e/components/RenduFragments";
import { MessageRetour } from "../../4e/components/RetourSaisie";
import { EnsembleReelGuideBuilder } from "../../5e-4h/components5e/EnsembleReelGuideBuilder";
import type { EnsembleReelGuide } from "../../5e-4h/core5e/domaineDefinition.types";
import { AidesTrig } from "../../5e-4h/components5e/RetourSaisieTrig";
import { BoutonAide } from "../../5e-4h/components5e/BoutonAide";
import { Katex } from "../../5e-4h/components/Katex";
import { normaliserSigneMoins } from "../../../lib/normaliserSaisie";

/**
 * Écrans « voie 1 » des familles ajoutées aux copies 5e (6h) (`.claude/rules/saisie-reponses.md`, lot 1 du
 * 05/12/2026). Un champ de nombre des copies du professeur (5gen6, 5gen7, 5gen8, 5gen12, 5gen15, 5gen17,
 * 5gen19, 5gen20…) a toujours la même forme : énoncé, consigne d'écran (`prompt-text`), une ligne
 * « étiquette KaTeX = [champ] » (`field field-inline`), placeholder « ex : … », aides à deux niveaux
 * (`AidesTrig`), « Aide », « Valider », message (illisible sans tentative, ou ciblé + « Incorrect — tentative
 * n/3 »). C'est exactement `EcranSaisieLimites` (écran du professeur, 5gen20) : on le monte avec la
 * consigne, les étiquettes, les placeholders et le message d'illisible de la copie.
 */

export const fr = (f: Frag[]): FragmentConsigne[] => f as FragmentConsigne[];

/** Valeur approchée d'un angle demandé en valeur exacte (multiple de π), au gabarit du professeur. */
export const APPROCHEE_PI = "C'est une valeur approchée : on demande la valeur exacte (un multiple de π, par exemple 5π/6 ou 5pi/6). Cette saisie ne compte pas comme une tentative.";
export const t = (valeur: string): FragmentConsigne => ({ type: "texte", valeur });
export const l = (valeur: string): FragmentConsigne => ({ type: "latex", valeur });

export interface OptionsChamps {
  consigne: FragmentConsigne[];
  champs: ChampSaisieLimites[];
  /** Message d'illisible de la copie (`MESSAGES_ILLISIBLE_TRIG.…`, `MESSAGES_ILLISIBLE_LIMITES.…`…). */
  texteIllisible: string | ((valeurs: string[]) => string);
  /** Message d'une valeur approchée au gabarit du professeur (défaut : celui de la définition). */
  texteApprochee?: string;
  formule?: string;
  avantChamps?: ReactNode;
  /** Valeurs transmises au moteur (défaut : les saisies telles quelles). */
  versMoteur?: (valeurs: string[]) => string[];
  /** Champs qui peuvent rester vides. */
  vide?: (valeurs: string[]) => boolean;
}

/** Écran de champs de la copie, branché sur la définition de la famille (vérification, piège, approchée). */
export function ecranChamps<E, P extends string>(ctx: ContexteVoie1<E, P>, o: OptionsChamps) {
  const versMoteur = o.versMoteur ?? ((v: string[]) => v);
  return (
    <EcranSaisieLimites
      enTete={ctx.enTete}
      consigne={o.consigne}
      formule={o.formule}
      avantChamps={o.avantChamps}
      champs={o.champs}
      aides={ctx.aides}
      niveauAide={ctx.niveauAide}
      niveauAideMax={ctx.niveauAideMax}
      onActiverAide={ctx.onActiverAide}
      tentativesUtilisees={ctx.tentativesUtilisees}
      tentativesMax={ctx.tentativesMax}
      illisible={(v) => ctx.illisible(versMoteur(v))}
      texteIllisible={(v) => {
        const approx = ctx.approchee(versMoteur(v));
        if (approx) return o.texteApprochee ?? approx;
        return typeof o.texteIllisible === "string" ? o.texteIllisible : o.texteIllisible(v);
      }}
      controleSansTentative={(v) => {
        const f = ctx.aReprendre(versMoteur(v));
        return f ? <RenduFrag fragments={f} /> : null;
      }}
      cible={(v) => ctx.cible(versMoteur(v))}
      vide={o.vide}
      onValider={(v) => ctx.valider(versMoteur(v))}
      validation={ctx.validation}
    />
  );
}

/** Choix fermé de la copie (`EcranChoixLimites`, boutons en grille, une tentative). */
export function ecranChoix<E, P extends string>(ctx: ContexteVoie1<E, P>, consigne: FragmentConsigne[], options: { id: string; fragments: FragmentConsigne[] }[]) {
  return (
    <EcranChoixLimites<string>
      enTete={ctx.enTete}
      consigne={consigne}
      questions={[{ options }]}
      aides={ctx.aides}
      niveauAide={ctx.niveauAide}
      niveauAideMax={ctx.niveauAideMax}
      onActiverAide={ctx.onActiverAide}
      tentativesUtilisees={ctx.tentativesUtilisees}
      tentativesMax={ctx.tentativesMax}
      onValider={([c]) => ctx.valider([c])}
      validation={ctx.validation}
    />
  );
}

function RenduFrag({ fragments }: { fragments: FragmentConsigne[] }) {
  return (
    <span>
      <RenduFragments fragments={fragments} />
    </span>
  );
}

/** Choix fermé en une colonne (phrases longues), comme `EtapeQCMClassique` (5gen17) : boutons alignés à
 * gauche dans `options-grid` à une colonne, une tentative. */
export function EcranChoixColonne<E, P extends string>({ ctx, consigne, options }: { ctx: ContexteVoie1<E, P>; consigne: FragmentConsigne[]; options: { id: string; fragments: FragmentConsigne[] }[] }) {
  const [choix, setChoix] = useState<string | null>(null);
  return (
    <div>
      {ctx.enTete}
      <p className="prompt-text">
        <RenduFragments fragments={consigne} />
      </p>
      <div className="options-grid" style={{ gridTemplateColumns: "1fr" }}>
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            className={`btn ${choix === o.id ? "toggle-active" : ""}`}
            aria-pressed={choix === o.id}
            style={{ justifyContent: "flex-start", textAlign: "left" }}
            disabled={!!ctx.validation}
            onClick={() => setChoix(o.id)}
          >
            <span>
              <RenduFragments fragments={o.fragments} />
            </span>
          </button>
        ))}
      </div>
      <PiedEcranFonctions
        aides={ctx.aides}
        niveauAide={ctx.niveauAide}
        niveauAideMax={ctx.niveauAideMax}
        onActiverAide={ctx.onActiverAide}
        onValider={() => {
          if (choix !== null) ctx.valider([choix]);
        }}
        vide={choix === null}
        illisible={false}
        texteIllisible=""
        tentativesUtilisees={ctx.tentativesUtilisees}
        tentativesMax={ctx.tentativesMax}
        validation={ctx.validation}
      />
    </div>
  );
}

/** Options d'un choix fermé de la définition (`mode.type === "choix"`). */
export function optionsDe<E, P extends string>(ctx: ContexteVoie1<E, P>): { id: string; fragments: FragmentConsigne[] }[] {
  const m = ctx.def.mode(ctx.exercice, ctx.phase);
  return m.type === "choix" ? m.options.map((o) => ({ id: o.id, fragments: fr(o.fragments) })) : [];
}

/** Ensemble construit par `EnsembleReelGuideBuilder` → texte lu par `lireEnsemble` (« ℝ », « ℝ ∖ {a ; b} »,
 * « ]−∞ ; a] ∪ [b ; +∞[ », « ∅ ») : la définition de la famille juge ce texte, comme avant. */
export function guideVersTexte(g: EnsembleReelGuide): string {
  if (g.forme === "reel") return "ℝ";
  if (g.forme === "prive_points") return `ℝ ∖ {${g.points.map(nombreVersTexte).join(" ; ")}}`;
  if (g.morceaux.length === 0) return "∅";
  return g.morceaux
    .map((m) => `${m.infInclus && m.inf !== null ? "[" : "]"}${m.inf === null ? "-∞" : nombreVersTexte(m.inf)} ; ${m.sup === null ? "+∞" : nombreVersTexte(m.sup)}${m.supInclus && m.sup !== null ? "]" : "["}`)
    .join(" ∪ ");
}

/** Borne lue par le constructeur (entier, décimal ou fraction a/b) → écriture exacte « a/b » (les lecteurs
 * rationnels des familles comparent des fractions exactes). */
export function nombreVersTexte(x: number): string {
  if (Number.isInteger(x)) return String(x);
  for (let d = 2; d <= 10000; d++) {
    const n = Math.round(x * d);
    if (Math.abs(n / d - x) < 1e-12 * Math.max(1, Math.abs(x))) return `${n}/${d}`;
  }
  return String(x);
}

/** Ensemble construit → lignes d'intervalles encodées (mode « intervalles » du socle, lecture `lireEnsembleSaisi`). */
export function guideVersLignes(g: EnsembleReelGuide): string[] {
  const ligne = (o: "[" | "]", a: string, b: string, f: "[" | "]") => encoderLigne({ ouvrant: o, gauche: a, droite: b, fermant: f });
  if (g.forme === "reel") return [ligne("]", "-inf", "+inf", "[")];
  if (g.forme === "prive_points") {
    const pts = [...g.points].sort((a, b) => a - b).map(nombreVersTexte);
    const bornes = ["-inf", ...pts, "+inf"];
    return bornes.slice(0, -1).map((a, i) => ligne("]", a, bornes[i + 1], "["));
  }
  if (g.morceaux.length === 0) return [VALEUR_VIDE];
  return g.morceaux.map((m) => ligne(m.infInclus && m.inf !== null ? "[" : "]", m.inf === null ? "-inf" : nombreVersTexte(m.inf), m.sup === null ? "+inf" : nombreVersTexte(m.sup), m.supInclus && m.sup !== null ? "]" : "["));
}

/** Domaine construit avec `EnsembleReelGuideBuilder` (« ℝ (tout) », « ℝ (sauf) », « Intervalle(s) », [« ∅ (vide) »]),
 * comme l'écran du domaine des copies de 5gen1 et 5gen3 (`EtapeDomfDomaineDefinition`, `EtapeDomaineComposerFonctions`). */
export function EcranEnsembleVoie1<E, P extends string>({ ctx, consigne, prefixApercu, avantBuilder, avecVide = false }: { ctx: ContexteVoie1<E, P>; consigne: ReactNode; prefixApercu: string; avantBuilder?: ReactNode; avecVide?: boolean }) {
  const [soumis, setSoumis] = useState<string | null>(null);
  const montrerErreurs = ctx.tentativesUtilisees > 0;
  return (
    <div>
      {ctx.enTete}
      {avantBuilder}
      <p className="prompt-text">{consigne}</p>
      <EnsembleReelGuideBuilder
        onValider={(g) => {
          const texte = guideVersTexte(g);
          setSoumis(texte);
          ctx.valider([texte]);
        }}
        prefixApercu={prefixApercu}
        avecVide={avecVide}
        contenuAvantValider={
          <>
            <AidesTrig niveauAide={ctx.niveauAide} aides={ctx.aides} />
            <BoutonAide niveauAide={ctx.niveauAide} niveauAideMax={ctx.niveauAideMax} onActiverAide={ctx.onActiverAide} />
          </>
        }
        apresEchec={montrerErreurs}
        validation={ctx.validation}
      />
      {!ctx.validation && montrerErreurs && <MessageRetour illisible={false} tentativesUtilisees={ctx.tentativesUtilisees} tentativesMax={ctx.tentativesMax} cible={soumis ? ctx.cible([soumis]) : null} />}
    </div>
  );
}

/** Liste de valeurs, une par ligne (« x = [champ] », « × », « + Ajouter une valeur »), comme les écrans de liste du
 * professeur (`EtapeTrouverQ`, `EtapeListeNombresEtudeComplete`, `EtapeListerIntervalles`) — jamais une liste
 * tapée avec « ; ». Les valeurs sont transmises au moteur jointes par « ; » (lecture `lireListe56`). */
export function EcranListeValeurs<E, P extends string>({
  ctx,
  consigne,
  label,
  placeholder,
  texteIllisible,
  ajouter = "+ Ajouter une valeur",
}: {
  ctx: ContexteVoie1<E, P>;
  consigne: FragmentConsigne[];
  label: string;
  placeholder: string;
  texteIllisible: string;
  ajouter?: string;
}) {
  const [valeurs, setValeurs] = useState<string[]>([""]);
  const [illisible, setIllisible] = useState(false);
  const [soumises, setSoumises] = useState<string[] | null>(null);
  const complet = valeurs.every((v) => v.trim() !== "");
  const versMoteur = (v: string[]) => [v.map((x) => x.trim()).join(" ; ")];
  const gele = !!ctx.validation;
  function modifier(i: number, v: string) {
    setValeurs((arr) => arr.map((x, j) => (j === i ? normaliserSigneMoins(v) : x)));
    setIllisible(false);
  }
  function valider() {
    if (!complet) return;
    if (ctx.illisible(versMoteur(valeurs))) {
      setIllisible(true);
      return;
    }
    setIllisible(false);
    setSoumises(valeurs);
    ctx.valider(versMoteur(valeurs));
  }
  return (
    <div>
      {ctx.enTete}
      <p className="prompt-text">
        <RenduFragments fragments={consigne} />
      </p>
      {valeurs.map((v, i) => (
        <div key={i} className="field field-inline">
          <label className="field-label field-label-minuscule">
            <Katex expression={valeurs.length > 1 ? `${label}_{${i + 1}} =` : `${label} =`} />
          </label>
          <input type="text" className={`text-input${illisible && v.trim() !== "" ? " is-erronee" : ""}`} value={v} placeholder={placeholder} disabled={gele} autoComplete="off" onChange={(e) => modifier(i, e.target.value)} />
          {valeurs.length > 1 && !gele && (
            <button type="button" className="btn liste-morceaux-retirer" aria-label={`Retirer la valeur ${i + 1}`} onClick={() => setValeurs((arr) => arr.filter((_, j) => j !== i))}>
              ×
            </button>
          )}
        </div>
      ))}
      {!gele && (
        <button type="button" className="btn" onClick={() => setValeurs((arr) => [...arr, ""])}>
          {ajouter}
        </button>
      )}
      <PiedEcranFonctions
        aides={ctx.aides}
        niveauAide={ctx.niveauAide}
        niveauAideMax={ctx.niveauAideMax}
        onActiverAide={ctx.onActiverAide}
        onValider={valider}
        vide={!complet}
        illisible={illisible}
        texteIllisible={texteIllisible}
        tentativesUtilisees={ctx.tentativesUtilisees}
        tentativesMax={ctx.tentativesMax}
        cible={soumises && ctx.tentativesUtilisees > 0 ? ctx.cible(versMoteur(soumises)) : null}
        validation={ctx.validation}
      />
    </div>
  );
}

/** Choix fermé de la définition, en une colonne. */
export function ecranChoixDef<E, P extends string>(ctx: ContexteVoie1<E, P>) {
  return <EcranChoixColonne ctx={ctx} consigne={fr(ctx.def.consigne(ctx.exercice, ctx.phase))} options={optionsDe(ctx)} />;
}
