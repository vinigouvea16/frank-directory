import type { FTIBand } from "@/types/facility"

export const FTI_BANDS: Record<FTIBand, { label: string; min: number; max: number; color: string; hex: string }> = {
  Platinum:          { label: "Platinum",        min: 90, max: 100, color: "bg-slate-700 text-white",  hex: "#334155" },
  Gold:              { label: "Gold",            min: 75, max: 89,  color: "bg-yellow-500 text-white", hex: "#EAB308" },
  Silver:            { label: "Silver",          min: 55, max: 74,  color: "bg-slate-400 text-white",  hex: "#94A3B8" },
  "Needs Attention": { label: "Needs Attention", min: 0,  max: 54,  color: "bg-red-100 text-red-800",  hex: "#FCA5A5" },
}

// Target thresholds (not yet Board-confirmed). Used for fti_band in the DB. Final values depend on HCRIS import.
export function getBandFromScore(score: number): FTIBand {
  if (score >= 90) return "Platinum"
  if (score >= 75) return "Gold"
  if (score >= 55) return "Silver"
  return "Needs Attention"
}

// Beta override: lower Platinum threshold so Ron has facilities to show during beta.
// The DB stores this as beta_fti_band. Remove once HCRIS data is imported and formula is final.
export const BETA_PLATINUM_THRESHOLD = 81

export function getBetaBandFromScore(score: number): FTIBand {
  if (score >= BETA_PLATINUM_THRESHOLD) return "Platinum"
  if (score >= 75) return "Gold"
  if (score >= 55) return "Silver"
  return "Needs Attention"
}

export function hasPositiveBand(band: FTIBand | null): boolean {
  if (!band) return false
  return band !== "Needs Attention"
}

export const FTI_FACTORS: Array<{
  key: string
  label: string
  max: number
  provisional?: boolean
}> = [
  { key: "f1_tenure",     label: "Sector Tenure & Track Record", max: 20 },
  { key: "f2_regulatory", label: "Regulatory Standing",          max: 25 },
  { key: "f3_references", label: "Care Quality",                 max: 20, provisional: true },
  { key: "f4_financial",  label: "Financial Transparency",       max: 15, provisional: true },
  { key: "f5_staffing",   label: "CMS Filing Recency",            max: 10 },
  { key: "f6_flags",      label: "Requalification History",      max: 10, provisional: true },
]

// Single source of truth for factor descriptions — shared by /how-we-score,
// the Platinum scorecard, and the standard facility page factor explainer.
export const FTI_FACTOR_DESCRIPTIONS: Record<string, string> = {
  f1_tenure:
    "How long the facility has been operating under Medicare/Medicaid certification. Facilities with 15+ years score highest, with a small bonus for a strong CMS overall star rating.",
  f2_regulatory:
    "The most heavily weighted factor. Based on CMS penalty count and total fines, with an additional deduction for total fines over $100,000. A CMS Special Focus Facility (SFF) designation triggers automatic decline to Needs Attention, overriding all six factors.",
  f3_references:
    "A proxy for quality of care using the CMS quality measure star rating, with a deduction for facilities with a high count of recent deficiencies. Provisional — upgrades to direct reference interviews once frank. credentialing is built.",
  f4_financial:
    "A measure of financial transparency and direct care spending. Provisional — hardcoded at a baseline value for all facilities until HCRIS cost report data is imported.",
  f5_staffing:
    "Measures how recently CMS has surveyed the facility. Facilities with a recent inspection score highest; the score decreases as the most recent survey date ages.",
  f6_flags:
    "Requalification consistency within the frank. network. Provisional — every facility receives full credit at baseline until frank.'s first credentialing cycle.",
}
