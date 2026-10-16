export const metadata = {
  title: "FruityFix — Écran",
};

const EcranLayout = ({ children }) => {
  return (
    <div className="min-h-screen bg-zinc-900 text-white flex flex-col">
      {children}
    </div>
  );
};

export default EcranLayout;
