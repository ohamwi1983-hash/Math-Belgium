import type { AideEcran, DefinitionEcrans, FigureSommets, Frag, ModeEcran, OptionEcran } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lireNomsDesignation, POINTS_PAR_NATURE, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";
import type { EtapeCorrection } from "../../../export/genererFeuilleExercices";
import { lettreEtape } from "../../../export/corrigeTableau";
import type { Candidat, V3 } from "./index";
import { champsTriplet, estApproche, EX_NOMBRE, FIN, ILLISIBLE, lireNombreV, piegeTriplet, proche, statutsTriplet, approcheeTriplet } from "./index";

/**
 * Socle des générateurs 56gen131–56gen142 : chaque exercice est une SUITE D'ÉTAPES décrites en données (`EtapeV`) — un
 * écran par étape, sa consigne, sa saisie, sa vérification, ses deux aides, sa réponse et SON corrigé « comme au
 * tableau ». `definitionEtapes` en tire la `DefinitionEcrans` du socle d'écrans (`AppEcransTrigo`) : écran, `?code=`,
 * papier (`commun56/adaptateurEcrans56.ts`) et corrigé lisent les MÊMES étapes (une seule source).
 *
 * Saisies (façon du professeur, `.claude/rules/saisie-reponses.md`) :
 * - `triplet` : coordonnées d'un point ⁄ composantes d'un vecteur, trois champs côte à côte (A-7) ;
 * - `nombres` : un ou plusieurs nombres (« r = », « s = » ; « a = », « b = », « c = ») ;
 * - `exact` : une valeur exacte (√), décimal proche refusé SANS tentative (A-2) ;
 * - `existence` : « N'existe pas ⁄ Existe » puis le champ (A-9, comme 5gen4) ;
 * - `liste` : « Aucune valeur ⁄ Au moins une valeur », un champ par valeur, « + Ajouter une valeur » (A-8) ;
 * - `choix` : boutons, une tentative, choix jugé ✗ ⁄ ✓ (A-10) ;
 * - `designation` : un point ou un vecteur DÉSIGNÉ en touchant la figure (mode `sommets` du socle).
 */

export interface ChampNombre {
  label: string;
  labelLatex: string;
  placeholder: string;
  attendu: number;
  /** Valeur arrondie demandée : écart toléré (absent : valeur exacte, décimal proche refusé sans tentative). */
  tolerance?: number;
}

export type SaisieEtape =
  | { type: "triplet"; indice: string; nom: string; nature: "point" | "vecteur"; attendu: V3; candidats?: Candidat[]; unites?: string[]; placeholder?: string }
  | {
      type: "nombres";
      champs: ChampNombre[];
      enLigne?: boolean;
      illisible?: string;
      /** Erreurs typiques reconnues (toutes les valeurs). */
      candidats?: { valeurs: number[]; message: string }[];
      unites?: string[];
      /** Message propre à une valeur fausse du champ i (`null` : rien). */
      cible?: (valeurs: (number | null)[]) => string | null;
    }
  | { type: "exact"; label: string; labelLatex: string; placeholder: string; attendu: number; leurres?: [number, string][]; illisible?: string; aideSaisie?: string }
  | { type: "existence"; label: string; labelLatex: string; placeholder: string; attendu: number | null; leurres?: [number, string][]; messageNon?: string; messageOui?: string }
  | { type: "liste"; label: string; lettre: string; placeholder: string; attendu: number[]; leurres?: [number[], string][] }
  | { type: "choix"; options: OptionEcran[]; bonne: string; messages?: Record<string, string>; explication: string }
  | {
      type: "designation";
      nature: "point" | "vecteur";
      label: string;
      labelLatex: string;
      figure: FigureSommets;
      /** Exemple du champ : une désignation lisible et FAUSSE. */
      exemple: string;
      juste: (noms: string[]) => boolean;
      cible?: (noms: string[]) => string | null;
    };

