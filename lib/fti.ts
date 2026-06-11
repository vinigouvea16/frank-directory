import type { FTIBand } from "@/types/facility"

export const FTI_BANDS: Record<FTIBand, { label: string; min: number; max: number; color: string; hex: string }> = {
  Platinum:          { label: "Platinum",        min: 85, max: 100, color: "bg-slate-700 text-white",  hex: "#334155" },
  Gold:              { label: "Gold",            min: 70, max: 84,  color: "bg-yellow-500 text-white", hex: "#EAB308" },
  Silver:            { label: "Silver",          min: 55, max: 69,  color: "bg-slate-400 text-white",  hex: "#94A3B8" },
  Bronze:            { label: "Bronze",          min: 45, max: 54,  color: "bg-amber-600 text-white",  hex: "#D97706" },
  "Needs Attention": { label: "Needs Attention", min: 0,  max: 44,  color: "bg-red-100 text-red-800",  hex: "#FCA5A5" },
}

export function getBandFromScore(score: number): FTIBand {
  if (score >= 85) return "Platinum"
  if (score >= 70) return "Gold"
  if (score >= 55) return "Silver"
  if (score >= 45) return "Bronze"
  return "Needs Attention"
}

export function isCredentialed(band: FTIBand | null): boolean {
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
  { key: "f3_references", label: "Quality Measure",              max: 20, provisional: true },
  { key: "f4_financial",  label: "Financial Transparency",       max: 15, provisional: true },
  { key: "f5_staffing",   label: "Staffing Quality",             max: 10 },
  { key: "f6_flags",      label: "Special Flags",                max: 10 },
]
