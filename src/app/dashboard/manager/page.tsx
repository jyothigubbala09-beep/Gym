// src/app/dashboard/manager/page.tsx
"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { 
  Dumbbell, LogOut, Users, UserCheck, 
  Search, Plus, CheckCircle, XCircle, CreditCard, 
  MapPin, Clock, Edit2, Play, Pause, Bell, Calendar,
  UserPlus, AlertCircle, Apple, Download, User, Trash2, Info
} from 'lucide-react';
import { 
  getStoredData, saveStoredData, addCustomer, updateCustomer, 
  renewCustomerMembership, togglePauseCustomer, checkInCustomer,
  addTrainer, deleteTrainer, Customer, Trainer, Branch, Manager
} from '@/lib/db';

export default function ManagerDashboard() {
  const router = useRouter();
  const [manager, setManager] = useState<Manager | null>(null);
  const [branch, setBranch] = useState<Branch | null>(null);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [trainers, setTrainers] = useState<Trainer[]>([]);
  
  // Custom Diet Upload States
  const [dietCustomerId, setDietCustomerId] = useState('');
  const [dietFileName, setDietFileName] = useState('');
  const [dietFileType, setDietFileType] = useState<'pdf' | 'image'>('pdf');
  const [dietFileData, setDietFileData] = useState('');
  const [dietUploadSuccess, setDietUploadSuccess] = useState(false);

  // Expiring memberships filter state
  const [expiryFilter, setExpiryFilter] = useState<'all' | 'today' | '7days' | '30days' | 'expired'>('all');

  const [stats, setStats] = useState({
    expiringMembersCount: 0,
    activeMembersCount: 0,
    revenue: 0,
    ptMembersCount: 0,
    dietPlansCount: 0,
    workoutPlansCount: 0,
    recentDiets: [] as any[],
    recentWorkouts: [] as any[]
  });

  // Navigation state
  const [activeView, setActiveView] = useState<'members' | 'trainers' | 'checkin' | 'announce' | 'expiring' | 'diet' | 'workout' | 'fees'>('members');

  // Search/Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Modals & Action States
  const [showAddMember, setShowAddMember] = useState(false);
  const [showRenewMember, setShowRenewMember] = useState(false);
  const [showAddTrainer, setShowAddTrainer] = useState(false);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);

  // Form inputs - Add Member
  const [newMemberForm, setNewMemberForm] = useState({
    name: '', mobile: '', age: '', gender: 'Male' as 'Male' | 'Female' | 'Couple',
    height: '', weight: '', address: '', emergencyContact: '',
    planId: '1month' as '1month' | '3months' | '1year',
    hasPersonalTrainer: false,
  });

  // Form inputs - Renew
  const [renewPlanId, setRenewPlanId] = useState<'1month' | '3months' | '1year'>('1month');

  // Form inputs - Add Trainer
  const [newTrainerForm, setNewTrainerForm] = useState({
    name: '', specialty: '', experience: '', phone: ''
  });

  // Check-in entry state
  const [checkinId, setCheckinId] = useState('');
  const [checkinResult, setCheckinResult] = useState<{ success: boolean; message: string } | null>(null);

  // Notification state
  const [announceTitle, setAnnounceTitle] = useState('');
  const [announceMessage, setAnnounceMessage] = useState('');
  const [announceScope, setAnnounceScope] = useState<'branch' | 'all'>('branch');
  const [announceSuccess, setAnnounceSuccess] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const session = sessionStorage.getItem('manager_session');
    if (!session) {
      router.push('/login');
      return;
    }

    try {
      const parsedManager = JSON.parse(session) as Manager;
      setManager(parsedManager);
      loadFreshData(parsedManager.branchId);
    } catch (e) {
      router.push('/login');
    }
  }, [router]);

  const loadFreshData = (branchId?: string) => {
    const activeBranchId = branchId || manager?.branchId;
    if (!activeBranchId) return;

    const db = getStoredData();
    
    // Load Branch
    const foundBranch = db.branches.find(b => b.id === activeBranchId);
    if (foundBranch) setBranch(foundBranch);

    // Filter local customers & trainers
    const localCustomers = db.customers.filter(c => c.branchId === activeBranchId);
    const localTrainers = db.trainers.filter(t => t.branchId === activeBranchId);
    
    setCustomers(localCustomers);
    setTrainers(localTrainers);

    // Calculate metrics
    // 1. Expiring Memberships Count (<= 30 days remaining or expired/expiring status)
    const expiringMems = localCustomers.filter(c => {
      const expiry = new Date(c.endDate);
      const today = new Date();
      today.setHours(0,0,0,0);
      const diffTime = expiry.getTime() - today.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays <= 30 || c.status === 'expired' || c.status === 'expiring';
    }).length;

    // 2. Active Members
    const activeMems = localCustomers.filter(c => c.status === 'active' || c.status === 'expiring').length;

    // 3. Revenue
    let totalRev = 0;
    localCustomers.forEach(c => {
      c.paymentHistory.forEach(p => {
        if (p.status === 'success') {
          totalRev += p.amount;
        }
      });
    });

    // 4. Personal Training Members
    const ptCount = localCustomers.filter(c => c.hasPersonalTrainer).length;

    // 5. Uploaded Diet Plans count
    const dietCount = localCustomers.filter(c => c.dietPlanFile).length;

    // 6. Uploaded Workout Plans count
    const workoutCount = localCustomers.filter(c => c.workoutPlanFile).length;

    // Recently uploaded diet plans
    const recentDiets = localCustomers
      .filter(c => c.dietPlanFile)
      .map(c => ({
        id: c.id,
        customerName: c.name,
        fileName: c.dietPlanFile!.fileName,
        fileType: c.dietPlanFile!.fileType,
        uploadDate: c.dietPlanFile!.uploadDate
      }))
      .sort((a, b) => new Date(b.uploadDate).getTime() - new Date(a.uploadDate).getTime())
      .slice(0, 5);

    // Recently uploaded workout plans
    const recentWorkouts = localCustomers
      .filter(c => c.workoutPlanFile)
      .map(c => ({
        id: c.id,
        customerName: c.name,
        fileName: c.workoutPlanFile!.fileName,
        fileType: c.workoutPlanFile!.fileType,
        uploadDate: c.workoutPlanFile!.uploadDate
      }))
      .sort((a, b) => new Date(b.uploadDate).getTime() - new Date(a.uploadDate).getTime())
      .slice(0, 5);

    setStats({
      expiringMembersCount: expiringMems,
      activeMembersCount: activeMems,
      revenue: totalRev,
      ptMembersCount: ptCount,
      dietPlansCount: dietCount,
      workoutPlansCount: workoutCount,
      recentDiets: recentDiets,
      recentWorkouts: recentWorkouts
    });
  };

  const handleLogout = () => {
    sessionStorage.removeItem('manager_session');
    router.push('/login');
  };

  const handleAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manager || !newMemberForm.name || !newMemberForm.mobile || !newMemberForm.age) return;

    const db = getStoredData();
    const price = db.systemSettings.plans[newMemberForm.planId];
    const startDate = new Date().toISOString().split('T')[0];
    const sDate = new Date();
    if (newMemberForm.planId === '1month') {
      sDate.setMonth(sDate.getMonth() + 1);
    } else if (newMemberForm.planId === '3months') {
      sDate.setMonth(sDate.getMonth() + 3);
    } else {
      sDate.setFullYear(sDate.getFullYear() + 1);
    }
    const endDate = sDate.toISOString().split('T')[0];

    addCustomer({
      name: newMemberForm.name,
      mobile: newMemberForm.mobile,
      age: parseInt(newMemberForm.age),
      gender: newMemberForm.gender,
      height: parseFloat(newMemberForm.height || '170'),
      weight: parseFloat(newMemberForm.weight || '70'),
      address: newMemberForm.address || 'Address info placeholder',
      emergencyContact: newMemberForm.emergencyContact || 'Emergency Contact - 9999999999',
      branchId: manager.branchId,
      planId: newMemberForm.planId,
      planPrice: price,
      startDate: startDate,
      endDate: endDate,
      status: 'active',
      hasPersonalTrainer: newMemberForm.hasPersonalTrainer,
      trainerFee: 1000,
    });

    setShowAddMember(false);
    setNewMemberForm({
      name: '', mobile: '', age: '', gender: 'Male',
      height: '', weight: '', address: '', emergencyContact: '', planId: '1month',
      hasPersonalTrainer: false
    });
    
    loadFreshData(manager.branchId);
  };

  const handleRenewMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manager || !selectedCustomerId) return;

    const todayStr = new Date().toISOString().split('T')[0];
    renewCustomerMembership(selectedCustomerId, renewPlanId, todayStr);

    setShowRenewMember(false);
    setSelectedCustomerId(null);
    loadFreshData(manager.branchId);
  };

  const handleTogglePause = (id: string) => {
    if (!manager) return;
    togglePauseCustomer(id);
    loadFreshData(manager.branchId);
  };

  const handleAddTrainer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manager || !newTrainerForm.name || !newTrainerForm.specialty) return;

    addTrainer({
      name: newTrainerForm.name,
      specialty: newTrainerForm.specialty,
      experience: newTrainerForm.experience || '3 Years',
      phone: newTrainerForm.phone || '+91 99999 88888',
      branchId: manager.branchId
    });

    setShowAddTrainer(false);
    setNewTrainerForm({ name: '', specialty: '', experience: '', phone: '' });
    loadFreshData(manager.branchId);
  };

  const handleDeleteTrainer = (id: string) => {
    if (!manager) return;
    deleteTrainer(id);
    loadFreshData(manager.branchId);
  };

  const handleCheckinLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manager || !checkinId) return;

    const todayStr = new Date().toISOString().split('T')[0];
    const res = checkInCustomer(checkinId.trim(), todayStr);
    
    setCheckinResult(res);
    setCheckinId('');
    loadFreshData(manager.branchId);

    setTimeout(() => {
      setCheckinResult(null);
    }, 4000);
  };

  const handleAnnounceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manager || !announceTitle || !announceMessage) return;

    const db = getStoredData();
    const newNotif = {
      id: 'not_' + Date.now().toString(),
      title: announceTitle,
      message: announceMessage,
      date: new Date().toISOString().split('T')[0],
      branchId: announceScope === 'branch' ? manager.branchId : 'all',
      readBy: []
    };

    db.notifications.unshift(newNotif);
    saveStoredData(db);

    setAnnounceTitle('');
    setAnnounceMessage('');
    setAnnounceSuccess(true);
    
    setTimeout(() => {
      setAnnounceSuccess(false);
    }, 4000);
  };

  // Filter customers list
  const filteredCustomers = customers.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          c.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          c.mobile.includes(searchQuery);
    const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  if (!manager || !branch) {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center">
        <p className="text-zinc-500 text-sm">Authenticating branch portal...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col md:flex-row font-sans">
      
      {/* SIDEBAR */}
      <aside className="w-full md:w-64 bg-zinc-900/50 border-r border-zinc-900 flex flex-col justify-between p-6 flex-shrink-0">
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
              <span className="text-[9px] uppercase font-bold tracking-widest text-red-500 mt-0.5">Manager Panel</span>
            </div>
          </Link>

          {/* Manager profile brief */}
          <div className="p-4 rounded-2xl bg-zinc-950/60 border border-zinc-800/80 flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-yellow-500/10 border border-yellow-500/30 flex items-center justify-center text-yellow-500 font-bold text-sm">
              {manager.name.charAt(0)}
            </div>
            <div className="overflow-hidden">
              <h4 className="font-bold text-xs text-zinc-200 truncate">{manager.name}</h4>
              <p className="text-[9px] text-zinc-500 font-mono mt-0.5 truncate">{branch.name.split(' - ')[1] || branch.name} Manager</p>
            </div>
          </div>

          {/* Side Menu */}
          <nav className="space-y-1.5">
            <button
              onClick={() => setActiveView('members')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${
                activeView === 'members' 
                  ? 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20' 
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/30'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Members Control</span>
            </button>
            <button
              onClick={() => setActiveView('trainers')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${
                activeView === 'trainers' 
                  ? 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20' 
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/30'
              }`}
            >
              <UserCheck className="w-4 h-4" />
              <span>Coaching Staff</span>
            </button>
            <button
              onClick={() => setActiveView('checkin')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${
                activeView === 'checkin' 
                  ? 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20' 
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/30'
              }`}
            >
              <Calendar className="w-4 h-4" />
              <span>Gate Check-In Logger</span>
            </button>
            <button
              onClick={() => setActiveView('expiring')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${
                activeView === 'expiring' 
                  ? 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20' 
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/30'
              }`}
            >
              <AlertCircle className="w-4 h-4" />
              <span>Expiring Memberships</span>
            </button>
            <button
              onClick={() => setActiveView('diet')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${
                activeView === 'diet' 
                  ? 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20' 
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/30'
              }`}
            >
              <Apple className="w-4 h-4" />
              <span>Diet Plans Upload</span>
            </button>
            <button
              onClick={() => setActiveView('workout')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${
                activeView === 'workout' 
                  ? 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20' 
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/30'
              }`}
            >
              <Dumbbell className="w-4 h-4" />
              <span>Workout Plans Upload</span>
            </button>
            <button
              onClick={() => setActiveView('fees')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${
                activeView === 'fees' 
                  ? 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20' 
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/30'
              }`}
            >
              <Info className="w-4 h-4" />
              <span>Membership Fees</span>
            </button>
            <button
              onClick={() => setActiveView('announce')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${
                activeView === 'announce' 
                  ? 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20' 
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/30'
              }`}
            >
              <Bell className="w-4 h-4" />
              <span>Announcements</span>
            </button>
          </nav>
        </div>

        {/* Logout */}
        <button 
          onClick={handleLogout}
          className="w-full mt-8 flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold text-red-400 hover:text-red-300 hover:bg-red-500/5 transition-all"
        >
          <LogOut className="w-4 h-4" />
          <span>Exit Dashboard</span>
        </button>
      </aside>

      {/* DASHBOARD CONTENT BODY */}
      <main className="flex-1 p-6 md:p-10 overflow-y-auto max-w-5xl mx-auto w-full">
        
        {/* Title Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-900 pb-6 mb-8">
          <div>
            <h1 className="text-2xl font-black tracking-tight">{branch.name.toUpperCase()}</h1>
            <p className="text-zinc-400 text-xs mt-1">Branch management dashboard portal.</p>
          </div>
          <div className="flex items-center gap-2 text-xs text-zinc-400 bg-zinc-900/50 px-4 py-2 rounded-xl border border-zinc-800/80">
            <MapPin className="w-4 h-4 text-red-500 animate-pulse" />
            <span>{branch.location}</span>
          </div>
        </div>

        {/* METRICS GRID (6-Widget Stats Strip) */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6 mb-8 text-left">
          <div className="glass-card rounded-2xl p-4 border-zinc-800">
            <p className="text-[9px] text-zinc-500 uppercase tracking-wider font-bold">Expiring Plans</p>
            <h3 className="text-lg font-black text-red-400 mt-1">{stats.expiringMembersCount} Members</h3>
          </div>
          <div className="glass-card rounded-2xl p-4 border-zinc-800">
            <p className="text-[9px] text-zinc-500 uppercase tracking-wider font-bold">Active Members</p>
            <h3 className="text-lg font-black text-zinc-200 mt-1">{stats.activeMembersCount} Members</h3>
          </div>
          <div className="glass-card rounded-2xl p-4 border-zinc-800">
            <p className="text-[9px] text-zinc-500 uppercase tracking-wider font-bold">Total Revenue</p>
            <h3 className="text-lg font-black text-gold-gradient mt-1">₹{stats.revenue.toLocaleString('en-IN')}</h3>
          </div>
          <div className="glass-card rounded-2xl p-4 border-zinc-800">
            <p className="text-[9px] text-zinc-500 uppercase tracking-wider font-bold">PT Enrolled</p>
            <h3 className="text-lg font-black text-yellow-500 mt-1">{stats.ptMembersCount} Members</h3>
          </div>
          <div className="glass-card rounded-2xl p-4 border-zinc-800">
            <p className="text-[9px] text-zinc-500 uppercase tracking-wider font-bold">Diet Plans</p>
            <h3 className="text-lg font-black text-emerald-400 mt-1">{stats.dietPlansCount} Assigned</h3>
          </div>
          <div className="glass-card rounded-2xl p-4 border-zinc-800">
            <p className="text-[9px] text-zinc-500 uppercase tracking-wider font-bold">Workout Plans</p>
            <h3 className="text-lg font-black text-blue-400 mt-1">{stats.workoutPlansCount} Assigned</h3>
          </div>
        </div>

        {/* VIEW 1: MEMBERS CONTROL */}
        {activeView === 'members' && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center justify-between">
              <div className="flex items-center gap-4 flex-1">
                {/* Search query input */}
                <div className="relative flex-1 max-w-sm">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-zinc-500">
                    <Search className="w-4 h-4" />
                  </span>
                  <input 
                    type="text" 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 focus:border-yellow-500 text-zinc-200 rounded-xl pl-9 pr-4 py-2.5 text-xs focus:outline-none"
                    placeholder="Search by ID, name, or phone..."
                  />
                </div>
                {/* Status select filter */}
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="bg-zinc-900 border border-zinc-800 text-zinc-300 rounded-xl px-3 py-2.5 text-xs focus:outline-none"
                >
                  <option value="all">All Statuses</option>
                  <option value="active">Active</option>
                  <option value="expiring">Expiring</option>
                  <option value="expired">Expired</option>
                  <option value="paused">Paused</option>
                </select>
              </div>

              <button 
                onClick={() => setShowAddMember(true)}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-yellow-400 to-yellow-600 hover:from-yellow-500 hover:to-yellow-700 text-zinc-950 text-xs font-black uppercase tracking-wider flex items-center gap-2"
              >
                <UserPlus className="w-4 h-4 stroke-[2.5]" /> Register Member
              </button>
            </div>

            {/* Members table */}
            <div className="glass-card rounded-2xl overflow-hidden border-zinc-800">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-zinc-950 text-zinc-400 font-bold uppercase tracking-wider border-b border-zinc-800/80">
                      <th className="p-4">Member ID</th>
                      <th className="p-4">Name / Contact</th>
                      <th className="p-4">Plan cycle</th>
                      <th className="p-4">Expiration</th>
                      <th className="p-4 text-center">Status</th>
                      <th className="p-4 text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/80 text-zinc-300">
                    {filteredCustomers.length > 0 ? (
                      filteredCustomers.map((c) => (
                        <tr key={c.id} className="hover:bg-zinc-900/40">
                          <td className="p-4 font-mono font-bold text-yellow-500">{c.id}</td>
                          <td className="p-4">
                            <p className="font-bold text-zinc-200">{c.name}</p>
                            <p className="text-[10px] text-zinc-500 mt-0.5">+91 {c.mobile}</p>
                          </td>
                          <td className="p-4">
                            <p className="font-semibold text-zinc-200">
                              {c.planId === '1month' ? '1 Month' : c.planId === '3months' ? '3 Months' : '1 Year'}
                            </p>
                            <p className="text-[10px] text-zinc-500 mt-0.5">₹{c.planPrice}</p>
                          </td>
                          <td className="p-4 font-mono">{c.endDate}</td>
                          <td className="p-4 text-center">
                            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                              c.status === 'active' 
                                ? 'bg-emerald-500/10 text-emerald-400' 
                                : c.status === 'expiring'
                                ? 'bg-yellow-500/10 text-yellow-400 animate-pulse'
                                : 'bg-red-500/10 text-red-400'
                            }`}>
                              {c.status}
                            </span>
                          </td>
                          <td className="p-4">
                            <div className="flex items-center justify-center gap-3">
                              <button 
                                onClick={() => { setSelectedCustomerId(c.id); setShowRenewMember(true); }}
                                title="Renew Membership"
                                className="p-2 rounded bg-zinc-950 border border-zinc-800 hover:border-yellow-500/50 hover:text-yellow-500 text-zinc-400 transition-colors"
                              >
                                <CreditCard className="w-3.5 h-3.5" />
                              </button>
                              <button 
                                onClick={() => handleTogglePause(c.id)}
                                title={c.status === 'paused' ? 'Resume Membership' : 'Pause Membership'}
                                className={`p-2 rounded bg-zinc-950 border border-zinc-800 hover:border-yellow-500/50 transition-colors ${
                                  c.status === 'paused' ? 'text-emerald-400 hover:text-emerald-300' : 'text-amber-500 hover:text-amber-400'
                                }`}
                              >
                                {c.status === 'paused' ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={6} className="p-12 text-center text-zinc-500">
                          No branch customers matched your search query.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* VIEW 2: COACHING STAFF */}
        {activeView === 'trainers' && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-400">Coaches at our branch</h3>
              <button 
                onClick={() => setShowAddTrainer(true)}
                className="px-4 py-2.5 rounded-xl border border-yellow-500/20 hover:border-yellow-500 text-yellow-500 hover:bg-yellow-500/5 text-xs font-black uppercase tracking-wider flex items-center gap-2"
              >
                <Plus className="w-4 h-4" /> Add Local Coach
              </button>
            </div>

            {/* Trainers grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {trainers.map((tr) => (
                <div key={tr.id} className="glass-card rounded-2xl p-6 border-zinc-800 flex flex-col justify-between gap-6 group">
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-yellow-500/10 border border-yellow-500/30 flex items-center justify-center text-yellow-500 font-bold">
                        {tr.name.charAt(0)}
                      </div>
                      <div>
                        <h4 className="font-bold text-zinc-200">{tr.name}</h4>
                        <p className="text-[10px] text-zinc-500 mt-0.5">{tr.specialty}</p>
                      </div>
                    </div>
                    
                    <div className="space-y-1.5 text-xs text-zinc-400 pt-4 border-t border-zinc-900">
                      <p>Experience: <strong className="text-zinc-300">{tr.experience}</strong></p>
                      <p>Contact: <strong className="text-zinc-300">{tr.phone}</strong></p>
                    </div>
                  </div>

                  <button 
                    onClick={() => handleDeleteTrainer(tr.id)}
                    className="w-full py-2.5 rounded-lg border border-red-500/10 hover:border-red-500 text-red-500 hover:bg-red-500/5 text-xs font-bold"
                  >
                    Remove Staff
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* VIEW 3: GATE CHECK-IN LOGGER */}
        {activeView === 'checkin' && (
          <div className="space-y-8 animate-fade-in max-w-xl mx-auto py-12">
            <div className="text-center space-y-2">
              <span className="w-12 h-12 rounded-2xl bg-yellow-500/10 border border-yellow-500/20 flex items-center justify-center text-yellow-500 mx-auto">
                <Clock className="w-6 h-6 animate-pulse" />
              </span>
              <h3 className="text-xl font-bold">Front-Desk Gate check-in</h3>
              <p className="text-xs text-zinc-400 leading-relaxed max-w-xs mx-auto">
                Manually record attendance for gym entries by checking in membership numbers.
              </p>
            </div>

            {/* Checkin response box */}
            {checkinResult && (
              <div className={`p-4 rounded-xl text-xs flex gap-3 items-start animate-fade-in ${
                checkinResult.success 
                  ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400' 
                  : 'bg-red-500/10 border border-red-500/20 text-red-400'
              }`}>
                {checkinResult.success ? <CheckCircle className="w-5 h-5 flex-shrink-0" /> : <XCircle className="w-5 h-5 flex-shrink-0" />}
                <span>{checkinResult.message}</span>
              </div>
            )}

            <form onSubmit={handleCheckinLog} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-widest mb-2 text-center">Membership barcode/ID *</label>
                <input 
                  type="text" 
                  required
                  value={checkinId}
                  onChange={(e) => setCheckinId(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 focus:border-yellow-500 text-zinc-200 rounded-xl px-4 py-4 text-center font-mono text-xl uppercase tracking-widest focus:outline-none"
                  placeholder="GCG-XXXXXX"
                />
              </div>
              
              <button 
                type="submit"
                className="w-full py-4 rounded-xl bg-gradient-to-r from-yellow-400 to-yellow-600 text-zinc-950 text-xs font-black uppercase tracking-widest"
              >
                Log Check-in Entry
              </button>
            </form>
          </div>
        )}

        {/* VIEW 4: ANNOUNCEMENTS */}
        {activeView === 'announce' && (
          <div className="space-y-6 max-w-xl mx-auto py-12 animate-fade-in">
            <div className="text-center space-y-2 mb-8">
              <span className="w-12 h-12 rounded-2xl bg-yellow-500/10 border border-yellow-500/20 flex items-center justify-center text-yellow-500 mx-auto">
                <Bell className="w-6 h-6" />
              </span>
              <h3 className="text-xl font-bold">Broadcast Notices</h3>
              <p className="text-xs text-zinc-400 leading-relaxed max-w-xs mx-auto">
                Publish announcements that display directly on member dashboards.
              </p>
            </div>

            {announceSuccess && (
              <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex gap-2.5 items-start animate-fade-in">
                <CheckCircle className="w-5 h-5 flex-shrink-0" />
                <span>Notice broadcasted successfully to all local members!</span>
              </div>
            )}

            <form onSubmit={handleAnnounceSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-widest mb-2">Notice Title *</label>
                <input 
                  type="text" 
                  required
                  value={announceTitle}
                  onChange={(e) => setAnnounceTitle(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 focus:border-yellow-500 text-zinc-200 rounded-xl px-4 py-3 text-xs focus:outline-none"
                  placeholder="e.g. Special Holiday Timings / Maintenance"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-widest mb-2">Notice Body Message *</label>
                <textarea 
                  rows={4}
                  required
                  value={announceMessage}
                  onChange={(e) => setAnnounceMessage(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 focus:border-yellow-500 text-zinc-200 rounded-xl px-4 py-3 text-xs focus:outline-none resize-none"
                  placeholder="Type the message that members will read..."
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-widest mb-2">Notice Target Scope *</label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer text-xs">
                    <input 
                      type="radio" 
                      name="scope"
                      checked={announceScope === 'branch'}
                      onChange={() => setAnnounceScope('branch')}
                      className="accent-yellow-500" 
                    />
                    <span>Local Branch Members Only</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer text-xs">
                    <input 
                      type="radio" 
                      name="scope"
                      checked={announceScope === 'all'}
                      onChange={() => setAnnounceScope('all')}
                      className="accent-yellow-500" 
                    />
                    <span>All Branches (System Wide)</span>
                  </label>
                </div>
              </div>

              <button 
                type="submit"
                className="w-full py-4 rounded-xl bg-gradient-to-r from-yellow-400 to-yellow-600 text-zinc-950 text-xs font-black uppercase tracking-widest"
              >
                Send Broadcast Notice
              </button>
            </form>
          </div>
        )}

        {/* VIEW 5: EXPIRING MEMBERSHIPS */}
        {activeView === 'expiring' && (
          <ExpiringMembershipsPanel 
            customers={customers} 
            expiryFilter={expiryFilter} 
            setExpiryFilter={setExpiryFilter} 
            setSelectedCustomerId={setSelectedCustomerId} 
            setShowRenewMember={setShowRenewMember} 
          />
        )}

        {/* VIEW 6: DIET PLANS UPLOAD */}
        {activeView === 'diet' && (
          <DietPlansPanel 
            customers={customers}
            dietCustomerId={dietCustomerId}
            setDietCustomerId={setDietCustomerId}
            dietFileName={dietFileName}
            setDietFileName={setDietFileName}
            dietFileType={dietFileType}
            setDietFileType={setDietFileType}
            dietFileData={dietFileData}
            setDietFileData={setDietFileData}
            dietUploadSuccess={dietUploadSuccess}
            setDietUploadSuccess={setDietUploadSuccess}
            recentDiets={stats.recentDiets}
            loadFreshData={loadFreshData}
          />
        )}

        {/* VIEW 7: WORKOUT PLANS UPLOAD */}
        {activeView === 'workout' && (
          <WorkoutPlansPanel 
            customers={customers}
            loadFreshData={loadFreshData}
          />
        )}

        {/* VIEW 8: MEMBERSHIP FEES */}
        {activeView === 'fees' && (
          <MembershipFeesPanel 
            branch={branch}
            loadFreshData={loadFreshData}
          />
        )}

      </main>

      {/* ------------------------------------------------------------------ */}
      {/* DIALOG MODALS SECTION (SIMULATED WINDOW POPUPS) */}
      {/* ------------------------------------------------------------------ */}

      {/* MODAL 1: ADD MEMBER FORM */}
      {showAddMember && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-card rounded-3xl p-8 max-w-xl w-full border-yellow-500/20 max-h-[85vh] overflow-y-auto space-y-6">
            <div className="flex justify-between items-center border-b border-zinc-900 pb-4">
              <h3 className="text-lg font-bold text-zinc-100 flex items-center gap-2">
                <Users className="w-5 h-5 text-yellow-500" /> New Branch Registration
              </h3>
              <button 
                onClick={() => setShowAddMember(false)}
                className="text-zinc-500 hover:text-zinc-300"
              >
                <XCircle className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleAddMember} className="space-y-5 text-xs text-left">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-semibold text-zinc-400 uppercase mb-2">Member Name *</label>
                  <input 
                    type="text" required
                    value={newMemberForm.name}
                    onChange={(e) => setNewMemberForm({...newMemberForm, name: e.target.value})}
                    className="w-full bg-zinc-950 border border-zinc-800 text-zinc-200 rounded-lg px-3 py-2.5 focus:outline-none"
                    placeholder="Full name"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-zinc-400 uppercase mb-2">Mobile Number *</label>
                  <input 
                    type="tel" required maxLength={10}
                    value={newMemberForm.mobile}
                    onChange={(e) => setNewMemberForm({...newMemberForm, mobile: e.target.value.replace(/[^0-9]/g, '')})}
                    className="w-full bg-zinc-950 border border-zinc-800 text-zinc-200 rounded-lg px-3 py-2.5 focus:outline-none"
                    placeholder="10 digit number"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-[10px] font-semibold text-zinc-400 uppercase mb-2">Age *</label>
                  <input 
                    type="number" required min={12}
                    value={newMemberForm.age}
                    onChange={(e) => setNewMemberForm({...newMemberForm, age: e.target.value})}
                    className="w-full bg-zinc-950 border border-zinc-800 text-zinc-200 rounded-lg px-3 py-2.5 focus:outline-none text-center"
                    placeholder="Years"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-zinc-400 uppercase mb-2">Gender *</label>
                  <select 
                    value={newMemberForm.gender}
                    onChange={(e) => setNewMemberForm({...newMemberForm, gender: e.target.value as any})}
                    className="w-full bg-zinc-950 border border-zinc-800 text-zinc-200 rounded-lg px-2 py-2.5 focus:outline-none"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Couple">Couple</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-zinc-400 uppercase mb-2">Membership Plan *</label>
                  <select 
                    value={newMemberForm.planId}
                    onChange={(e) => setNewMemberForm({...newMemberForm, planId: e.target.value as any})}
                    className="w-full bg-zinc-950 border border-zinc-800 text-zinc-200 rounded-lg px-2 py-2.5 focus:outline-none"
                  >
                    <option value="1month">1 Month - ₹1500</option>
                    <option value="3months">3 Months - ₹3600</option>
                    <option value="1year">1 Year - ₹8999</option>
                  </select>
                </div>
              </div>

              {/* PT Checkbox in registration modal */}
              <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-900">
                <label className="flex items-center gap-2 cursor-pointer text-xs select-none">
                  <input
                    type="checkbox"
                    checked={newMemberForm.hasPersonalTrainer}
                    onChange={(e) => setNewMemberForm({...newMemberForm, hasPersonalTrainer: e.target.checked})}
                    className="w-4 h-4 rounded bg-zinc-900 border-zinc-800 text-yellow-500 focus:ring-0 accent-yellow-500"
                  />
                  <div>
                    <p className="font-bold text-zinc-200">Personal Trainer Add-on</p>
                    <p className="text-[10px] text-zinc-500 mt-0.5">Adds ₹1,000 / month to the membership cost</p>
                  </div>
                </label>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-semibold text-zinc-400 uppercase mb-2">Height (cm)</label>
                  <input 
                    type="number"
                    value={newMemberForm.height}
                    onChange={(e) => setNewMemberForm({...newMemberForm, height: e.target.value})}
                    className="w-full bg-zinc-950 border border-zinc-800 text-zinc-200 rounded-lg px-3 py-2.5 focus:outline-none text-center"
                    placeholder="cm"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-zinc-400 uppercase mb-2">Weight (kg)</label>
                  <input 
                    type="number"
                    value={newMemberForm.weight}
                    onChange={(e) => setNewMemberForm({...newMemberForm, weight: e.target.value})}
                    className="w-full bg-zinc-950 border border-zinc-800 text-zinc-200 rounded-lg px-3 py-2.5 focus:outline-none text-center"
                    placeholder="kg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-zinc-400 uppercase mb-2">Address</label>
                <input 
                  type="text"
                  value={newMemberForm.address}
                  onChange={(e) => setNewMemberForm({...newMemberForm, address: e.target.value})}
                  className="w-full bg-zinc-950 border border-zinc-800 text-zinc-200 rounded-lg px-3 py-2.5 focus:outline-none"
                  placeholder="Street details"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-zinc-400 uppercase mb-2">Emergency Contact details</label>
                <input 
                  type="text"
                  value={newMemberForm.emergencyContact}
                  onChange={(e) => setNewMemberForm({...newMemberForm, emergencyContact: e.target.value})}
                  className="w-full bg-zinc-950 border border-zinc-800 text-zinc-200 rounded-lg px-3 py-2.5 focus:outline-none"
                  placeholder="Name (Relation) - Phone"
                />
              </div>

              <div className="flex gap-4 pt-4">
                <button 
                  type="button"
                  onClick={() => setShowAddMember(false)}
                  className="w-1/3 py-3 rounded-lg border border-zinc-800 text-zinc-300 font-bold hover:bg-zinc-900"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="w-2/3 py-3 rounded-lg bg-yellow-500 hover:bg-yellow-600 text-zinc-950 font-black uppercase tracking-wider"
                >
                  Register Account
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: RENEW MEMBERSHIP */}
      {showRenewMember && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-card rounded-3xl p-8 max-w-sm w-full border-yellow-500/20 space-y-6">
            <div className="flex justify-between items-center border-b border-zinc-900 pb-4">
              <h3 className="text-base font-bold text-zinc-100">
                Renew Subscription Plan
              </h3>
              <button 
                onClick={() => { setShowRenewMember(false); setSelectedCustomerId(null); }}
                className="text-zinc-500 hover:text-zinc-300"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleRenewMember} className="space-y-6 text-xs text-left">
              <div>
                <label className="block text-[10px] font-semibold text-zinc-400 uppercase mb-2">Member ID</label>
                <p className="font-mono text-sm font-bold text-yellow-500">{selectedCustomerId}</p>
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-zinc-400 uppercase mb-2">Select Plan Tier *</label>
                <select 
                  value={renewPlanId}
                  onChange={(e) => setRenewPlanId(e.target.value as any)}
                  className="w-full bg-zinc-950 border border-zinc-800 text-zinc-200 rounded-lg px-2 py-2.5 focus:outline-none"
                >
                  <option value="1month">1 Month Plan - ₹1500</option>
                  <option value="3months">3 Months Plan - ₹3600</option>
                  <option value="1year">1 Year Plan - ₹8999</option>
                </select>
              </div>

              <div className="flex gap-4">
                <button 
                  type="button"
                  onClick={() => { setShowRenewMember(false); setSelectedCustomerId(null); }}
                  className="w-1/3 py-3 rounded-lg border border-zinc-800 text-zinc-300 font-bold hover:bg-zinc-900"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="w-2/3 py-3 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-black uppercase tracking-wider"
                >
                  Authorize Renewal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: ADD TRAINER */}
      {showAddTrainer && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-card rounded-3xl p-8 max-w-sm w-full border-yellow-500/20 space-y-6">
            <div className="flex justify-between items-center border-b border-zinc-900 pb-4">
              <h3 className="text-base font-bold text-zinc-100">
                Register Local Trainer
              </h3>
              <button 
                onClick={() => setShowAddTrainer(false)}
                className="text-zinc-500 hover:text-zinc-300"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddTrainer} className="space-y-5 text-xs text-left">
              <div>
                <label className="block text-[10px] font-semibold text-zinc-400 uppercase mb-2">Trainer Name *</label>
                <input 
                  type="text" required
                  value={newTrainerForm.name}
                  onChange={(e) => setNewTrainerForm({...newTrainerForm, name: e.target.value})}
                  className="w-full bg-zinc-950 border border-zinc-800 text-zinc-200 rounded-lg px-3 py-2.5 focus:outline-none"
                  placeholder="e.g. Rohan Sharma"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-zinc-400 uppercase mb-2">Specialty *</label>
                <input 
                  type="text" required
                  value={newTrainerForm.specialty}
                  onChange={(e) => setNewTrainerForm({...newTrainerForm, specialty: e.target.value})}
                  className="w-full bg-zinc-950 border border-zinc-800 text-zinc-200 rounded-lg px-3 py-2.5 focus:outline-none"
                  placeholder="e.g. Strength / Fat Loss"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-semibold text-zinc-400 uppercase mb-2">Experience</label>
                  <input 
                    type="text"
                    value={newTrainerForm.experience}
                    onChange={(e) => setNewTrainerForm({...newTrainerForm, experience: e.target.value})}
                    className="w-full bg-zinc-950 border border-zinc-800 text-zinc-200 rounded-lg px-3 py-2.5 focus:outline-none"
                    placeholder="e.g. 5 Years"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-zinc-400 uppercase mb-2">Phone</label>
                  <input 
                    type="tel"
                    value={newTrainerForm.phone}
                    onChange={(e) => setNewTrainerForm({...newTrainerForm, phone: e.target.value})}
                    className="w-full bg-zinc-950 border border-zinc-800 text-zinc-200 rounded-lg px-3 py-2.5 focus:outline-none"
                    placeholder="Number"
                  />
                </div>
              </div>

              <div className="flex gap-4 pt-2">
                <button 
                  type="button"
                  onClick={() => setShowAddTrainer(false)}
                  className="w-1/3 py-3 rounded-lg border border-zinc-800 text-zinc-300 font-bold hover:bg-zinc-900"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="w-2/3 py-3 rounded-lg bg-yellow-500 hover:bg-yellow-600 text-zinc-950 font-black uppercase tracking-wider"
                >
                  Add Trainer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

// ------------------------------------------------------------------
// AUXILIARY PANELS FOR TABS
// ------------------------------------------------------------------

function ExpiringMembershipsPanel({
  customers,
  expiryFilter,
  setExpiryFilter,
  setSelectedCustomerId,
  setShowRenewMember
}: {
  customers: Customer[];
  expiryFilter: string;
  setExpiryFilter: (val: any) => void;
  setSelectedCustomerId: (id: string) => void;
  setShowRenewMember: (val: boolean) => void;
}) {
  const getDaysRemaining = (endDateStr: string) => {
    const today = new Date();
    today.setHours(0,0,0,0);
    const end = new Date(endDateStr);
    end.setHours(0,0,0,0);
    const diffTime = end.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const filtered = customers.filter(c => {
    const days = getDaysRemaining(c.endDate);
    if (expiryFilter === 'today') return days === 0;
    if (expiryFilter === '7days') return days >= 0 && days <= 7;
    if (expiryFilter === '30days') return days >= 0 && days <= 30;
    if (expiryFilter === 'expired') return days < 0;
    return days <= 30; // default to <= 30 Days expiring
  });

  return (
    <div className="space-y-6 animate-fade-in text-left">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-400">Expiring Memberships</h3>
          <p className="text-[10px] text-zinc-500 mt-1">Review, filter, and renew branch member plans.</p>
        </div>

        {/* Filter Toggle Buttons */}
        <div className="flex flex-wrap gap-2">
          {['all', 'today', '7days', '30days', 'expired'].map((f) => (
            <button
              key={f}
              onClick={() => setExpiryFilter(f as any)}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all border ${
                expiryFilter === f
                  ? 'bg-yellow-500/10 border-yellow-500/20 text-yellow-500'
                  : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {f === 'all' ? 'All (<= 30 Days)' : f === 'today' ? 'Today' : f === '7days' ? '7 Days' : f === '30days' ? '30 Days' : 'Expired'}
            </button>
          ))}
        </div>
      </div>

      <div className="glass-card rounded-2xl overflow-hidden border-zinc-800">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-zinc-950 text-zinc-400 font-bold uppercase tracking-wider border-b border-zinc-800/80">
              <th className="p-4">Customer Name</th>
              <th className="p-4">Contact Number</th>
              <th className="p-4">Branch Name</th>
              <th className="p-4">Plan Name</th>
              <th className="p-4">Expiry Date</th>
              <th className="p-4">Days Left</th>
              <th className="p-4 text-center">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/80 text-zinc-300">
            {filtered.length > 0 ? (
              filtered.map((c) => {
                const days = getDaysRemaining(c.endDate);
                return (
                  <tr key={c.id} className="hover:bg-zinc-900/40">
                    <td className="p-4">
                      <p className="font-bold text-zinc-200">{c.name}</p>
                      <p className="text-[10px] text-zinc-500 font-mono mt-0.5">{c.id}</p>
                    </td>
                    <td className="p-4 font-mono text-zinc-400">+91 {c.mobile}</td>
                    <td className="p-4 font-semibold text-zinc-300 capitalize">{c.branchId}</td>
                    <td className="p-4">{c.planId === '1month' ? '1 Month' : c.planId === '3months' ? '3 Months' : '1 Year'}</td>
                    <td className="p-4 text-zinc-400">{c.endDate}</td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        days < 0 
                          ? 'bg-red-500/10 text-red-400' 
                          : days === 0 
                          ? 'bg-yellow-500/10 text-yellow-500 animate-pulse' 
                          : days <= 7 
                          ? 'bg-yellow-500/10 text-yellow-400'
                          : 'bg-zinc-800 text-zinc-400'
                      }`}>
                        {days < 0 ? `Expired (${Math.abs(days)}d ago)` : days === 0 ? 'Today' : `${days} days`}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      <button
                        onClick={() => { setSelectedCustomerId(c.id); setShowRenewMember(true); }}
                        className="px-3 py-1.5 rounded bg-yellow-500 hover:bg-yellow-600 text-zinc-950 font-bold text-[10px] uppercase tracking-wider"
                      >
                        Renew
                      </button>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={7} className="p-12 text-center text-zinc-500">
                  No expiring memberships matched the current filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function DietPlansPanel({
  customers,
  dietCustomerId,
  setDietCustomerId,
  dietFileName,
  setDietFileName,
  dietFileType,
  setDietFileType,
  dietFileData,
  setDietFileData,
  dietUploadSuccess,
  setDietUploadSuccess,
  recentDiets,
  loadFreshData
}: any) {
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    setDietFileName(file.name);
    setDietFileType(file.type.includes('pdf') ? 'pdf' : 'image');

    const reader = new FileReader();
    reader.onloadend = () => {
      setDietFileData(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dietCustomerId || !dietFileData) return;

    const db = getStoredData();
    const idx = db.customers.findIndex(c => c.id === dietCustomerId);
    if (idx !== -1) {
      db.customers[idx].dietPlanFile = {
        fileName: dietFileName || 'diet_plan.pdf',
        fileType: dietFileType,
        fileData: dietFileData,
        uploadDate: new Date().toISOString().split('T')[0]
      };
      saveStoredData(db);
      setDietUploadSuccess(true);
      setDietCustomerId('');
      setDietFileName('');
      setDietFileData('');
      setTimeout(() => setDietUploadSuccess(false), 4000);
      loadFreshData();
    }
  };

  const handleDeleteDiet = (custId: string) => {
    if (confirm('Are you sure you want to remove the assigned diet file?')) {
      const db = getStoredData();
      const idx = db.customers.findIndex(c => c.id === custId);
      if (idx !== -1) {
        delete db.customers[idx].dietPlanFile;
        saveStoredData(db);
        loadFreshData();
      }
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 animate-fade-in text-left">
      
      {/* Upload Column */}
      <div className="glass-card rounded-2xl p-6 border-zinc-800 md:col-span-1 space-y-6">
        <div>
          <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-400">Upload & Assign Diet</h3>
          <p className="text-[10px] text-zinc-500 mt-1">Assign custom PDF or Image chart logs to members.</p>
        </div>

        {dietUploadSuccess && (
          <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] flex gap-2 items-start">
            <CheckCircle className="w-4 h-4 flex-shrink-0" />
            <span>Diet plan document assigned and saved successfully!</span>
          </div>
        )}

        <form onSubmit={handleUploadSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block text-[10px] font-semibold text-zinc-500 uppercase mb-2">Select Member *</label>
            <select
              value={dietCustomerId}
              onChange={(e) => setDietCustomerId(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-850 text-zinc-200 rounded-lg px-2 py-2.5 focus:outline-none"
              required
            >
              <option value="">-- Choose Member --</option>
              {customers.map((c: any) => (
                <option key={c.id} value={c.id}>{c.name} ({c.id})</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-semibold text-zinc-500 uppercase mb-2">Upload Document *</label>
            <div className="border border-dashed border-zinc-800 rounded-xl p-4 text-center bg-zinc-950/50 hover:bg-zinc-950 transition-colors relative cursor-pointer">
              <input
                type="file"
                accept="application/pdf, image/*"
                onChange={handleFileChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                required={!dietFileData}
              />
              <Download className="w-6 h-6 text-zinc-500 mx-auto mb-2" />
              <p className="text-[10px] text-zinc-400 font-bold">Choose Image or PDF File</p>
              <p className="text-[9px] text-zinc-650 mt-1">Max size: 4MB (saved locally)</p>
            </div>
            {dietFileName && (
              <p className="text-[10px] text-yellow-500 font-mono mt-2 truncate">Selected: {dietFileName}</p>
            )}
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-lg bg-yellow-500 hover:bg-yellow-600 text-zinc-950 font-black uppercase tracking-wider"
          >
            Assign Diet File
          </button>
        </form>
      </div>

      {/* Directory Column */}
      <div className="glass-card rounded-2xl p-6 border-zinc-800 md:col-span-2 space-y-6">
        <div>
          <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-400">Assigned Diet Charts</h3>
          <p className="text-[10px] text-zinc-500 mt-1">Directory of members with uploaded nutrition documents.</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-zinc-950 text-zinc-500 font-bold uppercase tracking-wider border-b border-zinc-850">
                <th className="p-3">Member</th>
                <th className="p-3">Document Title</th>
                <th className="p-3">Type</th>
                <th className="p-3">Upload Date</th>
                <th className="p-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-850 text-zinc-300">
              {recentDiets && recentDiets.length > 0 ? (
                recentDiets.map((d: any) => (
                  <tr key={d.id} className="hover:bg-zinc-900/20">
                    <td className="p-3 font-bold text-zinc-200">{d.customerName}</td>
                    <td className="p-3 truncate max-w-[150px] font-mono text-zinc-400" title={d.fileName}>{d.fileName}</td>
                    <td className="p-3 uppercase">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${d.fileType === 'pdf' ? 'bg-red-500/10 text-red-400' : 'bg-blue-500/10 text-blue-400'}`}>
                        {d.fileType}
                      </span>
                    </td>
                    <td className="p-3">{d.uploadDate}</td>
                    <td className="p-3 text-center">
                      <button
                        onClick={() => handleDeleteDiet(d.id)}
                        className="p-1 rounded bg-zinc-950 border border-zinc-900 hover:border-red-500 text-zinc-650 hover:text-red-500"
                        title="Delete Diet File"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="p-10 text-center text-zinc-650">
                    No diet plan documents have been uploaded to branch members yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}

function MembershipFeesPanel({ 
  branch, 
  loadFreshData 
}: { 
  branch: Branch; 
  loadFreshData: (branchId: string) => void; 
}) {
  const [plans, setPlans] = useState({
    '1month': branch.plans?.['1month'] || 1500,
    '3months': branch.plans?.['3months'] || 3600,
    '1year': branch.plans?.['1year'] || 8999,
    'personalTrainer': branch.plans?.['personalTrainer'] || 1000,
  });
  const [success, setSuccess] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const db = getStoredData();
    db.branches = db.branches.map(b => {
      if (b.id === branch.id) {
        return {
          ...b,
          plans: {
            '1month': plans['1month'],
            '3months': plans['3months'],
            '1year': plans['1year'],
            'personalTrainer': plans['personalTrainer']
          }
        };
      }
      return b;
    });
    saveStoredData(db);
    setSuccess(true);
    setTimeout(() => setSuccess(false), 3000);
    loadFreshData(branch.id);
  };

  return (
    <div className="max-w-xl mx-auto py-12 space-y-6 animate-fade-in text-left">
      <div className="text-center space-y-2 mb-8">
        <span className="w-12 h-12 rounded-2xl bg-yellow-500/10 border border-yellow-500/20 flex items-center justify-center text-yellow-500 mx-auto">
          <Edit2 className="w-6 h-6 animate-pulse" />
        </span>
        <h3 className="text-xl font-bold font-sans tracking-tight text-zinc-100">Configure Branch pricing</h3>
        <p className="text-xs text-zinc-500">Modify plan prices and personal training charges specifically for {branch.name.split(' - ')[1] || branch.name}.</p>
      </div>

      {success && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex gap-2.5 items-center animate-fade-in">
          <CheckCircle className="w-5 h-5 flex-shrink-0" />
          <span>Plan prices updated successfully! Changes reflect immediately on booking panel.</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6 text-xs text-left">
        <div className="glass-card rounded-2xl p-6 border-zinc-800 space-y-5">
          <h4 className="text-xs font-bold text-yellow-500 uppercase tracking-widest border-b border-zinc-900 pb-2">Active Pricing Schedule</h4>
          
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="font-semibold text-zinc-300">1 Month Kickstart Plan</span>
              <div className="relative w-36">
                <span className="absolute left-3 top-2 text-zinc-500">₹</span>
                <input 
                  type="number"
                  value={plans['1month']}
                  onChange={(e) => setPlans({ ...plans, '1month': parseInt(e.target.value) || 0 })}
                  className="w-full bg-zinc-950 border border-zinc-850 rounded-lg pl-6 pr-3 py-2 text-center font-bold text-zinc-200 focus:outline-none focus:border-yellow-500 font-mono"
                />
              </div>
            </div>

            <div className="flex justify-between items-center">
              <span className="font-semibold text-zinc-300">3 Months Intensity Plan</span>
              <div className="relative w-36">
                <span className="absolute left-3 top-2 text-zinc-500">₹</span>
                <input 
                  type="number"
                  value={plans['3months']}
                  onChange={(e) => setPlans({ ...plans, '3months': parseInt(e.target.value) || 0 })}
                  className="w-full bg-zinc-950 border border-zinc-850 rounded-lg pl-6 pr-3 py-2 text-center font-bold text-zinc-200 focus:outline-none focus:border-yellow-500 font-mono"
                />
              </div>
            </div>

            <div className="flex justify-between items-center">
              <span className="font-semibold text-zinc-300">1 Year Golden Pass Plan</span>
              <div className="relative w-36">
                <span className="absolute left-3 top-2 text-zinc-500">₹</span>
                <input 
                  type="number"
                  value={plans['1year']}
                  onChange={(e) => setPlans({ ...plans, '1year': parseInt(e.target.value) || 0 })}
                  className="w-full bg-zinc-950 border border-zinc-850 rounded-lg pl-6 pr-3 py-2 text-center font-bold text-zinc-200 focus:outline-none focus:border-yellow-500 font-mono"
                />
              </div>
            </div>

            <div className="flex justify-between items-center">
              <span className="font-semibold text-zinc-300">Personal Trainer (per month)</span>
              <div className="relative w-36">
                <span className="absolute left-3 top-2 text-zinc-500">₹</span>
                <input 
                  type="number"
                  value={plans['personalTrainer']}
                  onChange={(e) => setPlans({ ...plans, 'personalTrainer': parseInt(e.target.value) || 0 })}
                  className="w-full bg-zinc-950 border border-zinc-850 rounded-lg pl-6 pr-3 py-2 text-center font-bold text-zinc-200 focus:outline-none focus:border-yellow-500 font-mono"
                />
              </div>
            </div>
          </div>
        </div>

        <button 
          type="submit"
          className="w-full py-4 rounded-xl bg-gradient-to-r from-yellow-400 to-yellow-600 hover:from-yellow-500 hover:to-yellow-700 text-zinc-950 text-xs font-black uppercase tracking-widest shadow-md transition-all"
        >
          Save plan pricing
        </button>
      </form>
    </div>
  );
}

function WorkoutPlansPanel({
  customers,
  loadFreshData
}: {
  customers: Customer[];
  loadFreshData: () => void;
}) {
  const [workoutCustomerId, setWorkoutCustomerId] = useState('');
  const [workoutFileName, setWorkoutFileName] = useState('');
  const [workoutFileType, setWorkoutFileType] = useState<'pdf' | 'image' | 'text'>('pdf');
  const [workoutFileData, setWorkoutFileData] = useState('');
  const [workoutTextInstructions, setWorkoutTextInstructions] = useState('');
  const [workoutUploadSuccess, setWorkoutUploadSuccess] = useState(false);

  const handleWorkoutFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setWorkoutFileName(file.name);
    setWorkoutFileType(file.type.includes('pdf') ? 'pdf' : 'image');

    const reader = new FileReader();
    reader.onloadend = () => {
      setWorkoutFileData(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleWorkoutUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalFileData = workoutFileType === 'text' ? workoutTextInstructions : workoutFileData;
    const finalFileName = workoutFileType === 'text' ? 'workout_instructions.txt' : workoutFileName;

    if (!workoutCustomerId || !finalFileData) return;

    const db = getStoredData();
    const idx = db.customers.findIndex(c => c.id === workoutCustomerId);
    if (idx !== -1) {
      db.customers[idx].workoutPlanFile = {
        fileName: finalFileName || 'workout_plan.pdf',
        fileType: workoutFileType,
        fileData: finalFileData,
        uploadDate: new Date().toISOString().split('T')[0],
        downloadsCount: 0
      };

      if (!db.customers[idx].notifications) {
        db.customers[idx].notifications = [];
      }
      db.customers[idx].notifications.unshift({
        id: 'not_work_' + Date.now().toString(),
        message: `🚨 A new workout plan (${finalFileName}) has been assigned to you. Check it out in the Workout Blueprint tab!`,
        date: new Date().toISOString().split('T')[0],
        read: false
      });

      saveStoredData(db);
      setWorkoutUploadSuccess(true);
      setWorkoutCustomerId('');
      setWorkoutFileName('');
      setWorkoutFileData('');
      setWorkoutTextInstructions('');
      setTimeout(() => setWorkoutUploadSuccess(false), 4000);
      loadFreshData();
    }
  };

  const handleDeleteWorkout = (custId: string) => {
    if (confirm('Are you sure you want to remove the assigned workout plan?')) {
      const db = getStoredData();
      const idx = db.customers.findIndex(c => c.id === custId);
      if (idx !== -1) {
        delete db.customers[idx].workoutPlanFile;
        saveStoredData(db);
        loadFreshData();
      }
    }
  };

  const assignedMems = customers.filter(c => c.workoutPlanFile);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 animate-fade-in text-left">
      <div className="glass-card rounded-2xl p-6 border-zinc-800 md:col-span-1 space-y-6">
        <div>
          <h3 className="text-sm font-bold uppercase tracking-widest text-yellow-500">Assign Workout Plan</h3>
          <p className="text-[10px] text-zinc-550 mt-1">Select a member to upload or edit their physical training plan.</p>
        </div>

        {workoutUploadSuccess && (
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex gap-2.5 items-start">
            <CheckCircle className="w-5 h-5 flex-shrink-0" />
            <span>Workout plan assigned successfully! Member has been notified.</span>
          </div>
        )}

        <form onSubmit={handleWorkoutUploadSubmit} className="space-y-4 text-xs font-sans">
          <div>
            <label className="block text-[10px] text-zinc-400 uppercase font-semibold mb-2">Select Member</label>
            <select
              required
              value={workoutCustomerId}
              onChange={(e) => setWorkoutCustomerId(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-850 rounded-lg p-2.5 text-zinc-200 focus:outline-none focus:border-yellow-500"
            >
              <option value="">-- Choose Member --</option>
              {customers.map(c => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.id})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] text-zinc-400 uppercase font-semibold mb-2">Plan Format Type</label>
            <div className="flex gap-2">
              {(['pdf', 'image', 'text'] as const).map(type => (
                <button
                  key={type}
                  type="button"
                  onClick={() => {
                    setWorkoutFileType(type);
                    setWorkoutFileData('');
                    setWorkoutFileName('');
                  }}
                  className={`flex-1 py-2 rounded-lg border text-[9px] uppercase font-bold tracking-wider transition-all ${
                    workoutFileType === type
                      ? 'bg-yellow-500/15 border-yellow-500/30 text-yellow-500'
                      : 'bg-zinc-950 border-zinc-900 text-zinc-500'
                  }`}
                >
                  {type === 'text' ? 'Instructions' : type.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          {workoutFileType === 'text' ? (
            <div>
              <label className="block text-[10px] text-zinc-400 uppercase font-semibold mb-2">Workout Instructions</label>
              <textarea
                required
                value={workoutTextInstructions}
                onChange={(e) => setWorkoutTextInstructions(e.target.value)}
                rows={6}
                placeholder="e.g. Day 1: Chest & Arms, 4 sets of Bench press..."
                className="w-full bg-zinc-950 border border-zinc-850 rounded-lg p-2.5 text-zinc-200 focus:outline-none focus:border-yellow-500 font-mono text-[10px]"
              />
            </div>
          ) : (
            <div>
              <label className="block text-[10px] text-zinc-400 uppercase font-semibold mb-2">Select Workout Attachment</label>
              <input
                type="file"
                required
                accept={workoutFileType === 'pdf' ? 'application/pdf' : 'image/*'}
                onChange={handleWorkoutFileChange}
                className="w-full bg-zinc-950 border border-zinc-850 rounded-lg p-2 text-zinc-400 file:mr-4 file:py-1 file:px-2 file:rounded-md file:border-0 file:text-[10px] file:font-semibold file:bg-zinc-900 file:text-zinc-300"
              />
              {workoutFileName && (
                <p className="text-[10px] text-zinc-550 mt-2 font-mono truncate">Ready: {workoutFileName}</p>
              )}
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3 rounded-lg bg-yellow-500 hover:bg-yellow-600 text-zinc-950 font-extrabold uppercase tracking-widest text-[10px] shadow-sm transition-all"
          >
            Assign Workout Plan
          </button>
        </form>
      </div>

      <div className="glass-card rounded-2xl p-6 border-zinc-800 md:col-span-2 space-y-4">
        <div>
          <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-400">Assigned Workout Blueprints</h3>
          <p className="text-[10px] text-zinc-550 mt-1">Active list of physical plans allocated to branch members.</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-zinc-950 text-zinc-500 font-bold uppercase tracking-wider border-b border-zinc-850">
                <th className="p-3">Member</th>
                <th className="p-3">File / Details</th>
                <th className="p-3">Type</th>
                <th className="p-3 text-center">Downloads</th>
                <th className="p-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-850 text-zinc-300">
              {assignedMems.length > 0 ? (
                assignedMems.map((c) => (
                  <tr key={c.id} className="hover:bg-zinc-900/20">
                    <td className="p-3 font-bold text-zinc-200">
                      <p>{c.name}</p>
                      <p className="text-[9px] text-zinc-550 font-mono mt-0.5">{c.id}</p>
                    </td>
                    <td className="p-3 truncate max-w-[150px] font-mono text-zinc-400" title={c.workoutPlanFile!.fileName}>
                      {c.workoutPlanFile!.fileName}
                    </td>
                    <td className="p-3 uppercase">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                        c.workoutPlanFile!.fileType === 'pdf' 
                          ? 'bg-red-500/10 text-red-400' 
                          : c.workoutPlanFile!.fileType === 'image'
                          ? 'bg-blue-500/10 text-blue-400'
                          : 'bg-yellow-500/10 text-yellow-400'
                      }`}>
                        {c.workoutPlanFile!.fileType}
                      </span>
                    </td>
                    <td className="p-3 text-center font-bold text-zinc-400">{c.workoutPlanFile!.downloadsCount || 0}</td>
                    <td className="p-3 text-center">
                      <button
                        onClick={() => handleDeleteWorkout(c.id)}
                        className="p-1 rounded bg-zinc-950 border border-zinc-900 hover:border-red-500 text-zinc-650 hover:text-red-500"
                        title="Remove Workout Plan"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="p-10 text-center text-zinc-650">
                    No workout routine files uploaded yet to branch members.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
