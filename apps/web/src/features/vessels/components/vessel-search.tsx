"use client"

import { useRef, useTransition } from "react"
import { Search, X } from "lucide-react"
import { debounce, parseAsString, useQueryStates } from "nuqs"
import { Button } from "@/components/ui/button"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { Spinner } from "@/components/ui/spinner"

const TYPING_PAUSE_MS = 300

/** Pencarian registry lewat URL. Hasil mengikuti ketikan; Enter mencari tanpa menunggu jeda. */
export function VesselSearch() {
  const input = useRef<HTMLInputElement>(null)
  const [pending, startTransition] = useTransition()
  const [{ q }, setParams] = useQueryStates({ q: parseAsString, cursor: parseAsString }, { shallow: false, startTransition })

  return (
    <form
      role="search"
      className="mb-4 max-w-md"
      onSubmit={(event) => {
        event.preventDefault()
        void setParams({ q, cursor: null })
      }}
    >
      <InputGroup>
        <InputGroupAddon>{pending ? <Spinner aria-label="Mencari" /> : <Search aria-hidden="true" />}</InputGroupAddon>
        <InputGroupInput
          ref={input}
          type="search"
          aria-label="Cari kapal"
          placeholder="Nama, MMSI, bendera, atau tipe"
          value={q ?? ""}
          onChange={(event) => {
            const next = event.target.value || null
            void setParams({ q: next, cursor: null }, { limitUrlUpdates: next ? debounce(TYPING_PAUSE_MS) : undefined })
          }}
        />
        {q && (
          <InputGroupAddon align="inline-end">
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label="Hapus pencarian"
              onClick={() => {
                void setParams({ q: null, cursor: null })
                input.current?.focus()
              }}
            >
              <X aria-hidden="true" />
            </Button>
          </InputGroupAddon>
        )}
      </InputGroup>
    </form>
  )
}
