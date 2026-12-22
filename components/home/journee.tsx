import { JourneeScene } from "./scene/journee"
import { Img } from "@/components/kit/img"
import type { Photo } from "@/lib/photos"
import { pick, type Lang } from "@/lib/i18n"

export interface Moment {
  time: string
  title: string
  text: string
  photo: Photo
}

/**
 * « Une journée à L.M. »: section épinglée; le fond passe du matin à la nuit, un disque (soleil puis
 * lune) traverse l'arc, chaque heure apporte sa photo et son service. Sans animation: liste simple.
 */
export function Journee({ lang, moments }: { lang: Lang; moments: Moment[] }) {
  const t = pick(lang)

  return (
    <JourneeScene
      data-theme="light"
      className="relative overflow-hidden bg-paper text-ebony md:h-[100svh]"
      aria-labelledby="journee-title"
    >
      {/* Arc du ciel */}
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-[58%] hidden h-[150vh] w-[150vh] -translate-x-1/2 rounded-full border border-current opacity-10 md:block" />
      <div aria-hidden data-orb className="pointer-events-none absolute left-1/2 top-[58%] hidden h-[150vh] w-0 origin-center md:block" style={{ transform: "rotate(-70deg)" }}>
        <span data-orb-fill className="absolute -left-6 -top-6 block size-12 rounded-full bg-brass" />
      </div>

      {/* Phones: no bottom padding, the gallery below (same paper colour) brings its own space. */}
      <div className="shell relative grid h-full grid-cols-1 gap-y-16 pt-24 md:grid-cols-12 md:gap-x-6 md:py-0">
        <div className="flex flex-col justify-between md:col-span-5 md:py-[calc(var(--header-h)+5vh)]">
          <div>
            <p className="label flex items-center gap-4 opacity-70">
              <span className="num">03</span>
              <span className="h-px w-10 bg-current opacity-50" />
              {t("Les services", "The services")}
            </p>
            <h2 id="journee-title" className="display text-big mt-8">
              {t("Une journée ", "A day ")}<em className="display-italic">{t("à L.M.", "at L.M.")}</em>
            </h2>
          </div>

          <ol className="relative mt-12 md:mt-0 md:h-[34vh]">
            {moments.map((m, i) => (
              <li
                key={m.time}
                data-step
                className="mb-14 last:mb-0 md:absolute md:inset-x-0 md:bottom-0 md:mb-0"
              >
                <div className="relative mb-6 aspect-[4/3] overflow-hidden md:hidden">
                  <Img src={m.photo.src} alt={m.photo.alt} fill sizes="90vw" className="object-cover" style={{ objectPosition: m.photo.position }} />
                </div>
                <p className="display num text-[clamp(3.5rem,8vw,7.5rem)] leading-none">
                  {m.time}
                </p>
                <h3 className="serif-text mt-4 text-2xl">{m.title}</h3>
                <p className="mt-3 max-w-[38ch] opacity-75">{m.text}</p>
                <span className="sr-only">{t(`Étape ${i + 1} sur ${moments.length}`, `Step ${i + 1} of ${moments.length}`)}</span>
              </li>
            ))}
          </ol>

          <div aria-hidden className="mt-10 hidden h-px bg-current/20 md:block">
            <div data-clock className="h-full origin-left scale-x-0 bg-current" />
          </div>
        </div>

        <div className="relative hidden md:col-span-6 md:col-start-7 md:block">
          <div className="shape-arch absolute inset-x-0 bottom-0 top-[calc(var(--header-h)+5vh)] overflow-hidden">
            {moments.map((m, i) => (
              <div key={m.time} data-step-img className="absolute inset-0 overflow-hidden" style={{ zIndex: i }}>
                <Img
                  src={m.photo.src}
                  alt={m.photo.alt}
                  fill
                  sizes="50vw"
                  placeholder="blur"
                  blurDataURL={m.photo.blur}
                  className="scale-105 object-cover"
                  style={{ objectPosition: m.photo.position }}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </JourneeScene>
  )
}
