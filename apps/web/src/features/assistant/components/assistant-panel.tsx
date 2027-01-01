"use client"

import { useEffect, useRef, useState } from "react"
import { DefaultChatTransport, type UIMessage } from "ai"
import { useChat } from "@ai-sdk/react"
import { ArrowDown, ArrowUp, ChevronDown, ExternalLink, RefreshCw, Square } from "lucide-react"
import { Button } from "@/components/ui/button"
import { InputGroup, InputGroupAddon, InputGroupTextarea } from "@/components/ui/input-group"
import { Sheet, SheetDescription, SheetHeader, SheetPopup, SheetTitle } from "@/components/ui/sheet"
import { Skeleton } from "@/components/ui/skeleton"
import { ASSISTANT_OPEN_EVENT } from "@/lib/realtime-events"
import { AnswerText } from "./answer-text"

interface Citation {
  lawRef: string
  title: string
  body: string
  sourceUrl: string
}

type AssistantMessage = UIMessage<unknown, { citations: Citation[] }>

const SUGGESTED_QUESTIONS = [
  "Apa hukuman illegal fishing kapal asing di ZEE?",
  "Apa sanksi mematikan AIS di perairan Indonesia?",
  "Apa beda kewenangan BAKAMLA dan PSDKP?",
]
const MAX_CITATIONS = 3
/** Jarak dari dasar yang masih dianggap "mengikuti" jawaban. */
const FOLLOW_PX = 64

const transport = new DefaultChatTransport<AssistantMessage>({ api: "/api/v1/chat" })

/**
 * Asisten hukum di panel samping, dibuka lewat bar atas atau Cmd/Ctrl+K.
 * Percakapan bertahan selama layout dashboard hidup.
 */
