import Link from "next/link";
import ProjetFiches from "@/components/ProjetFiches";
import { DEPOT, RESEAUX } from "@/lib/projet";

export const metadata = { title: "Le projet · Antre en ligne" };

const ProjetPage = () => (
  <div className="min-h-screen flex flex-col items-center p-6">
    <div className="w-full max-w-xl flex flex-col items-center gap-6">
      <header className="flex flex-col items-center text-center gap-2">
        <h1 className="font-pixel text-xl leading-relaxed text-px-jaune [text-shadow:3px_3px_0_#2a0f4a]">LE PROJET</h1>
        <p className="text-2xl leading-tight text-px-doux">
          La Numériteam · La Co&apos;Cotte
          <br />
          Touche une fiche pour l&apos;ouvrir
        </p>
      </header>

      <ProjetFiches />

      <div className="flex flex-col items-center text-center gap-3">
        <p className="text-2xl leading-tight text-px-doux">
          Envie de le reproduire chez vous&nbsp;?
          <br />
          Tout est expliqué sur GitHub.
        </p>
        <a
          href={DEPOT}
          target="_blank"
          rel="noopener"
          className="px-bouton grid place-items-center px-5 bg-px-vert text-px-fond text-2xl"
        >
          Reproduire le jeu →
        </a>
      </div>

      <div className="flex flex-wrap justify-center gap-4">
        {RESEAUX.map((reseau) => (
          <a
            key={reseau.nom}
            href={reseau.url}
            target="_blank"
            rel="noopener"
            className="px-bouton grid place-items-center px-5 bg-px-violet text-2xl"
          >
            {reseau.nom} →
          </a>
        ))}
      </div>

      <Link href="/" className="text-2xl text-px-doux underline underline-offset-4 hover:text-px-texte">
        ← Retour au jeu
      </Link>
    </div>
  </div>
);

export default ProjetPage;
