import { readFile } from "node:fs/promises"
import path from "node:path"
import { ImageResponse } from "next/og"

/** Share image of a page (1200×630): one of the residence's photos, the page title over it. */
export const ogSize = { width: 1200, height: 630 }

export async function ogImage(title: string, sub: string, photo = "accueil.jpg") {
  let bg = ""
  try {
    const file = photo.startsWith("http") ? null : await readFile(path.join(process.cwd(), "public/img", photo))
    bg = file ? `data:image/jpeg;base64,${file.toString("base64")}` : photo
  } catch {}
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: "#1c1712" }}>
        {bg && <img src={bg} width={1200} height={630} style={{ position: "absolute", inset: 0, width: 1200, height: 630, objectFit: "cover" }} />}
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(20,16,12,0.15) 30%, rgba(20,16,12,0.85) 100%)" }} />
        <div style={{ position: "absolute", left: 64, right: 64, bottom: 56, display: "flex", flexDirection: "column", color: "#f4ede2" }}>
          <div style={{ fontSize: 26, letterSpacing: 6, textTransform: "uppercase", color: "#cd9a51" }}>LM Résidence · Yaoundé</div>
          <div style={{ fontSize: 76, lineHeight: 1.05, marginTop: 16 }}>{title}</div>
          {sub && <div style={{ fontSize: 30, marginTop: 18, opacity: 0.85 }}>{sub}</div>}
        </div>
      </div>
    ),
    ogSize,
  )
}
