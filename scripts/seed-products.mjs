// Development-only inventory tool. Run locally with ADC; never import this in the web app.
import { applicationDefault, initializeApp } from 'firebase-admin/app'
import { getFirestore, Timestamp } from 'firebase-admin/firestore'
import { mangaDetailPath, mangaQuery } from '../src/features/manga/services/mangaDex.js'
import { getCoverUrl, toMangaMetadata } from '../src/features/manga/services/mangaMetadata.js'

const projectId = process.env.FIREBASE_PROJECT_ID
const confirm = process.argv.includes('--confirm')
const refreshDescriptions = process.argv.includes('--refresh-descriptions')
const restock = process.argv.includes('--restock')
const manifestId = 'benko-development-seed-v1'
const manifestRef = () => getFirestore().collection('seedManifests').doc(manifestId)
const sleep = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds))

const series = [
  ['One Piece', 'Action', 'Eiichiro Oda'], ['Naruto', 'Action', 'Masashi Kishimoto'],
  ['Demon Slayer', 'Action', 'Koyoharu Gotouge'], ['Haikyu!!', 'Sports', 'Haruichi Furudate'],
  ['Frieren: Beyond Journey’s End', 'Fantasy', 'Kanehito Yamada'], ['Fullmetal Alchemist', 'Fantasy', 'Hiromu Arakawa'],
  ['Delicious in Dungeon', 'Fantasy', 'Ryoko Kui'], ['Spy x Family', 'Comedy', 'Tatsuya Endo'],
  ['Kaguya-sama: Love Is War', 'Romance', 'Aka Akasaka'], ['My Love Story!!', 'Romance', 'Kazune Kawahara'],
  ['Blue Box', 'Romance', 'Kouji Miura'], ['Yotsuba&!', 'Slice of Life', 'Kiyohiko Azuma'],
  ['Barakamon', 'Slice of Life', 'Satsuki Yoshino'], ['The Promised Neverland', 'Mystery', 'Kaiu Shirai'],
  ['Monster', 'Mystery', 'Naoki Urasawa'], ['The Summer Hikaru Died', 'Horror', 'Mokumokuren'],
  ['Uzumaki', 'Horror', 'Junji Ito'], ['Astra Lost in Space', 'Adventure', 'Kenta Shinohara'],
  ['Made in Abyss', 'Adventure', 'Akihito Tsukushi'], ['Nichijou', 'Comedy', 'Keiichi Arawi'],
]
// Keep every active development sample purchasable so demo workflows can be
// exercised without starting with an empty or depleted catalog.
const stockFor = (index) => statusFor(index) === 'active' ? 10 + (index % 8) : 0
const statusFor = (index) => index < 55 ? 'active' : index < 58 ? 'draft' : 'archived'

async function mangaCover(title, cache) {
  if (cache.has(title)) return cache.get(title)
  const response = await fetch(`https://api.mangadex.org/manga?${mangaQuery(title, 1)}`, {
    headers: { Accept: 'application/json', 'User-Agent': 'BENKO development seed tool' },
  })
  if (!response.ok) throw new Error(`MangaDex search failed for "${title}" (${response.status}).`)
  const payload = await response.json()
  const manga = payload.data?.map(toMangaMetadata).find(Boolean)
  if (!manga?.id) throw new Error(`No MangaDex result for "${title}".`)
  await sleep(350)
  const coversResponse = await fetch(`https://api.mangadex.org/cover?limit=100&manga[]=${manga.id}&order[volume]=asc`, {
    headers: { Accept: 'application/json', 'User-Agent': 'BENKO development seed tool' },
  })
  if (!coversResponse.ok) throw new Error(`MangaDex covers failed for "${title}" (${coversResponse.status}).`)
  const covers = (await coversResponse.json()).data ?? []
  const cover = covers.find((entry) => entry.attributes?.fileName)
  if (!cover) throw new Error(`No usable volume cover for "${title}".`)
  const result = { id: manga.id, fileName: cover.attributes.fileName, description: manga.description }
  cache.set(title, result)
  await sleep(350)
  return result
}

function productRecord(index, manga, author, genre, createdAt) {
  const volume = (index % 3) + 1
  const price = 35000 + ((index * 13750) % 85001)
  const sku = `BK-SEED-${String(index + 1).padStart(2, '0')}`
  const status = statusFor(index)
  return {
    title: `${manga.title} — Volume ${volume}`, titleNormalized: `${manga.title.toLocaleLowerCase('en')} — volume ${volume}`,
    author, description: `Development sample inventory for ${manga.title}.`, genres: [genre.toLowerCase()],
    volume, edition: 'English paperback', sku, price, currency: 'PHP', stock: stockFor(index),
    imageUrl: getCoverUrl({ id: manga.id, cover: { fileName: manga.fileName } }, 512) || '',
    mangaId: manga.id, status, createdAt, updatedAt: createdAt,
  }
}

