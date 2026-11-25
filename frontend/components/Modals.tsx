import { useState, useEffect, FormEvent, ChangeEvent, CSSProperties } from 'react'
import Icon, { IconName } from './Icon'
import BankCard from './BankCard'
import { ActivityLogo, Persona } from './Brand'
import { Modal, Segmented, Status } from './ui'
import { useApp } from '@/components/providers/AppProvider'
import { money, stamp, uid } from '../lib/format'
import { saveFile } from '../lib/csv'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

interface FinanceAccount {
  id: number
  name: string
  account_type: string
  balance: number
  currency: string
  bank_name?: string
  account_number?: string
  is_active: boolean
}

const QUICK = [50, 100, 250, 500, 1000]
const QUICK_IDR = [50000, 100000, 250000, 500000, 1000000]
const formatAmount = (amount: string) => {
  const [whole, fraction] = amount.split('.')
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  return fraction === undefined ? grouped : `${grouped},${fraction}`
}
const parseAmount = (display: string) => {
  const normalized = display.replace(/\./g, '').replace(',', '.')
  return /^\d*\.?\d*$/.test(normalized) ? normalized : ''
}

interface SuccessProps {
  title: string
  body: string
  onDone: () => void
}

function Success({ title, body, onDone }: SuccessProps) {
  return (
    <div className="success">
      <svg viewBox="0 0 80 80" className="success-mark" aria-hidden="true">
        <circle cx="40" cy="40" r="34" />
        <path d="m26 41 9.5 9.5L55 31" />
      </svg>
      <h4>{title}</h4>
      <p>{body}</p>
      <button type="button" className="btn solid lg block" onClick={onDone}>
        Done
      </button>
    </div>
  )
}

interface MoneyFormInitial {
  to?: string
  from?: string
  amount?: number
}

interface MoneyFormProps {
  mode: 'send' | 'request'
  initial?: MoneyFormInitial
  onClose: () => void
}

interface Contact {
  id: string
  name: string
  hue?: number
  fav?: boolean
}

