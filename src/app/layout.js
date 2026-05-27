import { GameProvider } from "./game/context/GameContext";
import "./globals.css";

export const metadata = {
  title: "FruityFix",
  description: "Jeu de plateau sur la culture numérique",
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <body className="antialiased">
        <GameProvider>{children}</GameProvider>
      </body>
    </html>
  );
}
