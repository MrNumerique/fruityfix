"use client";

import { useState } from "react";

const PixelArtImage = ({ names, alt, className, fallback }) => {
  const [index, setIndex] = useState(0);

  if (index >= names.length) return fallback ?? null;

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/pixel/${names[index]}.png`}
      alt={alt}
      className={`pixelise object-contain ${className ?? ""}`}
      onError={() => setIndex(index + 1)}
    />
  );
};

const PixelArt = (props) => <PixelArtImage key={props.names.join("|")} {...props} />;

export default PixelArt;