function MoneyForm({ mode, initial, onClose }: MoneyFormProps) {
  const { contacts, balance, sendMoney, requestMoney, toast, refreshFinanceData } = useApp()
  const [accounts, setAccounts] = useState<FinanceAccount[]>([])
  const [who, setWho] = useState(initial?.to ?? initial?.from ?? '')
  const [sourceId, setSourceId] = useState('')
  const [amount, setAmount] = useState(initial?.amount ? String(initial.amount) : '')
  const [note, setNote] = useState('')
  const [done, setDone] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const value = Number(amount)
  const source = accounts.find((account) => String(account.id) === sourceId)
  const destination = accounts.find((account) => String(account.id) === who && account.id !== source?.id)
  const tooMuch = mode === 'send' && value > Number(source?.balance ?? 0)
  const valid = mode === 'send' ? Boolean(source && destination && Number.isInteger(value) && value > 0 && !tooMuch) : Boolean(who.trim() && value > 0)

  useEffect(() => {
    if (mode !== 'send') return
    fetch(`${API_BASE_URL}/api/finance/accounts`)
      .then(r => r.json())
      .then((rows) => {
        const idrAccounts = rows.data.filter((account: any) => account.currency.trim().toUpperCase() === 'IDR')
        setAccounts(idrAccounts)
        setSourceId(String(idrAccounts[0]?.id ?? ''))
      }).catch(() => setError('Could not load bank accounts.'))
  }, [mode])

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!valid) return
    if (mode === 'send') {
      setLoading(true)
      setError('')
      try {
        await fetch(`${API_BASE_URL}/api/finance/transfers`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ account_id: Number(sourceId), destination_account_id: Number(who), amount: value, note })
        }).then(r => r.json()).then(res => {
          if (!res.success) throw new Error(res.error || 'Failed to record transfer')
        })
        await refreshFinanceData()
        setDone(true)
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to record transfer.'
        setError(message)
        toast('Transfer failed', message, { icon: 'alert' })
      } finally {
        setLoading(false)
      }
      return
    }
    requestMoney({ from: who.trim(), amount: value, note })
    setDone(true)
  }

  if (done)
    return (
      <Success
        title={mode === 'send' ? 'Money sent' : 'Request sent'}
        body={mode === 'send' ? `${money(value, 'Rp', 0)} was transferred to ${accounts.find((account) => String(account.id) === who)?.name || 'the selected account'}.` : `${who} will be asked to pay ${money(value)}.`}
        onDone={onClose}
      />
    )

  const favs = (contacts as Contact[]).filter((c) => c.fav)
  return (
    <form onSubmit={submit} className="form">
      {mode === 'send' ? (
        <>
          <label className="field">
            <span>Send from</span>
            <select value={sourceId} onChange={(e) => setSourceId(e.target.value)} disabled={!accounts.length}>
              {!accounts.length ? <option value="">No IDR accounts available</option> : null}
              {accounts.map((account) => (
                <option key={account.id} value={account.id}>{account.name} · {account.account_number || 'Account'} · {money(Number(account.balance), 'Rp', 0)}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Send to</span>
            <select value={who} onChange={(e) => setWho(e.target.value)} disabled={!accounts.length}>
              <option value="">{accounts.length ? 'Select destination bank' : 'No IDR accounts available'}</option>
              {accounts.map((account) => (
                <option key={account.id} value={account.id}>{account.name} · {account.account_number || 'Account'} · {money(Number(account.balance), 'Rp', 0)}</option>
              ))}
            </select>
          </label>
          {!accounts.length && !error ? <small>No active IDR bank accounts are available.</small> : null}
        </>
      ) : (
        <div className="field">
          <span>Request from</span>
          <div className="quick-people">
            {favs.map((c) => (
              <button key={c.id} type="button" className={`qp ${who === c.name ? 'on' : ''}`} onClick={() => setWho(c.name)}>
                <Persona name={c.name} hue={c.hue} size={38} />
                <small>{c.name.split(' ')[0]}</small>
              </button>
            ))}
          </div>
          <input list="contact-names" value={who} onChange={(e: ChangeEvent<HTMLInputElement>) => setWho(e.target.value)} placeholder="Name, @handle or IBAN" />
          <datalist id="contact-names">
            {(contacts as Contact[]).map((c) => <option key={c.id} value={c.name} />)}
          </datalist>
        </div>
      )}
      <label className="field">
        <span>Amount</span>
        <div className={`amount-input ${tooMuch ? 'bad' : ''}`}>
          <b>{mode === 'send' ? 'Rp' : '$'}</b>
          <input inputMode="numeric" value={formatAmount(amount)} onChange={(e: ChangeEvent<HTMLInputElement>) => setAmount(parseAmount(e.target.value))} placeholder="0" />
          <em>{mode === 'send' ? 'IDR' : 'USD'}</em>
        </div>
        {tooMuch ? <small className="err">That is more than the selected bank balance.</small> : mode === 'send' ? <small>Available balance {money(Number(source?.balance ?? 0), 'Rp', 0)}</small> : <small>Available balance {money(balance)}</small>}
      </label>
      <div className="chips">
        {(mode === 'send' ? QUICK_IDR : QUICK).map((q) => (
          <button key={q} type="button" className={`chip ${value === q ? 'on' : ''}`} onClick={() => setAmount(String(q))}>
            {mode === 'send' ? 'Rp' : '$'}{q.toLocaleString('en-US')}
          </button>
        ))}
      </div>
      <label className="field">
        <span>Note (optional)</span>
        <input value={note} onChange={(e: ChangeEvent<HTMLInputElement>) => setNote(e.target.value)} placeholder="What's it for?" />
      </label>
      {error ? <small className="err">{error}</small> : null}
      <button type="submit" className="btn solid lg block" disabled={!valid || loading}>
        <Icon name={mode === 'send' ? 'transfer' : 'arrowDown'} size={19} />
        {mode === 'send' ? `Send ${value > 0 ? money(value, 'Rp', 0) : ''}` : `Request ${value > 0 ? money(value) : ''}`}
      </button>
    </form>
  )
}

interface TransferModalProps {
  open: boolean
  payload?: MoneyFormInitial
  onClose: () => void
}

export function TransferModal({ open, payload, onClose }: TransferModalProps) {
  return (
    <Modal open={open} onClose={onClose} title="Transfer money" sub="Instant between Vertix accounts, 1–2 days to other banks.">
      {open ? <MoneyForm key={JSON.stringify(payload)} mode="send" initial={payload} onClose={onClose} /> : null}
    </Modal>
  )
}

const TRANSACTION_CATEGORIES = {
  income: ['Salary', 'Personal fund', 'Business', 'Investment', 'Other'],
  expense: ['Shopping', 'Rent', 'Utility', 'Food', 'Transport', 'Healthcare', 'Entertainment', 'Other'],
} as const

interface RequestModalProps {
  open: boolean
  payload?: MoneyFormInitial
  onClose: () => void
}

function TransactionForm({ onClose }: { onClose: () => void }) {
  const { toast, refreshFinanceData } = useApp()
  const [accounts, setAccounts] = useState<FinanceAccount[]>([])
  const [accountId, setAccountId] = useState('')
  const [transactionType, setTransactionType] = useState<'income' | 'expense'>('income')
  const [category, setCategory] = useState<string>(TRANSACTION_CATEGORIES.income[0])
  const [amount, setAmount] = useState('')
  const [note, setNote] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  const value = Number(amount)
  const selectedAccount = accounts.find((account) => String(account.id) === accountId)
  const categories = TRANSACTION_CATEGORIES[transactionType]
  const tooMuch = transactionType === 'expense' && value > Number(selectedAccount?.balance ?? 0)
  const valid = Boolean(selectedAccount && value > 0 && Number.isInteger(value) && !tooMuch && category)

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/finance/accounts`)
      .then(r => r.json())
      .then((rows) => {
        const idrAccounts = rows.data.filter((account: any) => account.currency.trim().toUpperCase() === 'IDR')
        setAccounts(idrAccounts)
        setAccountId(String(idrAccounts[0]?.id ?? ''))
      }).catch(() => setError('Could not load accounts.'))
  }, [])

  const changeType = (type: 'income' | 'expense') => {
    setTransactionType(type)
    setCategory(TRANSACTION_CATEGORIES[type][0])
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!valid || !selectedAccount) return
    setLoading(true)
    setError('')
    try {
      await fetch(`${API_BASE_URL}/api/finance/transactions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          account_id: selectedAccount.id,
          transaction_type: transactionType,
          amount: value,
          category,
          note,
        })
      }).then(r => r.json()).then(res => {
        if (!res.success) throw new Error(res.error || 'Failed to record transaction')
      })
      await refreshFinanceData()
      setDone(true)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to record transaction.'
      setError(message)
      toast('Transaction failed', message, { icon: 'alert' })
    } finally {
      setLoading(false)
    }
  }

  if (done) return <Success title="Transaction recorded" body={`${category} · ${money(value, 'Rp', 0)}`} onDone={onClose} />

  return (
    <form onSubmit={submit} className="form">
      <label className="field">
        <span>Account</span>
        <select value={accountId} onChange={(event) => setAccountId(event.target.value)} disabled={!accounts.length}>
          {!accounts.length ? <option value="">No IDR accounts available</option> : null}
          {accounts.map((account) => <option key={account.id} value={account.id}>{account.name} · {account.account_number || 'Account'} · {money(Number(account.balance), 'Rp', 0)}</option>)}
        </select>
      </label>
      <div className="field">
        <span>Transaction type</span>
        <Segmented items={['Income', 'Outcome']} value={transactionType === 'income' ? 'Income' : 'Outcome'} onChange={(value: string) => changeType(value === 'Income' ? 'income' : 'expense')} />
      </div>
      <label className="field">
        <span>Category</span>
        <select value={category} onChange={(event) => setCategory(event.target.value)}>
          {categories.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
      </label>
      <label className="field">
        <span>Amount</span>
        <div className={`amount-input ${tooMuch ? 'bad' : ''}`}>
          <b>Rp</b>
          <input inputMode="numeric" value={formatAmount(amount)} onChange={(event) => setAmount(parseAmount(event.target.value).replace(/\./g, ''))} placeholder="0" />
          <em>IDR</em>
        </div>
        {tooMuch ? <small className="err">That is more than the selected account balance.</small> : null}
      </label>
      <label className="field">
        <span>Note (optional)</span>
        <input value={note} onChange={(event) => setNote(event.target.value)} placeholder="Add a note" />
      </label>
      {error ? <small className="err">{error}</small> : null}
      <button type="submit" className="btn solid lg block" disabled={!valid || loading}>
        <Icon name={transactionType === 'income' ? 'arrowDown' : 'transfer'} size={19} />
        {transactionType === 'income' ? 'Record income' : 'Record outcome'}
      </button>
    </form>
  )
}

