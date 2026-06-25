export interface Facility {
  ccn: string
  facility_name: string
  address: string | null
  city: string | null
  state: string | null
  zip: string | null
  phone: string | null
  county: string | null
  ownership_type: string | null
  number_of_certified_beds: number | null
  number_of_residents: number | null
  cms_overall_rating: number | null
  cms_staffing_rating: number | null
  cms_qm_rating: number | null
  rn_hours_per_resident: number | null
  total_nurse_hours: number | null
  total_penalty_count: number
  total_fines_amount: number
  payment_denials: number
  special_focus_status: string | null
  abuse_icon: boolean
  chain_name: string | null
  years_in_operation: number | null
  staff_turnover_rate: number | null
  rn_turnover_rate: number | null
  most_recent_survey_date: string | null
  recent_deficiency_count: number | null
  infection_citation_count: number | null
  latitude: number | null
  longitude: number | null
  last_cms_update: string | null
}

export interface FTIScore {
  ccn: string
  f1_tenure: number | null
  f2_regulatory: number | null
  f3_references: number | null
  f4_financial: number | null
  f5_staffing: number | null
  f6_flags: number | null
  fti_score: number | null
  fti_band: FTIBand | null
  beta_fti_band: FTIBand | null
  enforcement_flag: boolean
  f3_provisional: boolean
  f4_provisional: boolean
  calculated_at: string
}

export type FTIBand = "Platinum" | "Gold" | "Silver" | "Needs Attention"

export interface FacilityWithScore extends Facility {
  fti_score: number | null
  fti_band: FTIBand | null
  beta_fti_band: FTIBand | null
  enforcement_flag: boolean
  distance_miles?: number
}

export interface SearchResult {
  facilities: FacilityWithScore[]
  total: number
}

export interface ClaimFormData {
  ccn: string
  contact_name: string
  contact_email: string
  contact_title?: string
  phone?: string
  message?: string
}

export interface FoundingMemberFormData {
  name: string
  email: string
  facility_name?: string
  role?: "facility_owner" | "administrator" | "vendor" | "other"
}
