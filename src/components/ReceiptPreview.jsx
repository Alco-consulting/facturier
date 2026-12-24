import { amountInWords, fmtDateLong, fmtMoney } from '../lib/format.js'
import { PAYMENT_METHODS } from '../lib/invoice.js'

/** Texte d'exemple visible à l'écran seulement, jamais à l'impression. */
const Ph = ({ children }) => <span className="ph">{children}</span>

const Lines = ({ values }) => values.filter(Boolean).map((v, i) => <div key={i}>{v}</div>)

/** Petit reçu en cases, au format d'un carnet de reçus (210 × ~105 mm), en haut de la feuille. */
export default function ReceiptPreview({ inv, company, receipt }) {
  const cur = inv.currency
  const c = inv.client
  const r = inv.receipt
  const method = PAYMENT_METHODS[r.method] || PAYMENT_METHODS.cash
  const hasClient = Object.values(c).some((v) => v.trim())
  const place = (company.city || '').split(',')[0].trim()
  const legal = [company.rccm && `RCCM ${company.rccm}`, company.nif && `NIF ${company.nif}`].filter(Boolean)
  const partial = receipt.invoiceTotal > 0 && !receipt.settled
  const payDetails = [
    method.ref && r.methodRef && `${method.ref} : ${r.methodRef}`,
    method.bank && r.bank && `${method.bank} : ${r.bank}`,
  ]

  return (
    <article className="rc" style={{ '--accent': company.accent }}>
      <div className="rc__form">
        <div className="rc__cell rc__head">
          {company.logo && <img className="rc__logo" src={company.logo} alt="" />}
          <h1>Reçu de paiement</h1>
        </div>
        <div className="rc__cell rc__no">
          <span className="rc__lbl">N° de reçu</span>
          <b>{inv.number}</b>
        </div>

        <div className="rc__cell">
          <span className="rc__lbl">Reçu de</span>
          {hasClient ? (
            <>
              <div className="rc__name">{c.company || c.name}</div>
              <Lines values={[c.company && c.name, c.address, c.city, c.phone]} />
            </>
          ) : (
            <><div className="rc__name"><Ph>Nom du client</Ph></div><Ph>Adresse, téléphone</Ph></>
          )}
        </div>
        <div className="rc__cell">
          <span className="rc__lbl">Payé à</span>
          <div className="rc__name">{company.name || <Ph>Nom de votre entreprise</Ph>}</div>
          <Lines values={[company.address, company.city, company.phone, company.email]} />
        </div>
        <div className="rc__cell rc__sums">
          {receipt.invoiceTotal > 0 && (
            <>
              <div className="rc__row"><span>Facture</span><b>{fmtMoney(receipt.invoiceTotal, cur)}</b></div>
              {receipt.previouslyPaid > 0 && (
                <div className="rc__row"><span>Déjà réglé</span><b>− {fmtMoney(receipt.previouslyPaid, cur)}</b></div>
              )}
            </>
          )}
          <div className="rc__total"><span>Montant reçu</span><b>{fmtMoney(receipt.amount, cur)}</b></div>
          {receipt.invoiceTotal > 0 && (
            <div className="rc__row rc__due">
              <span>{receipt.settled ? 'Facture soldée' : 'Reste à payer'}</span>
              <b>{fmtMoney(Math.max(0, receipt.remaining), cur)}</b>
            </div>
          )}
        </div>

        <div className="rc__cell rc__wide">
          <span className="rc__lbl">Motif</span>
          <div className="rc__text">{r.purpose.trim() || <Ph>Ex. : Règlement de la facture N° FAC-…</Ph>}</div>
          {inv.notes.trim() && <div className="rc__notes">{inv.notes}</div>}
        </div>
        <div className="rc__cell">
          <span className="rc__lbl">Mode de paiement</span>
          <div className="rc__text">{method.label}</div>
          <Lines values={payDetails} />
          {r.invoiceRef && <div>Facture n° {r.invoiceRef}</div>}
        </div>

        <div className="rc__cell rc__wide">
          <span className="rc__lbl">Montant total en toutes lettres</span>
          <p className="rc__words">
            {receipt.amount > 0 ? `${amountInWords(receipt.amount, cur)}.` : <Ph>Le montant en lettres s’écrit tout seul.</Ph>}
          </p>
        </div>
        <div className="rc__cell">
          <span className="rc__lbl">RCCM / NIF</span>
          {legal.length ? <Lines values={legal} /> : <Ph>Onglet Mon entreprise</Ph>}
        </div>

        <div className="rc__cell">
          <span className="rc__lbl">Lieu, date</span>
          <div className="rc__text">{[place, fmtDateLong(inv.date)].filter(Boolean).join(', le ')}</div>
        </div>
        <div className="rc__cell rc__wide rc__sign">
          <span className="rc__lbl">Cachet / signature</span>
          {receipt.amount > 0 && (
            <div className={`rc__stamp${partial ? ' rc__stamp--partial' : ''}`}>{partial ? 'Acompte' : 'Payé'}</div>
          )}
          <div className="rc__stampimg">{company.stamp && <img src={company.stamp} alt="" />}</div>
          {(company.signatory || company.signatoryRole) && (
            <div className="rc__signer">
              {company.signatory && <b>{company.signatory}</b>}
              {company.signatoryRole && <span>{company.signatoryRole}</span>}
            </div>
          )}
        </div>
      </div>
    </article>
  )
}
