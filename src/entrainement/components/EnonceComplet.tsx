import { Fragment, useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import type { KeyboardEvent as ReactKeyboardEvent, ReactNode } from "react";
import "katex/dist/katex.min.css";
import "./enonceComplet.css";
import type { AdaptateurFeuilleExercices, BlocCorrection, EtapeCorrection, FragmentConsigne, SectionExercice } from "../export/genererFeuilleExercices";
import { estLignePiege } from "../export/corrigeTableau";
import { avecGraine, genererAvecCode, lireCodeDeLAdresse } from "../export/codeExercice";
import { controlerReprise, formeInstance, preciserVarianteIndex, refuserReprise, reprendreTelQuel, repriseDuTour, signatureInstance, type ExerciceAffiche } from "../export/exerciceAffiche";
import { exerciceComplet, lignesDansLOrdre, nombreDePas, tirerInstance, variantesProposees, verifierReponse, type ExerciceComplet, type VerdictReponse } from "../../lib/enonceComplet";
import { normaliserSigneMoins } from "../../lib/normaliserSaisie";
import { normaliserLogDecimal } from "../../lib/notationLog";
import { phrasesDe } from "../../lib/phrasesPage";
import { animationsReduites } from "../../lib/reglagesLecture";
import { BoutonEcouter } from "../../components/lecture/BoutonEcouter";
import { BlockMath, InlineMath } from "./KatexAccessible";
import { Calcul, Fragments } from "./CorrigeDetailleEcran";
import { SelecteurVarianteDev as Selecteur4e } from "../4e/components/SelecteurVarianteDev";
import { SelecteurVarianteDev as Selecteur5e } from "../5e-4h/components5e/SelecteurVarianteDev";
import { SelecteurVarianteDev as Selecteur6e } from "../6e-6h/components6e/SelecteurVarianteDev";

/**
 * Mode « Énoncé complet » d'un générateur (décision du professeur du 17/12/2026, maquette 3) : rendu À LA PLACE des écrans
 * « Pas à pas » par `EntrainementPage` (chargé à la demande : rien de plus pour l'élève qui reste en « Pas à pas »).
 *
 * L'énoncé entier d'un coup (l'élève résout sur papier), une case « Ta réponse finale (facultatif) » + « Vérifier »
 * SEULEMENT quand la réponse brève est une valeur numérique exacte (`lib/enonceComplet.ts::reponseVerifiable`), « Voir la
 * résolution détaillée » (toute la résolution « comme au tableau », la même que le corrigé des feuilles d'exercices), puis
 * « Nouvel exercice ». Instances, énoncé et résolution viennent de l'adaptateur papier du générateur (registre chargé à la
 * première ouverture de ce mode) ; la variante choisie dans le sélecteur de variantes (le même composant que les écrans,
 * `SelecteurVarianteDev`, réutilisé tel quel) vaut pour les exercices suivants, comme dans les écrans.
 *
 * Projection (`?projection=1`) : la résolution apparaît UNE LIGNE PAR CLIC (bouton « Ligne suivante », clic sur la
 * résolution, → / Espace / Page suivante / Entrée), comme les exemples résolus projetés.
 *
 * « Ma progression » : un exercice fait ici n'est PAS noté (aucune puce, aucun écran jugé : il n'y aurait rien d'honnête à
 * noter) ; la phrase sous « Nouvel exercice » le dit. « Je bloque », « Écouter », « Aa » et les thèmes marchent comme dans
 * les écrans.
 */

type Adaptateur = AdaptateurFeuilleExercices<never>

const SELECTEURS: Record<string, typeof Selecteur4e> = {
  "4e": Selecteur4e,
  "5e-4h": Selecteur5e,
  "5e-6h": Selecteur5e,
  "6e-6h": Selecteur6e,
  "6e-4h": Selecteur6e,
};

const LETTRES = "abcdefghijklmnopqrstuvwxyz";

interface Props {
  generatorId: string;
  chantier: string;
  /** Titre du générateur (carte « S'entraîner » du chapitre). */
  titre: string;
  /** Ligne « 4e — Entraînement ». */
  surtitre: string;
  /** Générateur projeté (`?projection=1`) : résolution une ligne par clic. « Nouvel exercice » est vu par
   * `projectionGenerateur.ts` (même texte que le bouton des écrans) : nouvelle page d'annotations. */
  projection: boolean;
}

/* ------------------------------------------------------------------------------------- formules */

function Formule({ latex, bloc = false }: { latex: string; bloc?: boolean }) {
  const m = normaliserLogDecimal(latex);
  return bloc ? <BlockMath math={m} /> : <InlineMath math={m} />;
}

/** En-tête de l'énoncé : formules DANS la phrase ; une formule seule, ou annoncée par « : » en fin de phrase, sur sa
 * propre ligne (même règle que le papier, `genererFeuilleExercicesHtml.ts::fragmentsEnteteHtml`). */
function Entete({ fragments }: { fragments: FragmentConsigne[] }) {
  const significatifs = fragments.filter((f) => f.type === "latex" || f.valeur.trim() !== "");
  if (significatifs.length === 1 && significatifs[0].type === "latex") return <Formule latex={significatifs[0].valeur} bloc />;
  const dernier = significatifs[significatifs.length - 1];
  const avant = significatifs[significatifs.length - 2];
  if (dernier?.type === "latex" && avant?.type === "texte" && avant.valeur.trim().endsWith(":") && significatifs.slice(0, -1).every((f) => f.type === "texte")) {
    return (
      <>
        <p className="ec-texte">
          <Fragments fragments={significatifs.slice(0, -1)} />
        </p>
        <Formule latex={dernier.valeur} bloc />
      </>
    );
  }
  return (
    <p className="ec-texte">
      <Fragments fragments={fragments} />
    </p>
  );
}

function Enonce({ section }: { section: SectionExercice }) {
  const ref = useRef<HTMLDivElement>(null);
  const plusieurs = section.questions.length > 1;
  return (
    <section className="ec-enonce" ref={ref} aria-labelledby="ec-enonce-titre">
      <div className="ec-carte-tete">
        <h2 className="ec-etiquette" id="ec-enonce-titre">
          Énoncé
        </h2>
        <BoutonEcouter
          className="ecouter-gen"
          libelle="Écouter l’énoncé"
          libelleCourt="Écouter"
          titre="Énoncé"
          phrases={() => phrasesDe(ref.current, { exclure: ".ec-carte-tete" })}
          zone={() => ref.current}
        />
      </div>
      {section.enteteFragments && section.enteteFragments.length > 0 && <Entete fragments={section.enteteFragments} />}
      {section.enteteHtml && <div className="ec-figure" dangerouslySetInnerHTML={{ __html: section.enteteHtml }} />}
      {section.questions.length > 0 &&
        (plusieurs ? (
          <ol className="ec-questions">
            {section.questions.map((q, i) => (
              <li key={i}>
                <span className="ec-lettre" aria-hidden="true">
                  {LETTRES[i] ?? i + 1})
                </span>
                <span>
                  <Fragments fragments={q.consigne} />
                </span>
              </li>
            ))}
          </ol>
        ) : (
          <p className="ec-texte ec-consigne">
            <Fragments fragments={section.questions[0].consigne} />
          </p>
        ))}
    </section>
  );
}

