import type { ReactNode } from "react"

const BULLET = /^\s*[-*•]\s+/
const NUMBER = /^\s*\d+[.)]\s+/
const HEADING = /^#{1,6}\s+/

/** Hanya **tebal**; sisa penanda markdown dari model tidak dipakai di jawaban hukum. */
function inline(text: string): ReactNode[] {
  return text.split(/\*\*(.+?)\*\*/g).map((part, i) => (i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part))
}

interface Block {
  kind: "paragraph" | "heading" | "bullets" | "numbers"
  lines: string[]
}

/** Baris berurutan dengan jenis yang sama menjadi satu blok; baris kosong memisahkan paragraf. */
function toBlocks(text: string): Block[] {
  const blocks: Block[] = []
  let open = false
  for (const line of text.split("\n")) {
    if (!line.trim()) {
      open = false
      continue
    }
    const kind = BULLET.test(line) ? "bullets" : NUMBER.test(line) ? "numbers" : HEADING.test(line) ? "heading" : "paragraph"
    const content = line.replace(kind === "bullets" ? BULLET : kind === "numbers" ? NUMBER : HEADING, "").trim()
    const previous = blocks.at(-1)
    // Model sering memberi baris kosong antar-butir; daftarnya tetap satu.
    if (previous?.kind === kind && (open || kind === "bullets" || kind === "numbers")) previous.lines.push(content)
    else blocks.push({ kind, lines: [content] })
    open = true
  }
  return blocks
}

/** Jawaban model sebagai paragraf dan daftar, dengan lebar baris yang nyaman dibaca. */
export function AnswerText({ text }: { text: string }) {
  return (
    <div className="max-w-[65ch] space-y-3.5 text-base leading-relaxed">
      {toBlocks(text).map(({ kind, lines }, i) => {
        if (kind === "heading") return <p key={i} className="font-semibold">{inline(lines.join(" "))}</p>
        if (kind === "paragraph") return <p key={i} className="whitespace-pre-line">{inline(lines.join("\n"))}</p>
        const List = kind === "bullets" ? "ul" : "ol"
        return (
          <List key={i} className={kind === "bullets" ? "list-disc space-y-1.5 pl-5 marker:text-muted-foreground" : "list-decimal space-y-1.5 pl-5 marker:text-muted-foreground"}>
            {lines.map((line, j) => <li key={j}>{inline(line)}</li>)}
          </List>
        )
      })}
    </div>
  )
}
