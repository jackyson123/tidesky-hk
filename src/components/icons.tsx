import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function Svg({ size = 20, children, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  );
}

export const SunIcon = (props: IconProps) => (
  <Svg {...props}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.65 17.65l1.42 1.42M2 12h2M20 12h2M4.93 19.07l1.42-1.42M17.65 6.35l1.42-1.42" />
  </Svg>
);

export const SunriseIcon = (props: IconProps) => (
  <Svg {...props}>
    <path d="M12 3v6M9 6l3-3 3 3" />
    <path d="M4 18a8 8 0 0 1 16 0" />
    <path d="M2 22h20M2 14h2M20 14h2M5.6 10.6l1.4-1.4M17 9.2l1.4 1.4" />
  </Svg>
);

export const SunsetIcon = (props: IconProps) => (
  <Svg {...props}>
    <path d="M12 9V3M9 6l3 3 3-3" />
    <path d="M4 18a8 8 0 0 1 16 0" />
    <path d="M2 22h20M2 14h2M20 14h2M5.6 10.6l1.4-1.4M17 9.2l1.4 1.4" />
  </Svg>
);

export const MoonIcon = (props: IconProps) => (
  <Svg {...props}>
    <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
  </Svg>
);

export const WavesIcon = (props: IconProps) => (
  <Svg {...props}>
    <path d="M2 6.5c1.6 0 1.6-1.5 3.2-1.5S6.8 6.5 8.4 6.5s1.6-1.5 3.2-1.5 1.6 1.5 3.2 1.5 1.6-1.5 3.2-1.5 1.6 1.5 3.2 1.5" />
    <path d="M2 12c1.6 0 1.6-1.5 3.2-1.5S6.8 12 8.4 12s1.6-1.5 3.2-1.5 1.6 1.5 3.2 1.5 1.6-1.5 3.2-1.5 1.6 1.5 3.2 1.5" />
    <path d="M2 17.5c1.6 0 1.6-1.5 3.2-1.5s1.6 1.5 3.2 1.5 1.6-1.5 3.2-1.5 1.6 1.5 3.2 1.5 1.6-1.5 3.2-1.5 1.6 1.5 3.2 1.5" />
  </Svg>
);

export const StarIcon = (props: IconProps) => (
  <Svg {...props}>
    <path d="m12 3 2.6 5.6 6 .8-4.4 4.1 1.1 6-5.3-3-5.3 3 1.1-6L3.4 9.4l6-.8Z" />
  </Svg>
);

export const EyeIcon = (props: IconProps) => (
  <Svg {...props}>
    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
    <circle cx="12" cy="12" r="3" />
  </Svg>
);

export const CameraIcon = (props: IconProps) => (
  <Svg {...props}>
    <path d="M4 8h2.5L8 5.5h8L17.5 8H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Z" />
    <circle cx="12" cy="14" r="3.4" />
  </Svg>
);

export const CloudMoonIcon = (props: IconProps) => (
  <Svg {...props}>
    <path d="M15.5 3.5a6 6 0 0 0 5 8.6" />
    <path d="M8 18h9.5a3.5 3.5 0 0 0 .4-7A5 5 0 0 0 8.6 9.6 4.2 4.2 0 0 0 8 18Z" />
    <path d="M4 21h9" />
  </Svg>
);

export const MapPinIcon = (props: IconProps) => (
  <Svg {...props}>
    <path d="M20 10c0 5.2-8 12-8 12s-8-6.8-8-12a8 8 0 0 1 16 0Z" />
    <circle cx="12" cy="10" r="2.8" />
  </Svg>
);

export const MenuIcon = (props: IconProps) => (
  <Svg {...props}>
    <path d="M3 6h18M3 12h18M3 18h18" />
  </Svg>
);

export const XIcon = (props: IconProps) => (
  <Svg {...props}>
    <path d="M18 6 6 18M6 6l12 12" />
  </Svg>
);

