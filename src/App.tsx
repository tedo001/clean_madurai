import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  Home, 
  PlusCircle, 
  Map as MapIcon, 
  User, 
  Bell, 
  LogOut, 
  Menu, 
  X,
  ShieldCheck,
  BarChart3,
  Languages,
  Trash2,
  Droplets,
  Waves,
  AlertTriangle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { auth, db } from './lib/firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { UserProfile } from './types';

// Pages (to be created)
import HomePage from './pages/HomePage';
import ReportPage from './pages/ReportPage';
import MapPage from './pages/MapPage';
import ProfilePage from './pages/ProfilePage';
import LoginPage from './pages/LoginPage';
import AdminDashboard from './pages/AdminDashboard';

const Navbar = ({ user, profile }: { user: any, profile: UserProfile | null }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [lang, setLang] = useState<'en' | 'ta'>('en');
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/login');
  };

  const navItems = [
    { name: lang === 'en' ? 'Home' : 'முகப்பு', path: '/', icon: Home },
    { name: lang === 'en' ? 'Report' : 'புகார்', path: '/report', icon: PlusCircle },
    { name: lang === 'en' ? 'Map' : 'வரைபடம்', path: '/map', icon: MapIcon },
    { name: lang === 'en' ? 'Profile' : 'சுயவிவரம்', path: '/profile', icon: User },
  ];

  if (profile?.role === 'admin') {
    navItems.push({ name: lang === 'en' ? 'Admin' : 'நிர்வாகம்', path: '/admin', icon: ShieldCheck });
  }

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 z-50 md:top-0 md:bottom-auto md:border-t-0 md:border-b">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          {/* Logo - Desktop Only */}
          <Link to="/" className="hidden md:flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white">
              <Trash2 size={20} />
            </div>
            <span className="text-xl font-serif font-bold text-primary">Clean Madurai</span>
          </Link>

          {/* Nav Items - Desktop */}
          <div className="hidden md:flex items-center gap-8">
            {navItems.map((item) => (
              <Link 
                key={item.path} 
                to={item.path}
                className={`flex items-center gap-2 text-sm font-medium transition-colors ${
                  location.pathname === item.path ? 'text-primary' : 'text-slate-600 hover:text-primary'
                }`}
              >
                <item.icon size={18} />
                {item.name}
              </Link>
            ))}
            <button 
              onClick={() => setLang(lang === 'en' ? 'ta' : 'en')}
              className="flex items-center gap-1 text-xs font-bold bg-slate-100 px-2 py-1 rounded-md text-slate-600"
            >
              <Languages size={14} />
              {lang === 'en' ? 'தமிழ்' : 'English'}
            </button>
            {user && (
              <button onClick={handleLogout} className="text-slate-600 hover:text-red-500">
                <LogOut size={18} />
              </button>
            )}
          </div>

          {/* Nav Items - Mobile */}
          <div className="flex md:hidden justify-around items-center w-full">
            {navItems.map((item) => (
              <Link 
                key={item.path} 
                to={item.path}
                className={`flex flex-col items-center gap-1 transition-colors ${
                  location.pathname === item.path ? 'text-primary' : 'text-slate-400'
                }`}
              >
                <item.icon size={24} />
                <span className="text-[10px] font-medium">{item.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      if (user) {
        const docRef = doc(db, 'users', user.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setProfile(docSnap.data() as UserProfile);
        }
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full"
        />
      </div>
    );
  }

  return (
    <Router>
      <div className="min-h-screen bg-background pb-20 md:pb-0 md:pt-16">
        {user && <Navbar user={user} profile={profile} />}
        
        <main className="max-w-7xl mx-auto p-4 md:p-8">
          <Routes>
            <Route path="/login" element={<LoginPage user={user} />} />
            <Route path="/" element={user ? <HomePage profile={profile} /> : <LoginPage user={user} />} />
            <Route path="/report" element={user ? <ReportPage profile={profile} /> : <LoginPage user={user} />} />
            <Route path="/map" element={user ? <MapPage profile={profile} /> : <LoginPage user={user} />} />
            <Route path="/profile" element={user ? <ProfilePage profile={profile} /> : <LoginPage user={user} />} />
            <Route path="/admin" element={profile?.role === 'admin' ? <AdminDashboard profile={profile} /> : <HomePage profile={profile} />} />
          </Routes>
        </main>

        {/* Floating Action Button for Mobile */}
        {user && location.pathname !== '/report' && (
          <Link 
            to="/report"
            className="fixed bottom-20 right-6 w-14 h-14 bg-primary text-white rounded-full shadow-lg flex items-center justify-center md:hidden z-40"
          >
            <PlusCircle size={28} />
          </Link>
        )}
      </div>
    </Router>
  );
}
