import { INITIAL_MEDICINES, INITIAL_STORE } from '../StoreAdmin/data/mockData'

const STORE_KEY = (subdomain) => `pharmora_store_${subdomain}`
const MEDS_KEY = (subdomain) => `pharmora_medicines_${subdomain}`

export function saveStoreData(store) {
  try {
    if (store?.subdomain) {
      localStorage.setItem(STORE_KEY(store.subdomain), JSON.stringify(store))
    }
  } catch {
    // Ignore storage errors
  }
}

export function loadStoreData(subdomain) {
  const cleanSub = (subdomain || INITIAL_STORE.subdomain).toLowerCase()
  try {
    const raw = localStorage.getItem(STORE_KEY(cleanSub))
    if (raw) return { ...INITIAL_STORE, ...JSON.parse(raw) }
  } catch {
    // Ignore parse errors
  }
  return {
    ...INITIAL_STORE,
    subdomain: cleanSub,
    domain: `${cleanSub}.pharmacy.com`,
  }
}

export function saveMedicinesData(subdomain, medicines) {
  try {
    if (subdomain && Array.isArray(medicines)) {
      localStorage.setItem(MEDS_KEY(subdomain), JSON.stringify(medicines))
    }
  } catch {
    // Ignore storage errors
  }
}

export function loadMedicinesData(subdomain) {
  const cleanSub = (subdomain || INITIAL_STORE.subdomain).toLowerCase()
  try {
    const raw = localStorage.getItem(MEDS_KEY(cleanSub))
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed) && parsed.length > 0) return parsed
    }
  } catch {
    // Ignore parse errors
  }
  return INITIAL_MEDICINES
}

export function extractCityArea(address) {
  if (!address) return 'Lucknow'
  const parts = address.split(',').map((p) => p.trim()).filter(Boolean)
  if (parts.length >= 3) return `${parts[1]}, ${parts[2]}`
  if (parts.length >= 2) return parts[1]
  return parts[0]
}
