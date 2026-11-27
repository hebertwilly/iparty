import { getFirestore, connectFirestoreEmulator } from "firebase/firestore";
import app, { emulated } from "./app";
export { auth } from "./auth";
export const db = getFirestore(app);
if (emulated) {
  connectFirestoreEmulator(db, "127.0.0.1", 8080);
}
export default app;
