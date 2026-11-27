import { createServer } from "vite";
process.env.VITE_USE_EMULATORS = "true";
process.env.VITE_EMULATOR_REAL_MEDIA = "false";
const server = await createServer({ mode: "emulator", server: {host:"127.0.0.1"} });
await server.listen(); server.printUrls();
