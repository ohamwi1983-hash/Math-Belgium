/**
 * Capsules vocales : mémoire de l'appareil. Rien n'est jamais envoyé sur le réseau.
 * - Prises audio : IndexedDB (base `capsules-vocales`, magasin `prises`, clé `<id du script>::<id de la
 *   scène>`). Sans IndexedDB (navigation privée, stockage bloqué) : `false` est rendu, l'outil garde les
 *   prises en mémoire jusqu'à la fermeture de la page.
 * - Dernier script chargé : `localStorage['capsules:dernier-script']` (texte JSON), commodité.
 * Tout est entouré de try/catch : une panne de stockage ne casse jamais l'outil.
 */

export interface PriseStockee {
  scriptId: string
  sceneId: number
  blob: Blob
  mime: string
  /** Durée mesurée (pauses exclues), en secondes. */
  duree: number
  wpm: number
  /** Empreinte du texte de la scène au moment de la prise (texte modifié depuis ?). */
  empreinte: string
  enregistreLe: string
}

const BASE = 'capsules-vocales'
const MAGASIN = 'prises'
const CLE_SCRIPT = 'capsules:dernier-script'

export const clePrise = (scriptId: string, sceneId: number) => `${scriptId}::${sceneId}`

let promesseBase: Promise<IDBDatabase> | null = null

function base(): Promise<IDBDatabase> {
  if (promesseBase) return promesseBase
  promesseBase = new Promise<IDBDatabase>((ok, ko) => {
    try {
      const rq = indexedDB.open(BASE, 1)
      rq.onupgradeneeded = () => {
        if (!rq.result.objectStoreNames.contains(MAGASIN)) rq.result.createObjectStore(MAGASIN)
      }
      rq.onsuccess = () => ok(rq.result)
      rq.onerror = () => ko(rq.error)
      rq.onblocked = () => ko(new Error('base bloquée'))
    } catch (e) {
      ko(e)
    }
  })
  promesseBase.catch(() => {
    promesseBase = null
  })
  return promesseBase
}

function attendre(tx: IDBTransaction): Promise<void> {
  return new Promise((ok, ko) => {
    tx.oncomplete = () => ok()
    tx.onerror = () => ko(tx.error)
    tx.onabort = () => ko(tx.error)
  })
}

/** Enregistre une prise ; `false` si le stockage de l'appareil est indisponible. */
export async function sauverPrise(p: PriseStockee): Promise<boolean> {
  try {
    const db = await base()
    const tx = db.transaction(MAGASIN, 'readwrite')
    tx.objectStore(MAGASIN).put(p, clePrise(p.scriptId, p.sceneId))
    await attendre(tx)
    return true
  } catch {
    return false
  }
}

export async function supprimerPrise(scriptId: string, sceneId: number): Promise<boolean> {
  try {
    const db = await base()
    const tx = db.transaction(MAGASIN, 'readwrite')
    tx.objectStore(MAGASIN).delete(clePrise(scriptId, sceneId))
    await attendre(tx)
    return true
  } catch {
    return false
  }
}

/** Prises d'un script (`null` : stockage indisponible). */
export async function lirePrises(scriptId: string): Promise<PriseStockee[] | null> {
  try {
    const db = await base()
    const prefixe = `${scriptId}::`
    return await new Promise<PriseStockee[]>((ok, ko) => {
      const tx = db.transaction(MAGASIN, 'readonly')
      const rq = tx.objectStore(MAGASIN).getAll(IDBKeyRange.bound(prefixe, `${prefixe}￿`))
      rq.onsuccess = () => ok((rq.result as PriseStockee[]).filter((p) => p && p.scriptId === scriptId && p.blob instanceof Blob))
      rq.onerror = () => ko(rq.error)
    })
  } catch {
    return null
  }
}

export function lireDernierScript(): string | null {
  try {
    return localStorage.getItem(CLE_SCRIPT)
  } catch {
    return null
  }
}

export function retenirDernierScript(brut: string | null) {
  try {
    if (brut === null) localStorage.removeItem(CLE_SCRIPT)
    else localStorage.setItem(CLE_SCRIPT, brut)
  } catch {
    /* rien : commodité seulement */
  }
}
