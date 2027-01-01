"use client"

import { useRouter } from "next/navigation"
import { useRef, useState, type FormEvent } from "react"
import { LogIn } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { authClient } from "@/lib/auth-client"
import { nextDestination } from "../next-destination"

interface LoginErrors {
  email?: string
  password?: string
  /** Penolakan dari server atau jaringan. */
  server?: string
}

const REJECTED: Record<number, string> = {
  400: "Email atau password salah.",
  401: "Email atau password salah.",
  403: "Email atau password salah.",
  429: "Terlalu banyak percobaan login. Coba lagi dalam beberapa menit.",
}
const UNREACHABLE = "Server tidak dapat dihubungi. Periksa koneksi, lalu coba lagi."

export function LoginForm() {
  const router = useRouter()
  const email = useRef<HTMLInputElement>(null)
  const password = useRef<HTMLInputElement>(null)
  const [errors, setErrors] = useState<LoginErrors>({})
  const [pending, setPending] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const credentials = { email: email.current!.value.trim(), password: password.current!.value }
    const invalid: LoginErrors = {}
    if (!credentials.email.includes("@")) invalid.email = "Email tidak valid."
    if (!credentials.password) invalid.password = "Password wajib diisi."
    setErrors(invalid)
    if (invalid.email) return email.current!.focus()
    if (invalid.password) return password.current!.focus()

    setPending(true)
    const status = await authClient.signIn.email(credentials).then(
      ({ error }) => (error ? error.status : 200),
      () => 0,
    )
    if (status !== 200) {
      setErrors({ server: REJECTED[status] ?? UNREACHABLE })
      setPending(false)
      return
    }
    // Tombol tetap memuat sampai halaman tujuan menggantikan form ini.
    router.push(nextDestination(new URLSearchParams(window.location.search).get("next"), window.location.origin))
    router.refresh()
  }

  const clear = (field: "email" | "password") => {
    if (errors[field] || errors.server) setErrors((current) => ({ ...current, [field]: undefined, server: undefined }))
  }

  return (
    <form noValidate onSubmit={submit} className="space-y-5">
      <Field invalid={!!errors.email}>
        <FieldLabel>Email</FieldLabel>
        <Input ref={email} name="email" type="email" size="lg" autoComplete="email" placeholder="operator@siren.id" onChange={() => clear("email")} />
        <FieldError match={!!errors.email}>{errors.email}</FieldError>
      </Field>
      <Field invalid={!!errors.password}>
        <FieldLabel>Password</FieldLabel>
        <Input ref={password} name="password" type="password" size="lg" autoComplete="current-password" onChange={() => clear("password")} />
        <FieldError match={!!errors.password}>{errors.password}</FieldError>
      </Field>
      {errors.server && <p role="alert" className="text-destructive-foreground">{errors.server}</p>}
      <Button type="submit" size="xl" className="w-full" loading={pending}><LogIn aria-hidden="true" />Masuk</Button>
    </form>
  )
}
