// Copie 6e (4h) de `5e-6h/generateurs56/parallelogrammeEspace/etapes.ts` (64gen31 ← 56gen141, chantier GÉNÉRATEURS A du chapitre 3 « Calcul vectoriel dans l'espace », 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { calcul, ligne, piege, resultat, utilise } from "../../../export/corrigeTableau";
import type { EtapeV } from "../../../5e-6h/generateurs56/communVectorielle/etapes";
import { etapeArrivee, etapeComposantes } from "../../../5e-6h/generateurs56/communVectorielle/briques";
import { add, colL, FIN, l, norme2, pointL, qp, sub, t } from "../../../5e-6h/generateurs56/communVectorielle";
import type { ExercicePG, NaturePG } from "./index";
import { estParallelogramme } from "./index";

/** Couche C de `64gen31` (copie de 56gen141). */
type E = ExercicePG;

const NATURES: Record<NaturePG, string> = { quelconque: "un parallélogramme quelconque", losange: "un losange (non carré)", rectangle: "un rectangle (non carré)", carre: "un carré" };

export function donnees(e: E): Frag[] {
  const rep = t("Dans un repère orthonormé de l'espace, on donne les points ");
  if (e.famille === "verifier") return [rep, l(pointL("A", e.A)), t(", "), l(pointL("B", e.B)), t(", "), l(pointL("C", e.C)), t(" et "), l(pointL("D", e.D)), t(".")];
  return [rep, l(pointL("A", e.A)), t(", "), l(pointL("B", e.B)), t(" et "), l(pointL("C", e.C)), t(".")];
}

export function consignePapier(e: E): Frag[] {
  if (e.famille === "verifier") return [t("Le quadrilatère ABCD est-il un parallélogramme ? Justifie.")];
  return [t("Calcule les coordonnées du point D tel que ABCD soit un parallélogramme, puis précise la nature de ce parallélogramme. Justifie.")];
}

function carres(id: string, paires: [string, string][], pts: Record<string, { x: number; y: number; z: number }>, consigne: Frag[], libelle: string): EtapeV {
  const val = paires.map(([a, b]) => norme2(sub(pts[b], pts[a])));
  const lignes = paires.map(([a, b]) => {
    const d = sub(pts[b], pts[a]);
    return `|${a}${b}|^{2}=${qp(d.x)}^{2}+${qp(d.y)}^{2}+${qp(d.z)}^{2}=${norme2(d)}`;
  });
  return {
    id,
    libelle,
    consigne,
    saisie: {
      type: "nombres",
      enLigne: true,
      illisible: `Nombre non reconnu : écris le carré de chaque longueur, un entier comme 107.${FIN}`,
      champs: paires.map(([a, b], i) => ({ label: `Carré de ${a}${b}`, labelLatex: `|${a}${b}|^{2}=`, placeholder: "ex : 107", attendu: val[i] })),
      candidats: [{ valeurs: val.map(Math.sqrt), message: "Ce sont les longueurs : on demande leurs carrés (sans racine)." }],
    },
    aide1: { texte: [t("Carré d'une distance dans un repère orthonormé de l'espace :")], latex: "|AB|^2=(x_B-x_A)^2+(y_B-y_A)^2+(z_B-z_A)^2" },
    aide2: { texte: [t("Premier carré : "), l(lignes[0]), t(".")] },
    reponse: [l(paires.map(([a, b], i) => `|${a}${b}|^{2}=${val[i]}`).join(",\\ "))],
    recap: [l(paires.map(([a, b], i) => `|${a}${b}|^{2}=${val[i]}`).join(",\\ "))],
    corrige: [calcul(undefined, lignes.map((x) => ligne(x))), resultat(undefined, [l(paires.map(([a, b], i) => `|${a}${b}|^{2}=${val[i]}`).join(",\\ "))])],
  };
}