/* ------------------------------------------------------------------------------------- résolution */

/** Une ligne du corrigé « comme au tableau » (mêmes classes que `CorrigeDetailleEcran` : même rendu partout). */
function LigneResolution({ e, courante }: { e: EtapeCorrection; courante: boolean }) {
  if (estLignePiege(e)) {
    return (
      <div className={`corrige-ecran-piege${courante ? " ec-courante" : ""}`}>
        <span className="corrige-ecran-piege-lbl">Piège</span>
        <span>
          <Fragments fragments={e.fragments} />
        </span>
      </div>
    );
  }
  return (
    <div className={`corrige-ecran-ligne${e.type === "resultat" ? " corrige-ecran-resultat" : ""}${courante ? " ec-courante" : ""}`}>
      <span className="corrige-ecran-lbl">{e.label}</span>
      <div className="corrige-ecran-contenu">
        {e.fragments.length > 0 && (
          <div className={e.type === "resultat" ? "corrige-ecran-cadre" : "corrige-ecran-texte"}>
            <Fragments fragments={e.fragments} />
          </div>
        )}
        {e.calcul && e.calcul.length > 0 && <Calcul lignes={e.calcul} debut={0} etat={() => ""} />}
        {e.figureHtml && <div className="corrige-ecran-figure ec-figure" dangerouslySetInnerHTML={{ __html: e.figureHtml }} />}
      </div>
    </div>
  );
}