export interface EtapeV {
  id: string;
  libelle: string;
  consigne: Frag[];
  consigneEcran?: Frag[];
  saisie: SaisieEtape;
  aide1: AideEcran;
  aide2: AideEcran | null;
  reponse: Frag[];
  recap: Frag[];
  /** Corrigé de l'étape (sans lettre : posée par `definitionEtapes`). */
  corrige: EtapeCorrection[];
}

export const NEXISTE_PAS = "\u0003nexistepas";
export const AUCUNE = "\u0003aucune";

const lireNoms = (fig: FigureSommets, nature: "point" | "vecteur", texte: string): string[] | null => {
  const noms = lireNomsDesignation(texte ?? "");
  if (!noms || noms.length !== POINTS_PAR_NATURE[nature]) return null;
  if (noms.some((n) => !fig.points.some((p) => p.nom === n))) return null;
  if (new Set(noms).size !== noms.length) return null;
  return noms;
};

function messageIllisibleEtape(s: SaisieEtape): string {
  switch (s.type) {
    case "triplet":
      return s.nature === "point" ? ILLISIBLE.coordonnee : ILLISIBLE.composante;
    case "nombres":
      return s.illisible ?? ILLISIBLE.nombre;
    case "exact":
      return s.illisible ?? ILLISIBLE.exact;
    case "existence":
      return `Nombre non reconnu : écris un nombre, par exemple −3, 13/7 ou 2,5, ou choisis « N'existe pas ».${FIN}`;
    case "liste":
      return `Valeur non reconnue : écris chaque valeur de ${s.lettre} dans sa case, par exemple −3, 13/7 ou 2,5.${FIN}`;
    case "choix":
      return "";
    case "designation":
      return s.nature === "point"
        ? `Point non reconnu : touche un point de la figure, ou écris son nom, par exemple ${s.exemple}.${FIN}`
        : `Vecteur non reconnu : touche son origine puis son extrémité sur la figure, ou écris leurs deux noms dans l'ordre, par exemple ${s.exemple}.${FIN}`;
  }
}

function modeEtape(s: SaisieEtape): ModeEcran {
  switch (s.type) {
    case "triplet":
      return champsTriplet(s.indice, s.nom, s.nature, s.placeholder ?? EX_NOMBRE);
    case "nombres":
      return { type: "champs", champs: s.champs.map((c) => ({ label: c.label, labelLatex: c.labelLatex, placeholder: c.placeholder })), ...(s.enLigne ? { enLigne: true } : {}) };
    case "exact":
      return { type: "champs", champs: [{ label: s.label, labelLatex: s.labelLatex, placeholder: s.placeholder, ...(s.aideSaisie ? { aideSaisie: s.aideSaisie } : {}) }] };
    case "existence":
      return { type: "champs", champs: [{ label: s.label, labelLatex: s.labelLatex, placeholder: s.placeholder, saisie: { type: "existence", valeur: NEXISTE_PAS } }] };
    case "liste":
      return {
        type: "champs",
        champs: [
          {
            label: s.label,
            labelLatex: `${s.lettre}=`,
            placeholder: s.placeholder,
            saisie: {
              type: "liste",
              ajouter: "+ Ajouter une valeur",
              etiquette: (i, n) => (n === 1 ? `${s.lettre}=` : `${s.lettre}_{${i + 1}}=`),
              aucune: { libelle: "Aucune valeur", auMoinsUne: "Au moins une valeur", valeur: AUCUNE },
            },
          },
        ],
      };
    case "choix":
      return { type: "choix", options: s.options };
    case "designation":
      return { type: "champs", champs: [{ label: s.label, labelLatex: s.labelLatex, placeholder: `ex : ${s.exemple}`, saisie: { type: "sommets", nature: s.nature, figure: s.figure } }] };
  }
}

const lireListe = (texte: string): number[] | null => {
  const morceaux = texte.split(";").map((m) => m.trim()).filter((m) => m !== "");
  if (morceaux.length === 0) return null;
  const v = morceaux.map((m) => lireNombreV(m));
  return v.some((x) => x === null) ? null : (v as number[]);
};

