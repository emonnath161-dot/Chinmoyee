/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { supabase, isSupabaseConfigured } from './lib/supabase';
import { 
  Home, 
  Calendar, 
  CreditCard, 
  User, 
  LogOut, 
  Moon, 
  Sun, 
  Bell, 
  Phone, 
  Plus, 
  Trash2, 
  Settings, 
  ChevronRight, 
  ChevronLeft,
  Camera,
  CheckCircle2,
  AlertCircle,
  Clock,
  MapPin,
  Database
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Profile, Program, Notification, PracticeSchedule, Payment, SliderImage, Role } from './types';

// --- Constants ---
const ROLES: Role[] = [
  'ম্যানেজার🤵‍♂️', 'ভোকালিস্ট🎤', 'কো ভেকালিস্ট🎵', 'মৃদঙ্গ বাদক🪘', 'ড্রামস বাদক🥁', 
  'বেইজ গিটারিস্ট🎸', 'কিবোর্ড🎹', 'বাঁশি🎷', 'লিড গিটারিস্ট🎸', 'উকুলেলে বাদক🪕'
];

const isAdmin = (role?: string) => {
  if (!role) return false;
  const r = role.toLowerCase().trim();
  return (
    r.includes('ম্যানেজার') || 
    r.includes('manager') || 
    r.includes('উকুলেলে') || 
    r.includes('ukulele') ||
    r.includes('ইউ কে এল এ') ||
    r.includes('ukla') ||
    r.includes('🪕') ||
    r.includes('🎸')
  );
};

const ADMIN_PASSWORD = '12345';

// --- Components ---

const Button = ({ children, onClick, className = '', variant = 'primary', type = 'button', disabled = false }: any) => {
  const base = "px-4 py-2 rounded-lg font-medium transition-all active:scale-95 disabled:opacity-50 disabled:pointer-events-none shadow-sm";
  const variants: any = {
    primary: "bg-blue-600 text-white hover:bg-blue-700 shadow-blue-500/20",
    secondary: "bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-700",
    danger: "bg-red-500 text-white hover:bg-red-600 shadow-red-500/20",
    ghost: "bg-transparent hover:bg-slate-100 dark:hover:bg-slate-800 shadow-none"
  };
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={`${base} ${variants[variant]} ${className}`}>
      {children}
    </button>
  );
};

const Input = ({ label, type = 'text', value, onChange, placeholder, error, maxLength }: any) => (
  <div className="flex flex-col gap-1 w-full">
    {label && <label className="text-sm font-medium text-slate-700 dark:text-slate-300">{label}</label>}
    <input 
      type={type} 
      value={value} 
      onChange={onChange} 
      placeholder={placeholder}
      maxLength={maxLength}
      className={`px-4 py-2 rounded-lg border bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 focus:ring-2 focus:ring-blue-500 outline-none transition-all ${error ? 'border-red-500' : ''}`}
    />
    {error && <span className="text-xs text-red-500">{error}</span>}
  </div>
);

