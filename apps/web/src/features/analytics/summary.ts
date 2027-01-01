import { RULE_LABELS, SEVERITIES, type AgencyCode, type RuleType, type Severity } from "@siren/shared/constants"

/** Jawaban GET /api/v1/stats/daily. Hari dihitung dalam UTC oleh matview. */
export interface DailyStats {
  from: string
  to: string
  agency: AgencyCode | null
  rows: {
    day: string
    agencyCode: AgencyCode | null
    ruleType: RuleType
    severity: Severity
    count: number
  }[]
}

export interface Slice<T> {
  key: T
  count: number
}

export interface AnalyticsSummary {
  total: number
  days: string[]
  /** Jumlah per hari, sejajar dengan `days`. */
  daily: Record<Severity, number[]>
  severities: Slice<Severity>[]
  rules: Slice<RuleType>[]
  agencies: Slice<AgencyCode | null>[]
  /** Kalimat yang menjelaskan isi data, kalimat pertama paling penting. */
  headline: string
  details: string[]
  /** Hari tertinggi dan rata-rata harian. */
  dailyNote: string
}

/** Matview alert_stats_daily hanya menyimpan 90 hari terakhir. */
export const RETENTION_DAYS = 90
const DAY_MS = 86_400_000
/** Paruh yang lebih pendek dari ini terlalu acak untuk dibandingkan. */
const MIN_COMPARE_DAYS = 3
/** Di bawah jumlah ini persentase menyesatkan, jadi sebut angkanya saja. */
const MIN_PERCENT_BASE = 20
const STABLE_RATIO = 0.05

const number = new Intl.NumberFormat("id-ID")
const average = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 })
const percent = new Intl.NumberFormat("id-ID", { style: "percent", maximumFractionDigits: 0 })
const list = new Intl.ListFormat("id-ID")
const shortDay = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", timeZone: "UTC" })
const longDay = new Intl.DateTimeFormat("id-ID", { dateStyle: "long", timeZone: "UTC" })

export const formatCount = (value: number) => number.format(value)
export const formatShare = (value: number) => percent.format(value)
export const formatShortDay = (day: string) => shortDay.format(Date.parse(day))
export const formatLongDay = (day: string) => longDay.format(Date.parse(day))

export function addDays(day: string, delta: number): string {
  return new Date(Date.parse(day) + delta * DAY_MS).toISOString().slice(0, 10)
}

/** Jumlah hari dari `from` sampai `to`, keduanya ikut dihitung. */
export function countDays(from: string, to: string): number {
  return Math.round((Date.parse(to) - Date.parse(from)) / DAY_MS) + 1
}

/** Hari penuh pertama dan terakhir yang dicakup jawaban API. */
export function statsRange({ from, to }: DailyStats): { from: string; to: string } {
  const first = from.slice(0, 10)
  // Hari di matview jatuh tepat 00.00, jadi `from` di tengah hari melewatkan hari itu.
  return { from: Date.parse(from) > Date.parse(first) ? addDays(first, 1) : first, to: to.slice(0, 10) }
}

function tally<T>(rows: DailyStats["rows"], key: (row: DailyStats["rows"][number]) => T): Slice<T>[] {
  const totals = new Map<T, number>()
  for (const row of rows) totals.set(key(row), (totals.get(key(row)) ?? 0) + row.count)
  return Array.from(totals, ([key, count]) => ({ key, count })).sort((a, b) => b.count - a.count)
}

const sum = (rows: DailyStats["rows"]) => rows.reduce((total, row) => total + row.count, 0)
const between = (rows: DailyStats["rows"], from: string, to: string) => rows.filter((row) => row.day >= from && row.day <= to)

