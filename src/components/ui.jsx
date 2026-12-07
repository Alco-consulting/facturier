import { useId } from 'react'
import { prettifyInput } from '../lib/format.js'

export function Field({ label, hint, wide, children }) {
  return (
    <label className={`field${wide ? ' field--wide' : ''}`}>
      <span className="field__label">{label}</span>
      {children}
      {hint && <span className="field__hint">{hint}</span>}
    </label>
  )
}

/** Pour les contrôles qui ne sont pas des champs (boutons segmentés, interrupteurs…). */
export function Group({ label, wide, children }) {
  return (
    <div className={`field${wide ? ' field--wide' : ''}`} role="group" aria-label={label}>
      <span className="field__label">{label}</span>
      {children}
    </div>
  )
}

export function Text({ value, onChange, ...rest }) {
  return <input className="input" value={value ?? ''} onChange={(e) => onChange(e.target.value)} {...rest} />
}

export function Area({ value, onChange, rows = 3, ...rest }) {
  return <textarea className="input" rows={rows} value={value ?? ''} onChange={(e) => onChange(e.target.value)} {...rest} />
}

export function Amount({ value, onChange, ...rest }) {
  return (
    <input
      className="input input--num"
      inputMode="decimal"
      value={value ?? ''}
      onChange={(e) => onChange(e.target.value)}
      onBlur={(e) => onChange(prettifyInput(e.target.value))}
      {...rest}
    />
  )
}

export function Select({ value, onChange, options }) {
  return (
    <select className="input" value={value} onChange={(e) => onChange(e.target.value)}>
      {options.map((o) => (
        <option key={o.value} value={o.value}>{o.label}</option>
      ))}
    </select>
  )
}

export function Segmented({ value, onChange, options, label }) {
  return (
    <div className="seg" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          className="seg__btn"
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function Toggle({ checked, onChange, children }) {
  const id = useId()
  return (
    <div className="toggle">
      <input id={id} type="checkbox" className="toggle__input" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <label htmlFor={id} className="toggle__label">
        <span className="toggle__track" aria-hidden="true"><span className="toggle__thumb" /></span>
        {children}
      </label>
    </div>
  )
}

export function Section({ title, desc, children, aside }) {
  return (
    <section className="section">
      <div className="section__head">
        <h2 className="section__title">{title}</h2>
        {aside}
      </div>
      {desc && <p className="section__desc">{desc}</p>}
      {children}
    </section>
  )
}

export function Modal({ open, title, children, onClose, actions }) {
  if (!open) return null
  return (
    <div className="modal" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal__box" role="dialog" aria-modal="true" aria-label={title}>
        <h2 className="modal__title">{title}</h2>
        <div className="modal__body">{children}</div>
        <div className="modal__actions">{actions}</div>
      </div>
    </div>
  )
}
