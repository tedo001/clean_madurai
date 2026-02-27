import React from 'react';
import { motion } from 'motion/react';
import { 
  User, 
  Settings, 
  Bell, 
  Shield, 
  LogOut, 
  ChevronRight,
  MapPin,
  Phone,
  Mail,
  History
} from 'lucide-react';
import { signOut } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { useNavigate } from 'react-router-dom';
import { UserProfile } from '../types';

export default function ProfilePage({ profile }: { profile: UserProfile | null }) {
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/login');
  };

  const menuItems = [
    { label: 'My Reports', icon: History, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Notifications', icon: Bell, color: 'text-amber-600', bg: 'bg-amber-50' },
    { label: 'Ward Settings', icon: MapPin, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'Privacy & Security', icon: Shield, color: 'text-indigo-600', bg: 'bg-indigo-50' },
    { label: 'App Settings', icon: Settings, color: 'text-slate-600', bg: 'bg-slate-50' },
  ];

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      {/* Profile Header */}
      <section className="flex flex-col items-center text-center p-8 glass-card rounded-3xl">
        <div className="relative mb-4">
          <div className="w-24 h-24 bg-primary rounded-3xl overflow-hidden shadow-xl border-4 border-white">
            <img 
              src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${profile?.name}`} 
              alt={profile?.name} 
              className="w-full h-full object-cover"
            />
          </div>
          <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-emerald-500 text-white rounded-full flex items-center justify-center border-2 border-white">
            <User size={16} />
          </div>
        </div>
        <h1 className="text-3xl mb-1">{profile?.name}</h1>
        <p className="text-slate-500 text-sm font-medium uppercase tracking-widest">{profile?.role} • Ward {profile?.ward || 'Not Set'}</p>
        
        <div className="mt-6 flex gap-4">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-400 bg-slate-50 px-3 py-1.5 rounded-full">
            <Phone size={12} /> {profile?.phone || 'No Phone'}
          </div>
          <div className="flex items-center gap-2 text-xs font-bold text-slate-400 bg-slate-50 px-3 py-1.5 rounded-full">
            <Mail size={12} /> {profile?.email}
          </div>
        </div>
      </section>

      {/* Menu List */}
      <section className="space-y-3">
        {menuItems.map((item, i) => (
          <motion.button
            key={i}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            className="w-full flex items-center justify-between p-4 glass-card rounded-2xl hover:bg-slate-50 transition-colors group"
          >
            <div className="flex items-center gap-4">
              <div className={`w-10 h-10 ${item.bg} ${item.color} rounded-xl flex items-center justify-center`}>
                <item.icon size={20} />
              </div>
              <span className="font-bold text-slate-700">{item.label}</span>
            </div>
            <ChevronRight size={18} className="text-slate-300 group-hover:text-primary transition-colors" />
          </motion.button>
        ))}
      </section>

      <button 
        onClick={handleLogout}
        className="w-full flex items-center justify-center gap-3 p-5 rounded-2xl border-2 border-red-50 text-red-500 font-bold hover:bg-red-50 transition-colors"
      >
        <LogOut size={20} />
        Log Out
      </button>

      <div className="text-center">
        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em]">Clean Madurai v1.0.0</p>
      </div>
    </div>
  );
}
