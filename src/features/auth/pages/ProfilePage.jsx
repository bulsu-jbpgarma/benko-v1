import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Avatar, AvatarFallback } from '../../../components/ui/Avatar.jsx'
import { useAuth } from '../context/useAuth.js'
import { loadProfile, saveProfile } from '../services/accountService.js'

export default function ProfilePage() {
  const { user, syncDisplayName } = useAuth()
  const [values, setValues] = useState({ firstName: '', lastName: '', phone: '' })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [imageFailed, setImageFailed] = useState(false)
  useEffect(() => {
    let active = true
    loadProfile(user.uid).then((profile) => {
      if (!active) return
      const name = (user.displayName || '').trim().split(/\s+/)
      setValues({ firstName: profile?.firstName || name[0] || '',
        lastName: profile?.lastName || (name.length > 1 ? name.slice(1).join(' ') : ''),
        phone: profile?.phone || '' })
    }, () => { if (active) setError('Could not load your profile.') }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [user.uid, user.displayName])

  async function submit(event) {
    event.preventDefault()
    if (saving) return
    setSaving(true)
    setError('')
    try {
      const displayName = await saveProfile(user.uid, values)
      syncDisplayName(displayName)
      toast.success('Profile saved.', { toasterId: 'storefront' })
    } catch (cause) {
      setError(cause.message || 'Could not save your profile.')
      toast.error('Could not save your profile.', { toasterId: 'storefront' })
    } finally { setSaving(false) }
  }
  return <section className="rounded-xl border border-border bg-surface p-5 sm:p-6">
    <h2 className="text-xl font-semibold">Personal information</h2>
    {loading ? <p role="status" className="mt-4 text-muted">Loading profile…</p>
      : <form className="mt-5 space-y-5" onSubmit={submit} noValidate>
        <div className="flex items-center gap-4 border-b border-border pb-5">
          <Avatar className="size-14">{user.photoURL && !imageFailed
            ? <img src={user.photoURL} alt="" onError={() => setImageFailed(true)} className="size-full object-cover" />
            : <AvatarFallback>{(values.firstName?.[0] || user.email?.[0] || 'B').toUpperCase()}</AvatarFallback>}</Avatar>
          <p className="text-sm text-muted">Your existing account photo is shown when available. Otherwise we use your initials.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">{[['firstName', 'First name', 80], ['lastName', 'Last name', 80], ['phone', 'Phone number', 20]].map(([key, label, max]) =>
          <div key={key}><label htmlFor={key} className="mb-1 block text-sm font-medium">{label}</label>
            <input id={key} name={key} type={key === 'phone' ? 'tel' : 'text'} maxLength={max} value={values[key]} onChange={(event) => setValues((current) => ({ ...current, [key]: event.target.value }))}
              className="min-h-11 w-full rounded-md border border-border bg-field px-3 outline-none focus-visible:border-link" />
          </div>)}
          <div><label htmlFor="account-email" className="mb-1 block text-sm font-medium">Email address</label>
            <input id="account-email" type="email" value={user.email || ''} readOnly className="min-h-11 w-full rounded-md border border-border bg-field px-3 text-muted" />
            <p className="mt-1 text-xs text-muted">Email changes require separate Firebase authentication verification.</p>
          </div>
        </div>
        {error && <p role="alert" className="text-sm text-link">{error}</p>}
        <button type="submit" disabled={saving} className="motion-press min-h-11 rounded-md bg-action px-5 font-semibold hover:bg-action-hover disabled:opacity-50">{saving ? 'Saving…' : 'Save changes'}</button>
      </form>}
  </section>
}