function diagnostiquerEtape(s: SaisieEtape, v: string[]): StatutVerification[] {
  switch (s.type) {
    case "triplet":
      return statutsTriplet(v, s.attendu, s.unites);
    case "nombres":
      return s.champs.map((c, i) => {
        const x = lireNombreV(v[i] ?? "", s.unites);
        if (x === null) return "parse_error";
        if (c.tolerance !== undefined) return Math.abs(x - c.attendu) <= c.tolerance + 1e-12 ? "correct" : "not_equivalent";
        return proche(x, c.attendu) ? "correct" : "not_equivalent";
      });
    case "exact": {
      const x = lireNombreV(v[0] ?? "");
      if (x === null) return ["parse_error"];
      return [proche(x, s.attendu) ? "correct" : "not_equivalent"];
    }
    case "existence": {
      if (v[0] === NEXISTE_PAS) return [s.attendu === null ? "correct" : "not_equivalent"];
      const x = lireNombreV(v[0] ?? "");
      if (x === null) return ["parse_error"];
      return [s.attendu !== null && proche(x, s.attendu) ? "correct" : "not_equivalent"];
    }
    case "liste": {
      if (v[0] === AUCUNE) return [s.attendu.length === 0 ? "correct" : "not_equivalent"];
      const x = lireListe(v[0] ?? "");
      if (!x) return ["parse_error"];
      if (x.length !== s.attendu.length) return ["not_equivalent"];
      const restants = [...s.attendu];
      for (const y of x) {
        const k = restants.findIndex((c) => proche(y, c));
        if (k < 0) return ["not_equivalent"];
        restants.splice(k, 1);
      }
      return ["correct"];
    }
    case "choix":
      return [v[0] === s.bonne ? "correct" : "not_equivalent"];
    case "designation": {
      const noms = lireNoms(s.figure, s.nature, v[0] ?? "");
      if (!noms) return ["parse_error"];
      return [s.juste(noms) ? "correct" : "not_equivalent"];
    }
  }
}

function piegeEtape(s: SaisieEtape, v: string[]): Frag[] | null {
  if (diagnostiquerEtape(s, v).every((x) => x === "correct")) return null;
  switch (s.type) {
    case "triplet":
      return piegeTriplet(v, s.attendu, s.candidats ?? [], s.unites);
    case "nombres": {
      const x = s.champs.map((_, i) => lireNombreV(v[i] ?? "", s.unites));
      if (x.some((y) => y === null)) return null;
      const pres = (a: number, b: number, i: number) => (s.champs[i].tolerance !== undefined ? Math.abs(a - b) <= s.champs[i].tolerance! + 1e-12 : proche(a, b));
      for (const c of s.candidats ?? []) if (c.valeurs.every((y, i) => pres(x[i] as number, y, i)) && !c.valeurs.every((y, i) => pres(y, s.champs[i].attendu, i))) return [tx(c.message)];
      const m = s.cible?.(x);
      return m ? [tx(m)] : null;
    }
    case "exact": {
      const x = lireNombreV(v[0] ?? "");
      if (x === null) return null;
      if (proche(x, s.attendu * s.attendu) && !proche(s.attendu, 1)) return [tx("C'est le carré de la longueur : prends la racine carrée.")];
      for (const [y, m] of s.leurres ?? []) if (proche(x, y) && !proche(y, s.attendu)) return [tx(m)];
      return null;
    }
    case "existence": {
      if (v[0] === NEXISTE_PAS) return s.messageNon ? [tx(s.messageNon)] : null;
      if (s.attendu === null) return s.messageOui ? [tx(s.messageOui)] : null;
      const x = lireNombreV(v[0] ?? "");
      if (x === null) return null;
      for (const [y, m] of s.leurres ?? []) if (proche(x, y) && !proche(y, s.attendu)) return [tx(m)];
      return null;
    }
    case "liste": {
      if (v[0] === AUCUNE) return null;
      const x = lireListe(v[0] ?? "");
      if (!x) return null;
      for (const [vals, m] of s.leurres ?? [])
        if (vals.length === x.length && vals.every((y) => x.some((z) => proche(y, z))) && !(vals.length === s.attendu.length && vals.every((y) => s.attendu.some((z) => proche(y, z))))) return [tx(m)];
      if (s.attendu.length === 2 && x.length === 1 && s.attendu.some((y) => proche(y, x[0]))) return [tx("Il manque une valeur : une équation du second degré peut avoir deux solutions.")];
      return null;
    }
    case "choix": {
      const m = s.messages?.[v[0]];
      return m ? [tx(m)] : null;
    }
    case "designation": {
      const noms = lireNoms(s.figure, s.nature, v[0] ?? "");
      if (!noms) return null;
      const m = s.cible?.(noms);
      return m ? [tx(m)] : null;
    }
  }
}

