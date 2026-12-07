// Seules les informations de l'entreprise sont conservées, dans le localStorage du navigateur.
// Les factures elles-mêmes ne sont jamais enregistrées.
const KEY = 'facturier.entreprise.v1'

export function loadCompany(defaults) {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? { ...defaults, ...JSON.parse(raw) } : { ...defaults }
  } catch {
    return { ...defaults }
  }
}

export function saveCompany(company) {
  try {
    localStorage.setItem(KEY, JSON.stringify(company))
    return true
  } catch {
    return false
  }
}

/** Réduit une image (logo, cachet) pour qu'elle tienne dans le stockage du navigateur. */
export function imageFileToDataURL(file, max = 360) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Lecture du fichier impossible.'))
    reader.onload = () => {
      const img = new Image()
      img.onload = () => {
        const w0 = img.naturalWidth || max
        const h0 = img.naturalHeight || max
        const scale = Math.min(1, max / Math.max(w0, h0))
        const canvas = document.createElement('canvas')
        canvas.width = Math.max(1, Math.round(w0 * scale))
        canvas.height = Math.max(1, Math.round(h0 * scale))
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/png'))
      }
      img.onerror = () => reject(new Error('Ce fichier n’est pas une image lisible.'))
      img.src = reader.result
    }
    reader.readAsDataURL(file)
  })
}
