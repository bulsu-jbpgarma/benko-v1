import { useEffect, useRef, useState } from 'react'
import { Helmet } from 'react-helmet'
import { Link, useNavigate, useParams } from 'react-router'
import { toast } from 'sonner'
import Skeleton from '../../../components/ui/Skeleton.jsx'
import { createProduct, getProductById, ProductValidationError, updateProduct } from '../../products/services/productService.js'
import { pesosToCentavos, validateProduct } from '../../products/productValidation.js'
import productErrorMessage from '../productErrorMessage.js'
import CoverFinderDialog from '../components/CoverFinderDialog.jsx'
import { getSavedCoverProxyUrl } from '../../manga/services/mangaMetadata.js'

const blank = {
  title: '', author: '', description: '', genres: [], volume: '1',
  edition: '', pricePesos: '', stock: '0', imageUrl: '', mangaId: '', status: 'draft',
}
const fieldClass = 'min-h-11 w-full rounded-sm border border-field-border bg-field px-3 py-2 text-foreground outline-none focus-visible:border-link aria-[invalid=true]:border-accent'
const labelClass = 'mb-1.5 block text-sm font-bold'

function productFields(form) {
  const wholeNumber = (value) => /^\d+$/.test(value.trim()) ? Number(value) : NaN
  return {
    ...form,
    genres: Array.isArray(form.genres) ? form.genres : form.genres.split(',').map((genre) => genre.trim()).filter(Boolean),
    volume: wholeNumber(form.volume),
    stock: wholeNumber(form.stock),
    price: pesosToCentavos(form.pricePesos),
  }
}

function formErrors(errors) {
  const { price, ...remaining } = errors
  return price ? { ...remaining, pricePesos: price } : remaining
}

