import { useRef, useState } from 'react'
import { Check, Download, ImagePlus, Upload, X } from 'lucide-react'
import { CURRENCIES } from '../lib/format.js'
import { ACCENTS, DEFAULT_COMPANY, PAYMENT_PRESETS } from '../lib/invoice.js'
import { imageFileToDataURL } from '../lib/storage.js'
import { Amount, Area, Field, Group, Section, Segmented, Select, Text, Toggle } from './ui.jsx'

const currencyOptions = Object.entries(CURRENCIES).map(([value, c]) => ({ value, label: c.label }))

function ImagePicker({ label, value, onChange, max, hint, wide }) {
  const input = useRef(null)
  const [error, setError] = useState('')
  const pick = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      setError('')
      onChange(await imageFileToDataURL(file, max))
    } catch (err) {
      setError(err.message)
    }
  }
  return (
    <Group label={label} wide={wide}>
      <div className="picker">
        <div className={`picker__preview${value ? '' : ' picker__preview--empty'}${wide ? ' picker__preview--wide' : ''}`}>
          {value ? <img src={value} alt="" /> : <ImagePlus size={22} aria-hidden="true" />}
        </div>
        <div className="picker__actions">
          <button type="button" className="btn btn--sm" onClick={() => input.current?.click()}>
            {value ? 'Remplacer' : 'Choisir une image'}
          </button>
          {value && (
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => onChange(null)}>
              <X size={15} /> Retirer
            </button>
          )}
          {hint && <span className="field__hint">{hint}</span>}
          {error && <span className="field__error">{error}</span>}
        </div>
        <input ref={input} type="file" accept="image/*" hidden onChange={pick} />
      </div>
    </Group>
  )
}

