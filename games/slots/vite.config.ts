import { federation } from "@module-federation/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const PORT = 5174;
const ORIGIN = `http://localhost:${PORT}`;

// Remote "slots": expõe ./Game segundo o contrato @casino/game-contract.
export default defineConfig({
  base: `${ORIGIN}/`,
  server: { port: PORT, strictPort: true, origin: ORIGIN, cors: true },
  preview: { port: PORT, strictPort: true, cors: true },
  plugins: [
    federation({
      name: "slots",
      filename: "remoteEntry.js",
      exposes: {
        "./Game": "./src/Game.tsx",
      },
      shared: {
        react: { singleton: true },
        "react-dom": { singleton: true },
      },
      dts: false,
    }),
    react(),
  ],
  build: { target: "chrome89" },
});