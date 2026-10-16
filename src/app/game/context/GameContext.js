"use client";

import { createContext, useContext, useEffect, useState } from "react";

const GameContext = createContext(null);

export const GameProvider = ({ children }) => {
  const [players, setPlayers] = useState([]);
  const [gameState, setGameState] = useState("idle");
  const [pendingValidations, setPendingValidations] = useState([]);
  const [dragonParticipants, setDragonParticipants] = useState([]);

  const syncFromServer = () => {
    fetch("/api/game")
      .then((r) => r.json())
      .then((data) => {
        setPlayers(data.players ?? []);
        setGameState(data.gameState ?? "idle");
        setPendingValidations(data.pendingValidations ?? []);
        setDragonParticipants(data.dragonParticipants ?? []);
      });
  };

  useEffect(() => {
    syncFromServer();
    const interval = setInterval(syncFromServer, 3000);
    return () => clearInterval(interval);
  }, []);

  const save = (nextPlayers, nextGameState, nextValidations, nextDragon) => {
    fetch("/api/game", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        players: nextPlayers,
        gameState: nextGameState,
        pendingValidations: nextValidations,
        dragonParticipants: nextDragon,
      }),
    });
  };

  const addPlayer = (name) => {
    const next = [...players, { id: crypto.randomUUID(), name, score: 0 }];
    setPlayers(next);
    save(next, gameState, pendingValidations, dragonParticipants);
  };

  const updatePlayerScore = (id, score) => {
    const next = players.map((p) => (p.id === id ? { ...p, score } : p));
    setPlayers(next);
    save(next, gameState, pendingValidations, dragonParticipants);
  };

  const handleSetGameState = (value) => {
    setGameState(value);
    const nextDragon = value === "dragon" ? [] : dragonParticipants;
    setDragonParticipants(nextDragon);
    save(players, value, pendingValidations, nextDragon);
  };

  const deletePlayer = (id) => {
    const next = players.filter((p) => p.id !== id);
    setPlayers(next);
    save(next, gameState, pendingValidations, dragonParticipants);
  };

  const renamePlayer = (id, name, characterName) => {
    const next = players.map((p) => (p.id === id ? { ...p, name, characterName } : p));
    setPlayers(next);
    save(next, gameState, pendingValidations, dragonParticipants);
  };

  const setPlayerDifficulty = (id, difficulty) => {
    const next = players.map((p) => (p.id === id ? { ...p, difficulty } : p));
    setPlayers(next);
    save(next, gameState, pendingValidations, dragonParticipants);
  };

  const setPlayerActionCategory = (id, category, checked) => {
    const next = players.map((p) => {
      if (p.id !== id) return p;
      const current = p.actionCategories ?? ["telephone", "ordinateur"];
      const updated = checked
        ? [...new Set([...current, category])]
        : current.filter((c) => c !== category);
      return { ...p, actionCategories: updated };
    });
    setPlayers(next);
    save(next, gameState, pendingValidations, dragonParticipants);
  };

  const setQuestionToken = (id, value) => {
    const next = players.map((p) => (p.id === id ? { ...p, questionToken: value } : p));
    setPlayers(next);
    save(next, gameState, pendingValidations, dragonParticipants);
  };

  const setActionToken = (id, value) => {
    const next = players.map((p) => (p.id === id ? { ...p, actionToken: value } : p));
    setPlayers(next);
    save(next, gameState, pendingValidations, dragonParticipants);
  };

  const validateAction = (validationId, playerId, points) => {
    const nextValidations = pendingValidations.filter((v) => v.id !== validationId);
    const nextPlayers = players.map((p) =>
      p.id === playerId ? { ...p, score: p.score + points } : p
    );
    setPendingValidations(nextValidations);
    setPlayers(nextPlayers);
    save(nextPlayers, gameState, nextValidations, dragonParticipants);
  };

  const rejectAction = (validationId) => {
    const nextValidations = pendingValidations.filter((v) => v.id !== validationId);
    setPendingValidations(nextValidations);
    save(players, gameState, nextValidations, dragonParticipants);
  };

  const startDragon = (participants) => {
    setDragonParticipants(participants);
    setGameState("dragon");
    save(players, "dragon", pendingValidations, participants);
  };

  const joinDragon = (playerId) => {
    const next = [...new Set([...dragonParticipants, playerId])];
    setDragonParticipants(next);
    save(players, gameState, pendingValidations, next);
  };

  const resolveDragon = (outcome, pointsLost, overrideParticipants) => {
    const participants = overrideParticipants ?? dragonParticipants;
    let nextPlayers = players;
    if (outcome === "defeat") {
      nextPlayers = players.map((p) =>
        participants.includes(p.id)
          ? { ...p, score: Math.max(0, p.score - pointsLost) }
          : p
      );
      setPlayers(nextPlayers);
    }
    setDragonParticipants(participants);
    setGameState("over");
    save(nextPlayers, "over", pendingValidations, participants);
  };

  const resetGame = () => {
    setPlayers([]);
    setGameState("idle");
    setPendingValidations([]);
    setDragonParticipants([]);
    save([], "idle", [], []);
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
        setGameState: handleSetGameState,
        addPlayer,
        updatePlayerScore,
        deletePlayer,
        renamePlayer,
        setPlayerDifficulty,
        setPlayerActionCategory,
        setQuestionToken,
        setActionToken,
        validateAction,
        rejectAction,
        startDragon,
        joinDragon,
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
