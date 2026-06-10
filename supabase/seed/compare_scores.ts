import fs from "fs"
import path from "path"
import { createClient } from "@supabase/supabase-js"
import Papa from "papaparse"

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!
const RON_CSV = path.resolve("reference_files/frank_FTI_CA_facilities.csv")

// Tolerance before we flag a divergence as significant
const SCORE_TOLERANCE = 5

if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY")
  process.exit(1)
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY)

// Ron's CSV uses Bronze; for comparison purposes Bronze = our Needs Attention
// when score is below 45, but Bronze itself is 45-54 in our system.
// We normalise Ron's bands to our vocabulary for the band comparison.
function normaliseRonBand(band: string, score: number): string {
  if (band === "Bronze") return score >= 45 ? "Bronze" : "Needs Attention"
  return band
}

interface RonRow {
  CCN: string
  Facility: string
  FTI_Base: string
  Band_Base: string
}

interface FtiScore {
  ccn: string
  fti_score: number
  fti_band: string
}

async function main() {
  // Load Ron's CSV
  const csv = fs.readFileSync(RON_CSV, "utf-8")
  const { data: ronData } = Papa.parse<RonRow>(csv, { header: true, skipEmptyLines: true })
  console.log(`Ron's CSV: ${ronData.length} facilities`)

  // Fetch all generated scores from Supabase
  const { data: ourScores, error } = await supabase
    .from("fti_scores")
    .select("ccn, fti_score, fti_band")

  if (error) {
    console.error("Failed to fetch fti_scores:", error.message)
    process.exit(1)
  }

  const ourMap = new Map<string, FtiScore>(
    (ourScores ?? []).map((s) => [s.ccn, s])
  )

  console.log(`Our scores: ${ourMap.size} facilities\n`)

  const rows: string[] = []
  const header = "CCN".padEnd(8) + "Facility".padEnd(40) + "Ron".padEnd(8) + "Ours".padEnd(8) + "Diff".padEnd(8) + "Ron Band".padEnd(18) + "Our Band".padEnd(18) + "Status"
  rows.push(header)
  rows.push("─".repeat(header.length))

  let exact = 0
  let withinTolerance = 0
  let diverged = 0
  let missing = 0
  const divergences: string[] = []

  for (const ron of ronData) {
    const ccn = ron.CCN?.trim()
    const ronScore = parseFloat(ron.FTI_Base)
    const ronBandRaw = ron.Band_Base?.trim()
    const ronBand = normaliseRonBand(ronBandRaw, ronScore)
    const ours = ourMap.get(ccn)

    if (!ours) {
      missing++
      const line = ccn.padEnd(8) + ron.Facility.slice(0, 38).padEnd(40) + ronScore.toFixed(1).padEnd(8) + "N/A".padEnd(8) + "N/A".padEnd(8) + ronBandRaw.padEnd(18) + "N/A".padEnd(18) + "MISSING"
      rows.push(line)
      divergences.push(line)
      continue
    }

    const diff = ours.fti_score - ronScore
    const absDiff = Math.abs(diff)
    const bandMatch = ronBand === ours.fti_band
    const sign = diff >= 0 ? "+" : ""

    let status: string
    if (absDiff === 0 && bandMatch) {
      status = "✓ exact"
      exact++
    } else if (absDiff <= SCORE_TOLERANCE && bandMatch) {
      status = `~ within ${SCORE_TOLERANCE}pts`
      withinTolerance++
    } else {
      status = absDiff > SCORE_TOLERANCE ? `⚠ SCORE DIFF` : `⚠ BAND DIFF`
      if (!bandMatch) status += " + BAND DIFF"
      diverged++
    }

    const line =
      ccn.padEnd(8) +
      ron.Facility.slice(0, 38).padEnd(40) +
      ronScore.toFixed(1).padEnd(8) +
      ours.fti_score.toFixed(1).padEnd(8) +
      `${sign}${diff.toFixed(1)}`.padEnd(8) +
      ronBandRaw.padEnd(18) +
      ours.fti_band.padEnd(18) +
      status

    rows.push(line)
    if (absDiff > SCORE_TOLERANCE || !bandMatch) divergences.push(line)
  }

  // Summary
  rows.push("")
  rows.push("─".repeat(header.length))
  rows.push(`Total: ${ronData.length}  |  Exact: ${exact}  |  Within ±${SCORE_TOLERANCE}pts: ${withinTolerance}  |  Diverged: ${diverged}  |  Missing: ${missing}`)

  const report = rows.join("\n")
  const reportPath = path.resolve("reference_files/fti_comparison_report.txt")
  fs.writeFileSync(reportPath, report, "utf-8")
  console.log(report)
  console.log(`\nFull report saved to reference_files/fti_comparison_report.txt`)

  if (divergences.length > 0) {
    console.log(`\n⚠  ${divergences.length} facilities need review — see report above.`)
  } else {
    console.log("\n✓ All scores within tolerance. Algorithm validated.")
  }
}

main()
