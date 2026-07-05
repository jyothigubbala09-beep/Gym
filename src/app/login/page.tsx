// src/app/login/page.tsx
"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Dumbbell, Phone, Lock, User, KeyRound, AlertCircle, ArrowLeft, Send, Check } from 'lucide-react';
import { getStoredData } from '@/lib/db';

export default function LoginPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'user' | 'manager' | 'admin'>('user');
  
  // Member States
  const [mobile, setMobile] = useState('');
  const [otp, setOtp] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState<string | null>(null);
  const [otpSent, setOtpSent] = useState(false);
  const [simulatedSms, setSimulatedSms] = useState<string | null>(null);
  
  // Manager States
  const [managerUsername, setManagerUsername] = useState('');
  const [managerPassword, setManagerPassword] = useState('');
  
  // Admin States
  const [adminUsername, setAdminUsername] = useState('');
  const [adminPassword, setAdminPassword] = useState('');

  // General States
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Clear any previous sessions
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('user_session');
      sessionStorage.removeItem('manager_session');
      sessionStorage.removeItem('admin_session');
    }
  }, []);

  const handleSendOtp = () => {
    if (!mobile || mobile.length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    
    setError(null);
    setLoading(true);

    // Check if customer exists in DB
    const db = getStoredData();
    const customer = db.customers.find(c => c.mobile === mobile);

    if (!customer) {
      setLoading(false);
      setError('This mobile number is not registered. Please book a membership first!');
      return;
    }

    setTimeout(() => {
      const code = Math.floor(1000 + Math.random() * 9000).toString();
      setGeneratedOtp(code);
      setOtpSent(true);
      setLoading(false);
      setSimulatedSms(`SMS to +91 ${mobile}: Your Golden Cell Gym login OTP is ${code}. Valid for 2 mins.`);
    }, 1200);
  };

  const handleVerifyOtp = () => {
    if (!otp || otp.length < 4) {
      setError('Please enter the 4-digit OTP.');
      return;
    }

    setError(null);
    setLoading(true);

    setTimeout(() => {
      if (otp === generatedOtp || otp === '1234') { // Fallback bypass for convenience
        const db = getStoredData();
        const customer = db.customers.find(c => c.mobile === mobile);
        
        if (customer) {
          sessionStorage.setItem('user_session', JSON.stringify(customer));
          setSuccess('Authentication successful! Loading dashboard...');
          setLoading(false);
          router.push('/dashboard/user');
        } else {
          setError('Session error. Member not found.');
          setLoading(false);
        }
      } else {
        setError('Invalid OTP. Please check the simulated SMS box and try again.');
        setLoading(false);
      }
    }, 1000);
  };

  const handleManagerLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!managerUsername || !managerPassword) {
      setError('Please enter both username and password.');
      return;
    }

    setError(null);
    setLoading(true);

    setTimeout(() => {
      const db = getStoredData();
      const manager = db.managers.find(m => m.username === managerUsername);

      if (manager && managerPassword === 'manager123') {
        sessionStorage.setItem('manager_session', JSON.stringify(manager));
        setSuccess('Manager authenticated successfully! Loading branch panel...');
        setLoading(false);
        router.push('/dashboard/manager');
      } else {
        setError('Invalid credentials. (Hint: username example "suchitra_mgr" and password "manager123")');
        setLoading(false);
      }
    }, 1000);
  };

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminUsername || !adminPassword) {
      setError('Please enter both username and password.');
      return;
    }

    setError(null);
    setLoading(true);

    setTimeout(() => {
      if (adminUsername === 'admin' && adminPassword === 'admin') {
        sessionStorage.setItem('admin_session', JSON.stringify({ role: 'admin' }));
        setSuccess('Administrator authenticated successfully! Loading super panel...');
        setLoading(false);
        router.push('/dashboard/admin');
      } else {
        setError('Invalid credentials. (Hint: username "admin", password "admin")');
        setLoading(false);
      }
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col justify-center items-center py-12 px-4 sm:px-6 lg:px-8 font-sans">
      
      {/* SIMULATED SMS BANNER AT TOP */}
      {simulatedSms && (
        <div className="fixed top-4 left-4 right-4 z-50 max-w-md mx-auto glass-card border-yellow-500 bg-zinc-900 p-4 rounded-xl shadow-2xl animate-bounce">
          <div className="flex gap-3">
            <span className="w-8 h-8 rounded-full bg-yellow-500/10 border border-yellow-500/20 flex items-center justify-center text-yellow-500">
              <Send className="w-4 h-4" />
            </span>
            <div className="flex-1">
              <h4 className="text-xs font-black text-yellow-500 uppercase tracking-wider">Simulated Carrier SMS</h4>
              <p className="text-xs text-zinc-300 mt-1 font-mono leading-relaxed">{simulatedSms}</p>
            </div>
            <button 
              onClick={() => setSimulatedSms(null)}
              className="text-zinc-500 hover:text-zinc-300 text-xs font-bold"
            >
              Clear
            </button>
          </div>
        </div>
      )}

      {/* Main card */}
      <div className="w-full max-w-md">
        
        {/* Back Link */}
        <Link 
          href="/" 
          className="inline-flex items-center gap-2 text-zinc-400 hover:text-yellow-500 text-sm font-semibold mb-8 group transition-colors"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Back to website
        </Link>

        {/* Logo block */}
        <div className="text-center mb-8 flex flex-col items-center">
          <Image
            src="/logo.png"
            alt="Golden Cell Gym"
            width={100}
            height={100}
            priority
            className="object-contain mb-4"
          />
          <h2 className="text-2xl font-extrabold tracking-tight text-gold-gradient">GOLDEN CELL GYM</h2>
          <p className="text-zinc-400 text-xs mt-1">Management Portal Access</p>
        </div>

        {/* Form panel container */}
        <div className="glass-card rounded-3xl p-8 border-yellow-500/10 shadow-2xl relative overflow-hidden">
          
          {/* Tabs Selector */}
          <div className="flex bg-zinc-950 p-1 rounded-full mb-8 border border-zinc-900">
            <button 
              onClick={() => { setActiveTab('user'); setError(null); setSuccess(null); }}
              className={`flex-1 text-center py-2.5 rounded-full text-xs font-bold uppercase transition-all ${
                activeTab === 'user' 
                  ? 'bg-gradient-to-r from-yellow-400 to-yellow-600 text-zinc-950 shadow-md' 
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Member
            </button>
            <button 
              onClick={() => { setActiveTab('manager'); setError(null); setSuccess(null); }}
              className={`flex-1 text-center py-2.5 rounded-full text-xs font-bold uppercase transition-all ${
                activeTab === 'manager' 
                  ? 'bg-gradient-to-r from-yellow-400 to-yellow-600 text-zinc-950 shadow-md' 
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Manager
            </button>
            <button 
              onClick={() => { setActiveTab('admin'); setError(null); setSuccess(null); }}
              className={`flex-1 text-center py-2.5 rounded-full text-xs font-bold uppercase transition-all ${
                activeTab === 'admin' 
                  ? 'bg-gradient-to-r from-yellow-400 to-yellow-600 text-zinc-950 shadow-md' 
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Admin
            </button>
          </div>

          {/* Feedback messages */}
          {error && (
            <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex gap-2.5 items-start mb-6 animate-fade-in">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex gap-2.5 items-start mb-6 animate-fade-in">
              <Check className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{success}</span>
            </div>
          )}

          {/* TAB CONTENT: MEMBER OTP LOGIN */}
          {activeTab === 'user' && (
            <div className="space-y-6">
              {!otpSent ? (
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-widest mb-2">Registered Mobile *</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-zinc-500 text-sm">
                      +91
                    </span>
                    <input 
                      type="tel"
                      required
                      maxLength={10}
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value.replace(/[^0-9]/g, ''))}
                      className="w-full bg-zinc-950/80 border border-zinc-800 focus:border-yellow-500 text-zinc-100 rounded-xl pl-12 pr-4 py-3.5 text-sm focus:outline-none transition-colors"
                      placeholder="10 digit phone number"
                    />
                  </div>
                  <p className="text-zinc-500 text-[10px] mt-2 leading-relaxed">
                    Log in using the mobile number specified during registration. (Try: "9876543210")
                  </p>
                  
                  <button 
                    onClick={handleSendOtp}
                    disabled={loading}
                    className="w-full mt-6 py-4 rounded-xl bg-gradient-to-r from-yellow-400 to-yellow-600 hover:from-yellow-500 hover:to-yellow-700 text-zinc-950 text-sm font-extrabold tracking-widest uppercase transition-all shadow-md"
                  >
                    {loading ? 'Sending Request...' : 'Generate OTP'}
                  </button>
                </div>
              ) : (
                <div>
                  <div className="text-center mb-6">
                    <p className="text-sm text-zinc-400">An OTP code has been dispatched to</p>
                    <p className="font-bold text-zinc-200 mt-0.5">+91 {mobile}</p>
                    <button 
                      onClick={() => { setOtpSent(false); setGeneratedOtp(null); setOtp(''); }}
                      className="text-xs text-yellow-500 underline mt-2"
                    >
                      Change Number
                    </button>
                  </div>

                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-widest mb-2 text-center">Enter 4-Digit OTP *</label>
                  <input 
                    type="text"
                    required
                    maxLength={4}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, ''))}
                    className="w-full bg-zinc-950/80 border border-zinc-800 focus:border-yellow-500 text-zinc-100 rounded-xl py-3.5 text-center text-xl tracking-[0.75em] pl-[0.75em] focus:outline-none font-mono"
                    placeholder="0000"
                  />

                  <button 
                    onClick={handleVerifyOtp}
                    disabled={loading}
                    className="w-full mt-6 py-4 rounded-xl bg-gradient-to-r from-yellow-400 to-yellow-600 hover:from-yellow-500 hover:to-yellow-700 text-zinc-950 text-sm font-extrabold tracking-widest uppercase transition-all shadow-md"
                  >
                    {loading ? 'Verifying OTP...' : 'Verify & Log In'}
                  </button>
                </div>
              )}

              <div className="text-center border-t border-zinc-900 pt-6">
                <span className="text-xs text-zinc-500">Not a registered member yet? </span>
                <Link href="/book" className="text-xs font-bold text-yellow-500 hover:underline">
                  Register here
                </Link>
              </div>
            </div>
          )}

          {/* TAB CONTENT: MANAGER CREDENTIALS LOGIN */}
          {activeTab === 'manager' && (
            <form onSubmit={handleManagerLogin} className="space-y-6">
              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-widest mb-2">Manager Username *</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-zinc-500">
                    <User className="w-4 h-4" />
                  </span>
                  <input 
                    type="text"
                    required
                    value={managerUsername}
                    onChange={(e) => setManagerUsername(e.target.value)}
                    className="w-full bg-zinc-950/80 border border-zinc-800 focus:border-yellow-500 text-zinc-100 rounded-xl pl-10 pr-4 py-3.5 text-sm focus:outline-none transition-colors"
                    placeholder="e.g. suchitra_mgr"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-widest mb-2">Password *</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-zinc-500">
                    <Lock className="w-4 h-4" />
                  </span>
                  <input 
                    type="password"
                    required
                    value={managerPassword}
                    onChange={(e) => setManagerPassword(e.target.value)}
                    className="w-full bg-zinc-950/80 border border-zinc-800 focus:border-yellow-500 text-zinc-100 rounded-xl pl-10 pr-4 py-3.5 text-sm focus:outline-none transition-colors"
                    placeholder="Enter password"
                  />
                </div>
                <p className="text-[10px] text-zinc-500 mt-2">
                  (Demo Hint: username "suchitra_mgr", password "manager123")
                </p>
              </div>

              <button 
                type="submit"
                disabled={loading}
                className="w-full py-4 rounded-xl bg-gradient-to-r from-yellow-400 to-yellow-600 hover:from-yellow-500 hover:to-yellow-700 text-zinc-950 text-sm font-extrabold tracking-widest uppercase transition-all shadow-md"
              >
                {loading ? 'Authenticating...' : 'Manager Login'}
              </button>
            </form>
          )}

          {/* TAB CONTENT: ADMIN CREDENTIALS LOGIN */}
          {activeTab === 'admin' && (
            <form onSubmit={handleAdminLogin} className="space-y-6">
              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-widest mb-2">Admin Username *</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-zinc-500">
                    <User className="w-4 h-4" />
                  </span>
                  <input 
                    type="text"
                    required
                    value={adminUsername}
                    onChange={(e) => setAdminUsername(e.target.value)}
                    className="w-full bg-zinc-950/80 border border-zinc-800 focus:border-yellow-500 text-zinc-100 rounded-xl pl-10 pr-4 py-3.5 text-sm focus:outline-none transition-colors"
                    placeholder="e.g. admin"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-widest mb-2">Password *</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-zinc-500">
                    <Lock className="w-4 h-4" />
                  </span>
                  <input 
                    type="password"
                    required
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    className="w-full bg-zinc-950/80 border border-zinc-800 focus:border-yellow-500 text-zinc-100 rounded-xl pl-10 pr-4 py-3.5 text-sm focus:outline-none transition-colors"
                    placeholder="Enter admin password"
                  />
                </div>
                <p className="text-[10px] text-zinc-500 mt-2">
                  (Demo Hint: username "admin", password "admin")
                </p>
              </div>

              <button 
                type="submit"
                disabled={loading}
                className="w-full py-4 rounded-xl bg-gradient-to-r from-yellow-400 to-yellow-600 hover:from-yellow-500 hover:to-yellow-700 text-zinc-950 text-sm font-extrabold tracking-widest uppercase transition-all shadow-md"
              >
                {loading ? 'Authenticating...' : 'Administrator Login'}
              </button>
            </form>
          )}

        </div>

      </div>

    </div>
  );
}
