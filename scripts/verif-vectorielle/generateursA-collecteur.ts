/* Collecteur des générateurs 56gen131–56gen142 (GÉNÉRATEURS A, « Géométrie vectorielle ») : N tirages par variante + libres.
 * Réponses RECALCULÉES indépendamment (solveurs écrits ici, sans importer les étapes), écrites de plusieurs façons
 * (fraction, virgule, « − », √) → jugées justes ; chaque champ modifié → faux ; « abc » → parse_error ; exemple du
 * placeholder → lisible et jamais juste ; message ciblé jamais sur une réponse juste ; approchée jamais sur une juste ;
 * KaTeX strict de tous les textes (écran, papier, corrigé, barème) ; égalités numériques du corrigé vérifiées ;
 * ?code= identiques ; niveau et durée. Usage : run.sh collecteur.ts [N] */
import katex from "katex";
import type { DefinitionEcrans } from "@src/entrainement/5e-4h/ui5e/ecransTrigo.types";
import type { AdaptateurFeuilleExercices } from "@src/entrainement/export/genererFeuilleExercices";
import { avecGraine } from "@src/entrainement/export/codeExercice";
import { niveauEtDuree } from "@src/entrainement/export/niveauDifficulte";
import { versionPapier } from "@src/entrainement/export/consignePapier";
import { NEXISTE_PAS, AUCUNE } from "@src/entrainement/5e-6h/generateurs56/communVectorielle/etapes";

import { GENS } from "./generateursA-solveurs";
import type { Gen, Rep } from "./generateursA-solveurs";
const N = Number(process.argv[2] ?? 300);
const anomalies: string[] = [];
const compte: Record<string, number> = {};
const inc = (k: string, n = 1) => (compte[k] = (compte[k] ?? 0) + n);
function signaler(id: string, msg: string) {
  if (anomalies.length < 80) anomalies.push(`${id} : ${msg}`);
  inc("anomalies");
}

