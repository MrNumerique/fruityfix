import { GameProvider } from "./game/context/GameContext";
import "./globals.css";

export const metadata = {
  title: "Antre en ligne",
  description: "Jeu de plateau sur la culture numérique",
  icons: { icon: "/favicon.svg" },
};

const RootLayout = ({ children }) => {
  return (
    <html lang="fr">
      <body className="antialiased">
        <GameProvider>{children}</GameProvider>
      </body>
    </html>
  );
};

export default RootLayout;
