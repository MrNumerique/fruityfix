"use client";

import { useEffect, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { useGame } from "../game/context/GameContext";
import PixelArt from "@/components/PixelArt";
import { PLAYER_COLORS, CASE, displayName, playerColor, Dragon, Avatar, Panel, Medal } from "@/components/Pixel";

const TYPE_STYLES = {
  question: { label: "Question", color: "#5b8cff", icon: "icone-question", symbol: "?" },
  action: { label: "Action", color: "#e46bff", icon: "icone-action", symbol: "!" },
  vraiFaux: { label: "Vrai ou faux", color: "#f4c542", icon: "icone-vrai-faux", symbol: "V/F" },
};

const DIFFICULTY_LABELS = { debutant: "Débutant", intermediaire: "Interm.", avance: "Avancé" };

const BEVEL = "border-[3px] border-[#07040c] shadow-[inset_3px_3px_0_rgb(255_255_255/0.3),inset_-3px_-3px_0_rgb(0_0_0/0.3),4px_4px_0_#000]";

const TITLE_SHADOW = "[text-shadow:0.25rem_0.25rem_0_#2a0f4a]";

const TypeIcon = ({ style, className }) => (
  <PixelArt
    names={[style.icon]}
    alt=""
    className={className}
    fallback={
      <span
        className={`${className} grid place-items-center font-pixel ${style.symbol.length > 1 ? "text-sm" : "text-lg"} text-px-fond ${BEVEL}`}
        style={{ backgroundColor: style.color }}
      >
        {style.symbol}
      </span>
    }
  />
);

const ResultBanner = ({ correct, points, wrongText }) => (
  <p
    className={`font-pixel text-3xl leading-relaxed animate-pop [text-shadow:0.25rem_0.25rem_0_#000] ${
      correct ? "text-px-vert" : "text-px-rouge"
    }`}
  >
    {correct ? `Bonne réponse ! +${points}` : wrongText}
  </p>
);

const answerClass = (answerId, result) => {
  if (!result) return CASE.neutre;
  if (answerId === result.correctId) return CASE.juste;
  if (answerId === result.selectedId) return CASE.faux;
  return `${CASE.neutre} opacity-35`;
};

const textSizes = (current) => {
  const length = current.text.length + (current.answers ?? []).reduce((total, answer) => total + answer.label.length, 0);
  if (length < 200) return { question: "text-7xl", answer: "text-6xl" };
  if (length < 420) return { question: "text-6xl", answer: "text-5xl" };
  return { question: "text-5xl", answer: "text-4xl" };
};

const QuestionBody = ({ answers, result, size }) => (
  <>
    <div className="flex flex-col gap-3">
      {(answers ?? []).map((answer) => (
        <div
          key={answer.id}
          className={`flex items-center gap-5 px-5 py-2 transition-all duration-500 ${answerClass(answer.id, result)}`}
        >
          <span
            className={`grid place-items-center size-11 shrink-0 font-pixel text-xl uppercase ${BEVEL} ${
              result && answer.id === result.correctId ? "bg-px-vert text-px-fond" : "bg-px-violet text-px-texte"
            }`}
          >
            {answer.id}
          </span>
          <span className={`flex-1 ${size} leading-[1.05]`}>{answer.label}</span>
          {result && answer.id === result.correctId && <span className="font-pixel text-2xl text-px-vert">OK!</span>}
          {result && answer.id === result.selectedId && !result.correct && (
            <span className="font-pixel text-2xl text-px-rouge">X</span>
          )}
        </div>
      ))}
    </div>
    {result && <ResultBanner correct={result.correct} points={result.points} wrongText="Raté !" />}
  </>
);

const VraiFauxBody = ({ result }) => {
  const boxClass = (value) => {
    if (!result) return CASE.neutre;
    if (value === result.answer) return `${CASE.juste} scale-105`;
    if (value === result.selected) return CASE.faux;
    return `${CASE.neutre} opacity-35`;
  };

  return (
    <>
      <div className="grid grid-cols-2 gap-8">
        {[true, false].map((value) => (
          <div
            key={String(value)}
            className={`py-5 text-center font-pixel text-5xl transition-all duration-500 ${boxClass(value)}`}
          >
            {value ? "VRAI" : "FAUX"}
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
            <p className={`text-4xl leading-[1.1] px-6 py-3 animate-pop ${CASE.neutre}`}>
              {result.explanation}
            </p>
          )}
        </div>
      )}
    </>
  );
};

