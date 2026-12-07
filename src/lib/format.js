import { numberToWords } from './numberToWords.js'

export const CURRENCIES = {
  GNF: { label: 'Franc guinéen (GNF)', symbol: 'GNF', decimals: 0, words: ['franc guinéen', 'francs guinéens'] },
  XOF: { label: 'Franc CFA (XOF)', symbol: 'FCFA', decimals: 0, words: ['franc CFA', 'francs CFA'] },
  EUR: { label: 'Euro (EUR)', symbol: '€', decimals: 2, words: ['euro', 'euros'], sub: ['centime', 'centimes'] },
  USD: { label: 'Dollar US (USD)', symbol: '$', decimals: 2, words: ['dollar américain', 'dollars américains'], sub: ['cent', 'cents'] },
}

export const currencyOf = (code) => CURRENCIES[code] || CURRENCIES.GNF

/** Lit un nombre saisi à la française : « 1 250 000 », « 12,5 », « 12.5 ». */
export function parseNum(v) {
  if (typeof v === 'number') return Number.isFinite(v) ? v : 0
  const s = String(v ?? '').replace(/[\s  ]/g, '').replace(',', '.')
  const n = parseFloat(s)
  return Number.isFinite(n) ? n : 0
}

export function roundTo(n, d = 0) {
  const f = 10 ** d
  return Math.round((n + Number.EPSILON) * f) / f
}

const nbsp = (s) => s.replace(/[  ]/g, ' ')

export function fmtNumber(n, minD = 0, maxD = minD) {
  return nbsp(new Intl.NumberFormat('fr-FR', { minimumFractionDigits: minD, maximumFractionDigits: maxD }).format(n))
}

export function fmtMoney(n, code) {
  const c = currencyOf(code)
  return `${fmtNumber(roundTo(n, c.decimals), c.decimals)} ${c.symbol}`
}

export const fmtQty = (n) => fmtNumber(n, 0, 2)

/** Remet en forme un montant saisi (« 1250000 » → « 1 250 000 ») sans perdre les décimales tapées. */
export function prettifyInput(str) {
  if (String(str ?? '').trim() === '') return ''
  const n = parseNum(str)
  const typedDecimals = (String(str).split(/[.,]/)[1] || '').replace(/\D/g, '').length
  return fmtNumber(n, Math.min(typedDecimals, 2), Math.min(typedDecimals, 2))
}

export function todayISO() {
  const d = new Date()
  return toISO(d)
}

function toISO(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function fromISO(iso) {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function addDaysISO(iso, days) {
  const d = fromISO(iso || todayISO())
  d.setDate(d.getDate() + days)
  return toISO(d)
}

export function fmtDateLong(iso) {
  if (!iso) return ''
  return new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }).format(fromISO(iso))
}

export function compactDate(iso) {
  return (iso || todayISO()).replaceAll('-', '')
}

/** « Un million deux cent cinquante mille francs guinéens » */
export function amountInWords(amount, code) {
  const c = currencyOf(code)
  const v = roundTo(Math.abs(amount), c.decimals)
  const whole = Math.floor(v)
  const cents = c.decimals ? Math.round((v - whole) * 100) : 0
  let s = numberToWords(whole)
  if (whole >= 1e6 && whole % 1e6 === 0) s += ' de'
  s += ` ${whole >= 2 ? c.words[1] : c.words[0]}`
  if (cents && c.sub) s += ` et ${numberToWords(cents)} ${cents >= 2 ? c.sub[1] : c.sub[0]}`
  return s.charAt(0).toUpperCase() + s.slice(1)
}
