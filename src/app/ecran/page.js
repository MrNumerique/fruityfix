"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { useGame } from "../game/context/GameContext";
import PixelArt from "@/components/PixelArt";
import { Illustration, Pastille } from "@/components/ProjetFiches";
import { FICHES } from "@/lib/projet";
import { PLAYER_COLORS, CASE, TYPE_STYLES, displayName, nbsp, playerColor, Dragon, Avatar, Panel, Medal } from "@/components/Pixel";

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
    className={`ml-auto text-6xl leading-none whitespace-nowrap animate-pop [text-shadow:0.25rem_0.25rem_0_#000] ${
      correct ? "text-px-vert" : "text-px-rouge"
    }`}
  >
    {nbsp(correct ? `Bonne réponse ! +${points}` : wrongText)}
  </p>
);

const answerClass = (answerId, result) => {
  if (!result) return CASE.neutre;
  if (answerId === result.correctId) return CASE.juste;
  if (answerId === result.selectedId) return CASE.faux;
  return `${CASE.neutre} opacity-35`;
};

const contentLength = (current) =>
  current.text.length +
  (current.answers ?? []).reduce((total, answer) => total + answer.label.length, 0) +
  (current.result?.explanation?.length ?? 0);

const textSizes = (current) => {
  const length = contentLength(current);
  if (length < 200) return { question: "text-7xl", answer: "text-6xl", wide: false };
  if (length < 280) return { question: "text-6xl", answer: "text-5xl", wide: false };
  return { question: "text-6xl", answer: "text-5xl", wide: true };
};

const QuestionBody = ({ answers, result, size }) => (
  <div className="flex flex-col gap-3">
    {(answers ?? []).map((answer) => (
      <div
        key={answer.id}
        className={`flex items-center gap-5 px-5 py-2 transition-all duration-500 ${answerClass(answer.id, result)}`}
      >
        <span
          className={`grid place-items-center size-14 shrink-0 font-pixel text-2xl uppercase ${BEVEL} ${
            result && answer.id === result.correctId ? "bg-px-vert text-px-fond" : "bg-px-violet text-px-texte"
          }`}
        >
          {answer.id}
        </span>
        <span className={`flex-1 ${size} leading-[1.05]`}>{nbsp(answer.label)}</span>
        {result && answer.id === result.correctId && <span className="font-pixel text-3xl text-px-vert">OK!</span>}
        {result && answer.id === result.selectedId && !result.correct && (
          <span className="font-pixel text-3xl text-px-rouge">X</span>
        )}
      </div>
    ))}
  </div>
);

const VraiFauxBody = ({ result }) => {
  const boxClass = (value) => {
    if (!result) return CASE.neutre;
    if (value === result.answer) return CASE.juste;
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
      {result?.explanation && (
        <p className={`text-5xl leading-[1.1] px-6 py-3 animate-pop ${CASE.neutre}`}>{nbsp(result.explanation)}</p>
      )}
    </>
  );
};

const ACTION_STATUS = {
  pending: { text: "En attente de validation…", className: "text-px-doux animate-pulse" },
  validated: { text: "Action validée !", className: "text-px-vert" },
  rejected: { text: "Action non validée", className: "text-px-rouge" },
};

const ActionBody = ({ result }) => {
  const status = ACTION_STATUS[result?.status];
  if (!status) return <p className="text-6xl text-px-doux animate-pulse">Action en cours…</p>;
  return (
    <p key={result.status} className={`text-6xl leading-none animate-pop [text-shadow:0.25rem_0.25rem_0_#000] ${status.className}`}>
      {nbsp(status.text)}
      {result.status === "validated" && ` +${result.points}`}
    </p>
  );
};

