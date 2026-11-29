"use client";

import PixelArt from "@/components/PixelArt";

export const PLAYER_COLORS = ["#5b8cff", "#e46bff", "#ffa63a", "#2fd3c4"];

export const CASE = {
  neutre: "border-[3px] border-[#07040c] bg-[#1f1535] shadow-[inset_0_0_0_2px_#4e3a78,4px_4px_0_rgb(0_0_0/0.6)]",
  juste: "border-[3px] border-[#07040c] bg-[#12391f] shadow-[inset_0_0_0_3px_#45d46a,4px_4px_0_rgb(0_0_0/0.6)]",
  faux: "border-[3px] border-[#07040c] bg-[#4a1020] shadow-[inset_0_0_0_3px_#ff4757,4px_4px_0_rgb(0_0_0/0.6)]",
};

export const TYPE_STYLES = {
  question: { label: "Question", color: "#f1e2bd", icon: "icone-question", symbol: "?" },
  action: { label: "Action", color: "#e8552a", icon: "icone-action", symbol: "!" },
  vraiFaux: { label: "Vrai ou faux", color: "#c9c6dc", icon: "icone-vrai-faux", symbol: "V/F" },
};

export const displayName = (player) => player.characterName || player.name;

export const nbsp = (text) => text?.replace(/ ([?!:;»])/g, "\u00a0$1").replace(/« /g, "«\u00a0");

export const playerColor = (players, id) => PLAYER_COLORS[Math.max(0, players.findIndex((p) => p.id === id)) % PLAYER_COLORS.length];

export const DragonSvg = ({ className }) => (
  <svg className={className} viewBox="0 0 220 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M78 62 L52 8 L96 54Z" fill="#f4c542" />
    <path d="M108 52 L112 0 L130 52Z" fill="#f4c542" />
    <path
      d="M40 98 Q46 60 104 52 Q150 50 184 78 Q206 92 204 108 Q200 120 176 120 L150 118 L160 138 Q128 148 104 134 Q78 150 56 136 Q32 122 40 98Z"
      fill="#4a2a78"
      stroke="#1a0b2e"
      strokeWidth="4"
    />
    <path d="M150 118 L156 128 L162 119 M166 120 L171 129 L176 120" fill="#fff" />
    <ellipse cx="124" cy="80" rx="13" ry="8" fill="#f4c542" />
    <ellipse cx="126" cy="80" rx="3" ry="7" fill="#1a0a00" />
    <circle cx="190" cy="96" r="3.5" fill="#1a0b2e" />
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
        className={`${className} grid place-items-center font-pixel text-3xl text-px-fond border-[3px] border-[#07040c] shadow-[inset_3px_3px_0_rgb(255_255_255/0.35),inset_-3px_-3px_0_rgb(0_0_0/0.3),3px_3px_0_#000]`}
        style={{ backgroundColor: color }}
      >
        {displayName(player).normalize("NFD").charAt(0).toUpperCase()}
      </span>
    }
  />
);

export const Panel = ({ tone = "or", color, className = "", children }) => (
  <div
    className={`fenetre ${tone === "braise" ? "fenetre-braise" : ""} ${className}`}
    style={color ? { "--fenetre-filet": color } : undefined}
  >
    {children}
  </div>
);

const MEDAL_COLORS = [
  ["#fff1b8", "#f4c542", "#a8761e"],
  ["#ffffff", "#c9c6dc", "#6f6a8a"],
  ["#ffc79e", "#d9793a", "#7a3a14"],
];

const NEUTRAL_MEDAL = ["#8a7fae", "#5a4f80", "#362c55"];

const OCTAGON = "[clip-path:polygon(30%_0,70%_0,100%_30%,100%_70%,70%_100%,30%_100%,0_70%,0_30%)]";

export const Medal = ({ rank, className = "" }) => {
  const colors = MEDAL_COLORS[rank - 1];
  const [light, mid, dark] = colors ?? NEUTRAL_MEDAL;
  return (
    <span className={`${className} relative grid place-items-center`} aria-label={`Rang ${rank}`}>
      <span className={`absolute inset-0 bg-[#07040c] ${OCTAGON}`} />
      <span
        className={`absolute inset-[3px] ${OCTAGON}`}
        style={{ background: `linear-gradient(135deg, ${light} 0 30%, ${mid} 30% 68%, ${dark} 68%)` }}
      />
      <span className={`relative font-pixel ${colors ? "text-[#07040c]" : "text-px-texte"}`}>{rank}</span>
    </span>
  );
};
