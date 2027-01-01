"use client"

import { useEffect, useEffectEvent, useState, type ReactNode } from "react"
import { Check, type LucideIcon } from "lucide-react"
import { Button, type ButtonProps } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/** Selaras dengan transisi .hold-fill dan .hold-ring di globals.css. */
const HOLD_MS = 800
/** Tanda centang terlihat selama ini sebelum tombolnya diganti langkah berikutnya. */
const DONE_MS = 600

type HoldVariant = Extract<ButtonProps["variant"], "default" | "outline" | "destructive-outline">

const FILL: Record<HoldVariant, string> = {
  default: "bg-black/35",
  outline: "bg-primary",
  "destructive-outline": "bg-destructive",
}

/** Tahan hasil baru sebentar supaya centang di HoldButton sempat terbaca. */
export function holdDone(): Promise<void> {
  const { promise, resolve } = Promise.withResolvers<void>()
  setTimeout(resolve, DONE_MS)
  return promise
}

/** Tahan untuk mengonfirmasi aksi berakibat nyata, tanpa dialog. Spasi dan Enter juga bisa ditahan. */
export function HoldButton({
  icon: Icon,
  onConfirm,
  loading = false,
  done = false,
  disabled,
  variant = "default",
  size,
  children,
}: {
  icon: LucideIcon
  onConfirm: () => void
  loading?: boolean
  /** Aksi berhasil: ikon menjadi centang. Pasangkan dengan `holdDone()`. */
  done?: boolean
  disabled?: boolean
  variant?: HoldVariant
  size?: ButtonProps["size"]
  children: ReactNode
}) {
  const [holding, setHolding] = useState(false)
  // Isian tetap penuh sampai hasilnya datang; hanya untuk tombol yang memang ditahan.
  const [confirmed, setConfirmed] = useState(false)
  const confirm = useEffectEvent(() => {
    setHolding(false)
    setConfirmed(true)
    onConfirm()
  })
  useEffect(() => {
    if (!holding) return
    const timer = setTimeout(() => confirm(), HOLD_MS)
    return () => clearTimeout(timer)
  }, [holding])

  const begin = () => {
    setConfirmed(false)
    setHolding(true)
  }
  const release = () => setHolding(false)
  return (
    <Button
      variant={variant}
      size={size}
      loading={loading && !done}
      disabled={disabled || done}
      data-holding={holding || (confirmed && (loading || done)) || undefined}
      title="Tekan dan tahan untuk mengonfirmasi"
      className={cn("touch-none select-none gap-2.5 overflow-hidden", variant !== "default" && "data-holding:text-white", done && "disabled:opacity-100")}
      onPointerDown={(e) => {
        if (e.button === 0) begin()
      }}
      onPointerUp={release}
      onPointerLeave={release}
      onPointerCancel={release}
      onBlur={release}
      onKeyUp={release}
      onKeyDown={(e) => {
        if (e.key !== " " && e.key !== "Enter") return
        e.preventDefault()
        if (!e.repeat) begin()
      }}
    >
      <span aria-hidden="true" className={cn("hold-fill absolute inset-0", FILL[variant])} />
      <span aria-hidden="true" data-slot="button-icon" className="relative -mx-0.5 grid size-4.5 place-items-center sm:size-4">
        {done ? <Check className="animate-confirm" /> : <Icon />}
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="-rotate-90 absolute -inset-[5px] size-auto! m-0! opacity-100">
          <circle cx="12" cy="12" r="11" pathLength="1" className="hold-ring" />
        </svg>
      </span>
      <span className="relative">{children}</span>
    </Button>
  )
}
