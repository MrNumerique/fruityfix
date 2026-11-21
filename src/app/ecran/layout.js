import localFont from "next/font/local";

const pixelTitle = localFont({ src: "../../fonts/PressStart2P.woff2", variable: "--font-pixel-title", display: "block" });
const pixelText = localFont({ src: "../../fonts/VT323.woff2", variable: "--font-pixel-text", display: "block" });

export const metadata = {
  title: "Antre en ligne — Écran",
};

const EcranLayout = ({ children }) => (
  <div className={`${pixelTitle.variable} ${pixelText.variable} ecran-fond min-h-screen text-px-texte font-retro flex flex-col`}>
    {children}
  </div>
);

export default EcranLayout;
