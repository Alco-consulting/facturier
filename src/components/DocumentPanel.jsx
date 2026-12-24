import { CURRENCIES, addDaysISO } from '../lib/format.js'
import { DOC_TYPES, PAYMENT_PRESETS, isItemFilled, receiptFromInvoice } from '../lib/invoice.js'
import { Area, Field, Group, Section, Segmented, Select, Text } from './ui.jsx'

const currencyOptions = Object.entries(CURRENCIES).map(([value, c]) => ({ value, label: c.label }))

export default function DocumentPanel({ inv, patch, totals }) {
  const doc = DOC_TYPES[inv.type]
  const isReceipt = inv.type === 'RECU'

  const changeType = (type) => {
    if (type === inv.type) return
    const number = inv.number.replace(/^(FAC|PRO|DEV|REC)(?=-|$)/, DOC_TYPES[type].prefix)
    const p = { type, number, status: type === 'FACTURE' ? inv.status : '' }
    // Passer d'une facture à un reçu : le reçu reprend client, numéro et reste à payer.
    const fromInvoice = inv.type === 'FACTURE' || inv.type === 'PROFORMA'
    if (type === 'RECU' && fromInvoice && inv.items.some(isItemFilled) && !inv.receipt.amount.trim()) {
      p.receipt = receiptFromInvoice(inv, totals)
    }
    patch(p)
  }

  return (
    <>
      <Section title="Type de document">
        <Segmented
          label="Type de document"
          value={inv.type}
          onChange={changeType}
          options={Object.entries(DOC_TYPES).map(([value, d]) => ({ value, label: d.short || d.title }))}
        />
        {isReceipt && (
          <p className="section__desc mt">
            Le reçu atteste un paiement. Montant et mode de paiement : onglet Paiement.
          </p>
        )}
      </Section>

      <Section title="Références">
        <div className="grid2">
          <Field label="Numéro">
            <Text value={inv.number} onChange={(number) => patch({ number })} />
          </Field>
          <Field label="Devise">
            <Select value={inv.currency} onChange={(currency) => patch({ currency })} options={currencyOptions} />
          </Field>
          <Field label={isReceipt ? 'Date du paiement' : 'Date d’émission'}>
            <Text type="date" value={inv.date} onChange={(date) => patch({ date })} />
          </Field>
          {!isReceipt && (
            <>
              <Field label={doc.due}>
                <Text type="date" value={inv.dueDate} onChange={(dueDate) => patch({ dueDate })} />
              </Field>
              <Group label="Délai de paiement" wide>
                <div className="chips">
                  {PAYMENT_PRESETS.map((p) => (
                    <button
                      key={p.label}
                      type="button"
                      className={`chip${inv.terms === p.terms ? ' chip--on' : ''}`}
                      onClick={() => patch({ terms: p.terms, dueDate: addDaysISO(inv.date, p.days) })}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </Group>
              <Field label="Modalités de paiement" wide>
                <Text value={inv.terms} onChange={(terms) => patch({ terms })} placeholder="Ex. : 50 % à la commande, solde à la livraison" />
              </Field>
              <Field label="Référence client ou bon de commande">
                <Text value={inv.reference} onChange={(reference) => patch({ reference })} placeholder="Facultatif" />
              </Field>
              {inv.type === 'FACTURE' ? (
                <Field label="Tampon de statut">
                  <Select
                    value={inv.status}
                    onChange={(status) => patch({ status })}
                    options={[
                      { value: '', label: 'Aucun' },
                      { value: 'paid', label: 'Payée' },
                      { value: 'partial', label: 'Partiellement payée' },
                    ]}
                  />
                </Field>
              ) : <span />}
              <Field label="Objet" wide>
                <Text value={inv.subject} onChange={(subject) => patch({ subject })} placeholder="Ex. : Déploiement Odoo, phase 1" />
              </Field>
            </>
          )}
        </div>
      </Section>

      <Section title="Remarques" desc={isReceipt ? 'Affichées sous le montant.' : 'Affichées sous le tableau, à gauche des totaux.'}>
        <Area value={inv.notes} onChange={(notes) => patch({ notes })} rows={3} placeholder="Ex. : Les prix s’entendent hors frais de déplacement." />
      </Section>
    </>
  )
}
