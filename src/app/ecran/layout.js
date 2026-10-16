export const metadata = {
  title: "Antre en ligne — Écran",
};

const EcranLayout = ({ children }) => {
  return (
    <div className="min-h-screen bg-zinc-900 text-white flex flex-col">
      {children}
    </div>
  );
};

export default EcranLayout;