function BlocAncien({ bloc }: { bloc: BlocCorrection }) {
  if (bloc.type === "html") return <div className="ec-figure" dangerouslySetInnerHTML={{ __html: bloc.html }} />;
  if (bloc.type === "tableau") {
    return (
      <div className="ec-tableau-defile">
        <table className="ec-tableau">
          <tbody>
            {bloc.libellesLignes.map((l, i) => (
              <tr key={i}>
                <th scope="row">{l}</th>
                {(bloc.valeursParLigne[i] ?? []).map((v, j) => (
                  <td key={j}>{v}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }
  return bloc.bloc && bloc.fragments.length === 1 && bloc.fragments[0].type === "latex" ? (
    <Formule latex={bloc.fragments[0].valeur} bloc />
  ) : (
    <p className="ec-texte">
      <Fragments fragments={bloc.fragments} />
    </p>
  );
}

/**
 * La résolution détaillée, par étape (« Étape n — consigne de l'écran n », puis ses lignes, pièges en fin d'étape).
 * `montrees` : nombre de lignes montrées (projection, une par clic) ; `null` = tout.
 */
function Resolution({ ex, montrees, onSuivante }: { ex: ExerciceComplet; montrees: number | null; onSuivante?: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  let compteur = 0;
  const visible = (k: number) => montrees === null || k < montrees;
  const courante = (k: number) => montrees !== null && k === montrees - 1;
  // Projection : la nouvelle ligne est ramenée à l'écran (douce, sauf animations réduites).
  useEffect(() => {
    if (montrees === null || montrees < 2) return;
    const lignes = ref.current?.querySelectorAll(".ec-courante");
    lignes?.[lignes.length - 1]?.scrollIntoView({ block: "nearest", behavior: animationsReduites() ? "auto" : "smooth" });
  }, [montrees]);
  const corps: ReactNode[] = [];
  if (ex.etapes.length > 0) {
    ex.etapes.forEach((etape, i) => {
      const lignes = lignesDansLOrdre(etape.lignes);
      const premiere = compteur;
      const rendues = lignes.map((l, j) => {
        const k = compteur++;
        return visible(k) ? <LigneResolution key={j} e={l} courante={courante(k)} /> : null;
      });
      if (!visible(premiere)) return;
      corps.push(
        <div className="ec-etape" key={i}>
          {(etape.numero !== null || etape.question) && (
            <h3 className="ec-etape-titre">
              {etape.question && <b>{etape.question}) </b>}
              {etape.numero !== null ? (
                <>
                  <b>Étape {etape.numero}</b>
                  {etape.consigne && etape.consigne.length > 0 && (
                    <>
                      {" — "}
                      <Fragments fragments={etape.consigne} />
                    </>
                  )}
                </>
              ) : null}
            </h3>
          )}
          {rendues}
        </div>,
      );
    });
  } else {
    (ex.ancienne ?? []).forEach((b, i) => {
      const k = compteur++;
      if (visible(k))
        corps.push(
          <div key={i} className={courante(k) ? "ec-courante" : undefined}>
            <BlocAncien bloc={b} />
          </div>,
        );
    });
  }
  return (
    <section
      className={`corrige-ecran ec-resolution${onSuivante ? " ec-resolution-cliquable" : ""}`}
      ref={ref}
      aria-labelledby="ec-resolution-titre"
      onClick={
        onSuivante
          ? (e) => {
              // Projection : un clic sur la résolution = une ligne de plus (jamais sur un bouton).
              if (!(e.target instanceof Element && e.target.closest("button, a, input"))) onSuivante();
            }
          : undefined
      }
    >
      <div className="corrige-pas-tete">
        <h2 className="corrige-ecran-titre" id="ec-resolution-titre">
          Résolution détaillée
        </h2>
        <BoutonEcouter
          className="ecouter-gen"
          libelle="Écouter la résolution"
          libelleCourt="Écouter"
          titre="Résolution"
          phrases={() => phrasesDe(ref.current, { exclure: ".corrige-pas-tete" })}
          zone={() => ref.current}
        />
      </div>
      {corps}
    </section>
  );
}

/* ------------------------------------------------------------------------------------- composant */

type Etat = { statut: "chargement" } | { statut: "erreur"; message: string } | { statut: "pret"; adaptateur: Adaptateur };

/** Indice d'une variante dans le catalogue de l'adaptateur (`null` : tirage libre ; `-1` : inconnue de ce catalogue). */
function indiceVariante(adaptateur: Adaptateur, varianteId: string | null): number | null {
  if (varianteId === null) return null;
  const id = varianteDuCatalogue(adaptateur, varianteId);
  return (adaptateur.catalogueVariantes ?? []).findIndex((v) => v.id === id);
}

/**
 * Variante du catalogue de l'adaptateur pour un type noté par l'appli. Un type à deux axes « combo::sens » (5gen3 : le sens de
 * la composition choisi en plus de la combinaison) est noté SOUS SON ID COMPLET — au retour vers « Pas à pas », le choix du
 * type reprend cette variante-là — alors que l'adaptateur ne connaît que « combo » (sens tiré) : on s'y rapporte.
 */
function varianteDuCatalogue(adaptateur: Adaptateur, varianteId: string): string {
  const ids = (adaptateur.catalogueVariantes ?? []).map((v) => v.id);
  if (ids.includes(varianteId) || !varianteId.includes("::")) return varianteId;
  const tete = varianteId.slice(0, varianteId.indexOf("::"));
  return ids.includes(tete) ? tete : varianteId;
}

/** Rejeu d'un code par l'adaptateur (mêmes fonctions que la feuille d'exercices). */
function rejouer(adaptateur: Adaptateur, graine: number, varianteIndex: number | null): never {
  return genererAvecCode(
    { graine, varianteIndex },
    adaptateur.catalogueVariantes,
    () => adaptateur.genererInstance(),
    adaptateur.genererInstanceAvecVariante ? (id) => adaptateur.genererInstanceAvecVariante!(id) : undefined,
  );
}

/**
 * L'instance des écrans a-t-elle exactement la FORME (structure, sans les valeurs) d'une instance que l'adaptateur produit ?
 * Échantillons : la variante de l'exercice (ou le tirage libre et chaque variante), sous des graines fixes (24 au plus),
 * dans un budget de 400 ms. Sinon ce n'est pas un objet que l'adaptateur sait lire : il ne sera jamais montré.
 */
function formeReconnue(adaptateur: Adaptateur, instance: unknown, varianteId: string | null): boolean {
  const cible = formeInstance(instance);
  const parVariante = adaptateur.genererInstanceAvecVariante;
  const toutes: (() => unknown)[] = [() => adaptateur.genererInstance(), ...(parVariante ? (adaptateur.catalogueVariantes ?? []).filter((v) => !v.retiree).map((v) => () => parVariante(v.id)) : [])];
  // La variante de l'exercice d'abord (s'il en a une), puis le tirage libre et toutes les variantes.
  const lots: (() => unknown)[][] = varianteId !== null && parVariante ? [[() => parVariante(varianteDuCatalogue(adaptateur, varianteId))], toutes] : [toutes];
  const fin = Date.now() + 400;
  for (const sources of lots) {
    for (let k = 1; k <= 24; k++) {
      for (const source of sources) {
        if (Date.now() > fin) return false;
        try {
          if (formeInstance(avecGraine(k * 7919, source)) === cible) return true;
        } catch {
          /* échantillon impossible : on passe */
        }
      }
    }
  }
  return false;
}

/**
 * Premier exercice du mode (`variante` : celle de l'exercice montré — les « Nouvel exercice » suivants restent, comme avant,
 * au hasard ou dans le type gardé par le choix du type d'exercice) :
 * 1. celui que montraient les écrans « Pas à pas » juste avant la bascule (reprise du tour) :
 *    a. même graine, même variante, rejouées par l'adaptateur — SEULEMENT si l'instance obtenue a la même empreinte que
 *       celle des écrans ;
 *    b. sinon (l'appli tire avec une autre fonction que l'adaptateur : tirage libre qui mêle une famille ajoutée…)
 *       l'instance des écrans TELLE QUELLE, si elle n'a pas changé depuis son tirage et si sa forme est celle d'une
 *       instance de l'adaptateur (`formeReconnue`) ; au retour, l'appli la rejouera elle-même ;
 *    c. sinon nouvel exercice (comme avant) ;
 * 2. sinon, page ouverte par le QR code d'une feuille (`?code=`) : LE MÊME exercice que la feuille ;
 * 3. sinon un tirage neuf (jamais un cas particulier facultatif).
 */
function premierExercice(generatorId: string, adaptateur: Adaptateur): { instance: never; variante: string | null; repris: "oui" | "non" | null; telQuel?: ExerciceAffiche } {
  const r = repriseDuTour();
  if (r) {
    const i = indiceVariante(adaptateur, r.varianteId);
    if (i === null || (i >= 0 && adaptateur.genererInstanceAvecVariante)) {
      const instance = rejouer(adaptateur, r.graine, i);
      if (controlerReprise(instance)) return { instance, variante: r.varianteId, repris: "oui" };
    } else refuserReprise();
    if (r.instance !== undefined && r.signature !== null && signatureInstance(r.instance) === r.signature && formeReconnue(adaptateur, r.instance, r.varianteId)) {
      return { instance: r.instance as never, variante: r.varianteId, repris: "oui", telQuel: r };
    }
  }
  const repris = r ? "non" : null;
  const code = lireCodeDeLAdresse();
  if (code) {
    const v = code.varianteIndex !== null && adaptateur.genererInstanceAvecVariante ? (adaptateur.catalogueVariantes?.[code.varianteIndex]?.id ?? null) : null;
    return { instance: rejouer(adaptateur, code.graine, code.varianteIndex), variante: v, repris };
  }
  return { instance: tirerInstance(generatorId, adaptateur, null), variante: null, repris };
}

export default function EnonceComplet({ generatorId, chantier, titre, surtitre, projection }: Props) {
  const [etat, setEtat] = useState<Etat>({ statut: "chargement" });
  const [variante, setVariante] = useState<string | null>(null);
  /** Repère de vérification : l'exercice des écrans a-t-il été repris (« oui » : rejoué par l'adaptateur ; « tel-quel » :
   * l'instance des écrans elle-même), refusé (« non »), ou rien à reprendre. */
  const [repris, setRepris] = useState<"oui" | "tel-quel" | "non" | null>(null);
  const [tirage, setTirage] = useState<{ ex: ExerciceComplet; n: number } | null>(null);
  const [saisie, setSaisie] = useState("");
  const [verdict, setVerdict] = useState<VerdictReponse | null>(null);
  /** Lignes de la résolution montrées : `null` = cachée ; projection : 1, 2… ; élève : `Infinity` (tout). */
  const [montrees, setMontrees] = useState<number | null>(null);
  const idChamp = useId();
  const titreRef = useRef<HTMLHeadingElement>(null);
  const suivanteRef = useRef<HTMLButtonElement>(null);

  // Registre des adaptateurs (≈ 2 Mo) : chargé à la première ouverture de ce mode, gardé ensuite par le navigateur. Le
  // premier exercice est préparé DANS LE MÊME rendu que l'adaptateur : le choix du type d'exercice (rendu avec lui) sait
  // alors qu'un exercice repris des écrans est affiché et ne tire pas par-dessus.
  useEffect(() => {
    let vivant = true;
    import("../../lib/evaluationAdapterRegistry")
      .then((m) => {
        if (!vivant) return;
        const adaptateur = m.EVALUATION_ADAPTER_REGISTRY[generatorId] as Adaptateur | undefined;
        if (!adaptateur) {
          setEtat({ statut: "erreur", message: "Ce générateur n’a pas encore d’énoncé complet : reviens à « Pas à pas »." });
          return;
        }
        let premier: ExerciceComplet;
        try {
          const p = premierExercice(generatorId, adaptateur);
          let ex: ExerciceComplet | null = null;
          if (p.telQuel) {
            // Instance des écrans montrée telle quelle : l'adaptateur doit la lire sans erreur, sinon nouvel exercice.
            try {
              ex = exerciceComplet(adaptateur, p.instance);
              reprendreTelQuel(p.telQuel);
              setRepris("tel-quel");
            } catch {
              refuserReprise();
              const neuf = tirerInstance(generatorId, adaptateur, null);
              preciserVarianteIndex(null);
              ex = exerciceComplet(adaptateur, neuf);
              setRepris("non");
            }
          } else {
            preciserVarianteIndex(indiceVariante(adaptateur, p.variante));
            ex = exerciceComplet(adaptateur, p.instance);
            setRepris(p.repris);
          }
          premier = ex;
        } catch {
          setEtat({ statut: "erreur", message: "Cet exercice n’a pas pu se préparer : touche « Pas à pas », ou recharge la page." });
          return;
        }
        setTirage({ ex: premier, n: 1 });
        setEtat({ statut: "pret", adaptateur });
      })
      .catch(() => {
        if (vivant) setEtat({ statut: "erreur", message: "L’énoncé complet n’a pas pu se charger : vérifie ta connexion, puis recharge la page." });
      });
    return () => {
      vivant = false;
    };
  }, [generatorId]);

  const tirer = useCallback(
    (adaptateur: Adaptateur, v: string | null) => {
      try {
        const instance = tirerInstance(generatorId, adaptateur, v);
        preciserVarianteIndex(indiceVariante(adaptateur, v));
        const ex = exerciceComplet(adaptateur, instance);
        setTirage((t) => ({ ex, n: (t?.n ?? 0) + 1 }));
      } catch {
        setEtat({ statut: "erreur", message: "Cet exercice n’a pas pu se préparer : touche « Pas à pas », ou recharge la page." });
        return;
      }
      setSaisie("");
      setVerdict(null);
      setMontrees(null);
    },
    [generatorId],
  );

  const nouvel = () => {
    if (etat.statut !== "pret") return;
    tirer(etat.adaptateur, variante);
    // Nouvel énoncé : on remonte à son titre (focus sans défilement brusque).
    requestAnimationFrame(() => {
      titreRef.current?.focus({ preventScroll: true });
      titreRef.current?.scrollIntoView({ block: "start", behavior: animationsReduites() ? "auto" : "smooth" });
    });
  };

  const ex = tirage?.ex ?? null;
  const total = ex ? nombreDePas(ex) : 0;
  const tout = montrees !== null && montrees >= total;
  const suivante = useCallback(() => setMontrees((m) => (m === null ? 1 : Math.min(total, m + 1))), [total]);
  const voir = () => {
    if (projection) {
      setMontrees(1);
      requestAnimationFrame(() => suivanteRef.current?.focus({ preventScroll: true }));
    } else setMontrees(Infinity);
  };

  // Projection : → / Espace / Page suivante / Entrée = une ligne de plus (hors d'un champ et d'un bouton).
  useEffect(() => {
    if (!projection || montrees === null || tout) return;
    const surTouche = (e: KeyboardEvent) => {
      const cible = e.target as Element | null;
      if (cible?.closest?.("input, textarea, select, [contenteditable='true'], dialog")) return;
      if (cible?.closest?.("button, a") && (e.key === " " || e.key === "Enter")) return;
      if (["ArrowRight", "ArrowDown", "PageDown", " ", "Enter"].includes(e.key)) {
        e.preventDefault();
        suivante();
      }
    };
    window.addEventListener("keydown", surTouche);
    return () => window.removeEventListener("keydown", surTouche);
  }, [projection, montrees, tout, suivante]);

  const verifier = () => {
    if (!ex?.reponse) return;
    setVerdict(verifierReponse(saisie, ex.reponse));
  };

  const Selecteur = SELECTEURS[chantier] ?? Selecteur6e;
  const options = useMemo(() => (etat.statut === "pret" ? variantesProposees(etat.adaptateur) : []), [etat]);

  return (
    <div className="app-shell ec-shell" data-repris={repris ?? undefined}>
      <header className="app-header">
        <p className="app-eyebrow">{surtitre}</p>
        <h1 className="app-title" ref={titreRef} tabIndex={-1}>
          {titre}
        </h1>
        {options.length > 0 && etat.statut === "pret" && (
          <Selecteur
            options={options}
            onGenerer={(id) => {
              setVariante(id);
              tirer(etat.adaptateur, id);
            }}
          />
        )}
      </header>
      <main className="ec" aria-busy={etat.statut === "chargement"}>
        {etat.statut === "chargement" && (
          <p className="ec-attente" role="status">
            Préparation de l’énoncé complet…
          </p>
        )}
        {etat.statut === "erreur" && (
          <p className="alert-error ec-erreur" role="alert">
            {etat.message}
          </p>
        )}
        {etat.statut === "pret" && ex && tirage && (
          <Fragment key={tirage.n}>
            <Enonce section={ex.enonce} />
            <div className="ec-actions">
              {ex.reponse && (
                <div className="ec-reponse">
                  <label className="ec-reponse-etiquette" htmlFor={idChamp}>
                    Ta réponse finale (facultatif)
                  </label>
                  <input
                    id={idChamp}
                    type="text"
                    className="text-input ec-champ"
                    autoComplete="off"
                    autoCorrect="off"
                    spellCheck={false}
                    placeholder={`ex : ${ex.reponse.exemple}`}
                    value={saisie}
                    onChange={(e) => {
                      setSaisie(normaliserSigneMoins(e.target.value));
                      setVerdict(null);
                    }}
                    onKeyDown={(e: ReactKeyboardEvent<HTMLInputElement>) => {
                      if (e.key === "Enter" && saisie.trim()) {
                        e.preventDefault();
                        verifier();
                      }
                    }}
                    aria-describedby={verdict ? `${idChamp}-verdict` : undefined}
                  />
                  <button type="button" className="btn ec-verifier" disabled={!saisie.trim()} onClick={verifier}>
                    Vérifier
                  </button>
                </div>
              )}
              {montrees === null && (
                <button type="button" className="btn ec-btn-plein ec-voir" onClick={voir}>
                  Voir la résolution détaillée
                </button>
              )}
            </div>
            {verdict && (
              <p id={`${idChamp}-verdict`} className={verdict.statut === "juste" ? "alert-success ec-verdict" : "alert-error ec-verdict"} role={verdict.statut === "juste" ? "status" : "alert"}>
                {verdict.message}
              </p>
            )}
            {montrees !== null && <Resolution ex={ex} montrees={projection ? montrees : null} onSuivante={projection && !tout ? suivante : undefined} />}
            {projection && montrees !== null && (
              <div className="ec-pas">
                <span className="ec-pas-compte" aria-live="polite">
                  Ligne {Math.min(montrees, total)} sur {total}
                </span>
                {!tout && (
                  <>
                    <button type="button" className="btn ec-btn-plein" ref={suivanteRef} onClick={suivante}>
                      Ligne suivante
                    </button>
                    <button type="button" className="btn" onClick={() => setMontrees(total)}>
                      Tout montrer
                    </button>
                  </>
                )}
              </div>
            )}
            <div className="ec-fin">
              <button type="button" className={`btn ec-nouvel${montrees !== null ? " ec-btn-plein" : ""}`} onClick={nouvel}>
                Nouvel exercice
              </button>
              {!projection && <p className="ec-note">En « Énoncé complet », l’exercice n’est pas noté dans « Ma progression ».</p>}
            </div>
          </Fragment>
        )}
      </main>
    </div>
  );
}
