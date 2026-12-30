// Vite replaces DEV with false in production builds. The hostname check also
// prevents accidental preview deployments from bypassing the UI guard.
export const localAdminBypass = import.meta.env.DEV
  && import.meta.env.VITE_DEV_ADMIN_BYPASS === 'true'
  && ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname)
