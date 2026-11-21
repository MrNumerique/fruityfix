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
  const { players, gameState, pendingValidations, dragonParticipants, dragon, setGameState, addPlayer, adjustPlayerScore, deletePlayer, renamePlayer, setPlayerDifficulty, setPlayerActionCategory, setQuestionToken, setActionToken, setVraiFauxToken, validateAction, rejectAction, startDragon, showDragonQuestion, setDragonHit, resolveDragon, resetGame } = useGame();
  const [newName, setNewName] = useState("");
  const [showResetModal, setShowResetModal] = useState(false);
  const [showTerminerModal, setShowTerminerModal] = useState(false);
  const [showDragonModal, setShowDragonModal] = useState(false);
  const [selectedForRanking, setSelectedForRanking] = useState([]);
  const [selectedForDragon, setSelectedForDragon] = useState([]);
  const [validationPoints, setValidationPoints] = useState({});
  const [dragonPointsLost, setDragonPointsLost] = useState(10);
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState("");
  const [editCharacter, setEditCharacter] = useState("");

  const startEditing = (player) => {
    setEditingId(player.id);
    setEditName(player.name);
    setEditCharacter(player.characterName ?? "");
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    const name = editName.trim();
    if (!name) return;
    renamePlayer(editingId, name, editCharacter.trim());
    setEditingId(null);
  };

  const handleConfirmReset = () => {
    resetGame();
    setShowResetModal(false);
  };

  const handleOpenDragon = () => {
    setSelectedForDragon(players.map((p) => p.id));
    setShowDragonModal(true);
  };

  const handleConfirmDragon = () => {
    startDragon(selectedForDragon);
    setShowDragonModal(false);
  };

  const handleOpenTerminer = () => {
    setSelectedForRanking(players.map((p) => p.id));
    setShowTerminerModal(true);
  };

  const handleConfirmTerminer = () => {
    resolveDragon("victory", 0, selectedForRanking);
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
      {showDragonModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="bg-zinc-900 border border-zinc-700 rounded-2xl p-6 w-80 flex flex-col gap-4">
            <h2 className="text-lg font-semibold">🐉 Combat Dragon</h2>
            <p className="text-sm text-zinc-400">Sélectionne les joueurs qui participent à l&apos;attaque.</p>
            <div className="flex flex-col gap-2">
              {players.map((p) => (
                <label key={p.id} className="flex items-center gap-3 bg-zinc-800 rounded-xl px-4 py-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedForDragon.includes(p.id)}
                    onChange={(e) => setSelectedForDragon((prev) =>
                      e.target.checked ? [...prev, p.id] : prev.filter((id) => id !== p.id)
                    )}
                    className="accent-red-500 w-4 h-4"
                  />
                  <span className="flex-1 font-medium">{p.name}</span>
                  <span className="font-mono text-sm text-zinc-400">{p.score} pts</span>
                </label>
              ))}
            </div>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowDragonModal(false)}
                className="px-4 py-2 rounded-lg bg-zinc-700 hover:bg-zinc-600 text-sm font-medium transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={handleConfirmDragon}
                disabled={selectedForDragon.length === 0}
                className="px-4 py-2 rounded-lg bg-red-700 hover:bg-red-600 disabled:opacity-30 disabled:cursor-not-allowed text-sm font-medium transition-colors"
              >
                Lancer l&apos;attaque
              </button>
            </div>
          </div>
        </div>
      )}

      {showTerminerModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="bg-zinc-900 border border-zinc-700 rounded-2xl p-6 w-80 flex flex-col gap-4">
            <h2 className="text-lg font-semibold">Terminer la partie</h2>
            <p className="text-sm text-zinc-400">Sélectionne les joueurs qui apparaîtront dans le classement final.</p>
            <div className="flex flex-col gap-2">
              {players.map((p) => (
                <label key={p.id} className="flex items-center gap-3 bg-zinc-800 rounded-xl px-4 py-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedForRanking.includes(p.id)}
                    onChange={(e) => setSelectedForRanking((prev) =>
                      e.target.checked ? [...prev, p.id] : prev.filter((id) => id !== p.id)
                    )}
                    className="accent-blue-500 w-4 h-4"
                  />
                  <span className="flex-1 font-medium">{p.name}</span>
                  <span className="font-mono text-sm text-zinc-400">{p.score} pts</span>
                </label>
              ))}
            </div>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowTerminerModal(false)}
                className="px-4 py-2 rounded-lg bg-zinc-700 hover:bg-zinc-600 text-sm font-medium transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={handleConfirmTerminer}
                disabled={selectedForRanking.length === 0}
                className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-30 disabled:cursor-not-allowed text-sm font-medium transition-colors"
              >
                Terminer
              </button>
            </div>
          </div>
        </div>
      )}

      <header className="w-full px-6 py-4 border-b border-zinc-800 flex items-center justify-between">
        <span className="text-lg font-bold tracking-tight">Antre en ligne — Admin</span>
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
              onClick={handleOpenDragon}
              disabled={gameState !== "playing"}
              className="px-4 py-2 rounded-lg bg-red-700 hover:bg-red-600 disabled:opacity-30 disabled:cursor-not-allowed text-sm font-medium transition-colors"
            >
              🐉 Combat Dragon
            </button>
            <button
              onClick={handleOpenTerminer}
              disabled={gameState === "idle" || gameState === "over" || gameState === "dragon"}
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

          <div className="flex flex-col gap-3 mb-4">
            {players.map((player) => (
              <div key={player.id} className="bg-zinc-800 rounded-xl overflow-hidden">

                {/* Ligne haute : nom + score + supprimer */}
                <div className="flex items-center gap-3 px-4 py-3 border-b border-zinc-700">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold truncate">{player.name}</span>
                      <button
                        onClick={() => startEditing(player)}
                        className="text-zinc-500 hover:text-white text-sm transition-colors"
                      >
                        ✎
                      </button>
                    </div>
                    {player.characterName && (
                      <span className="text-xs text-amber-400 truncate block">{player.characterName}</span>
                    )}
                    <span className={`text-xs ${player.sessionToken ? "text-green-500" : "text-zinc-500"}`}>
                      {player.sessionToken ? "Connecté" : "En attente"}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => adjustPlayerScore(player.id, -1)}
                      className="w-8 h-8 flex items-center justify-center rounded-lg bg-zinc-700 hover:bg-zinc-600 text-lg font-bold transition-colors"
                    >
                      −
                    </button>
                    <span className="w-16 text-center font-mono text-sm">{player.score} pts</span>
                    <button
                      onClick={() => adjustPlayerScore(player.id, 1)}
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

                {editingId === player.id && (
                  <form onSubmit={handleSaveEdit} className="border-b border-zinc-700 px-4 py-3 flex flex-col gap-2 bg-zinc-900/40">
                    <label className="flex flex-col gap-1 text-xs text-zinc-400">
                      Nom
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        autoFocus
                        className="bg-zinc-700 rounded-lg px-3 py-2 text-sm text-white outline-none focus:ring-2 focus:ring-zinc-500"
                      />
                    </label>
                    <label className="flex flex-col gap-1 text-xs text-zinc-400">
                      Personnage
                      <input
                        type="text"
                        value={editCharacter}
                        onChange={(e) => setEditCharacter(e.target.value)}
                        placeholder="Aucun"
                        className="bg-zinc-700 rounded-lg px-3 py-2 text-sm text-white outline-none focus:ring-2 focus:ring-zinc-500 placeholder:text-zinc-500"
                      />
                    </label>
                    <div className="flex gap-2 justify-end">
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="px-3 py-1.5 rounded-lg bg-zinc-700 hover:bg-zinc-600 text-xs font-semibold transition-colors text-zinc-400"
                      >
                        Annuler
                      </button>
                      <button
                        type="submit"
                        disabled={!editName.trim()}
                        className="px-3 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-600 disabled:opacity-30 text-xs font-semibold transition-colors"
                      >
                        Enregistrer
                      </button>
                    </div>
                  </form>
                )}

                {/* Validation en attente */}
                {pendingValidations.filter((v) => v.playerId === player.id).map((v) => {
                  const pts = validationPoints[v.id] ?? v.points ?? 20;
                  return (
                    <div key={v.id} className="border-b border-zinc-700 px-4 py-3 flex flex-col gap-2 bg-purple-950/30">
                      <p className="text-xs text-purple-400 font-semibold uppercase tracking-wide">Action à valider</p>
                      <p className="text-sm text-zinc-200">{v.actionText}</p>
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
                            className="px-3 py-1.5 rounded-lg bg-zinc-700 hover:bg-zinc-600 text-xs font-semibold transition-colors text-zinc-400"
                          >
                            Rejeter
                          </button>
                          <button
                            onClick={() => validateAction(v.id, v.playerId, pts)}
                            className="px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-xs font-semibold transition-colors"
                          >
                            Valider
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}

                {/* Ligne basse : tokens + config */}
                <div className="flex flex-wrap items-center gap-2 px-4 py-3">
                  <button
                    onClick={() => setQuestionToken(player.id, !player.questionToken)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      player.questionToken
                        ? "bg-blue-600 hover:bg-blue-500 text-white"
                        : "bg-zinc-700 hover:bg-zinc-600 text-zinc-400"
                    }`}
                  >
                    {player.questionToken ? "Question ✓" : "Question"}
                  </button>

                  <button
                    onClick={() => setActionToken(player.id, !player.actionToken)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      player.actionToken
                        ? "bg-purple-600 hover:bg-purple-500 text-white"
                        : "bg-zinc-700 hover:bg-zinc-600 text-zinc-400"
                    }`}
                  >
                    {player.actionToken ? "Action ✓" : "Action"}
                  </button>

                  <button
                    onClick={() => setVraiFauxToken(player.id, !player.vraiFauxToken)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      player.vraiFauxToken
                        ? "bg-amber-600 hover:bg-amber-500 text-white"
                        : "bg-zinc-700 hover:bg-zinc-600 text-zinc-400"
                    }`}
                  >
                    {player.vraiFauxToken ? "Vrai/Faux ✓" : "Vrai/Faux"}
                  </button>

                  {player.sessionToken && (
                    <button
                      onClick={() => releasePlayer(player.id)}
                      className="px-3 py-1.5 rounded-lg bg-yellow-800 hover:bg-yellow-700 text-yellow-300 text-xs font-semibold transition-colors"
                    >
                      Libérer session
                    </button>
                  )}

                  <div className="flex items-center gap-1 ml-auto">
                    <select
                      value={player.difficulty ?? "debutant"}
                      onChange={(e) => setPlayerDifficulty(player.id, e.target.value)}
                      className="bg-zinc-700 text-xs rounded px-2 py-1 outline-none text-zinc-300"
                    >
                      <option value="debutant">Débutant</option>
                      <option value="intermediaire">Intermédiaire</option>
                      <option value="avance">Avancé</option>
                    </select>
                  </div>

                  <div className="flex gap-3 w-full pt-1">
                    {["telephone", "ordinateur"].map((cat) => {
                      const categories = player.actionCategories ?? ["telephone", "ordinateur"];
                      return (
                        <label key={cat} className="flex items-center gap-1.5 text-xs text-zinc-400 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={categories.includes(cat)}
                            onChange={(e) => setPlayerActionCategory(player.id, cat, e.target.checked)}
                            className="accent-purple-500"
                          />
                          {cat === "telephone" ? "Téléphone" : "Ordinateur"}
                        </label>
                      );
                    })}
                  </div>
                </div>

              </div>
            ))}
          </div>

          {players.length >= 4 ? (
            <p className="text-zinc-500 text-sm text-center py-2">Maximum 4 joueurs atteint.</p>
          ) : (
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
          )}
        </section>

        {gameState === "dragon" && (
          <section className="bg-red-950/30 border border-red-900/50 rounded-2xl p-5 flex flex-col gap-4">
            <div>
              <h2 className="text-sm font-bold text-red-400 uppercase tracking-widest mb-1">🐉 Combat Dragon</h2>
              <p className="text-xs text-zinc-400">
                Participants : {dragonParticipants.length === 0
                  ? "aucun pour l'instant…"
                  : players.filter((p) => dragonParticipants.includes(p.id)).map((p) => p.name).join(", ")}
              </p>
            </div>

            {dragon.questions.length > 0 && (
              <div className="flex flex-col gap-2">
                <div className="flex items-baseline justify-between">
                  <h3 className="text-xs font-bold text-red-300 uppercase tracking-widest">🍔 Burger de la mort</h3>
                  <span className="text-xs text-zinc-500">
                    {dragon.asked.length} / {dragon.questions.length} posées · {dragon.hits.length} touché{dragon.hits.length > 1 ? "s" : ""} · PV du dragon : {dragon.questions.length - dragon.hits.length}
                  </span>
                </div>
                <ol className="flex flex-col gap-2">
                  {dragon.questions.map((q, index) => {
                    const isCurrent = dragon.current === index;
                    const isAsked = dragon.asked.includes(index);
                    const isHit = dragon.hits.includes(index);
                    return (
                      <li key={q.id} className="flex gap-2">
                        <button
                          onClick={() => showDragonQuestion(index)}
                          className={`flex-1 min-w-0 text-left rounded-xl px-4 py-3 flex gap-3 transition-colors border ${
                            isCurrent
                              ? "bg-red-900/60 border-red-500"
                              : isAsked
                                ? "bg-zinc-900/60 border-zinc-800 opacity-60"
                                : "bg-zinc-900 border-zinc-800 hover:border-red-800"
                          }`}
                        >
                          <span className="font-mono text-sm text-red-400 w-6 shrink-0">{index + 1}</span>
                          <span className="flex-1 flex flex-col gap-1 min-w-0">
                            <span className="text-sm text-zinc-100">
                              {q.text}
                              {q.theme === "brise-theme" && (
                                <span className="ml-2 text-[10px] uppercase tracking-wide text-amber-400">brise-thème</span>
                              )}
                            </span>
                            <span className="text-sm font-semibold text-green-400">→ {q.answer}</span>
                          </span>
                          <span className="text-xs text-zinc-500 shrink-0">
                            {isCurrent ? "À l'écran" : isAsked ? "Posée ✓" : "Afficher"}
                          </span>
                        </button>
                        <button
                          onClick={() => setDragonHit(index, !isHit)}
                          disabled={!isAsked}
                          title="Bonne réponse : le dragon perd 1 PV"
                          className={`w-20 shrink-0 rounded-xl border text-xs font-semibold transition-colors disabled:opacity-20 disabled:cursor-not-allowed ${
                            isHit
                              ? "bg-green-700 border-green-500 text-white"
                              : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-green-700"
                          }`}
                        >
                          {isHit ? "Touché ⚔️" : "Touché ?"}
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </div>
            )}

            <div className="flex items-center gap-2">
              <span className="text-xs text-zinc-400">Points perdus si défaite :</span>
              <input
                type="number"
                min={0}
                value={dragonPointsLost}
                onChange={(e) => setDragonPointsLost(Number(e.target.value))}
                className="w-20 bg-zinc-800 rounded-lg px-3 py-1 text-sm font-mono text-center outline-none focus:ring-2 focus:ring-red-800"
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => resolveDragon("victory")}
                disabled={dragonParticipants.length === 0}
                className="flex-1 py-3 rounded-xl bg-green-700 hover:bg-green-600 disabled:opacity-30 disabled:cursor-not-allowed text-sm font-semibold transition-colors"
              >
                Dragon vaincu ⚔️
              </button>
              <button
                onClick={() => resolveDragon("defeat", dragonPointsLost)}
                disabled={dragonParticipants.length === 0}
                className="flex-1 py-3 rounded-xl bg-red-800 hover:bg-red-700 disabled:opacity-30 disabled:cursor-not-allowed text-sm font-semibold transition-colors"
              >
                Dragon résiste 🐉
              </button>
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
