import { getImageProps, type ImageProps } from "next/image";
import { preload } from "react-dom";

/**
 * next/image for server components: same optimised srcset and blur placeholder, but a plain <img>,
 * so it ships no client component and nothing to hydrate. `priority` preloads it like next/image.
 */
export function Img(props: ImageProps) {
  const { props: p } = getImageProps(props);
  if (props.priority && p.src) {
    preload(p.src, {
      as: "image",
      imageSrcSet: p.srcSet,
      imageSizes: p.sizes,
      fetchPriority: "high",
    });
  }
  // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
  return <img {...p} />;
}
