const colors = {
  pending: 'border-border text-muted',
  placed: 'border-border text-muted',
  processing: 'border-amber-500/50 text-amber-400',
  shipped: 'border-amber-500/50 text-amber-400',
  delivered: 'border-green-500/50 text-green-400',
  completed: 'border-green-500/50 text-green-400',
  cancelled: 'border-accent/50 text-accent',
}

export default function OrderStatusBadge({ status }) {
  return <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium capitalize ${colors[status] || colors.pending}`}>
    {status === 'placed' ? 'Pending' : status || 'Unknown'}
  </span>
}
