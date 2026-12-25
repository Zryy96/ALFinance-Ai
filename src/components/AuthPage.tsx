import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../contexts/AuthContext';
import { LogIn, UserPlus, Lock, Mail, User, TrendingUp, Chrome, ArrowLeft, ArrowRight } from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function AuthPage({ onBack }: { onBack: () => void }) {
  const { loginWithGoogle, loginWithEmail, registerWithEmail } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [username, setUsername] = useState('');

  // Bot Verification (Math Quiz Challenge)
  const [captchaQuestion, setCaptchaQuestion] = useState('');
  const [captchaAnswer, setCaptchaAnswer] = useState<number | null>(null);
  const [userCaptchaResponse, setUserCaptchaResponse] = useState('');

  const generateCaptcha = () => {
    const operations = ['+', '-'];
    const op = operations[Math.floor(Math.random() * operations.length)];
    let num1 = 0;
    let num2 = 0;
    let answer = 0;

    if (op === '+') {
      num1 = Math.floor(Math.random() * 9) + 2; // 2 - 10
      num2 = Math.floor(Math.random() * 9) + 2; // 2 - 10
      answer = num1 + num2;
    } else {
      num1 = Math.floor(Math.random() * 10) + 10; // 10 - 20
      num2 = Math.floor(Math.random() * 8) + 2; // 2 - 9
      answer = num1 - num2;
    }

    setCaptchaQuestion(`${num1} ${op} ${num2} = ?`);
    setCaptchaAnswer(answer);
    setUserCaptchaResponse('');
  };

  React.useEffect(() => {
    if (!isLogin) {
      generateCaptcha();
    }
  }, [isLogin]);

  const resetForm = () => {
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setUsername('');
    setUserCaptchaResponse('');
    if (!isLogin) {
      generateCaptcha();
    }
  };

  const toggleMode = () => {
    setIsLogin(!isLogin);
    resetForm();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isLogin) {
        if (!email || !password) {
          toast.error('Harap isi email dan password.');
          setLoading(false);
          return;
        }
        await loginWithEmail(email, password);
      } else {
        if (!username || !email || !password || !confirmPassword) {
          toast.error('Harap isi semua kolom.');
          setLoading(false);
          return;
        }
        if (password !== confirmPassword) {
          toast.error('Password tidak cocok.');
          setLoading(false);
          return;
        }
        if (password.length < 6) {
          toast.error('Password minimal 6 karakter.');
          setLoading(false);
          return;
        }

        // Validate Captcha
        if (parseInt(userCaptchaResponse) !== captchaAnswer) {
          toast.error('Jawaban verifikasi bot salah. Silakan coba lagi.');
          generateCaptcha();
          setLoading(false);
          return;
        }

        await registerWithEmail(username, email, password);
      }
    } catch (error) {
      // Errors are handled in the context, but we catch to stop loading state
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
    try {
      setLoading(true);
      await loginWithGoogle();
    } catch {
      // Handled in context
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 selection:bg-indigo-100 selection:text-indigo-900 overflow-hidden relative">
      
      {/* Abstract Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] rounded-full bg-indigo-100/40 blur-3xl" />
        <div className="absolute top-[60%] -right-[10%] w-[40%] h-[50%] rounded-full bg-purple-100/40 blur-3xl" />
      </div>

      <div className="w-full max-w-5xl bg-white rounded-3xl shadow-2xl flex flex-col md:flex-row overflow-hidden relative z-10 border border-slate-100/80">
        
        {/* Left Side: Branding & Info */}
        <div className="hidden md:flex md:w-5/12 bg-indigo-600 p-10 flex-col justify-between text-white relative overflow-hidden">
          <div className="absolute inset-0 bg-indigo-700/20 bg-[radial-gradient(ellipse_at_bottom,_var(--tw-gradient-stops))] from-indigo-500/50 via-transparent to-transparent pointer-events-none" />
          
          <div className="relative z-10">
            <div className="flex justify-between items-start">
              <button 
                onClick={onBack}
                className="inline-flex items-center gap-2 text-indigo-100 hover:text-white transition-colors text-sm font-semibold mb-12 bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-full"
              >
                <ArrowLeft className="w-4 h-4" /> Kembali
              </button>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-indigo-600" />
              </div>
              <span className="text-2xl font-black tracking-tight">Alfinance</span>
            </div>

            <div className="mt-20 space-y-6">
              <h2 className="text-3xl font-extrabold leading-tight">
                {isLogin ? "Selamat datang kembali!" : "Mulai perjalanan finansial Anda."}
              </h2>
              <p className="text-indigo-100/90 leading-relaxed text-sm">
                {isLogin 
                  ? "Sistem siap membantu Anda melanjutkan analisa keuangan dari layar terakhir Anda tinggalkan."
                  : "Bergabung bersama kami dan temukan cara mengelola keuangan yang cerdas dengan bantuan AI."}
              </p>
            </div>
          </div>

          <div className="relative z-10 mt-20 p-5 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20">
            <p className="italic text-sm text-indigo-50 font-medium">
              "Satu-satunya perbedaan antara orang kaya dan miskin adalah cara mereka menggunakan waktu dan mengatur uang mereka."
            </p>
          </div>
        </div>

        {/* Right Side: Form */}
        <div className="w-full md:w-7/12 p-8 sm:p-12 lg:p-16 flex flex-col justify-center relative bg-white">
          <div className="md:hidden flex justify-between items-center mb-8">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-4 h-4 text-white" />
              </div>
              <span className="font-extrabold text-indigo-900 tracking-tight text-xl">Alfinance</span>
            </div>
            <button 
              onClick={onBack}
              className="text-slate-400 hover:text-slate-600 p-2 rounded-full hover:bg-slate-50 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          </div>

          <div className="max-w-md w-full mx-auto">
            <AnimatePresence mode="wait">
              <motion.div
                key={isLogin ? 'login' : 'register'}
                initial={{ opacity: 0, x: isLogin ? -20 : 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: isLogin ? 20 : -20 }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
              >
                <div className="mb-8">
                  <h3 className="text-2xl font-black text-slate-900 mb-2">
                    {isLogin ? 'Masuk ke Akun' : 'Buat Akun Baru'}
                  </h3>
                  <p className="text-slate-500 text-sm">
                    {isLogin ? 'Silakan isi detail Anda untuk melanjutkan.' : 'Daftar sekarang untuk akses penuh gratis.'}
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  
                  {!isLogin && (
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wide">Username</label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                          <User className="w-4 h-4 text-slate-400" />
                        </div>
                        <input
                          type="text"
                          value={username}
                          onChange={(e) => setUsername(e.target.value)}
                          className="w-full pl-10 pr-4 py-3 bg-slate-50/50 border border-slate-200 text-sm rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-400 font-medium text-slate-900"
                          placeholder="username"
                          required={!isLogin}
                        />
                      </div>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wide">Email</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                        <Mail className="w-4 h-4 text-slate-400" />
                      </div>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 bg-slate-50/50 border border-slate-200 text-sm rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-400 font-medium text-slate-900"
                        placeholder="nama@email.com"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wide">Password</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                        <Lock className="w-4 h-4 text-slate-400" />
                      </div>
                      <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 bg-slate-50/50 border border-slate-200 text-sm rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-400 font-medium text-slate-900 pointer-events-auto"
                        placeholder="••••••••"
                        required
                        minLength={6}
                      />
                    </div>
                  </div>

                  {!isLogin && (
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wide">Konfirmasi Password</label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                          <Lock className="w-4 h-4 text-slate-400" />
                        </div>
                        <input
                          type="password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          className="w-full pl-10 pr-4 py-3 bg-slate-50/50 border border-slate-200 text-sm rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-400 font-medium text-slate-900 cursor-text"
                          placeholder="••••••••"
                          required={!isLogin}
                          minLength={6}
                        />
                      </div>
                    </div>
                  )}

                  {!isLogin && (
                    <div className="space-y-2.5 p-4 bg-indigo-50/40 rounded-2xl border border-indigo-100/60 mt-3 animate-in fade-in slide-in-from-bottom-2 duration-300">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold text-indigo-950 uppercase tracking-wide flex items-center gap-1.5">
                          <span className="flex h-2 w-2 rounded-full bg-indigo-600 animate-pulse" />
                          Verifikasi Keamanan
                        </label>
                        <button
                          type="button"
                          onClick={generateCaptcha}
                          className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 transition-colors"
                        >
                          Ganti Soal
                        </button>
                      </div>
                      <p className="text-slate-500 text-xs leading-relaxed">
                        Selesaikan persamaan matematika di bawah untuk mendeteksi bot:
                      </p>
                      
                      <div className="grid grid-cols-2 gap-3 items-center mt-2">
                        <div className="bg-white border border-indigo-100/80 px-4 py-2.5 rounded-xl text-center select-none shadow-sm flex items-center justify-center gap-2">
                          <span className="font-mono font-bold text-indigo-700 tracking-wide text-sm">{captchaQuestion}</span>
                        </div>
                        
                        <div className="relative">
                          <input
                            type="number"
                            value={userCaptchaResponse}
                            onChange={(e) => setUserCaptchaResponse(e.target.value)}
                            className="w-full px-4 py-2.5 bg-white border border-slate-200 text-sm rounded-xl text-center focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all font-bold text-slate-900 placeholder:text-slate-300"
                            placeholder="Jawaban"
                            required={!isLogin}
                          />
                          {parseInt(userCaptchaResponse) === captchaAnswer && (
                            <div className="absolute right-3 top-1/2 -translate-y-1/2 bg-emerald-500 text-white rounded-full p-0.5 shadow-sm animate-in zoom-in">
                              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                              </svg>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="pt-4">
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full py-3.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-sm transition-all shadow-md shadow-indigo-200 active:scale-[0.98] disabled:opacity-70 disabled:active:scale-100 flex items-center justify-center gap-2 group"
                    >
                      {loading ? (
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        <>
                          {isLogin ? <LogIn className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
                          {isLogin ? 'Masuk' : 'Daftar Sekarang'}
                          {!isLogin && <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />}
                        </>
                      )}
                    </button>
                  </div>
                </form>

                <div className="my-6 relative flex items-center">
                  <div className="flex-grow border-t border-slate-200"></div>
                  <span className="flex-shrink-0 mx-4 text-slate-400 text-xs font-bold uppercase tracking-wider">ATAU</span>
                  <div className="flex-grow border-t border-slate-200"></div>
                </div>

                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={handleGoogleAuth}
                    disabled={loading}
                    className="w-full py-3 px-4 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold rounded-xl text-sm transition-all active:scale-[0.98] disabled:opacity-70 flex items-center justify-center gap-2.5"
                  >
                    <svg className="w-5 h-5" viewBox="0 0 24 24">
                      <path
                        fill="#4285F4"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                      />
                    </svg>
                    Lanjutkan dengan Google
                  </button>
                </div>

                <div className="mt-8 text-center">
                  <p className="text-sm font-medium text-slate-500">
                    {isLogin ? "Belum punya akun?" : "Sudah memiliki akun?"}
                    <button
                      type="button"
                      onClick={toggleMode}
                      className="ml-1.5 text-indigo-600 hover:text-indigo-700 font-bold hover:underline transition-all"
                    >
                      {isLogin ? "Daftar sekarang" : "Masuk di sini"}
                    </button>
                  </p>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