// --- Main App Component ---

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'home' | 'schedule' | 'payments' | 'profile' | 'admin'>('home');
  const [isDarkMode, setIsDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('theme') === 'dark' || 
        (!localStorage.getItem('theme') && window.matchMedia('(prefers-color-scheme: dark)').matches);
    }
    return false;
  });

  const [showAuth, setShowAuth] = useState(true);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');

  // App Data
  const [programs, setPrograms] = useState<Program[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [practiceSchedule, setPracticeSchedule] = useState<PracticeSchedule[]>([]);
  const [members, setMembers] = useState<Profile[]>([]);
  const [sliderImages, setSliderImages] = useState<SliderImage[]>([]);
  const [userPayments, setUserPayments] = useState<Payment[]>([]);

  useEffect(() => {
    const root = window.document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    // Check Auth Session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user) fetchProfile(session.user.id);
      else setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) fetchProfile(session.user.id);
      else {
        setProfile(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (user && isSupabaseConfigured) {
      fetchAppData();
    }
  }, [user]);

  const fetchProfile = async (userId: string) => {
    if (!isSupabaseConfigured) return;
    const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).single();
    if (data) setProfile(data);
    setLoading(false);
  };

  const fetchAppData = async () => {
    if (!isSupabaseConfigured) return;
    // Fetch Programs
    const { data: progData } = await supabase.from('programs').select('*').order('date', { ascending: false });
    if (progData) setPrograms(progData);

    // Fetch Notifications
    const { data: notifData } = await supabase.from('notifications').select('*').order('created_at', { ascending: false });
    if (notifData) setNotifications(notifData);

    // Fetch Practice Schedule
    const { data: practiceData } = await supabase.from('practice_schedule').select('*').order('date', { ascending: true });
    if (practiceData) setPracticeSchedule(practiceData);

    // Fetch Members
    const { data: memberData } = await supabase.from('profiles').select('*');
    if (memberData) setMembers(memberData);

    // Fetch Slider Images
    const { data: sliderData } = await supabase.from('slider_images').select('*').order('order_index', { ascending: true });
    if (sliderData) setSliderImages(sliderData);

    // Fetch User Payments
    if (user) {
      const { data: payData } = await supabase.from('payments').select('*').eq('user_id', user.id).order('date', { ascending: false });
      if (payData) setUserPayments(payData);
    }
  };

  const handleLogout = async () => {
    if (!isSupabaseConfigured) return;
    await supabase.auth.signOut();
    setView('home');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!isSupabaseConfigured) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
        <div className="w-20 h-20 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mb-6">
          <Database size={40} className="text-red-600" />
        </div>
        <h1 className="text-2xl font-bold mb-4">Supabase কনফিগারেশন বাকি</h1>
        <p className="text-slate-600 dark:text-slate-400 max-w-xs mb-8">
          অ্যাপটি চালানোর জন্য আপনাকে Supabase URL এবং Anon Key সেট করতে হবে। 
          AI Studio-র **Secrets** প্যানেলে গিয়ে `VITE_SUPABASE_URL` এবং `VITE_SUPABASE_ANON_KEY` যুক্ত করুন।
        </p>
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 text-left w-full max-w-sm">
          <h3 className="font-bold text-sm mb-2">প্রয়োজনীয় ভেরিয়েবল:</h3>
          <code className="text-xs block bg-slate-100 dark:bg-slate-800 p-2 rounded mb-2">VITE_SUPABASE_URL</code>
          <code className="text-xs block bg-slate-100 dark:bg-slate-800 p-2 rounded">VITE_SUPABASE_ANON_KEY</code>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthPage mode={authMode} setMode={setAuthMode} onAuthSuccess={() => {}} />;
  }

  return (
    <div className="min-h-screen pb-20">
      <Header 
        isDarkMode={isDarkMode} 
        setIsDarkMode={setIsDarkMode} 
        notifications={notifications}
        isAdmin={isAdmin(profile?.role)}
        onAdminClick={() => setView('admin')}
      />

      <main className="max-w-md mx-auto px-4 pt-4">
        <AnimatePresence mode="wait">
          {view === 'home' && (
            <HomePage 
              profile={profile} 
              sliderImages={sliderImages} 
              programs={programs} 
              practiceSchedule={practiceSchedule}
              members={members}
            />
          )}
          {view === 'schedule' && <SchedulePage programs={programs} />}
          {view === 'payments' && <PaymentsPage payments={userPayments} />}
          {view === 'profile' && <ProfilePage profile={profile} onLogout={handleLogout} onUpdate={fetchProfile} setView={setView} />}
          {view === 'admin' && <AdminPanel onBack={() => setView('home')} refreshData={fetchAppData} profile={profile} />}
        </AnimatePresence>
      </main>

      <BottomNav activeView={view} setView={setView} />
    </div>
  );
}

// --- Sub-Pages ---

