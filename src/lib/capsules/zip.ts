/**
 * Archive .zip « stored » (sans compression : l'audio est déjà compressé) avec CRC-32, sans
 * bibliothèque — reprise du prototype des capsules vocales, vérifiée (`unzip -t`). Noms en UTF-8
 * (bit 11 des drapeaux). Pas de Zip64 : chaque fichier et l'archive restent bien sous 4 Go.
 */

export interface FichierZip {
  nom: string
  donnees: Uint8Array
}

let TABLE: Uint32Array | null = null

function tableCrc(): Uint32Array {
  if (TABLE) return TABLE
  const t = new Uint32Array(256)
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    t[n] = c >>> 0
  }
  TABLE = t
  return t
}

/** CRC-32 (polynôme 0xEDB88320, celui du format zip). */
export function crc32(u8: Uint8Array): number {
  const t = tableCrc()
  let c = 0xffffffff
  for (let i = 0; i < u8.length; i++) c = t[(c ^ u8[i]) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}

/** Date et heure au format MS-DOS (heure locale, secondes / 2). */
function dateDos(d: Date): { date: number; heure: number } {
  const annee = Math.min(Math.max(d.getFullYear(), 1980), 2107)
  return {
    date: ((annee - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate(),
    heure: (d.getHours() << 11) | (d.getMinutes() << 5) | Math.floor(d.getSeconds() / 2),
  }
}

/** Les octets de l'archive. */
export function octetsZip(fichiers: FichierZip[], quand = new Date()): Uint8Array {
  const enc = new TextEncoder()
  const { date, heure } = dateDos(quand)
  const morceaux: Uint8Array[] = []
  const central: Uint8Array[] = []
  let decalage = 0
  for (const f of fichiers) {
    const nom = enc.encode(f.nom)
    const crc = crc32(f.donnees)
    const taille = f.donnees.length
    const h = new DataView(new ArrayBuffer(30))
    h.setUint32(0, 0x04034b50, true)
    h.setUint16(4, 20, true) // version nécessaire
    h.setUint16(6, 0x0800, true) // noms en UTF-8
    h.setUint16(8, 0, true) // « stored »
    h.setUint16(10, heure, true)
    h.setUint16(12, date, true)
    h.setUint32(14, crc, true)
    h.setUint32(18, taille, true)
    h.setUint32(22, taille, true)
    h.setUint16(26, nom.length, true)
    h.setUint16(28, 0, true)
    morceaux.push(new Uint8Array(h.buffer), nom, f.donnees)

    const c = new DataView(new ArrayBuffer(46))
    c.setUint32(0, 0x02014b50, true)
    c.setUint16(4, 20, true) // version qui a créé
    c.setUint16(6, 20, true) // version nécessaire
    c.setUint16(8, 0x0800, true)
    c.setUint16(10, 0, true)
    c.setUint16(12, heure, true)
    c.setUint16(14, date, true)
    c.setUint32(16, crc, true)
    c.setUint32(20, taille, true)
    c.setUint32(24, taille, true)
    c.setUint16(28, nom.length, true)
    // 30 extra, 32 commentaire, 34 disque, 36 attributs internes, 38 attributs externes : 0
    c.setUint32(42, decalage, true)
    central.push(new Uint8Array(c.buffer), nom)
    decalage += 30 + nom.length + taille
  }
  const tailleCentral = central.reduce((s, p) => s + p.length, 0)
  const fin = new DataView(new ArrayBuffer(22))
  fin.setUint32(0, 0x06054b50, true)
  fin.setUint16(8, fichiers.length, true)
  fin.setUint16(10, fichiers.length, true)
  fin.setUint32(12, tailleCentral, true)
  fin.setUint32(16, decalage, true)
  const tout = [...morceaux, ...central, new Uint8Array(fin.buffer)]
  const sortie = new Uint8Array(tout.reduce((s, p) => s + p.length, 0))
  let o = 0
  for (const p of tout) {
    sortie.set(p, o)
    o += p.length
  }
  return sortie
}

export function blobZip(fichiers: FichierZip[], quand?: Date): Blob {
  return new Blob([octetsZip(fichiers, quand) as BlobPart], { type: 'application/zip' })
}
