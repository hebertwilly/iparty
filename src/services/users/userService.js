import { doc, setDoc, serverTimestamp, getDoc } from "firebase/firestore";
import { db } from "../../firebase/config";

export const createClientUser = async ({
  uid,
  fullName,
  phone = "",
  email,
}) => {
  const userRef = doc(db, "users", uid);

  await setDoc(userRef, {
    uid,
    role: "client",
    fullName,
    phone,
    email,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
};

export const getUserById = async (uid) => {
  const userRef = doc(db, "users", uid);

  const userSnapshot = await getDoc(userRef);

  if (!userSnapshot.exists()) {
    return null;
  }

  return userSnapshot.data();
};