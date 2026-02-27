import React, { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { signInWithPopup, signInWithPhoneNumber, RecaptchaVerifier } from 'firebase/auth';
import { auth, googleProvider, db } from '../lib/firebase';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { motion } from 'motion/react';
import { LogIn, Phone, Mail, Trash2 } from 'lucide-react';

export default function LoginPage({ user }: { user: any }) {
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [showOtp, setShowOtp] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  if (user) {
    return <Navigate to="/" replace />;
  }

  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      
      // Check if user exists in Firestore
      const userRef = doc(db, 'users', user.uid);
      const userSnap = await getDoc(userRef);
      
      if (!userSnap.exists()) {
        await setDoc(userRef, {
          uid: user.uid,
          name: user.displayName,
          email: user.email,
          role: 'user',
          createdAt: serverTimestamp(),
        });
      }
      
      navigate('/');
    } catch (error) {
      console.error("Google Login Error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white p-8 rounded-3xl shadow-xl border border-slate-100"
      >
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center text-white mb-4 shadow-lg shadow-primary/20">
            <Trash2 size={32} />
          </div>
          <h1 className="text-3xl font-serif font-bold text-slate-900">Clean Madurai</h1>
          <p className="text-slate-500 text-center mt-2">Join the movement for a cleaner, greener Madurai.</p>
        </div>

        <div className="space-y-4">
          <button 
            onClick={handleGoogleLogin}
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 px-6 py-4 rounded-2xl border border-slate-200 font-medium text-slate-700 hover:bg-slate-50 transition-all active:scale-95 disabled:opacity-50"
          >
            <img src="https://www.google.com/favicon.ico" className="w-5 h-5" alt="Google" />
            Continue with Google
          </button>

          <div className="relative flex items-center py-4">
            <div className="flex-grow border-t border-slate-100"></div>
            <span className="flex-shrink mx-4 text-slate-400 text-sm">or</span>
            <div className="flex-grow border-t border-slate-100"></div>
          </div>

          <div className="space-y-3">
            <div className="relative">
              <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="tel" 
                placeholder="Phone Number" 
                className="input-field pl-12"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
            {showOtp && (
              <input 
                type="text" 
                placeholder="Enter OTP" 
                className="input-field"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
              />
            )}
            <button 
              className="btn-secondary w-full flex items-center justify-center gap-2"
              onClick={() => setShowOtp(true)}
            >
              {showOtp ? 'Verify OTP' : 'Continue with Phone'}
            </button>
          </div>
        </div>

        <p className="mt-8 text-center text-xs text-slate-400">
          By continuing, you agree to our Terms of Service and Privacy Policy.
        </p>
      </motion.div>
      
      {/* Madurai Landmark Illustration Placeholder */}
      <div className="mt-12 opacity-20 grayscale">
        <img 
          src="https://picsum.photos/seed/madurai/800/200" 
          alt="Madurai" 
          className="rounded-full h-12 w-full object-cover"
          referrerPolicy="no-referrer"
        />
      </div>
    </div>
  );
}