export default function CompanyPanel({ company, setCompany, saveOk }) {
  const importRef = useRef(null)
  const [importMsg, setImportMsg] = useState('')
  const set = (k) => (v) => setCompany((c) => ({ ...c, [k]: v }))

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(company, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'facturier-entreprise.json'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }
  const importJson = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      const data = JSON.parse(await file.text())
      if (typeof data !== 'object' || data === null) throw new Error()
      setCompany({ ...DEFAULT_COMPANY, ...data })
      setImportMsg('Informations importées.')
    } catch {
      setImportMsg('Ce fichier n’est pas un export du Facturier.')
    }
  }

  return (
    <>
      <div className={`savebar${saveOk ? '' : ' savebar--error'}`} role="status">
        {saveOk ? <><Check size={15} /> Enregistré automatiquement dans ce navigateur</> : 'Enregistrement impossible : stockage du navigateur plein ou désactivé. Essayez une image plus légère.'}
      </div>

      <Section title="Identité">
        <div className="grid2">
          <ImagePicker label="Logo" value={company.logo} onChange={set('logo')} max={360} wide />
          <Field label="Nom de l’entreprise" wide>
            <Text value={company.name} onChange={set('name')} />
          </Field>
          <Field label="Slogan ou activité" wide>
            <Text value={company.tagline} onChange={set('tagline')} placeholder="Ex. : Conseil, intégration Odoo et formation" />
          </Field>
        </div>
      </Section>

      <Section title="Coordonnées">
        <div className="grid2">
          <Field label="Adresse" wide>
            <Text value={company.address} onChange={set('address')} placeholder="Quartier, commune, immeuble" />
          </Field>
          <Field label="Ville et pays">
            <Text value={company.city} onChange={set('city')} />
          </Field>
          <Field label="Téléphone">
            <Text value={company.phone} onChange={set('phone')} inputMode="tel" placeholder="+224 6xx xx xx xx" />
          </Field>
          <Field label="E-mail">
            <Text value={company.email} onChange={set('email')} type="email" />
          </Field>
          <Field label="Site web">
            <Text value={company.website} onChange={set('website')} placeholder="www.exemple.com" />
          </Field>
        </div>
      </Section>

      <Section title="Mentions légales">
        <div className="grid2">
          <Field label="RCCM">
            <Text value={company.rccm} onChange={set('rccm')} placeholder="GN.TCC.2025.B.xxxxx" />
          </Field>
          <Field label="NIF">
            <Text value={company.nif} onChange={set('nif')} />
          </Field>
        </div>
      </Section>

      <Section title="Règlement" desc="Affiché dans le bloc « Règlement » de la facture. Laissez vide ce que vous n’utilisez pas.">
        <div className="grid2">
          <Field label="Banque">
            <Text value={company.bank} onChange={set('bank')} placeholder="Nom de la banque" />
          </Field>
          <Field label="Mobile Money">
            <Text value={company.mobileMoney} onChange={set('mobileMoney')} placeholder="Orange Money : 6xx…" />
          </Field>
          <Field label="Numéro de compte ou RIB" wide>
            <Text value={company.account} onChange={set('account')} />
          </Field>
        </div>
      </Section>

      <Section title="Signature">
        <div className="grid2">
          <Field label="Signataire">
            <Text value={company.signatory} onChange={set('signatory')} placeholder="Nom et prénom" />
          </Field>
          <Field label="Fonction">
            <Text value={company.signatoryRole} onChange={set('signatoryRole')} placeholder="Ex. : Directeur général" />
          </Field>
          <ImagePicker
            label="Cachet ou signature scannée"
            value={company.stamp}
            onChange={set('stamp')}
            max={420}
            hint="PNG à fond transparent de préférence."
            wide
          />
        </div>
      </Section>

      <Section title="Bas de page">
        <div className="grid2">
          <Field label="Message de remerciement" wide>
            <Text value={company.thanks} onChange={set('thanks')} />
          </Field>
          <Field label="Texte du pied de page" wide>
            <Area
              value={company.footer}
              onChange={set('footer')}
              rows={2}
              placeholder="Ex. : Pour toute question sur cette facture, contactez-nous par téléphone ou par e-mail."
            />
          </Field>
        </div>
      </Section>

      <Section title="Valeurs par défaut" desc="Utilisées à chaque nouvelle facture.">
        <div className="grid2">
          <Field label="Devise">
            <Select value={company.currency} onChange={set('currency')} options={currencyOptions} />
          </Field>
          <Group label="TVA">
            <div className="combo">
              <Toggle checked={company.taxEnabled} onChange={set('taxEnabled')}>
                <span className="sr-only">Appliquer la TVA par défaut</span>
              </Toggle>
              <div className="suffix">
                <Amount value={String(company.taxRate ?? '')} onChange={set('taxRate')} aria-label="Taux de TVA par défaut" />
                <span>%</span>
              </div>
            </div>
          </Group>
          <Field label="Délai de paiement" wide>
            <Select
              value={String(company.termsDays)}
              onChange={(v) => {
                const p = PAYMENT_PRESETS.find((x) => String(x.days) === v)
                setCompany((c) => ({ ...c, termsDays: p.days, terms: p.terms }))
              }}
              options={PAYMENT_PRESETS.map((p) => ({ value: String(p.days), label: p.terms }))}
            />
          </Field>
          <Field label="Remarques par défaut" wide>
            <Area value={company.notes} onChange={set('notes')} rows={2} placeholder="Facultatif" />
          </Field>
        </div>
      </Section>

      <Section title="Apparence">
        <div className="grid2">
          <Group label="Couleur" wide>
            <div className="swatches">
              {ACCENTS.map((a) => (
                <button
                  key={a.value}
                  type="button"
                  className="swatch"
                  style={{ '--c': a.value }}
                  aria-label={a.name}
                  aria-pressed={company.accent.toLowerCase() === a.value.toLowerCase()}
                  title={a.name}
                  onClick={() => set('accent')(a.value)}
                />
              ))}
              <label className="swatch swatch--custom" title="Couleur personnalisée">
                <span className="sr-only">Couleur personnalisée</span>
                <input type="color" value={company.accent} onChange={(e) => set('accent')(e.target.value)} />
              </label>
            </div>
          </Group>
          <Group label="En-tête" wide>
            <Segmented
              label="Style d’en-tête"
              value={company.headerStyle}
              onChange={set('headerStyle')}
              options={[
                { value: 'band', label: 'Bandeau de couleur' },
                { value: 'light', label: 'Épuré (moins d’encre)' },
              ]}
            />
          </Group>
        </div>
      </Section>

      <Section title="Sauvegarde" desc="Pour retrouver vos informations sur un autre ordinateur ou un autre navigateur.">
        <div className="row-btns">
          <button type="button" className="btn btn--sm" onClick={exportJson}><Download size={15} /> Exporter</button>
          <button type="button" className="btn btn--sm" onClick={() => importRef.current?.click()}><Upload size={15} /> Importer</button>
          <input ref={importRef} type="file" accept="application/json,.json" hidden onChange={importJson} />
        </div>
        {importMsg && <p className="field__hint mt">{importMsg}</p>}
      </Section>
    </>
  )
}
