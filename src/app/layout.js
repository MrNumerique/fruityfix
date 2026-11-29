import localFont from "next/font/local";
import { GameProvider } from "./game/context/GameContext";
import "./globals.css";

const pixelTitle = localFont({ src: "../fonts/PressStart2P.woff2", variable: "--font-pixel-title", display: "block" });
const pixelText = localFont({ src: "../fonts/VT323.woff2", variable: "--font-pixel-text", display: "block" });

export const metadata = {
  title: "Antre en ligne",
  description: "Jeu de plateau sur la culture numérique",
  icons: { icon: "/favicon.svg" },
};

const RootLayout = ({ children }) => {
  return (
    <html lang="fr" className={`${pixelTitle.variable} ${pixelText.variable}`}>
      <body className="antialiased fond-grotte text-px-texte font-retro">
        <GameProvider>{children}</GameProvider>
      </body>
    </html>
  );
};

export default RootLayout;