export default function ProductEditorPage() {
  const { id } = useParams()
  const editing = Boolean(id)
  const navigate = useNavigate()
  const formRef = useRef(null)
  const [form, setForm] = useState(blank)
  const [sku, setSku] = useState('')
  const [errors, setErrors] = useState({})
  const [loadError, setLoadError] = useState('')
  const [saveError, setSaveError] = useState('')
  const [loading, setLoading] = useState(editing)
  const [saving, setSaving] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [failedImage, setFailedImage] = useState('')
  const [coverFinderOpen, setCoverFinderOpen] = useState(false)
  const [genreDraft, setGenreDraft] = useState('')
  const title = editing ? 'Edit product' : 'Add product'

  useEffect(() => {
    if (!id) return
    let active = true
    getProductById(id).then(
      (product) => {
        if (!active) return
        if (!product) {
          setLoadError('Product not found.')
        } else {
          setSku(product.sku)
          setForm({
            title: product.title, author: product.author, description: product.description,
            genres: product.genres, volume: String(product.volume),
            edition: product.edition, pricePesos: (product.price / 100).toFixed(2),
            stock: String(product.stock), imageUrl: product.imageUrl,
            mangaId: product.mangaId, status: product.status,
          })
          setLoadError('')
        }
        setLoading(false)
      },
      (error) => {
        if (active) {
          setLoadError(productErrorMessage(error))
          setLoading(false)
        }
      },
    )
    return () => { active = false }
  }, [id, attempt])

  function change(field, value) {
    setForm((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: '' }))
    setSaveError('')
  }

  function selectCover(url) {
    change('imageUrl', url)
    setFailedImage('')
  }

  function addGenre(event) {
    if (event.key !== 'Enter' && event.key !== ',') return
    event.preventDefault()
    const value = genreDraft.trim().toLowerCase().replace(/,+$/, '')
    if (!value || form.genres.includes(value) || form.genres.length >= 12) return
    change('genres', [...form.genres, value])
    setGenreDraft('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (saving) return
    setSaveError('')
    const fields = productFields(form)
    const validation = validateProduct(fields)
    if (Object.keys(validation.errors).length) {
      const nextErrors = formErrors(validation.errors)
      setErrors(nextErrors)
      formRef.current?.querySelector(`[name="${Object.keys(nextErrors)[0]}"]`)?.focus()
      return
    }
    setSaving(true)
    try {
      if (editing) await updateProduct(id, fields)
      else await createProduct(fields)
      toast.success(editing ? 'Product updated.' : 'Product created.', { toasterId: 'storefront' })
      navigate('/admin/products', { replace: true })
    } catch (error) {
      if (error instanceof ProductValidationError) setErrors(formErrors(error.errors))
      setSaveError(productErrorMessage(error))
      toast.error('Could not save the product.', { toasterId: 'storefront' })
    } finally {
      setSaving(false)
    }
  }

  function field(name, label, { type = 'text', hint = '', ...props } = {}) {
    return (
      <div className="min-w-0">
        <label className={labelClass} htmlFor={`product-${name}`}>{label}</label>
        <input id={`product-${name}`} name={name} type={type} value={form[name]} disabled={saving}
          onChange={(event) => change(name, event.target.value)} aria-invalid={Boolean(errors[name])}
          aria-describedby={errors[name] ? `${name}-error` : hint ? `${name}-hint` : undefined}
          className={fieldClass} {...props} />
        {hint && !errors[name] && <p id={`${name}-hint`} className="mt-1 text-xs text-muted">{hint}</p>}
        {errors[name] && <p id={`${name}-error`} role="alert" className="mt-1 text-sm text-link">{errors[name]}</p>}
      </div>
    )
  }

  if (loading) return <div role="status" className="space-y-4"><p>Loading product…</p><Skeleton className="h-12 w-64" /><Skeleton className="h-64 w-full" /></div>
  if (loadError) {
    return (
      <div role="alert" className="space-y-4">
        <h1 className="font-display text-4xl font-bold uppercase">Cannot open product</h1>
        <p>{loadError}</p>
        <button type="button" onClick={() => { setLoading(true); setAttempt((value) => value + 1) }}
          className="min-h-11 font-bold text-link underline">Try again</button>
        <Link to="/admin/products" className="ms-4 inline-flex min-h-11 items-center text-link underline">Back to products</Link>
      </div>
    )
  }

  return (
    <>
      <Helmet><title>{title} | BENKO Admin</title></Helmet>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
        <div>
          <nav aria-label="Breadcrumb" className="mb-3 text-xs font-bold tracking-[.18em] text-muted uppercase">
            <Link to="/admin" className="hover:text-link">Inventory</Link><span className="mx-2 text-border">/</span><Link to="/admin/products" className="hover:text-link">Products</Link><span className="mx-2 text-border">/</span>{title}
          </nav>
          <h1 className="font-display text-4xl leading-none font-bold uppercase sm:text-5xl">{title}</h1>
          <p className="mt-3 max-w-prose text-muted">Manage physical edition details, availability and cover artwork.</p>
        </div>
        <div className="flex gap-2">
          <Link to="/admin/products" className="inline-flex min-h-11 items-center rounded-sm border border-field-border px-4 text-sm font-bold hover:bg-field">Cancel</Link>
          <button type="submit" form="product-editor" disabled={saving} className="inline-flex min-h-11 items-center rounded-sm bg-action px-4 text-sm font-bold hover:bg-action-hover disabled:opacity-50">
            {saving ? 'Saving…' : editing ? 'Save Changes' : 'Create Product'}
          </button>
        </div>
      </div>
      <form id="product-editor" ref={formRef} onSubmit={handleSubmit} noValidate className="grid gap-6 lg:grid-cols-[minmax(0,13fr)_minmax(18rem,7fr)]">
        <div className="space-y-6">
        {saveError && <p role="alert" className="border-s-2 border-accent bg-surface p-4">{saveError}</p>}
        <section className="rounded-sm border border-border bg-surface p-5 sm:p-6" aria-labelledby="product-information">
          <h2 id="product-information" className="font-display text-2xl font-bold uppercase">Product Information</h2>
          <p className="mt-1 mb-5 text-sm text-muted">Describe the physical volume shown to customers.</p>
          <div className="grid gap-5 sm:grid-cols-2">
          {field('title', 'Title', { required: true, maxLength: 160 })}
          {field('author', 'Author', { required: true, maxLength: 160 })}
          {field('volume', 'Volume', { type: 'number', min: 1, step: 1, required: true })}
          {field('edition', 'Edition', { placeholder: 'English paperback', required: true, maxLength: 100 })}
          {field('pricePesos', 'Price (PHP)', { inputMode: 'decimal', placeholder: '599.00', required: true, hint: 'Enter pesos; BENKO stores integer centavos.' })}
          <div className="sm:col-span-2">
            <label className={labelClass} htmlFor="product-genres">Genres</label>
            <div className="flex min-h-11 flex-wrap items-center gap-2 rounded-sm border border-field-border bg-field px-2 py-1.5 focus-within:border-link">
              {form.genres.map((genre) => <span key={genre} className="inline-flex items-center gap-1 rounded-full border border-border bg-surface px-2.5 py-1 text-xs font-bold text-foreground">
                {genre}<button type="button" disabled={saving} onClick={() => change('genres', form.genres.filter((item) => item !== genre))} aria-label={`Remove ${genre}`} className="text-muted hover:text-accent">×</button>
              </span>)}
              <input id="product-genres" value={genreDraft} disabled={saving} onChange={(event) => setGenreDraft(event.target.value)} onKeyDown={addGenre}
                onBlur={() => { if (genreDraft.trim()) { const value = genreDraft.trim().toLowerCase(); if (!form.genres.includes(value)) change('genres', [...form.genres, value]); setGenreDraft('') } }}
                placeholder={form.genres.length ? 'Add genre' : 'Type a genre and press Enter'} className="min-w-40 flex-1 bg-transparent px-1 py-1 text-sm outline-none" />
            </div>
            {errors.genres && <p role="alert" className="mt-1 text-sm text-link">{errors.genres}</p>}
            <p className="mt-1 text-xs text-muted">Up to 12 genres. Press Enter after each genre.</p>
          </div>
          </div>
        </section>
        <section className="rounded-sm border border-border bg-surface p-5 sm:p-6" aria-labelledby="product-description-section">
          <h2 id="product-description-section" className="mb-4 font-display text-2xl font-bold uppercase">Description</h2>
          <label className={labelClass} htmlFor="product-description">Description</label>
          <textarea id="product-description" name="description" value={form.description} rows={5} maxLength={5000}
            disabled={saving} onChange={(event) => change('description', event.target.value)}
            aria-invalid={Boolean(errors.description)} className={fieldClass} />
          {errors.description && <p role="alert" className="text-sm text-link">{errors.description}</p>}
        </section>
        <section className="rounded-sm border border-border bg-surface p-5 sm:p-6" aria-labelledby="pricing-inventory">
          <h2 id="pricing-inventory" className="mb-5 font-display text-2xl font-bold uppercase">Pricing and Inventory</h2>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className={labelClass} htmlFor="product-pricePesos">Price (PHP) <span className="text-accent">*</span></label>
              <div className="flex items-center rounded-sm border border-field-border bg-field focus-within:border-link">
                <span className="px-3 text-muted">₱</span><input id="product-pricePesos" name="pricePesos" value={form.pricePesos} disabled={saving} onChange={(event) => change('pricePesos', event.target.value)} inputMode="decimal" placeholder="599.00" className="min-h-11 min-w-0 flex-1 bg-transparent pe-3 outline-none" />
              </div>
              {errors.pricePesos && <p role="alert" className="mt-1 text-sm text-link">{errors.pricePesos}</p>}
            </div>
            {field('stock', 'Stock quantity', { type: 'number', min: 0, step: 1, required: true })}
          </div>
          <div className="mt-5">
            <p className={labelClass}>SKU <span className="text-xs font-normal text-muted">(read-only)</span></p>
            <p className="min-h-11 rounded-sm border border-border bg-field px-3 py-2 font-mono text-sm text-muted">{sku || 'Generated automatically when saved'}</p>
          </div>
        </section>
        </div>
        <aside className="space-y-6">
          <section className="rounded-sm border border-border bg-surface p-5 sm:p-6" aria-labelledby="product-status-section">
            <h2 id="product-status-section" className="mb-4 font-display text-2xl font-bold uppercase">Product Status</h2>
            <label className={labelClass} htmlFor="product-status">Status <span aria-hidden="true" className={`ms-1 inline-block size-2 rounded-full ${form.status === 'active' ? 'bg-green-500' : form.status === 'archived' ? 'bg-muted' : 'bg-accent'}`} /></label>
            <select id="product-status" name="status" value={form.status} disabled={saving} onChange={(event) => change('status', event.target.value)} className={fieldClass}>
              <option value="draft">● Draft — admin only</option><option value="active">● Active — visible to customers</option><option value="archived">● Archived — hidden</option>
            </select>
            <p className="mt-2 text-sm text-muted">{form.status === 'active' ? 'This product can appear in the public catalog.' : form.status === 'archived' ? 'This product is hidden but its SKU remains reserved.' : 'This product is saved for admin review and hidden from customers.'}</p>
          </section>
          <section className="rounded-sm border border-border bg-surface p-5 sm:p-6" aria-labelledby="product-cover-section">
            <h2 id="product-cover-section" className="mb-4 font-display text-2xl font-bold uppercase">Product Cover</h2>
            <div>
              <label className={labelClass} htmlFor="product-imageUrl">Cover image URL</label>
              <div className="flex flex-wrap gap-2">
                <input id="product-imageUrl" name="imageUrl" type="url" value={form.imageUrl} disabled={saving}
                  onChange={(event) => change('imageUrl', event.target.value)}
                  aria-invalid={Boolean(errors.imageUrl)} className={`${fieldClass} min-w-0 flex-1`}
                  placeholder="https://example.com/cover.jpg" />
                <button type="button" disabled={saving} onClick={() => setCoverFinderOpen(true)}
                  className="min-h-11 rounded-sm border border-link px-3 text-sm font-bold text-link hover:bg-field disabled:opacity-50">
                  {form.imageUrl ? 'Replace cover' : 'Find Cover'}
                </button>
                {form.imageUrl && <button type="button" disabled={saving} onClick={() => selectCover('')}
                  className="min-h-11 rounded-sm border border-field-border px-3 text-sm font-bold hover:bg-field disabled:opacity-50">Remove</button>}
              </div>
              {errors.imageUrl
                ? <p role="alert" className="mt-1 text-sm text-link">{errors.imageUrl}</p>
                : <p className="mt-1 text-xs text-muted">Enter any external HTTPS URL or find a MangaDex cover. Verify edition and usage rights.</p>}
            </div>
          <figure className="mx-auto mt-5 grid aspect-[2/3] w-full max-w-56 place-items-center overflow-hidden rounded-sm border border-border bg-field text-center text-sm text-muted">
            {(getSavedCoverProxyUrl(form.imageUrl, 512) || (form.imageUrl.startsWith('https://') ? form.imageUrl : '')) && failedImage !== form.imageUrl
              ? <img src={getSavedCoverProxyUrl(form.imageUrl, 512) || form.imageUrl} alt="Cover preview" className="h-full w-full object-contain"
                onError={() => setFailedImage(form.imageUrl)} />
              : <span>Cover preview unavailable</span>}
          </figure>
          </section>
          <section className="rounded-sm border border-border bg-surface p-5 sm:p-6" aria-labelledby="external-metadata">
            <h2 id="external-metadata" className="font-display text-xl font-bold uppercase">External Metadata</h2>
            <p className="mt-1 mb-4 text-sm text-muted">Optional reference only. Product details remain manually managed.</p>
            {field('mangaId', 'MangaDex ID (optional)', { hint: 'Used for cover attribution and selection.' })}
          </section>
        </aside>
      </form>
      <CoverFinderDialog open={coverFinderOpen} onOpenChange={setCoverFinderOpen} onSelect={selectCover} />
    </>
  )
}
