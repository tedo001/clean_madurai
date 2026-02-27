import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  BarChart3, 
  Users, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  Filter, 
  Download,
  Search,
  ChevronRight,
  Sparkles,
  Map as MapIcon
} from 'lucide-react';
import { collection, onSnapshot, query, orderBy, doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Complaint, UserProfile } from '../types';
import { predictHotspots } from '../lib/gemini';

export default function AdminDashboard({ profile }: { profile: UserProfile | null }) {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [predictions, setPredictions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [predicting, setPredicting] = useState(false);

  useEffect(() => {
    const q = query(collection(db, 'complaints'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Complaint[];
      setComplaints(data);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handlePredict = async () => {
    setPredicting(true);
    const results = await predictHotspots(complaints);
    setPredictions(results);
    setPredicting(false);
  };

  const updateStatus = async (id: string, status: string) => {
    const ref = doc(db, 'complaints', id);
    await updateDoc(ref, { 
      status, 
      updatedAt: serverTimestamp(),
      resolvedAt: status === 'Resolved' ? serverTimestamp() : null
    });
  };

  const stats = [
    { label: 'Total Reports', value: complaints.length, icon: BarChart3, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Pending', value: complaints.filter(c => c.status === 'Submitted').length, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
    { label: 'Resolved', value: complaints.filter(c => c.status === 'Resolved').length, icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'Critical', value: complaints.filter(c => c.severity === 'Critical').length, icon: AlertTriangle, color: 'text-red-600', bg: 'bg-red-50' },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl mb-1">Admin Command Center</h1>
          <p className="text-slate-500 text-sm">Managing Madurai's civic health and resolution workflows.</p>
        </div>
        <div className="flex gap-3">
          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-medium hover:bg-slate-50">
            <Download size={16} /> Export CSV
          </button>
          <button 
            onClick={handlePredict}
            disabled={predicting}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-xl text-sm font-medium hover:bg-emerald-700 disabled:opacity-50"
          >
            {predicting ? <Clock size={16} className="animate-spin" /> : <Sparkles size={16} />}
            AI Predictions
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="glass-card p-6 rounded-3xl"
          >
            <div className={`w-12 h-12 ${stat.bg} ${stat.color} rounded-2xl flex items-center justify-center mb-4`}>
              <stat.icon size={24} />
            </div>
            <div className="text-3xl font-bold text-slate-900">{stat.value}</div>
            <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">{stat.label}</div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Complaint List */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl">Active Complaints</h2>
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                <input type="text" placeholder="Search..." className="pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-primary/20" />
              </div>
              <button className="p-2 bg-white border border-slate-200 rounded-xl hover:bg-slate-50">
                <Filter size={16} className="text-slate-600" />
              </button>
            </div>
          </div>

          <div className="bg-white border border-slate-100 rounded-3xl overflow-hidden shadow-sm">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Issue</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Ward</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Status</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {complaints.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                          c.issueType === 'Garbage' ? 'bg-emerald-50 text-emerald-600' : 
                          c.issueType === 'Drainage' ? 'bg-blue-50 text-blue-600' : 'bg-indigo-50 text-indigo-600'
                        }`}>
                          <BarChart3 size={16} />
                        </div>
                        <div>
                          <div className="text-sm font-bold text-slate-900">{c.issueType}</div>
                          <div className="text-[10px] text-slate-400 truncate max-w-[150px]">{c.description}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm font-medium text-slate-600">Ward {c.ward}</span>
                    </td>
                    <td className="px-6 py-4">
                      <select 
                        value={c.status}
                        onChange={(e) => updateStatus(c.id, e.target.value)}
                        className="text-xs font-bold bg-slate-100 border-none rounded-lg px-2 py-1 outline-none focus:ring-2 focus:ring-primary/20"
                      >
                        <option value="Submitted">Submitted</option>
                        <option value="Assigned">Assigned</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Resolved">Resolved</option>
                      </select>
                    </td>
                    <td className="px-6 py-4">
                      <button className="text-primary hover:text-emerald-700">
                        <ChevronRight size={20} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Sidebar: AI Insights & Hotspots */}
        <div className="space-y-6">
          <h2 className="text-2xl">AI Insights</h2>
          
          <div className="bg-primary rounded-3xl p-6 text-white shadow-xl relative overflow-hidden">
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-4">
                <Sparkles size={20} />
                <h3 className="font-bold">Hotspot Prediction</h3>
              </div>
              
              {predictions.length > 0 ? (
                <div className="space-y-4">
                  {predictions.map((p, i) => (
                    <div key={i} className="bg-white/10 rounded-2xl p-4 border border-white/10">
                      <div className="flex justify-between items-center mb-1">
                        <span className="font-bold">Ward {p.ward}</span>
                        <span className="text-xs font-bold bg-white/20 px-2 py-0.5 rounded-full">{(p.probability * 100).toFixed(0)}% Risk</span>
                      </div>
                      <p className="text-[10px] text-emerald-100 leading-relaxed">{p.reason}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-sm text-emerald-100 mb-4">Run AI analysis to predict future hotspots based on historical data.</p>
                  <button 
                    onClick={handlePredict}
                    disabled={predicting}
                    className="bg-white text-primary px-6 py-2 rounded-xl text-xs font-bold hover:bg-emerald-50 transition-colors"
                  >
                    {predicting ? 'Analyzing...' : 'Run Analysis'}
                  </button>
                </div>
              )}
            </div>
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-10 -mt-10 blur-2xl"></div>
          </div>

          <div className="glass-card rounded-3xl p-6">
            <h3 className="font-bold mb-4 flex items-center gap-2">
              <MapIcon size={18} className="text-primary" />
              Ward Performance
            </h3>
            <div className="space-y-4">
              {[42, 28, 15, 9].map((ward) => (
                <div key={ward} className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-600">Ward {ward}</span>
                  <div className="flex-grow mx-4 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-primary" 
                      style={{ width: `${Math.random() * 100}%` }}
                    />
                  </div>
                  <span className="text-xs font-bold text-slate-900">{Math.floor(Math.random() * 20 + 5)}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
