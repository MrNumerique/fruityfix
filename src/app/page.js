"use client";

import { useGame } from "./game/context/GameContext";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { Avatar, PLAYER_COLORS } from "@/components/Pixel";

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
    <div className="min-h-screen flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-sm flex flex-col items-center gap-8">
        <div className="text-center">
          <h1 className="font-pixel text-2xl leading-relaxed text-px-jaune [text-shadow:3px_3px_0_#8b5cff]">ANTRE<br />EN LIGNE</h1>
          <p className="mt-2 text-px-doux text-2xl">Jeu de culture numérique</p>
        </div>

        {gameState === "idle" && (
          <div className="w-full bg-px-case p-4 text-center text-px-doux text-2xl">
            La partie n&apos;a pas encore démarré.<br />
            Attends que l&apos;animateur lance le jeu.
          </div>
        )}

        {players.length === 0 ? (
          <div className="w-full bg-px-case p-6 text-center text-px-doux text-2xl">
            Aucun joueur enregistré.<br />
            L&apos;animateur doit d&apos;abord créer les joueurs.
          </div>
        ) : (
          <div className="w-full flex flex-col gap-3">
            <p className="text-center text-px-doux text-2xl">Qui es-tu ?</p>
            {players.map((player, index) => {
              const taken = !!player.sessionToken;
              const isLoading = loading === player.id;

              return (
                <button
                  key={player.id}
                  onClick={() => selectPlayer(player)}
                  disabled={taken || isLoading}
                  className={`px-bouton w-full flex items-center gap-4 border-4 px-4 py-3 text-left transition-colors ${ taken ? "bg-px-panneau text-px-doux/60 cursor-not-allowed opacity-50" : "bg-px-case hover:bg-px-bord" }`}
                  style={{ borderColor: PLAYER_COLORS[index % PLAYER_COLORS.length] }}
                >
                  <Avatar player={player} index={index} color={PLAYER_COLORS[index % PLAYER_COLORS.length]} className="size-12 shrink-0" />
                  <span className="flex-1 flex flex-col items-start min-w-0">
                    <span className="text-3xl truncate">{player.name}</span>
                    {player.characterName && (
                      <span className={`text-xl truncate ${taken ? "text-px-doux/60" : "text-px-jaune"}`}>{player.characterName}</span>
                    )}
                  </span>
                  {taken ? (
                    <span className="text-xl text-px-doux/60">Pris</span>
                  ) : isLoading ? (
                    <span className="text-xl text-px-doux">…</span>
                  ) : (
                    <span className="text-px-doux text-2xl">{player.score} pts</span>
                  )}
                </button>
              );
            })}

            {error && (
              <p className="text-center text-px-rouge text-2xl">{error}</p>
            )}
          </div>
        )}

      </div>
    </div>
  );
};

export default Home;
