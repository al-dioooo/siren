"use client"

import { usePathname, useRouter } from "next/navigation"
import { useEffect, useEffectEvent, useRef, useState, type CSSProperties, type KeyboardEvent } from "react"
import { Check, ChevronLeft, ChevronRight, X } from "lucide-react"
import { Button } from "@/components/ui/button"

type TourMode = "first-run" | "replay"

interface TourStep {
  /** Nilai atribut data-tour pada elemen yang disorot. */
  target: string
  title: string
  body: string
}

const COMMAND_PATH = "/dashboard"

const TOUR_STEPS: TourStep[] = [
  {
    target: "map",
    title: "Peta mengikuti alert yang dipilih",
    body: "Kartu alert berisi temuan dan tindakannya. Tahan tombol dispatch untuk membuka case. Batas zona, armada, dan heatmap diatur lewat Lapisan.",
  },
  {
    target: "alert-feed",
    title: "Daftar alert adalah sumbu waktu",
    body: "Satu baris satu alert, dan batangnya menunjukkan lama kejadian. Geser sumbu waktu atau tekan Putar ulang untuk melihat pergerakan kapal di peta.",
  },
  {
    target: "feed-filters",
    title: "Persempit daftar",
    body: "Saring menurut severity, pelanggaran, dan rentang waktu. Tekan / untuk mencari dengan kalimat biasa, misalnya “alert kritis minggu ini”.",
  },
  {
    target: "scope-toggle",
    title: "Pilih cakupan data",
    body: "Agency Saya untuk pekerjaan harian. Semua Agency menampilkan gambaran nasional.",
  },
  {
    target: "assistant",
    title: "Tanyakan dasar hukumnya",
    body: "Asisten menjawab pertanyaan hukum perikanan dan kelautan, lengkap dengan kutipan pasal dan tautan sumbernya.",
  },
  {
    target: "nav",
    title: "Pindah antarhalaman",
    body: "Alerts untuk antrean lengkap, Cases untuk penanganan, Vessels dan Dark Vessels untuk menelusuri kapal, Analytics untuk tren.",
  },
]

/** Command dimuat bertahap, jadi targetnya ditunggu sebentar. */
const TARGET_TIMEOUT_MS = 3_000
const TARGET_POLL_MS = 100
const PADDING = 6
const RADIUS = 12
const GAP = 14
/** Ruang minimum supaya dialog muat di atas atau di bawah sorotan. */
const DIALOG_SPACE = 250
const DIALOG_WIDTH = 368

interface Spot {
  left: number
  top: number
  right: number
  bottom: number
}

function targetElement({ target }: TourStep): HTMLElement | null {
  const element = document.querySelector<HTMLElement>(`[data-tour="${target}"]`)
  const rect = element?.getBoundingClientRect()
  return rect && rect.width > 8 && rect.height > 8 ? element : null
}

/** Kotak sorotan, dipotong ke viewport. */
function spotFor(step: TourStep): Spot | null {
  const rect = targetElement(step)?.getBoundingClientRect()
  if (!rect) return null
  return {
    left: Math.max(0, rect.left - PADDING),
    top: Math.max(0, rect.top - PADDING),
    right: Math.min(window.innerWidth, rect.right + PADDING),
    bottom: Math.min(window.innerHeight, rect.bottom + PADDING),
  }
}

/** Tirai dengan satu lubang. Urutan perintahnya tetap supaya pergantian langkah bisa ditransisikan. */
function curtainPath({ left, top, right, bottom }: Spot): string {
  const r = Math.max(0, Math.min(RADIUS, (right - left) / 2, (bottom - top) / 2))
  const corner = (x: number, y: number) => `A${r} ${r} 0 0 1 ${x} ${y}`
  return `path(evenodd, "M0 0H${window.innerWidth}V${window.innerHeight}H0Z M${left + r} ${top}H${right - r}${corner(right, top + r)}V${bottom - r}${corner(right - r, bottom)}H${left + r}${corner(left, bottom - r)}V${top + r}${corner(left + r, top)}Z")`
}

function dialogPosition(spot: Spot | null): CSSProperties {
  if (!spot) return { left: 16, bottom: 16 }
  const left = Math.max(16, Math.min(spot.left + PADDING, window.innerWidth - DIALOG_WIDTH - 16))
  if (window.innerHeight - spot.bottom >= DIALOG_SPACE) return { left, top: spot.bottom + GAP }
  if (spot.top >= DIALOG_SPACE) return { left, bottom: window.innerHeight - spot.top + GAP }
  return { left: Math.max(16, left), bottom: window.innerHeight - spot.bottom + GAP + PADDING }
}

/**
 * Tur Command. First-run menunggu sampai pengguna berada di Command dan
 * menyimpan status selesai; replay membuka Command lebih dulu. Target yang
 * tidak tampil di layar ini, misalnya navigasi di ponsel, tidak diikutkan.
 */
