const TIME_ZONE = "Asia/Jakarta"

const rtf = new Intl.RelativeTimeFormat("id-ID", { numeric: "always" })

export function relativeTime(iso: string): string {
  const minutes = Math.round((Date.now() - new Date(iso).getTime()) / 60_000)
  if (minutes < 1) return "baru saja"
  if (minutes < 60) return rtf.format(-minutes, "minute")
  if (minutes < 24 * 60) return rtf.format(-Math.round(minutes / 60), "hour")
  return rtf.format(-Math.round(minutes / (24 * 60)), "day")
}

/** Umur singkat untuk ruang sempit: "7 mnt", "3 jam", "2 hari". */
export function formatAge(ms: number): string {
  const minutes = Math.round(ms / 60_000)
  if (minutes < 1) return "< 1 mnt"
  if (minutes < 60) return `${minutes} mnt`
  if (minutes < 24 * 60) return `${Math.round(minutes / 60)} jam`
  return `${Math.round(minutes / (24 * 60))} hari`
}

const dateTime = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short", timeZone: TIME_ZONE })

export function formatDateTime(iso: string): string {
  return `${dateTime.format(new Date(iso))} WIB`
}

const clock = new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit", timeZone: TIME_ZONE })

/** Jam WIB tanpa tanggal: "08.20". */
export function formatClock(ms: number): string {
  return clock.format(ms)
}

const day = new Intl.DateTimeFormat("id-ID", { weekday: "short", day: "numeric", timeZone: TIME_ZONE })

/** Hari ringkas WIB: "Sen 21". */
export function formatDay(ms: number): string {
  return day.format(ms).replace(",", "")
}