const ACTION_STATUS = {
  pending: { text: "En attente de validation…", className: "text-px-mauve animate-pulse" },
  validated: { text: "Action validée !", className: "text-px-vert" },
  rejected: { text: "Action non validée", className: "text-px-rouge" },
};

const ActionBody = ({ result }) => {
  const status = ACTION_STATUS[result?.status];
  if (!status) return <p className="font-pixel text-2xl text-px-doux animate-pulse">Action en cours…</p>;
  return (
    <p key={result.status} className={`font-pixel text-3xl leading-relaxed animate-pop [text-shadow:0.25rem_0.25rem_0_#000] ${status.className}`}>
      {status.text}
      {result.status === "validated" && ` +${result.points}`}
    </p>
  );
};

const ChallengeView = ({ current, color }) => {
  const style = TYPE_STYLES[current.type];
  const sizes = textSizes(current);
  return (
    <Panel className="flex-1 min-w-0 max-h-full flex flex-col gap-5 px-10 py-7">
      <div className="flex items-center gap-4 font-pixel text-xl">
        <TypeIcon style={style} className="size-14 shrink-0" />
        <span className={`px-4 py-2.5 text-px-fond ${BEVEL}`} style={{ backgroundColor: style.color }}>
          {style.label.toUpperCase()}
        </span>
        <span className="text-px-doux">POUR</span>
        <span className="truncate" style={{ color }}>{current.playerName.toUpperCase()}</span>
      </div>
      <p className={`${sizes.question} leading-[1.05] text-balance`}>{current.text}</p>
      {current.type === "question" && <QuestionBody answers={current.answers} result={current.result} size={sizes.answer} />}
      {current.type === "vraiFaux" && <VraiFauxBody result={current.result} />}
      {current.type === "action" && <ActionBody result={current.result} />}
    </Panel>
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
    <div className="grid gap-7" style={{ gridTemplateColumns: `repeat(${players.length}, minmax(0, 1fr))` }}>
      {players.map((player, index) => {
        const color = PLAYER_COLORS[index % PLAYER_COLORS.length];
        const active = player.id === activeId;
        const delta = deltas[player.id];
        return (
          <Panel
            key={player.id}
            color={color}
            className={`relative flex items-center gap-4 px-5 py-4 transition-transform duration-500 ${active ? "-translate-y-2" : ""}`}
          >
            {active && (
              <span
                className="absolute -inset-4 -z-10 animate-torche"
                style={{ background: `radial-gradient(closest-side, color-mix(in srgb, ${color} 55%, transparent), transparent)` }}
              />
            )}
            <Avatar player={player} index={index} color={color} className="size-[4.5rem] shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="font-pixel text-lg truncate" style={{ color }}>
                {displayName(player).toUpperCase()}
              </p>
              <p className="text-3xl text-px-doux truncate">
                {waiting ? (
                  <span className={player.sessionToken ? "text-px-vert" : ""}>
                    {player.sessionToken ? "● Connecté" : "○ Pas connecté"}
                  </span>
                ) : (
                  <>
                    {player.characterName ? `${player.name} · ` : ""}
                    {DIFFICULTY_LABELS[player.difficulty ?? "debutant"]}
                  </>
                )}
              </p>
            </div>
            <p className="font-pixel text-3xl shrink-0 text-px-jaune [text-shadow:0.2rem_0.2rem_0_#000]">{player.score}</p>
            {delta && (
              <span
                key={delta.key}
                className={`absolute -top-8 right-4 font-pixel text-xl text-px-fond px-2.5 py-1.5 animate-float-up ${BEVEL} ${
                  delta.value > 0 ? "bg-px-vert" : "bg-px-rouge"
                }`}
              >
                {delta.value > 0 ? `+${delta.value}` : delta.value}
              </span>
            )}
          </Panel>
        );
      })}
    </div>
  );
};

