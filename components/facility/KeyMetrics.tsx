import type { Facility } from "@/types/facility"

// CA state averages (CMS national data, California subset)
const CA_AVG_TURNOVER = 37.4
const CA_AVG_NURSE_HOURS = 4.5

interface MetricRowProps {
  label: string
  value: string | null
  sub?: string
  signal?: "good" | "warn" | "bad" | "neutral"
}

function MetricRow({ label, value, sub, signal = "neutral" }: MetricRowProps) {
  const valueColor =
    signal === "good"
      ? "text-emerald-700"
      : signal === "warn"
        ? "text-amber-600"
        : signal === "bad"
          ? "text-red-700"
          : "text-foreground"

  return (
    <div className="flex items-center justify-between py-2.5 border-b last:border-0">
      <div>
        <p className="text-sm text-foreground">{label}</p>
        {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
      </div>
      <span className={`text-sm font-semibold tabular-nums ${valueColor}`}>
        {value ?? "—"}
      </span>
    </div>
  )
}

function turnoverSignal(rate: number): "good" | "warn" | "bad" {
  if (rate <= 30) return "good"
  if (rate <= CA_AVG_TURNOVER + 5) return "warn"
  return "bad"
}

function nurseHoursSignal(hrs: number): "good" | "warn" | "bad" {
  if (hrs >= CA_AVG_NURSE_HOURS + 0.3) return "good"
  if (hrs >= CA_AVG_NURSE_HOURS - 0.5) return "warn"
  return "bad"
}

interface KeyMetricsProps {
  facility: Facility
}

export function KeyMetrics({ facility }: KeyMetricsProps) {
  const nurseHrs = facility.total_nurse_hours ?? null

  return (
    <div>
      <h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">
        Key Metrics
      </h2>
      <div className="divide-y rounded-none border px-4">
        {nurseHrs != null && (
          <MetricRow
            label="Nurse hours per resident / day"
            sub={`CA state average: ${CA_AVG_NURSE_HOURS} hrs — higher is better`}
            value={`${nurseHrs.toFixed(2)} hrs`}
            signal={nurseHoursSignal(nurseHrs)}
          />
        )}
        {facility.staff_turnover_rate != null && (
          <MetricRow
            label="Staff turnover rate"
            sub={`CA state average: ${CA_AVG_TURNOVER}% — lower is better`}
            value={`${facility.staff_turnover_rate.toFixed(1)}%`}
            signal={turnoverSignal(facility.staff_turnover_rate)}
          />
        )}
        {facility.rn_turnover_rate != null && (
          <MetricRow
            label="Registered nurse turnover"
            sub="Lower is better"
            value={`${facility.rn_turnover_rate.toFixed(1)}%`}
            signal={turnoverSignal(facility.rn_turnover_rate)}
          />
        )}
        {facility.most_recent_survey_date != null && (
          <MetricRow
            label="Most recent health inspection"
            sub={
              facility.recent_deficiency_count != null
                ? `${facility.recent_deficiency_count} deficienc${facility.recent_deficiency_count === 1 ? "y" : "ies"} found`
                : undefined
            }
            value={new Date(facility.most_recent_survey_date).toLocaleDateString("en-US", {
              month: "long",
              year: "numeric",
            })}
            signal={
              facility.recent_deficiency_count == null
                ? "neutral"
                : facility.recent_deficiency_count <= 3
                  ? "good"
                  : facility.recent_deficiency_count <= 9
                    ? "warn"
                    : "bad"
            }
          />
        )}
        {facility.infection_citation_count != null && (
          <MetricRow
            label="Infection control citations"
            sub="From CMS infection control inspections — lower is better"
            value={String(facility.infection_citation_count)}
            signal={
              facility.infection_citation_count === 0
                ? "good"
                : facility.infection_citation_count <= 2
                  ? "warn"
                  : "bad"
            }
          />
        )}
        {facility.number_of_residents != null && facility.number_of_certified_beds != null && (
          <MetricRow
            label="Occupancy rate"
            sub={`${Math.round(facility.number_of_residents)} avg. residents / ${facility.number_of_certified_beds} certified beds`}
            value={`${Math.round((facility.number_of_residents / facility.number_of_certified_beds) * 100)}%`}
            signal="neutral"
          />
        )}
      </div>
    </div>
  )
}
