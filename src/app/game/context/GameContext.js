"use client";

import { createContext, useContext, useEffect, useState } from "react";

const GameContext = createContext(null);

export const GameProvider = ({ children }) => {
  const [players, setPlayers] = useState([]);
  const [gameState, setGameState] = useState("idle");
  const [pendingValidations, setPendingValidations] = useState([]);

  useEffect(() => {
    fetch("/api/game")
      .then((r) => r.json())
      .then((data) => {
        setPlayers(data.players ?? []);
        setGameState(data.gameState ?? "idle");
        setPendingValidations(data.pendingValidations ?? []);
      });
  }, []);

  const save = (nextPlayers, nextGameState) => {
    fetch("/api/game", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ players: nextPlayers, gameState: nextGameState }),
    });
  };

  const addPlayer = (name) => {
    const next = [...players, { id: crypto.randomUUID(), name, score: 0 }];
    setPlayers(next);
    save(next, gameState);
  };

  const updatePlayerScore = (id, score) => {
    const next = players.map((p) => (p.id === id ? { ...p, score } : p));
    setPlayers(next);
    save(next, gameState);
  };

  const handleSetGameState = (value) => {
    setGameState(value);
    save(players, value);
  };

  const deletePlayer = (id) => {
    const next = players.filter((p) => p.id !== id);
    setPlayers(next);
    save(next, gameState);
  };

  const setQuestionToken = (id, value) => {
    fetch("/api/question-token", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ playerId: id, value }),
    }).then(() => {
      setPlayers((prev) =>
        prev.map((p) => (p.id === id ? { ...p, questionToken: value } : p))
      );
    });
  };

  const setActionToken = (id, value) => {
    fetch("/api/action-token", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ playerId: id, value }),
    }).then(() => {
      setPlayers((prev) =>
        prev.map((p) => (p.id === id ? { ...p, actionToken: value } : p))
      );
    });
  };

  const validateAction = (validationId, playerId, points) => {
    fetch("/api/validations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "validate", validationId, playerId, points }),
    }).then(() => {
      setPendingValidations((prev) => prev.filter((v) => v.id !== validationId));
      setPlayers((prev) =>
        prev.map((p) => (p.id === playerId ? { ...p, score: p.score + points } : p))
      );
    });
  };

  const rejectAction = (validationId) => {
    fetch("/api/validations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "reject", validationId }),
    }).then(() => {
      setPendingValidations((prev) => prev.filter((v) => v.id !== validationId));
    });
  };

  const resetGame = () => {
    setPlayers([]);
    setGameState("idle");
    setPendingValidations([]);
    save([], "idle");
  };

  return (
    <GameContext.Provider
      value={{
        players,
        gameState,
        pendingValidations,
        setGameState: handleSetGameState,
        addPlayer,
        updatePlayerScore,
        deletePlayer,
        setQuestionToken,
        setActionToken,
        validateAction,
        rejectAction,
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
