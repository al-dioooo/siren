import Image from "next/image"
import Link from "next/link"
import type { ReactNode } from "react"
import { ArrowDown, ChevronDown, ExternalLink, FileText, LogIn } from "lucide-react"
import { Logo } from "@/components/shared"
import { Button } from "@/components/ui/button"
import { DispatchDemo } from "./dispatch-demo"
import { ReplayHero } from "./replay-hero"
import { RulePatterns } from "./rule-patterns"

/** Kutipan dari korpus hukum SIREN, sama dengan yang dipakai asisten. */
const AIS_ARTICLE = {
  lawRef: "PM 7/2021 Pasal 6",
  body: "Nakhoda kapal berbendera Indonesia dan kapal asing yang berlayar di wilayah perairan Indonesia wajib memasang dan mengaktifkan Sistem Identifikasi Otomatis (Automatic Identification System/AIS) secara terus-menerus; menonaktifkan AIS tanpa alasan yang sah dikenai sanksi sesuai ketentuan peraturan perundang-undangan.",
  sourceUrl: "https://peraturan.go.id/id/permenhub-no-pm-7-tahun-2021",
} as const

const EVIDENCE_PAGES = [
  { src: "/landing/evidence-1.webp", alt: "Halaman pertama berkas bukti: identitas kapal, peta lokasi, dan analisis SIREN." },
  { src: "/landing/evidence-2.webp", alt: "Halaman kedua berkas bukti: kronologi penanganan dan dasar hukum." },
] as const

