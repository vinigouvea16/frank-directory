import zipcodes from "zipcodes"

export interface ZipLocation {
  zip: string
  latitude: number
  longitude: number
  city: string
  state: string
}

export function resolveZip(zip: string): ZipLocation | null {
  const result = zipcodes.lookup(zip)
  if (!result) return null
  return {
    zip: result.zip,
    latitude: result.latitude,
    longitude: result.longitude,
    city: result.city,
    state: result.state,
  }
}

export function isCaliforniaZip(zip: string): boolean {
  const result = zipcodes.lookup(zip)
  return result?.state === "CA"
}

export const RADIUS_OPTIONS = [1, 5, 10, 15, 20, 25] as const
export type RadiusMiles = (typeof RADIUS_OPTIONS)[number]
