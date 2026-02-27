import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Camera, 
  MapPin, 
  Trash2, 
  Droplets, 
  Waves, 
  AlertCircle, 
  X, 
  Check,
  Loader2,
  Sparkles
} from 'lucide-react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../lib/firebase';
import { UserProfile } from '../types';
import { classifyComplaint } from '../lib/gemini';

const issueTypes = [
  { id: 'Garbage', label: 'Garbage', icon: Trash2, color: 'text-emerald-600', bg: 'bg-emerald-50' },
  { id: 'Drainage', label: 'Drainage', icon: Droplets, color: 'text-blue-600', bg: 'bg-blue-50' },
  { id: 'Sewage', label: 'Sewage', icon: Waves, color: 'text-indigo-600', bg: 'bg-indigo-50' },
  { id: 'Other', label: 'Other', icon: AlertCircle, color: 'text-slate-600', bg: 'bg-slate-50' },
];

export default function ReportPage({ profile }: { profile: UserProfile | null }) {
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [location, setLocation] = useState<{ lat: number, lng: number } | null>(null);
  const [description, setDescription] = useState('');
  const [issueType, setIssueType] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [aiAnalyzing, setAiAnalyzing] = useState(false);
  const [aiResult, setAiResult] = useState<any>(null);
  const navigate = useNavigate();

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    setImage(file);
    setPreview(URL.createObjectURL(file));
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [] },
    maxFiles: 1
  });

  const handleGetLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((position) => {
        setLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude
        });
      }, (error) => {
        console.error("Location Error:", error);
        alert("Could not get location. Please enable GPS.");
      });
    }
  };

  const handleAiAnalyze = async () => {
    if (!description) return;
    setAiAnalyzing(true);
    const result = await classifyComplaint(description);
    if (result) {
      setAiResult(result);
      if (result.issueType) setIssueType(result.issueType);
    }
    setAiAnalyzing(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || !issueType || !description) return;

    setLoading(true);
    try {
      let imageUrl = '';
      if (image) {
        const storageRef = ref(storage, `complaints/${Date.now()}_${image.name}`);
        const snapshot = await uploadBytes(storageRef, image);
        imageUrl = await getDownloadURL(snapshot.ref);
      }

      await addDoc(collection(db, 'complaints'), {
        userId: profile.uid,
        userName: profile.name,
        issueType,
        description,
        imageUrl,
        location: location || { lat: 9.9252, lng: 78.1198 }, // Default Madurai center
        ward: aiResult?.ward || profile.ward || 1,
        status: 'Submitted',
        severity: aiResult?.severity || 'Medium',
        upvotes: [],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      navigate('/');
    } catch (error) {
      console.error("Submit Error:", error);
      alert("Failed to submit report. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl mb-2">Report an Issue</h1>
        <p className="text-slate-500">Provide details about the civic issue you've spotted.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Image Upload */}
        <section>
          <label className="block text-sm font-bold text-slate-700 mb-3 uppercase tracking-wider">Evidence Photo</label>
          <div 
            {...getRootProps()} 
            className={`relative aspect-video rounded-3xl border-2 border-dashed transition-all flex flex-col items-center justify-center cursor-pointer overflow-hidden ${
              isDragActive ? 'border-primary bg-primary/5' : 'border-slate-200 hover:border-primary/50 bg-white'
            }`}
          >
            <input {...getInputProps()} />
            {preview ? (
              <>
                <img src={preview} alt="Preview" className="w-full h-full object-cover" />
                <button 
                  type="button"
                  onClick={(e) => { e.stopPropagation(); setPreview(null); setImage(null); }}
                  className="absolute top-4 right-4 w-10 h-10 bg-black/50 text-white rounded-full flex items-center justify-center backdrop-blur-md hover:bg-black/70"
                >
                  <X size={20} />
                </button>
              </>
            ) : (
              <div className="flex flex-col items-center gap-3 text-slate-400">
                <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center">
                  <Camera size={32} />
                </div>
                <p className="text-sm font-medium">Tap to take a photo or drag & drop</p>
              </div>
            )}
          </div>
        </section>

        {/* Issue Type */}
        <section>
          <label className="block text-sm font-bold text-slate-700 mb-3 uppercase tracking-wider">Issue Type</label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {issueTypes.map((type) => (
              <button
                key={type.id}
                type="button"
                onClick={() => setIssueType(type.id)}
                className={`flex flex-col items-center gap-3 p-4 rounded-2xl border-2 transition-all ${
                  issueType === type.id 
                    ? `border-primary ${type.bg} scale-105 shadow-md` 
                    : 'border-slate-100 bg-white hover:border-slate-200'
                }`}
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${type.bg} ${type.color}`}>
                  <type.icon size={24} />
                </div>
                <span className="text-xs font-bold text-slate-700">{type.label}</span>
                {issueType === type.id && (
                  <div className="absolute top-2 right-2 w-5 h-5 bg-primary text-white rounded-full flex items-center justify-center">
                    <Check size={12} strokeWidth={3} />
                  </div>
                )}
              </button>
            ))}
          </div>
        </section>

        {/* Description */}
        <section>
          <div className="flex justify-between items-center mb-3">
            <label className="text-sm font-bold text-slate-700 uppercase tracking-wider">Description</label>
            <button 
              type="button"
              onClick={handleAiAnalyze}
              disabled={!description || aiAnalyzing}
              className="flex items-center gap-1.5 text-xs font-bold text-primary hover:text-emerald-700 disabled:opacity-50"
            >
              {aiAnalyzing ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
              AI Analyze
            </button>
          </div>
          <textarea 
            className="input-field min-h-[120px] resize-none"
            placeholder="Describe the issue in detail (e.g., location, size, duration)..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />
          
          <AnimatePresence>
            {aiResult && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-4 p-4 bg-emerald-50 border border-emerald-100 rounded-2xl overflow-hidden"
              >
                <div className="flex items-center gap-2 text-emerald-700 font-bold text-sm mb-2">
                  <Sparkles size={16} />
                  AI Classification Result
                </div>
                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-emerald-600/60 block uppercase tracking-tighter font-bold">Severity</span>
                    <span className="font-bold text-emerald-900">{aiResult.severity}</span>
                  </div>
                  <div>
                    <span className="text-emerald-600/60 block uppercase tracking-tighter font-bold">Suggested Ward</span>
                    <span className="font-bold text-emerald-900">{aiResult.ward || 'Unknown'}</span>
                  </div>
                </div>
                <p className="mt-2 text-xs text-emerald-800 italic">"{aiResult.reasoning}"</p>
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        {/* Location */}
        <section>
          <label className="block text-sm font-bold text-slate-700 mb-3 uppercase tracking-wider">Location</label>
          <button 
            type="button"
            onClick={handleGetLocation}
            className={`w-full flex items-center justify-center gap-3 p-4 rounded-2xl border-2 transition-all ${
              location ? 'border-primary bg-emerald-50 text-primary' : 'border-slate-100 bg-white text-slate-600 hover:border-slate-200'
            }`}
          >
            <MapPin size={20} />
            <span className="font-medium">
              {location ? `Location Captured (${location.lat.toFixed(4)}, ${location.lng.toFixed(4)})` : 'Capture GPS Location'}
            </span>
            {location && <Check size={18} className="ml-auto" />}
          </button>
        </section>

        <button 
          type="submit" 
          disabled={loading || !issueType || !description}
          className="btn-primary w-full py-5 text-lg shadow-lg shadow-primary/20 flex items-center justify-center gap-3"
        >
          {loading ? <Loader2 className="animate-spin" /> : <Check />}
          Submit Report
        </button>
      </form>
    </div>
  );
}
