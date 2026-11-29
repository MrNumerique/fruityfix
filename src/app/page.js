"use client";

import { useGame } from "./game/context/GameContext";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useState, useEffect } from "react";
import { Avatar, Dragon, Panel, PLAYER_COLORS } from "@/components/Pixel";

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
      <div className="w-full max-w-sm flex flex-col items-center gap-7">
        <div className="flex flex-col items-center text-center">
          <div className="relative grid place-items-center">
            <span className="absolute inset-[-10%] bg-[radial-gradient(closest-side,rgb(125_79_201/0.45),transparent)]" />
            <Dragon className="relative h-36 w-auto" />
          </div>
          <h1 className="font-pixel text-2xl leading-relaxed text-px-jaune [text-shadow:3px_3px_0_#2a0f4a]">ANTRE<br />EN LIGNE</h1>
          <p className="mt-1 text-px-doux text-2xl">Jeu de culture numérique</p>
        </div>

        {gameState === "idle" && (
          <Panel className="w-full px-5 py-4 text-center text-px-doux text-2xl leading-tight">
            La partie n&apos;a pas encore démarré.<br />
            Attends que l&apos;animateur lance le jeu.
          </Panel>
        )}

        {players.length === 0 ? (
          <Panel className="w-full px-5 py-6 text-center text-px-doux text-2xl leading-tight">
            Aucun joueur enregistré.<br />
            L&apos;animateur doit d&apos;abord créer les joueurs.
          </Panel>
        ) : (
          <div className="w-full flex flex-col gap-4">
            {players.every((player) => player.sessionToken) && (
              <Panel tone="braise" className="w-full px-5 py-4 text-center text-2xl leading-tight">
                Tous les joueurs sont pris&nbsp;: demande à l&apos;animateur.
              </Panel>
            )}
            <p className="text-center font-pixel text-sm text-px-jaune [text-shadow:2px_2px_0_#000]">QUI ES-TU ?</p>
            {players.map((player, index) => {
              const taken = !!player.sessionToken;
              const isLoading = loading === player.id;
              const color = PLAYER_COLORS[index % PLAYER_COLORS.length];

              return (
                <button
                  key={player.id}
                  onClick={() => selectPlayer(player)}
                  disabled={taken || isLoading}
                  className={`fenetre w-full min-h-16 flex items-center gap-4 px-4 py-3 text-left transition-[filter,transform] active:translate-x-0.5 active:translate-y-0.5 ${taken ? "cursor-not-allowed opacity-45 grayscale" : "hover:brightness-125"}`}
                  style={{ "--fenetre-filet": color }}
                >
                  <Avatar player={player} index={index} color={color} className="size-12 shrink-0" />
                  <span className="flex-1 flex flex-col items-start min-w-0">
                    <span className="text-3xl leading-none truncate max-w-full">{player.name}</span>
                    {player.characterName && (
                      <span className="text-xl truncate max-w-full" style={{ color: taken ? undefined : color }}>{player.characterName}</span>
                    )}
                  </span>
                  {taken ? (
                    <span className="font-pixel text-[10px] text-px-doux">PRIS</span>
                  ) : isLoading ? (
                    <span className="text-xl text-px-doux">…</span>
                  ) : (
                    <span className="text-px-jaune text-2xl whitespace-nowrap">{player.score} pts</span>
                  )}
                </button>
              );
            })}

            {error && (
              <p className="text-center text-px-rouge text-2xl">{error}</p>
            )}
          </div>
        )}

        <Link href="/projet" className="text-2xl text-px-doux underline underline-offset-4 hover:text-px-texte">
          Découvrir le projet →
        </Link>
      </div>
    </div>
  );
};

export default Home;
