"use client";

import { useEffect, useState } from "react";
import { useGame } from "./context/GameContext";
import { useRouter } from "next/navigation";

const STATE_LABELS = {
  idle: "En attente de démarrage…",
  playing: "Partie en cours",
  paused: "Partie en pause",
  over: "Partie terminée",
};

const GamePage = () => {
  const { players, gameState } = useGame();
  const router = useRouter();
  const [currentPlayer, setCurrentPlayer] = useState(null);

  useEffect(() => {
    const stored = localStorage.getItem("fruityfix_player");
    if (!stored) {
      router.replace("/");
      return;
    }

    const { id, name, token } = JSON.parse(stored);

    fetch("/api/game")
      .then((r) => r.json())
      .then((data) => {
        const serverPlayer = data.players.find((p) => p.id === id);
        if (!serverPlayer || serverPlayer.sessionToken !== token) {
          localStorage.removeItem("fruityfix_player");
          router.replace("/");
          return;
        }
        setCurrentPlayer({ id, name });
      });
  }, [router]);

  const sorted = [...players].sort((a, b) => b.score - a.score);
  const me = players.find((p) => p.id === currentPlayer?.id);

  return (
    <div className="w-full max-w-sm flex flex-col gap-6">
      <p className="text-center text-zinc-400 text-sm">{STATE_LABELS[gameState] ?? "…"}</p>

      {me && (
        <div className="bg-zinc-800 rounded-2xl px-6 py-5 text-center">
          <p className="text-zinc-400 text-xs uppercase tracking-widest mb-1">Mon score</p>
          <p className="text-5xl font-bold">{me.score}</p>
          <p className="text-zinc-500 text-sm mt-1">pts</p>
        </div>
      )}

      {players.length > 0 && (
        <div className="flex flex-col gap-2">
          <p className="text-xs font-semibold text-zinc-500 uppercase tracking-widest">Classement</p>
          {sorted.map((player, index) => (
            <div
              key={player.id}
              className={`flex items-center justify-between rounded-xl px-4 py-3 ${
                player.id === currentPlayer?.id
                  ? "bg-blue-900/50 border border-blue-700"
                  : "bg-zinc-800"
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="text-zinc-500 text-sm w-4">{index + 1}</span>
                <span className="font-medium">{player.name}</span>
              </div>
              <span className="font-mono text-sm text-zinc-300">{player.score} pts</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default GamePage;
