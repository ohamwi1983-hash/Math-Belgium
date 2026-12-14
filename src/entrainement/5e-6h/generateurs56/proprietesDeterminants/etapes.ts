import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { calcul, ligne, piege, resultat, utilise } from "../../../export/corrigeTableau";
import type { EtapeS, Mat } from "../communSystemes";
import { champN, det, l, matriceL, opt, saisieChoix, saisieNombres, signe, t } from "../communSystemes";
import { sommeProduitsL } from "../determinantCalcul/etapes";
import { sarrus, produit } from "../communSystemes";
import type { ExercicePD, Propriete, Transfo } from "./index";
import { appliquerTransfo, facteurTransfo } from "./index";

type E = ExercicePD;
const R = (colonnes: boolean, k: number) => `${colonnes ? "C" : "L"}_{${k + 1}}`;
const RT = (colonnes: boolean, k: number) => `${colonnes ? "C" : "L"}${"₁₂₃"[k]}`;

export function texteTransfo(t: Transfo): string {
  if (t.type === "toute") return `tous les termes multipliés par ${t.r}`.replace("-", "−");
  if (t.type === "permutation") return `${RT(t.colonnes, t.a)} et ${RT(t.colonnes, t.b)} permutées`;
  if (t.type === "multiplier") return `${RT(t.colonnes, t.a)} multipliée par ${t.r}`.replace("-", "−");
  return `${RT(t.colonnes, t.a)} remplacée par ${RT(t.colonnes, t.a)} ${t.r < 0 ? "−" : "+"} ${Math.abs(t.r) === 1 ? "" : Math.abs(t.r)}${RT(t.colonnes, t.b)}`;
}
const effetL = (t: Transfo) => (t.type === "permutation" ? "\\times(-1)" : t.type === "ajouter" ? "\\text{inchangé}" : t.type === "toute" ? `\\times(${t.r})^{3}` : `\\times ${signe(t.r)}`);

const matrices = (e: E): Mat[] => e.transfos.map((ts) => ts.reduce((M, x) => appliquerTransfo(M, x), e.A));

export function donnees(e: E): Frag[] {
  if (e.famille === "sansCalcul") return [t("On donne la matrice "), l(`A=${matriceL(e.A)}`), t(".")];
  const [B, C] = matrices(e);
  return [t("On donne "), l(`A=${matriceL(e.A)}`), t(", dont le déterminant vaut "), l(`|A|=${det(e.A)}`), t(", et les matrices "), l(`B=${matriceL(B)}`), t(" et "), l(`C=${matriceL(C)}`), t(".")];
}
export function consignePapier(e: E): Frag[] {
  if (e.famille === "sansCalcul") return [t("Calcule "), l("|A|"), t(" par la méthode la plus directe ; si une propriété permet de conclure sans calcul, cite-la.")];
  return [t("Sans développer, calcule "), l("|B|"), t(" et "), l("|C|"), t(" à l'aide des propriétés des déterminants.")];
}

const LIBELLES: Record<Propriete, string> = {
  nulle: "Une ligne ou une colonne ne contient que des zéros.",
  proportionnelles: "Deux lignes (ou deux colonnes) sont proportionnelles.",
  combinaison: "Une ligne (ou une colonne) est une combinaison des autres.",
  aucune: "Aucune de ces propriétés : il faut calculer.",
};

