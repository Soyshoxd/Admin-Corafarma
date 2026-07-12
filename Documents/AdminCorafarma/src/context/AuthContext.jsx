import { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "../firebase/firebase-server";
import { doc, getDoc, collection, query, where, getDocs, } from "firebase/firestore";
import { db } from "../firebase/firebase-server";
const AuthContext = createContext();


export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);




  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setLoading(true);

      try {
        if (!currentUser) {
          setUser(null);
          setUserData(null);
          return;
        }

        setUser(currentUser);

        const q = query(
          collection(db, "user-admin"),
          where("uid", "==", currentUser.uid)
        );

        const snapshot = await getDocs(q);

        setUserData(
          snapshot.empty ? null : snapshot.docs[0].data()
        );

      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    });

    return unsubscribe;
  }, []);

  const logout = async () => {
    await signOut(auth);
    localStorage.removeItem("userData");
    setUser(null);
    setUserData(null);
  };

  return (
    <AuthContext.Provider value={{ user, userData, loading, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);