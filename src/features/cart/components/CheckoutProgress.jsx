const steps = ['Cart', 'Checkout', 'Confirmation']

export default function CheckoutProgress({ current }) {
  return <nav aria-label="Checkout progress" className="mb-7">
    <ol className="flex flex-wrap items-center gap-2 text-sm text-muted">
      {steps.map((step, index) => <li key={step} className="flex items-center gap-2">
        {index > 0 && <span aria-hidden="true" className="text-border">/</span>}
        <span aria-current={step === current ? 'step' : undefined}
          className={step === current ? 'font-semibold text-foreground' : index < steps.indexOf(current) ? 'text-foreground' : ''}>{step}</span>
      </li>)}
    </ol>
  </nav>
}
