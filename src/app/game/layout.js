export const metadata = {
  title: "Antre en ligne — Partie",
};

const GameLayout = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="w-full px-5 py-4 border-b-4 border-px-bord bg-px-panneau flex items-center justify-between">
        <span className="font-pixel text-sm text-px-jaune [text-shadow:2px_2px_0_#8b5cff]">ANTRE EN LIGNE</span>
      </header>
      <main className="flex-1 flex flex-col items-center justify-center p-5">
        {children}
      </main>
    </div>
  );
};

export default GameLayout;
