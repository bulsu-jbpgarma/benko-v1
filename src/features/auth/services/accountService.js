import { updateProfile } from 'firebase/auth'
import { collection, doc, getDoc, getDocs, runTransaction, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore'
import { auth } from '../firebase.js'
import { db } from '../../products/services/firestore.js'

const profileRef = (uid) => doc(db, 'profiles', uid)
const addressCollection = (uid) => collection(db, 'profiles', uid, 'addresses')

export async function loadProfile(uid) {
  const snapshot = await getDoc(profileRef(uid))
  return snapshot.exists() ? snapshot.data() : null
}

export async function saveProfile(uid, data) {
  const firstName = data.firstName.trim()
  const lastName = data.lastName.trim()
  const phone = data.phone.trim()
  if (!firstName || firstName.length > 80 || !lastName || lastName.length > 80
    || `${firstName} ${lastName}`.length > 100
    || (phone && !/^\+?[\d\s()-]{7,20}$/.test(phone))) throw new Error('Check your name and phone number.')
  const ref = profileRef(uid)
  const existing = await getDoc(ref)
  const profile = { displayName: `${firstName} ${lastName}`, firstName, lastName, phone, updatedAt: serverTimestamp() }
  if (existing.exists()) await updateDoc(ref, profile)
  else await setDoc(ref, { ...profile, createdAt: serverTimestamp() })
  if (auth.currentUser?.uid === uid) await updateProfile(auth.currentUser, { displayName: profile.displayName })
  return profile.displayName
}

export async function loadAddresses(uid) {
  const snapshot = await getDocs(addressCollection(uid))
  return snapshot.docs.map((item) => ({ id: item.id, ...item.data() }))
}

export function validateAddress(data) {
  const limits = { label: 40, firstName: 80, lastName: 80, phone: 20, province: 100,
    city: 100, barangay: 100, street: 240, postalCode: 4 }
  const errors = {}
  const clean = {}
  for (const [key, max] of Object.entries(limits)) {
    clean[key] = typeof data?.[key] === 'string' ? data[key].trim() : ''
    if (!clean[key] || clean[key].length > max) errors[key] = `Enter ${key === 'city' ? 'city or municipality' : key} (up to ${max} characters).`
  }
  if (clean.phone && !/^\+?[\d\s()-]{7,20}$/.test(clean.phone)) errors.phone = 'Enter a valid phone number.'
  if (clean.postalCode && !/^\d{4}$/.test(clean.postalCode)) errors.postalCode = 'Enter a four-digit postal code.'
  return { clean, errors }
}

export async function saveAddress(uid, input, id = null) {
  const { clean, errors } = validateAddress(input)
  if (Object.keys(errors).length) throw new Error('Check the highlighted address fields.')
  const ref = id ? doc(addressCollection(uid), id) : doc(addressCollection(uid))
  if (id) {
    await updateDoc(ref, { ...clean, updatedAt: serverTimestamp() })
  } else {
    await setDoc(ref, { ...clean, createdAt: serverTimestamp(), updatedAt: serverTimestamp() })
  }
  return ref.id
}

export async function setDefaultAddress(uid, addressId) {
  const ref = profileRef(uid)
  const address = doc(addressCollection(uid), addressId)
  await runTransaction(db, async (transaction) => {
    const [profile, selected] = await Promise.all([transaction.get(ref), transaction.get(address)])
    if (!selected.exists()) throw new Error('Address no longer exists.')
    if (profile.exists()) transaction.update(ref, { defaultAddressId: addressId, updatedAt: serverTimestamp() })
    else transaction.set(ref, { displayName: auth.currentUser?.displayName || '', defaultAddressId: addressId,
      createdAt: serverTimestamp(), updatedAt: serverTimestamp() })
  })
}

export async function removeAddress(uid, addressId) {
  const ref = profileRef(uid)
  await runTransaction(db, async (transaction) => {
    const profile = await transaction.get(ref)
    if (profile.exists() && profile.data().defaultAddressId === addressId) {
      transaction.update(ref, { defaultAddressId: '', updatedAt: serverTimestamp() })
    }
    transaction.delete(doc(addressCollection(uid), addressId))
  })
}
