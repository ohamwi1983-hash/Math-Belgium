// Copie 6e (4h) de `5e-6h/generateurs56/pointCube/etapes.ts` (64gen30 ← 56gen135, chantier GÉNÉRATEURS A du chapitre 3 « Calcul vectoriel dans l'espace », 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { calcul, ligne, piege, resultat, utilise } from "../../../export/corrigeTableau";
import type { EtapeV } from "../../../5e-6h/generateurs56/communVectorielle/etapes";
import { add, coefL, egauxV, l, mul, t, vecL } from "../../../5e-6h/generateurs56/communVectorielle";
import { COURS_VECTEURS_ESPACE_64 } from "../../commun64/coursPointsVecteurs64";
import type { ExercicePC } from "./index";
import { description, nomPoint, vecteurRep } from "./index";

/** Couche C de `64gen30` (copie de 56gen135 ; renvoi au cours par notion). */
type E = ExercicePC;

const termeL = (k: number, rep: [string, string], premier: boolean) => `${coefL(k, premier)}${vecL(rep[0] + rep[1])}`;
export const relationL = (e: E) => `${vecL(`${e.depart}M`)}=${termeL(e.termes[0].coef, e.termes[0].rep, true)}${termeL(e.termes[1].coef, e.termes[1].rep, false)}`;

export function donnees(e: E): Frag[] {
  const extras = e.scene.extras.map((n) => `${n} est ${description(e, n)}`).join(", ");
  return [t("On considère le cube ABCDEFGH (base ABCD ; E, F, G, H au-dessus de A, B, C, D). Sur la figure, "), t(extras), t(". Le point M est défini par "), l(relationL(e)), t(".")];
}

export function consignePapier(_e: E): Frag[] {
  return [t("Le point M est l'un des points nommés de la figure : lequel ? Justifie en construisant la relation pas à pas.")];
}

/** Message d'erreur selon le point désigné (erreurs typiques). */
function cibleErreur(e: E, etape: 1 | 2, q: string): string | null {
  const p = e.scene.points[q];
  const X = e.scene.points[e.depart];
  const [t1, t2] = e.termes;
  const u1 = mul(vecteurRep(t1.rep), t1.coef);
  const u2 = mul(vecteurRep(t2.rep), t2.coef);
  if (q === e.depart) return "C'est le point de départ : il faut encore se déplacer.";
  if (etape === 1) {
    if (egauxV(p, add(X, mul(u1, -1)))) return "Regarde le sens : on va dans le sens du vecteur si le coefficient est positif, dans le sens contraire s'il est négatif.";
    if (Math.abs(Math.abs(t1.coef) - 0.5) < 1e-9 && egauxV(p, add(X, mul(vecteurRep(t1.rep), Math.sign(t1.coef))))) return "Le coefficient ½ : on ne parcourt que la moitié de la longueur du vecteur.";
    if (egauxV(p, add(e.scene.points[t1.rep[0]], u1))) return `Le vecteur doit partir de ${e.depart} : on trace un vecteur égal qui part de ${e.depart}.`;
    return null;
  }
  if (egauxV(p, e.t1)) return "C'est le point atteint avec le premier terme : il faut encore ajouter le second.";
  if (egauxV(p, add(e.t1, mul(u2, -1)))) return "Regarde le sens du second vecteur (et le signe de son coefficient).";
  if (Math.abs(Math.abs(t2.coef) - 0.5) < 1e-9 && egauxV(p, add(e.t1, mul(vecteurRep(t2.rep), Math.sign(t2.coef))))) return "Le coefficient ½ : on ne parcourt que la moitié de la longueur du second vecteur.";
  if (egauxV(p, add(X, u2))) return "Le second vecteur part du point atteint après le premier terme, pas du point de départ.";
  return null;
}

