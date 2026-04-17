import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
  User, 
  onAuthStateChanged, 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut,
  signInAnonymously 
} from 'firebase/auth';
import { auth } from '@/lib/firebase';

interface AuthContextType {
  user: User | (Partial<User> & { displayName: string, isEmployee?: boolean }) | null;
  loading: boolean;
  login: () => Promise<void>;
  loginAsEmployee: (name: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<(User | (Partial<User> & { displayName: string, isEmployee?: boolean })) | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Listen to Firebase auth changes
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      const savedSession = localStorage.getItem('employee_session');
      
      if (savedSession) {
        // If we have an employee session, prioritize it BUT ensure they are signed in anonymously
        const employeeData = JSON.parse(savedSession);
        if (!firebaseUser) {
          // If we have data but no firebase user, we need to re-auth anonymously
          signInAnonymously(auth).catch(err => console.error("Auto anonymous sign in failed", err));
        }
        setUser(employeeData);
      } else {
        // Regular Firebase user (Google login or null)
        setUser(firebaseUser);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = async () => {
    const provider = new GoogleAuthProvider();
    try {
      localStorage.removeItem('employee_session'); // Clear employee session if logging in with Google
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Login failed:", error);
    }
  };

  const loginAsEmployee = async (name: string, password: string): Promise<boolean> => {
    // Normalizing name: trim spaces and reduce internal multiple spaces to one
    const normalizedName = name.trim().toLowerCase().replace(/\s+/g, ' ');
    
    // Hardcoded logic for Sydney as requested
    if ((normalizedName === 'sydney' || normalizedName === 'sydney tadeu caiaffa') && password === '1966') {
      try {
        // Sign in anonymously to get Firestore permissions
        const cred = await signInAnonymously(auth);
        
        const employeeUser = {
          uid: cred.user.uid, // Use the real Firebase UID
          displayName: 'Sydney Tadeu Caiaffa',
          email: 'sydney@autec.com',
          isEmployee: true
        };
        
        setUser(employeeUser);
        localStorage.setItem('employee_session', JSON.stringify(employeeUser));
        return true;
      } catch (err) {
        console.error("Employee anonymous auth failed", err);
        return false;
      }
    }
    return false;
  };

  const logout = async () => {
    try {
      localStorage.removeItem('employee_session');
      await signOut(auth);
      setUser(null);
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, loginAsEmployee, logout }}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
