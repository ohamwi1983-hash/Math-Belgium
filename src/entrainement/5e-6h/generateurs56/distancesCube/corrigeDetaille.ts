import type { EtapeCorrection, LigneCalcul } from "../../../export/genererFeuilleExercices";
import { calcul, lettreEtape, ligne, piege, resultat, texte, utilise } from "../../../export/corrigeTableau";
import type { ExerciceDC } from "./index";
import type { PhaseDC } from "./format";
import { distanceL, notationL, phasesDC, reponse, radicalL } from "./format";
import { renommer } from "./renommer";

/**
 * Corrigé « comme au tableau » de `56gen129`, gabarit par gabarit (noms canoniques remplacés par les noms réels après la
 * symétrie du cube). Étape a : pourquoi ce point (cette droite) est le pied (la perpendiculaire commune) ; étape b : le
 * calcul, d'abord avec l'arête a, puis avec la valeur donnée.
 */

const t = texte;
type E = ExerciceDC;

interface Raisonnement {
  pied: LigneCalcul[];
  calcul: LigneCalcul[];
  outil: string;
}

function raisonnement(e: E): Raisonnement {
  const R = renommer(e);
  const Ln = (latex: string, j?: string) => ligne(R(latex), j === undefined ? undefined : R(j));
  switch (e.gabarit.id) {
    case "A-BDE":
    case "G-BDE": {
      const sommet = e.gabarit.id[0];
      const cote = sommet === "A" ? "a" : "a\\sqrt{2}";
      const carre = sommet === "A" ? "a^{2}" : "2a^{2}";
      const res = sommet === "A" ? "\\dfrac{a^{2}}{3}" : "\\dfrac{4a^{2}}{3}";
      return {
        pied: [
          Ln(`|${sommet}B|=|${sommet}D|=|${sommet}E|=${cote}`, sommet === "A" ? "trois arêtes du cube" : "trois diagonales de faces"),
          Ln(`|${sommet}B|^{2}-d^{2}=|${sommet}D|^{2}-d^{2}=|${sommet}E|^{2}-d^{2}`, "Pythagore : ce sont les carrés des distances du pied à B, à D et à E (d : distance cherchée)"),
          Ln("|BD|=|DE|=|EB|=a\\sqrt{2}", "diagonales de faces : le triangle BDE est équilatéral"),
          Ln("\\text{pied}=K", "le seul point du plan à égale distance de B, D et E est le centre K du triangle BDE"),
        ],
        calcul: [
          Ln("|KB|=\\dfrac{|BD|\\sqrt{3}}{3}=\\dfrac{a\\sqrt{6}}{3}", "le centre d'un triangle équilatéral est aux deux tiers de chaque hauteur"),
          Ln(`|${sommet}K|^{2}=|${sommet}B|^{2}-|KB|^{2}=${carre}-\\dfrac{6a^{2}}{9}=${res}`, `Pythagore dans le triangle ${sommet}KB, rectangle en K`),
          Ln(`|${sommet}K|=${radicalL(null, e.gabarit.k, 3, 3)}`),
        ],
        outil: "Pythagore dans un triangle rectangle qui a pour sommets le point, le pied et un sommet du triangle.",
      };
    }
    case "B-ACGE":
      return {
        pied: [
          Ln("BO\\perp AC", "diagonales du carré ABCD"),
          Ln("BO\\perp AE", "AE est perpendiculaire à la face ABCD"),
          Ln("BO\\perp(ACGE)", "orthogonale à deux droites sécantes du plan (critère) : O est le pied"),
        ],
        calcul: [Ln("|BD|=a\\sqrt{2}", "diagonale d'une face carrée"), Ln("|BO|=\\dfrac{|BD|}{2}=\\dfrac{a\\sqrt{2}}{2}", "O est le milieu de [BD]")],
        outil: "La diagonale d'un carré de côté a mesure a√2.",
      };
    case "E-ABGH":
      return {
        pied: [
          Ln("EI\\perp AH", "diagonales du carré ADHE"),
          Ln("EI\\perp AB", "AB est perpendiculaire à la face ADHE"),
          Ln("EI\\perp(ABGH)", "orthogonale à deux droites sécantes du plan (critère) : I est le pied"),
        ],
        calcul: [Ln("|ED|=a\\sqrt{2}", "diagonale d'une face carrée"), Ln("|EI|=\\dfrac{|ED|}{2}=\\dfrac{a\\sqrt{2}}{2}", "I est le centre de la face ADHE")],
        outil: "La diagonale d'un carré de côté a mesure a√2.",
      };
    case "A-BH":
      return {
        pied: [
          Ln("AB\\perp AH", "AB est perpendiculaire à la face ADHE : le triangle ABH est rectangle en A"),
          Ln("|BK|=\\dfrac{|AB|^{2}}{|BH|}=\\dfrac{a^{2}}{a\\sqrt{3}}=\\dfrac{|BH|}{3}", "dans un triangle rectangle, le pied de la hauteur : |AB|² = |BK|·|BH|"),
        ],
        calcul: [
          Ln("|AH|=a\\sqrt{2},\\ |BH|=a\\sqrt{3}", "diagonale de face, diagonale du cube"),
          Ln("|AK|\\cdot|BH|=|AB|\\cdot|AH|", "deux calculs de l'aire du triangle ABH"),
          Ln("|AK|=\\dfrac{a\\cdot a\\sqrt{2}}{a\\sqrt{3}}=\\dfrac{a\\sqrt{6}}{3}"),
        ],
        outil: "Aire d'un triangle rectangle : produit des côtés de l'angle droit, ou hypoténuse × hauteur.",
      };
    case "E-BD":
      return {
        pied: [Ln("|EB|=|ED|=a\\sqrt{2}", "diagonales de faces : le triangle EBD est isocèle en E"), Ln("EO\\perp BD", "dans un triangle isocèle, la médiane issue du sommet est aussi la hauteur")],
        calcul: [
          Ln("|AO|=\\dfrac{a\\sqrt{2}}{2}", "demi-diagonale du carré ABCD"),
          Ln("|EO|^{2}=|EA|^{2}+|AO|^{2}=a^{2}+\\dfrac{a^{2}}{2}=\\dfrac{3a^{2}}{2}", "Pythagore dans EAO, rectangle en A (EA ⊥ face ABCD)"),
          Ln("|EO|=\\dfrac{a\\sqrt{6}}{2}"),
        ],
        outil: "Pythagore dans un triangle rectangle qui a une arête et une demi-diagonale de face pour côtés.",
      };
    case "A-BD":
      return {
        pied: [Ln("AO\\perp BD", "les diagonales du carré ABCD sont perpendiculaires et se coupent en leur milieu O")],
        calcul: [Ln("|AC|=a\\sqrt{2}", "diagonale du carré"), Ln("|AO|=\\dfrac{a\\sqrt{2}}{2}", "O est le milieu de [AC]")],
        outil: "La diagonale d'un carré de côté a mesure a√2.",
      };
    case "A-CG":
      return {
        pied: [Ln("CG\\perp(ABCD)", "une arête est perpendiculaire aux faces qu'elle traverse"), Ln("CG\\perp AC", "AC est dans la face ABCD : C est le pied")],
        calcul: [Ln("|AC|^{2}=|AB|^{2}+|BC|^{2}=2a^{2}", "Pythagore dans le triangle ABC"), Ln("|AC|=a\\sqrt{2}")],
        outil: "Pythagore dans une face carrée.",
      };
    case "AB-CG":
      return {
        pied: [Ln("BC\\perp AB", "côtés du carré ABCD"), Ln("BC\\perp CG", "CG est perpendiculaire à la face ABCD"), Ln("BC\\cap AB=\\{B\\},\\ BC\\cap CG=\\{C\\}", "BC coupe les deux droites : c'est la perpendiculaire commune")],
        calcul: [Ln("|BC|=a", "une arête")],
        outil: "La distance est la longueur du segment de la perpendiculaire commune entre les deux droites.",
      };
    case "AB-CH":
      return {
        pied: [Ln("BC\\perp AB", "côtés du carré ABCD"), Ln("BC\\perp CH", "BC est perpendiculaire à la face DCGH, qui contient CH"), Ln("BC\\cap AB=\\{B\\},\\ BC\\cap CH=\\{C\\}", "BC coupe les deux droites : c'est la perpendiculaire commune")],
        calcul: [Ln("|BC|=a", "une arête")],
        outil: "La distance est la longueur du segment de la perpendiculaire commune entre les deux droites.",
      };
    case "AE-BD":
      return {
        pied: [Ln("AO\\perp AE", "AE est perpendiculaire à la face ABCD, qui contient AO"), Ln("AO\\perp BD", "diagonales du carré ABCD"), Ln("AO\\cap BD=\\{O\\}", "AO coupe AE en A et BD en O : perpendiculaire commune")],
        calcul: [Ln("|AO|=\\dfrac{|AC|}{2}=\\dfrac{a\\sqrt{2}}{2}", "demi-diagonale du carré ABCD")],
        outil: "La diagonale d'un carré de côté a mesure a√2.",
      };
    case "AE-BH":
      return {
        pied: [
          Ln("IL\\parallel AC", "I et L sont à mi-hauteur : AILO, avec O le centre de ABCD, est un rectangle"),
          Ln("AC\\perp(BDHF)", "AC ⊥ BD (diagonales du carré) et AC ⊥ BF (arête perpendiculaire à la face ABCD)"),
          Ln("IL\\perp BH,\\ IL\\perp AE", "BH est dans le plan BDHF ; AE est perpendiculaire au plan horizontal de I et L"),
          Ln("L\\in BH,\\ I\\in AE", "L est le milieu de [BH] : IL coupe les deux droites"),
        ],
        calcul: [Ln("|IL|=|AO|=\\dfrac{a\\sqrt{2}}{2}", "côtés opposés du rectangle AILO ; demi-diagonale du carré ABCD")],
        outil: "La distance est la longueur du segment de la perpendiculaire commune entre les deux droites.",
      };
    case "BD-EG":
      return {
        pied: [Ln("OP\\parallel AE", "O et P sont les centres des faces ABCD et EFGH"), Ln("OP\\perp BD,\\ OP\\perp EG", "OP est perpendiculaire aux faces ABCD et EFGH"), Ln("O\\in BD,\\ P\\in EG", "OP coupe les deux droites : perpendiculaire commune")],
        calcul: [Ln("|OP|=|AE|=a", "AOPE est un rectangle")],
        outil: "La distance est la longueur du segment de la perpendiculaire commune entre les deux droites.",
      };
  }
  return { pied: [], calcul: [], outil: "" };
}

