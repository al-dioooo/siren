import type { ReactNode } from "react"
import { RULE_LABELS, RULE_THRESHOLDS, RULE_TYPES, type RuleType } from "@siren/shared/constants"

const decimal = new Intl.NumberFormat("id-ID")
const T = RULE_THRESHOLDS

const CONDITIONS: Record<RuleType, string> = {
  zone_violation: "Kapal asing beroperasi di perairan Indonesia, atau kapal lokal keluar dari zona izinnya.",
  ais_gap: `Kapal berhenti mengirim posisi lebih dari ${T.AIS_GAP_HOURS} jam.`,
  loitering_mpa: `Kapal bertahan di kawasan konservasi lebih dari ${T.LOITERING_MIN_MINUTES} menit dengan kecepatan di bawah ${T.LOITERING_MAX_SOG_KNOTS} knot.`,
  suspicious_encounter: `Dua kapal berdampingan dalam jarak ${T.ENCOUNTER_MAX_DISTANCE_M} meter selama ${T.ENCOUNTER_MIN_HOURS} jam atau lebih.`,
  behavior_mismatch: `Kapal kargo atau tanker bergerak ${decimal.format(T.FISHING_PATTERN_SOG_MIN)} sampai ${decimal.format(T.FISHING_PATTERN_SOG_MAX)} knot dan sering berbelok, seperti sedang menangkap ikan.`,
}

/** Pola lintasan tiap aturan pada kanvas 600 × 84. */
const TRACKS: Record<RuleType, ReactNode> = {
  zone_violation: (
    <>
      <path d="M318 0C300 26 342 50 322 84" className="stroke-jurisdiction" strokeDasharray="9 4 2 4" />
      <path d="M8 66 110 58 220 46 318 42 420 32" />
    </>
  ),
  ais_gap: (
    <>
      <path d="M8 58 90 50 190 54" />
      <path d="M190 54 420 32" className="stroke-severity-critical" strokeDasharray="3 7" />
      <path d="M420 32 500 28 592 34" />
    </>
  ),
  loitering_mpa: (
    <>
      <path d="M292 12 428 2 520 24 532 62 440 82 316 76 268 46Z" className="fill-jurisdiction/15" stroke="none" />
      <path d="M8 24 130 34 250 42 330 40C372 38 386 20 410 26S420 58 394 60 356 40 384 34 446 34 440 52 398 68 404 50 420 40 420 42" />
    </>
  ),
  suspicious_encounter: (
    <>
      <path d="M8 14C110 16 170 38 250 38H430C490 38 530 22 592 10" />
      <path d="M8 76C120 74 180 50 250 48H430C490 48 540 62 592 74" />
    </>
  ),
  behavior_mismatch: <path d="M8 44 120 42 158 16 196 68 236 18 274 66 316 20 352 64 396 22 420 42" />,
}

/** Titik saat aturan terpenuhi. */
const DETECTED_AT: Record<RuleType, readonly [number, number]> = {
  zone_violation: [420, 32],
  ais_gap: [420, 32],
  loitering_mpa: [420, 42],
  suspicious_encounter: [420, 43],
  behavior_mismatch: [420, 42],
}

export function RulePatterns() {
  return (
    <ul className="divide-y border-y">
      {RULE_TYPES.map((rule) => {
        const [x, y] = DETECTED_AT[rule]
        return (
          <li key={rule} className="grid items-center gap-x-10 gap-y-3 py-5 lg:grid-cols-[15rem_1fr_21rem]">
            <h3 className="text-balance font-semibold text-lg leading-snug">{RULE_LABELS[rule]}</h3>
            <svg viewBox="0 0 600 84" aria-hidden="true" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-full stroke-foreground max-lg:order-last">
              {TRACKS[rule]}
              <circle cx={x} cy={y} r="17" className="stroke-detection" />
              <circle cx={x} cy={y} r="5" className="fill-detection" stroke="none" />
            </svg>
            <p className="max-w-[60ch] text-pretty text-base text-muted-foreground">{CONDITIONS[rule]}</p>
          </li>
        )
      })}
    </ul>
  )
}
