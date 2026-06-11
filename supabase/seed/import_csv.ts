import fs from "fs"
import path from "path"
import { createClient } from "@supabase/supabase-js"
import Papa from "papaparse"

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!
const CSV_PATH = path.resolve("reference_files/NH_ProviderInfo_May2026_CALIFORNIA.csv")
const BATCH_SIZE = 100

if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY")
  process.exit(1)
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY)

function toNum(val: string): number | null {
  const n = parseFloat(val)
  return isNaN(n) ? null : n
}

function toInt(val: string): number | null {
  const n = parseInt(val, 10)
  return isNaN(n) ? null : n
}

function toBool(val: string): boolean {
  return val?.trim().toUpperCase() === "Y"
}

function toNullableStr(val: string): string | null {
  const s = val?.trim()
  return s === "" ? null : s
}

function yearsInOperation(dateStr: string): number | null {
  if (!dateStr) return null
  const year = new Date(dateStr).getFullYear()
  return isNaN(year) ? null : new Date().getFullYear() - year
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapRow(row: Record<string, string>): Record<string, unknown> {
  return {
    ccn:                      row["CMS Certification Number (CCN)"]?.trim(),
    facility_name:            row["Provider Name"]?.trim(),
    address:                  row["Provider Address"]?.trim(),
    city:                     row["City/Town"]?.trim(),
    state:                    row["State"]?.trim(),
    zip:                      row["ZIP Code"]?.trim(),
    phone:                    row["Telephone Number"]?.trim(),
    county:                   row["County/Parish"]?.trim(),
    ownership_type:           toNullableStr(row["Ownership Type"]),
    number_of_certified_beds: toInt(row["Number of Certified Beds"]),
    number_of_residents:      toNum(row["Average Number of Residents per Day"]),
    cms_overall_rating:       toInt(row["Overall Rating"]),
    cms_health_rating:        toInt(row["Health Inspection Rating"]),
    cms_staffing_rating:      toInt(row["Staffing Rating"]),
    cms_qm_rating:            toInt(row["QM Rating"]),
    rn_hours_per_resident:    toNum(row["Reported RN Staffing Hours per Resident per Day"]),
    total_nurse_hours:        toNum(row["Reported Total Nurse Staffing Hours per Resident per Day"]),
    aide_hours_per_resident:  toNum(row["Reported Nurse Aide Staffing Hours per Resident per Day"]),
    reported_staffing_hours:  toNum(row["Reported Total Nurse Staffing Hours per Resident per Day"]),
    expected_staffing_hours:  toNum(row["Case-Mix Total Nurse Staffing Hours per Resident per Day"]),
    adjusted_nurse_hours:     toNum(row["Adjusted Total Nurse Staffing Hours per Resident per Day"]),
    total_penalty_count:      toInt(row["Total Number of Penalties"]) ?? 0,
    total_fines_amount:       toNum(row["Total Amount of Fines in Dollars"]) ?? 0,
    payment_denials:          toInt(row["Number of Payment Denials"]) ?? 0,
    special_focus_status:     toNullableStr(row["Special Focus Status"]),
    abuse_icon:               toBool(row["Abuse Icon"]),
    // CMS only tracks ownership change in last 12 months (Y/N), not a lifetime count
    ownership_changes:        toBool(row["Provider Changed Ownership in Last 12 Months"]) ? 1 : 0,
    chain_name:               toNullableStr(row["Chain Name"]),
    years_in_operation:       yearsInOperation(row["Date First Approved to Provide Medicare and Medicaid Services"]),
    staff_turnover_rate:      toNum(row["Total nursing staff turnover"]),
    rn_turnover_rate:         toNum(row["Registered Nurse turnover"]),
    most_recent_survey_date:  toNullableStr(row["Rating Cycle 1 Standard Survey Health Date"]),
    recent_deficiency_count:  toInt(row["Rating Cycle 1 Total Number of Health Deficiencies"]),
    infection_citation_count: toInt(row["Number of Citations from Infection Control Inspections"]),
    latitude:                 toNum(row["Latitude"]),
    longitude:                toNum(row["Longitude"]),
    last_cms_update:          toNullableStr(row["Processing Date"]),
  }
}

async function main() {
  console.log(`Reading CSV from ${CSV_PATH}`)
  const csv = fs.readFileSync(CSV_PATH, "utf-8")

  const { data, errors } = Papa.parse<Record<string, string>>(csv, {
    header: true,
    skipEmptyLines: true,
  })

  if (errors.length > 0) {
    console.warn(`CSV parse warnings: ${errors.length}`)
    errors.slice(0, 5).forEach((e) => console.warn(" ", e.message))
  }

  console.log(`Parsed ${data.length} facilities`)

  const rows = data.map(mapRow)
  let inserted = 0

  for (let i = 0; i < rows.length; i += BATCH_SIZE) {
    const batch = rows.slice(i, i + BATCH_SIZE)
    const { error } = await supabase.from("facilities").upsert(batch, { onConflict: "ccn" })
    if (error) {
      console.error(`Batch ${i}–${i + batch.length} failed:`, error.message)
      process.exit(1)
    }
    inserted += batch.length
    process.stdout.write(`\rImported ${inserted}/${rows.length}...`)
  }

  console.log(`\nAll ${inserted} facilities imported. Running FTI calculations...`)

  const { error: ftiError } = await supabase.rpc("recalculate_all_fti")
  if (ftiError) {
    console.error("FTI recalculation failed:", ftiError.message)
    process.exit(1)
  }

  console.log("Done. FTI scores calculated for all facilities.")
}

main()
