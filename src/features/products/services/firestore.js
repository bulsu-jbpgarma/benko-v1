import { getFirestore } from 'firebase/firestore'
import app from '../../auth/firebase.js'

export const db = getFirestore(app)
