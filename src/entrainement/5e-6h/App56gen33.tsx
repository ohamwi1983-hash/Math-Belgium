// Copie 5e (6h) de `5e-4h/App5gen51.tsx` (56gen33 ← 5gen51, chantier D1 du 02/12/2026) — copiée pour que les deux années puissent diverger.
import { AppMixte56 } from "./commun56/AppMixte56";
import type { PropsAncienne } from "./commun56/AppMixte56";
import { CATALOGUE_PRINCIPALE, DEFINITION_PRINCIPALE, estPrincipale, genererPrincipale } from "./generateurs56/anglesRadians/principale56";
import type { ExercicePrincipale, PhasePrincipale } from "./generateurs56/anglesRadians/principale56";
import type { ReactNode } from "react";
import type { ExerciceAnglesRadians, Quadrant } from "./generateurs56/anglesRadians/moteur/modeleAnglesRadians";
import { CATALOGUE_VARIANTES, construireAvecVariante, genererExerciceAnglesRadians } from "./generateurs56/anglesRadians";
import { correctionDetailleeAnglesRadians } from "./generateurs56/anglesRadians/corrigeDetaille";
import { genererAvecCode, lireCodeDepuisUrl } from "../export/codeExercice";
import { quadrant } from "./generateurs56/anglesRadians/moteur/modeleAnglesRadians";
import { diagnostiquerCosSin, diagnostiquerReduction, diagnostiquerTangente, verifierQuadrant } from "./generateurs56/anglesRadians/moteur/verificationAnglesRadians";
import { TENTATIVES_CHAMP, TENTATIVES_CHOIX } from "../5e-4h/moteur5e/sessionEcransTrig";
import { CONSIGNE_GENERALE, OPTIONS_QUADRANT, TITRES_ECRANS, aideSaisie, aidesEcran, consignesEcrans, enonceExercice, reponsesEcrans } from "./generateurs56/anglesRadians/ui/formatAnglesRadians";
import { figureCercleRadians } from "./generateurs56/anglesRadians/ui/figureCercleRadians";
import { CoqueTrig5e } from "../5e-4h/components5e/CoqueTrig5e";
import { EtapeChampsTrig5e, EtapeChoixTrig5e, SaisieTrig } from "../5e-4h/components5e/EtapesTrig5e";
import { RenduFragments } from "../4e/components/RenduFragments";
import { casParticulierFacultatif, tirerSansCasParticulier } from "../export/casParticulierFacultatif";
import { profilAnglesRadians } from "./generateurs56/anglesRadians/profil";

/** Tirages neufs sans cas particulier (« cas particulier facultatif partout », 10/12/2026) : profil de l'adaptateur mixte. */
const CAS = casParticulierFacultatif<ExerciceAnglesRadians | ExercicePrincipale>("56gen33", (x) => (estPrincipale(x) ? { casParticulier: null } : profilAnglesRadians(x)));

/**
 * 5gen51 — « Angles en radians sur le cercle » (5e, chapitre 2, section `parametres`, processus 1
 * CONNAÎTRE). Le tableau des valeurs exactes et le cercle à 16 angles du § 4 sans entraînement
 * jusqu'ici. Quatre écrans :
 * 1. θ ramené dans [0 ; 2π[ (champ, 3 tentatives ; une écriture juste hors de [0 ; 2π[ est signalée
 *    sans compter) ;
 * 2. le quadrant ou l'axe du point image (choix fermé, 1 tentative) ;
 * 3. cos θ et sin θ lus sur le cercle quadrillé aux valeurs remarquables (deux champs, 3 tentatives) ;
 * 4. tan θ, ou « n'existe pas » (champ, 3 tentatives).
 * Le point M n'apparaît sur la figure qu'une fois le quadrant donné. `?code=` : mêmes fonctions que
 * l'adaptateur. Aucun point affiché.
 */

function exerciceInitial(): ExerciceAnglesRadians {
  const code = lireCodeDepuisUrl();
  if (!code) return tirerSansCasParticulier(undefined, genererExerciceAnglesRadians);
  return genererAvecCode(code, CATALOGUE_VARIANTES, genererExerciceAnglesRadians, construireAvecVariante);
}

function paragraphe(fragments: Parameters<typeof RenduFragments>[0]["fragments"]): ReactNode {
  return (
    <p style={{ margin: 0 }}>
      <RenduFragments fragments={fragments} />
    </p>
  );
}