const ChallengeHeader = ({ current, color }) => {
  const style = TYPE_STYLES[current.type];
  const result = current.result;
  return (
    <div className="flex items-center gap-4">
      <TypeIcon style={style} className="size-14 shrink-0" />
      <span className={`shrink-0 px-4 py-2.5 font-pixel text-xl text-px-fond ${BEVEL}`} style={{ backgroundColor: style.color }}>
        {style.label.toUpperCase()}
      </span>
      <span className="shrink-0 font-pixel text-xl text-px-doux">POUR</span>
      <span className="min-w-0 text-5xl leading-none line-clamp-2 break-words" style={{ color }}>
        {current.playerName}
      </span>
      {result && current.type !== "action" && (
        <ResultBanner
          correct={result.correct}
          points={result.points}
          wrongText={current.type === "vraiFaux" ? `Raté, c'était ${result.answer ? "vrai" : "faux"} !` : "Raté !"}
        />
      )}
    </div>
  );
};

const ChallengeView = ({ current, color }) => {
  const sizes = textSizes(current);
  return (
    <>
      <Panel className={`flex-1 min-w-0 max-h-full flex flex-col gap-4 px-10 py-6 ${sizes.wide ? "" : "max-w-[86rem]"}`}>
        <ChallengeHeader current={current} color={color} />
        <p className={`${sizes.question} leading-[1.05] text-balance`}>{nbsp(current.text)}</p>
        {current.type === "question" && <QuestionBody answers={current.answers} result={current.result} size={sizes.answer} />}
        {current.type === "vraiFaux" && <VraiFauxBody result={current.result} />}
        {current.type === "action" && <ActionBody result={current.result} />}
      </Panel>
      {!sizes.wide && <DragonScene className="w-[20rem] h-auto" />}
    </>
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

const Scoreboard = ({ players, activeId, waiting, className = "" }) => {
  const deltas = useScoreDeltas(players);
  if (players.length === 0) return null;

  return (
    <div className={`grid gap-5 ${className}`} style={{ gridTemplateColumns: `repeat(${players.length}, minmax(0, 1fr))` }}>
      {players.map((player, index) => {
        const color = PLAYER_COLORS[index % PLAYER_COLORS.length];
        const active = player.id === activeId;
        const delta = deltas[player.id];
        return (
          <Panel
            key={player.id}
            color={active ? "#f4c542" : color}
            className={`relative flex items-center gap-3 px-4 py-4 ${
              active ? "outline-[0.4rem] outline-offset-[0.35rem] outline-px-jaune" : ""
            }`}
          >
            {active && (
              <span className="absolute -inset-8 -z-10 animate-torche bg-[radial-gradient(closest-side,rgb(244_197_66/0.6),transparent)]" />
            )}
            {active && (
              <span
                className={`absolute -top-[2.6rem] left-1/2 -translate-x-1/2 z-10 px-4 text-4xl leading-tight whitespace-nowrap bg-px-jaune text-px-fond animate-pop after:absolute after:top-full after:left-1/2 after:-translate-x-1/2 after:border-x-[0.7rem] after:border-t-[0.7rem] after:border-x-transparent after:border-t-px-jaune ${BEVEL}`}
              >
                À TOI !
              </span>
            )}
            <Avatar player={player} index={index} color={color} className="size-[4.5rem] shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="text-[2.6rem] leading-[0.9] line-clamp-2 break-words" style={{ color }}>
                {displayName(player)}
              </p>
              {waiting ? (
                <p className={`flex items-center gap-2 text-4xl leading-none ${player.sessionToken ? "text-px-vert" : "text-px-doux"}`}>
                  <span className={`size-3.5 shrink-0 border-2 border-current ${player.sessionToken ? "bg-current" : ""}`} />
                  {player.sessionToken ? "Connecté" : "Pas connecté"}
                </p>
              ) : (
                player.characterName && <p className="text-3xl leading-none text-px-doux truncate">{player.name}</p>
              )}
            </div>
            <p className="font-pixel text-4xl shrink-0 text-px-jaune [text-shadow:0.2rem_0.2rem_0_#000]">{player.score}</p>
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

const FICHE_DUREE = 12000;

const TEXTE_MAX = 2.25;
const TEXTE_MIN = 1.5;

const useTexteAjuste = (cle) => {
  const zone = useRef(null);
  const [taille, setTaille] = useState(TEXTE_MAX);

  useLayoutEffect(() => {
    setTaille(TEXTE_MAX);
  }, [cle]);

  useLayoutEffect(() => {
    const el = zone.current;
    if (el && el.scrollHeight > el.clientHeight && taille > TEXTE_MIN) {
      setTaille((t) => Math.max(TEXTE_MIN, +(t - 0.125).toFixed(3)));
    }
  }, [cle, taille]);

  return [zone, taille];
};

const FicheDefilante = () => {
  const [index, setIndex] = useState(0);
  const fiche = FICHES[index];
  const [zone, taille] = useTexteAjuste(fiche.n);

  useEffect(() => {
    const interval = setInterval(() => setIndex((i) => (i + 1) % FICHES.length), FICHE_DUREE);
    return () => clearInterval(interval);
  }, []);

  return (
    <Panel className="flex-1 min-w-0 self-stretch flex flex-col gap-5 p-8">
      <p className="font-pixel text-xl text-px-doux">LE PROJET · La Numériteam · La Co&apos;Cotte</p>
      <div key={fiche.n} className="flex-1 min-h-0 flex gap-8 animate-pop">
        <div className="w-[18rem] shrink-0 flex flex-col gap-5">
          <Illustration fiche={fiche} className="w-full" />
          <div className="flex items-start gap-4">
            <Pastille n={fiche.n} className="size-12 text-lg" />
            <div className="min-w-0">
              <h2 className={`font-pixel text-2xl leading-relaxed text-px-jaune ${TITLE_SHADOW}`}>{fiche.titre}</h2>
              <p className="text-3xl leading-tight text-px-doux">{fiche.sousTitre}</p>
            </div>
          </div>
        </div>
        <div ref={zone} className="flex-1 min-w-0 overflow-hidden flex flex-col gap-[0.6em] leading-tight" style={{ fontSize: `${taille}rem` }}>
          {fiche.texte.map((paragraphe) => (
            <p key={paragraphe}>{nbsp(paragraphe)}</p>
          ))}
        </div>
      </div>
      <div className="flex justify-center gap-3">
        {FICHES.map((f, i) => (
          <span key={f.n} className={`size-4 border-2 border-[#07040c] ${i === index ? "bg-px-jaune" : "bg-px-case"}`} />
        ))}
      </div>
    </Panel>
  );
};

const JoinPanel = () => {
  const [url, setUrl] = useState(null);

  useEffect(() => {
    setUrl(window.location.origin);
  }, []);

  if (!url) return null;

  return (
    <div className="w-full h-full flex items-center gap-12">
      <div className="shrink-0 flex flex-col items-center gap-6 text-center">
        <p className={`font-pixel text-4xl leading-snug text-px-jaune ${TITLE_SHADOW}`}>REJOINS LA PARTIE !</p>
        <Panel className="p-4">
          <div className="bg-white p-3">
            <QRCodeSVG value={url} size={320} className="block size-[17rem]" />
          </div>
        </Panel>
        <p className="text-4xl leading-tight">
          Scanne le QR code,
          <br />
          puis choisis ton joueur.
        </p>
        <p className="font-pixel text-lg text-px-doux">{url.replace(/^https?:\/\//, "")}</p>
      </div>
      <FicheDefilante />
    </div>
  );
};

const JoinHint = () => {
  const [host, setHost] = useState(null);

  useEffect(() => {
    setHost(window.location.host);
  }, []);

  if (!host) return null;

  return (
    <span className="text-4xl text-px-doux">
      Rejoindre&nbsp;: <span className="text-px-texte">{host}</span>
    </span>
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
      <div className="fenetre fenetre-braise flex gap-1 h-16 p-2.5">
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
    <div className="flex-1 min-h-0 flex items-center gap-10">
      <div className="w-[34rem] shrink-0 flex flex-col items-center gap-4">
        <h1 className="font-pixel text-3xl whitespace-nowrap text-px-orange [text-shadow:0.3rem_0.3rem_0_#3a0608]">COMBAT FINAL !</h1>
        <span key={dragon.hits.length} className={`inline-block ${flash ? "animate-shake" : ""}`}>
          <DragonScene state={flash ? "touche" : "repos"} braise className="h-[40rem] w-auto" />
        </span>
      </div>
      <div className="flex-1 min-w-0 max-h-full flex flex-col gap-10">
        {question ? (
          <Panel key={dragon.current} tone="braise" className="flex flex-col gap-6 px-12 py-10 animate-pop">
            <p className="font-pixel text-2xl text-px-orange">
              QUESTION {dragon.current + 1} / {dragon.questions.length}
            </p>
            <p className="text-8xl leading-[1.05] text-balance">{nbsp(question.text)}</p>
          </Panel>
        ) : (
          <Panel tone="braise" className="self-center px-10 py-6">
            <p className="font-pixel text-2xl leading-relaxed text-px-doux animate-pulse">Le dragon attend ses adversaires…</p>
          </Panel>
        )}
        {dragon.questions.length > 0 && <DragonHealth total={dragon.questions.length} hits={dragon.hits.length} />}
      </div>
    </div>
  );
};

const OUTCOME = {
  victory: { title: "LE DRAGON EST VAINCU !", color: "text-px-vert", dragon: "vaincu" },
  defeat: { title: "LE DRAGON RÉSISTE…", color: "text-px-orange", dragon: "victorieux" },
};

const OverScreen = ({ ranked, players, outcome }) => {
  const result = OUTCOME[outcome];
  return (
    <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-8">
      <div className="flex items-center gap-10">
        {result && <DragonScene state={result.dragon} braise={outcome === "defeat"} className="h-[20rem] w-auto" />}
        <h1 className={`text-9xl leading-[0.9] text-balance [text-shadow:0.4rem_0.4rem_0_#000] ${result?.color ?? "text-px-jaune"}`}>
          {nbsp(result?.title ?? "FIN DE PARTIE !")}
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
              <span className="flex-1 min-w-0 text-6xl leading-[0.9] line-clamp-2 break-words" style={{ color }}>
                {displayName(player)}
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
      className={`ecran-echelle relative isolate h-screen flex flex-col gap-6 px-12 py-6 overflow-hidden ${isDragon ? "fond-braise" : ""}`}
    >
      <Torches />
      <header className="flex items-center justify-between gap-8 h-16 shrink-0">
        <span className={`shrink-0 font-pixel text-3xl text-px-jaune ${TITLE_SHADOW}`}>ANTRE EN LIGNE</span>
        {isDragon ? (
          <span className="min-w-0 text-4xl text-px-doux truncate">{participants.map(displayName).join(" · ")}</span>
        ) : (
          <PixelArt names={["logo"]} alt="" className="h-16 w-auto" fallback={gameState !== "idle" && <JoinHint />} />
        )}
      </header>

      {isDragon && <DragonScreen dragon={dragon} />}

      {gameState === "over" && <OverScreen ranked={ranked} players={players} outcome={dragon.outcome} />}

      {showScoreboard && (
        <div className="flex-1 min-h-0 flex items-center justify-center gap-12">
          {showCurrent ? (
            <ChallengeView key={current.shownAt} current={current} color={playerColor(players, current.playerId)} />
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
        <Scoreboard className="mt-4" players={players} activeId={showCurrent ? current.playerId : null} waiting={gameState === "idle"} />
      )}
    </main>
  );
};

export default EcranPage;
