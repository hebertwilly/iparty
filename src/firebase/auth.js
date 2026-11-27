import { getAuth, connectAuthEmulator } from "firebase/auth";
import app, { emulated } from "./app";
export const auth = getAuth(app);
if (emulated) connectAuthEmulator(auth, "http://127.0.0.1:9099");
