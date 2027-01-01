import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { Logo } from "@/components/shared"
import { Button } from "@/components/ui/button"

export default function NotFound() {
  return (
    <main className="flex min-h-svh flex-1 flex-col px-6 py-5 md:px-10">
      <Logo />
      <div className="m-auto w-full max-w-md py-10">
        {/* Bahasa visual AIS gap: lintasan yang putus. */}
        <svg viewBox="0 0 400 48" aria-hidden="true" fill="none" strokeWidth="2" strokeLinecap="round" className="mb-8 w-full">
          <path d="M2 40 L70 30 L132 34 L190 22" className="stroke-foreground" />
          <path d="M190 22 L382 12" strokeDasharray="5 8" className="stroke-severity-critical" />
          <circle cx="190" cy="22" r="4" className="fill-foreground" />
          <circle cx="390" cy="11.5" r="7" strokeDasharray="4 4" className="stroke-foreground" />
        </svg>
        <h1 className="text-balance font-semibold text-3xl">Halaman tidak ditemukan</h1>
        <p className="mt-2 mb-6 text-base text-muted-foreground">Alamatnya keliru atau halamannya sudah dipindah. Periksa tautannya, atau mulai lagi dari halaman utama.</p>
        {/* "/" mengarahkan pengguna yang sudah masuk ke Command. */}
        <Button size="lg" render={<Link href="/" />}><ArrowLeft aria-hidden="true" />Ke halaman utama</Button>
      </div>
    </main>
  )
}
