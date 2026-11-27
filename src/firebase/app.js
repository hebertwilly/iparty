import { initializeApp } from "firebase/app";
export const emulated = import.meta.env.DEV && import.meta.env.VITE_USE_EMULATORS === "true";
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

if (emulated) {
  Object.assign(firebaseConfig, { apiKey: "demo-api-key", authDomain: "demo-iparty-rules.firebaseapp.com", projectId: "demo-iparty-rules", appId: "demo-iparty" });
}
const app = initializeApp(firebaseConfig);

export default app;
