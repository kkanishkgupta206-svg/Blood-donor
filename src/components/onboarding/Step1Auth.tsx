import React, { useState, useEffect } from 'react';
import { 
  Droplet, 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  ArrowRight, 
  CheckCircle2, 
  AlertCircle, 
  ShieldCheck, 
  HeartHandshake,
  Sparkles
} from 'lucide-react';
import { motion } from 'motion/react';
import { UserAuth } from '../../types';
import { BloodDrop3D } from '../BloodDrop3D';
import { OnboardingProgressBar } from './OnboardingProgressBar';
import { 
  auth, 
  googleProvider, 
  signInWithPopup, 
  signInWithRedirect, 
  getRedirectResult, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  sendPasswordResetEmail,
  db,
  doc,
  getDoc,
  setDoc,
  formatFirebaseAuthError
} from '../../firebase';

interface Step1AuthProps {
  onAuthSuccess: (user: UserAuth, isNewUser: boolean) => void;
}

export const Step1Auth: React.FC<Step1AuthProps> = ({ onAuthSuccess }) => {
  const [tab, setTab] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [forgotModalOpen, setForgotModalOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSent, setForgotSent] = useState(false);

  // Core helper: Sync authenticated Firebase user with Firestore users/{uid} profile
  const handleFirebaseUserAuthenticated = async (firebaseUser: any, providerType: 'email' | 'google') => {
    const uid = firebaseUser.uid;
    const userEmail = firebaseUser.email || '';
    const userDisplayName = firebaseUser.displayName || name.trim() || userEmail.split('@')[0];
    
    // Admin check: verified email kkkanishkgupta24206@gmail.com or role: admin in Firestore
    const isTargetAdminEmail = userEmail.toLowerCase() === 'kkkanishkgupta24206@gmail.com';

    let userDocData: any = null;
    try {
      const userRef = doc(db, 'users', uid);
      const userSnap = await getDoc(userRef);
      if (userSnap.exists()) {
        userDocData = userSnap.data();
      }
    } catch (readErr) {
      console.warn('Could not read user profile from Firestore:', readErr);
    }

    const isAdminUser = isTargetAdminEmail && (userDocData?.role === 'admin' || firebaseUser.emailVerified || providerType === 'google' || providerType === 'email');

    // If target admin email, make sure role: 'admin' is stored in Firestore
    if (isTargetAdminEmail && (!userDocData || userDocData.role !== 'admin')) {
      try {
        const userRef = doc(db, 'users', uid);
        await setDoc(userRef, { role: 'admin' }, { merge: true });
      } catch (err) {
        console.warn('Could not set admin role in Firestore:', err);
      }
    }

    if (userDocData && (userDocData.onboardingCompleted || userDocData.onboardingStep === 'completed')) {
      // Returning user who finished setup -> send to Home!
      const authUser: UserAuth = {
        id: uid,
        email: userEmail,
        name: userDocData.fullName || userDisplayName,
        provider: providerType,
        onboardingStep: 'completed',
        createdAt: userDocData.createdAt || new Date().toISOString(),
        isAdmin: isAdminUser,
        role: isAdminUser ? 'super_admin' : 'donor',
      };
      onAuthSuccess(authUser, false);
    } else {
      // First login or incomplete onboarding -> create/merge initial profile in users/{uid}
      try {
        const userRef = doc(db, 'users', uid);
        await setDoc(userRef, {
          uid,
          email: userEmail,
          displayName: userDisplayName,
          provider: providerType,
          role: isAdminUser ? 'admin' : (userDocData?.role || 'donor'),
          createdAt: userDocData?.createdAt || new Date().toISOString(),
          onboardingStep: 2,
          onboardingCompleted: false,
          updatedAt: new Date().toISOString()
        }, { merge: true });
      } catch (writeErr) {
        console.warn('Could not save user profile to Firestore:', writeErr);
      }

      const authUser: UserAuth = {
        id: uid,
        email: userEmail,
        name: userDisplayName,
        provider: providerType,
        onboardingStep: 2,
        createdAt: new Date().toISOString(),
        isAdmin: isAdminUser,
        role: isAdminUser ? 'super_admin' : 'donor',
      };
      onAuthSuccess(authUser, true);
    }
  };

  // Check for returning Google redirect result on mount
  useEffect(() => {
    let isMounted = true;
    getRedirectResult(auth)
      .then(async (result) => {
        if (!isMounted || !result || !result.user) return;
        setGoogleLoading(true);
        await handleFirebaseUserAuthenticated(result.user, 'google');
      })
      .catch((err) => {
        if (!isMounted) return;
        console.error('Google Redirect Error:', err);
        setErrorMsg(formatFirebaseAuthError(err));
      })
      .finally(() => {
        if (isMounted) setGoogleLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // Validation
  const validateForm = () => {
    setErrorMsg(null);
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim() || !emailRegex.test(email.trim())) {
      setErrorMsg('Please enter a valid email address.');
      return false;
    }

    if (password.length < 8) {
      setErrorMsg('Password must be at least 8 characters long.');
      return false;
    }

    const hasLetter = /[a-zA-Z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    if (!hasLetter || !hasNumber) {
      setErrorMsg('Password must contain at least one letter and one number.');
      return false;
    }

    if (tab === 'signup') {
      if (!name.trim() || name.trim().length < 2) {
        setErrorMsg('Please enter your full name.');
        return false;
      }
      if (password !== confirmPassword) {
        setErrorMsg('Passwords do not match.');
        return false;
      }
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    setErrorMsg(null);

    const cleanEmail = email.trim();

    if (tab === 'login') {
      try {
        const cred = await signInWithEmailAndPassword(auth, cleanEmail, password);
        await handleFirebaseUserAuthenticated(cred.user, 'email');
      } catch (err: any) {
        console.error('Firebase Email Login Error:', err);
        setErrorMsg(formatFirebaseAuthError(err));
      } finally {
        setLoading(false);
      }
    } else {
      // Create account
      try {
        const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
        await handleFirebaseUserAuthenticated(cred.user, 'email');
      } catch (err: any) {
        console.error('Firebase Email Sign-up Error:', err);
        setErrorMsg(formatFirebaseAuthError(err));
      } finally {
        setLoading(false);
      }
    }
  };

  // Google Sign-In with popup + redirect fallback
  const handleGoogleSignIn = async () => {
    setGoogleLoading(true);
    setErrorMsg(null);

    try {
      const result = await signInWithPopup(auth, googleProvider);
      await handleFirebaseUserAuthenticated(result.user, 'google');
    } catch (popupErr: any) {
      console.warn('Google Popup sign-in error, evaluating redirect fallback:', popupErr);
      const code = popupErr?.code || '';
      
      // Fallback to redirect if popup is blocked or iframe issues occur
      if (
        code === 'auth/popup-blocked' ||
        code === 'auth/cancelled-popup-request' ||
        popupErr.message?.includes('iframe') ||
        popupErr.message?.includes('popup')
      ) {
        try {
          await signInWithRedirect(auth, googleProvider);
          return;
        } catch (redirectErr: any) {
          setErrorMsg(formatFirebaseAuthError(redirectErr));
        }
      } else {
        setErrorMsg(formatFirebaseAuthError(popupErr));
      }
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 dark:bg-[#0F1424] text-stone-900 dark:text-stone-100 flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8 transition-colors relative overflow-hidden">
      
      {/* Decorative slow-moving ambient gradient blobs behind login */}
      <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-gradient-to-tr from-[#B3202F]/15 via-[#FF6B6B]/15 to-transparent blur-3xl pointer-events-none animate-blob-slow" />
      <div className="absolute -bottom-24 -right-24 w-[30rem] h-[30rem] rounded-full bg-gradient-to-bl from-[#1FA89A]/12 via-[#B3202F]/10 to-transparent blur-3xl pointer-events-none animate-blob-slow-delay" />

      {/* Onboarding Progress Bar */}
      <OnboardingProgressBar currentStep={1} />

      {/* Main Content: Two Columns on Large Screens (Headline + 3D drop on Left, Glass Form on Right) */}
      <div className="max-w-5xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center relative z-10">
        
        {/* Left Column: Brand Hero & 3D Rotating Blood Drop (5-6 cols) */}
        <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
          
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-rose-50/80 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900/60 text-xs font-bold text-[#B3202F] dark:text-rose-300 shadow-xs">
            <span className="w-2 h-2 rounded-full bg-[#B3202F] animate-pulse" />
            <span>UN SDG 3: Good Health & Well-Being</span>
          </div>

          <div className="space-y-2">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight font-serif-heading text-stone-900 dark:text-white leading-tight">
              Blood Donor <br className="hidden sm:inline" />
              <span className="bg-gradient-to-r from-[#B3202F] via-[#FF6B6B] to-[#B3202F] bg-clip-text text-transparent italic font-serif-heading">
                Finder Punjab
              </span>
            </h1>
            <p className="text-sm sm:text-base text-stone-600 dark:text-stone-300 max-w-md mx-auto lg:mx-0 leading-relaxed">
              Find compatible voluntary blood donors across Punjab in minutes. Emergency requests, certified hospital blood banks, and verified voluntary community.
            </p>
          </div>

          {/* 3D Blood Drop Canvas placed beside the form - never covers any text or input */}
          <div className="w-full max-w-[280px] sm:max-w-[320px] h-60 sm:h-72 mx-auto lg:mx-0 relative flex items-center justify-center">
            <div className="absolute inset-0 bg-radial from-rose-500/10 dark:from-rose-500/15 to-transparent blur-xl pointer-events-none" />
            <BloodDrop3D size={260} className="w-full h-full" />
          </div>

          {/* Trust badges */}
          <div className="pt-2 hidden lg:flex items-center gap-5 text-xs text-stone-500 dark:text-stone-400">
            <div className="flex items-center gap-1.5 font-semibold">
              <ShieldCheck className="w-4 h-4 text-[#1FA89A]" />
              <span>100% Voluntary</span>
            </div>
            <span aria-hidden="true">·</span>
            <div className="flex items-center gap-1.5 font-semibold">
              <Sparkles className="w-4 h-4 text-[#FF6B6B]" />
              <span>Instant Matching</span>
            </div>
            <span aria-hidden="true">·</span>
            <div className="flex items-center gap-1.5 font-semibold">
              <HeartHandshake className="w-4 h-4 text-[#B3202F]" />
              <span>Privacy Shield</span>
            </div>
          </div>

        </div>

        {/* Right Column: Glassmorphism Auth Card (6 cols) */}
        <div className="lg:col-span-6 w-full max-w-md mx-auto">
          <div className="backdrop-blur-xl bg-white/90 dark:bg-[#1B2340]/90 py-8 px-6 sm:px-10 shadow-2xl shadow-rose-950/10 dark:shadow-black/40 rounded-3xl border border-white/80 dark:border-white/10 bdf-card-lift">
            
            {/* Tabs: Log In vs Create Account */}
            <div className="flex border-b border-stone-200 dark:border-stone-800 mb-6">
              <button
                type="button"
                onClick={() => { setTab('login'); setErrorMsg(null); }}
                className={`flex-1 pb-3 text-sm font-bold text-center border-b-2 transition-all cursor-pointer ${
                  tab === 'login'
                    ? 'border-[#B3202F] text-[#B3202F] dark:text-rose-400 font-extrabold'
                    : 'border-transparent text-stone-500 hover:text-stone-800 dark:hover:text-stone-300'
                }`}
              >
                Log in
              </button>
              <button
                type="button"
                onClick={() => { setTab('signup'); setErrorMsg(null); }}
                className={`flex-1 pb-3 text-sm font-bold text-center border-b-2 transition-all cursor-pointer ${
                  tab === 'signup'
                    ? 'border-[#B3202F] text-[#B3202F] dark:text-rose-400 font-extrabold'
                    : 'border-transparent text-stone-500 hover:text-stone-800 dark:hover:text-stone-300'
                }`}
              >
                Create account
              </button>
            </div>

            {/* Google Sign-In Button */}
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={googleLoading}
              className="w-full flex items-center justify-center gap-3 py-2.5 px-4 border border-stone-300 dark:border-stone-700/80 rounded-xl bg-white dark:bg-stone-800/80 text-stone-700 dark:text-stone-200 text-sm font-semibold hover:bg-stone-50 dark:hover:bg-stone-750 transition-all shadow-xs cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#B3202F] active:scale-[0.99]"
            >
              {googleLoading ? (
                <span className="inline-block w-4 h-4 border-2 border-stone-400 border-t-[#B3202F] rounded-full animate-spin" />
              ) : (
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                </svg>
              )}
              <span>Continue with Google</span>
            </button>

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-stone-200 dark:border-stone-800" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white/80 dark:bg-[#1B2340] px-3 text-stone-400 font-medium">
                  Or with email
                </span>
              </div>
            </div>

            {/* Error Banner */}
            {errorMsg && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50/90 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900 text-xs text-[#B3202F] dark:text-rose-300 flex items-start gap-2 shadow-xs">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              
              {tab === 'signup' && (
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 mb-1.5">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Gurminder Singh"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50/80 dark:bg-stone-850 text-stone-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#B3202F] transition-all"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 mb-1.5 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-[#B3202F]" />
                  <span>Email Address *</span>
                </label>
                <input
                  type="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50/80 dark:bg-stone-850 text-stone-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#B3202F] transition-all"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-[#B3202F]" />
                    <span>Password *</span>
                  </label>
                  {tab === 'login' && (
                    <button
                      type="button"
                      onClick={() => { setForgotModalOpen(true); setForgotEmail(email); }}
                      className="text-xs text-[#B3202F] dark:text-rose-400 hover:underline font-semibold"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50/80 dark:bg-stone-850 text-stone-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#B3202F] transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 transition-colors"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <p className="text-[11px] text-stone-400 mt-1">
                  At least 8 characters, with letters and numbers.
                </p>
              </div>

              {tab === 'signup' && (
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 mb-1.5">
                    Confirm Password *
                  </label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      placeholder="••••••••"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50/80 dark:bg-stone-850 text-stone-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#B3202F] transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 transition-colors"
                      aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                    >
                      {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              )}

              {/* Submit Button with Warm Coral to Deep Crimson Gradient */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 px-4 bg-gradient-to-r from-[#B3202F] via-[#D92534] to-[#FF6B6B] hover:brightness-110 active:scale-[0.99] text-white font-bold text-sm rounded-xl shadow-lg shadow-rose-900/30 hover:shadow-rose-900/40 transition-all flex items-center justify-center gap-2 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#B3202F]"
              >
                {loading ? (
                  <span className="inline-block w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <span>{tab === 'login' ? 'Sign In & Continue' : 'Create Account & Continue'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

      </div>

      {/* Forgot Password Modal */}
      {forgotModalOpen && (
        <div className="fixed inset-0 z-50 bg-stone-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-stone-900 rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-stone-200 dark:border-stone-800">
            {forgotSent ? (
              <div className="text-center py-4 space-y-3">
                <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-950 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-base text-stone-900 dark:text-white font-serif-heading">
                  Password Reset Email Sent
                </h3>
                <p className="text-xs text-stone-600 dark:text-stone-300">
                  We sent a secure password reset link to <strong>{forgotEmail}</strong>. Check your inbox to choose a new password.
                </p>
                <button
                  type="button"
                  onClick={() => { setForgotModalOpen(false); setForgotSent(false); }}
                  className="w-full py-2 bg-stone-900 hover:bg-stone-800 dark:bg-stone-100 dark:hover:bg-white text-white dark:text-stone-900 rounded-xl text-xs font-semibold mt-2 cursor-pointer"
                >
                  Return to Login
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <h3 className="font-bold text-lg text-stone-900 dark:text-white font-serif-heading">
                  Reset Password
                </h3>
                <p className="text-xs text-stone-500">
                  Enter your registered email and we'll send you an encrypted verification link to regain access.
                </p>
                <div>
                  <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-white"
                  />
                </div>
                <div className="flex gap-2 justify-end pt-2">
                  <button
                    type="button"
                    onClick={() => setForgotModalOpen(false)}
                    className="px-4 py-2 text-xs font-semibold text-stone-500 hover:text-stone-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      if (forgotEmail.includes('@')) {
                        try {
                          await sendPasswordResetEmail(auth, forgotEmail.trim());
                          setForgotSent(true);
                        } catch (err: any) {
                          setErrorMsg(formatFirebaseAuthError(err));
                          setForgotModalOpen(false);
                        }
                      }
                    }}
                    className="px-4 py-2 bg-[#B3202F] text-white rounded-xl text-xs font-bold cursor-pointer"
                  >
                    Send Reset Link
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
};