export const CalendarIcon = (props: IconProps) => (
  <Svg {...props}>
    <rect x="3" y="5" width="18" height="16" rx="2.5" />
    <path d="M16 3v4M8 3v4M3 10h18" />
  </Svg>
);

export const RefreshIcon = (props: IconProps) => (
  <Svg {...props}>
    <path d="M21 12a9 9 0 0 1-15.4 6.4L3 16" />
    <path d="M3 12a9 9 0 0 1 15.4-6.4L21 8" />
    <path d="M21 3v5h-5M3 21v-5h5" />
  </Svg>
);

export const ChevronDownIcon = (props: IconProps) => (
  <Svg {...props}>
    <path d="m6 9 6 6 6-6" />
  </Svg>
);

export const InfoIcon = (props: IconProps) => (
  <Svg {...props}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 11v5M12 7.6v.2" />
  </Svg>
);

export const TrendingUpIcon = (props: IconProps) => (
  <Svg {...props}>
    <path d="m3 17 6-6 4 4 8-8" />
    <path d="M15 7h6v6" />
  </Svg>
);

export const TrendingDownIcon = (props: IconProps) => (
  <Svg {...props}>
    <path d="m3 7 6 6 4-4 8 8" />
    <path d="M15 17h6v-6" />
  </Svg>
);

export const MinusIcon = (props: IconProps) => (
  <Svg {...props}>
    <path d="M5 12h14" />
  </Svg>
);

export const ThermometerIcon = (props: IconProps) => (
  <Svg {...props}>
    <path d="M14 14.8V5a2 2 0 1 0-4 0v9.8a4 4 0 1 0 4 0Z" />
  </Svg>
);

export const DropletsIcon = (props: IconProps) => (
  <Svg {...props}>
    <path d="M12 3s5 5.4 5 9a5 5 0 0 1-10 0c0-3.6 5-9 5-9Z" />
  </Svg>
);

export const CompassIcon = (props: IconProps) => (
  <Svg {...props}>
    <circle cx="12" cy="12" r="9" />
    <path d="m15.5 8.5-2 5-5 2 2-5Z" />
  </Svg>
);

export const SparklesIcon = (props: IconProps) => (
  <Svg {...props}>
    <path d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6Z" />
    <path d="M18.5 15.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8Z" />
    <path d="M5 15l.6 1.4L7 17l-1.4.6L5 19l-.6-1.4L3 17l1.4-.6Z" />
  </Svg>
);

export const FootprintsIcon = (props: IconProps) => (
  <Svg {...props}>
    <path d="M5 3.5c1.7 0 2.7 2 2.7 4.6S6.9 12 6.9 13.7c0 1.2-.8 2-1.9 2s-1.9-.8-1.9-2c0-1.7-.5-3-1-5.6S3.3 3.5 5 3.5Z" />
    <path d="M6.6 18.6c0 1.1-.7 1.9-1.6 1.9s-1.6-.8-1.6-1.9" />
    <path d="M18.4 7.5c1.7 0 2.7 2 2.7 4.6s-.8 3.9-.8 5.6c0 1.2-.8 2-1.9 2s-1.9-.8-1.9-2c0-1.7-.5-3-1-5.6s1.2-4.6 2.9-4.6Z" />
    <path d="M20 20.2c0 1.1-.7 1.9-1.6 1.9s-1.6-.8-1.6-1.9" />
  </Svg>
);

export const CodeIcon = (props: IconProps) => (
  <Svg {...props}>
    <path d="m8 6-6 6 6 6M16 6l6 6-6 6" />
  </Svg>
);

export const ExternalLinkIcon = (props: IconProps) => (
  <Svg {...props}>
    <path d="M14 4h6v6M20 4l-9 9" />
    <path d="M18 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h5" />
  </Svg>
);

export const AlertIcon = (props: IconProps) => (
  <Svg {...props}>
    <path d="M10.3 3.9 2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
    <path d="M12 9v4M12 17h.01" />
  </Svg>
);

