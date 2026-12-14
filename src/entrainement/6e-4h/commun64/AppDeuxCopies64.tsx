import { useState } from "react";
import type { ReactNode } from "react";
import { genererAvecCode, lireCodeDepuisUrl } from "../../export/codeExercice";
import { tirerSansCasParticulier } from "../../export/casParticulierFacultatif";
import type { CasParticulierFacultatif } from "../../export/casParticulierFacultatif";
import type { ControleMixte, PropsAncienne } from "../../5e-6h/commun56/AppMixte56";

/**
 * 6e (4h) — UN générateur fait de DEUX applis copiées (64gen6 : inéquations exponentielles, copie de 6gen10, et
 * logarithmiques, copie de 6gen15). Même principe qu'`AppMixte56` (5e (6h)), mais les deux côtés sont des applis
 * copiées pilotées par `premier` / `controle` :
 * - premier exercice : `?code=` rejoué avec les MÊMES fonctions que l'adaptateur papier, sinon tirage libre (sans cas
 *   particulier) ;
 * - « Nouvel exercice » : nouveau tirage libre ; `SelecteurVarianteDev` : variante choisie (catalogue COMPLET des deux
 *   côtés).
 * Chaque exercice remonte l'appli concernée (`key`) : aucun état ne passe d'un exercice à l'autre.
 */
interface Props<A, B> {
  catalogue: { id: string; label: string }[];
  genererLibre: () => A | B;
  genererVariante: (id: string) => A | B;
  casParticulier?: CasParticulierFacultatif<A | B>;
  estB: (x: A | B) => x is B;
  rendreA: (props: PropsAncienne<A> & { key: number }) => ReactNode;
  rendreB: (props: PropsAncienne<B> & { key: number }) => ReactNode;
}

export function AppDeuxCopies64<A, B>(props: Props<A, B>) {
  const [courant, setCourant] = useState<{ x: A | B; cle: number }>(() => {
    const code = lireCodeDepuisUrl();
    const x = code ? genererAvecCode<A | B>(code, props.catalogue, props.genererLibre, props.genererVariante) : tirerSansCasParticulier(props.casParticulier, props.genererLibre);
    return { x, cle: 0 };
  });
  const controle: ControleMixte = {
    catalogue: props.catalogue,
    suivant: () => setCourant((c) => ({ x: tirerSansCasParticulier(props.casParticulier, props.genererLibre), cle: c.cle + 1 })),
    variante: (id) => setCourant((c) => ({ x: tirerSansCasParticulier(props.casParticulier, () => props.genererVariante(id), id), cle: c.cle + 1 })),
  };
  const x = courant.x;
  if (props.estB(x)) return <>{props.rendreB({ key: courant.cle, premier: x, controle })}</>;
  return <>{props.rendreA({ key: courant.cle, premier: x as A, controle })}</>;
}
