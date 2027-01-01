"use client"

import { useEffect, useRef } from "react"

const GLYPHS = "ABCDEFGHJKLMNPRSTUVXYZ0123456789"
const DURATION_MS = 420

/** Nama target "terdekripsi" dari kiri ke kanan setiap kali berganti. Pembaca layar mendapat teks asli. */
export function Scramble({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let frame = 0
    let begun = 0
    const tick = (now: number) => {
      begun ||= now
      const progress = Math.min(1, (now - begun) / DURATION_MS)
      const settled = Math.floor(progress * text.length)
      el.textContent =
        text.slice(0, settled) +
        Array.from(text.slice(settled), (c) => (c === " " ? c : GLYPHS[Math.floor(Math.random() * GLYPHS.length)])).join("")
      if (progress < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
      el.textContent = text
    }
  }, [text])
  return (
    <>
      <span className="sr-only">{text}</span>
      <span ref={ref} aria-hidden="true">{text}</span>
    </>
  )
}
