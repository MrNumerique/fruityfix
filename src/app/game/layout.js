export const metadata = {
  title: "Antre en ligne — Partie",
};

const GameLayout = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="w-full px-5 py-4 bg-[linear-gradient(#251845,#150d29)] border-b-4 border-px-jaune shadow-[0_3px_0_#0d0915,0_6px_0_#9a6a1c,0_9px_0_#07040c] flex items-center justify-between">
        <span className="font-pixel text-sm text-px-jaune [text-shadow:2px_2px_0_#2a0f4a]">ANTRE EN LIGNE</span>
      </header>
      <main className="flex-1 flex flex-col items-center justify-center px-5 py-7">
        {children}
      </main>
    </div>
  );
};

export default GameLayout;
