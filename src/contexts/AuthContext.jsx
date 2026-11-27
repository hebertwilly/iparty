import { useEffect, useRef, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../firebase/auth";
import { AuthContext } from "./authContext";
import { logout as logoutService } from "../services/auth/authService";

class ProfileModuleError extends Error {}

async function getUserById(uid) {
  const service = await import("../services/users/userService").catch(cause => {
    throw new ProfileModuleError("Falha ao carregar o módulo de perfil.", { cause });
  });
  return service.getUserById(uid);
}

export function AuthProvider({ children }) {
  const generation = useRef(0);
  const [session, setSession] = useState({ authUser: null, userData: null, loadingAuth: true });
  const refreshUser = async () => {
    const current = ++generation.current;
    const user = auth.currentUser;
    if (!user) return;
    const profile = await getUserById(user.uid);
    if (auth.currentUser?.uid !== user.uid || current !== generation.current) return;
    setSession({ authUser: { uid: user.uid, email: user.email, emailVerified: user.emailVerified }, userData: profile, loadingAuth: false });
  };
  useEffect(() => {
    let active = true;
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      const current = ++generation.current;
      if (!user) {
        setSession({ authUser: null, userData: null, loadingAuth: false });
        return;
      }
      setSession({ authUser: null, userData: null, loadingAuth: true });
      try {
        const profile = await getUserById(user.uid);
        if (active && current === generation.current && auth.currentUser?.uid === user.uid) {
          setSession({ authUser: { uid: user.uid, email: user.email, emailVerified: user.emailVerified }, userData: profile, loadingAuth: false });
        }
      } catch (error) {
        const profileModuleUnavailable = error instanceof ProfileModuleError;
        console.error("Erro ao carregar perfil autenticado:", error.code || error.name);
        if (active && current === generation.current) {
          setSession({ authUser: null, userData: null, loadingAuth: false, profileModuleUnavailable });
        }
      }
    });
    return () => { active = false; generation.current += 1; unsubscribe(); };
  }, []);
  const logout = async () => {
    await logoutService();
    setSession({ authUser: null, userData: null, loadingAuth: false });
  };
  return <AuthContext.Provider value={{ ...session, isAuthenticated: !!session.authUser, role: session.userData?.role || null, logout, refreshUser }}>{children}</AuthContext.Provider>;
}
