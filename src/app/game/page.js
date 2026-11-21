"use client";

import { useEffect, useState } from "react";
import { useGame } from "./context/GameContext";
import { useRouter } from "next/navigation";
import { Avatar, PLAYER_COLORS } from "@/components/Pixel";

const GamePage = () => {
  const { players, gameState, dragonParticipants, joinDragon } = useGame();
  const router = useRouter();
  const [currentPlayer, setCurrentPlayer] = useState(null);
  const [question, setQuestion] = useState(null);
  const [action, setAction] = useState(null);
  const [vraiFaux, setVraiFaux] = useState(null);
  const [vraiFauxAnswer, setVraiFauxAnswer] = useState(null);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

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

  const showOnScreen = (type, item, player) => {
    fetch("/api/screen", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        playerId: player.id,
        playerName: player.characterName || player.name,
        type,
        text: item.text,
        answers: type === "question" ? item.answers : undefined,
        actionId: type === "action" ? item.id : undefined,
      }),
    });
  };

  const showResultOnScreen = (result) => {
    fetch("/api/screen", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ playerId: currentPlayer.id, result }),
    });
  };

  const fetchJson = (url) => fetch(url).then((r) => r.json());

  const fetchDrawn = () => fetchJson(`/api/drawn?playerId=${currentPlayer.id}`);

  const markDrawn = (type, id) => {
    fetch("/api/drawn", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ playerId: currentPlayer.id, type, id }),
    });
  };

  const handleDrawQuestion = () => {
    setLoading(true);
    fetch("/api/game")
      .then((r) => r.json())
      .then((data) => {
        const serverPlayer = data.players.find((p) => p.id === currentPlayer?.id);
        if (!serverPlayer?.questionToken) {
          showToast("Attendez que le MJ vous attribue une question.");
          setLoading(false);
          return;
        }
        const difficulty = serverPlayer.difficulty ?? "debutant";
        return Promise.all([fetchJson("/api/questions"), fetchDrawn()])
          .then(([questions, drawn]) => {
            const remaining = questions.filter((q) => !drawn.questions.includes(q.id) && q.difficulty === difficulty);
            if (remaining.length === 0) { showToast("Toutes les questions de ce niveau ont été tirées."); setLoading(false); return; }
            const picked = remaining[Math.floor(Math.random() * remaining.length)];
            markDrawn("questions", picked.id);
            setQuestion(picked);
            showOnScreen("question", picked, serverPlayer);
            setSelected(null);
            setLoading(false);
          });
      });
  };

  const handleDrawAction = () => {
    setLoading(true);
    fetch("/api/game")
      .then((r) => r.json())
      .then((data) => {
        const serverPlayer = data.players.find((p) => p.id === currentPlayer?.id);
        if (!serverPlayer?.actionToken) {
          showToast("Attendez que le MJ vous attribue une action.");
          setLoading(false);
          return;
        }
        const difficulty = serverPlayer.difficulty ?? "debutant";
        const categories = serverPlayer.actionCategories ?? ["telephone", "ordinateur"];
        return Promise.all([fetchJson("/api/actions"), fetchDrawn()])
          .then(([actions, drawn]) => {
            const filtered = actions.filter((a) =>
              a.difficulty === difficulty &&
              (a.category === "commun" || categories.includes(a.category)) &&
              !drawn.actions.includes(a.id)
            );
            if (filtered.length === 0) { showToast("Toutes les actions de ce niveau ont été tirées."); setLoading(false); return; }
            const picked = filtered[Math.floor(Math.random() * filtered.length)];
            markDrawn("actions", picked.id);
            setAction(picked);
            showOnScreen("action", picked, serverPlayer);
            setSubmitted(false);
            setLoading(false);
          });
      });
  };

  const handleDrawVraiFaux = () => {
    setLoading(true);
    fetch("/api/game")
      .then((r) => r.json())
      .then((data) => {
        const serverPlayer = data.players.find((p) => p.id === currentPlayer?.id);
        if (!serverPlayer?.vraiFauxToken) {
          showToast("Attendez que le MJ vous attribue un vrai ou faux.");
          setLoading(false);
          return;
        }
        const difficulty = serverPlayer.difficulty ?? "debutant";
        return Promise.all([fetchJson("/api/vrai-faux"), fetchDrawn()])
          .then(([items, drawn]) => {
            const remaining = items.filter((item) => !drawn.vraiFaux.includes(item.id) && item.difficulty === difficulty);
            if (remaining.length === 0) { showToast("Tous les vrai ou faux de ce niveau ont été tirés."); setLoading(false); return; }
            const picked = remaining[Math.floor(Math.random() * remaining.length)];
            markDrawn("vraiFaux", picked.id);
            setVraiFaux(picked);
            showOnScreen("vraiFaux", picked, serverPlayer);
            setVraiFauxAnswer(null);
            setLoading(false);
          });
      });
  };

  const handleVraiFauxAnswer = (value) => {
    if (vraiFauxAnswer !== null) return;
    setVraiFauxAnswer(value);
    const correct = value === vraiFaux.answer;
    showResultOnScreen({
      selected: value,
      answer: vraiFaux.answer,
      correct,
      points: correct ? vraiFaux.points : 0,
      explanation: vraiFaux.explanation,
    });

    if (correct) {
      fetch("/api/score", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ playerId: currentPlayer.id, points: vraiFaux.points }),
      });
    }

    fetch("/api/vrai-faux-token", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ playerId: currentPlayer.id, value: false }),
    });
  };

  const getVraiFauxClass = (value) => {
    if (vraiFauxAnswer === null) return "bg-px-case hover:bg-px-bord border border-px-bord";
    if (value === vraiFaux.answer) return "bg-px-vert text-px-fond border border-px-vert";
    if (value === vraiFauxAnswer) return "bg-[#5a1424] border border-px-rouge";
    return "bg-px-case border border-px-bord opacity-40";
  };

  const handleAnswer = (answerId) => {
    if (selected) return;
    setSelected(answerId);
    const correct = answerId === question.correctId;
    showResultOnScreen({
      selectedId: answerId,
      correctId: question.correctId,
      correct,
      points: correct ? question.points : 0,
    });

    if (correct && currentPlayer) {
      fetch("/api/score", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ playerId: currentPlayer.id, points: question.points }),
      });
    }

    fetch("/api/question-token", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ playerId: currentPlayer.id, value: false }),
    });
  };

  const handleSubmitAction = () => {
    fetch("/api/validations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "submit",
        playerId: currentPlayer.id,
        actionId: action.id,
        actionText: action.text,
      }),
    }).then(() => {
      setSubmitted(true);
      showResultOnScreen({ status: "pending" });
    });
  };

  const getAnswerClass = (answerId) => {
    if (!selected) return "bg-px-case hover:bg-px-bord border border-px-bord";
    if (answerId === question.correctId) return "bg-px-vert text-px-fond border border-px-vert";
    if (answerId === selected) return "bg-[#5a1424] border border-px-rouge";
    return "bg-px-case border border-px-bord opacity-40";
  };

  const me = players.find((p) => p.id === currentPlayer?.id);
  const myIndex = Math.max(0, players.findIndex((p) => p.id === currentPlayer?.id));
  const ranked = dragonParticipants.length > 0
    ? players.filter((p) => dragonParticipants.includes(p.id))
    : players;
  const sorted = [...ranked].sort((a, b) => b.score - a.score);

  const medals = ["🥇", "🥈", "🥉"];
  const podiumColors = [
    "bg-yellow-500/10 border-yellow-500/40",
    "bg-px-texte/10 border-px-texte/60",
    "bg-orange-700/10 border-orange-700/40",
  ];

  if (gameState === "over") {
    return (
      <div className="w-full max-w-sm flex flex-col gap-6 animate-fade-in">
        <div className="text-center">
          <p className="text-3xl mb-1">🏆</p>
          <h1 className="font-pixel text-xl text-px-jaune [text-shadow:3px_3px_0_#8b5cff]">FIN DE PARTIE !</h1>
          <p className="text-px-doux text-2xl mt-1">Voici le classement final</p>
        </div>

        <div className="flex flex-col gap-3">
          {sorted.map((player, index) => (
            <div
              key={player.id}
              className={`flex items-center gap-4 px-5 py-4 border ${ index < 3 ? podiumColors[index] : "bg-px-panneau border-px-bord" } ${player.id === currentPlayer?.id ? "ring-2 ring-px-jaune" : ""}`}
            >
              <span className="text-2xl w-8 text-center">
                {index < 3 ? medals[index] : <span className="text-px-doux text-2xl">{index + 1}</span>}
              </span>
              <span className={`flex-1 min-w-0 ${player.id === currentPlayer?.id ? "text-px-texte" : "text-px-texte"}`}>
                <span className="block truncate">
                  {player.characterName || player.name}
                  {player.id === currentPlayer?.id && <span className="ml-2 text-xl text-px-doux">(toi)</span>}
                </span>
                {player.characterName && (
                  <span className="block text-xl font-normal text-px-doux truncate">{player.name}</span>
                )}
              </span>
              <span className="font-pixel text-lg">{player.score}<span className="font-retro text-xl text-px-doux ml-1">pts</span></span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-sm flex flex-col gap-6">

      {me && (
        <div
          className="flex items-center gap-4 bg-px-panneau border-4 px-4 py-3 shadow-[5px_5px_0_#000]"
          style={{ borderColor: PLAYER_COLORS[myIndex % PLAYER_COLORS.length] }}
        >
          <Avatar player={me} index={myIndex} color={PLAYER_COLORS[myIndex % PLAYER_COLORS.length]} className="size-14 shrink-0" />
          <div className="min-w-0 flex-1">
            <span className="font-pixel text-sm block truncate" style={{ color: PLAYER_COLORS[myIndex % PLAYER_COLORS.length] }}>
              {(me.characterName || me.name).toUpperCase()}
            </span>
            {me.characterName && (
              <span className="text-xl text-px-doux block truncate">{me.name}</span>
            )}
          </div>
          <span className="font-pixel text-xl">
            {me.score}<span className="font-retro text-2xl text-px-doux ml-1">pts</span>
          </span>
        </div>
      )}

      {gameState === "idle" || gameState === "paused" ? (
        <div className="text-center text-px-doux text-2xl py-8">
          En attente du démarrage de la partie…
        </div>
      ) : null}

      {gameState === "dragon" && currentPlayer && (
        <div className="flex flex-col items-center gap-6 py-4">
          <div className="text-center">
            <p className="text-6xl mb-3">🐉</p>
            <h2 className="font-pixel text-lg text-px-rouge [text-shadow:3px_3px_0_#000]">COMBAT FINAL !</h2>
          </div>
          {dragonParticipants.includes(currentPlayer.id) ? (
            <div className="text-center flex flex-col gap-2">
              <p className="text-px-vert text-3xl">⚔️ Tu participes à l'attaque !</p>
              <p className="text-px-doux text-2xl">En attente du résultat…</p>
            </div>
          ) : (
            <div className="text-center">
              <p className="text-px-doux text-2xl">Tu n'attaques pas le dragon cette fois.</p>
            </div>
          )}
        </div>
      )}

      {gameState === "playing" && !question && !action && !vraiFaux && (
        <div className="flex flex-col items-center gap-4 py-8">
          <button
            onClick={handleDrawQuestion}
            disabled={loading}
            className="px-bouton w-full px-6 py-4 bg-px-bleu text-px-fond hover:brightness-110 disabled:opacity-50 text-2xl transition-colors"
          >
            {loading ? "Chargement…" : "Répondre à une question"}
          </button>
          <button
            onClick={handleDrawAction}
            disabled={loading}
            className="px-bouton w-full px-6 py-4 bg-px-mauve text-px-fond hover:brightness-110 disabled:opacity-50 text-2xl transition-colors"
          >
            {loading ? "Chargement…" : "Réaliser une action"}
          </button>
          <button
            onClick={handleDrawVraiFaux}
            disabled={loading}
            className="px-bouton w-full px-6 py-4 bg-px-jaune text-px-fond hover:brightness-110 disabled:opacity-50 text-2xl transition-colors"
          >
            {loading ? "Chargement…" : "Vrai ou faux ?"}
          </button>
        </div>
      )}

      {gameState === "playing" && question && (
        <>
          <div className="bg-px-case px-5 py-6 text-center">
            <p className="text-3xl leading-tight">{question.text}</p>
          </div>

          <div className="flex flex-col gap-3">
            {question.answers.map((answer) => (
              <button
                key={answer.id}
                onClick={() => handleAnswer(answer.id)}
                disabled={!!selected}
                className={`px-bouton w-full px-4 py-4 text-left text-2xl transition-colors flex items-center gap-3 ${getAnswerClass(answer.id)}`}
              >
                <span className="uppercase text-px-doux w-4">{answer.id}</span>
                <span>{answer.label}</span>
              </button>
            ))}
          </div>

          {selected && (
            <button
              onClick={() => { window.location.href = "/"; }}
              className="px-bouton w-full py-3 bg-px-bord hover:bg-px-violet text-2xl transition-colors text-center"
            >
              Retour à l&apos;accueil →
            </button>
          )}
        </>
      )}

      {gameState === "playing" && vraiFaux && (
        <>
          <div className="bg-px-case px-5 py-6 text-center flex flex-col gap-2">
            <p className="text-xl text-px-jaune uppercase tracking-widest">Vrai ou faux ?</p>
            <p className="text-3xl leading-tight">{vraiFaux.text}</p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[true, false].map((value) => (
              <button
                key={String(value)}
                onClick={() => handleVraiFauxAnswer(value)}
                disabled={vraiFauxAnswer !== null}
                className={`px-bouton py-6 font-pixel text-xl transition-colors ${getVraiFauxClass(value)}`}
              >
                {value ? "Vrai" : "Faux"}
              </button>
            ))}
          </div>

          {vraiFauxAnswer !== null && (
            <>
              <div className="bg-px-case px-4 py-4 flex flex-col gap-1">
                <p className={`text-2xl ${vraiFauxAnswer === vraiFaux.answer ? "text-px-vert" : "text-px-rouge"}`}>
                  {vraiFauxAnswer === vraiFaux.answer ? `Bonne réponse ! +${vraiFaux.points} pts` : `Raté, c'était ${vraiFaux.answer ? "vrai" : "faux"}.`}
                </p>
                {vraiFaux.explanation && (
                  <p className="text-2xl text-px-texte leading-snug">{vraiFaux.explanation}</p>
                )}
              </div>
              <button
                onClick={() => { window.location.href = "/"; }}
                className="px-bouton w-full py-3 bg-px-bord hover:bg-px-violet text-2xl transition-colors text-center"
              >
                Retour à l&apos;accueil →
              </button>
            </>
          )}
        </>
      )}

      {gameState === "playing" && action && (
        <>
          <div className="bg-px-case px-5 py-6 text-center flex flex-col gap-2">
            <p className="text-xl text-px-mauve uppercase tracking-widest">Action à réaliser</p>
            <p className="text-3xl leading-tight">{action.text}</p>
          </div>

          {!submitted ? (
            <button
              onClick={handleSubmitAction}
              className="px-bouton w-full py-4 bg-px-mauve text-px-fond hover:brightness-110 text-2xl transition-colors"
            >
              Action réalisée ✓
            </button>
          ) : (
            <div className="flex flex-col items-center gap-3">
              <p className="text-px-doux text-2xl text-center">En attente de validation par l&apos;admin…</p>
              <button
                onClick={() => { window.location.href = "/"; }}
                className="px-bouton w-full py-3 bg-px-bord hover:bg-px-violet text-2xl transition-colors text-center"
              >
                Retour à l&apos;accueil →
              </button>
            </div>
          )}
        </>
      )}

      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-px-bord text-px-texte text-2xl px-5 py-3 shadow-lg text-center max-w-xs">
          {toast}
        </div>
      )}

    </div>
  );
};

export default GamePage;