async function seed() {
  if (!projectId || !confirm) throw new Error('Usage: FIREBASE_PROJECT_ID=<project-id> node scripts/seed-products.mjs --confirm')
  initializeApp({ credential: applicationDefault(), projectId })
  const db = getFirestore()
  const existing = await manifestRef().get()
  if (existing.exists && existing.data().state !== 'cleaned') {
    throw new Error('Seed records already exist. Run cleanup first; duplicate seeding is blocked.')
  }
  console.log('Preparing 60 products. This will write Firestore records.')
  const cache = new Map()
  const covers = []
  for (const [title, genre, author] of series) covers.push({ title, genre, author, cover: await mangaCover(title, cache) })
  const runId = new Date().toISOString().replace(/\D/g, '').slice(0, 14)
  const productIds = []
  const skus = []
  for (let index = 0; index < 60; index += 1) {
    const entry = covers[index % covers.length]
    const createdAt = Timestamp.fromMillis(Date.now() - (59 - index) * 86400000)
    const productRef = db.collection('products').doc(`seed-${runId}-${String(index + 1).padStart(2, '0')}`)
    const data = productRecord(index, { ...entry.cover, title: entry.title }, entry.author, entry.genre, createdAt)
    data.description = entry.cover.description || `Development sample inventory for ${entry.title}.`
    await db.runTransaction(async (transaction) => {
      const skuRef = db.collection('productSkus').doc(data.sku)
      if ((await transaction.get(skuRef)).exists) throw new Error(`SKU already exists: ${data.sku}`)
      transaction.create(productRef, data)
      transaction.create(skuRef, { productId: productRef.id })
    })
    productIds.push(productRef.id)
    skus.push(data.sku)
  }
  await manifestRef().set({ state: 'active', runId, productIds, skus, createdAt: Timestamp.now() })
  console.log(`Seeded 60 products in ${runId}.`)
}

async function cleanup() {
  if (!projectId || !confirm) throw new Error('Usage: FIREBASE_PROJECT_ID=<project-id> node scripts/seed-products.mjs --cleanup --confirm')
  initializeApp({ credential: applicationDefault(), projectId })
  const db = getFirestore()
  const manifest = await manifestRef().get()
  if (!manifest.exists || manifest.data().state !== 'active') throw new Error('No active BENKO development seed manifest found.')
  const ids = manifest.data().productIds ?? []
  console.log(`Archiving ${ids.length} seeded products. SKU reservations will be retained.`)
  for (const id of ids) await db.collection('products').doc(id).update({ status: 'archived', updatedAt: Timestamp.now() })
  await manifestRef().update({ state: 'cleaned', cleanedAt: Timestamp.now() })
  console.log('Seed products archived; no product or SKU documents were deleted.')
}

async function refreshSeedDescriptions() {
  if (!projectId || !confirm) throw new Error('Usage: FIREBASE_PROJECT_ID=<project-id> node scripts/seed-products.mjs --refresh-descriptions --confirm')
  initializeApp({ credential: applicationDefault(), projectId })
  const db = getFirestore()
  const manifest = await manifestRef().get()
  if (!manifest.exists || manifest.data().state !== 'active') throw new Error('No active BENKO development seed manifest found.')
  const cache = new Map()
  let updated = 0
  for (const id of manifest.data().productIds ?? []) {
    const ref = db.collection('products').doc(id)
    const snapshot = await ref.get()
    if (!snapshot.exists || !snapshot.data().mangaId) continue
    const mangaId = snapshot.data().mangaId
    let description = cache.get(mangaId)
    if (description === undefined) {
      const path = mangaDetailPath(mangaId)
      if (!path) continue
      const response = await fetch(`https://api.mangadex.org${path}`, {
        headers: { Accept: 'application/json', 'User-Agent': 'BENKO development seed tool' },
      })
      if (!response.ok) throw new Error(`MangaDex detail failed for ${mangaId} (${response.status}).`)
      description = toMangaMetadata((await response.json()).data)?.description || ''
      cache.set(mangaId, description)
      await sleep(350)
    }
    await ref.update({ description, updatedAt: Timestamp.now() })
    updated += 1
  }
  console.log(`Updated descriptions for ${updated} seeded products. No other products were changed.`)
}

async function restockSeedProducts() {
  if (!projectId || !confirm) throw new Error('Usage: FIREBASE_PROJECT_ID=<project-id> node scripts/seed-products.mjs --restock --confirm')
  initializeApp({ credential: applicationDefault(), projectId })
  const db = getFirestore()
  const manifest = await manifestRef().get()
  if (!manifest.exists || manifest.data().state !== 'active') throw new Error('No active BENKO development seed manifest found.')
  let updated = 0
  for (const id of manifest.data().productIds ?? []) {
    const ref = db.collection('products').doc(id)
    const snapshot = await ref.get()
    if (!snapshot.exists || snapshot.data().status !== 'active') continue
    await ref.update({ stock: 10, updatedAt: Timestamp.now() })
    updated += 1
  }
  console.log(`Restocked ${updated} active seeded products to 10 units each.`)
}

try {
  if (restock) await restockSeedProducts()
  else if (refreshDescriptions) await refreshSeedDescriptions()
  else if (process.argv.includes('--cleanup')) await cleanup()
  else await seed()
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
