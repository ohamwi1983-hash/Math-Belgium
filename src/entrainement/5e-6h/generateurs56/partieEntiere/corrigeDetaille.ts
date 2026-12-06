import type { EtapeCorrection } from "../../../export/genererFeuilleExercices";
import { calcul, latex, ligne, piege, resultat, texte, utilise } from "../../../export/corrigeTableau";
import { latexF } from "../../commun56/fraction56";
import type { ExercicePartieEntiere } from "./index";
import { aL } from "./index";
import { argL, COURS_4, equationL, limL, nomF, reponse } from "./format";
import { coursPoint } from "../communContinuite";

/**
 * Corrigé détaillé « comme au tableau » de `56gen77`, une lettre par écran : a) trois parties entières (encadrement entre
 * deux entiers consécutifs) ; b) E(px + q) = k ⟺ k ⩽ px + q < k + 1 ; c) limites de E ou de D en a ; d) conclusion.
 */

const t = texte;
const f = latex;
type E = ExercicePartieEntiere;

function lignesEquation(e: E) {
  const lignes = [ligne(`${equationL(e)}\\iff ${e.k}\\leqslant ${argL(e)}<${e.k + 1}`, "définition de la partie entière")];
  if (e.variante === "E") return lignes;
  if (e.q !== 0) lignes.push(ligne(`\\iff ${e.k - e.q}\\leqslant ${e.p === 1 ? "" : e.p === -1 ? "-" : e.p}x<${e.k + 1 - e.q}`, `on ${e.q > 0 ? "retire" : "ajoute"} ${Math.abs(e.q)}`));
  if (e.p !== 1) {
    const [b1, b2] = e.bornes;
    lignes.push(
      e.p > 0
        ? ligne(`\\iff ${latexF(b1)}\\leqslant x<${latexF(b2)}`, `on divise par ${e.p}`)
        : ligne(`\\iff ${latexF(b1)}<x\\leqslant ${latexF(b2)}`, `on divise par ${e.p} (négatif) : les inégalités changent de sens`.replace("-", "−")),
    );
  }
  return lignes;
}

function lignesLimites(e: E) {
  const a = aL(e);
  const n = e.aN;
  if (e.variante === "E") {
    if (e.aD === 0)
      return [
        ligne(`${n - 1}\\leqslant x<${n}\\implies E(x)=${n - 1}`, "juste à gauche de a"),
        ligne(`${limL(e, "-")}=${n - 1}`, "E est constante juste avant a"),
        ligne(`${limL(e, "+")}=${n}`, "juste à droite, E(x) = a"),
      ];
    return [ligne(`${n}<x<${n + 1}\\implies E(x)=${n}`, "tout près de a, des deux côtés"), ligne(`${limL(e, "-")}=${limL(e, "+")}=${n}`, "E est constante près de a")];
  }
  if (e.aD === 0)
    return [
      ligne(`${n - 1}\\leqslant x<${n}\\implies D(x)=x-${n - 1 < 0 ? `(${n - 1})` : n - 1}`, "juste à gauche de a"),
      ligne(`${limL(e, "-")}=${n}-${n - 1 < 0 ? `(${n - 1})` : n - 1}=1`, "on remplace x par a"),
      ligne(`${limL(e, "+")}=${a}-${n < 0 ? `(${n})` : n}=0`, "juste à droite, E(x) = a"),
    ];
  return [
    ligne(`${n}<x<${n + 1}\\implies D(x)=x-${n < 0 ? `(${n})` : n}`, "tout près de a"),
    ligne(`${limL(e, "-")}=${limL(e, "+")}=${a}-${n < 0 ? `(${n})` : n}=${latexF(e.image)}`, "x − n est un polynôme, continu"),
  ];
}

export function correctionDetailleePartieEntiere(e: E): EtapeCorrection[] {
  const a = aL(e);
  const F = nomF(e);
  const egal = e.aD !== 0;
  return [
    utilise("a", [t(`E(x) est le plus grand entier inférieur ou égal à x ${COURS_4} : on encadre x entre deux entiers qui se suivent, E(x) est le plus petit.`)]),
    calcul("a", e.images.map((im) => ligne(`${im.encadrement}\\implies E(${im.l})=${im.e}`, im.nature === "negatif" ? "nombre négatif : l'entier juste en dessous" : im.nature === "pi" ? "π ≈ 3,14" : im.nature === "racine" ? "encadrement par deux carrés parfaits" : "nombre positif"))),
    resultat("a", reponse(e, "images")),
    piege("a", [t("Pour un nombre négatif, recopier le nombre avant la virgule : "), f(`E(${e.images[1].l})`), t(" vaut "), f(`${e.images[1].e}`), t(", pas "), f(`${e.images[1].e + 1}`), t(".")]),
    utilise("b", [t("E(X) = k signifie k ⩽ X < k + 1 : k est compris, k + 1 ne l'est pas.")]),
    calcul("b", lignesEquation(e)),
    resultat("b", reponse(e, "equation")),
    piege("b", e.p < 0 ? [t("Oublier de changer le sens des inégalités en divisant par un nombre négatif.")] : [t("Fermer le crochet en "), f(e.variante === "E" ? `${e.k + 1}` : latexF(e.bornes[1])), t(" : cette valeur donne une partie entière égale à "), f(`${e.k + 1}`), t(".")]),
    utilise("c", [t(e.variante === "E" ? "Entre deux entiers, E est constante ; à chaque entier, son graphique fait un saut de 1." : "Entre deux entiers n et n + 1, D(x) = x − n : une droite qui monte de 0 vers 1 et retombe à 0 à chaque entier.")]),
    calcul("c", lignesLimites(e)),
    resultat("c", reponse(e, "limites")),
    piege("c", [t("Confondre la valeur en a et la limite à gauche : en un entier, elles sont différentes.")]),
    utilise("d", [t(`Définition de la continuité en un réel ${coursPoint(1)} : a dans le domaine, et limite en a égale à l'image.`)]),
    calcul("d", egal ? [ligne(`${limL(e, "-")}=${limL(e, "+")}=${F}(${a})=${latexF(e.image)}`, "les deux critères sont vérifiés")] : [ligne(`${limL(e, "-")}=${latexF(e.gauche)}\\neq ${latexF(e.droite)}=${limL(e, "+")}`, `pas de limite en a : ${F} fait un saut`)]),
    resultat("d", reponse(e, "conclusion")),
    piege("d", [t(`Croire que ${F} est continue en a parce que ${F}(a) existe.`)]),
  ];
}