function etape(e: E, p: PhaseDC, l: string): EtapeCorrection[] {
  const r = raisonnement(e);
  const g = e.gabarit;
  if (p === "designation") {
    const def =
      g.famille === "pointPlan"
        ? "La distance d'un point à un plan est la longueur du segment qui joint ce point au pied de la perpendiculaire au plan."
        : g.famille === "pointDroite"
          ? "La distance d'un point à une droite est la longueur du segment qui joint ce point au pied de la perpendiculaire à la droite."
          : "La distance entre deux droites gauches est la longueur du segment de leur perpendiculaire commune.";
    return [
      utilise(l, [t(def)]),
      calcul(l, r.pied),
      resultat(l, reponse(e, p)),
      piege(l, [t(g.pied ? "Le milieu d'un segment ou le centre d'une face n'est le pied que si le segment est vraiment perpendiculaire." : "Une arête qui coupe une seule des deux droites, ou qui ne leur est pas perpendiculaire, ne convient pas.")]),
    ];
  }
  const lignes = [...r.calcul];
  if (e.arete !== null) lignes.push(ligne(`${notationL(e)}=${distanceL(e)}\\text{ cm}`, `avec a = ${e.arete} cm`));
  return [utilise(l, [t(r.outil)]), calcul(l, lignes), resultat(l, reponse(e, p)), piege(l, [t("Ne pas oublier la racine carrée à la fin, et garder la valeur exacte.")])];
}

export function correctionDetailleeDC(e: E): EtapeCorrection[] {
  return phasesDC(e).flatMap((p, i) => etape(e, p, lettreEtape(i)));
}
