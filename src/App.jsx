import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Eye, FilePlus2, PencilLine, Printer } from 'lucide-react'
import { DEFAULT_COMPANY, DOC_TYPES, computeReceipt, computeTotals, isItemFilled, newInvoice } from './lib/invoice.js'
import { loadCompany, saveCompany } from './lib/storage.js'
import { fmtMoney } from './lib/format.js'
import DocumentPanel from './components/DocumentPanel.jsx'
import ClientPanel from './components/ClientPanel.jsx'
import ItemsPanel from './components/ItemsPanel.jsx'
import ReceiptPanel from './components/ReceiptPanel.jsx'
import CompanyPanel from './components/CompanyPanel.jsx'
import InvoicePreview from './components/InvoicePreview.jsx'
import { Modal } from './components/ui.jsx'

const TABS = [
  { id: 'doc', label: 'Document' },
  { id: 'client', label: 'Client' },
  { id: 'items', label: 'Lignes' },
  { id: 'payment', label: 'Paiement', receiptOnly: true },
  { id: 'company', label: 'Mon entreprise' },
]

const PAGE_W = 793.7 // 210 mm à 96 ppp

function ScaledPreview({ children }) {
  const outer = useRef(null)
  const inner = useRef(null)
  const [size, setSize] = useState({ scale: 1, h: 1122 })

  useLayoutEffect(() => {
    const measure = () => {
      if (!outer.current || !inner.current) return
      const pad = window.innerWidth < 600 ? 24 : 64
      const scale = Math.min(1.15, (outer.current.clientWidth - pad) / PAGE_W)
      setSize({ scale: Math.max(scale, 0.3), h: inner.current.offsetHeight })
    }
    const ro = new ResizeObserver(measure)
    ro.observe(outer.current)
    ro.observe(inner.current)
    measure()
    return () => ro.disconnect()
  }, [])

  return (
    <div className="desk" ref={outer}>
      <div className="paper-slot" style={{ width: PAGE_W * size.scale, height: size.h * size.scale }}>
        <div className="paper-scale" ref={inner} style={{ transform: `scale(${size.scale})` }}>
          {children}
        </div>
      </div>
    </div>
  )
}

export default function App() {
  const [company, setCompany] = useState(() => loadCompany(DEFAULT_COMPANY))
  const [inv, setInv] = useState(() => newInvoice(company))
  const [tab, setTab] = useState('items')
  const [view, setView] = useState('edit')
  const [saveOk, setSaveOk] = useState(true)
  const [confirmNew, setConfirmNew] = useState(false)

  useEffect(() => { setSaveOk(saveCompany(company)) }, [company])

  const totals = useMemo(() => computeTotals(inv), [inv])
  const receipt = useMemo(() => computeReceipt(inv, totals), [inv, totals])
  const patch = (p) => setInv((v) => ({ ...v, ...p }))
  const doc = DOC_TYPES[inv.type]
  const isReceipt = inv.type === 'RECU'
  const tabs = TABS.filter((t) => !t.receiptOnly || isReceipt)
  const activeTab = tabs.some((t) => t.id === tab) ? tab : 'items'
  const dirty = Object.values(inv.client).some((v) => v.trim()) || inv.items.some(isItemFilled) || receipt.typed

  // Évite de perdre une facture en cours en fermant l'onglet par erreur.
  useEffect(() => {
    if (!dirty) return
    const warn = (e) => { e.preventDefault(); e.returnValue = '' }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  // Le titre de la page devient le nom du PDF proposé à l'impression.
  useEffect(() => {
    const title = [doc.title, inv.number, inv.client.company || inv.client.name].filter(Boolean).join(' - ')
    const before = () => { document.title = title }
    const after = () => { document.title = 'Facturier' }
    window.addEventListener('beforeprint', before)
    window.addEventListener('afterprint', after)
    return () => {
      window.removeEventListener('beforeprint', before)
      window.removeEventListener('afterprint', after)
    }
  }, [doc.title, inv.number, inv.client.company, inv.client.name])

  const startNew = () => {
    setInv(newInvoice(company))
    setConfirmNew(false)
    setTab('client')
    setView('edit')
  }

  const appStyle = { '--ui-accent': company.accent }

  return (
    <div className="app" style={appStyle}>
      <header className="topbar">
        <div className="brand">
          {company.logo && <img src={company.logo} alt="" className="brand__logo" />}
          <div className="brand__text">
            <strong>Facturier</strong>
            <span>{company.name}</span>
          </div>
        </div>

        <div className="switch" role="tablist" aria-label="Affichage">
          <button type="button" role="tab" aria-selected={view === 'edit'} onClick={() => setView('edit')}>
            <PencilLine size={16} /> Saisie
          </button>
          <button type="button" role="tab" aria-selected={view === 'preview'} onClick={() => setView('preview')}>
            <Eye size={16} /> Aperçu
          </button>
        </div>

        <div className="topbar__total" aria-live="polite">
          <span>{doc.title} {inv.number}</span>
          <b>{fmtMoney(isReceipt ? receipt.amount : totals.total, inv.currency)}</b>
        </div>

        <div className="topbar__actions">
          <button type="button" className="btn" onClick={() => (dirty ? setConfirmNew(true) : startNew())}>
            <FilePlus2 size={17} /> <span className="hide-sm">Nouvelle facture</span>
          </button>
          <button type="button" className="btn btn--primary" onClick={() => window.print()}>
            <Printer size={17} /> <span>Imprimer<span className="hide-sm"> ou PDF</span></span>
          </button>
        </div>
      </header>

      <main className={`workspace workspace--${view}`}>
        <aside className="editor">
          <nav className={`tabs${tabs.length > 4 ? ' tabs--many' : ''}`} role="tablist" aria-label="Sections">
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={activeTab === t.id}
                className="tab"
                onClick={() => setTab(t.id)}
              >
                {t.label}
                {t.id === 'items' && <span className="tab__count">{inv.items.filter(isItemFilled).length}</span>}
              </button>
            ))}
          </nav>
          <div className="panel" key={activeTab}>
            {activeTab === 'doc' && <DocumentPanel inv={inv} patch={patch} />}
            {activeTab === 'client' && <ClientPanel inv={inv} patch={patch} />}
            {activeTab === 'items' && <ItemsPanel inv={inv} patch={patch} totals={totals} />}
            {activeTab === 'payment' && <ReceiptPanel inv={inv} patch={patch} totals={totals} receipt={receipt} />}
            {activeTab === 'company' && <CompanyPanel company={company} setCompany={setCompany} saveOk={saveOk} />}
          </div>
        </aside>

        <ScaledPreview>
          <InvoicePreview inv={inv} company={company} totals={totals} receipt={receipt} />
        </ScaledPreview>
      </main>

      <Modal
        open={confirmNew}
        title="Commencer une nouvelle facture ?"
        onClose={() => setConfirmNew(false)}
        actions={(
          <>
            <button type="button" className="btn" onClick={() => setConfirmNew(false)}>Continuer celle-ci</button>
            <button type="button" className="btn btn--primary" onClick={startNew}>Nouvelle facture</button>
          </>
        )}
      >
        La facture en cours n’est pas enregistrée : client et lignes seront effacés. Imprimez-la ou enregistrez-la en PDF avant si besoin. Vos informations d’entreprise sont conservées.
      </Modal>
    </div>
  )
}
