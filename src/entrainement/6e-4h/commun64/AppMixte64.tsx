import { useState } from "react";
import type { ReactNode } from "react";
import { genererAvecCode, lireCodeDepuisUrl } from "../../export/codeExercice";
import { tirerSansCasParticulier } from "../../export/casParticulierFacultatif";

/**
 * Appli « mixte » des copies 6e (4h) qui réunissent DEUX générateurs 6e (6h) faits sur mesure (64gen9 : limites
 * exponentielles 6gen6 + limites logarithmiques 6gen17 ; 64gen10 : graphique de la dérivée 6gen8 + 6gen20). Même
 * principe que `5e-6h/commun56/AppMixte56.tsx` (qui, lui, associe une appli copiée et le socle d'écrans) : cette appli
 * tient l'exercice courant et rend l'appli copiée de SON côté, montée avec `premier` (l'exercice imposé) et `controle`
 * (« Nouvel exercice » et `SelecteurVarianteDev` passent par ici). Chaque exercice remonte l'appli (`key`) : aucun état
 * ne passe d'un exercice à l'autre, ni d'un côté à l'autre.
 * - premier exercice : `?code=` (QR code des feuilles) rejoué avec les MÊMES fonctions que l'adaptateur papier mixte
 *   (`genererAvecCode(code, catalogue, genererLibre, genererVariante)`), sinon tirage libre ;
 * - « Nouvel exercice » : nouveau tirage libre ; sélecteur : variante choisie (catalogue complet, ids uniques).
 */

export interface ControleMixte64 {
  /** Catalogue complet (les deux côtés), pour `SelecteurVarianteDev`. */
  catalogue: { id: string; label: string }[];
  /** « Nouvel exercice » : la parente tire l'exercice suivant. */
  suivant: () => void;
  /** Variante forcée par le sélecteur. */
  variante: (id: string) => void;
}

export interface PropsCote64<X> {
  /** Exercice imposé par la parente (absent : comportement d'origine de l'appli copiée). */
  premier?: X;
  controle?: ControleMixte64;
}

interface Props<A, B> {
  catalogue: { id: string; label: string }[];
  /** Tirage libre (le même que celui de l'adaptateur papier mixte : un `?code=` libre rejoue le même exercice). */
  genererLibre: () => A | B;
  genererVariante: (id: string) => A | B;
  /** Tirage NEUF (premier exercice sans `?code=`, « Nouvel exercice », variante choisie) : par défaut `genererLibre` /
   * `genererVariante` ; une appli peut y écarter un cas particulier facultatif. */
  tirerNeuf?: (id?: string) => A | B;
  estB: (x: A | B) => x is B;
  rendreA: (props: PropsCote64<A> & { key: number }) => ReactNode;
  rendreB: (props: PropsCote64<B> & { key: number }) => ReactNode;
}

export function AppMixte64<A, B>(props: Props<A, B>) {
  const neuf = (id?: string): A | B => (props.tirerNeuf ? props.tirerNeuf(id) : id === undefined ? tirerSansCasParticulier(undefined, props.genererLibre) : tirerSansCasParticulier(undefined, () => props.genererVariante(id), id));
  const [courant, setCourant] = useState<{ x: A | B; cle: number }>(() => {
    const code = lireCodeDepuisUrl();
    const x = code ? genererAvecCode<A | B>(code, props.catalogue, props.genererLibre, props.genererVariante) : neuf();
    return { x, cle: 0 };
  });
  const controle: ControleMixte64 = {
    catalogue: props.catalogue,
    suivant: () => setCourant((c) => ({ x: neuf(), cle: c.cle + 1 })),
    variante: (id) => setCourant((c) => ({ x: neuf(id), cle: c.cle + 1 })),
  };
  if (props.estB(courant.x)) return <>{props.rendreB({ key: courant.cle, premier: courant.x, controle })}</>;
  return <>{props.rendreA({ key: courant.cle, premier: courant.x as A, controle })}</>;
}