function etapeDeplacement(e: E, etape: 1 | 2): EtapeV {
  const tm = e.termes[etape - 1];
  const origine = etape === 1 ? e.depart : nomPoint(e, e.t1);
  const cible = etape === 1 ? e.t1 : e.m;
  const nomCible = nomPoint(e, cible);
  const vL = vecL(tm.rep[0] + tm.rep[1]);
  const ecriture = `${coefL(tm.coef)}${vL}`;
  const sens = tm.coef < 0 ? "dans le sens contraire de" : "dans le sens de";
  const fraction = Math.abs(tm.coef) === 0.5 ? "la moitié de la longueur de" : "la longueur de";
  const consigne: Frag[] =
    etape === 1
      ? [t("Désigne le point atteint en partant de "), l(e.depart), t(" avec le vecteur "), l(ecriture), t(".")]
      : [t("Désigne le point M sur la figure.")];
  const lignes =
    etape === 1
      ? [ligne(`${vecL(e.depart + nomCible)}=${ecriture}`, `on part de ${e.depart} ${sens} ${tm.rep[0]}${tm.rep[1]}, sur ${fraction} [${tm.rep[0]}${tm.rep[1]}]`)]
      : [
          ligne(`${vecL(`${e.depart}M`)}=${vecL(e.depart + origine)}${coefL(tm.coef, false)}${vL}`, "écran précédent"),
          ligne(`=${vecL(e.depart + origine)}+${vecL(origine + nomCible)}`, `on part de ${origine} ${sens} ${tm.rep[0]}${tm.rep[1]}, sur ${fraction} [${tm.rep[0]}${tm.rep[1]}]`),
          ligne(`=${vecL(e.depart + nomCible)}`, "relation de Chasles"),
        ];
  return {
    id: etape === 1 ? "premier" : "point",
    libelle: etape === 1 ? "Premier déplacement" : "Le point M",
    consigne,
    saisie: {
      type: "designation",
      nature: "point",
      label: etape === 1 ? "Point atteint" : "Point M",
      labelLatex: etape === 1 ? "\\text{point}=" : "M=",
      figure: e.touchable,
      exemple: e.exemple,
      juste: (noms) => egauxV(e.scene.points[noms[0]], cible),
      cible: (noms) => cibleErreur(e, etape, noms[0]),
    },
    aide1: { texte: [t("Le vecteur "), l(`k\\,\\overrightarrow{UV}`), t(" a la direction de (UV), le sens de U vers V si k > 0 (le sens contraire si k < 0) et une longueur |k| fois celle de [UV]. On le fait partir du point où l'on se trouve.")] },
    aide2: { texte: [t("Pars de "), l(origine), t(" et déplace-toi "), t(sens), t(" "), l(vL), t(", sur "), t(fraction), t(" "), l(`[${tm.rep[0]}${tm.rep[1]}]`), t(".")] },
    reponse: [t(etape === 1 ? `Le point ${nomCible}.` : `M est le point ${nomCible}.`)],
    recap: etape === 1 ? [l(`${vecL(e.depart + nomCible)}=${ecriture}`)] : [t(`M = ${nomCible}`)],
    corrige: [
      utilise(undefined, [t(`Un vecteur peut partir de n'importe quel point ${COURS_VECTEURS_ESPACE_64} ; `), l("k\\,\\vec{u}"), t(" : même direction, sens selon le signe de k, longueur multipliée par |k|. Relation de Chasles.")]),
      calcul(undefined, lignes),
      resultat(undefined, [t(etape === 1 ? `On arrive en ${nomCible} (${description(e, nomCible)}).` : `M est le point ${nomCible} (${description(e, nomCible)}).`)]),
      piege(undefined, [t(etape === 1 ? "Le vecteur ne reste pas à sa place sur la figure : on trace un vecteur égal qui part du point de départ." : "Le second vecteur part du point atteint, pas du point de départ.")]),
    ],
  };
}

export const etapesPC = (e: E): EtapeV[] => [etapeDeplacement(e, 1), etapeDeplacement(e, 2)];

export function reponseBreve(e: E): Frag[] {
  const n = nomPoint(e, e.m);
  return [t(`M est le point ${n} (${description(e, n)}).`)];
}
