"use client";

import { useState } from "react";
import { useGame } from "../game/context/GameContext";
import { STATE_LABELS } from "@/lib/constants";
import { Avatar, PLAYER_COLORS } from "@/components/Pixel";

const ConfirmModal = ({ title, description, confirmLabel, confirmClass, onConfirm, onCancel }) => (
  <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
    <div className="bg-px-panneau border border-px-bord p-6 w-80 flex flex-col gap-4">
      <h2 className="font-pixel text-base text-px-jaune">{title}</h2>
      <p className="text-2xl text-px-doux">{description}</p>
      <div className="flex gap-3 justify-end">
        <button
          onClick={onCancel}
          className="px-bouton px-4 py-2 bg-px-bord hover:bg-px-violet text-2xl transition-colors"
        >
          Annuler
        </button>
        <button
          onClick={onConfirm}
          className={`px-bouton px-4 py-2 text-2xl transition-colors ${confirmClass}`}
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
    <div className="min-h-screen flex flex-col">
      {showResetModal && (
        <ConfirmModal
          title="Réinitialiser la partie ?"
          description="Tous les joueurs et scores seront supprimés. Cette action est irréversible."
          confirmLabel="Confirmer"
          confirmClass="bg-px-rouge text-px-fond hover:brightness-110"
          onConfirm={handleConfirmReset}
          onCancel={() => setShowResetModal(false)}
        />
      )}
      {showDragonModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="bg-px-panneau border border-px-bord p-6 w-80 flex flex-col gap-4">
            <h2 className="font-pixel text-base text-px-rouge">COMBAT DRAGON</h2>
            <p className="text-2xl text-px-doux">Sélectionne les joueurs qui participent à l&apos;attaque.</p>
            <div className="flex flex-col gap-2">
              {players.map((p) => (
                <label key={p.id} className="flex items-center gap-3 bg-px-case px-4 py-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedForDragon.includes(p.id)}
                    onChange={(e) => setSelectedForDragon((prev) =>
                      e.target.checked ? [...prev, p.id] : prev.filter((id) => id !== p.id)
                    )}
                    className="accent-[#ffcf3f] w-4 h-4"
                  />
                  <span className="flex-1">{p.name}</span>
                  <span className="text-2xl text-px-doux">{p.score} pts</span>
                </label>
              ))}
            </div>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowDragonModal(false)}
                className="px-bouton px-4 py-2 bg-px-bord hover:bg-px-violet text-2xl transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={handleConfirmDragon}
                disabled={selectedForDragon.length === 0}
                className="px-bouton px-4 py-2 bg-px-rouge text-px-fond hover:bg-px-rouge text-px-fond disabled:opacity-30 disabled:cursor-not-allowed text-2xl transition-colors"
              >
                Lancer l&apos;attaque
              </button>
            </div>
          </div>
        </div>
      )}

      {showTerminerModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="bg-px-panneau border border-px-bord p-6 w-80 flex flex-col gap-4">
            <h2 className="font-pixel text-base text-px-jaune">TERMINER</h2>
            <p className="text-2xl text-px-doux">Sélectionne les joueurs qui apparaîtront dans le classement final.</p>
            <div className="flex flex-col gap-2">
              {players.map((p) => (
                <label key={p.id} className="flex items-center gap-3 bg-px-case px-4 py-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedForRanking.includes(p.id)}
                    onChange={(e) => setSelectedForRanking((prev) =>
                      e.target.checked ? [...prev, p.id] : prev.filter((id) => id !== p.id)
                    )}
                    className="accent-[#ffcf3f] w-4 h-4"
                  />
                  <span className="flex-1">{p.name}</span>
                  <span className="text-2xl text-px-doux">{p.score} pts</span>
                </label>
              ))}
            </div>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowTerminerModal(false)}
                className="px-bouton px-4 py-2 bg-px-bord hover:bg-px-violet text-2xl transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={handleConfirmTerminer}
                disabled={selectedForRanking.length === 0}
                className="px-bouton px-4 py-2 bg-px-bleu text-px-fond hover:brightness-110 disabled:opacity-30 disabled:cursor-not-allowed text-2xl transition-colors"
              >
                Terminer
              </button>
            </div>
          </div>
        </div>
      )}

      <header className="w-full px-6 py-4 border-b border-px-bord flex items-center justify-between">
        <span className="font-pixel text-base text-px-jaune [text-shadow:3px_3px_0_#8b5cff]">ANTRE EN LIGNE <span className="text-px-doux">· ADMIN</span></span>
        <span className={`font-pixel text-xs px-3 py-2 shadow-[3px_3px_0_#000] ${state.color}`}>
          {state.label}
        </span>
      </header>

      <main className="flex-1 flex flex-col gap-8 p-6 max-w-lg mx-auto w-full">

        <section>
          <h2 className="font-pixel text-sm text-px-doux mb-4">PARTIE</h2>
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => setGameState("playing")}
              disabled={gameState === "playing"}
              className="px-bouton px-4 py-2 bg-px-vert text-px-fond hover:bg-px-vert text-px-fond disabled:opacity-30 disabled:cursor-not-allowed text-2xl transition-colors"
            >
              Démarrer
            </button>
            <button
              onClick={() => setGameState("paused")}
              disabled={gameState !== "playing"}
              className="px-bouton px-4 py-2 bg-px-orange text-px-fond hover:brightness-110 disabled:opacity-30 disabled:cursor-not-allowed text-2xl transition-colors"
            >
              Pause
            </button>
            <button
              onClick={handleOpenDragon}
              disabled={gameState !== "playing"}
              className="px-bouton px-4 py-2 bg-px-rouge text-px-fond hover:bg-px-rouge text-px-fond disabled:opacity-30 disabled:cursor-not-allowed text-2xl transition-colors"
            >
              🐉 Combat Dragon
            </button>
            <button
              onClick={handleOpenTerminer}
              disabled={gameState === "idle" || gameState === "over" || gameState === "dragon"}
              className="px-bouton px-4 py-2 bg-px-bord hover:bg-px-violet disabled:opacity-30 disabled:cursor-not-allowed text-2xl transition-colors"
            >
              Terminer
            </button>
            <button
              onClick={() => setShowResetModal(true)}
              className="px-bouton px-4 py-2 bg-px-rouge text-px-fond hover:bg-px-rouge text-px-fond text-2xl transition-colors"
            >
              Reset
            </button>
          </div>
        </section>

        <section>
          <h2 className="font-pixel text-sm text-px-doux mb-4">JOUEURS</h2>

          {players.length === 0 && (
            <p className="text-px-doux/60 text-2xl mb-4">Aucun joueur pour l&apos;instant.</p>
          )}

          <div className="flex flex-col gap-3 mb-4">
            {players.map((player, index) => (
              <div
                key={player.id}
                className="bg-px-case overflow-hidden border-4 shadow-[5px_5px_0_#000]"
                style={{ borderColor: PLAYER_COLORS[index % PLAYER_COLORS.length] }}
              >

                {/* Ligne haute : nom + score + supprimer */}
                <div className="flex items-center gap-3 px-4 py-3 border-b border-px-bord">
                  <Avatar player={player} index={index} color={PLAYER_COLORS[index % PLAYER_COLORS.length]} className="size-12 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-3xl truncate">{player.name}</span>
                      <button
                        onClick={() => startEditing(player)}
                        className="text-px-doux hover:text-px-jaune text-2xl transition-colors"
                      >
                        ✎
                      </button>
                    </div>
                    {player.characterName && (
                      <span className="text-xl text-px-jaune truncate block">{player.characterName}</span>
                    )}
                    <span className={`text-xl ${player.sessionToken ? "text-px-vert" : "text-px-doux"}`}>
                      {player.sessionToken ? "Connecté" : "En attente"}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => adjustPlayerScore(player.id, -1)}
                      className="px-bouton w-8 h-8 flex items-center justify-center bg-px-bord hover:bg-px-violet text-3xl font-bold transition-colors"
                    >
                      −
                    </button>
                    <span className="w-16 text-center text-2xl">{player.score} pts</span>
                    <button
                      onClick={() => adjustPlayerScore(player.id, 1)}
                      className="px-bouton w-8 h-8 flex items-center justify-center bg-px-bord hover:bg-px-violet text-3xl font-bold transition-colors"
                    >
                      +
                    </button>
                  </div>
                  <button
                    onClick={() => deletePlayer(player.id)}
                    className="px-bouton w-8 h-8 flex items-center justify-center bg-px-rouge/20 hover:bg-px-rouge text-px-fond text-px-rouge transition-colors text-2xl"
                  >
                    ✕
                  </button>
                </div>

                {editingId === player.id && (
                  <form onSubmit={handleSaveEdit} className="border-b border-px-bord px-4 py-3 flex flex-col gap-2 bg-px-fond/60">
                    <label className="flex flex-col gap-1 text-xl text-px-doux">
                      Nom
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        autoFocus
                        className="bg-px-bord px-3 py-2 text-2xl text-px-texte"
                      />
                    </label>
                    <label className="flex flex-col gap-1 text-xl text-px-doux">
                      Personnage
                      <input
                        type="text"
                        value={editCharacter}
                        onChange={(e) => setEditCharacter(e.target.value)}
                        placeholder="Aucun"
                        className="bg-px-bord px-3 py-2 text-2xl text-px-texte placeholder:text-px-doux"
                      />
                    </label>
                    <div className="flex gap-2 justify-end">
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="px-bouton px-3 py-1.5 bg-px-bord hover:bg-px-violet text-xl transition-colors text-px-doux"
                      >
                        Annuler
                      </button>
                      <button
                        type="submit"
                        disabled={!editName.trim()}
                        className="px-bouton px-3 py-1.5 bg-px-bleu text-px-fond hover:bg-px-bleu text-px-fond disabled:opacity-30 text-xl transition-colors"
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
                    <div key={v.id} className="border-b border-px-bord px-4 py-3 flex flex-col gap-2 bg-px-mauve/15">
                      <p className="text-xl text-px-mauve uppercase tracking-wide">Action à valider</p>
                      <p className="text-2xl text-px-texte">{v.actionText}</p>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min={0}
                          value={pts}
                          onChange={(e) => setValidationPoints((prev) => ({ ...prev, [v.id]: Number(e.target.value) }))}
                          className="w-20 bg-px-bord px-3 py-1 text-2xl text-center"
                        />
                        <span className="text-xl text-px-doux">pts</span>
                        <div className="flex gap-2 ml-auto">
                          <button
                            onClick={() => rejectAction(v.id)}
                            className="px-bouton px-3 py-1.5 bg-px-bord hover:bg-px-violet text-xl transition-colors text-px-doux"
                          >
                            Rejeter
                          </button>
                          <button
                            onClick={() => validateAction(v.id, v.playerId, pts)}
                            className="px-bouton px-3 py-1.5 bg-px-mauve text-px-fond hover:brightness-110 text-xl transition-colors"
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
                    className={`px-bouton px-3 py-1.5 text-xl transition-colors ${ player.questionToken ? "bg-px-bleu text-px-fond hover:brightness-110 text-px-texte" : "bg-px-bord hover:bg-px-violet text-px-doux" }`}
                  >
                    {player.questionToken ? "Question ✓" : "Question"}
                  </button>

                  <button
                    onClick={() => setActionToken(player.id, !player.actionToken)}
                    className={`px-bouton px-3 py-1.5 text-xl transition-colors ${ player.actionToken ? "bg-px-mauve text-px-fond hover:brightness-110 text-px-texte" : "bg-px-bord hover:bg-px-violet text-px-doux" }`}
                  >
                    {player.actionToken ? "Action ✓" : "Action"}
                  </button>

                  <button
                    onClick={() => setVraiFauxToken(player.id, !player.vraiFauxToken)}
                    className={`px-bouton px-3 py-1.5 text-xl transition-colors ${ player.vraiFauxToken ? "bg-px-jaune text-px-fond hover:brightness-110 text-px-texte" : "bg-px-bord hover:bg-px-violet text-px-doux" }`}
                  >
                    {player.vraiFauxToken ? "Vrai/Faux ✓" : "Vrai/Faux"}
                  </button>

                  {player.sessionToken && (
                    <button
                      onClick={() => releasePlayer(player.id)}
                      className="px-bouton px-3 py-1.5 bg-px-orange text-px-fond hover:bg-px-orange text-px-fond text-xl transition-colors"
                    >
                      Libérer session
                    </button>
                  )}

                  <div className="flex items-center gap-1 ml-auto">
                    <select
                      value={player.difficulty ?? "debutant"}
                      onChange={(e) => setPlayerDifficulty(player.id, e.target.value)}
                      className="bg-px-bord text-xl px-2 py-1 text-px-texte"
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
                        <label key={cat} className="flex items-center gap-1.5 text-xl text-px-doux cursor-pointer">
                          <input
                            type="checkbox"
                            checked={categories.includes(cat)}
                            onChange={(e) => setPlayerActionCategory(player.id, cat, e.target.checked)}
                            className="accent-[#ffcf3f]"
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
            <p className="text-px-doux text-2xl text-center py-2">Maximum 4 joueurs atteint.</p>
          ) : (
            <form onSubmit={handleAddPlayer} className="flex gap-2">
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Nom du joueur"
                className="flex-1 bg-px-case px-4 py-2 text-2xl placeholder:text-px-doux/60"
              />
              <button
                type="submit"
                className="px-bouton px-4 py-2 bg-px-bleu text-px-fond hover:bg-px-bleu text-px-fond text-2xl transition-colors"
              >
                Ajouter
              </button>
            </form>
          )}
        </section>

        {gameState === "dragon" && (
          <section className="bg-[#3a0f22] border border-px-rouge p-5 flex flex-col gap-4">
            <div>
              <h2 className="font-pixel text-sm text-px-rouge mb-2">COMBAT DRAGON</h2>
              <p className="text-xl text-px-doux">
                Participants : {dragonParticipants.length === 0
                  ? "aucun pour l'instant…"
                  : players.filter((p) => dragonParticipants.includes(p.id)).map((p) => p.name).join(", ")}
              </p>
            </div>

            {dragon.questions.length > 0 && (
              <div className="flex flex-col gap-2">
                <div className="flex items-baseline justify-between">
                  <h3 className="font-pixel text-xs text-px-rouge">BURGER DE LA MORT</h3>
                  <span className="text-xl text-px-doux">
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
                          className={`px-bouton flex-1 min-w-0 text-left px-4 py-3 flex gap-3 transition-colors border ${ isCurrent ? "bg-px-rouge/30 border-px-rouge" : isAsked ? "bg-px-fond/60 border-px-bord opacity-60" : "bg-px-panneau border-px-bord hover:border-px-rouge" }`}
                        >
                          <span className="text-2xl text-px-rouge w-6 shrink-0">{index + 1}</span>
                          <span className="flex-1 flex flex-col gap-1 min-w-0">
                            <span className="text-2xl text-px-texte">
                              {q.text}
                              {q.theme === "brise-theme" && (
                                <span className="ml-2 text-2xl uppercase tracking-wide text-px-jaune">brise-thème</span>
                              )}
                            </span>
                            <span className="text-2xl text-px-vert">→ {q.answer}</span>
                          </span>
                          <span className="text-xl text-px-doux shrink-0">
                            {isCurrent ? "À l'écran" : isAsked ? "Posée ✓" : "Afficher"}
                          </span>
                        </button>
                        <button
                          onClick={() => setDragonHit(index, !isHit)}
                          disabled={!isAsked}
                          title="Bonne réponse : le dragon perd 1 PV"
                          className={`px-bouton w-20 shrink-0 border text-xl transition-colors disabled:opacity-20 disabled:cursor-not-allowed ${ isHit ? "bg-px-vert text-px-fond border-px-vert text-px-texte" : "bg-px-panneau border-px-bord text-px-doux hover:border-px-vert" }`}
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
              <span className="text-xl text-px-doux">Points perdus si défaite :</span>
              <input
                type="number"
                min={0}
                value={dragonPointsLost}
                onChange={(e) => setDragonPointsLost(Number(e.target.value))}
                className="w-20 bg-px-case px-3 py-1 text-2xl text-center"
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => resolveDragon("victory")}
                disabled={dragonParticipants.length === 0}
                className="px-bouton flex-1 py-3 bg-px-vert text-px-fond hover:bg-px-vert text-px-fond disabled:opacity-30 disabled:cursor-not-allowed text-2xl transition-colors"
              >
                Dragon vaincu ⚔️
              </button>
              <button
                onClick={() => resolveDragon("defeat", dragonPointsLost)}
                disabled={dragonParticipants.length === 0}
                className="px-bouton flex-1 py-3 bg-px-rouge text-px-fond hover:bg-px-rouge text-px-fond disabled:opacity-30 disabled:cursor-not-allowed text-2xl transition-colors"
              >
                Dragon résiste 🐉
              </button>
            </div>
          </section>
        )}

        <div className="flex flex-col gap-2 items-center">
          <a href="/admin/qrcodes" className="text-xl text-px-doux hover:text-px-texte transition-colors text-center">
            QR Codes des questions →
          </a>
          <a href="/" className="text-xl text-px-doux/60 hover:text-px-doux transition-colors text-center">
            ← Retour à l&apos;accueil
          </a>
        </div>
      </main>
    </div>
  );
};

export default AdminPage;
