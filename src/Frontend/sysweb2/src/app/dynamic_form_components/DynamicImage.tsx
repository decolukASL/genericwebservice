"use client";

import Image from "next/image";

type DynamicImageProps = {
  src: string;
  alt?: string;
  width?: number;
  height?: number;
  hidden?: boolean;
  className?: string;
};

export default function DynamicImage({
  src,
  alt,
  width,
  height,
  hidden,
  className,
}: Readonly<DynamicImageProps>) {
  if (hidden) {
    return null;
  }

  return (
    <Image
      src={src}
      alt={alt || "image"}
      width={width ?? 120}
      height={height ?? 120}
      className={
        className ||
        "max-w-full rounded-md border border-zinc-300 dark:border-zinc-600"
      }
    />
  );
}
