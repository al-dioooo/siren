"use client"

import { useEffect, useRef, useState } from "react"
import { usePathname, useRouter } from "next/navigation"
import { Search } from "lucide-react"
import type { SearchFilter } from "@siren/shared/constants"
import { Button } from "@/components/ui/button"
import { Dialog, DialogDescription, DialogHeader, DialogPanel, DialogPopup, DialogTitle } from "@/components/ui/dialog"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { Kbd } from "@/components/ui/kbd"

const EXAMPLES = ["alert kritis minggu ini", "ais gap di WPP-711", "kapal asing bulan lalu"]
const QUEUE_PATH = "/dashboard/alerts"

/**
 * Pencarian bahasa sehari-hari: kalimat diterjemahkan API menjadi filter URL.
 * Dari Command, rentang 24 jam dan 7 hari dipetakan ke sumbu waktu; yang lebih
 * lama dibuka di antrean Alerts.
 */
export function NlSearch() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [state, setState] = useState<"idle" | "loading" | "failed">("idle")
  const input = useRef<HTMLInputElement>(null)
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "/" || (event.target as HTMLElement).closest("input, textarea, [contenteditable]")) return
      event.preventDefault()
      setOpen(true)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  async function run(text: string) {
    const sentence = text.trim()
    if (!sentence || state === "loading") return
    setQuery(sentence)
    setState("loading")
    const filter = await fetch("/api/v1/search/parse", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: sentence }),
    })
      .then(async (res) => (res.ok ? ((await res.json()) as { filter: SearchFilter }).filter : null))
      .catch(() => null)
    if (!filter) {
      setState("failed")
      return
    }

    const onCommand = pathname === "/dashboard" && filter.since !== "30d"
    const current = new URLSearchParams(window.location.search)
    // Di Command, lapisan dan rentang yang sedang dipakai tetap; filter lama diganti seluruhnya.
    const params = onCommand ? current : new URLSearchParams(current.has("scope") ? { scope: current.get("scope")! } : undefined)
    for (const [key, value] of Object.entries(filter)) {
      const name = onCommand && key === "since" ? "range" : key
      if (value) params.set(name, value)
      else if (name !== "range") params.delete(name)
    }
    router.push(`${onCommand ? pathname : QUEUE_PATH}?${params}`)
    setOpen(false)
    setQuery("")
    setState("idle")
  }

  return (
    <>
      <Button variant="outline" aria-keyshortcuts="/" onClick={() => setOpen(true)} className="text-muted-foreground max-xl:size-9 max-xl:px-0 xl:w-60 xl:justify-start sm:max-xl:size-8">
        <Search aria-hidden="true" />
        <span className="max-xl:sr-only">Cari alert, MMSI, zona</span>
        <Kbd className="ml-auto max-xl:hidden">/</Kbd>
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogPopup initialFocus={input}>
          <DialogHeader>
            <DialogTitle>Cari alert</DialogTitle>
            <DialogDescription>Tulis seperti biasa bicara. SIREN mengubahnya menjadi filter.</DialogDescription>
          </DialogHeader>
          <DialogPanel>
            <form
              onSubmit={(event) => {
                event.preventDefault()
                void run(query)
              }}
              className="flex gap-2"
            >
              <InputGroup>
                <InputGroupAddon><Search aria-hidden="true" /></InputGroupAddon>
                <InputGroupInput ref={input} type="search" aria-label="Kalimat pencarian" placeholder="alert kritis minggu ini" value={query} onChange={(event) => setQuery(event.target.value)} />
              </InputGroup>
              <Button type="submit" loading={state === "loading"} disabled={!query.trim()}><Search aria-hidden="true" />Cari</Button>
            </form>
            {state === "failed" && <p role="alert" className="mt-2 text-destructive-foreground">Pencarian belum berhasil. Periksa koneksi, lalu coba lagi.</p>}
            <div className="mt-4 flex flex-wrap gap-2">
              {EXAMPLES.map((example) => (
                <Button key={example} variant="secondary" size="sm" disabled={state === "loading"} onClick={() => void run(example)}><Search aria-hidden="true" />{example}</Button>
              ))}
            </div>
          </DialogPanel>
        </DialogPopup>
      </Dialog>
    </>
  )
}