export const GaugeIcon = (props: IconProps) => (
  <Svg {...props}>
    <path d="M3.5 18a9 9 0 1 1 17 0" />
    <path d="m12 14 4-4" />
    <circle cx="12" cy="14" r="1.6" />
  </Svg>
);

export const ClockIcon = (props: IconProps) => (
  <Svg {...props}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3.2 2" />
  </Svg>
);

export const WindIcon = (props: IconProps) => (
  <Svg {...props}>
    <path d="M3 8h11a3 3 0 1 0-3-3" />
    <path d="M3 12h15a3 3 0 1 1-3 3" />
    <path d="M3 16h8" />
  </Svg>
);

export const MountainIcon = (props: IconProps) => (
  <Svg {...props}>
    <path d="m3 19 6.5-11 4 6.5 2.5-4L21 19Z" />
  </Svg>
);

export const ArrowRightIcon = (props: IconProps) => (
  <Svg {...props}>
    <path d="M4 12h15M13 6l6 6-6 6" />
  </Svg>
);

export const GridIcon = (props: IconProps) => (
  <Svg {...props}>
    <rect x="3" y="3" width="7.5" height="7.5" rx="2" />
    <rect x="13.5" y="3" width="7.5" height="7.5" rx="2" />
    <rect x="3" y="13.5" width="7.5" height="7.5" rx="2" />
    <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2" />
  </Svg>
);

export const LogoMark = ({ size = 34, className = "" }: { size?: number; className?: string }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true" className={className}>
    <defs>
      <linearGradient id="logoGold" x1="8" y1="4" x2="32" y2="24" gradientUnits="userSpaceOnUse">
        <stop stopColor="#FBBF24" />
        <stop offset="1" stopColor="#F59E0B" />
      </linearGradient>
      <linearGradient id="logoTeal" x1="4" y1="28" x2="36" y2="34" gradientUnits="userSpaceOnUse">
        <stop stopColor="#2DD4BF" />
        <stop offset="1" stopColor="#0EA5A5" />
      </linearGradient>
    </defs>
    <circle cx="20" cy="19" r="10.5" fill="url(#logoGold)" fillOpacity="0.14" />
    <circle cx="20" cy="18" r="6.2" fill="url(#logoGold)" />
    <path d="M2 31c3.4 0 3.4-2.6 6.8-2.6S12.2 31 15.6 31s3.4-2.6 6.8-2.6S25.8 31 29.2 31s3.4-2.6 6.8-2.6" stroke="url(#logoTeal)" strokeWidth="2.6" strokeLinecap="round" />
  </svg>
);

export const MoonGlyph = ({
  illumination,
  waxing,
  size = 44,
  className = "",
}: {
  illumination: number;
  waxing: boolean;
  size?: number;
  className?: string;
}) => {
  const id = `moon-${Math.round(illumination * 1000)}-${waxing ? "w" : "a"}`;
  const offset = (1 - Math.max(0, Math.min(1, illumination))) * 30;
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" className={className} aria-hidden="true">
      <defs>
        <radialGradient id={`${id}-g`} cx="38%" cy="32%" r="72%">
          <stop offset="0%" stopColor="#FFF7E6" />
          <stop offset="60%" stopColor="#F4E7C5" />
          <stop offset="100%" stopColor="#D8C79C" />
        </radialGradient>
        <mask id={`${id}-m`}>
          <rect width="40" height="40" fill="black" />
          <circle cx="20" cy="20" r="14" fill="white" />
          <circle
            cx={waxing ? 20 - offset : 20 + offset}
            cy="20"
            r="14"
            fill="black"
            opacity={illumination >= 0.985 ? 0 : 1}
          />
          {illumination > 0.02 && illumination < 0.2 && (
            <circle cx={waxing ? 30 : 10} cy="20" r="3" fill="black" opacity="0.35" />
          )}
        </mask>
      </defs>
      <circle cx="20" cy="20" r="14" fill={`url(#${id}-g)`} mask={`url(#${id}-m)`} />
      <circle cx="20" cy="20" r="14" fill="none" stroke="rgba(255,255,255,0.12)" />
    </svg>
  );
};
