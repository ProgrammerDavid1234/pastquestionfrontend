
import { createContext, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "@/api/client";

interface User {
  id: string;
  email: string;
  user_metadata: {
    role?: "student" | "teacher";
    full_name?: string;
  };
}

interface AuthContextType {
  user: User | null;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, role: "student" | "teacher", fullName: string) => Promise<void>;
  signOut: () => Promise<void>;
  forgotPassword: (email: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("auth_token");
    const storedUser = localStorage.getItem("user_data");

    if (token && storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
      } catch (e) {
        console.error("Failed to parse user data", e);
        localStorage.removeItem("auth_token");
        localStorage.removeItem("user_data");
      }
    }
    setLoading(false);
  }, []);

  const signIn = async (email: string, password: string) => {
    try {
      const response = await api.post('/api/auth/login', { email, password });
      // Assuming API returns { token: string, user: { id, email, name, role } }
      const { token, user: apiUser } = response.data;

      const mappedUser: User = {
        id: apiUser.id,
        email: apiUser.email,
        user_metadata: {
          role: apiUser.role as "student" | "teacher",
          full_name: apiUser.name
        }
      };

      localStorage.setItem("auth_token", token);
      localStorage.setItem("user_data", JSON.stringify(mappedUser));
      setUser(mappedUser);
    } catch (error) {
      console.error("Login failed", error);
      throw error;
    }
  };

  const signUp = async (email: string, password: string, role: "student" | "teacher", fullName: string) => {
    try {
      await api.post('/api/auth/register', {
        email,
        password,
        role,
        name: fullName
      });
    } catch (error) {
      console.error("Registration failed", error);
      throw error;
    }
  };

  const signOut = async () => {
    try {
      await api.post('/api/auth/logout');
    } catch (error) {
      console.error("Logout error", error);
    } finally {
      localStorage.removeItem("auth_token");
      localStorage.removeItem("user_data");
      setUser(null);
      navigate('/');
    }
  };

  const forgotPassword = async (email: string) => {
    try {
      await api.post('/api/auth/forgot-password', { email });
    } catch (error) {
      console.error("Forgot password error", error);
      throw error;
    }
  }

  return (
    <AuthContext.Provider value={{ user, signIn, signUp, signOut, forgotPassword }}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
