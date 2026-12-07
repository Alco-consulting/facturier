import { useState } from 'react'
import { ArrowDown, ArrowUp, Copy, Plus, Sparkles, Trash2 } from 'lucide-react'
import { fmtMoney, parseNum } from '../lib/format.js'
import { SAMPLE_ITEMS, isItemFilled, newItem, uid } from '../lib/invoice.js'
import { Amount, Area, Field, Group, Section, Segmented, Text, Toggle } from './ui.jsx'

function ItemRow({ item, index, count, amount, currency, update, remove, duplicate, move, onEnter, autoFocus }) {
  const [showDetails, setShowDetails] = useState(item.details.trim() !== '')
  const set = (k) => (v) => update({ [k]: v })
  const enter = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      onEnter()
    }
  }

  return (
    <li className="item">
      <div className="item__top">
        <span className="item__idx" aria-hidden="true">{index + 1}</span>
        <input
          className="input item__desc"
          value={item.description}
          onChange={(e) => set('description')(e.target.value)}
          placeholder="Désignation du produit ou service"
          aria-label={`Désignation, ligne ${index + 1}`}
          autoFocus={autoFocus}
          onKeyDown={enter}
        />
      </div>

      {showDetails ? (
        <Area value={item.details} onChange={set('details')} rows={2} placeholder="Détail affiché sous la désignation" aria-label="Détail" />
      ) : (
        <button type="button" className="link-btn" onClick={() => setShowDetails(true)}>Ajouter un détail</button>
      )}

      <div className="item__grid">
        <Field label="Quantité">
          <Amount value={item.qty} onChange={set('qty')} onKeyDown={enter} />
        </Field>
        <Field label="Unité">
          <Text value={item.unit} onChange={set('unit')} placeholder="jours, pcs…" onKeyDown={enter} />
        </Field>
        <Field label="Prix unitaire">
          <Amount value={item.price} onChange={set('price')} placeholder="0" onKeyDown={enter} />
        </Field>
      </div>

      <div className="item__foot">
        <div className="item__actions">
          <button type="button" className="icon-btn" onClick={() => move(-1)} disabled={index === 0} aria-label="Monter la ligne" title="Monter">
            <ArrowUp size={16} />
          </button>
          <button type="button" className="icon-btn" onClick={() => move(1)} disabled={index === count - 1} aria-label="Descendre la ligne" title="Descendre">
            <ArrowDown size={16} />
          </button>
          <button type="button" className="icon-btn" onClick={duplicate} aria-label="Dupliquer la ligne" title="Dupliquer">
            <Copy size={16} />
          </button>
          <button type="button" className="icon-btn icon-btn--danger" onClick={remove} aria-label="Supprimer la ligne" title="Supprimer">
            <Trash2 size={16} />
          </button>
        </div>
        <span className="item__amount">{fmtMoney(amount, currency)}</span>
      </div>
    </li>
  )
}

export default function ItemsPanel({ inv, patch, totals }) {
  const [focusId, setFocusId] = useState(null)
  const items = inv.items
  const setItems = (next) => patch({ items: next })
  const hasContent = items.some(isItemFilled)

  const add = (afterIndex = items.length - 1) => {
    const it = newItem()
    const next = [...items]
    next.splice(afterIndex + 1, 0, it)
    setItems(next)
    setFocusId(it.id)
  }
  const update = (id, p) => setItems(items.map((it) => (it.id === id ? { ...it, ...p } : it)))
  const remove = (id) => setItems(items.length === 1 ? [newItem()] : items.filter((it) => it.id !== id))
  const duplicate = (index) => {
    const copy = { ...items[index], id: uid() }
    const next = [...items]
    next.splice(index + 1, 0, copy)
    setItems(next)
  }
  const move = (index, dir) => {
    const j = index + dir
    if (j < 0 || j >= items.length) return
    const next = [...items]
    ;[next[index], next[j]] = [next[j], next[index]]
    setItems(next)
  }

  const cur = inv.currency

  return (
    <>
      <Section
        title="Produits et services"
        desc="Entrée dans une ligne ajoute la suivante."
        aside={!hasContent && (
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => setItems(SAMPLE_ITEMS())}>
            <Sparkles size={15} /> Exemple
          </button>
        )}
      >
        <ol className="items">
          {items.map((it, i) => (
            <ItemRow
              key={it.id}
              item={it}
              index={i}
              count={items.length}
              amount={totals.lines[i]}
              currency={cur}
              autoFocus={focusId === it.id}
              update={(p) => update(it.id, p)}
              remove={() => remove(it.id)}
              duplicate={() => duplicate(i)}
              move={(d) => move(i, d)}
              onEnter={() => add(i)}
            />
          ))}
        </ol>
        <button type="button" className="btn btn--dashed" onClick={() => add()}>
          <Plus size={17} /> Ajouter une ligne
        </button>
      </Section>

      <Section title="Remise, taxe et frais">
        <div className="grid2">
          <Group label="Remise">
            <div className="combo">
              <Segmented
                label="Type de remise"
                value={inv.discountType}
                onChange={(discountType) => patch({ discountType })}
                options={[{ value: 'percent', label: '%' }, { value: 'amount', label: cur }]}
              />
              <Amount value={inv.discount} onChange={(discount) => patch({ discount })} placeholder="0" aria-label="Valeur de la remise" />
            </div>
          </Group>
          <Group label="TVA">
            <div className="combo">
              <Toggle checked={inv.taxEnabled} onChange={(taxEnabled) => patch({ taxEnabled })}>
                <span className="sr-only">Appliquer la TVA</span>
              </Toggle>
              <div className="suffix">
                <Amount
                  value={inv.taxRate}
                  onChange={(taxRate) => patch({ taxRate })}
                  disabled={!inv.taxEnabled}
                  aria-label="Taux de TVA"
                />
                <span>%</span>
              </div>
            </div>
          </Group>
          <Field label="Libellé des frais">
            <Text value={inv.feesLabel} onChange={(feesLabel) => patch({ feesLabel })} />
          </Field>
          <Field label="Montant des frais">
            <Amount value={inv.fees} onChange={(fees) => patch({ fees })} placeholder="0" />
          </Field>
          <Field label="Acompte déjà versé" wide hint={parseNum(inv.deposit) ? 'Le reste à payer apparaît sous le total.' : undefined}>
            <Amount value={inv.deposit} onChange={(deposit) => patch({ deposit })} placeholder="0" />
          </Field>
        </div>
      </Section>

      <div className="sum">
        <div><span>Sous-total</span><b>{fmtMoney(totals.subtotal, cur)}</b></div>
        {totals.tax > 0 && <div><span>TVA {inv.taxRate} %</span><b>{fmtMoney(totals.tax, cur)}</b></div>}
        <div className="sum__total"><span>Total</span><b>{fmtMoney(totals.total, cur)}</b></div>
        {totals.deposit > 0 && <div><span>Reste à payer</span><b>{fmtMoney(totals.due, cur)}</b></div>}
      </div>
    </>
  )
}
