// Run locally with Application Default Credentials; never put credentials in this repo.
import { applicationDefault, initializeApp } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'

const [email, confirmation] = process.argv.slice(2)
const projectId = process.env.FIREBASE_PROJECT_ID

if (!projectId || !email || confirmation !== '--confirm') {
  console.error('Usage: FIREBASE_PROJECT_ID=<project-id> node scripts/grant-admin.mjs <existing-email> --confirm')
  process.exitCode = 1
} else {
  try {
    initializeApp({ credential: applicationDefault(), projectId })
    const auth = getAuth()
    const user = await auth.getUserByEmail(email)
    await auth.setCustomUserClaims(user.uid, { ...user.customClaims, admin: true })
    console.log(`Admin claim assigned to ${user.email} (${user.uid}). Sign out and sign in again to refresh the token.`)
  } catch (error) {
    console.error('Could not assign the admin claim. Check the project ID, account email, and your Google Cloud IAM permissions.')
    console.error(error.message)
    process.exitCode = 1
  }
}