export function OnboardingTour({ mode, onClose }: { mode: TourMode; onClose: () => void }) {
  const pathname = usePathname()
  const router = useRouter()
  const [steps, setSteps] = useState<TourStep[] | null>(null)
  const onCommand = pathname === COMMAND_PATH

  useEffect(() => {
    if (mode === "replay" && !onCommand) router.push(COMMAND_PATH)
  }, [mode, onCommand, router])

  const close = useEffectEvent(onClose)
  useEffect(() => {
    if (!onCommand) return
    let waited = 0
    const interval = setInterval(() => {
      waited += TARGET_POLL_MS
      if (!targetElement(TOUR_STEPS[0]!) && waited < TARGET_TIMEOUT_MS) return
      clearInterval(interval)
      const visible = TOUR_STEPS.filter(targetElement)
      if (visible.length > 0) setSteps(visible)
      else close()
    }, TARGET_POLL_MS)
    return () => clearInterval(interval)
  }, [onCommand])

  if (!steps || !onCommand) return null
  return (
    <TourDialog
      steps={steps}
      onClose={() => {
        if (mode === "first-run") void persistCompletion()
        onClose()
      }}
    />
  )
}

function TourDialog({ steps, onClose }: { steps: TourStep[]; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const nextButton = useRef<HTMLButtonElement>(null)
  const [index, setIndex] = useState(0)
  const [spot, setSpot] = useState(() => spotFor(steps[0]!))
  const step = steps[index]!
  const last = index === steps.length - 1

  // <dialog> modal: isi halaman inert, fokus terkurung, dan kembali saat ditutup.
  useEffect(() => {
    const element = dialog.current!
    element.showModal()
    nextButton.current!.focus()
    return () => {
      element.close()
      // Pemicu replay ada di halaman lain yang sudah dilepas: fokus pindah ke konten.
      if (document.activeElement === document.body) {
        const content = document.getElementById("konten")
        content?.setAttribute("tabindex", "-1")
        content?.focus({ preventScroll: true })
      }
    }
  }, [])

  useEffect(() => {
    const measure = () => setSpot(spotFor(step))
    targetElement(step)?.scrollIntoView({ block: "nearest" })
    const frame = requestAnimationFrame(measure)
    window.addEventListener("scroll", measure, true)
    window.addEventListener("resize", measure)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", measure, true)
      window.removeEventListener("resize", measure)
    }
  }, [step])

  const next = () => (last ? onClose() : setIndex(index + 1))
  const previous = () => {
    setIndex(Math.max(0, index - 1))
    // Tombol "Sebelumnya" hilang di langkah pertama; fokus tidak boleh ikut hilang.
    if (index === 1) nextButton.current!.focus()
  }

  // Pintasan halaman (/, J, K, ⌘K) tidak boleh berjalan di belakang tur.
  const onKeyDown = (event: KeyboardEvent) => {
    event.stopPropagation()
    if (event.key === "Escape") {
      // Tanpa interaksi sebelumnya, Chrome menutup <dialog> tanpa event cancel.
      event.preventDefault()
      onClose()
    }
    if (event.key === "ArrowRight") next()
    if (event.key === "ArrowLeft") previous()
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby="tour-title"
      aria-describedby="tour-body"
      onKeyDown={onKeyDown}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      className="fixed inset-0 m-0 size-full max-h-none max-w-none bg-transparent text-foreground backdrop:bg-transparent"
    >
      {/* mousedown dicegah supaya klik di luar tidak melepas fokus dari tur. */}
      <div aria-hidden="true" onMouseDown={(event) => event.preventDefault()} className="absolute inset-0">
        <div
          className="absolute inset-0 bg-background/80 transition-[clip-path] duration-320 ease-(--ease-out-expo)"
          style={spot ? { clipPath: curtainPath(spot) } : undefined}
        />
        {spot && (
          <div
            className="absolute rounded-xl border-2 border-primary-ink transition-[left,top,width,height] duration-320 ease-(--ease-out-expo)"
            style={{ left: spot.left, top: spot.top, width: spot.right - spot.left, height: spot.bottom - spot.top }}
          />
        )}
      </div>

      <section className="absolute w-92 max-w-[calc(100vw-2rem)] rounded-2xl border border-input bg-popover p-5" style={dialogPosition(spot)}>
        <div aria-live="polite">
          <div key={step.target} className="animate-rise">
            <h2 id="tour-title" className="text-balance font-semibold text-lg leading-snug">{step.title}</h2>
            <p id="tour-body" className="mt-1.5 text-[0.9375rem] text-muted-foreground leading-relaxed">{step.body}</p>
          </div>
        </div>
        <div className="mt-5 flex items-center gap-2">
          <p className="mr-auto text-muted-foreground text-xs tabular-nums">{index + 1} dari {steps.length}</p>
          {!last && <Button variant="ghost" onClick={onClose}><X aria-hidden="true" />Lewati</Button>}
          {index > 0 && (
            <Button variant="outline" size="icon" aria-label="Langkah sebelumnya" onClick={previous}>
              <ChevronLeft aria-hidden="true" />
            </Button>
          )}
          <Button ref={nextButton} onClick={next}>
            {last && <Check aria-hidden="true" />}
            {last ? "Selesai" : "Lanjut"}
            {!last && <ChevronRight aria-hidden="true" />}
          </Button>
        </div>
      </section>
    </dialog>
  )
}

/** Dicoba dua kali; bila tetap gagal, tur muncul lagi di kunjungan berikutnya. */
async function persistCompletion() {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    if (attempt > 0) {
      const { promise, resolve } = Promise.withResolvers<void>()
      setTimeout(resolve, 500)
      await promise
    }
    const saved = await fetch("/api/v1/me/tutorial-complete", { method: "POST" }).then((res) => res.ok, () => false)
    if (saved) return
  }
  console.warn("[tutorial] gagal menyimpan status selesai")
}
