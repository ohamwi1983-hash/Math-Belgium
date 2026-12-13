import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { EtapeV } from "../communVectorielle/etapes";
import { etapeArrivee, etapeComposantes, etapeMultiple } from "../communVectorielle/briques";
import { add, colL, l, mul, nbL, pointL, sub, t, vecColL, vecL } from "../communVectorielle";
import type { ExercicePR } from "./index";
import { pointM, pt, vecteurRelation } from "./index";

/** Couche C de `56gen132`. */
type E = ExercicePR;

const relationL = (e: E) => `${vecL(`${e.noms.depart}M`)}=${nbL(e.k)}\\,${vecL(`${e.noms.v1}${e.noms.v2}`)}`;

export function donnees(e: E): Frag[] {
  if (e.famille === "translation") return [t("Dans un repère orthonormé de l'espace, on donne le point "), l(pointL("A", e.A)), t(" et le vecteur "), l(vecColL("u", e.u)), t(".")];
  if (e.famille === "symetrique") return [t("Dans un repère orthonormé de l'espace, on donne les points "), l(pointL("A", e.A)), t(" et "), l(pointL("B", e.B)), t(".")];
  return [t("Dans un repère orthonormé de l'espace, on donne les points "), l(pointL("A", e.A)), t(", "), l(pointL("B", e.B)), t(" et "), l(pointL("C", e.C)), t(". Le point M est tel que "), l(relationL(e)), t(".")];
}

export function consignePapier(e: E): Frag[] {
  if (e.famille === "translation") return [t("Calcule les coordonnées du point A′, image de A par la translation de vecteur "), l("\\vec{u}"), t(".")];
  if (e.famille === "symetrique") return [t("Calcule les coordonnées du point A′, symétrique de A par rapport à B.")];
  return [t("Calcule les coordonnées du point M.")];
}

export function etapesPR(e: E): EtapeV[] {
  if (e.famille === "translation") {
    const s = etapeArrivee("image", "A", e.A, "A'", e.u, "\\vec{u}", {
      libelle: "Image A′",
      consigne: [t("Calcule les coordonnées de A′, image de A par la translation de vecteur "), l("\\vec{u}"), t(".")],
    });
    return [{ ...s, corrige: [...s.corrige] }];
  }
  if (e.famille === "symetrique") {
    const ab = sub(e.B, e.A);
    const s1 = etapeComposantes("vecteur", "A", e.A, "B", e.B, { consigne: [t("A′ est le symétrique de A par rapport à B : B est le milieu de [AA′], donc "), l("\\overrightarrow{BA'}=\\overrightarrow{AB}"), t(". Calcule d'abord les composantes de "), l("\\overrightarrow{AB}"), t(".")] });
    const s2 = etapeArrivee("image", "B", e.B, "A'", ab, "\\overrightarrow{AB}", {
      libelle: "Symétrique A′",
      consigne: [t("Calcule les coordonnées de A′.")],
      candidats: [
        { valeur: mul(add(e.A, e.B), 0.5), message: "C'est le milieu de [AB]. Le symétrique de A par rapport à B est plus loin : B est le milieu de [AA′]." },
        { valeur: sub(mul(e.A, 2), e.B), message: "C'est le symétrique de B par rapport à A. Ici, on part de B (le centre) et on ajoute les composantes de AB." },
        { valeur: add(e.A, ab), message: "On obtient B : il faut partir de B et ajouter encore une fois les composantes de AB." },
      ],
    });
    return [s1, s2];
  }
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
  return [l(pointL(e.famille === "relation" ? "M" : "A'", m))];
}
