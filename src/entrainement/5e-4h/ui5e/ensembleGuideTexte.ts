import type { EnsembleReelGuide } from "../core5e/domaineDefinition.types";
import { decoderLigne, encoderLigne, VALEUR_VIDE } from "./ecransTrigo.types";

/**
 * Ensemble construit avec `EnsembleReelGuideBuilder` (« ℝ (tout) », « ℝ (sauf) », « Intervalle(s) », « ∅ (vide) »)
 * → écriture lue par les vérifications qui lisaient un ensemble TAPÉ (`lireEnsemble` de `moteur5e/ensemblesReels.ts`) :
 * « ℝ », « ℝ ∖ {a ; b} », « ]−∞ ; a] ∪ [b ; +∞[ », « ∅ ». Partagé par le mode « ensemble » du socle d'écrans
 * (`EtapeEcransTrigo`, lot 2 de la saisie) et par les écrans « voie 1 » du lot 1 (`5e-6h/commun56/ecransVoie1.tsx`).
 */
export function guideVersTexte(g: EnsembleReelGuide): string {
  if (g.forme === "reel") return "ℝ";
  if (g.forme === "prive_points") return `ℝ ∖ {${g.points.map(nombreVersTexte).join(" ; ")}}`;
  if (g.morceaux.length === 0) return "∅";
  return g.morceaux
    .map((m) => `${m.infInclus && m.inf !== null ? "[" : "]"}${m.inf === null ? "-∞" : nombreVersTexte(m.inf)} ; ${m.sup === null ? "+∞" : nombreVersTexte(m.sup)}${m.supInclus && m.sup !== null ? "]" : "["}`)
    .join(" ∪ ");
}

/** Borne lue par le constructeur (entier, décimal ou fraction a/b) → écriture exacte « a/b » (les lecteurs
 * rationnels comparent des fractions exactes). */
export function nombreVersTexte(x: number): string {
  if (Number.isInteger(x)) return String(x);
  for (let d = 2; d <= 10000; d++) {
    const n = Math.round(x * d);
    if (Math.abs(n / d - x) < 1e-12 * Math.max(1, Math.abs(x))) return `${n}/${d}`;
  }
  return String(x);
}

/** Lignes du mode « intervalles » du socle (crochets à bascule, bornes tapées) → écriture lue par `lireEnsemble`
 * (« ]−inf ; 2] ∪ [3 ; 3] », « ∅ ») ; une saisie qui n'est pas en lignes est rendue telle quelle. */
export function lignesVersTexte(valeurs: string[]): string {
  if (valeurs.length === 1 && valeurs[0] === VALEUR_VIDE) return "∅";
  if (!valeurs.every((v) => v.includes("\u0001"))) return valeurs.join(" ");
  return valeurs
    .map((v) => {
      const l = decoderLigne(v);
      return `${l.ouvrant}${l.gauche.trim()} ; ${l.droite.trim()}${l.fermant}`;
    })
    .join(" ∪ ");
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
