import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, onAuthStateChanged, GoogleAuthProvider, signInWithPopup, signOut, createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile, signInAnonymously } from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp, collection, query, where, getDocs } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/error';
import { ensureInitialCategories } from '../lib/db';
import { toast } from 'react-hot-toast';
import { LogOut } from 'lucide-react';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  loginWithGoogle: () => Promise<void>;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (username: string, email: string, password: string) => Promise<void>;
  loginAsDemo: () => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  loginWithGoogle: async () => {},
  loginWithEmail: async () => {},
  registerWithEmail: async () => {},
  loginAsDemo: async () => {},
  logout: async () => {},
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const initialLoad = React.useRef(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (initialLoad.current && currentUser && currentUser.isAnonymous) {
        await signOut(auth);
        setUser(null);
        initialLoad.current = false;
        setLoading(false);
        return;
      }
      
      if (initialLoad.current) {
        initialLoad.current = false;
      }

      if (currentUser) {
        // Ensure user document exists
        try {
          const userRef = doc(db, 'users', currentUser.uid);
          const docSnap = await getDoc(userRef);
          
          if (!docSnap.exists()) {
            await setDoc(userRef, {
              email: currentUser.email || `demo_${currentUser.uid}@alfinance.com`,
              username: currentUser.isAnonymous ? 'Demo User' : (currentUser.displayName || 'Kawan'),
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
          
          await ensureInitialCategories(currentUser.uid);

          if (!docSnap.exists()) {
            // Only toast if it's not the initial reload mount but an active login session
            toast.success(`Selamat datang di Alfinance! Senang Anda bergabung dengan kami, ${currentUser.displayName || 'Kawan'}.`, {
              duration: 5000,
              icon: '🎉',
            });
          } else {
            // It's an existing user.
            // Let's only toast if it's the result of an explicit sign in.
            // On hard refresh, we don't necessarily want to toast every time, 
            // but we'll manage that by not toasting during initialLoad, except we need 
            // a way to distinguish manual login vs refresh.
            // We can handle manual login toast inside loginWithGoogle.
          }
        } catch (error) {
           console.error("Firebase auth logic error", error);
        }
      }
      setUser(currentUser);
      setLoading(false);
      initialLoad.current = false;
    });

    return () => unsubscribe();
  }, []);

  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const loginAsDemo = async () => {
    try {
      // Clear any previous demo data from session storage to ensure fresh state
      Object.keys(sessionStorage).forEach(key => {
        if (key.startsWith('demo_') || key === 'demoChatCount') {
          sessionStorage.removeItem(key);
        }
      });
      
      await signInAnonymously(auth);
      // Wait for onAuthStateChanged to do the setup
    } catch (error: any) {
      console.error('Error signing in anonymously', error);
      if (error.code === 'auth/operation-not-allowed') {
        toast.error('Gagal masuk mode demo: Anonymous Auth belum diaktifkan di Firebase Console.');
      } else if (error.code === 'auth/admin-restricted-operation') {
        toast.error('Gagal masuk Demo: Buka Auth > Settings > User actions, aktifkan "Enable create (sign-up)"');
      } else {
        toast.error('Gagal masuk mode demo: ' + error.message);
      }
    }
  };

  const loginWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const isNewUser = getDoc(doc(db, 'users', result.user.uid)).then(docSnap => !docSnap.exists());
      
      // The onAuthStateChanged listener will handle the new user creation if needed.
      // We will show a toast here for returning users specifically.
      if (!(await isNewUser)) {
        toast.success(`Selamat datang kembali, ${result.user.displayName || 'Kawan'}!`, {
          icon: '👋',
        });
      }
    } catch (error: any) {
      if (error.code === 'auth/cancelled-popup-request' || error.code === 'auth/popup-closed-by-user') {
        console.log('Login cancelled by user.');
        return;
      }
      console.error('Error signing in with Google', error);
      toast.error('Gagal login: ' + error.message);
    }
  };

  const loginWithEmail = async (email: string, password: string) => {
    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      toast.success(`Selamat datang kembali, ${result.user.displayName || 'Kawan'}!`, {
        icon: '👋',
      });
    } catch (error: any) {
      if (error.code === 'auth/invalid-credential') {
        toast.error('Gagal masuk: Email atau password salah.');
      } else if (error.code === 'auth/operation-not-allowed') {
        toast.error('Gagal masuk: Provider Email/Password belum diaktifkan di Firebase Console.');
      } else {
        console.error('Error signing in with Email', error);
        toast.error('Gagal masuk: Email atau password salah.');
      }
      throw error;
    }
  };

  const registerWithEmail = async (username: string, email: string, password: string) => {
    try {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      
      // Update profile
      await updateProfile(result.user, {
        displayName: username
      });

      const userRef = doc(db, 'users', result.user.uid);
      await setDoc(userRef, {
        email: result.user.email,
        username: username,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

    } catch (error: any) {
      if (error.code === 'auth/email-already-in-use') {
        toast.error('Email sudah terdaftar. Silakan login.');
      } else if (error.code === 'auth/operation-not-allowed') {
        toast.error('Gagal daftar: Provider Email/Password belum diaktifkan di Firebase Console.');
      } else {
        console.error('Error registering with Email', error);
        toast.error('Gagal daftar: ' + error.message);
      }
      throw error;
    }
  };

  const triggerLogout = () => {
    setShowLogoutConfirm(true);
  };

  const executeLogout = async () => {
    setShowLogoutConfirm(false);
    await signOut(auth);
    toast('Sampai jumpa kembali!', { icon: '👋' });
  };

  return (
    <AuthContext.Provider value={{ user, loading, loginWithGoogle, loginWithEmail, registerWithEmail, loginAsDemo, logout: triggerLogout }}>
      {!loading ? (
        <>
          {children}
          
          {/* Custom Beautiful Modal for Logout Confirmation */}
          {showLogoutConfirm && (
            <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-[4px] z-[9999] flex items-center justify-center p-4">
              <div 
                className="bg-white rounded-3xl p-6 md:p-8 max-w-sm w-full shadow-[0_25px_60px_-15px_rgba(0,0,0,0.15)] border border-slate-100/80 animate-in fade-in zoom-in-95 duration-200 text-center"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="w-14 h-14 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-inner">
                  <LogOut className="w-7 h-7" />
                </div>
                
                <h3 className="text-lg md:text-xl font-bold text-slate-900 tracking-tight">Konfirmasi Keluar</h3>
                <p className="text-slate-500 text-sm mt-2 leading-relaxed">
                  Apakah Anda yakin ingin keluar dari akun <span className="font-semibold text-slate-800">{user?.displayName || 'Alfinance'}</span>? Anda perlu masuk kembali untuk mengakses data keuangan Anda.
                </p>
                
                <div className="flex gap-3 w-full mt-7">
                  <button
                    onClick={() => setShowLogoutConfirm(false)}
                    className="flex-1 py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-2xl text-sm transition-all active:scale-95 focus:outline-none focus:ring-2 focus:ring-slate-200"
                  >
                    Batal
                  </button>
                  <button
                    onClick={executeLogout}
                    className="flex-1 py-3 px-4 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-2xl text-sm transition-all active:scale-[0.98] shadow-lg shadow-rose-200 focus:outline-none focus:ring-2 focus:ring-rose-500/50"
                  >
                    Keluar
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="flex h-screen w-full items-center justify-center bg-slate-50">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        </div>
      )}
    </AuthContext.Provider>
  );
};

