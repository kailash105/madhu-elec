"use client";

import Image from "next/image";
import { useState } from "react";
import type { Product } from "@/lib/schema";

export function Gallery({ images, children }: { images: Product["images"]; children?: React.ReactNode }) {
  const [active, setActive] = useState(0);
  return (
    <div>
      <div className="relative aspect-square overflow-hidden rounded-3xl bg-mist">
        <Image
          key={images[active].src}
          src={images[active].src}
          alt={images[active].alt}
          fill
          preload={active === 0}
          quality={85}
          sizes="(min-width: 1280px) 620px, (min-width: 1024px) 50vw, 100vw"
          className="object-contain"
        />
        <div className="absolute top-4 left-4">{children}</div>
      </div>
      {images.length > 1 && (
        <ul className="mt-3 flex gap-3">
          {images.map((image, i) => (
            <li key={image.src}>
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Show photo ${i + 1} of ${images.length}`}
                aria-pressed={i === active}
                className="relative block size-20 overflow-hidden rounded-xl border-2 border-line bg-mist transition-colors hover:border-electric-300 aria-pressed:border-electric-600 sm:size-24"
              >
                <Image src={image.src} alt="" fill sizes="96px" className="object-contain" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
