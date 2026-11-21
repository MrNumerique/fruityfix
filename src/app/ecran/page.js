"use client";

import { useEffect, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { useGame } from "../game/context/GameContext";

const TYPE_STYLES = {
  question: { label: "Question", color: "text-blue-400", border: "border-blue-500/40" },
  action:   { label: "Action",   color: "text-purple-400", border: "border-purple-500/40" },
  vraiFaux: { label: "Vrai ou faux", color: "text-amber-400", border: "border-amber-500/40" },
};

const MEDALS = ["🥇", "🥈", "🥉"];

const DIFFICULTY_LABELS = { debutant: "Débutant", intermediaire: "Intermédiaire", avance: "Avancé" };

const TOKENS = [
  { field: "questionToken", label: "Question", className: "bg-blue-500/20 text-blue-300 border-blue-500/40" },
  { field: "actionToken", label: "Action", className: "bg-purple-500/20 text-purple-300 border-purple-500/40" },
  { field: "vraiFauxToken", label: "Vrai/Faux", className: "bg-amber-500/20 text-amber-300 border-amber-500/40" },
];

const displayName = (player) => player.characterName || player.name;

const DragonHealth = ({ total, hits }) => {
  const hp = Math.max(0, total - hits);
  const ratio = total > 0 ? hp / total : 0;
  const color = ratio > 0.5 ? "from-red-600 to-orange-500" : ratio > 0.2 ? "from-red-700 to-red-500" : "from-red-900 to-red-700";

  return (
    <div className="w-full max-w-4xl flex flex-col gap-3">
      <div className="flex items-baseline justify-between text-3xl font-bold">
        <span className="uppercase tracking-widest text-red-300">Points de vie du dragon</span>
        <span key={hp} className="font-mono text-white animate-pop">{hp} / {total}</span>
      </div>
      <div className="h-10 rounded-full bg-zinc-900 border-2 border-red-900 overflow-hidden">
        <div
          className={`h-full rounded-full bg-gradient-to-r ${color} transition-all duration-1000 ease-out`}
          style={{ width: `${ratio * 100}%` }}
        />
      </div>
    </div>
  );
};

const DragonScreen = ({ participants, dragon }) => {
  const question = dragon.current !== null ? dragon.questions[dragon.current] : null;

  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-10 text-center">
      <div className="flex flex-col items-center gap-4">
        <span key={dragon.hits.length} className="inline-block animate-shake">
          <span className="block text-[8rem] leading-none animate-pulse">🐉</span>
        </span>
        <h1 className="text-6xl font-black uppercase tracking-widest text-red-500">Combat final !</h1>
      </div>

      {dragon.questions.length > 0 && <DragonHealth total={dragon.questions.length} hits={dragon.hits.length} />}

      {question ? (
        <div key={dragon.current} className="w-full max-w-6xl flex flex-col gap-6 border-l-8 border-red-600/60 pl-12 text-left">
          <p className="text-3xl font-semibold uppercase tracking-widest text-red-400">
            Question {dragon.current + 1} <span className="text-red-400/50">/ {dragon.questions.length}</span>
          </p>
          <p className="text-6xl font-bold leading-tight">{question.text}</p>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-4">
          <p className="text-3xl text-red-300/80 uppercase tracking-widest">Ils attaquent le dragon</p>
          <div className="flex flex-wrap justify-center gap-4">
            {participants.length === 0 ? (
              <span className="text-3xl text-zinc-500">En attente des combattants…</span>
            ) : (
              participants.map((p) => (
                <span key={p.id} className="text-4xl font-bold bg-red-900/40 border border-red-700/60 rounded-2xl px-8 py-4">
                  ⚔️ {displayName(p)}
                </span>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const OverScreen = ({ ranked, outcome }) => (
  <div className="flex-1 flex flex-col items-center justify-center gap-12 text-center">
    {outcome === "victory" && (
      <h1 className="text-7xl font-black text-green-400">⚔️ Le dragon est vaincu !</h1>
    )}
    {outcome === "defeat" && (
      <h1 className="text-7xl font-black text-red-500">🐉 Le dragon résiste…</h1>
    )}
    {!outcome && <h1 className="text-7xl font-black">🏆 Fin de partie !</h1>}

    <div className="w-full max-w-3xl flex flex-col gap-4">
      {ranked.map((player, index) => (
        <div
          key={player.id}
          className={`flex items-center gap-6 rounded-3xl px-10 py-6 border ${
            index === 0 ? "bg-yellow-500/10 border-yellow-500/40" : "bg-zinc-800/50 border-zinc-700"
          }`}
        >
          <span className="text-5xl w-16">
            {index < 3 ? MEDALS[index] : <span className="text-3xl font-mono text-zinc-500">{index + 1}</span>}
          </span>
          <span className="flex-1 text-left text-4xl font-bold">{displayName(player)}</span>
          <span className="text-4xl font-mono font-bold">
            {player.score}<span className="text-2xl text-zinc-400 ml-2">pts</span>
          </span>
        </div>
      ))}
    </div>
  </div>
);

const answerClass = (answerId, result) => {
  if (!result) return "bg-zinc-800/80 border-zinc-700";
  if (answerId === result.correctId) return "bg-green-700/60 border-green-400 scale-[1.02]";
  if (answerId === result.selectedId) return "bg-red-900/70 border-red-500";
  return "bg-zinc-800/50 border-zinc-800 opacity-40";
};

const ResultBanner = ({ correct, points, wrongText }) => (
  <p className={`text-4xl font-black animate-pop ${correct ? "text-green-400" : "text-red-400"}`}>
    {correct ? `Bonne réponse ! +${points} pts` : wrongText}
  </p>
);

const QuestionBody = ({ answers, result }) => (
  <>
    <div className="flex flex-col gap-4">
      {(answers ?? []).map((answer) => (
        <div
          key={answer.id}
          className={`flex items-center gap-8 rounded-3xl border-2 px-10 py-4 transition-all duration-500 ${answerClass(answer.id, result)}`}
        >
          <span className="text-3xl font-black uppercase text-zinc-400 w-10">{answer.id}</span>
          <span className="flex-1 text-3xl font-semibold leading-snug">{answer.label}</span>
          {result && answer.id === result.correctId && <span className="text-5xl">✓</span>}
          {result && answer.id === result.selectedId && !result.correct && <span className="text-5xl">✗</span>}
        </div>
      ))}
    </div>
    {result && <ResultBanner correct={result.correct} points={result.points} wrongText="Raté !" />}
  </>
);

const VraiFauxBody = ({ result }) => {
  const boxClass = (value) => {
    if (!result) return "bg-zinc-800/80 border-zinc-700";
    if (value === result.answer) return "bg-green-700/60 border-green-400 scale-105";
    if (value === result.selected) return "bg-red-900/70 border-red-500";
    return "bg-zinc-800/50 border-zinc-800 opacity-40";
  };

  return (
    <>
      <div className="grid grid-cols-2 gap-8">
        {[true, false].map((value) => (
          <div
            key={String(value)}
            className={`rounded-3xl border-2 py-6 text-center text-5xl font-black uppercase tracking-widest transition-all duration-500 ${boxClass(value)}`}
          >
            {value ? "Vrai" : "Faux"}
          </div>
        ))}
      </div>
      {result && (
        <div className="flex flex-col gap-4">
          <ResultBanner
            correct={result.correct}
            points={result.points}
            wrongText={`Raté, c'était ${result.answer ? "vrai" : "faux"} !`}
          />
          {result.explanation && (
            <p className="text-2xl leading-relaxed text-zinc-200 bg-zinc-800/60 rounded-3xl px-10 py-5 animate-pop">
              {result.explanation}
            </p>
          )}
        </div>
      )}
    </>
  );
};

const ACTION_STATUS = {
  pending: { text: "⏳ En attente de validation par l'animateur…", className: "text-purple-300" },
  validated: { text: "✓ Action validée !", className: "text-green-400" },
  rejected: { text: "✗ Action non validée", className: "text-red-400" },
};

const ActionBody = ({ result }) => {
  const status = ACTION_STATUS[result?.status];
  if (!status) return <p className="text-4xl text-zinc-400 animate-pulse">Action en cours…</p>;
  return (
    <p key={result.status} className={`text-4xl font-black animate-pop ${status.className}`}>
      {status.text}
      {result.status === "validated" && ` +${result.points} pts`}
    </p>
  );
};

const ChallengeView = ({ current }) => {
  const style = TYPE_STYLES[current.type];
  return (
    <div className={`w-full max-w-7xl flex flex-col gap-8 border-l-8 ${style.border} pl-12`}>
      <p className={`text-3xl font-semibold uppercase tracking-widest ${style.color}`}>
        {style.label} pour <span className="text-white normal-case tracking-normal">{current.playerName}</span>
      </p>
      <p className="text-5xl font-bold leading-tight">{current.text}</p>
      {current.type === "question" && <QuestionBody answers={current.answers} result={current.result} />}
      {current.type === "vraiFaux" && <VraiFauxBody result={current.result} />}
      {current.type === "action" && <ActionBody result={current.result} />}
    </div>
  );
};

const useScoreDeltas = (players) => {
  const previous = useRef(null);
  const [deltas, setDeltas] = useState({});

  useEffect(() => {
    const scores = Object.fromEntries(players.map((p) => [p.id, p.score]));
    const before = previous.current;
    previous.current = scores;
    if (!before) return;

    const changed = players
      .filter((p) => before[p.id] !== undefined && before[p.id] !== p.score)
      .map((p) => [p.id, { value: p.score - before[p.id], key: Date.now() }]);
    if (changed.length === 0) return;

    setDeltas((prev) => ({ ...prev, ...Object.fromEntries(changed) }));
    changed.forEach(([id, { key }]) => {
      setTimeout(() => {
        setDeltas((prev) => (prev[id]?.key === key ? Object.fromEntries(Object.entries(prev).filter(([other]) => other !== id)) : prev));
      }, 3000);
    });
  }, [players]);

  return deltas;
};

const Scoreboard = ({ players, activeId, waiting }) => {
  const deltas = useScoreDeltas(players);
  if (players.length === 0) return null;

  return (
    <div className="grid gap-6" style={{ gridTemplateColumns: `repeat(${players.length}, minmax(0, 1fr))` }}>
      {players.map((player) => {
        const active = player.id === activeId;
        const delta = deltas[player.id];
        return (
          <div
            key={player.id}
            className={`relative flex flex-col gap-3 rounded-3xl border-2 px-8 py-5 transition-all duration-500 ${
              active ? "bg-zinc-800 border-white/60 scale-[1.03]" : "bg-zinc-800/50 border-zinc-700"
            }`}
          >
            <div className="flex items-baseline justify-between gap-4">
              <div className="min-w-0">
                <p className="text-3xl font-bold truncate">
                  {active && "▶ "}
                  {displayName(player)}
                </p>
                <p className="text-lg text-zinc-400 truncate">
                  {player.characterName ? `${player.name} · ` : ""}
                  {DIFFICULTY_LABELS[player.difficulty ?? "debutant"]}
                </p>
              </div>
              <p className="relative text-5xl font-mono font-bold shrink-0">
                {player.score}
                <span className="text-xl text-zinc-400 ml-2">pts</span>
                {delta && (
                  <span
                    key={delta.key}
                    className={`absolute -top-10 right-0 text-4xl font-black animate-float-up ${
                      delta.value > 0 ? "text-green-400" : "text-red-400"
                    }`}
                  >
                    {delta.value > 0 ? `+${delta.value}` : delta.value}
                  </span>
                )}
              </p>
            </div>
            <div className="flex flex-wrap gap-2 min-h-9">
              {waiting ? (
                <span className={`text-lg ${player.sessionToken ? "text-green-400" : "text-zinc-500"}`}>
                  {player.sessionToken ? "● Connecté" : "○ Pas encore connecté"}
                </span>
              ) : (
                TOKENS.filter((t) => player[t.field]).map((t) => (
                  <span key={t.field} className={`text-lg font-semibold rounded-full border px-4 py-1 ${t.className}`}>
                    {t.label}
                  </span>
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

const JoinPanel = () => {
  const [url, setUrl] = useState(null);

  useEffect(() => {
    setUrl(window.location.origin);
  }, []);

  if (!url) return null;

  return (
    <div className="flex items-center gap-16">
      <div className="bg-white p-6 rounded-3xl">
        <QRCodeSVG value={url} size={340} />
      </div>
      <div className="flex flex-col gap-6">
        <p className="text-6xl font-black leading-tight">Rejoins la partie !</p>
        <p className="text-3xl text-zinc-300">Scanne le QR code avec ton téléphone,<br />puis choisis ton joueur.</p>
        <p className="text-2xl font-mono text-zinc-500">{url.replace(/^https?:\/\//, "")}</p>
      </div>
    </div>
  );
};

const EcranPage = () => {
  const { gameState, players, dragonParticipants, dragon } = useGame();
  const [current, setCurrent] = useState(null);

  useEffect(() => {
    const sync = () => {
      fetch("/api/screen")
        .then((r) => r.json())
        .then((data) => setCurrent(data.current ?? null))
        .catch(() => {});
    };
    sync();
    const interval = setInterval(sync, 1500);
    return () => clearInterval(interval);
  }, []);

  const showCurrent = gameState === "playing" && current && TYPE_STYLES[current.type];
  const participants = players.filter((p) => dragonParticipants.includes(p.id));
  const ranked = [...(participants.length > 0 ? participants : players)].sort((a, b) => b.score - a.score);
  const isDragon = gameState === "dragon";
  const showScoreboard = !isDragon && gameState !== "over";

  return (
    <main className={`h-screen flex flex-col gap-8 p-12 overflow-hidden transition-colors duration-1000 ${isDragon ? "bg-gradient-to-b from-red-950 to-zinc-950" : ""}`}>
      <header className="flex items-center justify-between">
        <span className="text-3xl font-bold tracking-tight">Antre en ligne</span>
        <span className="text-4xl">🐉</span>
      </header>

      {isDragon && <DragonScreen participants={participants} dragon={dragon} />}

      {gameState === "over" && <OverScreen ranked={ranked} outcome={dragon.outcome} />}

      {showScoreboard && (
        <div className="flex-1 min-h-0 flex items-center justify-center">
          {showCurrent ? (
            <ChallengeView key={current.shownAt} current={current} />
          ) : gameState === "idle" ? (
            <JoinPanel />
          ) : (
            <p className="text-4xl text-zinc-500">
              {gameState === "playing" ? "En attente d'un tirage…" : "En attente du démarrage de la partie…"}
            </p>
          )}
        </div>
      )}

      {showScoreboard && (
        <Scoreboard
          players={players}
          activeId={showCurrent ? current.playerId : null}
          waiting={gameState === "idle"}
        />
      )}
    </main>
  );
};

export default EcranPage;
