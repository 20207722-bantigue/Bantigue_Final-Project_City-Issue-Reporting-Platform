import { createContext, useContext, useEffect, useState } from "react";
import type { User } from "../types";
import { loadUser, saveUser } from "../utils/storage";

interface AuthContextType {
  user: User | null;
  login: (username: string, role: "admin" | "user") => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export const AuthProvider = ({ children }: any) => {
  const [user, setUser] = useState<User | null>(null);

  // LOAD USER (on refresh)
  useEffect(() => {
    setUser(loadUser());
  }, []);

  // SAVE USER
  useEffect(() => {
    saveUser(user);
  }, [user]);

  const login = (username: string, role: "admin" | "user") => {
    setUser({ username, role });
  }; 

  const logout = () => setUser(null);

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);