export function LandingPage() {
  return (
    <>
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b bg-background px-5 md:px-10">
        <Logo />
        <Button variant="outline" render={<Link href="/login" />}><LogIn aria-hidden="true" />Masuk</Button>
      </header>

      <main>
        <ReplayHero>
          <h1 id="judul" className="text-balance font-semibold text-[2.25rem] leading-[1.05] sm:text-6xl xl:text-7xl">
            Putar ulang saat kapal menghilang
          </h1>
          <p className="mt-5 max-w-[46ch] text-base text-muted-foreground leading-relaxed sm:text-lg">
            SIREN mendeteksi illegal fishing di perairan Indonesia, meneruskan kasusnya ke agency yang berwenang, dan menyusun buktinya.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Button size="xl" className="px-7 max-sm:px-5" render={<Link href="/login" />}><LogIn aria-hidden="true" />Masuk</Button>
            <Button size="xl" variant="ghost" className="max-sm:px-2.5" render={<a href="#deteksi" />}>
              Lihat cara kerjanya
              <ArrowDown aria-hidden="true" />
            </Button>
          </div>
        </ReplayHero>

        <Section id="deteksi" title="Lima aturan membaca pola gerak kapal" lead="AIS gap di atas hanya salah satunya. SIREN memeriksa posisi kapal terhadap lima pola, lalu membuat alert begitu satu terpenuhi.">
          <RulePatterns />
        </Section>

        <Section
          id="dispatch"
          title="Tahan satu tombol, case terbuka di agency yang tepat"
          lead="SIREN memilih agency dari jenis pelanggaran, bendera kapal, dan severity. Bila kewenangannya berbeda, case diserahkan beserta alasannya, dan setiap langkah tercatat di audit."
        >
          <DispatchDemo />
        </Section>

        <Section id="bukti" title="Berkas bukti tersusun dari kasus yang sama" lead="Lokasi, analisis, kronologi penanganan, dan dasar hukum keluar sebagai satu PDF dengan kolom tanda tangan.">
          <div className="grid items-start gap-12 lg:grid-cols-[1.35fr_1fr] lg:gap-16">
            <div>
              <div className="grid grid-cols-2 gap-3 sm:gap-5">
                {EVIDENCE_PAGES.map(({ src, alt }) => (
                  <Image key={src} src={src} alt={alt} width={910} height={1287} sizes="(min-width: 64rem) 30vw, 46vw" className="w-full rounded-md" />
                ))}
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <p className="text-muted-foreground">Berkas contoh dari data demo.</p>
                <Button variant="outline" render={<a href="/sample-evidence.pdf" target="_blank" rel="noreferrer" />}>
                  <FileText aria-hidden="true" />
                  Buka contoh PDF
                </Button>
              </div>
            </div>

            <div>
              <h3 className="text-balance font-semibold text-2xl leading-snug">Asisten menjawab dengan pasal yang bisa dibuka</h3>
              <p className="mt-2 text-base text-muted-foreground leading-relaxed">Operator bertanya dengan kalimat biasa. Jawabannya selalu membawa kutipan dan tautan ke sumbernya.</p>
              <p className="mt-7 ml-auto w-fit max-w-[90%] rounded-2xl bg-secondary px-4 py-2.5 text-base">Apa sanksi mematikan AIS di perairan Indonesia?</p>
              <p className="mt-5 text-base leading-relaxed">
                Menurut {AIS_ARTICLE.lawRef}, nakhoda wajib mengaktifkan AIS secara terus-menerus. Mematikannya tanpa alasan yang sah dikenai sanksi sesuai peraturan perundang-undangan.
              </p>
              <details className="group mt-4 rounded-lg border">
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 rounded-lg px-4 py-2 font-semibold outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
                  {AIS_ARTICLE.lawRef}
                  <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180" />
                </summary>
                <div className="space-y-3 px-4 pt-1 pb-4">
                  <blockquote className="text-[0.9375rem] leading-relaxed">{AIS_ARTICLE.body}</blockquote>
                  <a href={AIS_ARTICLE.sourceUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-sm font-semibold underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    Buka sumber
                    <ExternalLink className="size-3.5" aria-hidden="true" />
                  </a>
                </div>
              </details>
              <p className="mt-3 text-muted-foreground">Contoh percakapan.</p>
            </div>
          </div>
        </Section>

        <section aria-labelledby="judul-command" className="overflow-hidden border-t bg-card px-5 pt-20 md:px-10 lg:pt-28">
          <div className="mx-auto max-w-330">
            <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
              <div>
                <h2 id="judul-command" className="max-w-[18ch] text-balance font-semibold text-4xl leading-[1.1] sm:text-5xl">Semuanya dari satu peta</h2>
                <p className="mt-4 max-w-[52ch] text-base text-muted-foreground leading-relaxed sm:text-lg">Command menyatukan zona, kapal, alert, dan sumbu waktunya. Sumbu waktu yang Anda geser tadi juga ada di sini.</p>
              </div>
              <Button size="xl" className="px-7" render={<Link href="/login" />}><LogIn aria-hidden="true" />Masuk</Button>
            </div>
            <Image
              src="/landing/command.webp"
              alt="Layar Command: peta Indonesia dengan zona dan kapal, kartu alert terpilih, dan daftar alert pada sumbu waktu."
              width={2880}
              height={1800}
              sizes="(min-width: 87.5rem) 82.5rem, 100vw"
              className="mt-12 w-full rounded-t-2xl border border-b-0 max-sm:h-88 max-sm:object-cover max-sm:object-left"
            />
          </div>
        </section>
      </main>

      <footer className="flex flex-wrap items-center justify-between gap-x-8 gap-y-2 border-t px-5 py-6 text-muted-foreground md:px-10">
        <p>SIREN, Spatial Intelligence for Illegal Fishing Response</p>
        <p>Tampilan Command memakai data contoh. Garis pantai: Natural Earth.</p>
      </footer>
    </>
  )
}

function Section({ id, title, lead, children }: { id: string; title: string; lead: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`judul-${id}`} className="scroll-mt-14 px-5 py-20 md:px-10 lg:py-28">
      <div className="mx-auto max-w-330">
        <h2 id={`judul-${id}`} className="max-w-[24ch] text-balance font-semibold text-4xl leading-[1.1] sm:text-5xl">{title}</h2>
        <p className="mt-4 mb-12 max-w-[60ch] text-base text-muted-foreground leading-relaxed sm:text-lg">{lead}</p>
        {children}
      </div>
    </section>
  )
}
