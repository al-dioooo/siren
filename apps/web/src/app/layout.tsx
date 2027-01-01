import type { Metadata } from "next"
import { Hubot_Sans, Mona_Sans } from "next/font/google"
import { NuqsAdapter } from "nuqs/adapters/next/app"
import { ToastProvider } from "@/components/ui/toast"
import "mapbox-gl/dist/mapbox-gl.css"
import "./globals.css"

const hubot = Hubot_Sans({ variable: "--font-hubot", subsets: ["latin"], axes: ["wdth"] })
const mona = Mona_Sans({ variable: "--font-mona", subsets: ["latin"], axes: ["wdth"] })

export const metadata: Metadata = {
  title: "SIREN",
  description: "Spatial Intelligence for Illegal Fishing Response",
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" className={`${hubot.variable} ${mona.variable} dark h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <NuqsAdapter>
          {/* Atas tengah: di bawah menutupi sumbu waktu Command dan tab bar ponsel. */}
          <ToastProvider position="top-center">{children}</ToastProvider>
        </NuqsAdapter>
      </body>
    </html>
  )
}
