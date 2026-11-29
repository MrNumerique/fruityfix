"use client";

import { useState } from "react";
import { useGame } from "../game/context/GameContext";
import { STATE_LABELS } from "@/lib/constants";
import { Avatar, PLAYER_COLORS, TYPE_STYLES } from "@/components/Pixel";

const BUTTON = "px-bouton transition-colors disabled:cursor-not-allowed disabled:text-[#8d86a3] disabled:border-[#3a3449] disabled:shadow-none disabled:brightness-100 disabled:bg-[repeating-linear-gradient(-45deg,#2e293b_0_6px,#221e2c_6px_12px)]";
const NEUTRAL = "bg-px-bord text-px-texte hover:bg-px-violet";
const FILLED = "text-px-fond hover:brightness-110";
const MODAL = "fenetre p-6 w-80 flex flex-col gap-4";

const ConfirmModal = ({ title, description, confirmLabel, confirmClass, onConfirm, onCancel }) => (
  <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
    <div className={MODAL}>
      <h2 className="font-pixel text-base text-px-jaune">{title}</h2>
      <p className="text-2xl text-px-doux">{description}</p>
      <div className="flex gap-3 justify-end">
        <button
          onClick={onCancel}
          className={`${BUTTON} ${NEUTRAL} px-4 py-2 text-2xl`}
        >
          Annuler
        </button>
        <button
          onClick={onConfirm}
          className={`${BUTTON} ${FILLED} px-4 py-2 text-2xl ${confirmClass}`}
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
  const [playerToDelete, setPlayerToDelete] = useState(null);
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

  const handleConfirmDelete = () => {
    deletePlayer(playerToDelete.id);
    setPlayerToDelete(null);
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
          confirmClass="bg-px-rouge"
          onConfirm={handleConfirmReset}
          onCancel={() => setShowResetModal(false)}
        />
      )}
      {playerToDelete && (
        <ConfirmModal
          title={`Supprimer ${playerToDelete.name} ?`}
          description={`${playerToDelete.name} et ses ${playerToDelete.score} points seront retirés de la partie. Cette action est irréversible.`}
          confirmLabel="Supprimer"
          confirmClass="bg-px-rouge"
          onConfirm={handleConfirmDelete}
          onCancel={() => setPlayerToDelete(null)}
        />
      )}
      {showDragonModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className={MODAL}>
            <h2 className="font-pixel text-base text-px-orange">COMBAT DRAGON</h2>
            <p className="text-2xl text-px-doux">Sélectionne les joueurs qui participent à l&apos;attaque.</p>
            <div className="flex flex-col gap-2">
              {players.map((p) => (
                <label key={p.id} className="flex items-center gap-3 bg-px-case border-2 border-px-bord px-4 py-3 text-2xl cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedForDragon.includes(p.id)}
                    onChange={(e) => setSelectedForDragon((prev) =>
                      e.target.checked ? [...prev, p.id] : prev.filter((id) => id !== p.id)
                    )}
                    className="accent-[#f4c542] size-5"
                  />
                  <span className="flex-1">{p.name}</span>
                  <span className="text-2xl text-px-doux">{p.score} pts</span>
                </label>
              ))}
            </div>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowDragonModal(false)}
                className={`${BUTTON} ${NEUTRAL} px-4 py-2 text-2xl`}
              >
                Annuler
              </button>
              <button
                onClick={handleConfirmDragon}
                disabled={selectedForDragon.length === 0}
                className={`${BUTTON} ${FILLED} bg-px-rouge px-4 py-2 text-2xl`}
              >
                Lancer l&apos;attaque
              </button>
            </div>
          </div>
        </div>
      )}

      {showTerminerModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className={MODAL}>
            <h2 className="font-pixel text-base text-px-jaune">TERMINER</h2>
            <p className="text-2xl text-px-doux">Sélectionne les joueurs qui apparaîtront dans le classement final.</p>
            <div className="flex flex-col gap-2">
              {players.map((p) => (
                <label key={p.id} className="flex items-center gap-3 bg-px-case border-2 border-px-bord px-4 py-3 text-2xl cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedForRanking.includes(p.id)}
                    onChange={(e) => setSelectedForRanking((prev) =>
                      e.target.checked ? [...prev, p.id] : prev.filter((id) => id !== p.id)
                    )}
                    className="accent-[#f4c542] size-5"
                  />
                  <span className="flex-1">{p.name}</span>
                  <span className="text-2xl text-px-doux">{p.score} pts</span>
                </label>
              ))}
            </div>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowTerminerModal(false)}
                className={`${BUTTON} ${NEUTRAL} px-4 py-2 text-2xl`}
              >
                Annuler
              </button>
              <button
                onClick={handleConfirmTerminer}
                disabled={selectedForRanking.length === 0}
                className={`${BUTTON} ${FILLED} bg-px-bleu px-4 py-2 text-2xl`}
              >
                Terminer
              </button>
            </div>
          </div>
        </div>
      )}

      <header className="w-full px-5 py-4 bg-[linear-gradient(#251845,#150d29)] border-b-4 border-px-jaune shadow-[0_3px_0_#0d0915,0_6px_0_#9a6a1c,0_9px_0_#07040c] flex items-center justify-between gap-4">
        <span className="font-pixel text-sm leading-relaxed text-px-jaune [text-shadow:2px_2px_0_#2a0f4a]">ANTRE EN LIGNE<span className="block text-xs text-px-doux [text-shadow:none]">ADMIN</span></span>
        <span className={`text-2xl leading-none whitespace-nowrap px-3 py-1.5 border-[3px] border-[#07040c] shadow-[inset_2px_2px_0_rgb(255_255_255/0.25),3px_3px_0_#000] ${state.color}`}>
          {state.label}
        </span>
      </header>

      <main className="flex-1 flex flex-col gap-8 px-6 pt-9 pb-6 max-w-lg mx-auto w-full">

        <section>
          <h2 className="font-pixel text-sm text-px-jaune [text-shadow:2px_2px_0_#000] mb-4">PARTIE</h2>
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => setGameState("playing")}
              disabled={gameState === "playing"}
              className={`${BUTTON} ${FILLED} bg-px-vert px-4 py-2 text-2xl`}
            >
              Démarrer
            </button>
            <button
              onClick={() => setGameState("paused")}
              disabled={gameState !== "playing"}
              className={`${BUTTON} ${FILLED} bg-px-orange px-4 py-2 text-2xl`}
            >
              Pause
            </button>
            <button
              onClick={handleOpenDragon}
              disabled={gameState !== "playing"}
              className={`${BUTTON} ${FILLED} bg-px-rouge px-4 py-2 text-2xl`}
            >
              Combat Dragon
            </button>
            <button
              onClick={handleOpenTerminer}
              disabled={gameState === "idle" || gameState === "over" || gameState === "dragon"}
              className={`${BUTTON} ${NEUTRAL} px-4 py-2 text-2xl`}
            >
              Terminer
            </button>
            <button
              onClick={() => setShowResetModal(true)}
              className={`${BUTTON} bg-px-panneau text-px-rouge border-2 border-px-rouge hover:bg-px-rouge hover:text-px-fond px-4 py-2 text-2xl`}
            >
              Reset
            </button>
          </div>
        </section>

        <section>
          <h2 className="font-pixel text-sm text-px-jaune [text-shadow:2px_2px_0_#000] mb-4">JOUEURS</h2>

          {players.length === 0 && (
            <p className="text-px-doux/60 text-2xl mb-4">Aucun joueur pour l&apos;instant.</p>
          )}

          <div className="flex flex-col gap-3 mb-4">
            {players.map((player, index) => (
              <div
                key={player.id}
                className="fenetre overflow-hidden p-1.5"
                style={{ "--fenetre-filet": PLAYER_COLORS[index % PLAYER_COLORS.length] }}
              >

                <div className="flex flex-wrap items-center gap-3 px-4 py-3 border-b-2 border-px-bord">
                  <Avatar player={player} index={index} color={PLAYER_COLORS[index % PLAYER_COLORS.length]} className="size-12 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-3xl leading-[0.95] line-clamp-2 break-words">{player.name}</span>
                      <button
                        onClick={() => startEditing(player)}
                        aria-label="Renommer"
                        className="text-px-doux hover:text-px-jaune text-2xl transition-colors"
                      >
                        ✎
                      </button>
                    </div>
                    {player.characterName && (
                      <span className="text-xl text-px-jaune truncate block">{player.characterName}</span>
                    )}
                    <span className={`block text-xl whitespace-nowrap ${player.sessionToken ? "text-px-vert" : "text-px-doux"}`}>
                      {player.sessionToken ? "● Connecté" : "○ Pas connecté"}
                    </span>
                  </div>
                  <div className="order-last w-full flex items-center justify-center gap-3">
                    <button
                      onClick={() => adjustPlayerScore(player.id, -1)}
                      aria-label="Retirer un point"
                      className={`${BUTTON} ${NEUTRAL} size-11 grid place-items-center font-pixel text-base`}
                    >
                      −
                    </button>
                    <span className="w-24 text-center font-pixel text-lg">{player.score}<span className="font-retro text-xl text-px-doux ml-1">pts</span></span>
                    <button
                      onClick={() => adjustPlayerScore(player.id, 1)}
                      aria-label="Ajouter un point"
                      className={`${BUTTON} ${NEUTRAL} size-11 grid place-items-center font-pixel text-base`}
                    >
                      +
                    </button>
                  </div>
                  <button
                    onClick={() => setPlayerToDelete(player)}
                    aria-label="Supprimer le joueur"
                    className={`${BUTTON} size-11 grid place-items-center bg-px-panneau text-px-rouge border-2 border-px-rouge hover:bg-px-rouge hover:text-px-fond font-pixel text-sm`}
                  >
                    ✕
                  </button>
                </div>

                {editingId === player.id && (
                  <form onSubmit={handleSaveEdit} className="border-b-2 border-px-bord px-4 py-3 flex flex-col gap-2 bg-px-fond/60">
                    <label className="flex flex-col gap-1 text-xl text-px-doux">
                      Nom
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        autoFocus
                        className="px-3 py-2 text-2xl"
                      />
                    </label>
                    <label className="flex flex-col gap-1 text-xl text-px-doux">
                      Personnage
                      <input
                        type="text"
                        value={editCharacter}
                        onChange={(e) => setEditCharacter(e.target.value)}
                        placeholder="Aucun"
                        className="px-3 py-2 text-2xl placeholder:text-px-doux/60"
                      />
                    </label>
                    <div className="flex gap-2 justify-end">
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className={`${BUTTON} ${NEUTRAL} px-3 py-1.5 text-xl`}
                      >
                        Annuler
                      </button>
                      <button
                        type="submit"
                        disabled={!editName.trim()}
                        className={`${BUTTON} ${FILLED} bg-px-bleu px-3 py-1.5 text-xl`}
                      >
                        Enregistrer
                      </button>
                    </div>
                  </form>
                )}

                {pendingValidations.filter((v) => v.playerId === player.id).map((v) => {
                  const pts = validationPoints[v.id] ?? v.points ?? 20;
                  return (
                    <div key={v.id} className="border-b-2 border-px-bord px-4 py-3 flex flex-col gap-2 bg-px-mauve/15">
                      <p className="text-2xl uppercase tracking-widest" style={{ color: TYPE_STYLES.action.color }}>Action à valider</p>
                      <p className="text-2xl text-px-texte">{v.actionText}</p>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min={0}
                          value={pts}
                          onChange={(e) => setValidationPoints((prev) => ({ ...prev, [v.id]: Number(e.target.value) }))}
                          className="w-20 px-3 py-1 text-2xl text-center"
                        />
                        <span className="text-xl text-px-doux">pts</span>
                        <div className="flex gap-2 ml-auto">
                          <button
                            onClick={() => rejectAction(v.id)}
                            className={`${BUTTON} ${NEUTRAL} px-3 py-1.5 text-xl`}
                          >
                            Rejeter
                          </button>
                          <button
                            onClick={() => validateAction(v.id, v.playerId, pts)}
                            className={`${BUTTON} ${FILLED} px-3 py-1.5 text-xl`}
                            style={{ backgroundColor: TYPE_STYLES.action.color }}
                          >
                            Valider
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}

                <div className="flex flex-wrap items-center gap-2 px-4 py-3">
                  <button
                    onClick={() => setQuestionToken(player.id, !player.questionToken)}
                    className={`${BUTTON} px-3 py-1.5 text-xl ${player.questionToken ? FILLED : NEUTRAL}`}
                    style={player.questionToken ? { backgroundColor: TYPE_STYLES.question.color } : undefined}
                  >
                    {player.questionToken ? "Question ✓" : "Question"}
                  </button>

                  <button
                    onClick={() => setActionToken(player.id, !player.actionToken)}
                    className={`${BUTTON} px-3 py-1.5 text-xl ${player.actionToken ? FILLED : NEUTRAL}`}
                    style={player.actionToken ? { backgroundColor: TYPE_STYLES.action.color } : undefined}
                  >
                    {player.actionToken ? "Action ✓" : "Action"}
                  </button>

                  <button
                    onClick={() => setVraiFauxToken(player.id, !player.vraiFauxToken)}
                    className={`${BUTTON} px-3 py-1.5 text-xl ${player.vraiFauxToken ? FILLED : NEUTRAL}`}
                    style={player.vraiFauxToken ? { backgroundColor: TYPE_STYLES.vraiFaux.color } : undefined}
                  >
                    {player.vraiFauxToken ? "Vrai/Faux ✓" : "Vrai/Faux"}
                  </button>

                  {player.sessionToken && (
                    <button
                      onClick={() => releasePlayer(player.id)}
                      className={`${BUTTON} ${FILLED} bg-px-orange px-3 py-1.5 text-xl`}
                    >
                      Libérer session
                    </button>
                  )}

                  <div className="flex items-center gap-1 ml-auto">
                    <select
                      value={player.difficulty ?? "debutant"}
                      onChange={(e) => setPlayerDifficulty(player.id, e.target.value)}
                      className="text-xl px-2 py-1"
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
                            className="accent-[#f4c542]"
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
                className="flex-1 px-4 py-2 text-2xl placeholder:text-px-doux/60"
              />
              <button
                type="submit"
                className={`${BUTTON} ${FILLED} bg-px-bleu px-4 py-2 text-2xl`}
              >
                Ajouter
              </button>
            </form>
          )}
        </section>

        {gameState === "dragon" && (
          <section className="fenetre fenetre-braise p-5 flex flex-col gap-4">
            <div>
              <h2 className="font-pixel text-sm text-px-orange mb-2">COMBAT DRAGON</h2>
              <p className="text-xl text-px-doux">
                Participants : {dragonParticipants.length === 0
                  ? "aucun pour l'instant…"
                  : players.filter((p) => dragonParticipants.includes(p.id)).map((p) => p.name).join(", ")}
              </p>
            </div>

            {dragon.questions.length > 0 && (
              <div className="flex flex-col gap-2">
                <div className="flex flex-col gap-1">
                  <h3 className="font-pixel text-xs text-px-orange">BURGER DE LA MORT</h3>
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
                          className={`${BUTTON} flex-1 min-w-0 text-left px-3 py-3 flex gap-2 border-2 ${isCurrent ? "bg-px-rouge/30 border-px-rouge" : isAsked ? "bg-px-fond/60 border-px-bord opacity-60" : "bg-px-panneau border-px-bord hover:border-px-rouge"}`}
                        >
                          <span className="text-2xl text-px-rouge w-7 shrink-0">{index + 1}</span>
                          <span className="flex-1 flex flex-col gap-1 min-w-0">
                            <span className="text-2xl text-px-texte">
                              {q.text}
                              {q.theme === "brise-theme" && (
                                <span className="ml-2 text-xl uppercase text-px-jaune">brise-thème</span>
                              )}
                            </span>
                            <span className="text-2xl text-px-vert">→ {q.answer}</span>
                            <span className={`text-xl ${isCurrent ? "text-px-jaune" : "text-px-doux"}`}>
                              {isCurrent ? "▶ À l'écran" : isAsked ? "Posée ✓" : "Afficher à l'écran"}
                            </span>
                          </span>
                        </button>
                        <button
                          onClick={() => setDragonHit(index, !isHit)}
                          disabled={!isAsked}
                          title="Bonne réponse : le dragon perd 1 PV"
                          className={`${BUTTON} w-20 shrink-0 border-2 text-xl ${isHit ? "bg-px-vert text-px-fond border-px-vert" : "bg-px-panneau border-px-bord text-px-doux hover:border-px-vert hover:text-px-vert"}`}
                        >
                          {isHit ? "Touché !" : "Touché ?"}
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
                className="w-20 px-3 py-1 text-2xl text-center"
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => resolveDragon("victory")}
                disabled={dragonParticipants.length === 0}
                className={`${BUTTON} ${FILLED} bg-px-vert flex-1 py-3 text-2xl`}
              >
                Dragon vaincu !
              </button>
              <button
                onClick={() => resolveDragon("defeat", dragonPointsLost)}
                disabled={dragonParticipants.length === 0}
                className={`${BUTTON} ${FILLED} bg-px-rouge flex-1 py-3 text-2xl`}
              >
                Dragon résiste…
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
