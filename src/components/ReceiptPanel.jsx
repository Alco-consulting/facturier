import { currencyOf, fmtMoney, fmtNumber } from '../lib/format.js'
import { PAYMENT_METHODS } from '../lib/invoice.js'
import { Amount, Field, Group, Section, Segmented, Text } from './ui.jsx'

export default function ReceiptPanel({ inv, patch, totals, receipt }) {
  const r = inv.receipt
  const set = (k) => (v) => patch({ receipt: { ...r, [k]: v } })
  const method = PAYMENT_METHODS[r.method] || PAYMENT_METHODS.cash
  const cur = inv.currency
  const due = Math.max(0, totals.due)

  return (
    <>
      <Section title="Paiement reçu" desc="Les produits, la TVA et l’acompte déjà versé se saisissent dans l’onglet Lignes, comme pour une facture.">
        <div className="grid2">
          <Field
            label="Montant reçu"
            wide
            hint={receipt.hasInvoice && !receipt.typed ? `Laissé vide : le reste à payer, ${fmtMoney(due, cur)}.` : undefined}
          >
            <Amount
              value={r.amount}
              onChange={set('amount')}
              placeholder={due > 0 ? fmtNumber(due, currencyOf(cur).decimals) : '0'}
            />
          </Field>
          <Group label="Mode de paiement" wide>
            <Segmented
              label="Mode de paiement"
              value={r.method}
              onChange={set('method')}
              options={Object.entries(PAYMENT_METHODS).map(([value, m]) => ({ value, label: m.label }))}
            />
          </Group>
          {method.ref && (
            <>
              <Field label={method.ref}>
                <Text value={r.methodRef} onChange={set('methodRef')} placeholder="Facultatif" />
              </Field>
              <Field label={method.bank}>
                <Text value={r.bank} onChange={set('bank')} placeholder={method.bankHint || 'Facultatif'} />
              </Field>
            </>
          )}
          <Field label="N° de la facture réglée">
            <Text value={r.invoiceRef} onChange={set('invoiceRef')} placeholder="Facultatif" />
          </Field>
          <span />
          <Field label="Motif" wide>
            <Text value={r.purpose} onChange={set('purpose')} placeholder="Ex. : Règlement de la facture N° FAC-20261224-01" />
          </Field>
        </div>
      </Section>

      <div className="sum">
        {receipt.hasInvoice && (
          <>
            <div><span>Total de la facture</span><b>{fmtMoney(totals.total, cur)}</b></div>
            {totals.deposit > 0 && <div><span>Déjà réglé</span><b>{fmtMoney(totals.deposit, cur)}</b></div>}
          </>
        )}
        <div className="sum__total"><span>Montant reçu</span><b>{fmtMoney(receipt.amount, cur)}</b></div>
        {receipt.hasInvoice && (
          <div>
            <span>{receipt.settled ? 'Facture soldée' : 'Reste à payer'}</span>
            <b>{fmtMoney(Math.max(0, receipt.remaining), cur)}</b>
          </div>
        )}
      </div>
    </>
  )
}
