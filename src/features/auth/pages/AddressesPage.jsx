import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Dialog } from '../../../components/ui/Dialog.jsx'
import { useAuth } from '../context/useAuth.js'
import { loadAddresses, loadProfile, removeAddress, saveAddress, setDefaultAddress, validateAddress } from '../services/accountService.js'

const addressFields = [
  ['label', 'Label', 40], ['firstName', 'Recipient first name', 80], ['lastName', 'Recipient last name', 80],
  ['phone', 'Phone number', 20], ['province', 'Province', 100], ['city', 'City or municipality', 100],
  ['barangay', 'Barangay', 100], ['street', 'Street address', 240], ['postalCode', 'Postal code', 4],
]
const blank = Object.fromEntries(addressFields.map(([key]) => [key, '']))

export default function AddressesPage() {
  const { user } = useAuth()
  const [addresses, setAddresses] = useState([])
  const [defaultId, setDefaultId] = useState('')
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [values, setValues] = useState(blank)
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const refresh = useCallback(async () => {
    const [profile, list] = await Promise.all([loadProfile(user.uid), loadAddresses(user.uid)])
    setAddresses(list)
    setDefaultId(profile?.defaultAddressId || '')
  }, [user.uid])
  useEffect(() => {
    let active = true
    Promise.all([loadProfile(user.uid), loadAddresses(user.uid)]).then(([profile, list]) => {
      if (active) { setAddresses(list); setDefaultId(profile?.defaultAddressId || '') }
    }, () => { if (active) setError('Could not load saved addresses.') }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [user.uid])

  function openEditor(address = null) {
    setEditing(address || { id: null })
    setValues(address ? Object.fromEntries(addressFields.map(([key]) => [key, address[key] || ''])) : blank)
    setErrors({})
    setError('')
  }
  async function save(event) {
    event.preventDefault()
    if (busy) return
    const result = validateAddress(values)
    setErrors(result.errors)
    if (Object.keys(result.errors).length) return
    setBusy(true)
    try {
      const id = await saveAddress(user.uid, result.clean, editing.id)
      if (!defaultId) await setDefaultAddress(user.uid, id)
      await refresh()
      setEditing(null)
      toast.success('Address saved.', { toasterId: 'storefront' })
    } catch (cause) {
      setError(cause.message || 'Could not save address.')
    } finally { setBusy(false) }
  }
  async function act(action) {
    if (busy) return
    setBusy(true)
    try {
      if (action === 'delete') {
        await removeAddress(user.uid, deleting.id)
        setDeleting(null)
        toast.success('Address removed.', { toasterId: 'storefront' })
      } else {
        await setDefaultAddress(user.uid, action)
        toast.success('Default address updated.', { toasterId: 'storefront' })
      }
      await refresh()
    } catch (cause) { setError(cause.message || 'Could not update address.') }
    finally { setBusy(false) }
  }

  return <section>
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-semibold">Shipping addresses</h2>
      <button type="button" onClick={() => openEditor()} className="motion-press min-h-11 rounded-md bg-action px-4 font-semibold hover:bg-action-hover">Add address</button></div>
    {error && <p role="alert" className="mb-4 text-sm text-link">{error}</p>}
    {loading ? <p role="status" className="text-muted">Loading addresses…</p> : addresses.length === 0
      ? <p className="rounded-xl border border-border bg-surface p-6 text-muted">No saved addresses yet. Add one for faster checkout.</p>
      : <ul className="grid gap-4">{addresses.map((address) => <li key={address.id} className="rounded-xl border border-border bg-surface p-5">
        <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-semibold">{address.label}</h3>{defaultId === address.id && <span className="rounded-full border border-border px-2 py-1 text-xs text-muted">Default</span>}</div>
        <p className="mt-2 text-sm leading-relaxed text-muted">{address.firstName} {address.lastName} · {address.phone}<br />{address.street}, {address.barangay}<br />{address.city}, {address.province} {address.postalCode}</p>
        <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-border pt-3 text-sm">
          <button type="button" onClick={() => openEditor(address)} className="min-h-11 text-link">Edit</button>
          <button type="button" onClick={() => setDeleting(address)} className="min-h-11 text-link">Delete</button>
          {defaultId !== address.id && <button type="button" disabled={busy} onClick={() => act(address.id)} className="min-h-11 text-link disabled:opacity-50">Set as default</button>}
        </div>
      </li>)}</ul>}
    <Dialog open={Boolean(editing)} onOpenChange={(open) => { if (!open && !busy) setEditing(null) }} title={editing?.id ? 'Edit address' : 'Add address'}>
      <form onSubmit={save} noValidate className="max-h-[75vh] overflow-y-auto p-5">
        <div className="grid gap-4 sm:grid-cols-2">{addressFields.map(([key, label, max]) => <div key={key} className={key === 'street' ? 'sm:col-span-2' : ''}>
          <label htmlFor={`address-${key}`} className="mb-1 block text-sm font-medium">{label}</label>
          <input id={`address-${key}`} value={values[key]} maxLength={max} onChange={(event) => setValues((current) => ({ ...current, [key]: event.target.value }))}
            aria-invalid={Boolean(errors[key])} aria-describedby={errors[key] ? `${key}-error` : undefined}
            className="min-h-11 w-full rounded-md border border-border bg-field px-3 outline-none aria-[invalid=true]:border-accent" />
          {errors[key] && <p id={`${key}-error`} role="alert" className="mt-1 text-sm text-link">{errors[key]}</p>}
        </div>)}</div>
        {error && <p role="alert" className="mt-4 text-sm text-link">{error}</p>}
        <div className="mt-5 flex justify-end gap-3"><button type="button" onClick={() => setEditing(null)} disabled={busy} className="min-h-11 px-3">Cancel</button>
          <button type="submit" disabled={busy} className="motion-press min-h-11 rounded-md bg-action px-4 font-semibold disabled:opacity-50">{busy ? 'Saving…' : 'Save address'}</button></div>
      </form>
    </Dialog>
    <Dialog open={Boolean(deleting)} onOpenChange={(open) => { if (!open && !busy) setDeleting(null) }} title="Delete address" description={`Remove ${deleting?.label || 'this address'}? Previous orders will not change.`}>
      <div className="flex justify-end gap-3 p-5"><button type="button" onClick={() => setDeleting(null)} disabled={busy} className="min-h-11 px-3">Keep address</button>
        <button type="button" onClick={() => act('delete')} disabled={busy} className="motion-press min-h-11 rounded-md bg-action px-4 font-semibold disabled:opacity-50">Delete address</button></div>
    </Dialog>
  </section>
}
