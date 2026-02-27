import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Trash2, 
  Droplets, 
  Waves, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  TrendingUp,
  MapPin,
  ThumbsUp
} from 'lucide-react';
import { collection, query, where, orderBy, limit, onSnapshot, doc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Complaint, UserProfile } from '../types';
import { formatDistanceToNow } from 'date-fns';

const StatusBadge = ({ status }: { status: string }) => {
  const colors = {
    'Submitted': 'bg-slate-100 text-slate-600',
    'Assigned': 'bg-blue-100 text-blue-600',
    'In Progress': 'bg-amber-100 text-amber-600',
    'Resolved': 'bg-emerald-100 text-emerald-600',
  };
  return (
    <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${colors[status as keyof typeof colors]}`}>
      {status}
    </span>
  );
};

const IssueIcon = ({ type }: { type: string }) => {
  switch (type) {
    case 'Garbage': return <Trash2 className="text-emerald-600" size={20} />;
    case 'Drainage': return <Droplets className="text-blue-600" size={20} />;
    case 'Sewage': return <Waves className="text-indigo-600" size={20} />;
    default: return <AlertCircle className="text-slate-600" size={20} />;
  }
};

export default function HomePage({ profile }: { profile: UserProfile | null }) {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(
      collection(db, 'complaints'),
      orderBy('createdAt', 'desc'),
      limit(20)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Complaint[];
      setComplaints(data);
      setLoading(false);
    }, (error) => {
      console.error("Firestore Error:", error);
      setLoading(false);
      // Fallback to mock data if Firestore fails (e.g. no permissions or not set up)
      setComplaints([
        {
          id: '1',
          userId: 'u1',
          userName: 'Anand Kumar',
          issueType: 'Garbage',
          description: 'Large garbage pile near Meenakshi Amman Temple North Gate.',
          ward: 42,
          status: 'In Progress',
          severity: 'High',
          upvotes: ['u2', 'u3'],
          location: { lat: 9.9195, lng: 78.1193 },
          createdAt: { seconds: Date.now() / 1000 - 3600 },
          updatedAt: { seconds: Date.now() / 1000 }
        },
        {
          id: '2',
          userId: 'u2',
          userName: 'Muthu R.',
          issueType: 'Drainage',
          description: 'Drainage blockage in Anna Nagar 3rd Street.',
          ward: 28,
          status: 'Submitted',
          severity: 'Medium',
          upvotes: ['u1'],
          location: { lat: 9.9175, lng: 78.1393 },
          createdAt: { seconds: Date.now() / 1000 - 7200 },
          updatedAt: { seconds: Date.now() / 1000 }
        }
      ]);
    });

    return () => unsubscribe();
  }, []);

  const handleUpvote = async (complaintId: string, upvotes: string[]) => {
    if (!profile) return;
    const complaintRef = doc(db, 'complaints', complaintId);
    if (upvotes.includes(profile.uid)) {
      await updateDoc(complaintRef, { upvotes: arrayRemove(profile.uid) });
    } else {
      await updateDoc(complaintRef, { upvotes: arrayUnion(profile.uid) });
    }
  };

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <section className="relative overflow-hidden rounded-3xl bg-primary p-8 text-white shadow-xl">
        <div className="relative z-10">
          <h1 className="text-4xl font-serif mb-2">Vanakkam, {profile?.name?.split(' ')[0]}!</h1>
          <p className="text-emerald-100 max-w-md">Your voice matters. Help us keep Madurai clean and beautiful by reporting civic issues in your neighborhood.</p>
          
          <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/10">
              <div className="text-2xl font-bold">124</div>
              <div className="text-xs text-emerald-100 uppercase tracking-wider">Total Resolved</div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/10">
              <div className="text-2xl font-bold">18</div>
              <div className="text-xs text-emerald-100 uppercase tracking-wider">Active Tasks</div>
            </div>
          </div>
        </div>
        {/* Abstract background elements */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-20 -mt-20 blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-emerald-400/10 rounded-full -ml-20 -mb-20 blur-2xl"></div>
      </section>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card rounded-2xl p-6 flex items-center gap-4">
          <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center text-emerald-600">
            <TrendingUp size={24} />
          </div>
          <div>
            <h3 className="font-bold">Top Ward</h3>
            <p className="text-sm text-slate-500">Ward 42 (Meenakshi Temple)</p>
          </div>
        </div>
        <div className="glass-card rounded-2xl p-6 flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600">
            <Clock size={24} />
          </div>
          <div>
            <h3 className="font-bold">Avg. Resolution</h3>
            <p className="text-sm text-slate-500">4.2 Days this week</p>
          </div>
        </div>
        <div className="glass-card rounded-2xl p-6 flex items-center gap-4">
          <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center text-amber-600">
            <AlertCircle size={24} />
          </div>
          <div>
            <h3 className="font-bold">Urgent Issues</h3>
            <p className="text-sm text-slate-500">5 critical reports pending</p>
          </div>
        </div>
      </div>

      {/* Recent Complaints */}
      <section>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl">Recent Reports</h2>
          <button className="text-sm font-medium text-primary hover:underline">View All</button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {loading ? (
            Array(4).fill(0).map((_, i) => (
              <div key={i} className="h-48 bg-slate-100 animate-pulse rounded-2xl"></div>
            ))
          ) : (
            complaints.map((complaint) => (
              <motion.div 
                key={complaint.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card rounded-2xl overflow-hidden hover:shadow-md transition-shadow"
              >
                <div className="p-5">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-slate-50 rounded-lg flex items-center justify-center">
                        <IssueIcon type={complaint.issueType} />
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900">{complaint.issueType}</h4>
                        <div className="flex items-center gap-1 text-xs text-slate-500">
                          <MapPin size={12} />
                          Ward {complaint.ward}
                        </div>
                      </div>
                    </div>
                    <StatusBadge status={complaint.status} />
                  </div>
                  
                  <p className="text-sm text-slate-600 line-clamp-2 mb-4">
                    {complaint.description}
                  </p>

                  <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 bg-slate-200 rounded-full overflow-hidden">
                        <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${complaint.userName}`} alt={complaint.userName} />
                      </div>
                      <span className="text-xs font-medium text-slate-500">{complaint.userName}</span>
                    </div>
                    
                    <div className="flex items-center gap-4">
                      <button 
                        onClick={() => handleUpvote(complaint.id, complaint.upvotes)}
                        className={`flex items-center gap-1 text-xs font-bold transition-colors ${
                          profile && complaint.upvotes.includes(profile.uid) ? 'text-primary' : 'text-slate-400 hover:text-primary'
                        }`}
                      >
                        <ThumbsUp size={14} fill={profile && complaint.upvotes.includes(profile.uid) ? 'currentColor' : 'none'} />
                        {complaint.upvotes.length}
                      </button>
                      <span className="text-[10px] text-slate-400 font-medium">
                        {complaint.createdAt?.seconds ? formatDistanceToNow(new Date(complaint.createdAt.seconds * 1000)) + ' ago' : 'Just now'}
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
