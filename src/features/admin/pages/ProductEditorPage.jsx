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
  title: '', author: '', description: '', genres: '', volume: '1',
  edition: '', pricePesos: '', stock: '0', imageUrl: '', mangaId: '', status: 'draft',
}
const fieldClass = 'min-h-11 w-full rounded-sm border border-field-border bg-field px-3 py-2 text-foreground outline-none focus-visible:border-link aria-[invalid=true]:border-accent'
const labelClass = 'mb-1.5 block text-sm font-bold'

function productFields(form) {
  const wholeNumber = (value) => /^\d+$/.test(value.trim()) ? Number(value) : NaN
  return {
    ...form,
    genres: form.genres.split(',').map((genre) => genre.trim()).filter(Boolean),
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
            genres: product.genres.join(', '), volume: String(product.volume),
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
      <p className="mb-2 text-xs font-bold tracking-[.18em] text-accent uppercase">Inventory / Products</p>
      <h1 className="font-display text-4xl font-bold uppercase sm:text-5xl">{title}</h1>
      <p className="mt-3 max-w-prose text-muted">Enter details for the physical volume. No MangaDex metadata is imported automatically.</p>
      <form ref={formRef} onSubmit={handleSubmit} noValidate className="mt-8 space-y-6 border-t border-border pt-6">
        {saveError && <p role="alert" className="border-s-2 border-accent bg-surface p-4">{saveError}</p>}
        <div className="grid gap-5 sm:grid-cols-2">
          {field('title', 'Title', { required: true, maxLength: 160 })}
          {field('author', 'Author', { required: true, maxLength: 160 })}
          {field('volume', 'Volume', { type: 'number', min: 1, step: 1, required: true })}
          {field('edition', 'Edition', { placeholder: 'English paperback', required: true, maxLength: 100 })}
          {field('pricePesos', 'Price (PHP)', { inputMode: 'decimal', placeholder: '599.00', required: true, hint: 'Enter pesos; BENKO stores integer centavos.' })}
          {field('stock', 'Stock quantity', { type: 'number', min: 0, step: 1, required: true })}
          {field('genres', 'Genres', { placeholder: 'Fantasy, Adventure', hint: 'Separate genres with commas (up to 12).' })}
          <div>
            <label className={labelClass} htmlFor="product-status">Product status</label>
            <select id="product-status" name="status" value={form.status} disabled={saving}
              onChange={(event) => change('status', event.target.value)} className={fieldClass}>
              <option value="draft">Draft — admin only</option>
              <option value="active">Active — public catalog after Phase 6</option>
              <option value="archived">Archived — hidden</option>
            </select>
          </div>
        </div>
        <div>
          <label className={labelClass} htmlFor="product-description">Description</label>
          <textarea id="product-description" name="description" value={form.description} rows={5} maxLength={5000}
            disabled={saving} onChange={(event) => change('description', event.target.value)}
            aria-invalid={Boolean(errors.description)} className={fieldClass} />
          {errors.description && <p role="alert" className="text-sm text-link">{errors.description}</p>}
        </div>
        <div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_10rem]">
          <div className="space-y-5">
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
            {field('mangaId', 'MangaDex ID (optional)', { hint: 'Metadata lookup and cover selection arrive in Phase 4.' })}
            <div>
              <p className={labelClass}>SKU</p>
              <p className="min-h-11 rounded-sm border border-border bg-surface px-3 py-2 font-mono text-sm text-muted">
                {sku || 'Generated automatically when saved'}
              </p>
              <p className="mt-1 text-xs text-muted">Unique and permanent, even when archived.</p>
            </div>
          </div>
          <figure className="grid aspect-[2/3] max-w-40 place-items-center overflow-hidden rounded-sm border border-border bg-field text-center text-sm text-muted">
            {(getSavedCoverProxyUrl(form.imageUrl, 512) || (form.imageUrl.startsWith('https://') ? form.imageUrl : '')) && failedImage !== form.imageUrl
              ? <img src={getSavedCoverProxyUrl(form.imageUrl, 512) || form.imageUrl} alt="Cover preview" className="h-full w-full object-contain"
                onError={() => setFailedImage(form.imageUrl)} />
              : <span>Cover preview unavailable</span>}
          </figure>
        </div>
        <div className="flex flex-wrap gap-3 border-t border-border pt-6">
          <button type="submit" disabled={saving} className="min-h-11 rounded-sm bg-action px-5 font-bold hover:bg-action-hover disabled:opacity-50">
            {saving ? 'Saving…' : editing ? 'Save changes' : 'Create product'}
          </button>
          <Link to="/admin/products" className="inline-flex min-h-11 items-center rounded-sm border border-field-border px-5 font-bold hover:bg-field">Cancel</Link>
        </div>
      </form>
      <CoverFinderDialog open={coverFinderOpen} onOpenChange={setCoverFinderOpen} onSelect={selectCover} />
    </>
  )
}
