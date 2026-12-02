/**
 * « Copie figée des questions » — côté navigateur : documents générés (blobs du pipeline) → valeur à
 * stocker, et instantané → HTML autonome à montrer / imprimer / télécharger. La logique (marques,
 * styles une fois, compression) est dans `questionsFigees.ts` (pur) ; ici seulement le CSS KaTeX du
 * site (`obtenirCssKatexAutonome`, le MÊME que celui des documents : il est retiré à l'enregistrement et
 * remis à l'ouverture).
 */
import { obtenirCssKatexAutonome } from '../entrainement/export/katexImage'
import { encoderQuestionsFigees, figerDocuments, restaurerDocument, type InstantaneQuestions, type ResultatEncodage } from './questionsFigees'

/** Forme minimale d'un document du pipeline (`evaluationLocal.ts::DocumentGenere`). */
export interface DocumentBlob {
  type: string
  serieLettre?: string
  libelle: string
  suffixe: string
  blob: Blob
}

/** Documents tels qu'imprimés → valeur de `plans_questions_figees` (ou « trop gros »). */
export async function figerDocumentsGeneres(docs: DocumentBlob[], figeLe = new Date().toISOString()): Promise<ResultatEncodage> {
  const [cssKatex, textes] = await Promise.all([obtenirCssKatexAutonome(), Promise.all(docs.map((d) => d.blob.text()))])
  const inst = figerDocuments(
    docs.map((d, i) => ({ type: d.type, serieLettre: d.serieLettre, libelle: d.libelle, suffixe: d.suffixe, html: textes[i] })),
    cssKatex,
  )
  return encoderQuestionsFigees(inst, figeLe)
}

/** HTML autonome du document `i` (CSS KaTeX du site remis). */
export async function htmlDocumentFige(inst: InstantaneQuestions, i: number): Promise<string> {
  return restaurerDocument(inst, i, await obtenirCssKatexAutonome())
}
