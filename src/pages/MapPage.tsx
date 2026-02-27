import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  MapPin, 
  Filter, 
  Layers, 
  Navigation,
  Search,
  Info,
  X
} from 'lucide-react';
import { collection, onSnapshot, query } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Complaint } from '../types';

export default function MapPage({ profile }: { profile: any }) {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);

  useEffect(() => {
    const q = query(collection(db, 'complaints'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Complaint[];
      setComplaints(data);
    });
    return () => unsubscribe();
  }, []);

  return (
    <div className="h-[calc(100vh-160px)] md:h-[calc(100vh-120px)] relative rounded-3xl overflow-hidden shadow-2xl border border-slate-200">
      {/* Mock Map Background */}
      <div className="absolute inset-0 bg-slate-100">
        <img 
          src="https://picsum.photos/seed/madurai-map/1200/800?blur=2" 
          alt="Madurai Map" 
          className="w-full h-full object-cover opacity-50 grayscale"
          referrerPolicy="no-referrer"
        />
        
        {/* Mock Markers */}
        {complaints.map((c, i) => (
          <motion.button
            key={c.id}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: i * 0.05 }}
            onClick={() => setSelectedComplaint(c)}
            className="absolute p-2 bg-white rounded-full shadow-lg border-2 border-primary transform -translate-x-1/2 -translate-y-1/2 hover:scale-110 transition-transform"
            style={{ 
              left: `${30 + (i * 15) % 60}%`, 
              top: `${20 + (i * 10) % 70}%` 
            }}
          >
            <div className={`w-3 h-3 rounded-full ${
              c.status === 'Resolved' ? 'bg-emerald-500' : 
              c.status === 'In Progress' ? 'bg-amber-500' : 'bg-red-500'
            }`} />
          </motion.button>
        ))}
      </div>

      {/* Map Controls */}
      <div className="absolute top-6 left-6 right-6 flex justify-between items-start pointer-events-none">
        <div className="flex flex-col gap-3 pointer-events-auto">
          <div className="glass-card p-2 rounded-2xl flex items-center gap-2 shadow-xl">
            <div className="bg-primary/10 p-2 rounded-xl text-primary">
              <Search size={20} />
            </div>
            <input 
              type="text" 
              placeholder="Search ward or street..." 
              className="bg-transparent outline-none text-sm w-48 md:w-64"
            />
          </div>
          <div className="flex gap-2">
            <button className="glass-card p-3 rounded-xl shadow-lg pointer-events-auto hover:bg-slate-50">
              <Filter size={20} className="text-slate-600" />
            </button>
            <button className="glass-card p-3 rounded-xl shadow-lg pointer-events-auto hover:bg-slate-50">
              <Layers size={20} className="text-slate-600" />
            </button>
          </div>
        </div>

        <button className="glass-card p-4 rounded-2xl shadow-xl pointer-events-auto bg-primary text-white border-none hover:bg-emerald-700">
          <Navigation size={24} />
        </button>
      </div>

      {/* Selected Complaint Detail Card */}
      <AnimatePresence>
        {selectedComplaint && (
          <motion.div 
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            className="absolute bottom-6 left-6 right-6 md:left-auto md:right-6 md:w-96 glass-card p-6 rounded-3xl shadow-2xl pointer-events-auto"
          >
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600">
                  <MapPin size={24} />
                </div>
                <div>
                  <h3 className="font-bold text-lg">{selectedComplaint.issueType}</h3>
                  <p className="text-xs text-slate-500">Ward {selectedComplaint.ward} • {selectedComplaint.userName}</p>
                </div>
              </div>
              <button onClick={() => setSelectedComplaint(null)} className="text-slate-400 hover:text-slate-600">
                <X size={20} />
              </button>
            </div>
            
            <p className="text-sm text-slate-600 mb-6 line-clamp-3">
              {selectedComplaint.description}
            </p>

            <div className="flex gap-3">
              <button className="btn-primary flex-grow py-3 text-sm">View Details</button>
              <button className="bg-slate-100 text-slate-600 px-4 py-3 rounded-xl hover:bg-slate-200">
                <Info size={20} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Legend */}
      <div className="absolute bottom-6 left-6 hidden md:block glass-card p-4 rounded-2xl shadow-xl">
        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Status Legend</h4>
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-medium">
            <div className="w-3 h-3 rounded-full bg-red-500" /> Pending
          </div>
          <div className="flex items-center gap-2 text-xs font-medium">
            <div className="w-3 h-3 rounded-full bg-amber-500" /> In Progress
          </div>
          <div className="flex items-center gap-2 text-xs font-medium">
            <div className="w-3 h-3 rounded-full bg-emerald-500" /> Resolved
          </div>
        </div>
      </div>
    </div>
  );
}
