"use client";

import { useRef, useState } from "react";
import { Panel, nbsp } from "@/components/Pixel";
import { FICHES } from "@/lib/projet";

export const Pastille = ({ n, className = "" }) => (
  <span
    className={`${className} grid place-items-center shrink-0 font-pixel text-px-fond bg-px-jaune border-[3px] border-[#07040c] shadow-[inset_2px_2px_0_rgb(255_255_255/0.45),inset_-2px_-2px_0_rgb(0_0_0/0.3)]`}
  >
    {n}
  </span>
);

export const Illustration = ({ fiche, className = "" }) => (
  <img
    src={fiche.image}
    alt=""
    className={`${className} block aspect-square bg-white border-[3px] border-[#07040c]`}
  />
);

const ProjetFiches = () => {
  const dialog = useRef(null);
  const [ouverte, setOuverte] = useState(null);

  const ouvrir = (fiche) => {
    setOuverte(fiche);
    dialog.current.showModal();
  };

  const fermer = () => dialog.current.close();

  return (
    <>
      <div className="grid grid-cols-2 gap-4 w-full">
        {FICHES.map((fiche) => (
          <button
            key={fiche.n}
            onClick={() => ouvrir(fiche)}
            className="fenetre flex flex-col gap-3 p-3 text-left transition-[filter,transform] hover:brightness-125 active:translate-x-0.5 active:translate-y-0.5"
          >
            <Illustration fiche={fiche} className="w-full" />
            <span className="flex items-center gap-2 min-w-0">
              <Pastille n={fiche.n} className="size-8 text-xs" />
              <span className="flex flex-col min-w-0">
                <span className="text-2xl leading-none text-px-jaune">{fiche.titre}</span>
                <span className="text-lg leading-tight text-px-doux">{fiche.sousTitre}</span>
              </span>
            </span>
          </button>
        ))}
      </div>

      <dialog
        ref={dialog}
        onClose={() => setOuverte(null)}
        onClick={(e) => e.target === dialog.current && fermer()}
        className="m-auto w-[min(46rem,calc(100%-1.5rem))] max-h-[92dvh] overflow-y-auto bg-transparent p-0 text-px-texte backdrop:bg-black/70"
      >
        {ouverte && (
          <Panel className="flex flex-col sm:flex-row gap-5 p-5">
            <Illustration fiche={ouverte} className="w-full max-w-64 mx-auto sm:mx-0 sm:w-64 shrink-0 self-start" />
            <div className="flex flex-col gap-3 min-w-0">
              <div className="flex items-start gap-3">
                <Pastille n={ouverte.n} className="size-10 text-sm" />
                <div className="flex-1 min-w-0">
                  <h2 className="font-pixel text-base leading-relaxed text-px-jaune [text-shadow:2px_2px_0_#000]">{ouverte.titre}</h2>
                  <p className="text-xl text-px-doux">{ouverte.sousTitre}</p>
                </div>
                <button
                  onClick={fermer}
                  aria-label="Fermer"
                  className="px-bouton size-11 shrink-0 grid place-items-center bg-px-case font-pixel text-sm"
                >
                  X
                </button>
              </div>
              {ouverte.texte.map((paragraphe) => (
                <p key={paragraphe} className="text-2xl leading-snug">{nbsp(paragraphe)}</p>
              ))}
            </div>
          </Panel>
        )}
      </dialog>
    </>
  );
};

export default ProjetFiches;
