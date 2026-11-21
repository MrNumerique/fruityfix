"use client";

import PixelArt from "@/components/PixelArt";

export const PLAYER_COLORS = ["#3d8bff", "#b05cff", "#ff9f1c", "#2fcf6b"];

export const displayName = (player) => player.characterName || player.name;

export const playerColor = (players, id) => PLAYER_COLORS[Math.max(0, players.findIndex((p) => p.id === id)) % PLAYER_COLORS.length];

export const DragonSvg = ({ className }) => (
  <svg className={className} viewBox="0 0 220 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M78 62 L52 8 L96 54Z" fill="#3a0612" />
    <path d="M108 52 L112 0 L130 52Z" fill="#3a0612" />
    <path
      d="M40 98 Q46 60 104 52 Q150 50 184 78 Q206 92 204 108 Q200 120 176 120 L150 118 L160 138 Q128 148 104 134 Q78 150 56 136 Q32 122 40 98Z"
      fill="#c2253f"
      stroke="#3a0612"
      strokeWidth="4"
    />
    <path d="M150 118 L156 128 L162 119 M166 120 L171 129 L176 120" fill="#fff" />
    <ellipse cx="124" cy="80" rx="13" ry="8" fill="#ffcf3f" />
    <ellipse cx="126" cy="80" rx="3" ry="7" fill="#1a0a00" />
    <circle cx="190" cy="96" r="3.5" fill="#3a0612" />
  </svg>
);

export const Dragon = ({ state = "repos", className }) => (
  <PixelArt
    names={state === "repos" ? ["dragon-repos"] : [`dragon-${state}`, "dragon-repos"]}
    alt="Le dragon"
    className={className}
    fallback={<DragonSvg className={className} />}
  />
);

export const Avatar = ({ player, index, color, className }) => (
  <PixelArt
    names={[`avatar-${index + 1}`]}
    alt=""
    className={className}
    fallback={
      <span
        className={`${className} grid place-items-center font-pixel text-3xl text-px-fond border-4 border-black`}
        style={{ backgroundColor: color }}
      >
        {displayName(player).charAt(0).toUpperCase()}
      </span>
    }
  />
);

export const Panel = ({ color = "#f4efff", className = "", children }) => (
  <div
    className={`bg-px-panneau border-4 shadow-[8px_8px_0_#000] ${className}`}
    style={{ borderColor: color }}
  >
    {children}
  </div>
);
