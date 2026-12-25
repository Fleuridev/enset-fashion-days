import Image from "next/image";
import type { EditorialVisualType } from "@/data/mock-data";

interface EditorialVisualProps {
  visualType: EditorialVisualType;
  alt: string;
  imageFocus?: string;
  priority?: boolean;
  sizes?: string;
  className?: string;
}

const IMAGE_MAP: Record<EditorialVisualType, string> = {
  "photo-color": "/images/hero-cosmogonie-couleur.jpg",
  "photo-bw": "/images/hero-cosmogonie-nb.jpg",
  runway: "/images/runway-cosmogonie.jpg",
  atelier: "/images/atelier-tissage.jpg",
  gala: "/images/gala-fashion-night.jpg",
  "vogue-nb": "/images/creation-vogue-nb.jpg",
  "defile-textile": "/images/defile-textile.jpg",
  "portrait-indigo": "/images/portrait-indigo.jpg",
};

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export function EditorialVisual({
  visualType,
  alt,
  imageFocus = "50% 20%",
  priority = false,
  sizes = "(max-width: 768px) 100vw, 480px",
  className = "",
}: EditorialVisualProps) {
  const src = `${BASE_PATH}${IMAGE_MAP[visualType]}`;

  return (
    <Image
      src={src}
      alt={alt}
      fill
      priority={priority}
      sizes={sizes}
      className={`object-cover ${className}`}
      style={{ objectPosition: imageFocus }}
    />
  );
}
