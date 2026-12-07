import { CURRENCIES, addDaysISO } from '../lib/format.js'
import { DOC_TYPES, PAYMENT_PRESETS } from '../lib/invoice.js'
import { Area, Field, Group, Section, Segmented, Select, Text } from './ui.jsx'

const currencyOptions = Object.entries(CURRENCIES).map(([value, c]) => ({ value, label: c.label }))

export default function DocumentPanel({ inv, patch }) {
  const doc = DOC_TYPES[inv.type]

  const changeType = (type) => {
    const number = inv.number.replace(/^(FAC|PRO|DEV)(?=-|$)/, DOC_TYPES[type].prefix)
    patch({ type, number, status: type === 'FACTURE' ? inv.status : '' })
  }

  return (
    <>
      <Section title="Type de document">
        <Segmented
          label="Type de document"
          value={inv.type}
          onChange={changeType}
          options={Object.entries(DOC_TYPES).map(([value, d]) => ({ value, label: d.title }))}
        />
      </Section>

      <Section title="Références">
        <div className="grid2">
          <Field label="Numéro">
            <Text value={inv.number} onChange={(number) => patch({ number })} />
          </Field>
          <Field label="Devise">
            <Select value={inv.currency} onChange={(currency) => patch({ currency })} options={currencyOptions} />
          </Field>
          <Field label="Date d’émission">
            <Text type="date" value={inv.date} onChange={(date) => patch({ date })} />
          </Field>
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
        </div>
      </Section>

      <Section title="Remarques" desc="Affichées sous le tableau, à gauche des totaux.">
        <Area value={inv.notes} onChange={(notes) => patch({ notes })} rows={3} placeholder="Ex. : Les prix s’entendent hors frais de déplacement." />
      </Section>
    </>
  )
}