export function TransactionModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal open={open} onClose={onClose} title="Record transaction" sub="Add income or an expense to an IDR account.">
      {open ? <TransactionForm onClose={onClose} /> : null}
    </Modal>
  )
}

export function RequestModal({ open, payload, onClose }: RequestModalProps) {
  return (
    <Modal open={open} onClose={onClose} title="Request money" sub="We'll send them a secure link to pay you.">
      {open ? <MoneyForm key={JSON.stringify(payload)} mode="request" initial={payload} onClose={onClose} /> : null}
    </Modal>
  )
}

const SKINS = [
  { key: 'onyx', label: 'Onyx' },
  { key: 'ember', label: 'Ember' },
  { key: 'ocean', label: 'Ocean' },
  { key: 'forest', label: 'Forest' },
  { key: 'violet', label: 'Violet' },
] as const

const randomDigits = (n: number): string => Array.from({ length: n }, () => Math.floor(Math.random() * 10)).join('')

interface User {
  name: string
  email: string
}

interface CardPreview {
  id: string
  skin: string
  holder: string
  number: string
  exp: string
  cvv: string
  status: string
  frozen: boolean
}

interface AddCardFormProps {
  onClose: () => void
}

function AddCardForm({ onClose }: AddCardFormProps) {
  const { user, setCards, toast } = useApp()
  const [skin, setSkin] = useState('ocean')
  const [kind, setKind] = useState<'Virtual' | 'Physical'>('Virtual')
  const [holder, setHolder] = useState((user as User).name)
  const [accountNumber, setAccountNumber] = useState('')
  const [loading, setLoading] = useState(false)
  const [draft] = useState(() => ({
    cvv: randomDigits(3),
  }))
  const preview: CardPreview = {
    id: 'preview',
    skin,
    holder,
    number: accountNumber || '•••• •••• •••• ••••',
    exp: '10/31',
    cvv: draft.cvv,
    status: 'Active',
    frozen: false,
  }
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    try {
      const response = await fetch(`${API_BASE_URL}/api/finance/accounts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: holder,
          account_type: 'credit_card',
          balance: 0,
          bank_name: kind === 'Virtual' ? 'Virtual Card' : 'Physical Card',
          account_number: accountNumber,
          color: skin,
          description: JSON.stringify({
            skin,
            kind,
            cvv: draft.cvv,
            exp: '10/31',
            controls: { online: true, contactless: kind === 'Physical', atm: kind === 'Physical', abroad: false }
          }),
        })
      })
      const account = await response.json()
      if (!account.success) throw new Error(account.error || 'Failed to create card')

      setCards((c: any) => [
        ...c,
        {
          id: account.data.id.toString(),
          skin,
          holder,
          number: accountNumber,
          exp: '10/31',
          cvv: draft.cvv,
          status: 'Active',
          frozen: false,
          controls: { online: true, contactless: kind === 'Physical', atm: kind === 'Physical', abroad: false }
        },
      ])
      toast(`${kind} card added`, `Card •••• ${accountNumber.slice(-4)} is ready to use.`, { icon: 'card' })
      onClose()
    } catch (error) {
      console.error('Failed to create card:', error)
      toast('Error', 'Failed to create card. Please try again.', { icon: 'alert' })
    } finally {
      setLoading(false)
    }
  }
  return (
    <form className="form" onSubmit={submit}>
      <div className="add-card-preview">
        <BankCard card={preview} />
      </div>
      <div className="field">
        <span>Card type</span>
        <Segmented items={['Virtual', 'Physical']} value={kind} onChange={(v: string) => setKind(v as 'Virtual' | 'Physical')} />
      </div>
      <div className="field">
        <span>Finish</span>
        <div className="skins">
          {SKINS.map((s) => (
            <button key={s.key} type="button" className={`skin ${s.key} ${skin === s.key ? 'on' : ''}`} onClick={() => setSkin(s.key)} aria-label={s.label} title={s.label} />
          ))}
        </div>
      </div>
      <label className="field">
        <span>Name on card</span>
        <input value={holder} onChange={(e: ChangeEvent<HTMLInputElement>) => setHolder(e.target.value)} />
      </label>
      <label className="field">
        <span>Card number</span>
        <input
          value={accountNumber}
          onChange={(e: ChangeEvent<HTMLInputElement>) => setAccountNumber(e.target.value)}
          placeholder="1234 5678 9012 3456"
          maxLength={19}
        />
      </label>
      <button type="submit" className="btn solid lg block" disabled={!holder.trim() || !accountNumber.trim() || loading}>
        <Icon name="plus" size={18} />
        {loading ? 'Creating...' : 'Create card'}
      </button>
    </form>
  )
}

interface AddCardModalProps {
  open: boolean
  onClose: () => void
}

export function AddCardModal({ open, onClose }: AddCardModalProps) {
  return (
    <Modal open={open} onClose={onClose} title="Add a new card" sub="Virtual cards are ready instantly. Physical cards ship in 3–5 days." width={480}>
      {open ? <AddCardForm onClose={onClose} /> : null}
    </Modal>
  )
}

interface Activity {
  key: string
  id: string
  title: string
  logo: string
  price: number
  status: string
  date: string
  dir: 'in' | 'out'
  category: string
  note?: string
}

interface ActivityModalProps {
  open: boolean
  payload?: { key: string }
  onClose: () => void
}

export function ActivityModal({ open, payload, onClose }: ActivityModalProps) {
  const { activities, updateActivity, removeActivities, toast } = useApp()
  const a = open ? (activities as Activity[]).find((x) => x.key === payload?.key) : null
  return (
    <Modal open={open && !!a} onClose={onClose} title="Transaction details" width={440}>
      {a ? (
        <div className="receipt">
          <div className="receipt-top">
            <span className="receipt-logo">
              <ActivityLogo kind={a.logo} size={30} />
            </span>
            <h4>{a.title}</h4>
            <strong className={a.dir === 'in' ? 'pos' : ''}>
              {a.dir === 'in' ? '+' : '-'}
              {money(a.price)}
            </strong>
            <Status value={a.status} />
          </div>
          <dl>
            <div>
              <dt>Order ID</dt>
              <dd>{a.id}</dd>
            </div>
            <div>
              <dt>Date</dt>
              <dd>{stamp(a.date)}</dd>
            </div>
            <div>
              <dt>Category</dt>
              <dd>{a.category}</dd>
            </div>
            <div>
              <dt>Paid with</dt>
              <dd>{a.dir === 'in' ? 'USD wallet' : 'Card •••• 6782'}</dd>
            </div>
            {a.note ? (
              <div>
                <dt>Note</dt>
                <dd>{a.note}</dd>
              </div>
            ) : null}
          </dl>
          <div className="receipt-actions">
            {a.status !== 'Completed' ? (
              <button
                type="button"
                className="btn solid"
                onClick={() => {
                  updateActivity([a.key], { status: 'Completed' })
                  toast('Marked as completed', a.title)
                }}
              >
                <Icon name="check" size={17} />
                Mark completed
              </button>
            ) : null}
            <button
              type="button"
              className="btn"
              onClick={() =>
                saveFile(
                  `${a.id}-receipt.txt`,
                  `VERTIX RECEIPT\n\n${a.title}\nOrder: ${a.id}\nAmount: ${money(a.price)}\nStatus: ${a.status}\nDate: ${stamp(a.date)}\n`,
                )
              }
            >
              <Icon name="download" size={17} />
              Receipt
            </button>
            <button
              type="button"
              className="btn danger"
              onClick={() => {
                removeActivities([a.key])
                toast('Transaction removed', a.title, { icon: 'trash' })
                onClose()
              }}
            >
              <Icon name="trash" size={17} />
            </button>
          </div>
        </div>
      ) : null}
    </Modal>
  )
}

interface LogoutModalProps {
  open: boolean
  onClose: () => void
}

export function LogoutModal({ open, onClose }: LogoutModalProps) {
  const { signOut, user } = useApp()
  return (
    <Modal open={open} onClose={onClose} title="Log out of Vertix?" width={400}>
      <div className="logout-body">
        <span className="logout-ic">
          <Icon name="logout" size={26} />
        </span>
        <p>You're signed in as {(user as User).email}. You'll need your password and 2FA code to sign back in.</p>
        <div className="row-btns">
          <button type="button" className="btn lg" onClick={onClose}>
            Stay signed in
          </button>
          <button type="button" className="btn solid lg" onClick={signOut}>
            Log out
          </button>
        </div>
      </div>
    </Modal>
  )
}
