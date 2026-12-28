import { amountInWords, fmtDateLong, fmtMoney, fmtQty, parseNum } from '../lib/format.js'
import { DOC_TYPES, PAYMENT_METHODS, isItemFilled } from '../lib/invoice.js'

/** Texte d'exemple visible à l'écran seulement, jamais à l'impression. */
const Ph = ({ children }) => <span className="ph">{children}</span>

const Lines = ({ values }) => values.filter(Boolean).map((v, i) => <div key={i}>{v}</div>)

export default function InvoicePreview({ inv, company, totals, receipt }) {
  const doc = DOC_TYPES[inv.type]
  const cur = inv.currency
  const c = inv.client
  const items = inv.items.map((it, i) => ({ ...it, amount: totals.lines[i] })).filter(isItemFilled)
  const hasClient = Object.values(c).some((v) => v.trim())
  const payment = [
    company.bank && ['Banque', company.bank],
    company.account && ['Compte', company.account],
    company.mobileMoney && ['Mobile Money', company.mobileMoney],
  ].filter(Boolean)
  const contacts = [
    [company.address, company.city].filter(Boolean).join(', '),
    company.phone,
    company.email,
    company.website,
  ].filter(Boolean)
  const legal = [company.rccm && `RCCM ${company.rccm}`, company.nif && `NIF ${company.nif}`].filter(Boolean)
  const isReceipt = inv.type === 'RECU'
  const r = inv.receipt
  const method = PAYMENT_METHODS[r.method] || PAYMENT_METHODS.cash
  const meta = (isReceipt ? [
    ['Payé le', fmtDateLong(inv.date)],
    ['Mode', method.label],
    method.ref && ['Réf. paiement', r.methodRef],
    method.bank && [method.bank, r.bank],
    ['Facture n°', r.invoiceRef],
    ['Réf. client', inv.reference],
  ] : [
    ['Date d’émission', fmtDateLong(inv.date)],
    [doc.due, fmtDateLong(inv.dueDate)],
    ['Modalités', inv.terms],
    inv.reference && ['Référence', inv.reference],
  ]).filter((m) => m && m[1])
  // Reçu : tampon automatique « Payé », ou « Acompte » s'il reste un montant dû.
  const stamp = isReceipt
    ? receipt.amount > 0 && (receipt.hasInvoice && !receipt.settled ? 'partial' : 'paid')
    : inv.status
  const stampText = isReceipt
    ? { paid: 'Payé', partial: 'Acompte' }[stamp]
    : { paid: 'Payée', partial: 'Partiellement payée' }[stamp]
  const wordsAmount = isReceipt ? receipt.amount : totals.total
  const showTable = !isReceipt || items.length > 0

  return (
    <article className={`inv inv--${company.headerStyle}`} style={{ '--accent': company.accent }}>
      <header className="inv__head">
        <svg className="inv__arc" viewBox="0 0 200 200" aria-hidden="true">
          <path d="M160 46 A 80 80 0 1 0 160 154" />
        </svg>
        <div className="inv__brand">
          {company.logo && (
            <div className="inv__logo"><img src={company.logo} alt="" /></div>
          )}
          <div>
            <div className="inv__company">{company.name || <Ph>Nom de votre entreprise</Ph>}</div>
            {company.tagline && <div className="inv__tagline">{company.tagline}</div>}
          </div>
        </div>
        <div className="inv__title">
          <h1>{doc.title}</h1>
          <div className="inv__number">N° {inv.number}</div>
        </div>
      </header>

      <section className={`inv__parties${inv.shipTo.enabled ? ' inv__parties--3' : ''}`}>
        <div className="inv__client">
          <h3>{doc.billedTo}</h3>
          {hasClient ? (
            <>
              <div className="inv__pname">{c.company || c.name}</div>
              <Lines values={[
                c.company && c.name && `À l’attention de ${c.name}`,
                c.address, c.city, c.phone, c.email,
                c.rccm && `RCCM ${c.rccm}`,
                c.nif && `NIF ${c.nif}`,
                c.tvaKey && `Clé TVA ${c.tvaKey}`,
              ]} />
            </>
          ) : (
            <><div className="inv__pname"><Ph>Nom du client</Ph></div><Ph>Adresse, téléphone, e-mail</Ph></>
          )}
        </div>
        {inv.shipTo.enabled && (
          <div>
            <h3>Livré à</h3>
            <div className="inv__pname">{inv.shipTo.name || <Ph>Destinataire</Ph>}</div>
            <Lines values={[inv.shipTo.address, inv.shipTo.city, inv.shipTo.phone]} />
          </div>
        )}
        <dl className="inv__meta">
          {meta.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </section>

      {inv.subject && (
        <p className="inv__subject"><b>Objet :</b> {inv.subject}</p>
      )}

      {showTable && (
        <table className="inv__table">
          <colgroup>
            <col className="c-n" /><col /><col className="c-q" /><col className="c-p" /><col className="c-a" />
          </colgroup>
          <thead>
            <tr>
              <th className="num">N°</th>
              <th>Désignation</th>
              <th className="num">Quantité</th>
              <th className="num">Prix unitaire</th>
              <th className="num">Montant</th>
            </tr>
          </thead>
          <tbody>
            {items.length ? items.map((it, i) => (
              <tr key={it.id}>
                <td className="num muted">{i + 1}</td>
                <td>
                  <div className="inv__desc">{it.description}</div>
                  {it.details.trim() && <div className="inv__details">{it.details}</div>}
                </td>
                <td className="num">{fmtQty(parseNum(it.qty))}{it.unit && <span className="inv__unit"> {it.unit}</span>}</td>
                <td className="num">{fmtMoney(parseNum(it.price), cur)}</td>
                <td className="num strong">{fmtMoney(it.amount, cur)}</td>
              </tr>
            )) : (
              <tr className="ph-row">
                <td colSpan={5}><Ph>Vos produits et services apparaîtront ici.</Ph></td>
              </tr>
            )}
          </tbody>
        </table>
      )}

      <section className="inv__bottom">
        <div className="inv__left">
          <div className="inv__words">
            <span className="inv__lbl">{doc.words}</span>
            <p>{wordsAmount > 0 ? `${amountInWords(wordsAmount, cur)}.` : <Ph>Le montant en lettres s’écrit tout seul.</Ph>}</p>
          </div>
          {isReceipt && (
            <div className="inv__block">
              <span className="inv__lbl">Motif</span>
              <p className="inv__purpose">{r.purpose.trim() || <Ph>Ex. : Règlement de la facture N° FAC-…</Ph>}</p>
            </div>
          )}
          {inv.notes.trim() && (
            <div className="inv__block">
              <span className="inv__lbl">Remarques</span>
              <p className="pre">{inv.notes}</p>
            </div>
          )}
          {payment.length > 0 && (
            <div className="inv__block">
              <span className="inv__lbl">Règlement</span>
              <dl className="inv__pay">
                {payment.map(([k, v]) => (
                  <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
                ))}
              </dl>
            </div>
          )}
        </div>

        <div className="inv__totals">
          {isReceipt ? <ReceiptTotals inv={inv} totals={totals} receipt={receipt} /> : (
            <>
              <div className="t-row"><span>Sous-total</span><span>{fmtMoney(totals.subtotal, cur)}</span></div>
              {totals.discount > 0 && (
                <div className="t-row">
                  <span>Remise{inv.discountType === 'percent' ? ` ${inv.discount} %` : ''}</span>
                  <span>− {fmtMoney(totals.discount, cur)}</span>
                </div>
              )}
              {totals.discount > 0 && inv.taxEnabled && (
                <div className="t-row"><span>Total HT</span><span>{fmtMoney(totals.net, cur)}</span></div>
              )}
              {inv.taxEnabled && (
                <div className="t-row"><span>TVA {inv.taxRate || 0} %</span><span>{fmtMoney(totals.tax, cur)}</span></div>
              )}
              {totals.fees > 0 && (
                <div className="t-row"><span>{inv.feesLabel || 'Frais'}</span><span>{fmtMoney(totals.fees, cur)}</span></div>
              )}
              <div className="t-total">
                <span>{inv.taxEnabled ? 'Total TTC' : 'Total'}</span>
                <span>{fmtMoney(totals.total, cur)}</span>
              </div>
              {totals.deposit > 0 && (
                <>
                  <div className="t-row"><span>Acompte versé</span><span>− {fmtMoney(totals.deposit, cur)}</span></div>
                  <div className="t-due"><span>Reste à payer</span><span>{fmtMoney(totals.due, cur)}</span></div>
                </>
              )}
            </>
          )}
        </div>
      </section>

      <div className="inv__spacer" />

      <section className="inv__sign">
        {stamp && <div className={`inv__stamp inv__stamp--${stamp}`}>{stampText}</div>}
        <div className="inv__signature">
          <div className="inv__for">Pour {company.name || 'l’entreprise'}</div>
          <div className="inv__stampimg">{company.stamp && <img src={company.stamp} alt="" />}</div>
          <div className="inv__signer">
            {company.signatory ? <b>{company.signatory}</b> : <span>Signature et cachet</span>}
            {company.signatoryRole && <span>{company.signatoryRole}</span>}
          </div>
        </div>
      </section>

      <footer className="inv__foot">
        {company.footer.trim() && <p className="inv__foottext">{company.footer}</p>}
        {contacts.length > 0 && <div className="inv__legal">{contacts.map((l) => <span key={l}>{l}</span>)}</div>}
        {legal.length > 0 && <div className="inv__legal">{legal.map((l) => <span key={l}>{l}</span>)}</div>}
        {!company.footer.trim() && !legal.length && !company.phone && !company.email && (
          <Ph>Coordonnées, RCCM et NIF : à remplir dans l’onglet Mon entreprise</Ph>
        )}
      </footer>
    </article>
  )
}

/** Reçu : le détail de la facture (si des lignes sont saisies), puis le montant reçu et le reste à payer. */
function ReceiptTotals({ inv, totals, receipt }) {
  const cur = inv.currency
  if (!receipt.hasInvoice) {
    return <div className="t-total"><span>Montant reçu</span><span>{fmtMoney(receipt.amount, cur)}</span></div>
  }
  return (
    <>
      <div className="t-row"><span>Sous-total</span><span>{fmtMoney(totals.subtotal, cur)}</span></div>
      {totals.discount > 0 && (
        <div className="t-row">
          <span>Remise{inv.discountType === 'percent' ? ` ${inv.discount} %` : ''}</span>
          <span>− {fmtMoney(totals.discount, cur)}</span>
        </div>
      )}
      {totals.discount > 0 && inv.taxEnabled && (
        <div className="t-row"><span>Total HT</span><span>{fmtMoney(totals.net, cur)}</span></div>
      )}
      {inv.taxEnabled && (
        <div className="t-row"><span>TVA {inv.taxRate || 0} %</span><span>{fmtMoney(totals.tax, cur)}</span></div>
      )}
      {totals.fees > 0 && (
        <div className="t-row"><span>{inv.feesLabel || 'Frais'}</span><span>{fmtMoney(totals.fees, cur)}</span></div>
      )}
      <div className="t-row t-row--strong">
        <span>{inv.taxEnabled ? 'Total TTC' : 'Total'}</span>
        <span>{fmtMoney(totals.total, cur)}</span>
      </div>
      {totals.deposit > 0 && (
        <div className="t-row"><span>Déjà réglé</span><span>− {fmtMoney(totals.deposit, cur)}</span></div>
      )}
      <div className="t-total"><span>Montant reçu</span><span>{fmtMoney(receipt.amount, cur)}</span></div>
      <div className="t-due">
        <span>{receipt.settled ? 'Facture soldée' : 'Reste à payer'}</span>
        <span>{fmtMoney(Math.max(0, receipt.remaining), cur)}</span>
      </div>
    </>
  )
}
