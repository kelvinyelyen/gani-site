interface GaniLogoProps {
  className?: string;
}

export function GaniLogo({ className = 'h-4' }: GaniLogoProps) {
  return (
    <span className={`inline-flex shrink-0 items-center ${className}`}>
      <img
        src="/assets/icons/logo_light.png"
        alt="Gánì"
        className="block h-full w-auto aspect-[530/277] object-contain dark:hidden"
        draggable={false}
      />
      <img
        src="/assets/icons/logo_dark.png"
        alt="Gánì"
        className="hidden h-full w-auto aspect-[528/278] object-contain dark:block"
        draggable={false}
      />
    </span>
  );
}

