import { Pilot } from "@/types/pilot"

const STORAGE_KEY = "pilots"

export function getPilots(): Pilot[] {
  if (typeof window === "undefined") return []
  const data = localStorage.getItem(STORAGE_KEY)
  return data ? JSON.parse(data) : []
}

export function savePilots(pilots: Pilot[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(pilots))
}