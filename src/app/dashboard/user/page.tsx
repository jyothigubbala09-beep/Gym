// src/app/dashboard/user/page.tsx
"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { 
  Dumbbell, LogOut, ShieldCheck, MapPin, 
  Phone, Calendar, Download, User, Apple, 
  Activity, Bell, CreditCard, ChevronRight, Scale
} from 'lucide-react';
import { getStoredData, updateCustomer, Customer } from '@/lib/db';
import { QRCode } from '@/lib/qr';

export default function UserDashboard() {
  const router = useRouter();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [db, setDb] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'membership' | 'diet' | 'workout' | 'attendance' | 'payments' | 'profile' | 'notifications'>('membership');
  
  // Weight logging state
  const [newWeight, setNewWeight] = useState('');
  const [weightLogs, setWeightLogs] = useState<{ date: string; weight: number }[]>([]);
  
  // Profile update state
  const [profileName, setProfileName] = useState('');
  const [profileAddress, setProfileAddress] = useState('');
  const [profileEmergency, setProfileEmergency] = useState('');

  const [notifications, setNotifications] = useState<any[]>([]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const session = sessionStorage.getItem('user_session');
    if (!session) {
      router.push('/login');
      return;
    }

    try {
      const parsedSession = JSON.parse(session) as Customer;
      const database = getStoredData();
      setDb(database);
      
      // Load fresh details from db to reflect updates
      const freshCustomer = database.customers.find(c => c.id === parsedSession.id);
      if (freshCustomer) {
        setCustomer(freshCustomer);
        setProfileName(freshCustomer.name);
        setProfileAddress(freshCustomer.address);
        setProfileEmergency(freshCustomer.emergencyContact);
        setWeightLogs(freshCustomer.weightHistory || []);
        
        // Filter notifications relevant to their branch and user-specific alerts
        const globalNotifs = database.notifications.filter(n => n.branchId === 'all' || n.branchId === freshCustomer.branchId).map(n => ({
          id: n.id,
          title: n.title,
          message: n.message,
          date: n.date
        }));
        const personalNotifs = (freshCustomer.notifications || []).map(n => ({
          id: n.id,
          title: 'Direct Alert',
          message: n.message,
          date: n.date
        }));
        setNotifications([...personalNotifs, ...globalNotifs]);
      } else {
        // Fallback to session if not found in db
        setCustomer(parsedSession);
      }
    } catch (e) {
      router.push('/login');
    }
  }, [router]);

  const handleLogout = () => {
    sessionStorage.removeItem('user_session');
    router.push('/login');
  };

  const handleWeightLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customer || !newWeight) return;

    const loggedWeight = parseFloat(newWeight);
    if (isNaN(loggedWeight) || loggedWeight <= 0) return;

    const dateStr = new Date().toISOString().split('T')[0];
    
    // Add weight log
    const updatedWeightHistory = [...(customer.weightHistory || [])];
    // Check if entry for today exists
    const existingIdx = updatedWeightHistory.findIndex(w => w.date === dateStr);
    if (existingIdx !== -1) {
      updatedWeightHistory[existingIdx].weight = loggedWeight;
    } else {
      updatedWeightHistory.push({ date: dateStr, weight: loggedWeight });
    }

    const updatedCustomer: Customer = {
      ...customer,
      weight: loggedWeight,
      weightHistory: updatedWeightHistory,
    };

    // Save in state & DB
    setCustomer(updatedCustomer);
    setWeightLogs(updatedWeightHistory);
    updateCustomer(updatedCustomer);
    sessionStorage.setItem('user_session', JSON.stringify(updatedCustomer));
    setNewWeight('');
  };

  const handleProfileUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customer) return;

    const updatedCustomer: Customer = {
      ...customer,
      name: profileName,
      address: profileAddress,
      emergencyContact: profileEmergency,
    };

    setCustomer(updatedCustomer);
    updateCustomer(updatedCustomer);
    sessionStorage.setItem('user_session', JSON.stringify(updatedCustomer));
    alert('Profile updated successfully!');
  };

  const handleDownloadWorkoutFile = () => {
    if (!customer) return;
    const updatedCustomer: Customer = {
      ...customer,
      workoutPlanFile: customer.workoutPlanFile ? {
        ...customer.workoutPlanFile,
        downloadsCount: (customer.workoutPlanFile.downloadsCount || 0) + 1
      } : undefined
    };
    setCustomer(updatedCustomer);
    updateCustomer(updatedCustomer);
  };

  if (!customer) {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center">
        <p className="text-zinc-500 text-sm">Authenticating user portal...</p>
      </div>
    );
  }

  // Sidebar Menu Items
  const menuItems = [
    { id: 'membership', label: 'My Membership', icon: ShieldCheck },
    { id: 'diet', label: 'Diet Blueprint', icon: Apple },
    { id: 'workout', label: 'Workout Plan', icon: Dumbbell },
    { id: 'attendance', label: 'My Attendance', icon: Calendar },
    { id: 'payments', label: 'Payment Receipts', icon: CreditCard },
    { id: 'profile', label: 'Edit Profile', icon: User },
    { id: 'notifications', label: 'Alerts', icon: Bell, badge: notifications.length },
  ];

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col md:flex-row font-sans">
      
      {/* SIDEBAR */}
      <aside className="w-full md:w-64 bg-zinc-900/50 border-r border-zinc-900 flex flex-col justify-between p-6">
        <div className="space-y-8">
          
          {/* Logo brand */}
          <Link href="/" className="flex items-center gap-3">
            <Image
              src="/logo.png"
              alt="Golden Cell Gym"
              width={48}
              height={48}
              priority
              className="object-contain"
            />
            <div className="flex flex-col text-left">
              <span className="font-extrabold text-sm tracking-tight text-gold-gradient leading-none">GOLDEN CELL</span>
              <span className="text-[9px] uppercase font-bold tracking-widest text-red-500 mt-0.5">Member Panel</span>
            </div>
          </Link>

          {/* User profile brief */}
          <div className="p-4 rounded-2xl bg-zinc-950/60 border border-zinc-800/80 flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-yellow-500/10 border border-yellow-500/30 flex items-center justify-center text-yellow-500 font-bold text-sm">
              {customer.name.charAt(0)}
            </div>
            <div className="overflow-hidden">
              <h4 className="font-bold text-xs text-zinc-200 truncate">{customer.name}</h4>
              <p className="text-[9px] text-yellow-500 font-mono mt-0.5">{customer.id}</p>
            </div>
          </div>

          {/* Menu Navigation */}
          <nav className="space-y-1.5">
            {menuItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id as any)}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-xs font-bold transition-all ${
                    activeTab === item.id 
                      ? 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20' 
                      : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/30'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </div>
                  {item.badge ? (
                    <span className="px-2 py-0.5 text-[9px] font-black rounded-full bg-red-500 text-white leading-none">
                      {item.badge}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Logout bottom */}
        <button 
          onClick={handleLogout}
          className="w-full mt-8 flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold text-red-400 hover:text-red-300 hover:bg-red-500/5 transition-all"
        >
          <LogOut className="w-4 h-4" />
          <span>Exit Dashboard</span>
        </button>
      </aside>

      {/* DASHBOARD CONTENT BODY */}
      <main className="flex-1 p-6 md:p-10 max-w-4xl mx-auto w-full">
        
        {/* TAB 1: MEMBERSHIP PASS */}
        {activeTab === 'membership' && (
          <div className="space-y-8 animate-fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-100">MY MEMBERSHIP CARD</h1>
                <p className="text-zinc-400 text-xs mt-1">Digital membership access pass and receipt portal.</p>
              </div>
              
              <span className={`px-4 py-1.5 rounded-full text-xs font-black uppercase border tracking-widest ${
                customer.status === 'active' 
                  ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                  : customer.status === 'expiring'
                  ? 'bg-yellow-500/10 border-yellow-500/20 text-yellow-400 animate-pulse'
                  : 'bg-red-500/10 border-red-500/20 text-red-400'
              }`}>
                {customer.status}
              </span>
            </div>

            {/* Pass display */}
            <div className="glass-card rounded-3xl p-8 bg-gradient-to-br from-zinc-900 via-zinc-950 to-zinc-900 border-yellow-500/20 flex flex-col md:flex-row justify-between items-center gap-8 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-yellow-500/5 rounded-full blur-3xl" />
              
              <div className="space-y-6 flex-1 w-full text-center md:text-left">
                <div className="flex items-center gap-3 justify-center md:justify-start">
                  <span className="w-9 h-9 rounded-lg bg-gradient-to-br from-yellow-400 to-yellow-600 flex items-center justify-center text-zinc-950">
                    <Dumbbell className="w-5 h-5 stroke-[2.5]" />
                  </span>
                  <div>
                    <h3 className="font-extrabold text-base text-gold-gradient tracking-tight leading-none">GOLDEN CELL GYM</h3>
                    <span className="text-[8px] uppercase font-bold tracking-widest text-zinc-500">Official Member Pass</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-left text-xs">
                  <div>
                    <p className="text-zinc-500 font-semibold tracking-wider text-[9px] uppercase">Member Name</p>
                    <p className="font-bold text-zinc-200 mt-0.5">{customer.name}</p>
                  </div>
                  <div>
                    <p className="text-zinc-500 font-semibold tracking-wider text-[9px] uppercase">Membership ID</p>
                    <p className="font-mono font-bold text-yellow-500 mt-0.5">{customer.id}</p>
                  </div>
                  <div>
                    <p className="text-zinc-500 font-semibold tracking-wider text-[9px] uppercase">Start Date</p>
                    <p className="text-zinc-300 font-medium mt-0.5">{customer.startDate}</p>
                  </div>
                  <div>
                    <p className="text-zinc-500 font-semibold tracking-wider text-[9px] uppercase">End Date</p>
                    <p className="text-zinc-300 font-medium mt-0.5">{customer.endDate}</p>
                  </div>
                </div>

                <div className="pt-4 border-t border-zinc-800/80 flex flex-col sm:flex-row gap-4 justify-between text-xs text-zinc-400">
                  <div className="flex items-center gap-2 justify-center md:justify-start">
                    <MapPin className="w-4 h-4 text-red-500" />
                    <span>Branch: {customer.branchId.toUpperCase()}</span>
                  </div>
                  <div className="flex items-center gap-2 justify-center md:justify-start">
                    <User className="w-4 h-4 text-yellow-500" />
                    <span>Personal Trainer: {customer.hasPersonalTrainer ? 'Active' : 'None'}</span>
                  </div>
                </div>
              </div>

              {/* QR pass representation */}
              <div className="p-3 bg-zinc-950 rounded-2xl border border-zinc-900">
                <QRCode value={customer.id} size={110} />
              </div>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="glass-card rounded-2xl p-5 border-zinc-800">
                <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">Membership Tier</p>
                <h4 className="text-lg font-black text-zinc-200 mt-1">
                  {customer.planId === '1month' ? '1 Month Kickstart' : customer.planId === '3months' ? '3 Months Intense' : '1 Year Golden Pass'}
                </h4>
              </div>
              <div className="glass-card rounded-2xl p-5 border-zinc-800">
                <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">Total Check-Ins</p>
                <h4 className="text-2xl font-black text-zinc-200 mt-1">{customer.attendance.length} Days</h4>
              </div>
              <div className="glass-card rounded-2xl p-5 border-zinc-800">
                <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">Personal Trainer</p>
                <h4 className={`text-lg font-black mt-1 ${customer.hasPersonalTrainer ? 'text-yellow-500' : 'text-zinc-400'}`}>
                  {customer.hasPersonalTrainer ? 'Active (₹1,000/mo)' : 'None'}
                </h4>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: DIET BLUEPRINT */}
        {activeTab === 'diet' && (
          <div className="space-y-8 animate-fade-in">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-100">DIET BLUEPRINT</h1>
              <p className="text-zinc-400 text-xs mt-1">Your customizable nutrition and calorie macro chart.</p>
            </div>

            {/* Uploaded PDF/Image Document Card */}
            {customer.dietPlanFile ? (
              <div className="glass-card rounded-2xl p-6 border-yellow-500/20 bg-yellow-500/5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="w-10 h-10 rounded-xl bg-yellow-500/10 border border-yellow-500/20 flex items-center justify-center text-yellow-500">
                      <Download className="w-5 h-5 animate-bounce" />
                    </span>
                    <div>
                      <h4 className="font-bold text-sm text-zinc-100">Assigned Diet Plan Document</h4>
                      <p className="text-[10px] text-zinc-400 mt-0.5">
                        File: <span className="font-semibold text-yellow-500">{customer.dietPlanFile.fileName}</span> ({customer.dietPlanFile.fileType.toUpperCase()}) | Uploaded on {customer.dietPlanFile.uploadDate}
                      </p>
                    </div>
                  </div>
                  
                  <a 
                    href={customer.dietPlanFile.fileData}
                    download={customer.dietPlanFile.fileName}
                    className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-yellow-400 to-yellow-600 hover:from-yellow-500 hover:to-yellow-700 text-zinc-950 text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2"
                  >
                    <Download className="w-4 h-4" /> Download Plan File
                  </a>
                </div>
              </div>
            ) : (
              <div className="p-6 rounded-2xl bg-zinc-900/10 border border-dashed border-zinc-800 text-zinc-500 text-xs text-center">
                No diet plan PDF or Image chart has been uploaded by your manager yet.
              </div>
            )}

            {customer.dietPlan && customer.dietPlan.length > 0 ? (
              <div className="glass-card rounded-2xl overflow-hidden border-zinc-800">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-zinc-950 text-zinc-400 uppercase font-black border-b border-zinc-800/80">
                      <th className="p-4">Meal</th>
                      <th className="p-4">Food Items</th>
                      <th className="p-4 text-right">Calories</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/80 text-zinc-300">
                    {customer.dietPlan.map((d: any, idx: number) => (
                      <tr key={idx} className="hover:bg-zinc-900/40">
                        <td className="p-4 font-bold text-zinc-100">{d.meal}</td>
                        <td className="p-4 leading-relaxed">{d.items}</td>
                        <td className="p-4 text-right font-semibold text-yellow-500">{d.calories} kcal</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-12 text-center bg-zinc-900/20 border border-dashed border-zinc-800 rounded-3xl">
                <p className="text-zinc-500 text-sm">No regular diet log macro assigned. Contact your branch manager to set one up!</p>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: WORKOUT PLANS */}
        {activeTab === 'workout' && (
          <div className="space-y-8 animate-fade-in text-left">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-100 font-sans">WORKOUT BLUEPRINT</h1>
              <p className="text-zinc-400 text-xs mt-1">Your weekly exercise routine card and assigned plan logs.</p>
            </div>

            {/* Custom Assigned Workout File Card */}
            {customer.workoutPlanFile ? (
              <div className="glass-card rounded-2xl p-6 border-zinc-800 space-y-4">
                <h3 className="text-sm font-bold text-yellow-500 uppercase tracking-widest border-b border-zinc-900 pb-2 flex items-center gap-2">
                  <Dumbbell className="w-4 h-4 text-yellow-500" /> Assigned Training Chart
                </h3>
                
                {customer.workoutPlanFile.fileType === 'text' ? (
                  <div className="space-y-4">
                    <p className="text-xs text-zinc-300 leading-relaxed bg-zinc-955/80 p-4 rounded-xl border border-zinc-850 font-mono whitespace-pre-line">
                      {customer.workoutPlanFile.fileData}
                    </p>
                    <p className="text-[10px] text-zinc-550 font-mono">Assigned date: {customer.workoutPlanFile.uploadDate}</p>
                  </div>
                ) : (
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-zinc-950/60 p-4 rounded-xl border border-zinc-850">
                    <div className="overflow-hidden">
                      <h4 className="font-bold text-xs text-zinc-200 truncate">{customer.workoutPlanFile.fileName}</h4>
                      <p className="text-[9px] text-zinc-500 font-mono mt-1">Format: {customer.workoutPlanFile.fileType.toUpperCase()} | Assigned: {customer.workoutPlanFile.uploadDate}</p>
                    </div>
                    
                    <a
                      href={customer.workoutPlanFile.fileData}
                      download={customer.workoutPlanFile.fileName}
                      onClick={handleDownloadWorkoutFile}
                      className="px-4 py-2 bg-yellow-500 hover:bg-yellow-600 text-zinc-950 font-extrabold text-[10px] uppercase tracking-wider rounded-lg flex items-center gap-1.5 shadow-sm transition-all whitespace-nowrap"
                    >
                      <Download className="w-3.5 h-3.5" /> Download Plan File
                    </a>
                  </div>
                )}
              </div>
            ) : null}

            {customer.workoutPlan && customer.workoutPlan.length > 0 ? (
              <div className="space-y-6">
                {customer.workoutPlan.map((w: any, idx: number) => (
                  <div key={idx} className="glass-card rounded-2xl p-6 border-zinc-800 space-y-4">
                    <h3 className="text-sm font-bold text-zinc-300 uppercase tracking-widest border-b border-zinc-900 pb-2">
                      {w.day}
                    </h3>
                    
                    <div className="space-y-3">
                      {w.exercises.map((ex: any, eIdx: number) => (
                        <div key={eIdx} className="flex justify-between items-center text-xs">
                          <span className="text-zinc-200 font-semibold">{ex.name}</span>
                          <span className="text-zinc-400 bg-zinc-950 px-3 py-1 rounded border border-zinc-800/80">
                            {ex.sets} Sets x {ex.reps} Reps
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : !customer.workoutPlanFile ? (
              <div className="p-12 text-center bg-zinc-900/20 border border-dashed border-zinc-800 rounded-3xl">
                <p className="text-zinc-550 text-sm">No workout routine assigned. Contact your branch trainer to configure!</p>
              </div>
            ) : null}
          </div>
        )}

        {/* TAB 4: ATTENDANCE HISTORY */}
        {activeTab === 'attendance' && (
          <div className="space-y-8 animate-fade-in">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-100">ATTENDANCE LOGS</h1>
              <p className="text-zinc-400 text-xs mt-1">Your recent gym entry check-ins recorded at the gate.</p>
            </div>

            {customer.attendance && customer.attendance.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {customer.attendance.map((date, idx) => (
                  <div key={idx} className="glass-card rounded-xl p-4 border-zinc-800 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-3">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      <div>
                        <p className="text-zinc-500 text-[9px] uppercase tracking-wider font-semibold">Check In</p>
                        <p className="text-zinc-200 font-bold mt-0.5">{date}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-12 text-center bg-zinc-900/20 border border-dashed border-zinc-800 rounded-3xl">
                <p className="text-zinc-500 text-sm">No attendance records found yet. Checked in at gates to log entry!</p>
              </div>
            )}
          </div>
        )}

        {/* TAB 5: PAYMENT RECEIPTS */}
        {activeTab === 'payments' && (
          <div className="space-y-8 animate-fade-in">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-100">PAYMENT RECORDS</h1>
              <p className="text-zinc-400 text-xs mt-1">Download and print your payment invoices.</p>
            </div>

            <div className="glass-card rounded-2xl overflow-hidden border-zinc-800">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-zinc-950 text-zinc-400 uppercase font-black border-b border-zinc-800/80">
                    <th className="p-4">Receipt ID</th>
                    <th className="p-4">Plan Name</th>
                    <th className="p-4">Paid Date</th>
                    <th className="p-4">Method</th>
                    <th className="p-4 text-right">Amount</th>
                    <th className="p-4 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/80 text-zinc-300">
                  {customer.paymentHistory.map((pay: any, idx: number) => (
                    <tr key={idx} className="hover:bg-zinc-900/40">
                      <td className="p-4 font-mono text-zinc-400">{pay.invoiceId}</td>
                      <td className="p-4 font-bold text-zinc-200">{pay.planName}</td>
                      <td className="p-4">{pay.date}</td>
                      <td className="p-4">{pay.method}</td>
                      <td className="p-4 text-right">
                        <p className="font-bold text-zinc-100">₹{pay.amount.toLocaleString('en-IN')}</p>
                        {pay.trainerFee && pay.trainerFee > 0 ? (
                          <p className="text-[9px] text-yellow-500 font-semibold mt-0.5">Incl. PT: +₹{pay.trainerFee.toLocaleString('en-IN')}</p>
                        ) : null}
                      </td>
                      <td className="p-4 text-center">
                        <Link 
                          href={`/invoice/${customer.id}`}
                          className="px-3 py-1 bg-yellow-500/10 border border-yellow-500/20 rounded hover:bg-yellow-500/20 text-yellow-500 transition-colors"
                        >
                          View Link
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 6: EDIT PROFILE & WEIGHT LOGGER */}
        {activeTab === 'profile' && (
          <div className="space-y-8 animate-fade-in">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-100">PROFILE DETAILS</h1>
              <p className="text-zinc-400 text-xs mt-1">Configure profile details and log weight progress metrics.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Profile details form */}
              <div className="glass-card rounded-2xl p-6 border-zinc-800">
                <form onSubmit={handleProfileUpdate} className="space-y-5">
                  <h3 className="text-sm font-bold text-yellow-500 uppercase tracking-widest border-b border-zinc-900 pb-2">Modify Personal Info</h3>
                  
                  <div>
                    <label className="block text-[10px] font-semibold text-zinc-400 uppercase tracking-wider mb-2">Display Name</label>
                    <input 
                      type="text" 
                      required
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                      className="w-full bg-zinc-950 border border-zinc-800 text-zinc-200 rounded-lg px-3 py-2.5 text-xs focus:outline-none focus:border-yellow-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold text-zinc-400 uppercase tracking-wider mb-2">Residential Address</label>
                    <input 
                      type="text" 
                      required
                      value={profileAddress}
                      onChange={(e) => setProfileAddress(e.target.value)}
                      className="w-full bg-zinc-950 border border-zinc-800 text-zinc-200 rounded-lg px-3 py-2.5 text-xs focus:outline-none focus:border-yellow-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold text-zinc-400 uppercase tracking-wider mb-2">Emergency Contact</label>
                    <input 
                      type="text" 
                      required
                      value={profileEmergency}
                      onChange={(e) => setProfileEmergency(e.target.value)}
                      className="w-full bg-zinc-950 border border-zinc-800 text-zinc-200 rounded-lg px-3 py-2.5 text-xs focus:outline-none focus:border-yellow-500"
                    />
                  </div>

                  <button 
                    type="submit"
                    className="w-full py-3 rounded-lg bg-yellow-500 hover:bg-yellow-600 text-zinc-950 text-xs font-extrabold uppercase tracking-widest"
                  >
                    Save Changes
                  </button>
                </form>
              </div>

              {/* Weight logs & progression */}
              <div className="space-y-6">
                <div className="glass-card rounded-2xl p-6 border-zinc-800">
                  <form onSubmit={handleWeightLog} className="space-y-4">
                    <h3 className="text-sm font-bold text-yellow-500 uppercase tracking-widest border-b border-zinc-900 pb-2">Log Daily Weight</h3>
                    
                    <div className="flex gap-4">
                      <div className="flex-1 relative">
                        <input 
                          type="number" 
                          step="0.1"
                          required
                          value={newWeight}
                          onChange={(e) => setNewWeight(e.target.value)}
                          className="w-full bg-zinc-950 border border-zinc-800 text-zinc-200 rounded-lg px-3 py-2.5 text-xs focus:outline-none"
                          placeholder="Current Weight in kg"
                        />
                        <span className="absolute right-3 top-2.5 text-xs text-zinc-500">kg</span>
                      </div>
                      
                      <button 
                        type="submit"
                        className="px-5 rounded-lg bg-zinc-950 border border-zinc-850 hover:border-yellow-500 text-yellow-500 text-xs font-bold"
                      >
                        Log Entry
                      </button>
                    </div>
                  </form>
                </div>

                <div className="glass-card rounded-2xl p-6 border-zinc-800">
                  <h3 className="text-sm font-bold text-zinc-300 uppercase tracking-widest border-b border-zinc-900 pb-2 mb-4">Body weight log tracker</h3>
                  
                  {weightLogs.length > 0 ? (
                    <div className="space-y-2.5 max-h-48 overflow-y-auto pr-2">
                      {weightLogs.slice().reverse().map((w, idx) => (
                        <div key={idx} className="flex justify-between items-center text-xs py-1 border-b border-zinc-900/60 last:border-0">
                          <span className="text-zinc-500">{w.date}</span>
                          <span className="text-zinc-200 font-bold">{w.weight} kg</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-zinc-500 text-xs">No logged body weight measurements.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 7: NOTIFICATIONS */}
        {activeTab === 'notifications' && (
          <div className="space-y-8 animate-fade-in">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-100">SYSTEM ALERTS</h1>
              <p className="text-zinc-400 text-xs mt-1">Urgent updates from branch managers and administration.</p>
            </div>

            {notifications.length > 0 ? (
              <div className="space-y-4">
                {notifications.map((notif: any) => (
                  <div key={notif.id} className="glass-card rounded-2xl p-6 border-zinc-800 relative">
                    <div className="flex justify-between items-start gap-4">
                      <div>
                        <h4 className="font-bold text-sm text-zinc-100">{notif.title}</h4>
                        <p className="text-xs text-zinc-400 mt-2 leading-relaxed">{notif.message}</p>
                      </div>
                      <span className="text-[10px] text-zinc-500 whitespace-nowrap font-mono">{notif.date}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-12 text-center bg-zinc-900/20 border border-dashed border-zinc-800 rounded-3xl">
                <p className="text-zinc-500 text-sm">No notices or active alerts for this branch.</p>
              </div>
            )}
          </div>
        )}

      </main>

    </div>
  );
}
