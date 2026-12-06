"use client";

import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  Camera,
  ChevronDown,
  Clock,
  CloudMoon,
  Code,
  Compass,
  Droplets,
  ExternalLink,
  Eye,
  Footprints,
  Gauge,
  Info,
  LayoutGrid,
  MapPin,
  Menu,
  Minus,
  Moon,
  Mountain,
  RefreshCw,
  Sparkles,
  Star,
  Sun,
  Sunrise,
  Sunset,
  Thermometer,
  TrendingDown,
  TrendingUp,
  Waves,
  Wind,
  X,
  type LucideIcon,
  type LucideProps,
} from "lucide-react";

type IconProps = Omit<LucideProps, "ref">;

/**
 * Thin wrappers around Lucide icons so the whole dashboard shares one stroke
 * weight (1.75) and one default size (20), while still passing through any SVG
 * prop a caller needs (fill for filled stars, className, aria-hidden…).
 */
function createIcon(Icon: LucideIcon, displayName: string) {
  function Wrapped({ size = 20, strokeWidth = 1.75, ...props }: IconProps) {
    return <Icon size={size} strokeWidth={strokeWidth} aria-hidden="true" focusable="false" {...props} />;
  }
  Wrapped.displayName = displayName;
  return Wrapped;
}

export const SunIcon = createIcon(Sun, "SunIcon");
export const SunriseIcon = createIcon(Sunrise, "SunriseIcon");
export const SunsetIcon = createIcon(Sunset, "SunsetIcon");
export const MoonIcon = createIcon(Moon, "MoonIcon");
export const WavesIcon = createIcon(Waves, "WavesIcon");
export const StarIcon = createIcon(Star, "StarIcon");
export const EyeIcon = createIcon(Eye, "EyeIcon");
export const CameraIcon = createIcon(Camera, "CameraIcon");
export const CloudMoonIcon = createIcon(CloudMoon, "CloudMoonIcon");
export const MapPinIcon = createIcon(MapPin, "MapPinIcon");
export const MenuIcon = createIcon(Menu, "MenuIcon");
export const XIcon = createIcon(X, "XIcon");
export const CalendarIcon = createIcon(Calendar, "CalendarIcon");
export const RefreshIcon = createIcon(RefreshCw, "RefreshIcon");
export const ChevronDownIcon = createIcon(ChevronDown, "ChevronDownIcon");
export const InfoIcon = createIcon(Info, "InfoIcon");
export const TrendingUpIcon = createIcon(TrendingUp, "TrendingUpIcon");
export const TrendingDownIcon = createIcon(TrendingDown, "TrendingDownIcon");
export const MinusIcon = createIcon(Minus, "MinusIcon");
export const ThermometerIcon = createIcon(Thermometer, "ThermometerIcon");
export const DropletsIcon = createIcon(Droplets, "DropletsIcon");
export const CompassIcon = createIcon(Compass, "CompassIcon");
export const SparklesIcon = createIcon(Sparkles, "SparklesIcon");
export const FootprintsIcon = createIcon(Footprints, "FootprintsIcon");
export const CodeIcon = createIcon(Code, "CodeIcon");
export const ExternalLinkIcon = createIcon(ExternalLink, "ExternalLinkIcon");
export const AlertIcon = createIcon(AlertTriangle, "AlertIcon");
export const GaugeIcon = createIcon(Gauge, "GaugeIcon");
export const ClockIcon = createIcon(Clock, "ClockIcon");
export const WindIcon = createIcon(Wind, "WindIcon");
export const MountainIcon = createIcon(Mountain, "MountainIcon");
export const ArrowRightIcon = createIcon(ArrowRight, "ArrowRightIcon");
export const GridIcon = createIcon(LayoutGrid, "GridIcon");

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
    <path
      d="M2 31c3.4 0 3.4-2.6 6.8-2.6S12.2 31 15.6 31s3.4-2.6 6.8-2.6S25.8 31 29.2 31s3.4-2.6 6.8-2.6"
      stroke="url(#logoTeal)"
      strokeWidth="2.6"
      strokeLinecap="round"
    />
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