/** Ringkas statistik harian. Kembalikan null bila rentang tidak berisi alert. */
export function summarize(stats: DailyStats, today: string): AnalyticsSummary | null {
  const { rows } = stats
  const total = sum(rows)
  if (total === 0) return null

  const observed = rows.map((row) => row.day).sort()
  const firstObserved = observed[0]!
  const lastObserved = observed[observed.length - 1]!
  const range = statsRange(stats)
  // Hari tanpa alert tetap digambar sebagai nol, tetapi hanya sejauh data memang disimpan.
  const from = [firstObserved, [range.from, addDays(today, 1 - RETENTION_DAYS)].sort()[1]!].sort()[0]!
  const to = [lastObserved, [range.to, today].sort()[0]!].sort()[1]!
  const days = Array.from({ length: countDays(from, to) }, (_, i) => addDays(from, i))

  const position = new Map(days.map((day, i) => [day, i]))
  const daily: Record<Severity, number[]> = {
    critical: days.map(() => 0),
    high: days.map(() => 0),
    medium: days.map(() => 0),
    low: days.map(() => 0),
  }
  const totals = days.map(() => 0)
  for (const row of rows) {
    const i = position.get(row.day)!
    daily[row.severity][i]! += row.count
    totals[i]! += row.count
  }

  const rules = tally(rows, (row) => row.ruleType)
  const peak = totals.indexOf(Math.max(...totals))
  const change = compareHalves(rows, from, lastObserved, today)
  const agency = stats.agency ? ` untuk ${stats.agency.replace("_", " ")}` : ""

  const topCount = rules[0]!.count
  const leaders = rules.filter((rule) => rule.count === topCount).map((rule) => RULE_LABELS[rule.key])
  const busiest =
    leaders.length === 1
      ? `${leaders[0]} paling sering terdeteksi: ${formatCount(topCount)} alert, ${formatShare(topCount / total)} dari total.`
      : `${list.format(leaders)} paling sering terdeteksi, masing-masing ${formatCount(topCount)} alert.`

  return {
    total,
    days,
    daily,
    severities: SEVERITIES.map((key) => ({ key, count: daily[key].reduce((a, b) => a + b, 0) })),
    rules,
    agencies: tally(rows, (row) => row.agencyCode),
    headline: `${formatCount(total)} alert${agency} dalam ${days.length} hari${change ? `, ${change.trend}` : ""}.`,
    details: [...(change ? [change.detail] : []), busiest, ...(change?.rule ? [change.rule] : [])],
    dailyNote: `Tertinggi ${formatCount(totals[peak]!)} alert pada ${formatLongDay(days[peak]!)}. Rata-rata ${average.format(total / days.length)} per hari.`,
  }
}

/** Bandingkan paruh akhir rentang dengan paruh sebelumnya, sama panjang dan hanya hari penuh. */
function compareHalves(rows: DailyStats["rows"], from: string, lastObserved: string, today: string) {
  // Hari ini belum selesai. Matview juga bisa tertinggal, jadi jangan melewati hari terakhir yang berisi data.
  const end = lastObserved >= today ? addDays(today, -1) : lastObserved
  const half = Math.floor(countDays(from, end) / 2)
  if (half < MIN_COMPARE_DAYS) return null

  const laterStart = addDays(end, 1 - half)
  const earlierStart = addDays(laterStart, -half)
  const earlierRows = between(rows, earlierStart, addDays(laterStart, -1))
  const laterRows = between(rows, laterStart, end)
  const earlier = sum(earlierRows)
  const later = sum(laterRows)
  if (earlier === 0) return null

  const ratio = (later - earlier) / earlier
  const stable = Math.abs(ratio) < STABLE_RATIO
  const direction = later > earlier ? "naik" : "turun"
  const size = earlier >= MIN_PERCENT_BASE ? ` ${formatShare(Math.abs(ratio))}` : ""
  const period = `${formatShortDay(laterStart)} sampai ${formatShortDay(end)}`

  const before = new Map(tally(earlierRows, (row) => row.ruleType).map(({ key, count }) => [key, count]))
  const after = new Map(tally(laterRows, (row) => row.ruleType).map(({ key, count }) => [key, count]))
  const shifts = [...new Set([...before.keys(), ...after.keys()])]
    .map((key) => ({ key, was: before.get(key) ?? 0, now: after.get(key) ?? 0 }))
    .sort((a, b) => Math.abs(b.now - b.was) - Math.abs(a.now - a.was))
  const shift = shifts[0]

  return {
    trend: stable ? "jumlahnya stabil" : later > earlier ? "dan jumlahnya naik" : "dan jumlahnya turun",
    detail: `${period} mencatat ${formatCount(later)} alert, ${
      stable ? "hampir sama dengan" : `${direction}${size} dari`
    } ${formatCount(earlier)} pada ${half} hari sebelumnya.`,
    rule:
      shift && shift.now !== shift.was
        ? `Perubahan terbesar: ${RULE_LABELS[shift.key]}, ${shift.now > shift.was ? "naik" : "turun"} dari ${formatCount(shift.was)} menjadi ${formatCount(shift.now)}.`
        : null,
  }
}
