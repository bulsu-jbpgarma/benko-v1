export default function productErrorMessage(error) {
  if (error?.code === 'permission-denied') return 'Firestore denied access. Sign in with a real admin account; the local bypass only opens the UI.'
  if (error?.code === 'failed-precondition') return 'A Firestore index may still be building. Check the index link in the browser console.'
  if (error?.code === 'unavailable') return 'Firestore is unavailable. Check your connection and try again.'
  if (error?.code === 'not-found') return 'This product is no longer available.'
  return error?.message || 'Something went wrong. Please try again.'
}
