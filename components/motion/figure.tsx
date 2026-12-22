import { Img } from "@/components/kit/img"
import { FigureScene } from "./figure-scene"
import type { Photo } from "@/lib/photos"
import { cn } from "@/lib/utils"

interface Props {
  photo: Photo
  className?: string
  imgClassName?: string
  sizes: string
  priority?: boolean
  /** Révélation: le cadre s'ouvre de bas en haut (scroll ou ouverture de page). */
  reveal?: "scroll" | "gate" | false
  /** Parallaxe de l'image dans son cadre, en % (0 = aucune). */
  parallax?: number
  cursor?: string
}

/** Photo cadrée (arche, portrait…): le cadre s'ouvre, l'image se pose et glisse doucement au scroll. */
export function Figure({ photo, className, imgClassName, sizes, priority, reveal = "scroll", parallax = 10, cursor }: Props) {
  return (
    <FigureScene className={cn("relative overflow-hidden bg-paper-3", className)} reveal={reveal} parallax={parallax} cursor={cursor}>
      <Img
        src={photo.src}
        alt={photo.alt}
        fill
        sizes={sizes}
        priority={priority}
        fetchPriority={priority ? "high" : undefined}
        placeholder="blur"
        blurDataURL={photo.blur}
        className={cn("object-cover will-change-transform", imgClassName)}
        style={{ objectPosition: photo.position, height: parallax ? `${100 + parallax}%` : undefined, top: parallax ? `${-parallax / 2}%` : undefined }}
      />
    </FigureScene>
  )
}
