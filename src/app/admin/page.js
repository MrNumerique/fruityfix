"use client";

import { useState } from "react";
import { useGame } from "../game/context/GameContext";
import { STATE_LABELS } from "@/lib/constants";

const ConfirmModal = ({ title, description, confirmLabel, confirmClass, onConfirm, onCancel }) => (
  <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
    <div className="bg-zinc-900 border border-zinc-700 rounded-2xl p-6 w-80 flex flex-col gap-4">
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="text-sm text-zinc-400">{description}</p>
      <div className="flex gap-3 justify-end">
        <button
          onClick={onCancel}
          className="px-4 py-2 rounded-lg bg-zinc-700 hover:bg-zinc-600 text-sm font-medium transition-colors"
        >
          Annuler
        </button>
        <button
          onClick={onConfirm}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${confirmClass}`}
        >
          {confirmLabel}
        </button>
      </div>
    </div>
  </div>
);

const AdminPage = () => {
  const { players, gameState, pendingValidations, setGameState, addPlayer, updatePlayerScore, deletePlayer, setQuestionToken, setActionToken, validateAction, rejectAction, resetGame } = useGame();
  const [newName, setNewName] = useState("");
  const [showResetModal, setShowResetModal] = useState(false);
  const [showTerminerModal, setShowTerminerModal] = useState(false);
  const [validationPoints, setValidationPoints] = useState({});

  const handleConfirmReset = () => {
    resetGame();
    setShowResetModal(false);
  };

  const handleConfirmTerminer = () => {
    setGameState("over");
    setShowTerminerModal(false);
  };

  const releasePlayer = async (playerId) => {
    await fetch("/api/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "release", playerId }),
    });
  };

  const handleAddPlayer = (e) => {
    e.preventDefault();
    const name = newName.trim();
    if (!name) return;
    addPlayer(name);
    setNewName("");
  };

  const state = STATE_LABELS[gameState] ?? STATE_LABELS.idle;

  return (
    <div className="min-h-screen bg-zinc-950 text-white flex flex-col">
      {showResetModal && (
        <ConfirmModal
          title="Réinitialiser la partie ?"
          description="Tous les joueurs et scores seront supprimés. Cette action est irréversible."
          confirmLabel="Confirmer"
          confirmClass="bg-red-600 hover:bg-red-500"
          onConfirm={handleConfirmReset}
          onCancel={() => setShowResetModal(false)}
        />
      )}
      {showTerminerModal && (
        <ConfirmModal
          title="Terminer la partie ?"
          description="La partie sera marquée comme terminée. Les scores seront conservés."
          confirmLabel="Terminer"
          confirmClass="bg-zinc-600 hover:bg-zinc-500"
          onConfirm={handleConfirmTerminer}
          onCancel={() => setShowTerminerModal(false)}
        />
      )}

      <header className="w-full px-6 py-4 border-b border-zinc-800 flex items-center justify-between">
        <span className="text-lg font-bold tracking-tight">FruityFix — Admin</span>
        <span className={`text-xs font-medium px-3 py-1 rounded-full ${state.color}`}>
          {state.label}
        </span>
      </header>

      <main className="flex-1 flex flex-col gap-8 p-6 max-w-lg mx-auto w-full">

        <section>
          <h2 className="text-xs font-semibold text-zinc-500 uppercase tracking-widest mb-3">Partie</h2>
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => setGameState("playing")}
              disabled={gameState === "playing"}
              className="px-4 py-2 rounded-lg bg-green-700 hover:bg-green-600 disabled:opacity-30 disabled:cursor-not-allowed text-sm font-medium transition-colors"
            >
              Démarrer
            </button>
            <button
              onClick={() => setGameState("paused")}
              disabled={gameState !== "playing"}
              className="px-4 py-2 rounded-lg bg-yellow-700 hover:bg-yellow-600 disabled:opacity-30 disabled:cursor-not-allowed text-sm font-medium transition-colors"
            >
              Pause
            </button>
            <button
              onClick={() => setShowTerminerModal(true)}
              disabled={gameState === "idle" || gameState === "over"}
              className="px-4 py-2 rounded-lg bg-zinc-700 hover:bg-zinc-600 disabled:opacity-30 disabled:cursor-not-allowed text-sm font-medium transition-colors"
            >
              Terminer
            </button>
            <button
              onClick={() => setShowResetModal(true)}
              className="px-4 py-2 rounded-lg bg-red-800 hover:bg-red-700 text-sm font-medium transition-colors"
            >
              Reset
            </button>
          </div>
        </section>

        <section>
          <h2 className="text-xs font-semibold text-zinc-500 uppercase tracking-widest mb-3">Joueurs</h2>

          {players.length === 0 && (
            <p className="text-zinc-600 text-sm mb-4">Aucun joueur pour l&apos;instant.</p>
          )}

          <div className="flex flex-col gap-2 mb-4">
            {players.map((player) => (
              <div
                key={player.id}
                className="flex items-center justify-between bg-zinc-800 rounded-xl px-4 py-3 gap-3"
              >
                <div className="flex flex-col flex-1 min-w-0">
                  <span className="font-medium truncate">{player.name}</span>
                  {player.sessionToken ? (
                    <span className="text-xs text-green-500">Connecté</span>
                  ) : (
                    <span className="text-xs text-zinc-600">En attente</span>
                  )}
                </div>

                {player.sessionToken && (
                  <button
                    onClick={() => releasePlayer(player.id)}
                    className="px-3 py-1 rounded-lg bg-yellow-800 hover:bg-yellow-700 text-yellow-300 text-xs font-medium transition-colors"
                  >
                    Libérer
                  </button>
                )}

                <button
                  onClick={() => setQuestionToken(player.id, !player.questionToken)}
                  className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                    player.questionToken
                      ? "bg-blue-700 hover:bg-blue-600 text-white"
                      : "bg-zinc-700 hover:bg-zinc-600 text-zinc-400"
                  }`}
                >
                  {player.questionToken ? "Q ✓" : "Q"}
                </button>

                <button
                  onClick={() => setActionToken(player.id, !player.actionToken)}
                  className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                    player.actionToken
                      ? "bg-purple-700 hover:bg-purple-600 text-white"
                      : "bg-zinc-700 hover:bg-zinc-600 text-zinc-400"
                  }`}
                >
                  {player.actionToken ? "A ✓" : "A"}
                </button>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => updatePlayerScore(player.id, player.score - 1)}
                    className="w-8 h-8 flex items-center justify-center rounded-lg bg-zinc-700 hover:bg-zinc-600 text-lg font-bold transition-colors"
                  >
                    −
                  </button>
                  <span className="w-12 text-center font-mono text-sm">{player.score} pts</span>
                  <button
                    onClick={() => updatePlayerScore(player.id, player.score + 1)}
                    className="w-8 h-8 flex items-center justify-center rounded-lg bg-zinc-700 hover:bg-zinc-600 text-lg font-bold transition-colors"
                  >
                    +
                  </button>
                </div>

                <button
                  onClick={() => deletePlayer(player.id)}
                  className="w-8 h-8 flex items-center justify-center rounded-lg bg-red-900/50 hover:bg-red-800 text-red-400 transition-colors text-sm"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>

          <form onSubmit={handleAddPlayer} className="flex gap-2">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Nom du joueur"
              className="flex-1 bg-zinc-800 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-zinc-500 placeholder:text-zinc-600"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-blue-700 hover:bg-blue-600 rounded-lg text-sm font-medium transition-colors"
            >
              Ajouter
            </button>
          </form>
        </section>

        {pendingValidations.length > 0 && (
          <section>
            <h2 className="text-xs font-semibold text-zinc-500 uppercase tracking-widest mb-3">Actions en attente</h2>
            <div className="flex flex-col gap-3">
              {pendingValidations.map((v) => {
                const player = players.find((p) => p.id === v.playerId);
                const pts = validationPoints[v.id] ?? v.points ?? 20;
                return (
                  <div key={v.id} className="bg-zinc-800 rounded-xl px-4 py-4 flex flex-col gap-3">
                    <div>
                      <p className="text-xs text-purple-400 font-semibold mb-1">{player?.name ?? "Joueur inconnu"}</p>
                      <p className="text-sm text-zinc-300">{v.actionText}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={0}
                        value={pts}
                        onChange={(e) => setValidationPoints((prev) => ({ ...prev, [v.id]: Number(e.target.value) }))}
                        className="w-20 bg-zinc-700 rounded-lg px-3 py-1 text-sm font-mono text-center outline-none focus:ring-2 focus:ring-zinc-500"
                      />
                      <span className="text-xs text-zinc-500">pts</span>
                      <div className="flex gap-2 ml-auto">
                        <button
                          onClick={() => rejectAction(v.id)}
                          className="px-3 py-1 rounded-lg bg-zinc-700 hover:bg-zinc-600 text-xs font-medium transition-colors text-zinc-400"
                        >
                          Rejeter
                        </button>
                        <button
                          onClick={() => validateAction(v.id, v.playerId, pts)}
                          className="px-3 py-1 rounded-lg bg-purple-700 hover:bg-purple-600 text-xs font-medium transition-colors"
                        >
                          Valider
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        <div className="flex flex-col gap-2 items-center">
          <a href="/admin/qrcodes" className="text-xs text-zinc-400 hover:text-white transition-colors text-center">
            QR Codes des questions →
          </a>
          <a href="/" className="text-xs text-zinc-600 hover:text-zinc-400 transition-colors text-center">
            ← Retour à l&apos;accueil
          </a>
        </div>
      </main>
    </div>
  );
};

export default AdminPage;
