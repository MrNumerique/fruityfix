"use client";

import { useEffect, useRef, useState } from "react";

const PixelArtImage = ({ names, alt, className, fallback }) => {
  const [index, setIndex] = useState(0);
  const image = useRef(null);

  useEffect(() => {
    const element = image.current;
    if (element?.complete && element.naturalWidth === 0) setIndex(index + 1);
  }, [index]);

  if (index >= names.length) return fallback ?? null;

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={image}
      src={`/pixel/${names[index]}.png`}
      alt={alt}
      className={`pixelise object-contain ${className ?? ""}`}
      onError={() => setIndex(index + 1)}
    />
  );
};

const PixelArt = (props) => <PixelArtImage key={props.names.join("|")} {...props} />;

export default PixelArt;
