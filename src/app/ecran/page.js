"use client";

import { useEffect, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { useGame } from "../game/context/GameContext";
import PixelArt from "./PixelArt";

const PLAYER_COLORS = ["#3d8bff", "#b05cff", "#ff9f1c", "#2fcf6b"];

const TYPE_STYLES = {
  question: { label: "Question", color: "#3d8bff", icon: "icone-question", symbol: "?" },
  action: { label: "Action", color: "#b05cff", icon: "icone-action", symbol: "!" },
  vraiFaux: { label: "Vrai ou faux", color: "#ffcf3f", icon: "icone-vrai-faux", symbol: "V/F" },
};

const DIFFICULTY_LABELS = { debutant: "Débutant", intermediaire: "Interm.", avance: "Avancé" };

const RANK_COLORS = ["#ffcf3f", "#d6d3f0", "#ff9f1c"];

const displayName = (player) => player.characterName || player.name;

const playerColor = (players, id) => PLAYER_COLORS[Math.max(0, players.findIndex((p) => p.id === id)) % PLAYER_COLORS.length];

const DragonSvg = ({ className }) => (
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

const Dragon = ({ state = "repos", className }) => (
  <PixelArt
    names={state === "repos" ? ["dragon-repos"] : [`dragon-${state}`, "dragon-repos"]}
    alt="Le dragon"
    className={className}
    fallback={<DragonSvg className={className} />}
  />
);

const TypeIcon = ({ style, className }) => (
  <PixelArt
    names={[style.icon]}
    alt=""
    className={className}
    fallback={
      <span
        className={`${className} grid place-items-center font-pixel text-lg text-px-fond shadow-[4px_4px_0_#000]`}
        style={{ backgroundColor: style.color }}
      >
        {style.symbol}
      </span>
    }
  />
);

const Avatar = ({ player, index, color, className }) => (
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

const Panel = ({ color = "#f4efff", className = "", children }) => (
  <div
    className={`bg-px-panneau border-4 shadow-[8px_8px_0_#000] ${className}`}
    style={{ borderColor: color }}
  >
    {children}
  </div>
);

const ResultBanner = ({ correct, points, wrongText }) => (
  <p
    className={`font-pixel text-3xl leading-relaxed animate-pop [text-shadow:4px_4px_0_#000] ${
      correct ? "text-px-vert" : "text-px-rouge"
    }`}
  >
    {correct ? `Bonne réponse ! +${points}` : wrongText}
  </p>
);

const answerClass = (answerId, result) => {
  if (!result) return "bg-px-case border-px-bord";
  if (answerId === result.correctId) return "bg-[#124d2f] border-px-vert";
  if (answerId === result.selectedId) return "bg-[#5a1424] border-px-rouge";
  return "bg-px-case border-px-bord opacity-35";
};

const QuestionBody = ({ answers, result }) => (
  <>
    <div className="flex flex-col gap-4">
      {(answers ?? []).map((answer) => (
        <div
          key={answer.id}
          className={`flex items-center gap-6 border-4 px-6 py-2 shadow-[5px_5px_0_#000] transition-all duration-500 ${answerClass(answer.id, result)}`}
        >
          <span
            className={`grid place-items-center size-12 shrink-0 font-pixel text-xl uppercase text-px-fond ${
              result && answer.id === result.correctId ? "bg-px-vert" : "bg-px-violet"
            }`}
          >
            {answer.id}
          </span>
          <span className="flex-1 text-5xl leading-tight">{answer.label}</span>
          {result && answer.id === result.correctId && <span className="font-pixel text-2xl text-px-vert">OK!</span>}
          {result && answer.id === result.selectedId && !result.correct && (
            <span className="font-pixel text-2xl text-px-rouge">X</span>
          )}
        </div>
      ))}
    </div>
    {result && <ResultBanner correct={result.correct} points={result.points} wrongText="Raté !" />}
  </>
);

const VraiFauxBody = ({ result }) => {
  const boxClass = (value) => {
    if (!result) return "bg-px-case border-px-bord";
    if (value === result.answer) return "bg-[#124d2f] border-px-vert scale-105";
    if (value === result.selected) return "bg-[#5a1424] border-px-rouge";
    return "bg-px-case border-px-bord opacity-35";
  };

  return (
    <>
      <div className="grid grid-cols-2 gap-8">
        {[true, false].map((value) => (
          <div
            key={String(value)}
            className={`border-4 py-6 text-center font-pixel text-5xl shadow-[6px_6px_0_#000] transition-all duration-500 ${boxClass(value)}`}
          >
            {value ? "VRAI" : "FAUX"}
          </div>
        ))}
      </div>
      {result && (
        <div className="flex flex-col gap-4">
          <ResultBanner
            correct={result.correct}
            points={result.points}
            wrongText={`Raté, c'était ${result.answer ? "vrai" : "faux"} !`}
          />
          {result.explanation && (
            <p className="text-4xl leading-snug bg-px-case border-4 border-px-bord px-8 py-4 animate-pop">
              {result.explanation}
            </p>
          )}
        </div>
      )}
    </>
  );
};

const ACTION_STATUS = {
  pending: { text: "En attente de validation…", className: "text-px-mauve animate-pulse" },
  validated: { text: "Action validée !", className: "text-px-vert" },
  rejected: { text: "Action non validée", className: "text-px-rouge" },
};

const ActionBody = ({ result }) => {
  const status = ACTION_STATUS[result?.status];
  if (!status) return <p className="font-pixel text-2xl text-px-doux animate-pulse">Action en cours…</p>;
  return (
    <p key={result.status} className={`font-pixel text-3xl leading-relaxed animate-pop [text-shadow:4px_4px_0_#000] ${status.className}`}>
      {status.text}
      {result.status === "validated" && ` +${result.points}`}
    </p>
  );
};

const ChallengeView = ({ current, color }) => {
  const style = TYPE_STYLES[current.type];
  return (
    <Panel className="flex-1 min-w-0 flex flex-col gap-6 px-11 py-8">
      <div className="flex items-center gap-4 font-pixel text-xl">
        <TypeIcon style={style} className="size-14 shrink-0" />
        <span className="px-4 py-2.5 text-px-fond shadow-[4px_4px_0_#000]" style={{ backgroundColor: style.color }}>
          {style.label.toUpperCase()}
        </span>
        <span className="text-px-doux">POUR</span>
        <span style={{ color }}>{current.playerName.toUpperCase()}</span>
      </div>
      <p className="font-pixel text-4xl leading-[1.5]">{current.text}</p>
      {current.type === "question" && <QuestionBody answers={current.answers} result={current.result} />}
      {current.type === "vraiFaux" && <VraiFauxBody result={current.result} />}
      {current.type === "action" && <ActionBody result={current.result} />}
    </Panel>
  );
};

const useScoreDeltas = (players) => {
  const previous = useRef(null);
  const [deltas, setDeltas] = useState({});

  useEffect(() => {
    const scores = Object.fromEntries(players.map((p) => [p.id, p.score]));
    const before = previous.current;
    previous.current = scores;
    if (!before) return;

    const changed = players
      .filter((p) => before[p.id] !== undefined && before[p.id] !== p.score)
      .map((p) => [p.id, { value: p.score - before[p.id], key: Date.now() }]);
    if (changed.length === 0) return;

    setDeltas((prev) => ({ ...prev, ...Object.fromEntries(changed) }));
    changed.forEach(([id, { key }]) => {
      setTimeout(() => {
        setDeltas((prev) => (prev[id]?.key === key ? Object.fromEntries(Object.entries(prev).filter(([other]) => other !== id)) : prev));
      }, 3000);
    });
  }, [players]);

  return deltas;
};

const Scoreboard = ({ players, activeId, waiting }) => {
  const deltas = useScoreDeltas(players);
  if (players.length === 0) return null;

  return (
    <div className="grid gap-6" style={{ gridTemplateColumns: `repeat(${players.length}, minmax(0, 1fr))` }}>
      {players.map((player, index) => {
        const color = PLAYER_COLORS[index % PLAYER_COLORS.length];
        const active = player.id === activeId;
        const delta = deltas[player.id];
        return (
          <div
            key={player.id}
            className={`relative flex items-center gap-5 border-4 px-5 py-4 transition-all duration-500 ${
              active ? "-translate-y-2" : "bg-px-panneau"
            }`}
            style={{
              borderColor: color,
              backgroundColor: active ? `color-mix(in srgb, ${color} 22%, #1d1740)` : undefined,
              boxShadow: active ? `6px 6px 0 ${color}, 0 0 40px color-mix(in srgb, ${color} 50%, transparent)` : "6px 6px 0 #000",
            }}
          >
            <Avatar player={player} index={index} color={color} className="size-[72px] shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="font-pixel text-lg truncate" style={{ color }}>
                {displayName(player).toUpperCase()}
              </p>
              <p className="text-3xl text-px-doux truncate">
                {waiting ? (
                  <span className={player.sessionToken ? "text-px-vert" : ""}>
                    {player.sessionToken ? "● Connecté" : "○ Pas connecté"}
                  </span>
                ) : (
                  <>
                    {player.characterName ? `${player.name} · ` : ""}
                    {DIFFICULTY_LABELS[player.difficulty ?? "debutant"]}
                  </>
                )}
              </p>
            </div>
            <p className="font-pixel text-3xl shrink-0">{player.score}</p>
            {delta && (
              <span
                key={delta.key}
                className={`absolute -top-8 right-4 font-pixel text-xl text-px-fond px-2.5 py-1.5 shadow-[4px_4px_0_#000] animate-float-up ${
                  delta.value > 0 ? "bg-px-vert" : "bg-px-rouge"
                }`}
              >
                {delta.value > 0 ? `+${delta.value}` : delta.value}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
};

const JoinPanel = () => {
  const [url, setUrl] = useState(null);

  useEffect(() => {
    setUrl(window.location.origin);
  }, []);

  if (!url) return null;

  return (
    <div className="flex items-center gap-16">
      <div className="bg-white p-6 border-4 border-black shadow-[10px_10px_0_#8b5cff]">
        <QRCodeSVG value={url} size={340} />
      </div>
      <div className="flex flex-col gap-8">
        <p className="font-pixel text-5xl leading-snug text-px-jaune [text-shadow:5px_5px_0_#8b5cff]">
          REJOINS
          <br />
          LA PARTIE !
        </p>
        <p className="text-5xl leading-tight">
          Scanne le QR code avec ton téléphone,
          <br />
          puis choisis ton joueur.
        </p>
        <p className="font-pixel text-xl text-px-doux">{url.replace(/^https?:\/\//, "")}</p>
      </div>
    </div>
  );
};

const useHitFlash = (hits) => {
  const previous = useRef(hits);
  const [flash, setFlash] = useState(false);

  useEffect(() => {
    const increased = hits > previous.current;
    previous.current = hits;
    if (!increased) return;
    setFlash(true);
    const timer = setTimeout(() => setFlash(false), 1200);
    return () => clearTimeout(timer);
  }, [hits]);

  return flash;
};

const DragonHealth = ({ total, hits }) => {
  const hp = Math.max(0, total - hits);
  return (
    <div className="w-full max-w-6xl flex flex-col gap-3">
      <div className="flex justify-between font-pixel text-2xl">
        <span className="text-px-rouge">PV DU DRAGON</span>
        <span key={hp} className="animate-pop">
          {hp} / {total}
        </span>
      </div>
      <div className="flex gap-1 h-12 p-1 bg-black border-4 border-px-texte shadow-[6px_6px_0_#000]">
        {Array.from({ length: total }, (_, i) => (
          <span
            key={i}
            className={`flex-1 transition-colors duration-700 ${i < hp ? "bg-px-rouge" : "bg-px-case"}`}
          />
        ))}
      </div>
    </div>
  );
};

const DragonScreen = ({ dragon }) => {
  const question = dragon.current !== null ? dragon.questions[dragon.current] : null;
  const flash = useHitFlash(dragon.hits.length);

  return (
    <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-8">
      <h1 className="font-pixel text-6xl text-px-rouge [text-shadow:6px_6px_0_#000]">COMBAT FINAL !</h1>
      <span key={dragon.hits.length} className={`inline-block ${flash ? "animate-shake" : ""}`}>
        <Dragon state={flash ? "touche" : "repos"} className="h-72 w-auto" />
      </span>
      {dragon.questions.length > 0 && <DragonHealth total={dragon.questions.length} hits={dragon.hits.length} />}
      {question ? (
        <Panel key={dragon.current} color="#ff4d6d" className="w-full max-w-7xl flex flex-col gap-4 px-10 py-7 animate-pop">
          <p className="font-pixel text-xl text-px-rouge">
            QUESTION {dragon.current + 1} / {dragon.questions.length}
          </p>
          <p className="font-pixel text-4xl leading-[1.5]">{question.text}</p>
        </Panel>
      ) : (
        <p className="font-pixel text-2xl text-px-doux animate-pulse">Le dragon attend ses adversaires…</p>
      )}
    </div>
  );
};

const OUTCOME = {
  victory: { title: "LE DRAGON EST VAINCU !", color: "text-px-vert", dragon: "vaincu" },
  defeat: { title: "LE DRAGON RÉSISTE…", color: "text-px-rouge", dragon: "victorieux" },
};

const OverScreen = ({ ranked, players, outcome }) => {
  const result = OUTCOME[outcome];
  return (
    <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-10">
      <div className="flex items-center gap-12">
        {result && <Dragon state={result.dragon} className="h-48 w-auto" />}
        <h1 className={`font-pixel text-5xl leading-snug [text-shadow:6px_6px_0_#000] ${result?.color ?? "text-px-jaune"}`}>
          {result?.title ?? "FIN DE PARTIE !"}
        </h1>
      </div>

      <div className="w-full max-w-4xl flex flex-col gap-5">
        {ranked.map((player, index) => {
          const color = playerColor(players, player.id);
          return (
            <Panel
              key={player.id}
              color={index === 0 ? "#ffcf3f" : color}
              className={`flex items-center gap-8 px-8 py-5 ${index === 0 ? "scale-105" : ""}`}
            >
              <span className="font-pixel text-4xl w-16" style={{ color: RANK_COLORS[index] ?? "#a99fe0" }}>
                {index + 1}.
              </span>
              <Avatar
                player={player}
                index={players.findIndex((p) => p.id === player.id)}
                color={color}
                className="size-20 shrink-0"
              />
              <span className="flex-1 font-pixel text-3xl truncate" style={{ color }}>
                {displayName(player).toUpperCase()}
              </span>
              <span className="font-pixel text-4xl">{player.score}</span>
            </Panel>
          );
        })}
      </div>
    </div>
  );
};

const EcranPage = () => {
  const { gameState, players, dragonParticipants, dragon } = useGame();
  const [current, setCurrent] = useState(null);

  useEffect(() => {
    const sync = () => {
      fetch("/api/screen")
        .then((r) => r.json())
        .then((data) => setCurrent(data.current ?? null))
        .catch(() => {});
    };
    sync();
    const interval = setInterval(sync, 1500);
    return () => clearInterval(interval);
  }, []);

  const showCurrent = gameState === "playing" && current && TYPE_STYLES[current.type];
  const participants = players.filter((p) => dragonParticipants.includes(p.id));
  const ranked = [...(participants.length > 0 ? participants : players)].sort((a, b) => b.score - a.score);
  const isDragon = gameState === "dragon";
  const showScoreboard = !isDragon && gameState !== "over";

  return (
    <main
      className={`h-screen flex flex-col gap-7 px-14 py-10 overflow-hidden ${isDragon ? "ecran-fond-dragon" : ""}`}
    >
      <header className="flex items-center justify-between">
        <span className="font-pixel text-3xl text-px-jaune [text-shadow:4px_4px_0_#8b5cff]">ANTRE EN LIGNE</span>
        {isDragon ? (
          <span className="font-pixel text-xl text-px-doux">
            {participants.map((p) => displayName(p).toUpperCase()).join(" · ")}
          </span>
        ) : (
          <PixelArt names={["logo"]} alt="" className="h-20 w-auto" />
        )}
      </header>

      {isDragon && <DragonScreen dragon={dragon} />}

      {gameState === "over" && <OverScreen ranked={ranked} players={players} outcome={dragon.outcome} />}

      {showScoreboard && (
        <div className="flex-1 min-h-0 flex items-center justify-center gap-10">
          {showCurrent ? (
            <>
              <ChallengeView
                key={current.shownAt}
                current={current}
                color={playerColor(players, current.playerId)}
              />
              <Dragon className="w-72 h-auto shrink-0" />
            </>
          ) : gameState === "idle" ? (
            <JoinPanel />
          ) : (
            <div className="flex flex-col items-center gap-8">
              <Dragon className="h-64 w-auto" />
              <p className="font-pixel text-2xl text-px-doux animate-pulse">
                {gameState === "playing" ? "En attente d'un tirage…" : "Partie en pause…"}
              </p>
            </div>
          )}
        </div>
      )}

      {showScoreboard && (
        <Scoreboard players={players} activeId={showCurrent ? current.playerId : null} waiting={gameState === "idle"} />
      )}
    </main>
  );
};

export default EcranPage;
