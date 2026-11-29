"use client";

import { createContext, useContext, useEffect, useState } from "react";

const GameContext = createContext(null);

export const GameProvider = ({ children }) => {
  const [players, setPlayers] = useState([]);
  const [gameState, setGameState] = useState("idle");
  const [pendingValidations, setPendingValidations] = useState([]);
  const [dragonParticipants, setDragonParticipants] = useState([]);
  const [dragon, setDragon] = useState({ questions: [], current: null, asked: [], hits: [], outcome: null });

  const applyServerState = (data) => {
    setPlayers(data.players ?? []);
    setGameState(data.gameState ?? "idle");
    setPendingValidations(data.pendingValidations ?? []);
    setDragonParticipants(data.dragonParticipants ?? []);
    setDragon({
      questions: data.dragonQuestions ?? [],
      current: data.dragonCurrent ?? null,
      asked: data.dragonAsked ?? [],
      hits: data.dragonHits ?? [],
      outcome: data.dragonOutcome ?? null,
    });
  };

  const syncFromServer = () => {
    fetch("/api/game")
      .then((r) => r.json())
      .then(applyServerState)
      .catch(() => {});
  };

  useEffect(() => {
    syncFromServer();
    const interval = setInterval(syncFromServer, 3000);
    return () => clearInterval(interval);
  }, []);

  const send = (op, params = {}) =>
    fetch("/api/game", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ op, ...params }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (data.players) applyServerState(data);
      })
      .catch(() => {});

  const updatePlayer = (id, fields) => send("updatePlayer", { id, fields });

  const addPlayer = (name) => send("addPlayer", { name });

  const adjustPlayerScore = (id, delta) => send("adjustScore", { id, delta });

  const deletePlayer = (id) => send("deletePlayer", { id });

  const renamePlayer = (id, name, characterName) => updatePlayer(id, { name, characterName });

  const setPlayerDifficulty = (id, difficulty) => updatePlayer(id, { difficulty });

  const setPlayerActionCategory = (id, category, checked) => {
    const player = players.find((p) => p.id === id);
    const current = player?.actionCategories ?? ["telephone", "ordinateur"];
    const actionCategories = checked
      ? [...new Set([...current, category])]
      : current.filter((c) => c !== category);
    updatePlayer(id, { actionCategories });
  };

  const setQuestionToken = (id, value) => updatePlayer(id, { questionToken: value });

  const setActionToken = (id, value) => updatePlayer(id, { actionToken: value });

  const setVraiFauxToken = (id, value) => updatePlayer(id, { vraiFauxToken: value });

  const handleSetGameState = (value) => send("setGameState", { value });

  const validateAction = (validationId, playerId, points) =>
    send("validateAction", { validationId, playerId, points });

  const rejectAction = (validationId) => send("rejectAction", { validationId });

  const startDragon = (participants) => send("startDragon", { participants });

  const joinDragon = (playerId) => send("joinDragon", { playerId });

  const showDragonQuestion = (index) => send("showDragonQuestion", { index });

  const setDragonHit = (index, hit) => send("setDragonHit", { index, hit });

  const resolveDragon = (outcome, pointsLost, participants) =>
    send("resolveDragon", { outcome, pointsLost, participants });

  const releasePlayer = (playerId) =>
    fetch("/api/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "release", playerId }),
    })
      .then(syncFromServer)
      .catch(() => {});

  const resetGame = () => {
    send("reset");
    fetch("/api/screen", { method: "DELETE" });
    fetch("/api/drawn", { method: "DELETE" });
  };

  return (
    <GameContext.Provider
      value={{
        players,
        gameState,
        pendingValidations,
        dragonParticipants,
        dragon,
        setGameState: handleSetGameState,
        addPlayer,
        adjustPlayerScore,
        deletePlayer,
        releasePlayer,
        renamePlayer,
        setPlayerDifficulty,
        setPlayerActionCategory,
        setQuestionToken,
        setActionToken,
        setVraiFauxToken,
        validateAction,
        rejectAction,
        startDragon,
        joinDragon,
        showDragonQuestion,
        setDragonHit,
        resolveDragon,
        resetGame,
      }}
    >
      {children}
    </GameContext.Provider>
  );
};

export const useGame = () => {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error("useGame must be used inside GameProvider");
  return ctx;
};
