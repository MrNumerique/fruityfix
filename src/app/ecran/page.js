"use client";

import { useEffect, useState } from "react";
import { useGame } from "../game/context/GameContext";

const TYPE_STYLES = {
  question: { label: "Question", color: "text-blue-400", border: "border-blue-500/40" },
  action:   { label: "Action",   color: "text-purple-400", border: "border-purple-500/40" },
  vraiFaux: { label: "Vrai ou faux", color: "text-amber-400", border: "border-amber-500/40" },
};

const MEDALS = ["🥇", "🥈", "🥉"];

const displayName = (player) => player.characterName || player.name;

const DragonScreen = ({ participants, dragon }) => {
  const question = dragon.current !== null ? dragon.questions[dragon.current] : null;

  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-10 text-center">
      <div className="flex flex-col items-center gap-4">
        <span className="text-[10rem] leading-none animate-pulse">🐉</span>
        <h1 className="text-6xl font-black uppercase tracking-widest text-red-500">Combat final !</h1>
      </div>

      {question ? (
        <div key={dragon.current} className="w-full max-w-6xl flex flex-col gap-6 border-l-8 border-red-600/60 pl-12 text-left">
          <p className="text-3xl font-semibold uppercase tracking-widest text-red-400">
            Question {dragon.current + 1} <span className="text-red-400/50">/ {dragon.questions.length}</span>
          </p>
          <p className="text-6xl font-bold leading-tight">{question.text}</p>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-4">
          <p className="text-3xl text-red-300/80 uppercase tracking-widest">Ils attaquent le dragon</p>
          <div className="flex flex-wrap justify-center gap-4">
            {participants.length === 0 ? (
              <span className="text-3xl text-zinc-500">En attente des combattants…</span>
            ) : (
              participants.map((p) => (
                <span key={p.id} className="text-4xl font-bold bg-red-900/40 border border-red-700/60 rounded-2xl px-8 py-4">
                  ⚔️ {displayName(p)}
                </span>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const OverScreen = ({ ranked, outcome }) => (
  <div className="flex-1 flex flex-col items-center justify-center gap-12 text-center">
    {outcome === "victory" && (
      <h1 className="text-7xl font-black text-green-400">⚔️ Le dragon est vaincu !</h1>
    )}
    {outcome === "defeat" && (
      <h1 className="text-7xl font-black text-red-500">🐉 Le dragon résiste…</h1>
    )}
    {!outcome && <h1 className="text-7xl font-black">🏆 Fin de partie !</h1>}

    <div className="w-full max-w-3xl flex flex-col gap-4">
      {ranked.map((player, index) => (
        <div
          key={player.id}
          className={`flex items-center gap-6 rounded-3xl px-10 py-6 border ${
            index === 0 ? "bg-yellow-500/10 border-yellow-500/40" : "bg-zinc-800/50 border-zinc-700"
          }`}
        >
          <span className="text-5xl w-16">
            {index < 3 ? MEDALS[index] : <span className="text-3xl font-mono text-zinc-500">{index + 1}</span>}
          </span>
          <span className="flex-1 text-left text-4xl font-bold">{displayName(player)}</span>
          <span className="text-4xl font-mono font-bold">
            {player.score}<span className="text-2xl text-zinc-400 ml-2">pts</span>
          </span>
        </div>
      ))}
    </div>
  </div>
);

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
    const interval = setInterval(sync, 2000);
    return () => clearInterval(interval);
  }, []);

  const style = current ? TYPE_STYLES[current.type] : null;
  const showCurrent = gameState === "playing" && current && style;
  const participants = players.filter((p) => dragonParticipants.includes(p.id));
  const ranked = [...(participants.length > 0 ? participants : players)].sort((a, b) => b.score - a.score);
  const isDragon = gameState === "dragon";

  return (
    <main className={`flex-1 flex flex-col p-12 transition-colors duration-1000 ${isDragon ? "bg-gradient-to-b from-red-950 to-zinc-950" : ""}`}>
      <header className="flex items-center justify-between">
        <span className="text-3xl font-bold tracking-tight">Antre en ligne</span>
        <span className="text-4xl">🐉</span>
      </header>

      {isDragon && <DragonScreen participants={participants} dragon={dragon} />}

      {gameState === "over" && <OverScreen ranked={ranked} outcome={dragon.outcome} />}

      {!isDragon && gameState !== "over" && (
        <div className="flex-1 flex items-center justify-center">
          {showCurrent ? (
            <div key={current.shownAt} className={`w-full max-w-6xl flex flex-col gap-10 border-l-8 ${style.border} pl-12`}>
              <p className={`text-3xl font-semibold uppercase tracking-widest ${style.color}`}>
                {style.label} pour <span className="text-white normal-case tracking-normal">{current.playerName}</span>
              </p>
              <p className="text-6xl font-bold leading-tight">{current.text}</p>
            </div>
          ) : (
            <p className="text-4xl text-zinc-500">
              {gameState === "playing" ? "En attente d'un tirage…" : "En attente du démarrage de la partie…"}
            </p>
          )}
        </div>
      )}
    </main>
  );
};

export default EcranPage;
