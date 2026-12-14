import { useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { Katex } from "../components/Katex";
import { ApercuExpressionLatex } from "../components/ApercuExpressionLatex";
import type { StatutVerification } from "../moteur/statutVerification";
import { formatMessageErreur } from "../ui/messageErreur";
import type { AideEcran, ChampEcran, FormeEnsembleSolutions, Frag, LigneIntervalle, ModeEcran, SaisieChamp, TableauDonnees } from "../ui5e/ecransTrigo.types";
import { decoderLigne, encoderCases, encoderLigne, FORME_VIDE, libelleDesignation, lireNomsDesignation, POINTS_PAR_NATURE, VALEUR_VIDE } from "../ui5e/ecransTrigo.types";
import { DesignationSommets } from "../../components/DesignationSommets";
import { GrilleMatrice } from "../../components/GrilleMatrice";
import { EnsembleSolutionsSysteme } from "../../components/EnsembleSolutionsSysteme";
import { ValidationEcran } from "../../components/ValidationEcran";
import type { ValidationEtapeProps } from "../../components/ValidationEcran";
import { normaliserSigneMoins } from "../../../lib/normaliserSaisie";
import { BoutonAide } from "./BoutonAide";
import { EnTeteExercice } from "./EnTeteExercice";
import { ariaOptionChoixFerme, classeOptionChoixFerme } from "../../4e/ui/choixFige";
import { TexteInsistance } from "../../components/TexteInsistance";
import { EnsembleReelGuideBuilder } from "./EnsembleReelGuideBuilder";
import { guideVersTexte } from "../ui5e/ensembleGuideTexte";

/** Espaces insécables avant « ? ! : ; » et après « « » : le signe ne passe jamais seul à la ligne. */
function espacesInsecables(texte: string): string {
  return texte.replace(/ ([?!:;»])/g, " $1").replace(/« /g, "« ");
}

/** Rendu de fragments texte / KaTeX en ligne, sans conteneur. */
export function Fragments({ fragments }: { fragments: Frag[] }) {
  return <>{fragments.map((f, i) => (f.type === "texte" ? <span key={i}><TexteInsistance texte={espacesInsecables(f.valeur)} debutDePhrase={i === 0} /></span> : <Katex key={i} expression={f.valeur} />))}</>;
}

/** Figure SVG (chaîne) adaptée à la largeur du conteneur. */
export function FigureSvg({ svg, largeurMax = 360 }: { svg: string; largeurMax?: number }) {
  const adapte = svg.replace(/<svg ([^>]*?)width="([\d.]+)" height="([\d.]+)"/, '<svg $1style="width:100%;height:auto;display:block"');
  return (
    <div style={{ display: "flex", justifyContent: "center", margin: "8px 0" }}>
      <div style={{ width: "100%", maxWidth: largeurMax }} dangerouslySetInnerHTML={{ __html: adapte }} />
    </div>
  );
}

export function TableauDonneesVue({ tableau }: { tableau: TableauDonnees }) {
  if (tableau.horizontal) {
    return (
      <div className="summary-table-scroll" style={{ margin: "8px 0" }}>
        <table className="summary-table">
          <tbody>
            {tableau.entetes.map((ent, i) => (
              <tr key={i}>
                <th style={{ textTransform: "none", whiteSpace: "nowrap" }}>
                  <Fragments fragments={ent} />
                </th>
                {tableau.lignes.map((l, j) => (
                  <td key={j} style={{ whiteSpace: "nowrap" }}>
                    {l[i]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }
  return (
    <div className="summary-table-scroll" style={{ margin: "8px 0" }}>
      <table className="summary-table">
        <thead>
          <tr>
            {tableau.entetes.map((ent, i) => (
              <th key={i} style={{ textTransform: "none" }}>
                <Fragments fragments={ent} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {tableau.lignes.map((l, j) => (
            <tr key={j}>
              {l.map((c, i) => (
                <td key={i}>{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

interface Props {
  consigneGenerale: Frag[];
  blocDonnees: ReactNode;
  consigneEcran: Frag[];
  mode: ModeEcran;
  aide1: AideEcran;
  aide2: AideEcran | null;
  tentativesUtilisees: number;
  tentativesMax: number;
  niveauAide: number;
  niveauAideMax: number;
  onActiverAide: () => void;
  /** `clore` : choix « N'existe pas / Existe » faux (mode `existence`, écran à un seul champ) — l'écran se clôt tout
   * de suite, réponse révélée (une seule tentative sur un choix fermé, comme 5gen4). */
  onValider: (valeurs: string[], clore?: boolean) => void;
  diagnostiquer: (valeurs: string[]) => StatutVerification[];
  piege: (valeurs: string[]) => Frag[] | null;
  /** Forme à reprendre (juste en valeur) : message, aucune tentative (optionnel). */
  aReprendre?: (valeurs: string[]) => Frag[] | null;
  messageIllisible: string;
  /** Valeur lisible mais approchée alors que la forme exacte est demandée (message) : aucune tentative. */
  approchee?: (valeurs: string[]) => string | null;
  validation?: ValidationEtapeProps | null;
  /** Choix fermé jugé ✗ / ✓ une fois l'écran clos (`DefinitionEcrans.bonneOption`) ; absent : ancien rendu. */
  bonneOption?: string;
  /** Résumé du bandeau replié (`DefinitionEcrans.apercuEnonce`) ; absent : aperçu automatique. */
  apercuEnonce?: Frag[] | null;
  /** Figure gardée visible sous le bandeau replié (`ConfigAppEcrans.figureToujoursVisible`). */
  figureToujoursVisible?: ReactNode;
}

const LIGNE_VIDE: LigneIntervalle = { ouvrant: "[", gauche: "", droite: "", fermant: "]" };

function valeursInitiales(mode: ModeEcran): string[] {
  if (mode.type === "champs") return Array.from({ length: mode.champs.length + (mode.symboles ? 1 : 0) }, () => "");
  if (mode.type === "intervalles") return [encoderLigne(LIGNE_VIDE)];
  return [""];
}

/** État d'un champ à mode de saisie (`ChampEcran.saisie`) : lignes tapées et bouton choisi. */
interface EtatSaisie {
  lignes: string[];
  choix: string | null;
}

const SIGNE_PLUS = "+∞";
const SIGNE_MOINS = "−∞";

/** Chaîne transmise au moteur pour un champ à mode de saisie — `null` tant que l'écran est incomplet. */
function valeurSaisie(s: SaisieChamp, etat: EtatSaisie): string | null {
  if (s.type === "liste") {
    if (s.aucune && etat.choix === "aucune") return s.aucune.valeur;
    if (s.aucune && etat.choix === null) return null;
    const lignes = etat.lignes.map((l) => l.trim());
    if (lignes.length === 0 || lignes.some((l) => l === "")) return null;
    return s.joindre ? s.joindre(lignes) : lignes.join(" ; ");
  }
  if (s.type === "existence") {
    if (etat.choix === "non") return s.valeur;
    if (etat.choix !== "oui") return null;
    return etat.lignes[0].trim() || null;
  }
  if (s.type === "boutons") return etat.choix;
  if (s.type === "sommets") return etat.lignes[0].trim() || null;
  // Grille de matrice (56gen165–176) : toutes les cases remplies (cases données comprises), jointes ligne par ligne.
  if (s.type === "matrice") {
    const cases = Array.from({ length: s.lignes * s.colonnes }, (_, k) => s.fixes?.[Math.floor(k / s.colonnes)]?.[k % s.colonnes] ?? (etat.lignes[k] ?? "").trim());
    return cases.some((c) => c === "") ? null : encoderCases(cases);
  }
  // Ensemble des solutions construit (56gen165–176) : forme choisie, puis un champ par inconnue.
  if (s.type === "ensembleSolutions") {
    if (etat.choix === null) return null;
    if (etat.choix === FORME_VIDE) return FORME_VIDE;
    const champs = s.inconnues.map((_, k) => (etat.lignes[k] ?? "").trim());
    return champs.some((c) => c === "") ? null : encoderCases([etat.choix, ...champs]);
  }
  if (etat.choix === "plus") return s.plus ?? SIGNE_PLUS;
  if (etat.choix === "moins") return s.moins ?? SIGNE_MOINS;
  if (etat.choix === "nexiste" && s.nExistePas) return s.nExistePas;
  return etat.lignes[0].trim() || null;
}

/** Aperçu KaTeX fourni par le générateur (`ChampEcran.apercuLatex`) : rien tant que la saisie est
 * illisible (jamais un aperçu trompeur). */
function ApercuPropre({ latex }: { latex: string | null }) {
  if (!latex) return null;
  return (
    <div className="apercu-expression-latex contenu-conditionnel" style={{ overflowX: "auto", maxWidth: "100%" }}>
      <Katex expression={latex} />
    </div>
  );
}

function BlocAide({ aide }: { aide: AideEcran }) {
  return (
    <>
      <p>
        <Fragments fragments={aide.texte} />
      </p>
      {aide.latex && <Katex expression={aide.latex} block />}
      {aide.figure && <FigureSvg svg={aide.figure} />}
    </>
  );
}

/** « rad » s'écrit « radians » dans l'étiquette (« θ (radians) = », `formatGeometrieCercle.ts` du professeur). */
function texteUnite(unite: string): string {
  if (/^rad(ians?)?$/.test(unite)) return "radians";
  if (unite === "°") return "en degrés";
  // Durée : « t (en années) = », jamais « en an ».
  if (unite === "an" || unite === "ans") return "en années";
  return `en ${unite}`;
}

/** Étiquette à gauche du champ : KaTeX « … = », l'unité glissée avant le signe (« C_t (en €) = ») ; sans KaTeX,
 * le libellé en texte, l'unité ajoutée seulement s'il ne la contient pas déjà. `latex` remplace `labelLatex`
 * (lignes d'une liste : « x_{1} = »). */
function Etiquette({ champ, latex }: { champ: ChampEcran; latex?: string }) {
  const l = latex ?? champ.labelLatex ?? "";
  const unite = champ.unite;
  if (!l) {
    const doublee = unite ? champ.label.toLowerCase().includes(unite.toLowerCase()) : true;
    return (
      <>
        {champ.label}
        {unite && !doublee && ` (${texteUnite(unite)})`}
      </>
    );
  }
  if (!unite) return <Katex expression={l} />;
  const m = /^([\s\S]*?)\s*(=|\\approx|\\simeq)\s*$/.exec(l);
  // Unité dans la police des formules (« θ (radians) = » de 5gen6, le modèle du professeur) : jamais deux polices
  // dans une étiquette. Texte HTML et non `\\text{…}` (« € », « % », « m² » n'ont rien à faire dans du LaTeX).
  const uniteHtml = <span className="etiquette-unite">({texteUnite(unite)})</span>;
  if (!m) {
    return (
      <>
        <Katex expression={l} /> {uniteHtml}
      </>
    );
  }
  return (
    <>
      <Katex expression={m[1]} /> {uniteHtml} <Katex expression={m[2]} />
    </>
  );
}

/** Base KaTeX d'une étiquette « x = » (sans le signe), pour numéroter les lignes d'une liste. */
function baseEtiquette(champ: ChampEcran): string {
  const l = champ.labelLatex ?? "";
  const m = /^([\s\S]*?)\s*=\s*$/.exec(l);
  return m ? m[1] : l || "x";
}

function etiquetteLigne(champ: ChampEcran, i: number, n: number): string {
  const s = champ.saisie;
  if (s && s.type === "liste" && s.etiquette) return s.etiquette(i, n);
  const base = baseEtiquette(champ);
  if (n === 1) return `${base} =`;
  return base.includes("_") ? `${base}\\;(${i + 1}) =` : `${base}_{${i + 1}} =`;
}

/** Longueur visible approximative d'une option (texte + KaTeX sans commandes) : options courtes = en grille. */
function longueurOption(f: Frag[]): number {
  return f.reduce((n, x) => n + (x.type === "texte" ? x.valeur.length : x.valeur.replace(/\\[a-zA-Z]+/g, "x").replace(/[{}^_\s]/g, "").length), 0);
}
const OPTION_COURTE = 16;

/** Style d'une étiquette en TEXTE (sans KaTeX) : elle peut passer à la ligne sur un téléphone. */
const ETIQUETTE_TEXTE: CSSProperties = { whiteSpace: "normal", flex: "0 1 auto", minWidth: 0 };

/**
 * Écran partagé du socle d'écrans (5gen54–5gen81, 6gen100–6gen163, 5e (6h)) : énoncé (consigne générale, figure,
 * tableau) → consigne de l'écran → champs / choix fermé / intervalles / ensemble construit → aide à deux niveaux →
 * « Valider ». Façon du professeur (`.claude/rules/saisie-reponses.md`, lot 2 de la saisie) : étiquette KaTeX « q = » à
 * GAUCHE du champ sur la même ligne (`field field-inline`), unité dans l'étiquette, placeholder « ex : … », rappel de
 * syntaxe sous le champ (jamais de rangée de boutons qui insèrent ∞ / π / √), choix courts en grille (`options-grid`),
 * modes `liste`, `existence`, `limite` (champ) et `ensemble` (écran). Saisie jamais filtrée (pas d'`inputMode`, pas de
 * `type="number"`), seule transformation : `normaliserSigneMoins`. Saisie illisible (`parse_error`) : message de
 * lecture, AUCUNE tentative consommée. Choix fermé : une seule tentative. L'appli change la `key` à chaque écran.
 */
export function EtapeEcransTrigo({
  consigneGenerale,
  blocDonnees,
  consigneEcran,
  mode,
  aide1,
  aide2,
  tentativesUtilisees,
  tentativesMax,
  niveauAide,
  niveauAideMax,
  onActiverAide,
  onValider,
  diagnostiquer,
  piege,
  aReprendre,
  messageIllisible,
  approchee,
  validation,
  bonneOption,
  apercuEnonce,
  figureToujoursVisible,
}: Props) {
  const [valeurs, setValeurs] = useState<string[]>(() => valeursInitiales(mode));
  const [etats, setEtats] = useState<EtatSaisie[]>(() => (mode.type === "champs" ? mode.champs.map(() => ({ lignes: [""], choix: null })) : []));
  const [statutsSoumis, setStatutsSoumis] = useState<StatutVerification[] | null>(null);
  /** Valeurs de la dernière soumission (champs « boutons » : un choix n'est rouge que s'il n'a pas changé depuis). */
  const [valeursSoumises, setValeursSoumises] = useState<string[] | null>(null);
  const [messagePiege, setMessagePiege] = useState<Frag[] | null>(null);
  const [erreurLecture, setErreurLecture] = useState<string | null>(null);
  const [formeAReprendre, setFormeAReprendre] = useState<Frag[] | null>(null);
  /** Champ « sommets » que les touches sur la figure modifient (le premier, puis celui qu'on touche ou remplit). */
  const [actifSommets, setActifSommets] = useState<number>(() => (mode.type === "champs" ? Math.max(0, mode.champs.findIndex((c) => c.saisie?.type === "sommets")) : 0));
  const estVide = mode.type === "intervalles" && valeurs.length === 1 && valeurs[0] === VALEUR_VIDE;
  const montrerErreurs = tentativesUtilisees > 0 && statutsSoumis !== null;
  const gele = !!validation;
  const decalage = mode.type === "champs" && mode.symboles ? 1 : 0;

  /** Valeurs transmises au moteur : champs à mode de saisie composés (`null` : incomplet). */
  function valeursCourantes(): (string | null)[] {
    if (mode.type !== "champs") return valeurs;
    return valeurs.map((v, i) => {
      const k = i - decalage;
      const champ = k >= 0 ? mode.champs[k] : undefined;
      return champ?.saisie ? valeurSaisie(champ.saisie, etats[k]) : v;
    });
  }
  const courantes = valeursCourantes();

  const toutRempli =
    mode.type === "intervalles"
      ? estVide ||
        valeurs.every((v) => {
          const l = decoderLigne(v);
          return l.gauche.trim() !== "" && l.droite.trim() !== "";
        })
      : courantes.every((v) => v !== null && v.trim() !== "");

  function effacerMessages() {
    setErreurLecture(null);
    setFormeAReprendre(null);
  }

  function changer(index: number, valeur: string) {
    setValeurs((prev) => prev.map((v, i) => (i === index ? normaliserSigneMoins(valeur) : v)));
    effacerMessages();
  }

  function changerEtat(k: number, modif: (e: EtatSaisie) => EtatSaisie) {
    setEtats((prev) => prev.map((x, j) => (j === k ? modif(x) : x)));
    effacerMessages();
  }

  function changerLigne(index: number, modif: Partial<LigneIntervalle>) {
    setValeurs((prev) => prev.map((v, i) => (i === index ? encoderLigne({ ...decoderLigne(v), ...modif }) : v)));
    effacerMessages();
  }

  /** Choix « N'existe pas / Existe » faux, sur un écran à un seul champ : l'écran se clôt (une tentative). */
  function choixExistenceFaux(statuts: StatutVerification[]): boolean {
    if (mode.type !== "champs" || mode.champs.length !== 1 || decalage !== 0) return false;
    const s = mode.champs[0].saisie;
    if (!s || s.type !== "existence" || statuts.every((x) => x === "correct")) return false;
    if (etats[0].choix === "non") return true;
    const avecNon = diagnostiquer([s.valeur]);
    return avecNon.length > 0 && avecNon.every((x) => x === "correct");
  }

  function soumettre(v: string[]) {
    if (gele) return;
    const statuts = diagnostiquer(v);
    if (statuts.includes("parse_error")) {
      setErreurLecture(messageIllisible || null);
      setFormeAReprendre(null);
      return;
    }
    const approx = approchee ? approchee(v) : null;
    if (approx) {
      setErreurLecture(approx);
      return;
    }
    setErreurLecture(null);
    const reprendre = aReprendre ? aReprendre(v) : null;
    if (reprendre) {
      setFormeAReprendre(reprendre);
      return;
    }
    setFormeAReprendre(null);
    setStatutsSoumis(statuts);
    setValeursSoumises(v);
    setMessagePiege(statuts.every((s) => s === "correct") ? null : piege(v));
    onValider(v, choixExistenceFaux(statuts));
  }

  function valider() {
    if (!toutRempli) return;
    soumettre(courantes as string[]);
  }

  function faux(i: number): boolean {
    return montrerErreurs && statutsSoumis !== null && (statutsSoumis[i] ?? statutsSoumis[0]) !== "correct";
  }

  function saisie(i: number, label: string, placeholder: string, valeur: string, onChange: (v: string) => void, opts?: { style?: CSSProperties; desactive?: boolean }) {
    return (
      <input
        type="text"
        aria-label={label}
        className={`text-input ${faux(i) ? "is-erronee" : ""}`}
        style={opts?.style}
        value={valeur}
        placeholder={placeholder}
        disabled={gele || opts?.desactive}
        autoComplete="off"
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
        onChange={(e) => onChange(normaliserSigneMoins(e.target.value))}
        onKeyDown={(e) => {
          if (e.key === "Enter") valider();
        }}
      />
    );
  }

  /** Bouton d'un choix (grille `options-grid`, marqueur rond du thème). */
  function boutonChoix(cle: string, actif: boolean, erreur: boolean, contenu: ReactNode, onClick: () => void) {
    return (
      <button key={cle} type="button" aria-pressed={actif} className={`btn ${actif ? "toggle-active" : ""} ${erreur ? "is-erronee" : ""}`} disabled={gele} onClick={onClick}>
        {contenu}
      </button>
    );
  }

  function aideSous(champ: ChampEcran) {
    if (!champ.aideSaisie || gele) return null;
    return (
      <p className="prompt-text" style={{ fontSize: "0.85rem", opacity: 0.8 }}>
        {champ.aideSaisie}
      </p>
    );
  }

  function classeEtiquette(champ: ChampEcran, latex?: string) {
    return { className: "field-label field-label-minuscule", style: latex || champ.labelLatex ? undefined : ETIQUETTE_TEXTE };
  }

  /** Champ simple : « étiquette = [champ] » sur une ligne. */
  function rendreChampSimple(champ: ChampEcran, k: number) {
    const i = k + decalage;
    return (
      <div key={k} data-champ={k}>
        {champ.apercu && !gele && <ApercuExpressionLatex texte={valeurs[i]} label={champ.label} />}
        {champ.apercuLatex && !gele && <ApercuPropre latex={champ.apercuLatex(valeurs[i] ?? "")} />}
        <div className="field field-inline">
          <label {...classeEtiquette(champ)}>
            <Etiquette champ={champ} />
          </label>
          {saisie(i, champ.label, champ.placeholder, valeurs[i] ?? "", (v) => changer(i, v))}
        </div>
        {aideSous(champ)}
      </div>
    );
  }

  /** Liste : « x₁ = », « x₂ = »…, « × », « + Ajouter une valeur », choix « Aucune / Au moins une » au besoin. */
  function rendreListe(champ: ChampEcran, k: number, s: Extract<SaisieChamp, { type: "liste" }>) {
    const etat = etats[k];
    const i = k + decalage;
    const ouverte = !s.aucune || etat.choix === "auMoins";
    const erreur = faux(i);
    return (
      <div key={k} data-champ={k}>
        {s.aucune && (
          <div className="options-grid" role="group" aria-label={champ.label}>
            {boutonChoix("aucune", etat.choix === "aucune", erreur && etat.choix === "aucune", s.aucune.libelle, () => changerEtat(k, (x) => ({ ...x, choix: "aucune" })))}
            {boutonChoix("auMoins", etat.choix === "auMoins", false, s.aucune.auMoinsUne, () => changerEtat(k, (x) => ({ ...x, choix: "auMoins" })))}
          </div>
        )}
        {ouverte && (
          <div className="contenu-conditionnel">
            {etat.lignes.map((ligne, j) => {
              const latex = etiquetteLigne(champ, j, etat.lignes.length);
              return (
                <div key={j}>
                  {champ.apercuLatex && !gele && <ApercuPropre latex={champ.apercuLatex(ligne)} />}
                  <div className="field field-inline">
                    <label {...classeEtiquette(champ, latex)}>
                      <Etiquette champ={champ} latex={latex} />
                    </label>
                    {saisie(i, `${champ.label} ${j + 1}`, champ.placeholder, ligne, (v) => changerEtat(k, (x) => ({ ...x, lignes: x.lignes.map((l, m) => (m === j ? v : l)) })))}
                    {etat.lignes.length > 1 && !gele && (
                      <button type="button" className="btn liste-morceaux-retirer" aria-label={`Retirer la valeur ${j + 1}`} onClick={() => changerEtat(k, (x) => ({ ...x, lignes: x.lignes.filter((_, m) => m !== j) }))}>
                        ×
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
            {!gele && (
              <button type="button" className="btn" onClick={() => changerEtat(k, (x) => ({ ...x, lignes: [...x.lignes, ""] }))}>
                {s.ajouter ?? "+ Ajouter une valeur"}
              </button>
            )}
            {aideSous(champ)}
          </div>
        )}
      </div>
    );
  }

  /** Existence : « N'existe pas / Existe », puis « étiquette = [champ] ». */
  function rendreExistence(champ: ChampEcran, k: number, s: Extract<SaisieChamp, { type: "existence" }>) {
    const etat = etats[k];
    const i = k + decalage;
    const erreur = faux(i);
    return (
      <div key={k} data-champ={k}>
        <div className="options-grid" role="group" aria-label={champ.label}>
          {boutonChoix("non", etat.choix === "non", erreur && etat.choix === "non", s.nExistePas ?? "N'existe pas", () => changerEtat(k, (x) => ({ ...x, choix: "non" })))}
          {boutonChoix("oui", etat.choix === "oui", false, s.existe ?? "Existe", () => changerEtat(k, (x) => ({ ...x, choix: "oui" })))}
        </div>
        {etat.choix === "oui" && (
          <div className="contenu-conditionnel">
            {champ.apercuLatex && !gele && <ApercuPropre latex={champ.apercuLatex(etat.lignes[0])} />}
            <div className="field field-inline">
              <label {...classeEtiquette(champ)}>
                <Etiquette champ={champ} />
              </label>
              {saisie(i, champ.label, champ.placeholder, etat.lignes[0], (v) => changerEtat(k, (x) => ({ ...x, lignes: [v] })))}
            </div>
            {aideSous(champ)}
          </div>
        )}
      </div>
    );
  }

  /** Boutons propres au champ (comme les lignes « Croissante / Décroissante » de 6gen21, `EtapeCroissanceGrilleCLog`) :
   * l'étiquette KaTeX au-dessus, les boutons en `options-grid-compact` ; un choix refusé reste rouge tant qu'il n'a pas
   * changé. */
  function rendreBoutons(champ: ChampEcran, k: number, s: Extract<SaisieChamp, { type: "boutons" }>) {
    const etat = etats[k];
    const i = k + decalage;
    const refuse = faux(i) && valeursSoumises !== null && valeursSoumises[i] === etat.choix;
    return (
      <div key={k} data-champ={k} className="field">
        <p className="field-label field-label-minuscule">
          <Etiquette champ={champ} />
        </p>
        <div className="options-grid-compact" role="group" aria-label={champ.label}>
          {s.options.map((o) => boutonChoix(o.valeur, etat.choix === o.valeur, refuse && etat.choix === o.valeur, o.libelle, () => changerEtat(k, (x) => ({ ...x, choix: o.valeur }))))}
        </div>
      </div>
    );
  }

  /** Désignation par la figure (« sommets ») : touche un point → ajouté au champ actif (ou retiré s'il y est déjà) ;
   * champ plein → le dernier point est remplacé ; un champ « droite » complet passe la main au champ « sommets » vide
   * suivant. Le champ reste éditable au clavier (saisie de secours « AG », jamais bloquée). */
  function toucherSommet(nom: string) {
    if (gele || mode.type !== "champs") return;
    const k = actifSommets;
    const s = mode.champs[k]?.saisie;
    if (!s || s.type !== "sommets") return;
    const max = POINTS_PAR_NATURE[s.nature];
    const noms = lireNomsDesignation(etats[k].lignes[0]) ?? [];
    let suivants: string[];
    if (noms.includes(nom)) suivants = noms.filter((n) => n !== nom);
    else if (noms.length >= max) suivants = [...noms.slice(0, max - 1), nom];
    else suivants = [...noms, nom];
    changerEtat(k, (x) => ({ ...x, lignes: [suivants.join("")] }));
    if (suivants.length === max) {
      const prochain = mode.champs.findIndex((c, j) => j > k && c.saisie?.type === "sommets" && etats[j].lignes[0].trim() === "");
      if (prochain >= 0) setActifSommets(prochain);
    }
  }

  function rendreSommets(champ: ChampEcran, k: number, s: Extract<SaisieChamp, { type: "sommets" }>) {
    const etat = etats[k];
    const i = k + decalage;
    const noms = lireNomsDesignation(etat.lignes[0]);
    const actif = k === actifSommets;
    const plusieurs = mode.type === "champs" && mode.champs.filter((c) => c.saisie?.type === "sommets").length > 1;
    return (
      <div
        key={k}
        data-champ={k}
        onClick={() => setActifSommets(k)}
        style={plusieurs ? { border: `2px solid ${actif && !gele ? "var(--color-primary, #6d28d9)" : "transparent"}`, borderRadius: 10, padding: "2px 6px", margin: "4px 0" } : undefined}
      >
        <div className="field field-inline">
          <label {...classeEtiquette(champ)}>
            <Etiquette champ={champ} />
          </label>
          <input
            type="text"
            aria-label={`${champ.label} (touche les points sur la figure, ou écris leurs noms)`}
            className={`text-input ${faux(i) ? "is-erronee" : ""}`}
            value={etat.lignes[0]}
            placeholder={champ.placeholder}
            disabled={gele}
            autoComplete="off"
            autoCapitalize="characters"
            autoCorrect="off"
            spellCheck={false}
            onFocus={() => setActifSommets(k)}
            onChange={(e) => changerEtat(k, (x) => ({ ...x, lignes: [normaliserSigneMoins(e.target.value)] }))}
            onKeyDown={(e) => {
              if (e.key === "Enter") valider();
            }}
          />
          {!gele && etat.lignes[0] !== "" && (
            <button type="button" className="btn" style={{ minHeight: 44 }} onClick={() => changerEtat(k, (x) => ({ ...x, lignes: [""] }))}>
              Effacer
            </button>
          )}
        </div>
        <p className="prompt-text" aria-live="polite" style={{ fontSize: "0.9rem", margin: "0 0 6px" }}>
          {noms ? libelleDesignation(s.nature, noms) : etat.lignes[0].trim() === "" ? libelleDesignation(s.nature, []) : "Noms de points non reconnus : écris seulement des lettres de la figure."}
        </p>
      </div>
    );
  }

  /** Grille de matrice (56gen165–176) : « étiquette » au-dessus, un champ par terme (`components/GrilleMatrice.tsx`). */
  function rendreMatrice(champ: ChampEcran, k: number, s: Extract<SaisieChamp, { type: "matrice" }>) {
    const etat = etats[k];
    const i = k + decalage;
    return (
      <div key={k} data-champ={k} className="field">
        {champ.apercuLatex && !gele && <ApercuPropre latex={champ.apercuLatex(etat.lignes.join("\u001f"))} />}
        {champ.labelLatex && (
          <p className="field-label field-label-minuscule" style={{ margin: "4px 0 0" }}>
            <Etiquette champ={champ} />
          </p>
        )}
        <GrilleMatrice
          label={champ.label}
          lignes={s.lignes}
          colonnes={s.colonnes}
          barre={s.barre}
          etiquettesLignes={s.etiquettesLignes}
          nomsColonnes={s.nomsColonnes}
          fixes={s.fixes}
          cases={etat.lignes}
          erreur={faux(i)}
          desactive={gele}
          onEntree={valider}
          onChange={(j, v) =>
            changerEtat(k, (x) => {
              const lignes = Array.from({ length: s.lignes * s.colonnes }, (_, m) => x.lignes[m] ?? "");
              lignes[j] = v;
              return { ...x, lignes };
            })
          }
        />
        {aideSous(champ)}
      </div>
    );
  }

  /** Ensemble des solutions construit (56gen165–176) : forme par boutons, puis un champ par inconnue
   * (`components/EnsembleSolutionsSysteme.tsx`). */
  function rendreEnsembleSolutions(champ: ChampEcran, k: number, s: Extract<SaisieChamp, { type: "ensembleSolutions" }>) {
    const etat = etats[k];
    const i = k + decalage;
    return (
      <div key={k} data-champ={k}>
        <EnsembleSolutionsSysteme
          label={champ.label}
          inconnues={s.inconnues}
          formes={s.formes}
          placeholders={s.placeholders}
          forme={etat.choix as FormeEnsembleSolutions | null}
          champs={etat.lignes}
          apercu={s.apercu}
          aideSaisie={s.aideSaisie}
          parametres={s.parametres}
          erreur={faux(i)}
          desactive={gele}
          onEntree={valider}
          onForme={(f) => changerEtat(k, (x) => ({ ...x, choix: f }))}
          onChamp={(j, v) =>
            changerEtat(k, (x) => {
              const lignes = s.inconnues.map((_, m) => x.lignes[m] ?? "");
              lignes[j] = v;
              return { ...x, lignes };
            })
          }
        />
      </div>
    );
  }

  /** Limite (comme 5gen20) : limite finie tapée, +∞ / −∞ / « la limite n'existe pas » par boutons. Taper vide le
   * bouton choisi ; choisir un bouton vide le champ (jamais de ∞ inséré dans le champ). */
  function rendreLimite(champ: ChampEcran, k: number, s: Extract<SaisieChamp, { type: "limite" }>) {
    const etat = etats[k];
    const i = k + decalage;
    const erreur = faux(i);
    const choisir = (c: string) => changerEtat(k, (x) => ({ lignes: [""], choix: x.choix === c ? null : c }));
    return (
      <div key={k} data-champ={k}>
        <div className="field field-inline">
          <label {...classeEtiquette(champ)}>
            <Etiquette champ={champ} />
          </label>
          {saisie(i, champ.label, champ.placeholder, etat.lignes[0], (v) => changerEtat(k, () => ({ lignes: [v], choix: null })))}
        </div>
        <div className="options-grid" role="group" aria-label={`${champ.label} : limite infinie ou inexistante`} style={{ marginBottom: 8 }}>
          {boutonChoix("plus", etat.choix === "plus", erreur && etat.choix === "plus", <Katex expression="+\infty" />, () => choisir("plus"))}
          {boutonChoix("moins", etat.choix === "moins", erreur && etat.choix === "moins", <Katex expression="-\infty" />, () => choisir("moins"))}
          {s.nExistePas && boutonChoix("nexiste", etat.choix === "nexiste", erreur && etat.choix === "nexiste", "la limite n'existe pas", () => choisir("nexiste"))}
        </div>
        {aideSous(champ)}
      </div>
    );
  }

  const blocAides =
    niveauAide >= 1 ? (
      <div className="aide-5e">
        <BlocAide aide={aide1} />
        {niveauAide >= 2 && aide2 && <BlocAide aide={aide2} />}
      </div>
    ) : null;

  const messages = (
    <>
      {erreurLecture && (
        <p className="alert-error" role="alert">
          {erreurLecture}
        </p>
      )}
      {!erreurLecture && formeAReprendre && (
        <p className="alert-error" role="alert">
          <span>
            <Fragments fragments={formeAReprendre} />
          </span>
        </p>
      )}
      {!erreurLecture && !formeAReprendre && montrerErreurs && (
        <p className="alert-error" role="alert">
          <span>
            {formatMessageErreur(tentativesUtilisees, tentativesMax, "not_equivalent")}
            {messagePiege && (
              <>
                {" "}
                <Fragments fragments={messagePiege} />
              </>
            )}
          </span>
        </p>
      )}
    </>
  );

  const optionsCourtes = mode.type === "choix" && mode.options.every((o) => longueurOption(o.fragments) <= OPTION_COURTE);

  return (
    <div>
      <EnTeteExercice
        consigneGenerale={<Fragments fragments={consigneGenerale} />}
        blocDonnees={blocDonnees}
        apercu={apercuEnonce ? <Fragments fragments={apercuEnonce} /> : undefined}
        figureToujoursVisible={figureToujoursVisible}
      />
      <p className="prompt-text">
        <Fragments fragments={consigneEcran} />
      </p>

      {mode.type === "champs" && (
        <div>
          {mode.symboles && (
            <div className="field">
              <span className="field-label field-label-minuscule">{mode.symboles.label}</span>
              <div className="options-grid" role="group" aria-label={mode.symboles.label}>
                {mode.symboles.options.map((o) => boutonChoix(o.id, valeurs[0] === o.id, montrerErreurs && valeurs[0] === o.id && faux(0), <Katex expression={o.latex} />, () => changer(0, o.id)))}
              </div>
            </div>
          )}
          {(() => {
            const avecFigure = mode.champs.map((c, k) => ({ c, k })).filter(({ c }) => c.saisie?.type === "sommets");
            if (avecFigure.length === 0) return null;
            const premier = avecFigure[0].c.saisie as Extract<SaisieChamp, { type: "sommets" }>;
            return (
              <>
                <DesignationSommets
                  figure={premier.figure}
                  designations={avecFigure.map(({ c, k }) => ({ nature: (c.saisie as Extract<SaisieChamp, { type: "sommets" }>).nature, noms: lireNomsDesignation(etats[k].lignes[0]) ?? [] }))}
                  actif={Math.max(0, avecFigure.findIndex(({ k }) => k === actifSommets))}
                  desactive={gele}
                  onToucher={toucherSommet}
                />
                {!gele && (
                  <p style={{ fontSize: "0.85rem", color: "var(--muted, #666)", margin: "0 0 6px" }}>
                    Touche les points sur la figure (touche-le de nouveau pour le retirer), ou écris leurs noms dans la case.
                  </p>
                )}
              </>
            );
          })()}
          {(() => {
            const rendus = mode.champs.map((champ, k) => {
              const s = champ.saisie;
              if (s?.type === "sommets") return rendreSommets(champ, k, s);
              if (s?.type === "liste") return rendreListe(champ, k, s);
              if (s?.type === "existence") return rendreExistence(champ, k, s);
              if (s?.type === "limite") return rendreLimite(champ, k, s);
              if (s?.type === "boutons") return rendreBoutons(champ, k, s);
              if (s?.type === "matrice") return rendreMatrice(champ, k, s);
              if (s?.type === "ensembleSolutions") return rendreEnsembleSolutions(champ, k, s);
              return rendreChampSimple(champ, k);
            });
            // Champs côte à côte (coordonnées d'un point, composantes d'un vecteur : `DeuxChampsVecteurs` du 4e) — opt-in.
            return mode.enLigne ? <div className={`field-row field-row-wrap${mode.champs.length === 3 ? " field-row-trois" : ""}`}>{rendus}</div> : rendus;
          })()}
        </div>
      )}

      {mode.type === "choix" && (
        <div className="options-grid" style={optionsCourtes ? undefined : { gridTemplateColumns: "1fr" }}>
          {mode.options.map((option) => (
            <button
              key={option.id}
              type="button"
              aria-pressed={valeurs[0] === option.id}
              aria-label={bonneOption !== undefined ? ariaOptionChoixFerme(option.id, { choisie: gele ? valeurs[0] : null, bonne: bonneOption }) : undefined}
              className={
                bonneOption !== undefined
                  ? classeOptionChoixFerme(option.id, { selection: valeurs[0], choisie: gele ? valeurs[0] : null, bonne: bonneOption })
                  : `btn ${valeurs[0] === option.id ? "toggle-active" : ""} ${montrerErreurs && valeurs[0] === option.id && faux(0) ? "is-erronee" : ""}`
              }
              disabled={gele}
              onClick={() => changer(0, option.id)}
              style={{ whiteSpace: "normal", maxWidth: "100%", textAlign: "left", justifyContent: optionsCourtes ? undefined : "flex-start", minHeight: 44, overflow: "hidden" }}
            >
              <span>
                <Fragments fragments={option.fragments} />
              </span>
            </button>
          ))}
        </div>
      )}

      {mode.type === "ensemble" && (
        <>
          <EnsembleReelGuideBuilder
            prefixApercu={mode.prefixApercu}
            avecVide={mode.avecVide}
            avecValeurs={mode.avecValeurs}
            onValiderTexte={mode.exact ? (t) => soumettre([t]) : undefined}
            apresEchec={montrerErreurs}
            validation={validation}
            contenuAvantValider={
              <>
                {blocAides}
                <BoutonAide niveauAide={niveauAide} niveauAideMax={niveauAideMax} onActiverAide={onActiverAide} />
              </>
            }
            onValider={(g) => soumettre([(mode.versTexte ?? guideVersTexte)(g)])}
          />
          {!validation && messages}
        </>
      )}

      {mode.type === "intervalles" && (
        <div>
          {mode.vide && (
            <div className="options-grid" style={{ margin: "6px 0" }}>
              <button
                type="button"
                className={`btn ${estVide ? "toggle-active" : ""} ${estVide && faux(0) ? "is-erronee" : ""}`}
                aria-pressed={estVide}
                disabled={gele}
                onClick={() => {
                  setValeurs(estVide ? [encoderLigne(LIGNE_VIDE)] : [VALEUR_VIDE]);
                  effacerMessages();
                }}
              >
                <Katex expression={"\\varnothing"} />
                <span>&nbsp;ensemble vide</span>
              </button>
            </div>
          )}
          {!estVide &&
            valeurs.map((v, i) => {
              const l = decoderLigne(v);
              const crochet = (cote: "ouvrant" | "fermant") => (
                <button
                  type="button"
                  className="btn"
                  disabled={gele}
                  aria-label={`${cote === "ouvrant" ? "Crochet gauche" : "Crochet droit"} de l'intervalle ${i + 1} : ${l[cote] === "[" ? "[" : "]"} (touche pour changer)`}
                  style={{ minWidth: 40, minHeight: 44, padding: "0 8px", fontSize: "1.25rem", fontFamily: "serif" }}
                  onClick={() => changerLigne(i, { [cote]: l[cote] === "[" ? "]" : "[" })}
                >
                  {l[cote]}
                </button>
              );
              const champ = (cote: "gauche" | "droite") => (
                <input
                  type="text"
                  aria-label={`Borne ${cote} de l'intervalle ${i + 1}`}
                  className={`text-input borne-intervalle ${faux(0) ? "is-erronee" : ""}`}
                  style={{ flex: "1 1 0", minWidth: 0, margin: 0 }}
                  value={l[cote]}
                  placeholder={mode.placeholders ? mode.placeholders[cote === "gauche" ? 0 : 1] : cote === "gauche" ? "ex : π/12" : "ex : 5π/12"}
                  disabled={gele}
                  autoComplete="off"
                  autoCapitalize="off"
                  autoCorrect="off"
                  spellCheck={false}
                  onChange={(e) => changerLigne(i, { [cote]: normaliserSigneMoins(e.target.value) })}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") valider();
                  }}
                />
              );
              return (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 4, margin: "6px 0", maxWidth: "100%" }}>
                  {i > 0 && <span style={{ fontFamily: "serif", fontSize: "1.1rem", width: 16, textAlign: "center" }}>∪</span>}
                  {i === 0 && <span style={{ width: 16 }} />}
                  {crochet("ouvrant")}
                  {champ("gauche")}
                  <span style={{ fontWeight: 600 }}>;</span>
                  {champ("droite")}
                  {crochet("fermant")}
                </div>
              );
            })}
          {!gele && !estVide && (
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", margin: "6px 0 10px" }}>
              <button type="button" className="btn" style={{ minHeight: 44 }} onClick={() => setValeurs((p) => [...p, encoderLigne(LIGNE_VIDE)])}>
                + Ajouter un intervalle
              </button>
              {valeurs.length > 1 && (
                <button type="button" className="btn" style={{ minHeight: 44 }} onClick={() => setValeurs((p) => p.slice(0, -1))}>
                  − Retirer le dernier
                </button>
              )}
            </div>
          )}
          {!estVide && (
            <p style={{ fontSize: "0.85rem", color: "var(--muted, #666)", margin: "2px 0 8px" }}>
              Touche un crochet pour le retourner. Un intervalle par ligne, de gauche à droite.{mode.vide ? " Infini : « +inf » ou « -inf »." : ""}
            </p>
          )}
        </div>
      )}

      {mode.type !== "ensemble" && (
        <>
          {blocAides}
          {!validation && (
            <>
              <BoutonAide niveauAide={niveauAide} niveauAideMax={niveauAideMax} onActiverAide={onActiverAide} />
              <button type="button" className="btn btn-primary" disabled={!toutRempli} onClick={valider}>
                Valider
              </button>
              {messages}
            </>
          )}
          {validation && <ValidationEcran {...validation} />}
        </>
      )}
    </div>
  );
}