export function etapesPD(e: E): EtapeS[] {
  if (e.famille === "sansCalcul") {
    const p = e.propriete;
    const { colonnes, k } = e.rangees;
    const d = det(e.A);
    const s = sarrus(e.A);
    const justif =
      p === "nulle"
        ? [t("La rangée "), l(R(colonnes, k[0])), t(" est nulle.")]
        : p === "proportionnelles"
          ? [l(`${R(colonnes, k[1])}=`), l(`${(() => {
              const M = colonnes ? e.A[0].map((_, j) => e.A.map((r) => r[j])) : e.A;
              const i0 = M[k[0]].findIndex((x) => x !== 0);
              const r = M[k[1]][i0] / M[k[0]][i0];
              return `${r === 1 ? "" : r === -1 ? "-" : r}${R(colonnes, k[0])}`;
            })()}`), t(" : deux rangées proportionnelles.")]
          : p === "combinaison"
            ? [t("La rangée "), l(R(colonnes, k[0])), t(" est une combinaison de "), l(R(colonnes, k[1])), t(" et de "), l(R(colonnes, k[2])), t(".")]
            : [t("Aucune rangée nulle, aucune paire proportionnelle, aucune combinaison visible : on calcule (règle de Sarrus).")];
    const s1: EtapeS = {
      id: "propriete",
      libelle: "Propriété",
      consigne: [t("Avant de calculer : quelle propriété permet de conclure sans calcul ?")],
      ...saisieChoix(
        (["nulle", "proportionnelles", "combinaison", "aucune"] as Propriete[]).map((x) => opt(x, t(LIBELLES[x]))),
        p,
        p === "aucune" ? "Aucune propriété ne s'applique ici : il faut calculer." : "Cette propriété rend le déterminant nul.",
        {
          aucune: "Regarde mieux les rangées, lignes ET colonnes : l'une d'elles permet de conclure sans calcul.",
          proportionnelles: p === "aucune" ? "Vérifie le rapport terme à terme : il doit être le même pour les trois termes." : "Ce ne sont pas deux rangées proportionnelles qui donnent la réponse ici.",
        },
      ),
      aide1: { texte: [t("|A| = 0 si une rangée est nulle, si deux rangées sont proportionnelles (ou égales), ou si une rangée est une combinaison des autres. Regarde les lignes ET les colonnes.")] },
      aide2: { texte: p === "aucune" ? [t("Compare les rangées deux à deux : le rapport des termes est-il le même partout ? Essaie aussi une somme ou une différence de deux rangées.")] : [t(`Regarde surtout les ${colonnes ? "colonnes" : "lignes"}.`)] },
      reponse: [t(LIBELLES[p])],
      recap: [t(LIBELLES[p])],
      corrige: [utilise(undefined, [t("Propriétés des déterminants : rangée nulle, rangées proportionnelles, combinaison ⇒ |A| = 0.")]), resultat(undefined, justif)],
    };
    const s2: EtapeS = {
      id: "det",
      libelle: "|A|",
      consigne: [t("Donne "), l("|A|"), t(".")],
      ...saisieNombres([champN("|A|=", d, "ex : 1037", "déterminant de A", p === "aucune" ? [[0, "Aucune propriété ne s'applique : |A| n'est pas nul, il faut le calculer."]] : [])]),
      aide1: { texte: p === "aucune" ? [t("Règle de Sarrus : somme des produits descendants moins somme des produits montants.")] : [t("La propriété trouvée donne directement la valeur.")] },
      aide2: { texte: p === "aucune" ? [l(`|A|=${sommeProduitsL(s.desc)}-\\left(${sommeProduitsL(s.mont)}\\right)`)] : [t("Une rangée nulle, deux rangées proportionnelles ou une combinaison : quel déterminant ?")] },
      reponse: [l(`|A|=${d}`)],
      recap: [l(`|A|=${d}`)],
      corrige:
        p === "aucune"
          ? [calcul(undefined, [ligne(`|A|=${sommeProduitsL(s.desc)}-\\left(${sommeProduitsL(s.mont)}\\right)`, "règle de Sarrus"), ligne(`=${s.desc.map(produit).reduce((a, b) => a + b, 0)}-${signe(s.mont.map(produit).reduce((a, b) => a + b, 0))}`), ligne(`=${d}`)]), resultat(undefined, [l(`|A|=${d}`)])]
          : [resultat(undefined, [l("|A|=0"), t(" sans calcul.")]), piege(undefined, [t("Regarder les colonnes aussi, pas seulement les lignes.")])],
    };
    return [s1, s2];
  }
  const dA = det(e.A);
  const [B, C] = matrices(e);
  return (["B", "C"] as const).map((nom, m) => {
    const ts = e.transfos[m];
    const f = ts.reduce((x, tr) => x * facteurTransfo(tr), 1);
    const v = f * dA;
    const leurres: [number, string][] = [];
    for (const tr of ts) {
      if (tr.type === "toute") leurres.push([tr.r * dA * (ts.length > 1 ? facteurTransfo(ts.find((x) => x !== tr)!) : 1), "Toute la matrice est multipliée par r : chacune des trois lignes l'est, donc |A| est multiplié par r³."]);
      if (tr.type === "permutation") leurres.push([-v, "Permuter deux rangées change le signe du déterminant."]);
      if (tr.type === "ajouter") leurres.push([v * (1 + tr.r), "Ajouter à une rangée un multiple d'une autre ne change pas le déterminant."]);
    }
    const M = nom === "B" ? B : C;
    const s: EtapeS = {
      id: nom,
      libelle: `|${nom}|`,
      consigne: [t("Sans développer, calcule "), l(`|${nom}|`), t(".")],
      ...saisieNombres([champN(`|${nom}|=`, v, "ex : 1037", `déterminant de ${nom}`, leurres)]),
      aide1: { texte: [t("Compare " + nom + " à A, rangée par rangée. Permuter deux rangées : signe changé ; une rangée multipliée par r : |A| × r ; ajouter à une rangée un multiple d'une autre : inchangé.")] },
      aide2: { texte: [t(`${nom} s'obtient à partir de A ainsi : ${ts.map(texteTransfo).join(", puis ")}.`)] },
      reponse: [l(`|${nom}|=${v}`)],
      recap: [l(`|${nom}|=${v}`)],
      corrige: [
        utilise(undefined, [t(`${nom} s'obtient à partir de A : ${ts.map(texteTransfo).join(", puis ")}.`)]),
        calcul(undefined, [ligne(`|${nom}|=${signe(dA)}${ts.map(effetL).join("")}`.replace("\\text{inchangé}", ""), ts.map((x) => (x.type === "ajouter" ? "combinaison : inchangé" : x.type === "permutation" ? "permutation : signe changé" : x.type === "toute" ? "trois lignes multipliées" : "une rangée multipliée")).join(" ; ")), ligne(`=${v}`)]),
        resultat(undefined, [l(`|${nom}|=${v}`)]),
        piege(undefined, [t(M.length === 3 && ts.some((x) => x.type === "toute") ? "Multiplier toute la matrice d'ordre 3 par r multiplie le déterminant par r³." : "Une combinaison ne change rien, une permutation change le signe.")]),
      ],
    };
    return s;
  });
}

export function reponseBreve(e: E): Frag[] {
  const et = etapesPD(e);
  if (e.famille === "sansCalcul") return [...et[1].reponse, t(e.propriete === "aucune" ? " (calculé)" : ` (${LIBELLES[e.propriete].toLowerCase().replace(/\.$/, "")})`)];
  return [...et[0].reponse, t(" ; "), ...et[1].reponse];
}
