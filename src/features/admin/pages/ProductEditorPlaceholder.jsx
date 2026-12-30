import { Helmet } from 'react-helmet'
import { Link, useParams } from 'react-router'

export default function ProductEditorPlaceholder() {
  const { id } = useParams()
  const title = id ? 'Edit product' : 'Add product'
  return (
    <>
      <Helmet><title>{title} | BENKO Admin</title></Helmet>
      <p className="mb-2 text-xs font-bold tracking-[.18em] text-accent uppercase">Inventory / Products</p>
      <h1 className="font-display text-4xl font-bold uppercase sm:text-5xl">{title}</h1>
      <div className="mt-8 border-t border-border pt-6">
        <p className="max-w-prose text-muted">Product entry is not available yet. The form and Firestore saving flow will be built in the upcoming CRUD phases.</p>
        <Link to="/admin/products" className="mt-4 inline-flex min-h-11 items-center font-bold text-link underline underline-offset-4">Back to products</Link>
      </div>
    </>
  )
}
