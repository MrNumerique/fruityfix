"use client";

import { useGame } from "./game/context/GameContext";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";

const Home = () => {
  const { players, gameState } = useGame();
  const router = useRouter();
  const [loading, setLoading] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const stored = localStorage.getItem("fruityfix_player");
    if (!stored) return;

    const { id, token } = JSON.parse(stored);

    fetch("/api/game")
      .then((r) => r.json())
      .then((data) => {
        const serverPlayer = data.players.find((p) => p.id === id);
        if (serverPlayer && serverPlayer.sessionToken === token) {
          router.replace("/game");
        } else {
          localStorage.removeItem("fruityfix_player");
        }
      });
  }, [router]);

  const selectPlayer = async (player) => {
    if (player.sessionToken) return;
    setLoading(player.id);
    setError(null);

    const res = await fetch("/api/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "claim", playerId: player.id }),
    });

    const data = await res.json();

    if (!res.ok) {
      setError(data.error ?? "Erreur");
      setLoading(null);
      return;
    }

    localStorage.setItem(
      "fruityfix_player",
      JSON.stringify({ id: player.id, name: player.name, token: data.token })
    );
    router.push("/game");
  };

  return (
    <div className="min-h-screen bg-zinc-900 text-white flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-sm flex flex-col items-center gap-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold tracking-tight">Antre en ligne</h1>
          <p className="mt-2 text-zinc-400 text-sm">Jeu de culture numérique</p>
        </div>

        {gameState === "idle" && (
          <div className="w-full bg-zinc-800 rounded-xl p-4 text-center text-zinc-400 text-sm">
            La partie n&apos;a pas encore démarré.<br />
            Attends que l&apos;animateur lance le jeu.
          </div>
        )}

        {players.length === 0 ? (
          <div className="w-full bg-zinc-800 rounded-xl p-6 text-center text-zinc-500 text-sm">
            Aucun joueur enregistré.<br />
            L&apos;animateur doit d&apos;abord créer les joueurs.
          </div>
        ) : (
          <div className="w-full flex flex-col gap-3">
            <p className="text-center text-zinc-400 text-sm font-medium">Qui es-tu ?</p>
            {players.map((player) => {
              const taken = !!player.sessionToken;
              const isLoading = loading === player.id;

              return (
                <button
                  key={player.id}
                  onClick={() => selectPlayer(player)}
                  disabled={taken || isLoading}
                  className={`w-full flex items-center justify-between rounded-xl px-5 py-4 transition-colors ${
                    taken
                      ? "bg-zinc-800/50 text-zinc-600 cursor-not-allowed"
                      : "bg-zinc-800 hover:bg-zinc-700 active:bg-zinc-600"
                  }`}
                >
                  <span className="flex flex-col items-start min-w-0">
                    <span className="text-lg font-medium truncate">{player.name}</span>
                    {player.characterName && (
                      <span className={`text-xs truncate ${taken ? "text-zinc-600" : "text-amber-400"}`}>{player.characterName}</span>
                    )}
                  </span>
                  {taken ? (
                    <span className="text-xs text-zinc-600">Pris</span>
                  ) : isLoading ? (
                    <span className="text-xs text-zinc-500">…</span>
                  ) : (
                    <span className="text-zinc-400 font-mono text-sm">{player.score} pts</span>
                  )}
                </button>
              );
            })}

            {error && (
              <p className="text-center text-red-400 text-sm">{error}</p>
            )}
          </div>
        )}

      </div>
    </div>
  );
};

export default Home;