function AuthPage({ mode, setMode }: any) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<Role>('ভোকালিস্ট🎤');
  const [bloodGroup, setBloodGroup] = useState('');
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (phone.length > 11) {
      setError('নাম্বার ১১ ডিজিটের বেশি হতে পারবে না');
      setLoading(false);
      return;
    }

    try {
      if (mode === 'signup') {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: `${phone}@band.com`, // Using phone as email for simplicity in this demo
          password,
        });
        if (signUpError) throw signUpError;
        if (data.user) {
          const { error: profileError } = await supabase.from('profiles').insert({
            id: data.user.id,
            full_name: fullName,
            phone,
            role,
            blood_group: bloodGroup,
            address,
          });
          if (profileError) throw profileError;
        }
        setMode('login');
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: `${phone}@band.com`,
          password,
        });
        if (signInError) throw signInError;
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800"
      >
        <div className="flex flex-col items-center mb-8">
          <div className="w-20 h-20 bg-blue-600 rounded-full flex items-center justify-center mb-4 shadow-lg">
            <span className="text-white text-3xl font-bold">BH</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Band Harmony</h1>
          <p className="text-slate-500 dark:text-slate-400">{mode === 'login' ? 'লগইন করুন' : 'রেজিস্ট্রেশন করুন'}</p>
        </div>

        <form onSubmit={handleAuth} className="flex flex-col gap-4">
          {mode === 'signup' && (
            <>
              <Input label="পুরো নাম" value={fullName} onChange={(e: any) => setFullName(e.target.value)} placeholder="আপনার নাম" />
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">ব্যান্ডে আপনার ভূমিকা</label>
                <select 
                  value={role} 
                  onChange={(e: any) => setRole(e.target.value)}
                  className="px-4 py-2 rounded-lg border bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>
              <Input label="রক্তের গ্রুপ" value={bloodGroup} onChange={(e: any) => setBloodGroup(e.target.value)} placeholder="যেমন: A+" />
              <Input label="ঠিকানা" value={address} onChange={(e: any) => setAddress(e.target.value)} placeholder="আপনার ঠিকানা" />
            </>
          )}
          <Input 
            label="মোবাইল নাম্বার" 
            value={phone} 
            onChange={(e: any) => setPhone(e.target.value)} 
            placeholder="০১৭XXXXXXXX" 
            maxLength={11}
            error={phone.length > 11 ? '১১ ডিজিটের বেশি হতে পারবে না' : ''}
          />
          <Input label="পাসওয়ার্ড" type="password" value={password} onChange={(e: any) => setPassword(e.target.value)} placeholder="******" />
          
          {error && <div className="p-3 bg-red-100 text-red-600 rounded-lg text-sm">{error}</div>}

          <Button type="submit" disabled={loading}>
            {loading ? 'অপেক্ষা করুন...' : (mode === 'login' ? 'লগইন' : 'রেজিস্ট্রেশন')}
          </Button>
        </form>

        <div className="mt-6 text-center">
          <button 
            onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}
            className="text-blue-600 hover:underline text-sm font-medium"
          >
            {mode === 'login' ? 'নতুন অ্যাকাউন্ট তৈরি করুন' : 'ইতিমধ্যে অ্যাকাউন্ট আছে? লগইন করুন'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

function Header({ isDarkMode, setIsDarkMode, notifications, isAdmin, onAdminClick }: any) {
  const [showNotifs, setShowNotifs] = useState(false);
  const [hasNewNotif, setHasNewNotif] = useState(false);

  useEffect(() => {
    if (notifications.length > 0) {
      const lastSeen = localStorage.getItem('last_seen_notif');
      // If the most recent notification ID is different from the last seen one, show badge
      if (lastSeen !== notifications[0].id) {
        setHasNewNotif(true);
      }
    }
  }, [notifications]);

  const toggleNotifs = () => {
    setShowNotifs(!showNotifs);
    if (!showNotifs && notifications.length > 0) {
      localStorage.setItem('last_seen_notif', notifications[0].id);
      setHasNewNotif(false);
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-white/90 dark:bg-slate-900/90 backdrop-blur-lg border-b border-slate-200 dark:border-slate-800 px-4 py-3 transition-colors duration-500">
      <div className="max-w-md mx-auto flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
            <span className="text-white font-bold text-sm">BH</span>
          </div>
          <span className="font-bold text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-slate-400">
            Band Harmony
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button 
            onClick={() => setIsDarkMode(!isDarkMode)} 
            className="p-2.5 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all active:scale-90"
            title={isDarkMode ? "Light Mode" : "Dark Mode"}
          >
            {isDarkMode ? <Sun size={18} className="text-yellow-400" /> : <Moon size={18} className="text-blue-600" />}
          </button>
          
          <div className="relative">
            <button onClick={toggleNotifs} className="p-2.5 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all relative">
              <Bell size={18} />
              {hasNewNotif && (
                <>
                  <span className="absolute top-2 right-2 w-3 h-3 bg-red-500 rounded-full border-2 border-white dark:border-slate-900 animate-ping"></span>
                  <span className="absolute top-2 right-2 w-3 h-3 bg-red-500 rounded-full border-2 border-white dark:border-slate-900"></span>
                </>
              )}
            </button>
            <AnimatePresence>
              {showNotifs && (
                <motion.div 
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute right-0 mt-2 w-72 bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 p-4 z-[60]"
                >
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-slate-800 dark:text-white">নোটিফিকেশন</h3>
                    {hasNewNotif && <span className="text-[10px] bg-red-100 dark:bg-red-900/30 text-red-600 px-2 py-0.5 rounded-full font-bold animate-pulse">New</span>}
                  </div>
                  <div className="flex flex-col gap-3 max-h-80 overflow-y-auto pr-1 custom-scrollbar">
                    {notifications.length === 0 ? (
                      <div className="text-center py-8">
                        <Bell size={32} className="mx-auto text-slate-300 mb-2 opacity-20" />
                        <p className="text-xs text-slate-500">কোন নোটিফিকেশন নেই</p>
                      </div>
                    ) : (
                      notifications.map((n: any) => (
                        <div key={n.id} className="p-3 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-100 dark:border-slate-700/50 hover:border-blue-200 dark:hover:border-blue-900/50 transition-colors">
                          <p className="text-sm font-bold text-slate-800 dark:text-slate-100">{n.title}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">{n.message}</p>
                          <p className="text-[9px] text-slate-400 mt-2 flex items-center gap-1">
                            <Clock size={10} /> {new Date(n.created_at).toLocaleString('bn-BD')}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {isAdmin && (
            <button onClick={onAdminClick} className="p-2 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 hover:scale-110 transition-transform">
              <Settings size={20} />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

function HomePage({ profile, sliderImages, programs, practiceSchedule, members }: any) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [memberIndex, setMemberIndex] = useState(0);
  const manager = members.find((m: any) => m.role === 'ম্যানেজার🤵‍♂️');

  useEffect(() => {
    if (sliderImages.length > 0) {
      const timer = setInterval(() => {
        setCurrentSlide(prev => (prev + 1) % sliderImages.length);
      }, 3000);
      return () => clearInterval(timer);
    }
  }, [sliderImages]);

  useEffect(() => {
    if (members.length > 0) {
      const timer = setInterval(() => {
        setMemberIndex(prev => (prev + 1) % members.length);
      }, 3000);
      return () => clearInterval(timer);
    }
  }, [members]);

  const finishedProgramsCount = programs.filter((p: any) => p.status === 'finished').length;

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col gap-6"
    >
      {/* Slider */}
      <div className="relative w-full h-48 rounded-2xl overflow-hidden shadow-lg bg-slate-200 dark:bg-slate-800">
        {sliderImages.length > 0 ? (
          sliderImages.map((img: any, idx: number) => (
            <motion.img 
              key={img.id}
              src={img.url}
              initial={{ opacity: 0 }}
              animate={{ opacity: idx === currentSlide ? 1 : 0 }}
              transition={{ duration: 0.8 }}
              className="absolute inset-0 w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          ))
        ) : (
          <div className="flex items-center justify-center h-full text-slate-400">ইমেজ লোড হচ্ছে...</div>
        )}
      </div>

      {/* Stats Card */}
      <div className="grid grid-cols-1 gap-4">
        <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-6 rounded-2xl text-white shadow-xl shadow-blue-500/20 flex items-center justify-between overflow-hidden relative">
          <div className="relative z-10">
            <p className="text-blue-100 text-sm font-medium">সম্পন্ন প্রোগ্রাম সংখ্যা</p>
            <h2 className="text-4xl font-bold mt-1">{finishedProgramsCount}</h2>
          </div>
          <CheckCircle2 size={80} className="absolute -right-4 -bottom-4 opacity-10 rotate-12" />
        </div>
      </div>

      {/* Manager Card */}
      {manager && (
        <div className="relative p-[2px] rounded-2xl overflow-hidden animate-border-glow">
          <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl flex items-center gap-4">
            <img 
              src={manager.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${manager.full_name}`} 
              className="w-16 h-16 rounded-full object-cover border-2 border-blue-500"
              referrerPolicy="no-referrer"
            />
            <div className="flex-1">
              <h3 className="font-bold text-lg">{manager.full_name}</h3>
              <p className="text-slate-500 dark:text-slate-400 text-sm flex items-center gap-1">
                <Phone size={12} /> {manager.phone}
              </p>
            </div>
            <div className="bg-blue-600 text-white px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
              Manager
            </div>
          </div>
        </div>
      )}

      {/* Practice Schedule */}
      <section>
        <h3 className="text-lg font-bold mb-3 flex items-center gap-2">
          <Clock size={20} className="text-blue-600" /> প্রেকটিসের সময়সূচি
        </h3>
        <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <table className="w-full text-left border-collapse bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm">
            <thead className="bg-slate-100 dark:bg-slate-800">
              <tr>
                <th className="p-3 text-xs font-bold uppercase text-slate-500">তারিখ</th>
                <th className="p-3 text-xs font-bold uppercase text-slate-500">সময়</th>
                <th className="p-3 text-xs font-bold uppercase text-slate-500">স্থান</th>
              </tr>
            </thead>
            <tbody>
              {practiceSchedule.map((s: any) => (
                <tr key={s.id} className="border-t border-slate-100 dark:border-slate-800">
                  <td className="p-3 text-sm">{s.date}</td>
                  <td className="p-3 text-sm">{s.time}</td>
                  <td className="p-3 text-sm">{s.location}</td>
                </tr>
              ))}
              {practiceSchedule.length === 0 && (
                <tr><td colSpan={3} className="p-4 text-center text-sm text-slate-500">কোন শিডিউল নেই</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Band Members Slider */}
      <section className="mb-4 overflow-hidden">
        <h3 className="text-lg font-bold mb-3 flex items-center gap-2">
          <User size={20} className="text-blue-600" /> ব্যান্ড মেম্বার
        </h3>
        <div className="relative h-64">
          <AnimatePresence mode="wait">
            {members.length > 0 && (
              <motion.div 
                key={members[memberIndex].id}
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                className="absolute inset-0 flex justify-center"
              >
                <div className="w-full max-w-[240px] bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-lg border border-slate-100 dark:border-slate-800 flex flex-col items-center text-center gap-3">
                  <div className="relative">
                    <img 
                      src={members[memberIndex].avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${members[memberIndex].full_name}`} 
                      className="w-24 h-24 rounded-full object-cover border-4 border-blue-500 shadow-md"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute -bottom-2 -right-2 bg-blue-600 text-white p-1.5 rounded-full shadow-lg">
                      <CheckCircle2 size={14} />
                    </div>
                  </div>
                  <div className="flex flex-col gap-1">
                    <p className="font-bold text-base text-slate-800 dark:text-white truncate w-40">{members[memberIndex].full_name}</p>
                    <p className="text-xs text-blue-600 dark:text-blue-400 font-semibold">{members[memberIndex].role}</p>
                    <div className="flex items-center justify-center gap-2 mt-1">
                      <span className="text-[10px] bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 px-2 py-0.5 rounded-full font-bold">
                        Blood: {members[memberIndex].blood_group}
                      </span>
                    </div>
                  </div>
                  <a 
                    href={`tel:${members[memberIndex].phone}`} 
                    className="mt-2 w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-xl text-sm font-bold transition-colors shadow-md"
                  >
                    <Phone size={16} /> কল করুন
                  </a>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>
    </motion.div>
  );
}

function SchedulePage({ programs }: any) {
  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="flex flex-col gap-4"
    >
      <h2 className="text-2xl font-bold mb-2">প্রোগ্রাম সিডিউল</h2>
      {programs.map((p: any) => (
        <div 
          key={p.id} 
          className={`p-5 rounded-2xl shadow-md border-l-8 transition-all ${
            p.status === 'finished' ? 'bg-green-50 dark:bg-green-900/40 border-green-500' :
            p.status === 'canceled' ? 'bg-red-50 dark:bg-red-900/40 border-red-500' :
            'bg-yellow-50 dark:bg-yellow-900/40 border-yellow-500'
          }`}
        >
          <div className="flex justify-between items-start mb-3">
            <h3 className="font-bold text-lg">{p.name}</h3>
            <span className={`text-[10px] font-bold px-2 py-1 rounded-full uppercase ${
              p.status === 'finished' ? 'bg-green-200 dark:bg-green-800 text-green-700 dark:text-green-100' :
              p.status === 'canceled' ? 'bg-red-200 dark:bg-red-800 text-red-700 dark:text-red-100' :
              'bg-yellow-200 dark:bg-yellow-800 text-yellow-700 dark:text-yellow-100'
            }`}>
              {p.status === 'finished' ? 'সম্পন্ন' : p.status === 'canceled' ? 'বাতিল' : 'চলমান'}
            </span>
          </div>
          <div className="flex flex-col gap-2 text-sm text-slate-600 dark:text-slate-300">
            <p className="flex items-center gap-2"><MapPin size={16} className="text-blue-500" /> {p.location}</p>
            <p className="flex items-center gap-2"><Calendar size={16} className="text-blue-500" /> {p.date}</p>
            <p className="flex items-center gap-2"><Clock size={16} className="text-blue-500" /> {p.time}</p>
          </div>
          <div className="mt-4 flex justify-end">
            <a 
              href={`tel:${p.emergency_contact}`}
              className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-blue-700 transition-colors shadow-md"
            >
              <Phone size={16} /> Emergency
            </a>
          </div>
        </div>
      ))}
      {programs.length === 0 && (
        <div className="text-center py-20 text-slate-500">কোন প্রোগ্রাম পাওয়া যায়নি</div>
      )}
    </motion.div>
  );
}

function PaymentsPage({ payments }: any) {
  const total = payments.reduce((acc: number, p: any) => acc + Number(p.amount), 0);

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="flex flex-col gap-4"
    >
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 rounded-2xl text-white shadow-lg mb-4">
        <p className="text-blue-100 text-sm font-medium">মোট সম্মানী</p>
        <h2 className="text-4xl font-bold">৳{total}</h2>
      </div>

      <h3 className="font-bold text-lg flex items-center gap-2">
        <CreditCard size={20} className="text-blue-600" /> পেমেন্ট হিস্ট্রি
      </h3>
      {payments.map((p: any) => (
        <div key={p.id} className="bg-white dark:bg-slate-900 p-4 rounded-xl shadow-sm border border-slate-100 dark:border-slate-800 flex justify-between items-center transition-transform hover:scale-[1.02]">
          <div className="flex flex-col gap-1">
            <p className="font-bold text-slate-800 dark:text-slate-100">{p.program_name}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
              <Calendar size={12} /> {p.date}
            </p>
          </div>
          <p className="font-bold text-green-600 dark:text-green-400 text-lg">+৳{p.amount}</p>
        </div>
      ))}
      {payments.length === 0 && (
        <div className="text-center py-10 text-slate-500">কোন পেমেন্ট রেকর্ড নেই</div>
      )}
    </motion.div>
  );
}

function ProfilePage({ profile, onLogout, onUpdate, setView }: any) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSelectedFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviewUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleImageSave = async () => {
    if (!selectedFile || !profile) return;

    setUploading(true);
    try {
      // Check if bucket exists by trying to list files (simple way to check access)
      const { error: bucketCheck } = await supabase.storage.from('avatars').list('', { limit: 1 });
      
      if (bucketCheck && bucketCheck.message.includes('not found')) {
        throw new Error('Supabase-এ "avatars" নামে একটি Storage Bucket তৈরি করা নেই। দয়া করে Supabase ড্যাশবোর্ড থেকে এটি তৈরি করুন।');
      }

      const fileExt = selectedFile.name.split('.').pop();
      const fileName = `${profile.id}-${Math.random()}.${fileExt}`;
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(fileName, selectedFile);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage.from('avatars').getPublicUrl(fileName);
      
      const { error: updateError } = await supabase.from('profiles').update({ avatar_url: publicUrl }).eq('id', profile.id);
      if (updateError) throw updateError;
      
      await onUpdate(profile.id);
      setPreviewUrl(null);
      setSelectedFile(null);
      alert('প্রোফাইল ছবি সফলভাবে আপডেট হয়েছে!');
    } catch (err: any) {
      alert('ত্রুটি: ' + err.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center gap-6"
    >
      <div className="relative group">
        <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-blue-600 shadow-xl bg-slate-200 dark:bg-slate-800">
          <img 
            src={previewUrl || profile?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${profile?.full_name}`} 
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </div>
        <button 
          onClick={() => fileInputRef.current?.click()}
          className="absolute bottom-0 right-0 p-2 bg-blue-600 text-white rounded-full shadow-lg hover:scale-110 transition-transform"
          disabled={uploading}
        >
          <Camera size={18} />
        </button>
        <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageSelect} />
      </div>

      {previewUrl && (
        <div className="flex gap-2 w-full">
          <Button 
            onClick={handleImageSave} 
            disabled={uploading} 
            className="flex-1 bg-green-600 hover:bg-green-700"
          >
            {uploading ? 'সেভ হচ্ছে...' : 'ছবি সেভ করুন'}
          </Button>
          <Button 
            variant="secondary" 
            onClick={() => { setPreviewUrl(null); setSelectedFile(null); }} 
            disabled={uploading}
          >
            বাতিল
          </Button>
        </div>
      )}

      <div className="w-full flex flex-col gap-4">
        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800">
          <p className="text-xs text-slate-500 uppercase font-bold mb-1">নাম</p>
          <p className="font-medium">{profile?.full_name}</p>
        </div>
        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800">
          <p className="text-xs text-slate-500 uppercase font-bold mb-1">ভূমিকা</p>
          <p className="font-medium">{profile?.role}</p>
        </div>
        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800">
          <p className="text-xs text-slate-500 uppercase font-bold mb-1">মোবাইল</p>
          <p className="font-medium">{profile?.phone}</p>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800">
            <p className="text-xs text-slate-500 uppercase font-bold mb-1">রক্তের গ্রুপ</p>
            <p className="font-medium text-red-600">{profile?.blood_group}</p>
          </div>
          <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800">
            <p className="text-xs text-slate-500 uppercase font-bold mb-1">ঠিকানা</p>
            <p className="font-medium truncate">{profile?.address}</p>
          </div>
        </div>
      </div>

      <Button variant="danger" className="w-full flex items-center justify-center gap-2 mt-4" onClick={onLogout}>
        <LogOut size={20} /> লগ আউট
      </Button>

      {isAdmin(profile?.role) && (
        <Button 
          variant="secondary" 
          className="w-full flex items-center justify-center gap-2 mt-2 border-2 border-blue-600/20" 
          onClick={() => setView('admin')}
        >
          <Settings size={20} className="text-blue-600" /> অ্যাডমিন প্যানেল
        </Button>
      )}
    </motion.div>
  );
}

function AdminPanel({ onBack, refreshData, profile }: any) {
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [activeTab, setActiveTab] = useState<'notif' | 'prog' | 'practice' | 'pay'>('notif');

  useEffect(() => {
    if (!isAdmin(profile?.role)) {
      onBack();
    }
  }, [profile]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === ADMIN_PASSWORD) setAuthenticated(true);
    else alert('ভুল পাসওয়ার্ড!');
  };

  if (!authenticated) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <h2 className="text-xl font-bold">অ্যাডমিন প্যানেল পাসওয়ার্ড</h2>
        <form onSubmit={handleLogin} className="flex flex-col gap-3 w-full max-w-xs">
          <Input type="password" value={password} onChange={(e: any) => setPassword(e.target.value)} placeholder="পাসওয়ার্ড দিন" />
          <Button type="submit">প্রবেশ করুন</Button>
          <Button variant="ghost" onClick={onBack}>ফিরে যান</Button>
        </form>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col gap-6"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-blue-600">Admin Panel</h2>
        <Button variant="secondary" onClick={onBack}>Exit</Button>
      </div>

      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2">
        <Button variant={activeTab === 'notif' ? 'primary' : 'secondary'} onClick={() => setActiveTab('notif')} className="whitespace-nowrap text-xs">নোটিফিকেশন</Button>
        <Button variant={activeTab === 'prog' ? 'primary' : 'secondary'} onClick={() => setActiveTab('prog')} className="whitespace-nowrap text-xs">প্রোগ্রাম</Button>
        <Button variant={activeTab === 'practice' ? 'primary' : 'secondary'} onClick={() => setActiveTab('practice')} className="whitespace-nowrap text-xs">প্র্যাকটিস</Button>
        <Button variant={activeTab === 'pay' ? 'primary' : 'secondary'} onClick={() => setActiveTab('pay')} className="whitespace-nowrap text-xs">পেমেন্ট</Button>
        <Button variant={activeTab === 'slider' ? 'primary' : 'secondary'} onClick={() => setActiveTab('slider' as any)} className="whitespace-nowrap text-xs">স্লাইডার</Button>
      </div>

      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800">
        {activeTab === 'notif' && <AdminNotif refresh={refreshData} />}
        {activeTab === 'prog' && <AdminProg refresh={refreshData} />}
        {activeTab === 'practice' && <AdminPractice refresh={refreshData} />}
        {activeTab === 'pay' && <AdminPay refresh={refreshData} />}
        {(activeTab as any) === 'slider' && <AdminSlider refresh={refreshData} />}
      </div>
    </motion.div>
  );
}

// --- Admin Sub-Components ---

function AdminNotif({ refresh }: any) {
  const [title, setTitle] = useState('');
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setLoading(true);
    await supabase.from('notifications').insert({ title, message: msg });
    setTitle(''); setMsg('');
    refresh();
    setLoading(false);
  };

  return (
    <div className="flex flex-col gap-4">
      <h3 className="font-bold">নতুন নোটিফিকেশন পাঠান</h3>
      <Input label="টাইটেল" value={title} onChange={(e: any) => setTitle(e.target.value)} />
      <Input label="মেসেজ" value={msg} onChange={(e: any) => setMsg(e.target.value)} />
      <Button onClick={handleSubmit} disabled={loading}>সাবমিট করুন</Button>
    </div>
  );
}

function AdminProg({ refresh }: any) {
  const [name, setName] = useState('');
  const [loc, setLoc] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [contact, setContact] = useState('');
  const [loading, setLoading] = useState(false);
  const [existingProgs, setExistingProgs] = useState<any[]>([]);

  useEffect(() => {
    fetchProgs();
  }, []);

  const fetchProgs = async () => {
    const { data } = await supabase.from('programs').select('*').order('created_at', { ascending: false });
    if (data) setExistingProgs(data);
  };

  const handleSubmit = async () => {
    if (!name || !loc || !date) {
      alert('সবগুলো তথ্য পূরণ করুন!');
      return;
    }
    setLoading(true);
    try {
      const { error } = await supabase.from('programs').insert({ 
        name, 
        location: loc, 
        date, 
        time, 
        emergency_contact: contact,
        status: 'pending' // Default status
      });
      if (error) throw error;
      
      setName(''); setLoc(''); setDate(''); setTime(''); setContact('');
      await refresh();
      await fetchProgs();
      alert('প্রোগ্রাম সফলভাবে যোগ করা হয়েছে!');
    } catch (err: any) {
      alert('ত্রুটি: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id: string, newStatus: string) => {
    const { error } = await supabase.from('programs').update({ status: newStatus }).eq('id', id);
    if (!error) {
      fetchProgs();
      refresh();
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-700">
        <h3 className="font-bold text-blue-600">নতুন প্রোগ্রাম যোগ করুন</h3>
        <Input label="পূজার নাম" value={name} onChange={(e: any) => setName(e.target.value)} />
        <Input label="স্থান" value={loc} onChange={(e: any) => setLoc(e.target.value)} />
        <div className="grid grid-cols-2 gap-3">
          <Input label="তারিখ" type="date" value={date} onChange={(e: any) => setDate(e.target.value)} />
          <Input label="সময়" type="time" value={time} onChange={(e: any) => setTime(e.target.value)} />
        </div>
        <Input label="ইমারজেন্সি কন্টাক্ট" value={contact} onChange={(e: any) => setContact(e.target.value)} />
        <Button onClick={handleSubmit} disabled={loading}>সেভ করুন</Button>
      </div>

      <div className="flex flex-col gap-3">
        <h3 className="font-bold">প্রোগ্রাম লিস্ট ও স্ট্যাটাস আপডেট</h3>
        {existingProgs.map((p) => (
          <div key={p.id} className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm">
            <div className="flex justify-between items-start mb-2">
              <div>
                <p className="font-bold text-sm">{p.name}</p>
                <p className="text-[10px] text-slate-500">{p.date}</p>
              </div>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                p.status === 'finished' ? 'bg-green-100 text-green-600' :
                p.status === 'canceled' ? 'bg-red-100 text-red-600' :
                'bg-yellow-100 text-yellow-600'
              }`}>
                {p.status === 'finished' ? 'সম্পন্ন' : p.status === 'canceled' ? 'বাতিল' : 'পেন্ডিং'}
              </span>
            </div>
            <div className="flex gap-2 mt-3">
              <button 
                onClick={() => updateStatus(p.id, 'active')}
                className="flex-1 text-[10px] py-1.5 bg-blue-50 dark:bg-blue-900/20 text-blue-600 rounded-lg font-bold"
              >
                অ্যাক্টিভ
              </button>
              <button 
                onClick={() => updateStatus(p.id, 'finished')}
                className="flex-1 text-[10px] py-1.5 bg-green-50 dark:bg-green-900/20 text-green-600 rounded-lg font-bold"
              >
                সম্পন্ন
              </button>
              <button 
                onClick={() => updateStatus(p.id, 'canceled')}
                className="flex-1 text-[10px] py-1.5 bg-red-50 dark:bg-red-900/20 text-red-600 rounded-lg font-bold"
              >
                বাতিল
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function AdminPractice({ refresh }: any) {
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [loc, setLoc] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setLoading(true);
    await supabase.from('practice_schedule').insert({ date, time, location: loc });
    setDate(''); setTime(''); setLoc('');
    refresh();
    setLoading(false);
  };

  return (
    <div className="flex flex-col gap-4">
      <h3 className="font-bold">প্র্যাকটিস শিডিউল আপডেট</h3>
      <Input label="তারিখ" type="date" value={date} onChange={(e: any) => setDate(e.target.value)} />
      <Input label="সময়" type="time" value={time} onChange={(e: any) => setTime(e.target.value)} />
      <Input label="স্থান" value={loc} onChange={(e: any) => setLoc(e.target.value)} />
      <Button onClick={handleSubmit} disabled={loading}>আপডেট করুন</Button>
    </div>
  );
}

function AdminPay({ refresh }: any) {
  const [userId, setUserId] = useState('');
  const [progName, setProgName] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState('');
  const [members, setMembers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    supabase.from('profiles').select('id, full_name').then(({ data }) => {
      if (data) setMembers(data);
    });
  }, []);

  const handleSubmit = async () => {
    setLoading(true);
    await supabase.from('payments').insert({ user_id: userId, program_name: progName, amount: Number(amount), date });
    setUserId(''); setProgName(''); setAmount(''); setDate('');
    refresh();
    setLoading(false);
  };

  return (
    <div className="flex flex-col gap-4">
      <h3 className="font-bold">মেম্বার পেমেন্ট যুক্ত করুন</h3>
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium">মেম্বার সিলেক্ট করুন</label>
        <select 
          value={userId} 
          onChange={(e: any) => setUserId(e.target.value)}
          className="px-4 py-2 rounded-lg border bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 focus:ring-2 focus:ring-blue-500 outline-none"
        >
          <option value="">সিলেক্ট করুন</option>
          {members.map(m => <option key={m.id} value={m.id}>{m.full_name}</option>)}
        </select>
      </div>
      <Input label="প্রোগ্রামের নাম" value={progName} onChange={(e: any) => setProgName(e.target.value)} />
      <Input label="টাকার পরিমাণ" type="number" value={amount} onChange={(e: any) => setAmount(e.target.value)} />
      <Input label="তারিখ" type="date" value={date} onChange={(e: any) => setDate(e.target.value)} />
      <Button onClick={handleSubmit} disabled={loading}>পেমেন্ট সেভ করুন</Button>
    </div>
  );
}

function AdminSlider({ refresh }: any) {
  const [slots, setSlots] = useState(['', '', '']);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    supabase.from('slider_images').select('*').order('order_index', { ascending: true }).limit(3).then(({ data }) => {
      if (data && data.length > 0) {
        const newSlots = ['', '', ''];
        data.forEach((img, idx) => {
          if (idx < 3) newSlots[idx] = img.url;
        });
        setSlots(newSlots);
      }
    });
  }, []);

  const handleSave = async () => {
    setLoading(true);
    try {
      // Delete all existing slider images
      const { error: delError } = await supabase.from('slider_images').delete().not('id', 'is', null);
      if (delError) throw delError;
      
      // Insert new slots
      const toInsert = slots
        .filter(url => url.trim() !== '')
        .map((url, idx) => ({ url, order_index: idx }));
      
      if (toInsert.length > 0) {
        const { error: insError } = await supabase.from('slider_images').insert(toInsert);
        if (insError) throw insError;
      }
      
      await refresh();
      alert('স্লাইডার সফলভাবে আপডেট হয়েছে!');
    } catch (err: any) {
      alert('ত্রুটি: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <h3 className="font-bold">স্লাইডার ইমেজ (৩টি সেকশন)</h3>
      <div className="flex flex-col gap-3">
        {slots.map((url, idx) => (
          <Input 
            key={idx}
            label={`ইমেজ URL ${idx + 1}`} 
            value={url} 
            onChange={(e: any) => {
              const newSlots = [...slots];
              newSlots[idx] = e.target.value;
              setSlots(newSlots);
            }} 
            placeholder="https://example.com/image.jpg" 
          />
        ))}
      </div>
      <Button onClick={handleSave} disabled={loading}>সবগুলো সেভ করুন</Button>
    </div>
  );
}

// --- Navigation ---

function BottomNav({ activeView, setView }: any) {
  const items = [
    { id: 'home', icon: Home, label: 'হোম' },
    { id: 'schedule', icon: Calendar, label: 'সিডিউল' },
    { id: 'payments', icon: CreditCard, label: 'সম্মানী' },
    { id: 'profile', icon: User, label: 'প্রোফাইল' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur-lg border-t border-slate-200 dark:border-slate-800 px-6 py-3 shadow-[0_-4px_15px_rgba(0,0,0,0.1)] transition-colors duration-500">
      <div className="max-w-md mx-auto flex items-center justify-between">
        {items.map((item) => (
          <button 
            key={item.id}
            onClick={() => setView(item.id)}
            className={`flex flex-col items-center gap-1 transition-all relative ${activeView === item.id ? 'text-blue-600 scale-110' : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300'}`}
          >
            <item.icon size={22} strokeWidth={activeView === item.id ? 2.5 : 2} />
            <span className="text-[10px] font-bold uppercase tracking-wider">{item.label}</span>
            {activeView === item.id && (
              <motion.div 
                layoutId="nav-indicator"
                className="absolute -top-3 w-8 h-1 bg-blue-600 rounded-full"
              />
            )}
          </button>
        ))}
      </div>
    </nav>
  );
}
