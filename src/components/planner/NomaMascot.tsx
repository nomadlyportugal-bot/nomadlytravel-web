import React from "react";

interface NomaMascotProps {
  withMom?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export const NomaMascot: React.FC<NomaMascotProps> = ({
  withMom = false,
  size = "md",
  className = "",
}) => {
  const dims =
    size === "sm" ? "w-14 h-14" : size === "lg" ? "w-44 h-36" : "w-20 h-20";

  if (withMom) {
    return (
      <svg
        viewBox="0 0 240 150"
        className={`${dims} ${className}`}
        aria-label="Noma et sa maman"
      >
        {/* Ground */}
        <ellipse cx="120" cy="136" rx="110" ry="12" fill="#E3DFD3" />
        {/* Maman */}
        <g transform="translate(80, 74)">
          <circle cx="0" cy="0" r="36" fill="#C8531E" />
          <circle cx="0" cy="2" r="24" fill="#FAF8F3" />
          {/* Scarf / collar */}
          <path
            d="M -25 22 Q 0 34 25 22"
            fill="none"
            stroke="#52829E"
            strokeWidth="7"
            strokeLinecap="round"
          />
          {/* Eyes & smile */}
          <circle cx="-8" cy="-2" r="3" fill="#1D241F" />
          <circle cx="8" cy="-2" r="3" fill="#1D241F" />
          <path
            d="M -9 7 Q 0 15 9 7"
            fill="none"
            stroke="#1D241F"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          {/* Hat */}
          <rect x="-26" y="-33" width="52" height="7" rx="3.5" fill="#235D43" />
          <path d="M -16 -33 L -12 -46 L 12 -46 L 16 -33 Z" fill="#235D43" />
        </g>

        {/* Noma */}
        <g transform="translate(158, 92)">
          <circle cx="0" cy="0" r="25" fill="#E27D28" />
          <circle cx="0" cy="1" r="16" fill="#FAF8F3" />
          <circle cx="-5.5" cy="-1.5" r="2.3" fill="#1D241F" />
          <circle cx="5.5" cy="-1.5" r="2.3" fill="#1D241F" />
          <path
            d="M -6 5 Q 0 10.5 6 5"
            fill="none"
            stroke="#1D241F"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          {/* Small hat */}
          <rect x="-18" y="-23" width="36" height="5" rx="2.5" fill="#235D43" />
          <path d="M -11 -23 L -8 -32 L 8 -32 L 11 -23 Z" fill="#235D43" />
        </g>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 80 80" className={`${dims} ${className}`} aria-label="Noma">
      <circle cx="40" cy="45" r="26" fill="#E27D28" />
      <circle cx="40" cy="46" r="17" fill="#FAF8F3" />
      <circle cx="34" cy="43" r="2.4" fill="#1D241F" />
      <circle cx="46" cy="43" r="2.4" fill="#1D241F" />
      <path
        d="M 33.5 50 Q 40 56 46.5 50"
        fill="none"
        stroke="#1D241F"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <rect x="20" y="19" width="40" height="5.5" rx="2.75" fill="#235D43" />
      <path d="M 27 19 L 30 9 L 50 9 L 53 19 Z" fill="#235D43" />
    </svg>
  );
};

export const AVATAR_OPTIONS = [
  { id: "forest", bg: "#235D43", hair: "#1D241F" },
  { id: "sky", bg: "#52829E", hair: "#6B4E3D" },
  { id: "noma", bg: "#E27D28", hair: "#1D241F", bun: true },
  { id: "sun", bg: "#EAB34D", hair: "#C89542" },
  { id: "plum", bg: "#8C63B8", hair: "#4A2E20" },
  { id: "terracotta", bg: "#C8531E", hair: "#1D241F" },
  { id: "sage", bg: "#79A86A", hair: "#C27A3E" },
  { id: "rose", bg: "#CE608B", hair: "#1D241F", bun: true },
];

export const AvatarBadge: React.FC<{
  avatarId?: string;
  size?: "sm" | "md" | "lg";
  selected?: boolean;
}> = ({ avatarId = "forest", size = "md", selected = false }) => {
  const opt = AVATAR_OPTIONS.find((a) => a.id === avatarId) || AVATAR_OPTIONS[0];
  const sizeClass =
    size === "sm" ? "w-10 h-10" : size === "lg" ? "w-16 h-16" : "w-14 h-14";

  return (
    <div
      className={`${sizeClass} rounded-full flex items-center justify-center transition-all ${
        selected ? "ring-2 ring-primary ring-offset-2 ring-offset-background scale-105" : ""
      }`}
    >
      <svg viewBox="0 0 60 60" className="w-full h-full">
        <circle cx="30" cy="30" r="28" fill={opt.bg} />
        <circle cx="30" cy="31" r="19" fill="#FAF8F3" />
        {opt.bun ? (
          <circle cx="30" cy="11" r="5" fill={opt.hair} />
        ) : (
          <path d="M 13 26 Q 30 10 47 26 Q 30 18 13 26 Z" fill={opt.hair} />
        )}
        <circle cx="24" cy="30" r="2.4" fill="#1D241F" />
        <circle cx="36" cy="30" r="2.4" fill="#1D241F" />
        <path
          d="M 24 37 Q 30 42 36 37"
          fill="none"
          stroke="#1D241F"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
};