function approcheeEtape(s: SaisieEtape, v: string[]): string | null {
  if (s.type === "triplet") return approcheeTriplet(v, s.attendu);
  if (s.type === "exact" && estApproche(v[0] ?? "", s.attendu)) return `C'est une valeur approchée : on demande la valeur exacte (avec une racine si besoin, par exemple 3√5).${FIN}`;
  if (s.type === "nombres") for (let i = 0; i < s.champs.length; i++) if (s.champs[i].tolerance === undefined && estApproche(v[i] ?? "", s.champs[i].attendu)) return `C'est une valeur approchée : on demande la valeur exacte (une fraction comme 7/3 si besoin).${FIN}`;
  return null;
}

export interface OptionsDefinition<E> {
  etapes: (e: E) => EtapeV[];
  consigneGenerale: (e: E) => Frag[];
  /** Figure de l'énoncé (jamais sur un écran de désignation : la figure touchable la remplace). */
  figure?: (e: E) => string | null;
  apercuEnonce?: (e: E) => Frag[];
}

/** Mémoïsation des étapes d'une instance (les écrans les relisent à chaque rendu). */
const CACHE = new WeakMap<object, EtapeV[]>();

export function definitionEtapes<E extends object>(o: OptionsDefinition<E>): DefinitionEcrans<E, string> {
  const etapes = (e: E): EtapeV[] => {
    let r = CACHE.get(e);
    if (!r) {
      r = o.etapes(e);
      CACHE.set(e, r);
    }
    return r;
  };
  const et = (e: E, p: string): EtapeV => etapes(e).find((x) => x.id === p) ?? etapes(e)[0];
  return {
    phases: (e) => etapes(e).map((x) => x.id),
    estChoix: (e, p) => et(e, p).saisie.type === "choix",
    mode: (e, p) => modeEtape(et(e, p).saisie),
    libelle: (e, p) => et(e, p).libelle,
    consigneGenerale: o.consigneGenerale,
    figure: (e, p) => (et(e, p).saisie.type === "designation" ? null : (o.figure?.(e) ?? null)),
    consigne: (e, p) => et(e, p).consigne,
    consigneEcran: (e, p) => et(e, p).consigneEcran ?? et(e, p).consigne,
    approchee: (e, p, v) => approcheeEtape(et(e, p).saisie, v),
    aide1: (e, p) => et(e, p).aide1,
    aide2: (e, p) => et(e, p).aide2,
    aidesChoixDeuxNiveaux: true,
    diagnostiquer: (e, p, v) => diagnostiquerEtape(et(e, p).saisie, v),
    piege: (e, p, v) => piegeEtape(et(e, p).saisie, v),
    piegeChoixRevele: true,
    bonneOption: (e, p) => {
      const s = et(e, p).saisie;
      return s.type === "choix" ? s.bonne : "";
    },
    explicationChoix: (e, p) => {
      const s = et(e, p).saisie;
      return s.type === "choix" ? s.explication : "";
    },
    messageIllisible: (e, p) => messageIllisibleEtape(et(e, p).saisie),
    reponseAttendue: (e, p) => et(e, p).reponse,
    recap: (e, p) => et(e, p).recap,
    correction: (e) => etapes(e).flatMap((x, i) => x.corrige.map((c) => ({ ...c, sousQuestion: lettreEtape(i) }))),
    ...(o.apercuEnonce ? { apercuEnonce: o.apercuEnonce } : {}),
  };
}