const DragonScene = ({ state = "repos", className, braise = false }) => (
  <div className="relative shrink-0 grid place-items-center">
    <span
      className="absolute inset-[-15%] animate-torche"
      style={{
        background: braise
          ? "radial-gradient(closest-side, rgb(255 110 30 / 0.45), rgb(255 60 20 / 0.12) 60%, transparent)"
          : "radial-gradient(closest-side, rgb(125 79 201 / 0.45), rgb(244 197 66 / 0.08) 60%, transparent)",
      }}
    />
    <span className="relative block animate-flotte">
      <Dragon state={state} className={`${className} drop-shadow-[0.5rem_0.5rem_0_rgb(0_0_0/0.5)]`} />
    </span>
  </div>
);

const JoinPanel = () => {
  const [url, setUrl] = useState(null);

  useEffect(() => {
    setUrl(window.location.origin);
  }, []);

  if (!url) return null;

  return (
    <div className="flex items-center gap-14">
      <Panel className="p-5">
        <div className="bg-white p-4">
          <QRCodeSVG value={url} size={320} className="block size-[19rem]" />
        </div>
      </Panel>
      <div className="flex flex-col gap-7">
        <p className={`font-pixel text-5xl leading-snug text-px-jaune ${TITLE_SHADOW}`}>
          REJOINS
          <br />
          LA PARTIE !
        </p>
        <p className="text-5xl leading-tight">
          Scanne le QR code avec ton téléphone,
          <br />
          puis choisis ton joueur.
        </p>
        <p className="font-pixel text-xl text-px-doux">{url.replace(/^https?:\/\//, "")}</p>
      </div>
      <DragonScene state="repos" className="h-[20rem] w-auto" />
    </div>
  );
};

const useHitFlash = (hits) => {
  const previous = useRef(hits);
  const [flash, setFlash] = useState(false);

  useEffect(() => {
    const increased = hits > previous.current;
    previous.current = hits;
    if (!increased) return;
    setFlash(true);
    const timer = setTimeout(() => setFlash(false), 1200);
    return () => clearTimeout(timer);
  }, [hits]);

  return flash;
};

const DragonHealth = ({ total, hits }) => {
  const hp = Math.max(0, total - hits);
  return (
    <div className="w-full flex flex-col gap-3">
      <div className="flex justify-between font-pixel text-2xl [text-shadow:0.2rem_0.2rem_0_#000]">
        <span className="text-px-orange">PV DU DRAGON</span>
        <span key={hp} className="animate-pop text-px-jaune">
          {hp} / {total}
        </span>
      </div>
      <div className="fenetre fenetre-braise flex gap-1 h-14 p-2.5">
        {Array.from({ length: total }, (_, i) => (
          <span
            key={i}
            className={`flex-1 transition-colors duration-700 ${
              i < hp ? "bg-[linear-gradient(#ff9a3c_0_30%,#e8401c_30%_75%,#9a1c0c_75%)]" : "bg-[#1a0a10]"
            }`}
          />
        ))}
      </div>
    </div>
  );
};

const DragonScreen = ({ dragon }) => {
  const question = dragon.current !== null ? dragon.questions[dragon.current] : null;
  const flash = useHitFlash(dragon.hits.length);

  return (
    <div className="flex-1 min-h-0 flex flex-col justify-center gap-8">
      <div className="min-h-0 flex items-center gap-12">
        <div className="w-[36rem] shrink-0 flex flex-col items-center gap-4">
          <h1 className="font-pixel text-4xl whitespace-nowrap text-px-orange [text-shadow:0.3rem_0.3rem_0_#3a0608]">COMBAT FINAL !</h1>
          <span key={dragon.hits.length} className={`inline-block ${flash ? "animate-shake" : ""}`}>
            <DragonScene state={flash ? "touche" : "repos"} braise className="h-[28rem] w-auto" />
          </span>
        </div>
        {question ? (
          <Panel key={dragon.current} tone="braise" className="flex-1 min-w-0 flex flex-col gap-5 px-10 py-8 animate-pop">
            <p className="font-pixel text-xl text-px-orange">
              QUESTION {dragon.current + 1} / {dragon.questions.length}
            </p>
            <p className="text-7xl leading-[1.05] text-balance">{question.text}</p>
          </Panel>
        ) : (
          <div className="flex-1 flex justify-center">
            <Panel tone="braise" className="px-10 py-6">
              <p className="font-pixel text-2xl leading-relaxed text-px-doux animate-pulse">Le dragon attend ses adversaires…</p>
            </Panel>
          </div>
        )}
      </div>
      {dragon.questions.length > 0 && <DragonHealth total={dragon.questions.length} hits={dragon.hits.length} />}
    </div>
  );
};

const OUTCOME = {
  victory: { title: "LE DRAGON EST VAINCU !", color: "text-px-vert", dragon: "vaincu" },
  defeat: { title: "LE DRAGON RESISTE…", color: "text-px-orange", dragon: "victorieux" },
};

const OverScreen = ({ ranked, players, outcome }) => {
  const result = OUTCOME[outcome];
  return (
    <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-8">
      <div className="flex items-center gap-10">
        {result && <DragonScene state={result.dragon} braise={outcome === "defeat"} className="h-[20rem] w-auto" />}
        <h1 className={`font-pixel text-5xl leading-snug text-balance [text-shadow:0.3rem_0.3rem_0_#000] ${result?.color ?? "text-px-jaune"}`}>
          {result?.title ?? "FIN DE PARTIE !"}
        </h1>
      </div>

      <div className="w-full max-w-[60rem] flex flex-col gap-5">
        {ranked.map((player, index) => {
          const color = playerColor(players, player.id);
          return (
            <Panel
              key={player.id}
              color={index === 0 ? undefined : color}
              className={`flex items-center gap-7 px-7 py-3.5 ${index === 0 ? "scale-105" : ""}`}
            >
              <Medal rank={index + 1} className="size-16 shrink-0 text-2xl" />
              <Avatar
                player={player}
                index={players.findIndex((p) => p.id === player.id)}
                color={color}
                className="size-16 shrink-0"
              />
              <span className="flex-1 font-pixel text-3xl truncate" style={{ color }}>
                {displayName(player).toUpperCase()}
              </span>
              <span className="font-pixel text-4xl text-px-jaune [text-shadow:0.2rem_0.2rem_0_#000]">{player.score}</span>
            </Panel>
          );
        })}
      </div>
    </div>
  );
};

const Torches = () => (
  <>
    <span className="pointer-events-none absolute -top-[18rem] -left-[18rem] size-[40rem] lueur-torche animate-torche" />
    <span className="pointer-events-none absolute -top-[18rem] -right-[18rem] size-[40rem] lueur-torche animate-torche [animation-delay:-1.1s]" />
  </>
);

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
    <main
      className={`ecran-echelle relative isolate h-screen flex flex-col gap-6 px-12 py-8 overflow-hidden ${isDragon ? "fond-braise" : ""}`}
    >
      <Torches />
      <header className="flex items-center justify-between gap-8 min-h-20">
        <span className={`font-pixel text-3xl text-px-jaune ${TITLE_SHADOW}`}>ANTRE EN LIGNE</span>
        {isDragon ? (
          <span className="font-pixel text-xl text-px-doux truncate">
            {participants.map((p) => displayName(p).toUpperCase()).join(" · ")}
          </span>
        ) : (
          <PixelArt names={["logo"]} alt="" className="h-20 w-auto" />
        )}
      </header>

      {isDragon && <DragonScreen dragon={dragon} />}

      {gameState === "over" && <OverScreen ranked={ranked} players={players} outcome={dragon.outcome} />}

      {showScoreboard && (
        <div className="flex-1 min-h-0 flex items-center justify-center gap-10">
          {showCurrent ? (
            <>
              <ChallengeView
                key={current.shownAt}
                current={current}
                color={playerColor(players, current.playerId)}
              />
              <DragonScene className="w-[16rem] h-auto" />
            </>
          ) : gameState === "idle" ? (
            <JoinPanel />
          ) : (
            <div className="flex flex-col items-center gap-8">
              <DragonScene className="h-[22rem] w-auto" />
              <Panel className="px-8 py-5">
                <p className="font-pixel text-2xl text-px-doux animate-pulse">
                  {gameState === "playing" ? "En attente d'un tirage…" : "Partie en pause…"}
                </p>
              </Panel>
            </div>
          )}
        </div>
      )}

      {showScoreboard && (
        <Scoreboard players={players} activeId={showCurrent ? current.playerId : null} waiting={gameState === "idle"} />
      )}
    </main>
  );
};

export default EcranPage;
