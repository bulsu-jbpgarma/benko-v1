import { Toaster as Sonner } from 'sonner'

export default function Toaster(props) {
  return (
    <Sonner
      theme="dark"
      position="bottom-center"
      visibleToasts={2}
      style={{
        '--normal-bg': 'var(--color-surface)',
        '--normal-text': 'var(--color-foreground)',
        '--normal-border': 'var(--color-border)',
        '--border-radius': '0.25rem',
      }}
      {...props}
    />
  )
}