export function AssistantPanel() {
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState("")
  const composer = useRef<HTMLTextAreaElement>(null)
  const { messages, sendMessage, regenerate, stop, status, error } = useChat<AssistantMessage>({ transport })
  const busy = status === "submitted" || status === "streaming"

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== "k") return
      event.preventDefault()
      setOpen((current) => !current)
    }
    const onOpen = () => setOpen(true)
    window.addEventListener("keydown", onKey)
    window.addEventListener(ASSISTANT_OPEN_EVENT, onOpen)
    return () => {
      window.removeEventListener("keydown", onKey)
      window.removeEventListener(ASSISTANT_OPEN_EVENT, onOpen)
    }
  }, [])

  const ask = (text: string) => {
    const question = text.trim()
    if (!question || busy) return
    void sendMessage({ text: question })
    setInput("")
    composer.current?.focus()
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetPopup initialFocus={composer} className="w-full max-w-xl">
        <SheetHeader className="border-b pr-14">
          <SheetTitle>Asisten hukum</SheetTitle>
          <SheetDescription>Jawaban tentang hukum perikanan dan kelautan, dengan kutipan pasalnya.</SheetDescription>
        </SheetHeader>

        <Conversation followKey={messages.findLast((m) => m.role === "user")?.id}>
          {messages.length === 0 && (
            <div>
              <h3 className="mb-1 font-semibold text-base">Mulai dari pertanyaan ini</h3>
              <ul className="divide-y">
                {SUGGESTED_QUESTIONS.map((question) => (
                  <li key={question}>
                    <button
                      type="button"
                      onClick={() => ask(question)}
                      className="-mx-3 flex w-[calc(100%+1.5rem)] cursor-pointer items-center gap-3 rounded-lg px-3 py-3 text-left text-base outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
                    >
                      <ArrowUp className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                      {question}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {messages.map((message, i) => (
            <Message key={message.id} message={message} writing={busy && i === messages.length - 1} />
          ))}
          {status === "submitted" && <Pending />}

          {error && (
            <div role="alert" className="space-y-3">
              <p className="text-base text-destructive-foreground">Jawaban tidak dapat dimuat. Asisten sedang sibuk atau kuotanya habis untuk sementara.</p>
              <Button variant="outline" onClick={() => void regenerate()}>
                <RefreshCw aria-hidden="true" />
                Coba lagi
              </Button>
            </div>
          )}
        </Conversation>

        <form
          className="shrink-0 px-6 pt-3 pb-5"
          onSubmit={(event) => {
            event.preventDefault()
            ask(input)
          }}
        >
          <InputGroup>
            <InputGroupTextarea
              ref={composer}
              rows={2}
              aria-label="Pertanyaan untuk asisten"
              placeholder="Tulis pertanyaan hukum"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return
                event.preventDefault()
                ask(input)
              }}
            />
            <InputGroupAddon align="block-end">
              <span className="mr-auto text-muted-foreground text-xs">Periksa pasal di sumber resmi sebelum dipakai sebagai bukti.</span>
              {busy ? (
                <Button size="icon-sm" variant="secondary" aria-label="Hentikan jawaban" onClick={() => void stop()}>
                  <Square aria-hidden="true" />
                </Button>
              ) : (
                <Button type="submit" size="icon-sm" aria-label="Kirim pertanyaan" disabled={!input.trim()}>
                  <ArrowUp aria-hidden="true" />
                </Button>
              )}
            </InputGroupAddon>
          </InputGroup>
        </form>
      </SheetPopup>
    </Sheet>
  )
}

/**
 * Area gulir yang mengikuti jawaban selama pengguna berada di dasar. Begitu
 * digulir ke atas, posisinya dibiarkan sampai pertanyaan berikutnya.
 */
function Conversation({ followKey, children }: { followKey: string | undefined; children: React.ReactNode }) {
  const scroller = useRef<HTMLDivElement>(null)
  const following = useRef(true)
  const [away, setAway] = useState(false)

  const toLatest = () => {
    const element = scroller.current!
    element.scrollTop = element.scrollHeight
  }

  useEffect(() => {
    following.current = true
  }, [followKey])
  // Tanpa dependensi: pesan gagal dan tombolnya juga menambah tinggi, bukan hanya jawaban.
  useEffect(() => {
    if (following.current) toLatest()
  })

  return (
    <div className="relative min-h-0 flex-1">
      <div
        ref={scroller}
        tabIndex={0}
        role="log"
        aria-label="Percakapan"
        onScroll={(event) => {
          const { scrollHeight, scrollTop, clientHeight } = event.currentTarget
          following.current = scrollHeight - scrollTop - clientHeight < FOLLOW_PX
          setAway(!following.current)
        }}
        className="h-full space-y-6 overflow-y-auto overscroll-contain px-6 py-5 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
      >
        {children}
      </div>
      {away && (
        <Button size="sm" variant="secondary" onClick={toLatest} className="absolute bottom-2 left-1/2 -translate-x-1/2">
          <ArrowDown aria-hidden="true" />
          Ke bagian terbaru
        </Button>
      )}
    </div>
  )
}

function Message({ message, writing }: { message: AssistantMessage; writing: boolean }) {
  const text = message.parts.map((part) => (part.type === "text" ? part.text : "")).join("")
  if (message.role === "user") {
    return <p className="ml-auto w-fit max-w-[85%] whitespace-pre-wrap rounded-2xl bg-secondary px-4 py-2.5 text-base">{text}</p>
  }

  const citations = message.parts.find((part) => part.type === "data-citations")?.data ?? []
  if (!text && writing) return <Pending />
  return (
    <div className="space-y-4">
      <AnswerText text={text} />
      {/* Kutipan tiba sebelum teks; ditahan supaya tidak terdorong turun selama jawaban ditulis. */}
      {!writing && citations.length > 0 && (
        <section aria-label="Dasar hukum" className="animate-rise">
          <h3 className="mb-2 font-semibold">Dasar hukum</h3>
          <ul className="divide-y rounded-lg border">
            {citations.slice(0, MAX_CITATIONS).map((citation) => <CitationItem key={citation.lawRef} citation={citation} />)}
          </ul>
        </section>
      )}
    </div>
  )
}

function CitationItem({ citation }: { citation: Citation }) {
  return (
    <li>
      <details className="group">
        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 rounded-lg px-3.5 py-2 font-semibold outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset [&::-webkit-details-marker]:hidden">
          {citation.lawRef}
          <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180" />
        </summary>
        <div className="space-y-3 px-3.5 pt-1 pb-4">
          {citation.title !== citation.lawRef && <p className="text-muted-foreground">{citation.title}</p>}
          <blockquote className="max-w-[65ch] whitespace-pre-line text-[0.9375rem] leading-relaxed">{citation.body}</blockquote>
          <a href={citation.sourceUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-sm font-semibold underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring">
            Buka sumber
            <ExternalLink className="size-3.5" aria-hidden="true" />
          </a>
        </div>
      </details>
    </li>
  )
}

function Pending() {
  return (
    <div role="status" className="space-y-2.5">
      <span className="sr-only">Mencari pasal yang relevan</span>
      <Skeleton className="h-4 w-11/12" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-3/5" />
    </div>
  )
}
