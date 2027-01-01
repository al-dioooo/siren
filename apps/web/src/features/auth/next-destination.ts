const HOME = "/dashboard"

/**
 * Tujuan setelah login. `next` datang dari URL, jadi hanya alamat di origin
 * sendiri yang diikuti. Hasilnya URL utuh, bukan path: path seperti
 * "//situs-lain" akan dibaca router sebagai origin lain.
 */
export function nextDestination(next: string | null, origin: string): string {
  if (!next || !URL.canParse(next, origin)) return HOME
  const url = new URL(next, origin)
  return url.origin === origin ? url.href : HOME
}
