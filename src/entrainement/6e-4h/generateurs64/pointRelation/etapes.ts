// Copie 6e (4h) de `5e-6h/generateurs56/pointRelation/etapes.ts` (64gen32 ← 56gen132, chantier GÉNÉRATEURS A du chapitre 3 « Calcul vectoriel dans l'espace », 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { EtapeV } from "../../../5e-6h/generateurs56/communVectorielle/etapes";
import { etapeArrivee, etapeComposantes, etapeMultiple } from "../../../5e-6h/generateurs56/communVectorielle/briques";
import { add, colL, l, mul, nbL, pointL, t, vecL } from "../../../5e-6h/generateurs56/communVectorielle";
import type { ExercicePR } from "./index";
import { pointM, pt, vecteurRelation } from "./index";

/** Couche C de `64gen32` (copie de 56gen132 : seule la famille « relation » est gardée). */
type E = ExercicePR;

const relationL = (e: E) => `${vecL(`${e.noms.depart}M`)}=${nbL(e.k)}\\,${vecL(`${e.noms.v1}${e.noms.v2}`)}`;

export function donnees(e: E): Frag[] {
  return [t("Dans un repère orthonormé de l'espace, on donne les points "), l(pointL("A", e.A)), t(", "), l(pointL("B", e.B)), t(" et "), l(pointL("C", e.C)), t(". Le point M est tel que "), l(relationL(e)), t(".")];
}

export function consignePapier(_e: E): Frag[] {
  return [t("Calcule les coordonnées du point M.")];
}

export function etapesPR(e: E): EtapeV[] {
  const { depart, v1, v2 } = e.noms;
  const w = vecteurRelation(e);
  const kw = mul(w, e.k);
  const s1 = etapeComposantes("vecteur", v1, pt(e, v1), v2, pt(e, v2));
  const s2 = etapeMultiple("multiple", e.k, `${v1}${v2}`, w, { libelle: `${nbL(e.k).replace("{,}", ",")}·${v1}${v2}` });
  const s3 = etapeArrivee("point", depart, pt(e, depart), "M", kw, `${nbL(e.k)}\\,${vecL(`${v1}${v2}`)}`, {
    libelle: "Coordonnées de M",
    candidats: [
      { valeur: add(pt(e, v1), kw), message: `La relation part de ${depart} : M = ${depart} + les composantes du vecteur, pas ${v1} + …` },
      { valeur: add(pt(e, depart), w), message: "Tu as oublié le coefficient : on ajoute les composantes du vecteur multiplié." },
    ],
  });
  void colL;
  return [s1, s2, s3];
}

export function reponseBreve(e: E): Frag[] {
  const m = pointM(e);
  return [l(pointL("M", m))];
}
