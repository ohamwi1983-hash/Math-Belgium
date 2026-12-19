import { useMemo } from "react";
import katex from "katex";
import { lireFormule } from "../../lib/lectureFormules";

/**
 * Remplaçants de `InlineMath` / `BlockMath` (react-katex) avec la MÊME sortie (même élément, même
 * HTML KaTeX, `data-testid="react-katex"`, mêmes options : `throwOnError: false`, sortie par défaut),
 * plus une formule ACCESSIBLE : `role="img"` et `aria-label` = lecture en mots en français
 * (`lib/lectureFormules.ts`), pour que les lecteurs d'écran disent « u indice n plus 1 égale… » au
 * lieu de sauter la formule ou d'épeler le MathML. Aucun élément ajouté autour : les règles CSS des
 * générateurs (`.equation-box > *`, `.katex-display > .katex`…) visent toujours les mêmes nœuds.
 */
function rendu(math: string, displayMode: boolean): string {
  try {
    return katex.renderToString(math, { displayMode, throwOnError: false });
  } catch (e) {
    return String((e as Error).message);
  }
}

/**
 * Ponctuation jamais seule en début de ligne (« f(x) = x + 1, g(x) = … » : à 390 px, Chrome coupait ENTRE la formule
 * et la virgule du texte qui suit). Mesuré : Chrome autorise une coupure après une boîte `inline-block` (chaque
 * `.katex-base` de KaTeX) selon le `white-space` de son PARENT (`.katex-html`, qui doit rester `normal` pour que les
 * longues formules se coupent entre leurs blocs). Le DERNIER bloc est donc enveloppé dans un `<span>` en `nowrap` :
 * aucune coupure entre la fin de la formule et ce qui la touche (« , . ; : ) ! ? »), les coupures internes restent
 * (après « = », « + »…), une espace qui suit la formule reste une coupure possible. Aucun texte ajouté : lecture en
 * mots (`aria-label`), lecture à voix haute et papier (`katex.renderToString` direct) inchangés.
 */
export function collerFinFormule(html: string): string {
  const debut = html.lastIndexOf('<span class="katex-base">');
  if (debut < 0) return html;
  const balise = /<span\b|<\/span>/g;
  balise.lastIndex = debut;
  let profondeur = 0;
  let m: RegExpExecArray | null;
  while ((m = balise.exec(html)) !== null) {
    profondeur += m[0] === "</span>" ? -1 : 1;
    if (profondeur === 0) {
      const fin = m.index + m[0].length;
      return `${html.slice(0, debut)}<span class="katex-fin" style="white-space:nowrap">${html.slice(debut, fin)}</span>${html.slice(fin)}`;
    }
  }
  return html;
}

export function InlineMath({ math }: { math: string }) {
  const html = useMemo(() => collerFinFormule(rendu(math, false)), [math]);
  const lu = lireFormule(math);
  return <span data-testid="react-katex" role={lu ? "img" : undefined} aria-label={lu || undefined} dangerouslySetInnerHTML={{ __html: html }} />;
}

export function BlockMath({ math }: { math: string }) {
  const html = useMemo(() => rendu(math, true), [math]);
  const lu = lireFormule(math);
  return <div data-testid="react-katex" role={lu ? "img" : undefined} aria-label={lu || undefined} dangerouslySetInnerHTML={{ __html: html }} />;
}
