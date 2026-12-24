import { Field, Section, Text, Toggle } from './ui.jsx'

export default function ClientPanel({ inv, patch }) {
  const c = inv.client
  const s = inv.shipTo
  const setClient = (k) => (v) => patch({ client: { ...c, [k]: v } })
  const setShip = (k) => (v) => patch({ shipTo: { ...s, [k]: v } })

  return (
    <>
      <Section title="Client" desc="Ces informations ne sont pas enregistrées : elles disparaissent à la prochaine facture.">
        <div className="grid2">
          <Field label="Entreprise" wide>
            <Text value={c.company} onChange={setClient('company')} placeholder="Ex. : Société Minière de Boké" />
          </Field>
          <Field label="Contact">
            <Text value={c.name} onChange={setClient('name')} placeholder="Nom et prénom" />
          </Field>
          <Field label="RCCM du client">
            <Text value={c.rccm} onChange={setClient('rccm')} placeholder="Facultatif" />
          </Field>
          <Field label="NIF du client">
            <Text value={c.nif} onChange={setClient('nif')} placeholder="Facultatif" />
          </Field>
          <Field label="Clé TVA du client">
            <Text value={c.tvaKey} onChange={setClient('tvaKey')} placeholder="Facultatif" />
          </Field>
          <Field label="Adresse" wide>
            <Text value={c.address} onChange={setClient('address')} placeholder="Quartier, rue, immeuble" />
          </Field>
          <Field label="Ville et pays">
            <Text value={c.city} onChange={setClient('city')} placeholder="Conakry, Guinée" />
          </Field>
          <Field label="Téléphone">
            <Text value={c.phone} onChange={setClient('phone')} inputMode="tel" placeholder="+224 6xx xx xx xx" />
          </Field>
          <Field label="E-mail" wide>
            <Text value={c.email} onChange={setClient('email')} type="email" placeholder="contact@client.com" />
          </Field>
        </div>
      </Section>

      {inv.type !== 'RECU' && (
        <Section title="Livraison">
          <Toggle checked={s.enabled} onChange={setShip('enabled')}>Livrer à une autre adresse</Toggle>
          {s.enabled && (
            <div className="grid2 mt">
              <Field label="Destinataire" wide>
                <Text value={s.name} onChange={setShip('name')} placeholder="Nom ou service" />
              </Field>
              <Field label="Adresse" wide>
                <Text value={s.address} onChange={setShip('address')} />
              </Field>
              <Field label="Ville et pays">
                <Text value={s.city} onChange={setShip('city')} />
              </Field>
              <Field label="Téléphone">
                <Text value={s.phone} onChange={setShip('phone')} inputMode="tel" />
              </Field>
            </div>
          )}
        </Section>
      )}
    </>
  )
}
