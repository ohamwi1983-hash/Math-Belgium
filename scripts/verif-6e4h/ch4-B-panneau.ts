/* Branchement du chapitre « Géométrie analytique de l'espace » de la 6e (4h) dans le panneau des évaluations (chantier
 * GÉNÉRATEURS B du chapitre 4) : 6e + 4H → `6e-4h`, chapitre « analytique-espace » fonctionnel, générateurs 64gen49–55
 * (64gen54 non fait) et thèmes vrai ⁄ faux 64gen56 par section, regroupement a), b), c) de 64gen52,
 * adaptateurs au registre, banque vrai ⁄ faux locale chargée, compétences. Le chapitre lui-même (sections, carte du
 * panneau) vient du chantier COURS : à revoir dans le panneau une fois les branches réunies.
 * Usage : scratchpad/6e4h/ch4/generateurs-B/run.sh scripts/verif-6e4h/ch4-B-panneau.ts */
import { resoudreLevelSlug, resoudreNiveauHeures, estChapitreFonctionnel, generateursPourSection, themesPourSection, GENERATEURS_EVALUATION_PILOTE, QUIZ_THEMES_EVALUATION_PILOTE } from "@src/lib/evaluationPayload";
import { EVALUATION_ADAPTER_REGISTRY } from "@src/lib/evaluationAdapterRegistry";
import { chapitreAUneBanqueVraiFauxLocale, chargerThemeVraiFaux } from "@src/lib/banquesVraiFaux";
import { competencesGenerateur } from "@src/lib/competencesGenerateur";
import { REGROUPEMENTS } from "@src/entrainement/export/regroupementsPapier";
import { readFileSync } from "node:fs";
// Registre d'entraînement lu en TEXTE (l'importer tirerait toutes les applis).
const REG = readFileSync("src/entrainement/registry.ts", "utf8");

const SLUG = "analytique-espace";
let ok = 0;
const ko: string[] = [];
const v = (c: unknown, m: string) => (c ? ok++ : ko.push(m));
v(resoudreLevelSlug("6e" as never, "4H") === "6e-4h", "6e + 4H → 6e-4h");
v(JSON.stringify(resoudreNiveauHeures("6e-4h")) === JSON.stringify({ niveau: "6e", heures: "4H" }), "6e-4h → 6e, 4H");
v(estChapitreFonctionnel("6e-4h", SLUG), "chapitre fonctionnel");
v(REG.includes("'6e-4h': '6e (4h)'"), "LEVEL_LABELS");
const mes = GENERATEURS_EVALUATION_PILOTE.filter((g) => /^64gen(49|5[0-5])$/.test(g.generatorId));
v(mes.length === 6, `6 générateurs au panneau (${mes.length})`);
v(!EVALUATION_ADAPTER_REGISTRY["64gen54"] && !REG.includes("'64gen54'"), "64gen54 absent (non fait)");
for (const g of mes) {
  v(g.chapitreSlug === SLUG, `${g.generatorId} chapitre`);
  v(generateursPourSection(SLUG, g.sectionId).some((x) => x.generatorId === g.generatorId), `${g.generatorId} dans sa section ${g.sectionId}`);
  v(EVALUATION_ADAPTER_REGISTRY[g.generatorId], `${g.generatorId} adaptateur`);
  v(new RegExp(`'${g.generatorId}': entree\\(CH_64_ANALYTIQUE_ESPACE, \\(\\) => import\\('./6e-4h/App${g.generatorId}'\\)`).test(REG), `${g.generatorId} registre d'entraînement`);
  v(competencesGenerateur(g.generatorId).length === 1, `${g.generatorId} compétence`);
}
v(REG.includes("'64gen56': entree(CH_64_ANALYTIQUE_ESPACE"), "64gen56 registre");
v(REG.includes(`export const CH_64_ANALYTIQUE_ESPACE: ChapitreInfo = { chantier: '6e-4h', chapitreSlug: 'analytique-espace', chapitreTitle: "Géométrie analytique de l'espace" }`), "constante CH_64_ANALYTIQUE_ESPACE à l'identique du brief");
v(!!REGROUPEMENTS["64gen52"] && REGROUPEMENTS["64gen52"] === REGROUPEMENTS["56gen170"], "regroupement de 64gen52 = celui de 56gen170");
const themes = QUIZ_THEMES_EVALUATION_PILOTE.filter((t) => t.chapitreSlug === SLUG);
v(themes.length === 12, `12 lignes thème ⁄ section vrai/faux (${themes.length})`);
v(new Set(themes.map((t) => t.quizTheme)).size === 7, "les 7 thèmes du quiz au panneau");
v(chapitreAUneBanqueVraiFauxLocale(SLUG), "banque vrai/faux locale");
for (const t of themes) {
  v(themesPourSection(SLUG, t.sectionId).some((x) => x.quizTheme === t.quizTheme), `thème ${t.quizTheme} dans ${t.sectionId}`);
  v(((await chargerThemeVraiFaux(SLUG, t.quizTheme)) ?? []).length > 0, `banque ${t.quizTheme}`);
}
console.log(`${ok} vérifications, ${ko.length} échec(s)`);
for (const k of ko) console.log(" - " + k);
