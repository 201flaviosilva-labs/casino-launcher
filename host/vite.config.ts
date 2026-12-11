import { federation } from "@module-federation/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// 127.0.0.1 explícito: nesta máquina o loopback IPv6 (::1, para onde "localhost" resolve) não responde.
const HOST = "127.0.0.1";
const PORT = 5173;

// Host (shell) do launcher. Os remotes (jogos) são registados em runtime
// a partir de src/games/registry.ts, por isso a lista estática fica vazia.
export default defineConfig({
  server: { host: HOST, port: PORT, strictPort: true },
  preview: { host: HOST, port: PORT, strictPort: true },
  plugins: [
    federation({
      name: "casino_launcher",
      remotes: {},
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