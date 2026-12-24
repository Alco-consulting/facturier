import { fmtMoney } from '../lib/format.js'
import { PAYMENT_METHODS } from '../lib/invoice.js'
import { Amount, Field, Group, Section, Segmented, Text } from './ui.jsx'

export default function ReceiptPanel({ inv, patch, receipt }) {
  const r = inv.receipt
  const set = (k) => (v) => patch({ receipt: { ...r, [k]: v } })
  const method = PAYMENT_METHODS[r.method] || PAYMENT_METHODS.cash
  const cur = inv.currency

  return (
    <>
      <Section title="Paiement reçu">
        <div className="grid2">
          <Field label="Montant reçu" wide>
            <Amount value={r.amount} onChange={set('amount')} placeholder="0" />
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
          <Field label="Motif" wide>
            <Text value={r.purpose} onChange={set('purpose')} placeholder="Ex. : Règlement de la facture N° FAC-20261224-01" />
          </Field>
        </div>
      </Section>

      <Section
        title="Facture concernée"
        desc="Facultatif. Renseignez le montant de la facture pour afficher le reste à payer."
      >
        <div className="grid2">
          <Field label="N° de facture">
            <Text value={r.invoiceRef} onChange={set('invoiceRef')} placeholder="FAC-…" />
          </Field>
          <Field label="Montant de la facture">
            <Amount value={r.invoiceTotal} onChange={set('invoiceTotal')} placeholder="0" />
          </Field>
          <Field label="Déjà réglé avant ce paiement" wide>
            <Amount value={r.previouslyPaid} onChange={set('previouslyPaid')} placeholder="0" />
          </Field>
        </div>
      </Section>

      <div className="sum">
        {receipt.invoiceTotal > 0 && (
          <>
            <div><span>Montant de la facture</span><b>{fmtMoney(receipt.invoiceTotal, cur)}</b></div>
            {receipt.previouslyPaid > 0 && <div><span>Déjà réglé</span><b>{fmtMoney(receipt.previouslyPaid, cur)}</b></div>}
          </>
        )}
        <div className="sum__total"><span>Montant reçu</span><b>{fmtMoney(receipt.amount, cur)}</b></div>
        {receipt.invoiceTotal > 0 && (
          <div>
            <span>{receipt.settled ? 'Facture soldée' : 'Reste à payer'}</span>
            <b>{fmtMoney(Math.max(0, receipt.remaining), cur)}</b>
          </div>
        )}
      </div>
    </>
  )
}