/* ---------------- KaTeX strict + textes ---------------- */
function verifierLatex(id: string, l: string) {
  inc("latex");
  try {
    katex.renderToString(l, { throwOnError: true, strict: "error" });
  } catch (err) {
    signaler(id, `KaTeX : ${l.slice(0, 160)} → ${(err as Error).message.slice(0, 100)}`);
  }
}
function parcourir(id: string, x: unknown, vus = new Set<unknown>()) {
  if (x === null || x === undefined || vus.has(x)) return;
  if (typeof x === "string") {
    if (/NaN|undefined|\[object|Infinity/.test(x)) signaler(id, `texte suspect : ${x.slice(0, 120)}`);
    if (/\b(?!(?:ABCD|EFGH|ABCDEFGH|OABCDEFG)\b)[A-ZÀ-Ý]{4,}\b/.test(x.replace(/\\[a-z]+|[A-H]{3,8}/g, ""))) signaler(id, `majuscules d'insistance : ${x.slice(0, 120)}`);
    return;
  }
  if (typeof x !== "object") return;
  vus.add(x);
  if (Array.isArray(x)) return x.forEach((y) => parcourir(id, y, vus));
  const o = x as Record<string, unknown>;
  if (o.type === "latex" && typeof o.valeur === "string") verifierLatex(id, o.valeur);
  if (typeof o.latex === "string") verifierLatex(id, o.latex);
  if (typeof o.labelLatex === "string") verifierLatex(id, o.labelLatex);
  for (const [k, v] of Object.entries(o)) if (!["svg", "figure", "scene", "touchable", "enteteHtml", "figureHtml"].includes(k)) parcourir(id, v, vus);
}

/* ---------------- Égalités numériques du corrigé ---------------- */
function versExpr(l: string): string | null {
  let s = l
    .replace(/\\left|\\right/g, "")
    .replace(/\\dfrac\{([^{}]*)\}\{([^{}]*)\}/g, "(($1)/($2))")
    .replace(/\\tfrac\{([^{}]*)\}\{([^{}]*)\}/g, "(($1)/($2))")
    .replace(/(\d*)\\sqrt\{([^{}]*)\}/g, (_m, k, r) => `${k ? `${k}*` : ""}Math.sqrt(${r})`)
    .replace(/\{,\}/g, ".")
    .replace(/\\cdot|\\times/g, "*")
    .replace(/\^\{(\d+)\}/g, "**$1")
    .replace(/\^(\d)/g, "**$1")
    .replace(/\\,|\\ |\\quad/g, "")
    .replace(/[{}]/g, "");
  if (/[a-zA-Z\\]/.test(s.replace(/Math\.sqrt/g, ""))) return null;
  s = s.replace(/\)\(/g, ")*(");
  return s.trim() === "" ? null : s;
}
function verifierEgalites(id: string, l: string) {
  const morceaux = l.split(/=|\\approx/);
  if (morceaux.length < 2) return;
  const valeurs = morceaux.map((m) => {
    const e = versExpr(m);
    if (!e) return null;
    try {
      const v = Function(`"use strict";return (${e});`)() as number;
      return Number.isFinite(v) ? v : null;
    } catch {
      return null;
    }
  });
  const approx = l.includes("\\approx");
  for (let i = 1; i < valeurs.length; i++) {
    const a = valeurs[i - 1];
    const b = valeurs[i];
    if (a === null || b === null) continue;
    inc("egalites");
    if (Math.abs(a - b) > (approx ? 0.006 * Math.max(1, Math.abs(b)) : 1e-9 * Math.max(1, Math.abs(b)))) signaler(id, `égalité FAUSSE : ${l} (${a} ≠ ${b})`);
  }
}

/* ---------------- Contrôle d'un générateur ---------------- */

function controler<E>(g: Gen<E>) {
  const ad = versionPapier(g.adapt);
  const niveaux: Record<string, Record<string, number>> = {};
  const durees: Record<string, number[]> = {};
  const sources: [string, (() => E)][] = [["libre", g.libre], ...g.catalogue.map((c) => [c.id, () => g.variante(c.id)] as [string, () => E])];
  for (const [nom, gen] of sources) {
    for (let k = 0; k < N; k++) {
      const graine = 1000 + k * 7919;
      const e = avecGraine(graine, gen);
      const e2 = avecGraine(graine, gen);
      const id = `${g.id}/${nom}#${k}`;
      inc(`${g.id} tirages`);
      if (JSON.stringify(e, (cle, v) => (cle === "touchable" ? undefined : v)) !== JSON.stringify(e2, (cle, v) => (cle === "touchable" ? undefined : v))) signaler(id, "?code= : deux tirages de la même graine diffèrent");
      const rep = g.solveur(e, k);
      parcourir(id, g.def.consigneGenerale(e));
      for (const p of g.def.phases(e)) {
        const mode = g.def.mode(e, p);
        parcourir(id, [g.def.consigne(e, p), g.def.consigneEcran?.(e, p), g.def.aide1(e, p), g.def.aide2(e, p), g.def.reponseAttendue(e, p), g.def.recap(e, p), mode]);
        const juste = rep[p];
        if (!juste) {
          signaler(id, `pas de solveur pour l'écran ${p}`);
          continue;
        }
        const st = g.def.diagnostiquer(e, p, juste);
        inc("ecrans");
        if (!st.every((s) => s === "correct")) signaler(id, `${p} : réponse juste refusée ${JSON.stringify(juste)} → ${st}`);
        if (g.def.piege(e, p, juste)) signaler(id, `${p} : message ciblé sur une réponse juste`);
        if (g.def.approchee?.(e, p, juste)) signaler(id, `${p} : « approchée » sur une réponse juste`);
        if (mode.type === "choix") {
          for (const o of mode.options) if (o.id !== juste[0] && g.def.diagnostiquer(e, p, [o.id]).every((s) => s === "correct")) signaler(id, `${p} : option fausse ${o.id} acceptée`);
          continue;
        }
        if (mode.type !== "champs") continue;
        // Chaque champ modifié → faux (ou illisible pour une désignation hors figure).
        mode.champs.forEach((c, i) => {
          const v = [...juste];
          const s = c.saisie;
          if (s?.type === "sommets") {
            const pts = s.figure.points.map((q) => q.nom);
            for (const autre of pts) {
              const essai = s.nature === "point" ? autre : `${juste[i][0]}${autre}`;
              if (essai === juste[i] || autre === juste[i][0]) continue;
              v[i] = essai;
              const r = g.def.diagnostiquer(e, p, v);
              if (r.every((x) => x === "correct")) {
                // Un autre représentant du même vecteur est juste : on le vérifie à part (solveur).
                inc("autres representants justes");
              }
            }
            v[i] = s.nature === "point" ? "Z" : "AZ";
            if (!g.def.diagnostiquer(e, p, v).includes("parse_error")) signaler(id, `${p} : point inconnu non illisible`);
            return;
          }
          if (s?.type === "existence") {
            v[i] = juste[i] === NEXISTE_PAS ? "13/7" : NEXISTE_PAS;
            if (g.def.diagnostiquer(e, p, v).every((x) => x === "correct")) signaler(id, `${p} : existence inversée acceptée`);
            return;
          }
          if (s?.type === "liste") {
            v[i] = juste[i] === AUCUNE ? "13/7" : AUCUNE;
            if (g.def.diagnostiquer(e, p, v).every((x) => x === "correct")) signaler(id, `${p} : liste fausse acceptée`);
            return;
          }
          v[i] = `${juste[i].replace(" km", "")}+1`;
          const r = g.def.diagnostiquer(e, p, v);
          if (r[i] === "correct") signaler(id, `${p} : champ ${i} modifié accepté (${v[i]})`);
          if (r[i] === "parse_error") signaler(id, `${p} : champ ${i} « ${v[i]} » illisible`);
          v[i] = "abc";
          if (g.def.diagnostiquer(e, p, v)[i] !== "parse_error") signaler(id, `${p} : « abc » lisible`);
          if (!g.def.messageIllisible(e, p).includes("ne compte pas comme une tentative")) signaler(id, `${p} : message d'illisible hors gabarit`);
          // Exemple du placeholder, tapé dans tous les champs : lisible et jamais juste dans son champ.
          const ex = c.placeholder.replace(/^ex : /, "").split(" ou ")[0];
          const w = [...juste];
          w[i] = ex;
          const rr = g.def.diagnostiquer(e, p, w);
          if (rr[i] === "correct") signaler(id, `${p} : exemple « ${ex} » juste`);
          if (rr[i] === "parse_error") signaler(id, `${p} : exemple « ${ex} » illisible`);
          if (!c.placeholder.startsWith("ex : ")) signaler(id, `${p} : placeholder « ${c.placeholder} »`);
        });
      }
      // Papier, corrigé, barème.
      const papier = [ad.enoncePapier?.(e), ad.construireEnonce(e), ad.reponseBreve?.(e), ad.bareme?.(e)];
      parcourir(id, papier);
      const corr = ad.correctionDetaillee?.(e) ?? [];
      parcourir(id, corr);
      for (const c of corr) for (const lc of c.calcul ?? []) verifierEgalites(id, lc.latex);
      const nd = niveauEtDuree(ad, e);
      if (nd) {
        niveaux[nom] ??= {};
        niveaux[nom][nd.niveau] = (niveaux[nom][nd.niveau] ?? 0) + 1;
        (durees[nom] ??= []).push(nd.dureeMinutes);
      }
      if (!g.def.phases(e).length) signaler(id, "aucun écran");
    }
  }
  return { niveaux, durees: Object.fromEntries(Object.entries(durees).map(([k, d]) => [k, `${Math.min(...d)}–${Math.max(...d)} (moy. ${(d.reduce((a, b) => a + b, 0) / d.length).toFixed(1)})`])) };
}

const filtre = process.argv[3];
const bilan: Record<string, unknown> = {};
for (const g of GENS) {
  if (filtre && !g.id.endsWith(filtre)) continue;
  const t0 = Date.now();
  bilan[g.id] = { ...controler(g), ms: Date.now() - t0 };
}
console.log(JSON.stringify(bilan, null, 1));
console.log(JSON.stringify(compte));
console.log(anomalies.join("\n"));
