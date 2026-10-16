"use client";

import { useEffect, useState } from "react";
import { useGame } from "../game/context/GameContext";

const TYPE_STYLES = {
  question: { label: "Question", color: "text-blue-400", border: "border-blue-500/40" },
  action:   { label: "Action",   color: "text-purple-400", border: "border-purple-500/40" },
  vraiFaux: { label: "Vrai ou faux", color: "text-amber-400", border: "border-amber-500/40" },
};

const EcranPage = () => {
  const { gameState } = useGame();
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

  return (
    <main className="flex-1 flex flex-col p-12">
      <header className="flex items-center justify-between">
        <span className="text-3xl font-bold tracking-tight">Antre en ligne</span>
        <span className="text-4xl">🐉</span>
      </header>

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
    </main>
  );
};

export default EcranPage;
