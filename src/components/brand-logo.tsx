import Image from "next/image";

export function BrandLogo({
  compact = false,
  className,
  alt,
}: {
  compact?: boolean;
  className?: string;
  alt?: string;
}) {
  return (
    <Image
      src={compact ? "/boogle-infinity-fish.svg" : "/boogle-wordmark.svg"}
      width={compact ? 96 : 440}
      height={compact ? 96 : 112}
      alt={alt ?? (compact ? "BOOGLE infinity fish" : "BOOGLE — Your future, in motion.")}
      className={
        className ??
        (compact
          ? "size-12 shrink-0"
          : "h-14 w-[252px] max-w-full object-contain object-left")
      }
      priority
    />
  );
}
