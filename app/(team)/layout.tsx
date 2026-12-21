import type React from "react"
import { Geist } from "next/font/google"
import "../globals.css"

const geist = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" })

/** The team's space: its own page shell, in French, never indexed. */
export default function TeamLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={geist.variable}>
      <body className="bg-background text-foreground antialiased">{children}</body>
    </html>
  )
}