export function App56gen33Ancienne({ premier, controle }: PropsAncienne<ExerciceAnglesRadians> = {}) {
  return (
    <CoqueTrig5e<ExerciceAnglesRadians>
      titre="Angles en radians sur le cercle"
      sousTitre="Fonctions trigonométriques"
      eyebrow="5e (6h) — Entraînement"
      idDebug="__debug56gen33"
      catalogue={controle?.catalogue ?? CATALOGUE_VARIANTES}
      auNouvelExercice={controle ? () => (controle.suivant(), true) : undefined}
      auChoixVariante={controle ? (id) => (controle.variante(id), true) : undefined}
      exerciceInitial={() => premier ?? exerciceInitial()}
      genererLibre={genererExerciceAnglesRadians}
      genererVariante={construireAvecVariante}
      nombreEcrans={() => 4}
      titreEcran={(_, i) => TITRES_ECRANS[i]!}
      tentativesMax={(_, i) => (i === 1 ? TENTATIVES_CHOIX : TENTATIVES_CHAMP)}
      reponseAttendue={(e, i) => paragraphe(reponsesEcrans(e)[i]!)}
      messageRevele={() => "Ce n'était pas la bonne position (une seule tentative sur un choix fermé)."}
      corrige={correctionDetailleeAnglesRadians}
      consigneGenerale={() => CONSIGNE_GENERALE}
      blocDonnees={(e, ecran, clos) => {
        const avecM = ecran >= 2 || (ecran === 1 && clos);
        return (
          <>
            <p style={{ margin: "6px 0" }}>
              <RenduFragments fragments={enonceExercice(e)} />
            </p>
            <div style={{ width: "100%", maxWidth: 300, margin: "8px auto" }} aria-label="Cercle trigonométrique" dangerouslySetInnerHTML={{ __html: figureCercleRadians({ reduit: avecM ? e.reduit : null }).replace(/width="\d+" height="\d+"/, 'style="width:100%;height:auto;display:block"') }} />
          </>
        );
      }}
      rendreEcran={({ e, ecran, niveauAide, onActiverAide, conclure, validation, tentativesUtilisees, tentativesMax }) => {
        const communs = { aides: aidesEcran(e, ecran), niveauAide, onActiverAide, validation, tentativesUtilisees, tentativesMax };
        if (ecran === 1)
          return (
            <EtapeChoixTrig5e
              consigne={consignesEcrans(e)[1]!}
              options={OPTIONS_QUADRANT}
              largeurOption={260}
              attendue={quadrant(e)}
              aides={communs.aides}
              niveauAide={niveauAide}
              onActiverAide={onActiverAide}
              validation={validation}
              libelleGroupe="Position du point image"
              onValider={(id) => conclure(verifierQuadrant(e, id as Quadrant), paragraphe(OPTIONS_QUADRANT.find((o) => o.id === id)!.fragments))}
            />
          );
        if (ecran === 0)
          return (
            <EtapeChampsTrig5e
              {...communs}
              consigne={consignesEcrans(e)[0]!}
              champs={[{ prefixe: "\\theta_0 =", nom: "Angle dans [0 ; 2π[" }]}
              aideSaisie={aideSaisie(0)}
              diagnostiquer={(v) => diagnostiquerReduction(e, v[0]!)}
              onValider={(ok, v) => conclure(ok, <p style={{ margin: 0 }}><SaisieTrig texte={v[0]!} /></p>)}
              idChamp="angles-radians-reduit"
            />
          );
        if (ecran === 2)
          return (
            <EtapeChampsTrig5e
              {...communs}
              consigne={consignesEcrans(e)[2]!}
              champs={[
                { prefixe: "\\cos\\theta =", nom: "cos θ" },
                { prefixe: "\\sin\\theta =", nom: "sin θ" },
              ]}
              aideSaisie={aideSaisie(2)}
              diagnostiquer={(v) => diagnostiquerCosSin(e, v)}
              onValider={(ok, v) =>
                conclure(
                  ok,
                  <p style={{ margin: 0 }}>
                    cos θ = <SaisieTrig texte={v[0]!} /> ; sin θ = <SaisieTrig texte={v[1]!} />
                  </p>,
                )
              }
              idChamp="angles-radians-cos"
            />
          );
        return (
          <EtapeChampsTrig5e
            {...communs}
            consigne={consignesEcrans(e)[3]!}
            champs={[{ prefixe: "\\tan\\theta =", nom: "tan θ" }]}
            existence={{ valeur: "n'existe pas" }}
            aideSaisie={aideSaisie(3)}
            diagnostiquer={(v) => diagnostiquerTangente(e, v[0]!)}
            onValider={(ok, v) => conclure(ok, <p style={{ margin: 0 }}>{/existe/i.test(v[0]!) ? v[0] : <SaisieTrig texte={v[0]!} />}</p>)}
            idChamp="angles-radians-tan"
          />
        );
      }}
    />
  );
}

// --- 5e (6h) : variante « mesure principale » ajoutée en fin de catalogue (chantier D1) -----------------
const CATALOGUE_56GEN33 = [...CATALOGUE_VARIANTES, ...CATALOGUE_PRINCIPALE];

/** Tirage de l'appli : « mesure principale » une fois sur trois, sinon le tirage d'origine (celui de
 * l'adaptateur et des `?code=` libres, inchangé). */
export function genererExercice56gen33Libre(): ExerciceAnglesRadians | ExercicePrincipale {
  return Math.random() < 1 / 3 ? genererPrincipale() : genererExerciceAnglesRadians();
}

export function variante56gen33(id: string): ExerciceAnglesRadians | ExercicePrincipale {
  return id === "principale" ? genererPrincipale() : construireAvecVariante(id);
}

export function App56gen33() {
  return (
    <AppMixte56<ExerciceAnglesRadians, ExercicePrincipale, PhasePrincipale>
      catalogue={CATALOGUE_56GEN33}
      genererLibreAdaptateur={genererExerciceAnglesRadians}
      genererLibre={genererExercice56gen33Libre}
      genererVariante={variante56gen33}
      estNouvelle={estPrincipale}
      casParticulier={CAS}
      genererLibreNouvelle={genererPrincipale}
      rendreAncienne={(p) => <App56gen33Ancienne key={p.key} premier={p.premier} controle={p.controle} />}
      configNouvelle={{ id: "56gen33", titre: "Angles en radians sur le cercle", eyebrow: "5e (6h) — Entraînement", sousTitre: "Fonctions trigonométriques", definition: DEFINITION_PRINCIPALE, largeurFigure: 300, figureToujoursVisible: true }}
    />
  );
}
