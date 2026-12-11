import { federation } from "@module-federation/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// 127.0.0.1 explícito: nesta máquina o loopback IPv6 (::1, para onde "localhost" resolve) não responde.
const HOST = "127.0.0.1";
const PORT = 5178;
const ORIGIN = `http://${HOST}:${PORT}`;

// Remote "dice" (Role the Dice): expõe ./Game segundo o contrato @casino/game-contract.
export default defineConfig({
  // Em produção (npm run build:deploy) o base vem de PUBLIC_BASE, ex.: "/games/slots/".
  base: process.env.PUBLIC_BASE ?? `${ORIGIN}/`,
  server: { host: HOST, port: PORT, strictPort: true, origin: ORIGIN, cors: true },
  preview: { host: HOST, port: PORT, strictPort: true, cors: true },
  plugins: [
    federation({
      name: "dice",
      filename: "remoteEntry.js",
      exposes: {
        "./Game": "./src/Game.tsx",
      },
      shared: {
        react: { singleton: true },
        "react-dom": { singleton: true },
        "styled-components": { singleton: true },
      },
      dts: false,
    }),
    react(),
  ],
  build: { target: "chrome89" },
});