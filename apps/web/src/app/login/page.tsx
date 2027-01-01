import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { Logo } from "@/components/shared"
import { LoginForm } from "@/features/auth/components/login-form"

export const metadata: Metadata = { title: "Masuk ke SIREN" }

export default function LoginPage() {
  return (
    <main className="grid min-h-svh flex-1 lg:grid-cols-[28rem_1fr]">
      <div className="flex flex-col px-6 py-5 md:px-10">
        <Link href="/" className="self-start rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <Logo />
        </Link>
        <div className="m-auto w-full max-w-sm py-10">
          <h1 className="font-semibold text-3xl">Masuk</h1>
          <p className="mt-2 mb-8 text-balance text-base text-muted-foreground">Gunakan akun yang terdaftar untuk agency Anda.</p>
          <LoginForm />
        </div>
      </div>

      <figure className="relative hidden overflow-hidden border-l bg-card lg:block">
        <Image src="/landing/chart.svg" alt="" fill unoptimized priority className="object-cover object-[70%_50%]" />
        <figcaption className="absolute bottom-5 left-5 rounded-lg border bg-card px-3 py-1.5">
          Laut Arafura, dengan batas <span className="font-semibold text-jurisdiction">ZEE Indonesia</span>
        </figcaption>
      </figure>
    </main>
  )
}
