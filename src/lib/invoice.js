import defaultLogo from '../assets/logo-alco.png'
import { addDaysISO, compactDate, currencyOf, fmtNumber, parseNum, roundTo, todayISO } from './format.js'

export const DOC_TYPES = {
  FACTURE: {
    title: 'Facture', prefix: 'FAC', billedTo: 'Facturé à', due: 'Échéance',
    words: 'Arrêtée la présente facture à la somme de',
  },
  PROFORMA: {
    title: 'Facture proforma', prefix: 'PRO', billedTo: 'Facturé à', due: 'Valable jusqu’au',
    words: 'Arrêtée la présente facture proforma à la somme de',
  },
  DEVIS: {
    title: 'Devis', prefix: 'DEV', billedTo: 'Adressé à', due: 'Valable jusqu’au',
    words: 'Arrêté le présent devis à la somme de',
  },
  RECU: {
    title: 'Reçu de paiement', short: 'Reçu', prefix: 'REC', billedTo: 'Reçu de', due: '',
    words: 'La somme de',
  },
}

export const PAYMENT_METHODS = {
  cash: { label: 'Espèces' },
  check: { label: 'Chèque', ref: 'N° du chèque', bank: 'Banque' },
  transfer: { label: 'Virement', ref: 'Référence du virement', bank: 'Banque' },
  mobile: { label: 'Mobile Money', ref: 'N° de transaction', bank: 'Opérateur', bankHint: 'Orange Money, MTN MoMo…' },
}

export const ACCENTS = [
  { name: 'Bleu ALCO', value: '#1B4A7A' },
  { name: 'Pétrole', value: '#0E5A66' },
  { name: 'Forêt', value: '#1F5A3D' },
  { name: 'Bordeaux', value: '#7A1E3A' },
  { name: 'Ardoise', value: '#2F3A48' },
]

export const PAYMENT_PRESETS = [
  { label: 'À réception', days: 0, terms: 'Paiement à réception' },
  { label: '15 jours', days: 15, terms: 'Paiement à 15 jours' },
  { label: '30 jours', days: 30, terms: 'Paiement à 30 jours' },
  { label: '45 jours', days: 45, terms: 'Paiement à 45 jours' },
]

/** Seules ces informations sont enregistrées (dans le navigateur). */
export const DEFAULT_COMPANY = {
  logo: defaultLogo,
  name: 'ALCO Consulting',
  tagline: '',
  address: '',
  city: 'Conakry, Guinée',
  phone: '',
  email: '',
  website: '',
  rccm: '',
  nif: '',
  bank: '',
  account: '',
  mobileMoney: '',
  signatory: '',
  signatoryRole: '',
  stamp: null,
  footer: '',
  currency: 'GNF',
  taxEnabled: true,
  taxRate: 18,
  terms: 'Paiement à 30 jours',
  termsDays: 30,
  notes: '',
  accent: '#1B4A7A',
  headerStyle: 'band',
}

let seq = 0
export const uid = () => `l${Date.now().toString(36)}${(seq++).toString(36)}`

export const newItem = () => ({ id: uid(), description: '', details: '', qty: '1', unit: '', price: '' })

export function newInvoice(company) {
  const date = todayISO()
  return {
    type: 'FACTURE',
    number: `FAC-${compactDate(date)}-01`,
    date,
    dueDate: addDaysISO(date, Number(company.termsDays) || 0),
    terms: company.terms,
    reference: '',
    subject: '',
    currency: company.currency,
    status: '',
    client: { name: '', company: '', address: '', city: '', phone: '', email: '', rccm: '', nif: '', tvaKey: '' },
    shipTo: { enabled: false, name: '', address: '', city: '', phone: '' },
    items: [newItem()],
    discountType: 'percent',
    discount: '',
    taxEnabled: company.taxEnabled,
    taxRate: String(company.taxRate ?? ''),
    feesLabel: 'Frais de livraison',
    fees: '',
    deposit: '',
    notes: company.notes,
    receipt: newReceipt(),
  }
}

export const newReceipt = () => ({
  amount: '', method: 'cash', methodRef: '', bank: '', purpose: '',
  invoiceRef: '', invoiceTotal: '', previouslyPaid: '',
})

/** Reçu pré-rempli à partir de la facture en cours (montant = reste à payer). */
export function receiptFromInvoice(inv, totals) {
  const d = currencyOf(inv.currency).decimals
  const n = (v) => (v > 0 ? fmtNumber(v, d) : '')
  return {
    ...inv.receipt,
    amount: n(totals.due),
    purpose: `Règlement de la ${DOC_TYPES[inv.type].title.toLowerCase()} N° ${inv.number}`,
    invoiceRef: inv.number,
    invoiceTotal: n(totals.total),
    previouslyPaid: n(totals.deposit),
  }
}

export function computeReceipt(inv) {
  const d = currencyOf(inv.currency).decimals
  const r = inv.receipt
  const amount = roundTo(parseNum(r.amount), d)
  const invoiceTotal = roundTo(parseNum(r.invoiceTotal), d)
  const previouslyPaid = roundTo(parseNum(r.previouslyPaid), d)
  const remaining = roundTo(invoiceTotal - previouslyPaid - amount, d)
  return { amount, invoiceTotal, previouslyPaid, remaining, settled: invoiceTotal > 0 && remaining <= 0 }
}

export const SAMPLE_ITEMS = () => [
  {
    id: uid(), description: 'Audit du système d’information',
    details: 'Analyse de l’existant, entretiens avec les équipes et rapport de recommandations',
    qty: '1', unit: 'forfait', price: '4 500 000',
  },
  { id: uid(), description: 'Paramétrage Odoo : Ventes, Achats et Stock', details: '', qty: '6', unit: 'jours', price: '1 200 000' },
  { id: uid(), description: 'Formation des utilisateurs', details: 'Sessions sur site, supports remis', qty: '2', unit: 'sessions', price: '750 000' },
]

export const isItemFilled = (it) => it.description.trim() !== '' || it.details.trim() !== '' || parseNum(it.price) !== 0

export function computeTotals(inv) {
  const d = currencyOf(inv.currency).decimals
  const lines = inv.items.map((it) => roundTo(parseNum(it.qty) * parseNum(it.price), d))
  const subtotal = lines.reduce((a, b) => a + b, 0)
  const rawDiscount = parseNum(inv.discount)
  const discount = Math.min(
    subtotal,
    inv.discountType === 'percent' ? roundTo((subtotal * rawDiscount) / 100, d) : roundTo(rawDiscount, d),
  )
  const net = subtotal - discount
  const taxRate = parseNum(inv.taxRate)
  const tax = inv.taxEnabled ? roundTo((net * taxRate) / 100, d) : 0
  const fees = roundTo(parseNum(inv.fees), d)
  const total = roundTo(net + tax + fees, d)
  const deposit = roundTo(parseNum(inv.deposit), d)
  return { lines, subtotal, discount, net, taxRate, tax, fees, total, deposit, due: roundTo(total - deposit, d) }
}