export function etapesPG(e: E): EtapeV[] {
  if (e.famille === "verifier") {
    const ab = sub(e.B, e.A);
    const dc = sub(e.C, e.D);
    const oui = estParallelogramme(e);
    const s3: EtapeV = {
      id: "verdict",
      libelle: "Parallélogramme ?",
      consigne: [t("ABCD est-il un parallélogramme ?")],
      saisie: {
        type: "choix",
        options: [
          { id: "oui", fragments: [t("Oui, ABCD est un parallélogramme.")] },
          { id: "non", fragments: [t("Non, ABCD n'est pas un parallélogramme.")] },
        ],
        bonne: oui ? "oui" : "non",
        messages: {
          oui: e.verdict === "abdc" ? "Les vecteurs AB et DC sont opposés : c'est ABDC qui est un parallélogramme, pas ABCD (l'ordre des lettres compte)." : "Les vecteurs AB et DC ne sont pas égaux : compare les trois composantes, la cote comprise.",
          non: "Les vecteurs AB et DC sont égaux : ABCD est un parallélogramme.",
        },
        explication: oui ? "AB = DC : ABCD est un parallélogramme." : "AB ≠ DC : ABCD n'est pas un parallélogramme.",
      },
      aide1: { texte: [t("ABCD est un parallélogramme si et seulement si "), l("\\overrightarrow{AB}=\\overrightarrow{DC}"), t(" (attention à l'ordre des lettres).")] },
      aide2: { texte: [t("Compare les trois composantes de "), l(`\\overrightarrow{AB}${colL(ab)}`), t(" et de "), l(`\\overrightarrow{DC}${colL(dc)}`), t(".")] },
      reponse: [t(oui ? "Oui : " : "Non : "), l(oui ? "\\overrightarrow{AB}=\\overrightarrow{DC}" : "\\overrightarrow{AB}\\neq\\overrightarrow{DC}")],
      recap: [t(oui ? "parallélogramme" : "pas un parallélogramme")],
      corrige: [
        utilise(undefined, [t("ABCD est un parallélogramme ⟺ "), l("\\overrightarrow{AB}=\\overrightarrow{DC}"), t(".")]),
        calcul(undefined, [ligne(`\\overrightarrow{AB}${colL(ab)}${oui ? "=" : "\\neq"}${colL(dc)}\\overrightarrow{DC}`)]),
        resultat(undefined, [t(oui ? "ABCD est un parallélogramme." : "ABCD n'est pas un parallélogramme.")]),
        piege(undefined, [t("AB = CD signifie que ABDC (et non ABCD) est un parallélogramme.")]),
      ],
    };
    return [etapeComposantes("ab", "A", e.A, "B", e.B), etapeComposantes("dc", "D", e.D, "C", e.C), s3];
  }
  const bc = sub(e.C, e.B);
  const s1 = etapeArrivee("d", "A", e.A, "D", bc, "\\overrightarrow{BC}", {
    libelle: "Le sommet D",
    consigne: [t("ABCD est un parallélogramme si et seulement si "), l("\\overrightarrow{AD}=\\overrightarrow{BC}"), t(". Calcule les coordonnées de D.")],
    candidats: [
      { valeur: sub(add(e.B, e.C), e.A), message: "Avec D = B + C − A, c'est ABDC qui est un parallélogramme : ici AD = BC, donc D = A + (C − B)." },
      { valeur: sub(e.A, bc), message: "Le vecteur AD est égal à BC : on ajoute les composantes de BC aux coordonnées de A." },
    ],
  });
  const pts = { A: e.A, B: e.B, C: e.C, D: e.D };
  const s2 = carres("cotes", [["A", "B"], ["A", "D"]], pts, [t("Calcule les carrés des longueurs de deux côtés consécutifs.")], "Côtés consécutifs");
  const s3 = carres("diagonales", [["A", "C"], ["B", "D"]], pts, [t("Calcule les carrés des longueurs des diagonales.")], "Diagonales");
  const n = e.nature!;
  const ab2 = norme2(sub(e.B, e.A));
  const ad2 = norme2(sub(e.D, e.A));
  const ac2 = norme2(sub(e.C, e.A));
  const bd2 = norme2(sub(e.D, e.B));
  const cotes = ab2 === ad2;
  const diag = ac2 === bd2;
  const messages: Record<string, string> = {
    quelconque: cotes ? "Deux côtés consécutifs sont égaux : c'est au moins un losange." : "Les diagonales sont égales : c'est au moins un rectangle.",
    losange: !cotes ? "Les côtés consécutifs n'ont pas la même longueur : ce n'est pas un losange." : "Les diagonales sont aussi égales : c'est un carré.",
    rectangle: !diag ? "Les diagonales n'ont pas la même longueur : ce n'est pas un rectangle." : "Les côtés consécutifs sont aussi égaux : c'est un carré.",
    carre: !cotes ? "Les côtés consécutifs ne sont pas égaux : ce n'est pas un carré." : "Les diagonales ne sont pas égales : ce n'est pas un carré.",
  };
  const s4: EtapeV = {
    id: "nature",
    libelle: "Nature",
    consigne: [t("Quelle est la nature du parallélogramme ABCD ?")],
    saisie: {
      type: "choix",
      options: (Object.keys(NATURES) as NaturePG[]).map((o) => ({ id: o, fragments: [t(`C'est ${NATURES[o]}.`)] })),
      bonne: n,
      messages,
      explication: `ABCD est ${NATURES[n]}.`,
    },
    aide1: { texte: [t("Un parallélogramme dont deux côtés consécutifs sont égaux est un losange ; dont les diagonales sont égales, un rectangle ; les deux à la fois, un carré.")] },
    aide2: { texte: [t("Compare "), l(`|AB|^{2}`), t(" et "), l(`|AD|^{2}`), t(", puis "), l(`|AC|^{2}`), t(" et "), l(`|BD|^{2}`), t(" (écrans précédents).")] },
    reponse: [t(`ABCD est ${NATURES[n]}.`)],
    recap: [t(NATURES[n])],
    corrige: [
      utilise(undefined, [t("Losange : deux côtés consécutifs égaux ; rectangle : diagonales égales ; carré : les deux.")]),
      calcul(undefined, [ligne(`|AB|^{2}=${ab2}${cotes ? "=" : "\\neq"}${ad2}=|AD|^{2}`, cotes ? "côtés consécutifs égaux" : "côtés consécutifs différents"), ligne(`|AC|^{2}=${ac2}${diag ? "=" : "\\neq"}${bd2}=|BD|^{2}`, diag ? "diagonales égales" : "diagonales différentes")]),
      resultat(undefined, [t(`ABCD est ${NATURES[n]}.`)]),
      piege(undefined, [t("Un losange n'est un carré que si ses diagonales sont aussi égales.")]),
    ],
  };
  return [s1, s2, s3, s4];
}

export function reponseBreve(e: E): Frag[] {
  if (e.famille === "verifier") return etapesPG(e)[2].reponse;
  return [l(pointL("D", e.D)), t(` ; ABCD est ${NATURES[e.nature!]}.`)];
}
