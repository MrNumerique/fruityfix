"use client";

import { useEffect, useState } from "react";
import { useGame } from "./context/GameContext";
import { useRouter } from "next/navigation";
import { Avatar, CASE, Dragon, Medal, Panel, PLAYER_COLORS, TYPE_STYLES, nbsp } from "@/components/Pixel";

const DRAW_BUTTON = "px-bouton w-full flex items-center gap-4 px-4 py-3 bg-[#1f1535] hover:bg-px-case disabled:opacity-50 text-2xl text-left";

const TILE = "grid place-items-center size-11 shrink-0 font-pixel text-sm text-px-fond border-[3px] border-[#07040c] shadow-[inset_3px_3px_0_rgb(255_255_255/0.3),inset_-3px_-3px_0_rgb(0_0_0/0.3)]";

const BACK_BUTTON = "px-bouton w-full py-3 bg-px-bord hover:bg-px-violet text-2xl transition-colors text-center";

const GamePage = () => {
  const { players, gameState, dragonParticipants, dragon, joinDragon } = useGame();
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
    if (vraiFauxAnswer === null) return `${CASE.neutre} hover:bg-px-case`;
    if (value === vraiFaux.answer) return `${CASE.juste} text-px-vert`;
    if (value === vraiFauxAnswer) return `${CASE.faux} text-px-rouge`;
    return `${CASE.neutre} opacity-40`;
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
    if (!selected) return `${CASE.neutre} hover:bg-px-case`;
    if (answerId === question.correctId) return CASE.juste;
    if (answerId === selected) return CASE.faux;
    return `${CASE.neutre} opacity-40`;
  };

  const me = players.find((p) => p.id === currentPlayer?.id);
  const myIndex = Math.max(0, players.findIndex((p) => p.id === currentPlayer?.id));
  const myColor = PLAYER_COLORS[myIndex % PLAYER_COLORS.length];
  const ranked = dragonParticipants.length > 0
    ? players.filter((p) => dragonParticipants.includes(p.id))
    : players;
  const sorted = [...ranked].sort((a, b) => b.score - a.score);
  const outcomeDragon = { victory: "vaincu", defeat: "victorieux" }[dragon.outcome];

  const playerCard = me && (
    <Panel color={myColor} className="flex items-center gap-4 px-4 py-3">
      <Avatar player={me} index={myIndex} color={myColor} className="size-14 shrink-0" />
      <div className="min-w-0 flex-1">
        <span className="block text-3xl leading-[0.95] line-clamp-2 break-words" style={{ color: myColor }}>
          {me.characterName || me.name}
        </span>
        {me.characterName && (
          <span className="text-xl leading-tight text-px-doux block truncate">{me.name}</span>
        )}
      </div>
      <span className="shrink-0 font-pixel text-xl text-px-jaune">
        {me.score}<span className="font-retro text-2xl text-px-doux ml-1">pts</span>
      </span>
    </Panel>
  );

  if (gameState === "over") {
    return (
      <div className="w-full max-w-sm flex flex-col gap-6">
        {playerCard}
        <div className="flex flex-col items-center text-center gap-2">
          {outcomeDragon && <Dragon state={outcomeDragon} className="h-32 w-auto" />}
          <h1 className="font-pixel text-xl text-px-jaune [text-shadow:3px_3px_0_#2a0f4a]">FIN DE PARTIE !</h1>
          <p className="text-px-doux text-2xl">Voici le classement final</p>
        </div>

        <div className="flex flex-col gap-4">
          {sorted.map((player, index) => {
            const isMe = player.id === currentPlayer?.id;
            return (
              <Panel
                key={player.id}
                color={isMe ? "#f7efdc" : undefined}
                className="flex items-center gap-4 px-4 py-3"
              >
                <Medal rank={index + 1} className="size-11 shrink-0 text-sm" />
                <span className="flex-1 min-w-0">
                  <span className="block text-3xl leading-[0.95] line-clamp-2 break-words">
                    {player.characterName || player.name}
                    {isMe && <span className="ml-2 text-xl text-px-jaune">(toi)</span>}
                  </span>
                  {player.characterName && (
                    <span className="block text-xl text-px-doux truncate">{player.name}</span>
                  )}
                </span>
                <span className="font-pixel text-lg text-px-jaune">{player.score}<span className="font-retro text-xl text-px-doux ml-1">pts</span></span>
              </Panel>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-sm flex flex-col gap-6">
      {playerCard}

      {gameState === "idle" || gameState === "paused" ? (
        <div className="flex flex-col items-center gap-4 py-4">
          <Dragon className="h-32 w-auto opacity-80" />
          <p className="text-center text-px-doux text-2xl">En attente du démarrage de la partie…</p>
        </div>
      ) : null}

      {gameState === "dragon" && currentPlayer && (
        <div className="flex flex-col items-center gap-5 py-2">
          <div className="relative grid place-items-center">
            <span className="absolute inset-[-10%] bg-[radial-gradient(closest-side,rgb(255_110_30/0.4),transparent)]" />
            <Dragon className="relative h-40 w-auto" />
          </div>
          <h2 className="font-pixel text-lg text-px-orange [text-shadow:3px_3px_0_#3a0608]">COMBAT FINAL !</h2>
          <Panel tone="braise" className="w-full px-5 py-4 text-center flex flex-col gap-1">
            {dragonParticipants.includes(currentPlayer.id) ? (
              <>
                <p className="text-px-vert text-3xl">Tu participes à l&apos;attaque&nbsp;!</p>
                <p className="text-px-doux text-2xl">En attente du résultat…</p>
              </>
            ) : (
              <p className="text-px-doux text-2xl">Tu n&apos;attaques pas le dragon cette fois.</p>
            )}
          </Panel>
        </div>
      )}

      {gameState === "playing" && !question && !action && !vraiFaux && (
        <div className="flex flex-col gap-4 py-4">
          <p className="text-center font-pixel text-xs text-px-jaune [text-shadow:2px_2px_0_#000]">QUE VEUX-TU FAIRE ?</p>
          <button onClick={handleDrawQuestion} disabled={loading} className={DRAW_BUTTON}>
            <span className={TILE} style={{ backgroundColor: TYPE_STYLES.question.color }}>{TYPE_STYLES.question.symbol}</span>
            {loading ? "Chargement…" : "Répondre à une question"}
          </button>
          <button onClick={handleDrawAction} disabled={loading} className={DRAW_BUTTON}>
            <span className={TILE} style={{ backgroundColor: TYPE_STYLES.action.color }}>{TYPE_STYLES.action.symbol}</span>
            {loading ? "Chargement…" : "Réaliser une action"}
          </button>
          <button onClick={handleDrawVraiFaux} disabled={loading} className={DRAW_BUTTON}>
            <span className={`${TILE} text-[10px]`} style={{ backgroundColor: TYPE_STYLES.vraiFaux.color }}>{TYPE_STYLES.vraiFaux.symbol}</span>
            {loading ? "Chargement…" : "Vrai ou faux ?"}
          </button>
        </div>
      )}

      {gameState === "playing" && question && (
        <>
          <Panel className="px-5 py-5 flex flex-col gap-2">
            <p className="font-pixel text-xs" style={{ color: TYPE_STYLES.question.color }}>QUESTION</p>
            <p className="text-3xl leading-tight">{nbsp(question.text)}</p>
          </Panel>

          <div className="flex flex-col gap-3">
            {question.answers.map((answer) => (
              <button
                key={answer.id}
                onClick={() => handleAnswer(answer.id)}
                disabled={!!selected}
                className={`px-bouton w-full px-4 py-3 text-left text-2xl leading-tight transition-colors flex items-center gap-3 ${getAnswerClass(answer.id)}`}
              >
                <span className={`${TILE} size-9 uppercase ${selected && answer.id === question.correctId ? "bg-px-vert" : "bg-px-violet text-px-texte"}`}>{answer.id}</span>
                <span>{nbsp(answer.label)}</span>
              </button>
            ))}
          </div>

          {selected && (
            <button onClick={() => { window.location.href = "/"; }} className={BACK_BUTTON}>
              Retour à l&apos;accueil →
            </button>
          )}
        </>
      )}

      {gameState === "playing" && vraiFaux && (
        <>
          <Panel className="px-5 py-5 flex flex-col gap-2">
            <p className="font-pixel text-xs" style={{ color: TYPE_STYLES.vraiFaux.color }}>VRAI OU FAUX ?</p>
            <p className="text-3xl leading-tight">{nbsp(vraiFaux.text)}</p>
          </Panel>

          <div className="grid grid-cols-2 gap-4">
            {[true, false].map((value) => (
              <button
                key={String(value)}
                onClick={() => handleVraiFauxAnswer(value)}
                disabled={vraiFauxAnswer !== null}
                className={`px-bouton py-5 font-pixel text-xl transition-colors ${getVraiFauxClass(value)}`}
              >
                {value ? "VRAI" : "FAUX"}
              </button>
            ))}
          </div>

          {vraiFauxAnswer !== null && (
            <>
              <Panel className="px-5 py-4 flex flex-col gap-1">
                <p className={`text-2xl ${vraiFauxAnswer === vraiFaux.answer ? "text-px-vert" : "text-px-rouge"}`}>
                  {nbsp(vraiFauxAnswer === vraiFaux.answer ? `Bonne réponse ! +${vraiFaux.points} pts` : `Raté, c'était ${vraiFaux.answer ? "vrai" : "faux"}.`)}
                </p>
                {vraiFaux.explanation && (
                  <p className="text-2xl text-px-texte leading-snug">{nbsp(vraiFaux.explanation)}</p>
                )}
              </Panel>
              <button onClick={() => { window.location.href = "/"; }} className={BACK_BUTTON}>
                Retour à l&apos;accueil →
              </button>
            </>
          )}
        </>
      )}

      {gameState === "playing" && action && (
        <>
          <Panel className="px-5 py-5 flex flex-col gap-2">
            <p className="text-xl uppercase tracking-widest" style={{ color: TYPE_STYLES.action.color }}>Action à réaliser</p>
            <p className="text-3xl leading-tight">{nbsp(action.text)}</p>
          </Panel>

          {!submitted ? (
            <button
              onClick={handleSubmitAction}
              className="px-bouton w-full py-4 text-px-fond hover:brightness-110 text-2xl transition-colors"
              style={{ backgroundColor: TYPE_STYLES.action.color }}
            >
              Action réalisée ✓
            </button>
          ) : (
            <div className="flex flex-col items-center gap-3">
              <p className="text-px-doux text-2xl text-center">En attente de validation par l&apos;admin…</p>
              <button onClick={() => { window.location.href = "/"; }} className={BACK_BUTTON}>
                Retour à l&apos;accueil →
              </button>
            </div>
          )}
        </>
      )}

      {toast && (
        <Panel className="fixed bottom-6 left-1/2 -translate-x-1/2 text-2xl px-5 py-3 text-center w-[calc(100%-3rem)] max-w-xs">
          {toast}
        </Panel>
      )}

    </div>
  );
};

export default GamePage;
