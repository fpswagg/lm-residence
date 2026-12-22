import { MarqueeScene } from "./scene/marquee"

/** Bandeau de mots qui défile; il accélère et change de sens avec le scroll. */
export function Marquee({ words }: { words: string[] }) {
  const row = (
    <span className="flex shrink-0 items-center">
      {words.map((w) => (
        <span key={w} className="flex items-center">
          <span className="display-italic px-[0.5em] text-[clamp(2.4rem,6vw,6rem)] leading-[1.25]">{w}</span>
          <span aria-hidden className="block size-[0.6rem] rotate-45 bg-brass" />
        </span>
      ))}
    </span>
  )
  return (
    <MarqueeScene data-theme="dark" className="overflow-hidden bg-ebony py-6 text-paper" aria-label={words.join(", ")}>
      <div data-track aria-hidden className="flex w-max">
        {row}
        {row}
      </div>
    </MarqueeScene>
  )
}
