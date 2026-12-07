// Conversion d'un entier en toutes lettres (orthographe traditionnelle française).
// Gère les règles de « et un », « quatre-vingts », « cents », « mille » invariable,
// « million(s) » / « milliard(s) ».

const UNITS = [
  'zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf',
  'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf',
]
const TENS = ['', '', 'vingt', 'trente', 'quarante', 'cinquante', 'soixante', 'soixante', 'quatre-vingt', 'quatre-vingt']

function below100(n) {
  if (n < 20) return UNITS[n]
  const t = Math.floor(n / 10)
  const u = n % 10
  if (t === 7 || t === 9) {
    if (t === 7 && u === 1) return 'soixante et onze'
    return `${TENS[t]}-${UNITS[10 + u]}`
  }
  if (u === 0) return t === 8 ? 'quatre-vingts' : TENS[t]
  if (u === 1 && t !== 8) return `${TENS[t]} et un`
  return `${TENS[t]}-${UNITS[u]}`
}

// `plural` = false quand le groupe est suivi de « mille » (« deux cent mille », « quatre-vingt mille »).
function below1000(n, plural = true) {
  const h = Math.floor(n / 100)
  const r = n % 100
  let s
  if (h === 0) s = below100(r)
  else {
    s = h === 1 ? 'cent' : `${UNITS[h]} cent`
    if (r === 0 && h > 1) s += 's'
    if (r > 0) s += ` ${below100(r)}`
  }
  return plural ? s : s.replace(/(cent|vingt)s$/, '$1')
}

export function numberToWords(value) {
  let n = Math.floor(Math.abs(value))
  if (n === 0) return 'zéro'
  const parts = []
  const milliards = Math.floor(n / 1e9)
  n %= 1e9
  const millions = Math.floor(n / 1e6)
  n %= 1e6
  const milliers = Math.floor(n / 1e3)
  n %= 1e3
  if (milliards) parts.push(`${milliards > 999 ? numberToWords(milliards) : below1000(milliards)} milliard${milliards > 1 ? 's' : ''}`)
  if (millions) parts.push(`${below1000(millions)} million${millions > 1 ? 's' : ''}`)
  if (milliers) parts.push(milliers === 1 ? 'mille' : `${below1000(milliers, false)} mille`)
  if (n) parts.push(below1000(n))
  return parts.join(' ')
}
