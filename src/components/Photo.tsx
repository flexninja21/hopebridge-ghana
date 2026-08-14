import Image from "next/image";

export function Photo({
  src,
  alt,
  caption,
  className = "min-h-72",
  priority = false,
}: {
  src: string;
  alt: string;
  caption?: string;
  className?: string;
  priority?: boolean;
}) {
  return (
    <figure>
      <div className={`relative overflow-hidden rounded-2xl bg-[var(--ol-sand)] ${className}`}>
        <Image
          src={src}
          alt={alt}
          fill
          priority={priority}
          className="object-cover"
          sizes="(max-width: 768px) 100vw, 50vw"
        />
      </div>
      {caption ? (
        <figcaption className="mt-2 text-xs text-[var(--ol-muted)]">{caption}</figcaption>
      ) : null}
    </figure>
  );
}
