/* Branchement du chapitre « Probabilité » de la 6e (4h) dans le panneau des évaluations (chantier GÉNÉRATEURS B du
 * chapitre 5, 14/12/2026) : 6e + 4H → `6e-4h`, chapitre « probabilite » fonctionnel, générateurs 64gen63–66 et thèmes
 * vrai ⁄ faux 64gen67 par section,
 * adaptateurs au registre, banque vrai ⁄ faux locale chargée, compétences. Le chapitre lui-même (sections, carte du
 * panneau) vient du chantier COURS : à revoir dans le panneau une fois les branches réunies.
 * Usage : scratchpad/6e4h/ch5/generateurs-B/run.sh scripts/verif-6e4h/ch5-B-panneau.ts */
import { resoudreLevelSlug, resoudreNiveauHeures, estChapitreFonctionnel, generateursPourSection, themesPourSection, GENERATEURS_EVALUATION_PILOTE, QUIZ_THEMES_EVALUATION_PILOTE } from "@src/lib/evaluationPayload";
import { EVALUATION_ADAPTER_REGISTRY } from "@src/lib/evaluationAdapterRegistry";
import { chapitreAUneBanqueVraiFauxLocale, chargerThemeVraiFaux } from "@src/lib/banquesVraiFaux";
import { competencesGenerateur } from "@src/lib/competencesGenerateur";
import { readFileSync } from "node:fs";
// Registre d'entraînement lu en TEXTE (l'importer tirerait toutes les applis).
const REG = readFileSync("src/entrainement/registry.ts", "utf8");

const SLUG = "probabilite";
let ok = 0;
const ko: string[] = [];
const v = (c: unknown, m: string) => (c ? ok++ : ko.push(m));
v(resoudreLevelSlug("6e" as never, "4H") === "6e-4h", "6e + 4H → 6e-4h");
v(JSON.stringify(resoudreNiveauHeures("6e-4h")) === JSON.stringify({ niveau: "6e", heures: "4H" }), "6e-4h → 6e, 4H");
v(estChapitreFonctionnel("6e-4h", SLUG), "chapitre fonctionnel");
v(REG.includes("'6e-4h': '6e (4h)'"), "LEVEL_LABELS");
const mes = GENERATEURS_EVALUATION_PILOTE.filter((g) => /^64gen(6[3-6])$/.test(g.generatorId));
v(mes.length === 4, `4 générateurs au panneau (${mes.length})`);
for (const g of mes) {
  v(g.chapitreSlug === SLUG, `${g.generatorId} chapitre`);
  v(generateursPourSection(SLUG, g.sectionId).some((x) => x.generatorId === g.generatorId), `${g.generatorId} dans sa section ${g.sectionId}`);
  v(EVALUATION_ADAPTER_REGISTRY[g.generatorId], `${g.generatorId} adaptateur`);
  v(new RegExp(`'${g.generatorId}': entree\\(CH_64_PROBABILITE, \\(\\) => import\\('./6e-4h/App${g.generatorId}'\\)`).test(REG), `${g.generatorId} registre d'entraînement`);
  v(competencesGenerateur(g.generatorId).length === 1, `${g.generatorId} compétence`);
}
v(REG.includes("'64gen67': entree(CH_64_PROBABILITE"), "64gen67 registre");
v(REG.includes(`export const CH_64_PROBABILITE: ChapitreInfo = { chantier: '6e-4h', chapitreSlug: 'probabilite', chapitreTitle: 'Probabilité' }`), "constante CH_64_PROBABILITE à l'identique du brief");
const themes = QUIZ_THEMES_EVALUATION_PILOTE.filter((t) => t.chapitreSlug === SLUG);
v(themes.length === 8, `8 lignes thème ⁄ section vrai/faux (${themes.length})`);
v(new Set(themes.map((t) => t.quizTheme)).size === 8, "les 8 thèmes du quiz au panneau");
v(chapitreAUneBanqueVraiFauxLocale(SLUG), "banque vrai/faux locale");
for (const t of themes) {
  v(themesPourSection(SLUG, t.sectionId).some((x) => x.quizTheme === t.quizTheme), `thème ${t.quizTheme} dans ${t.sectionId}`);
  v(((await chargerThemeVraiFaux(SLUG, t.quizTheme)) ?? []).length > 0, `banque ${t.quizTheme}`);
}
console.log(`${ok} vérifications, ${ko.length} échec(s)`);
for (const k of ko) console.log(" - " + k);
