"use client";

import { useEffect, useState, useCallback } from "react";
import { useGame } from "./context/GameContext";
import { useRouter } from "next/navigation";
import QrScanner from "./components/QrScanner";

const GamePage = () => {
  const { players, gameState } = useGame();
  const router = useRouter();
  const [currentPlayer, setCurrentPlayer] = useState(null);
  const [question, setQuestion] = useState(null);
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState(null);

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

  const handleScan = useCallback((text) => {
    const questionId = text.trim();
    fetch("/api/questions")
      .then((r) => r.json())
      .then((questions) => {
        const found = questions.find((q) => q.id === questionId);
        if (!found) {
          setError(`Question introuvable : "${questionId}"`);
          return;
        }
        setQuestion(found);
        setSelected(null);
        setError(null);
      });
  }, []);

  const handleAnswer = (answerId) => {
    if (selected) return;
    setSelected(answerId);

    if (answerId === question.correctId && currentPlayer) {
      fetch("/api/score", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ playerId: currentPlayer.id, points: question.points }),
      });
    }
  };

  const handleRescan = () => {
    setQuestion(null);
    setSelected(null);
    setError(null);
  };

  const getAnswerClass = (answerId) => {
    if (!selected) return "bg-zinc-800 hover:bg-zinc-700 border border-zinc-700";
    if (answerId === question.correctId) return "bg-green-800 border border-green-600";
    if (answerId === selected) return "bg-red-900 border border-red-700";
    return "bg-zinc-800 border border-zinc-700 opacity-40";
  };

  const me = players.find((p) => p.id === currentPlayer?.id);

  return (
    <div className="w-full max-w-sm flex flex-col gap-6">

      {me && (
        <div className="flex items-center justify-between bg-zinc-800 rounded-2xl px-5 py-4">
          <span className="font-semibold text-lg">{me.name}</span>
          <span className="font-mono text-2xl font-bold">
            {me.score} <span className="text-sm text-zinc-400">pts</span>
          </span>
        </div>
      )}

      {gameState !== "playing" && (
        <div className="text-center text-zinc-500 text-sm py-8">
          En attente du démarrage de la partie…
        </div>
      )}

      {gameState === "playing" && !question && (
        <>
          <QrScanner onScan={handleScan} />
          {error && <p className="text-red-400 text-sm text-center">{error}</p>}
        </>
      )}

      {gameState === "playing" && question && (
        <>
          <div className="bg-zinc-800 rounded-2xl px-5 py-6 text-center">
            <p className="text-base font-medium leading-relaxed">{question.text}</p>
          </div>

          <div className="flex flex-col gap-3">
            {question.answers.map((answer) => (
              <button
                key={answer.id}
                onClick={() => handleAnswer(answer.id)}
                disabled={!!selected}
                className={`w-full rounded-xl px-4 py-4 text-left text-sm font-medium transition-colors flex items-center gap-3 ${getAnswerClass(answer.id)}`}
              >
                <span className="uppercase text-zinc-400 font-mono w-4">{answer.id}</span>
                <span>{answer.label}</span>
              </button>
            ))}
          </div>

          {selected && (
            <button
              onClick={handleRescan}
              className="w-full py-3 rounded-xl bg-zinc-700 hover:bg-zinc-600 text-sm font-medium transition-colors text-center"
            >
              Scanner une autre case →
            </button>
          )}
        </>
      )}

    </div>
  );
};

export default GamePage;
