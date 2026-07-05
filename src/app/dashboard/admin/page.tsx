// src/app/dashboard/admin/page.tsx
"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { 
  Dumbbell, LogOut, LayoutDashboard, Building2, 
  UserCheck, Users, Settings, Plus, Trash2, Edit2, 
  Save, Search, TrendingUp, Info, DollarSign, Activity,
  CheckCircle, ArrowRight, XCircle, AlertCircle, Apple, Download, User
} from 'lucide-react';
import { 
  getStoredData, saveStoredData, createBranch, updateBranch, 
  deleteBranch, createManager, removeManager, Customer, Branch, Manager,
  renewCustomerMembership
} from '@/lib/db';

export default function AdminDashboard() {
  const router = useRouter();
  const [db, setDb] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'branches' | 'managers' | 'directory' | 'settings' | 'expiring' | 'diets' | 'workouts'>('dashboard');

  // Stats States
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalMembers: 0,
    activeMembersCount: 0,
    expiringMembers: 0,
    totalBranches: 0,
    ptMembersCount: 0,
    dietPlansCount: 0,
    workoutPlansCount: 0,
    recentDiets: [] as any[],
    recentWorkouts: [] as any[]
  });

  // Branch Forms State
  const [showAddBranch, setShowAddBranch] = useState(false);
  const [newBranch, setNewBranch] = useState({ name: '', location: '', phone: '', timings: '5:30 AM - 1:00 PM, 5:30 PM - 10:00 PM' });
  const [editBranchId, setEditBranchId] = useState<string | null>(null);

  // Manager Forms State
  const [showAddManager, setShowAddManager] = useState(false);
  const [newManager, setNewManager] = useState({ name: '', username: '', phone: '', email: '', branchId: '' });

  // Directory Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [branchFilter, setBranchFilter] = useState('all');

  // Settings State
  const [planPrices, setPlanPrices] = useState({ '1month': 1500, '3months': 3600, '1year': 8999 });
  const [settingsSuccess, setSettingsSuccess] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const session = sessionStorage.getItem('admin_session');
    if (!session) {
      router.push('/login');
      return;
    }

    loadData();
  }, [router]);

  const loadData = () => {
    const freshDb = getStoredData();
    setDb(freshDb);
    setPlanPrices(freshDb.systemSettings.plans);

    // Calculate aggregated metrics
    const totalMems = freshDb.customers.length;
    const activeMemsCount = freshDb.customers.filter(c => c.status === 'active' || c.status === 'expiring').length;
    
    // Count personal trainer members system-wide
    const ptCount = freshDb.customers.filter(c => c.hasPersonalTrainer).length;

    // Count expiring plans (within 30 days or status is expiring/expired)
    const expiringMems = freshDb.customers.filter(c => {
      const expiry = new Date(c.endDate);
      const today = new Date();
      today.setHours(0,0,0,0);
      const diffTime = expiry.getTime() - today.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays <= 30 || c.status === 'expired' || c.status === 'expiring';
    }).length;

    // Count diet and workout plans system-wide
    const dietCount = freshDb.customers.filter(c => c.dietPlanFile).length;
    const workoutCount = freshDb.customers.filter(c => c.workoutPlanFile).length;

    // Compile recently uploaded diet plans list system-wide
    const recentDiets = freshDb.customers
      .filter(c => c.dietPlanFile)
      .map(c => ({
        id: c.id,
        customerName: c.name,
        branchName: freshDb.branches.find(b => b.id === c.branchId)?.name.split(' - ')[1] || 'Default',
        fileName: c.dietPlanFile!.fileName,
        fileType: c.dietPlanFile!.fileType,
        uploadDate: c.dietPlanFile!.uploadDate
      }))
      .sort((a, b) => new Date(b.uploadDate).getTime() - new Date(a.uploadDate).getTime())
      .slice(0, 5);

    // Compile recently uploaded workout plans list system-wide
    const recentWorkouts = freshDb.customers
      .filter(c => c.workoutPlanFile)
      .map(c => ({
        id: c.id,
        customerName: c.name,
        branchName: freshDb.branches.find(b => b.id === c.branchId)?.name.split(' - ')[1] || 'Default',
        fileName: c.workoutPlanFile!.fileName,
        fileType: c.workoutPlanFile!.fileType,
        uploadDate: c.workoutPlanFile!.uploadDate,
        downloadsCount: c.workoutPlanFile!.downloadsCount || 0
      }))
      .sort((a, b) => new Date(b.uploadDate).getTime() - new Date(a.uploadDate).getTime())
      .slice(0, 5);
    
    let totalRev = 0;
    freshDb.customers.forEach(c => {
      c.paymentHistory.forEach(p => {
        if (p.status === 'success') {
          totalRev += p.amount;
        }
      });
    });

    setStats({
      totalRevenue: totalRev,
      totalMembers: totalMems,
      activeMembersCount: activeMemsCount,
      expiringMembers: expiringMems,
      totalBranches: freshDb.branches.length,
      ptMembersCount: ptCount,
      dietPlansCount: dietCount,
      workoutPlansCount: workoutCount,
      recentDiets: recentDiets,
      recentWorkouts: recentWorkouts
    });
  };

  const handleLogout = () => {
    sessionStorage.removeItem('admin_session');
    router.push('/login');
  };

  // Branch Operations
  const handleAddBranchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBranch.name || !newBranch.location) return;

    createBranch({
      name: newBranch.name,
      location: newBranch.location,
      phone: newBranch.phone || '+91 98765 43210',
      timings: newBranch.timings,
      managerId: '',
      status: 'active'
    });

    setShowAddBranch(false);
    setNewBranch({ name: '', location: '', phone: '', timings: '5:30 AM - 1:00 PM, 5:30 PM - 10:00 PM' });
    loadData();
  };

  const handleDeleteBranch = (id: string) => {
    if (confirm('Are you sure you want to delete this branch? All local trainers and associations will be removed.')) {
      deleteBranch(id);
      loadData();
    }
  };

  // Manager Operations
  const handleAddManagerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newManager.name || !newManager.username || !newManager.branchId) return;

    createManager({
      name: newManager.name,
      username: newManager.username,
      branchId: newManager.branchId,
      phone: newManager.phone || '+91 99999 88888',
      email: newManager.email || 'manager@goldencell.com'
    });

    setShowAddManager(false);
    setNewManager({ name: '', username: '', phone: '', email: '', branchId: '' });
    loadData();
  };

  const handleDeleteManager = (id: string) => {
    if (confirm('Are you sure you want to remove this manager account?')) {
      removeManager(id);
      loadData();
    }
  };

  // Settings operations
  const handleSavePrices = (e: React.FormEvent) => {
    e.preventDefault();
    if (!db) return;

    const updatedDb = {
      ...db,
      systemSettings: {
        ...db.systemSettings,
        plans: planPrices
      }
    };

    saveStoredData(updatedDb);
    setSettingsSuccess(true);
    setTimeout(() => setSettingsSuccess(false), 4000);
    loadData();
  };

  // Filter Customer Directory
  const filteredCustomers = db?.customers.filter((c: Customer) => {
    const matchesSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          c.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          c.mobile.includes(searchQuery);
    const matchesBranch = branchFilter === 'all' || c.branchId === branchFilter;
    return matchesSearch && matchesBranch;
  }) || [];

  if (!db) {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center">
        <p className="text-zinc-500 text-sm">Authenticating administration portal...</p>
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
              <span className="text-[9px] uppercase font-bold tracking-widest text-red-500 mt-0.5">Admin Panel</span>
            </div>
          </Link>

          {/* Side Menu */}
          <nav className="space-y-1.5">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'dashboard' 
                  ? 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20' 
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/30'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>System Overview</span>
            </button>
            <button
              onClick={() => setActiveTab('branches')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'branches' 
                  ? 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20' 
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/30'
              }`}
            >
              <Building2 className="w-4 h-4" />
              <span>Branch Management</span>
            </button>
            <button
              onClick={() => setActiveTab('managers')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'managers' 
                  ? 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20' 
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/30'
              }`}
            >
              <UserCheck className="w-4 h-4" />
              <span>Branch Managers</span>
            </button>
            <button
              onClick={() => setActiveTab('expiring')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'expiring' 
                  ? 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20' 
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/30'
              }`}
            >
              <AlertCircle className="w-4 h-4" />
              <span>Expiring Memberships</span>
            </button>
            <button
              onClick={() => setActiveTab('diets')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'diets' 
                  ? 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20' 
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/30'
              }`}
            >
              <Apple className="w-4 h-4" />
              <span>Assigned Diet Plans</span>
            </button>
            <button
              onClick={() => setActiveTab('workouts')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'workouts' 
                  ? 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20' 
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/30'
              }`}
            >
              <Dumbbell className="w-4 h-4" />
              <span>Assigned Workouts</span>
            </button>
            <button
              onClick={() => setActiveTab('directory')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'directory' 
                  ? 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20' 
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/30'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Members Directory</span>
            </button>
            <button
              onClick={() => setActiveTab('settings')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'settings' 
                  ? 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20' 
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/30'
              }`}
            >
              <Settings className="w-4 h-4" />
              <span>System Settings</span>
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
        <div className="flex justify-between items-center border-b border-zinc-900 pb-6 mb-8">
          <div>
            <h1 className="text-2xl font-black tracking-tight">SYSTEM SUPER ADMINISTRATION</h1>
            <p className="text-zinc-400 text-xs mt-1">Multi-branch enterprise controls and revenue dashboard.</p>
          </div>
          <span className="text-xs bg-red-500/10 border border-red-500/25 text-red-400 font-bold px-3 py-1.5 rounded-lg">
            System Live
          </span>
        </div>

        {/* VIEW 1: SYSTEM OVERVIEW */}
        {activeTab === 'dashboard' && (
          <div className="space-y-8 animate-fade-in">
            {/* STATS CARDS */}
            {/* METRICS GRID (6-Widget Stats Strip) */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
              <div className="glass-card rounded-2xl p-4 border-zinc-800">
                <p className="text-[9px] text-zinc-500 uppercase tracking-wider font-bold">Expiring Members</p>
                <h3 className="text-lg font-black text-red-400 mt-1">{stats.expiringMembers}</h3>
              </div>
              <div className="glass-card rounded-2xl p-4 border-zinc-800">
                <p className="text-[9px] text-zinc-500 uppercase tracking-wider font-bold">Active Members</p>
                <h3 className="text-lg font-black text-zinc-200 mt-1">{stats.activeMembersCount}</h3>
              </div>
              <div className="glass-card rounded-2xl p-4 border-zinc-800">
                <p className="text-[9px] text-zinc-500 uppercase tracking-wider font-bold">Total Revenue</p>
                <h3 className="text-lg font-black text-gold-gradient mt-1">₹{stats.totalRevenue.toLocaleString('en-IN')}</h3>
              </div>
              <div className="glass-card rounded-2xl p-4 border-zinc-800">
                <p className="text-[9px] text-zinc-500 uppercase tracking-wider font-bold">PT Enrolled</p>
                <h3 className="text-lg font-black text-yellow-500 mt-1">{stats.ptMembersCount}</h3>
              </div>
              <div className="glass-card rounded-2xl p-4 border-zinc-800">
                <p className="text-[9px] text-zinc-500 uppercase tracking-wider font-bold">Diet Plans</p>
                <h3 className="text-lg font-black text-emerald-400 mt-1">{stats.dietPlansCount}</h3>
              </div>
              <div className="glass-card rounded-2xl p-4 border-zinc-800">
                <p className="text-[9px] text-zinc-500 uppercase tracking-wider font-bold">Workout Plans</p>
                <h3 className="text-lg font-black text-blue-400 mt-1">{stats.workoutPlansCount}</h3>
              </div>
            </div>

            {/* CUSTOM INTERACTIVE SVG CHARTS */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              
              {/* Chart 1: Revenue over 6 Months */}
              <div className="glass-card rounded-2xl p-6 border-zinc-800 space-y-6">
                <div className="flex justify-between items-center border-b border-zinc-900 pb-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400">Monthly Revenue Growth</h4>
                  <span className="text-[10px] text-zinc-500">Jan - Jun 2026</span>
                </div>
                
                {/* SVG Graph */}
                <div className="h-48 w-full flex items-end justify-between gap-3 pt-6 font-mono text-[9px] text-zinc-500">
                  <div className="flex flex-col items-center gap-2 flex-1">
                    <div className="w-full bg-gradient-to-t from-yellow-500/20 to-yellow-500 hover:opacity-85 transition-opacity rounded-t-sm" style={{ height: '35%' }} title="₹12,400" />
                    <span>Jan</span>
                  </div>
                  <div className="flex flex-col items-center gap-2 flex-1">
                    <div className="w-full bg-gradient-to-t from-yellow-500/20 to-yellow-500 hover:opacity-85 transition-opacity rounded-t-sm" style={{ height: '48%' }} title="₹17,000" />
                    <span>Feb</span>
                  </div>
                  <div className="flex flex-col items-center gap-2 flex-1">
                    <div className="w-full bg-gradient-to-t from-yellow-500/20 to-yellow-500 hover:opacity-85 transition-opacity rounded-t-sm" style={{ height: '58%' }} title="₹21,500" />
                    <span>Mar</span>
                  </div>
                  <div className="flex flex-col items-center gap-2 flex-1">
                    <div className="w-full bg-gradient-to-t from-yellow-500/20 to-yellow-500 hover:opacity-85 transition-opacity rounded-t-sm" style={{ height: '72%' }} title="₹26,800" />
                    <span>Apr</span>
                  </div>
                  <div className="flex flex-col items-center gap-2 flex-1">
                    <div className="w-full bg-gradient-to-t from-yellow-500/20 to-yellow-500 hover:opacity-85 transition-opacity rounded-t-sm" style={{ height: '85%' }} title="₹32,000" />
                    <span>May</span>
                  </div>
                  <div className="flex flex-col items-center gap-2 flex-1">
                    <div className="w-full bg-gradient-to-t from-yellow-500/30 to-yellow-500 hover:opacity-85 transition-opacity rounded-t-sm border border-yellow-500/40" style={{ height: '95%' }} title="₹34,098" />
                    <span>Jun</span>
                  </div>
                </div>
              </div>

              {/* Chart 2: Branch Performance Comparison */}
              <div className="glass-card rounded-2xl p-6 border-zinc-800 space-y-6">
                <div className="flex justify-between items-center border-b border-zinc-900 pb-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400">Branch Performance Directory</h4>
                  <span className="text-[10px] text-zinc-500">Member distribution</span>
                </div>

                {/* SVG Performance representation */}
                <div className="h-48 flex flex-col justify-center gap-4 text-xs font-bold text-zinc-300">
                  
                  {/* Kompally */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center text-[10px] font-semibold text-zinc-400">
                      <span>Kompally Branch</span>
                      <span>42% share</span>
                    </div>
                    <div className="w-full h-3 bg-zinc-950 rounded-full overflow-hidden border border-zinc-900">
                      <div className="h-full bg-gradient-to-r from-yellow-500 to-yellow-600 rounded-full" style={{ width: '42%' }} />
                    </div>
                  </div>

                  {/* Suchitra */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center text-[10px] font-semibold text-zinc-400">
                      <span>Suchitra Branch</span>
                      <span>36% share</span>
                    </div>
                    <div className="w-full h-3 bg-zinc-950 rounded-full overflow-hidden border border-zinc-900">
                      <div className="h-full bg-gradient-to-r from-red-500 to-red-600 rounded-full" style={{ width: '36%' }} />
                    </div>
                  </div>

                  {/* Medchal */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center text-[10px] font-semibold text-zinc-400">
                      <span>Medchal Branch</span>
                      <span>22% share</span>
                    </div>
                    <div className="w-full h-3 bg-zinc-950 rounded-full overflow-hidden border border-zinc-900">
                      <div className="h-full bg-gradient-to-r from-yellow-500 to-yellow-600 rounded-full" style={{ width: '22%' }} />
                    </div>
                  </div>

                </div>
              </div>

              {/* Chart 3: Gender / Target Demographic Distribution */}
              <div className="glass-card rounded-2xl p-6 border-zinc-800 space-y-6">
                <div className="flex justify-between items-center border-b border-zinc-900 pb-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400">Gender Distribution Demographics</h4>
                  <span className="text-[10px] text-zinc-500">Signups ratio</span>
                </div>

                <div className="h-48 flex items-center justify-around gap-6">
                  {/* Visual percentage dials */}
                  <div className="text-center space-y-2">
                    <div className="w-20 h-20 rounded-full border-4 border-yellow-500/25 flex items-center justify-center text-sm font-extrabold text-yellow-500 relative">
                      <div className="absolute inset-0 rounded-full border-t-4 border-yellow-500 animate-spin-slow" />
                      58%
                    </div>
                    <p className="text-[10px] text-zinc-400 font-bold uppercase">Men</p>
                  </div>

                  <div className="text-center space-y-2">
                    <div className="w-20 h-20 rounded-full border-4 border-red-500/25 flex items-center justify-center text-sm font-extrabold text-red-500 relative">
                      <div className="absolute inset-0 rounded-full border-t-4 border-red-500" />
                      32%
                    </div>
                    <p className="text-[10px] text-zinc-400 font-bold uppercase">Women</p>
                  </div>

                  <div className="text-center space-y-2">
                    <div className="w-20 h-20 rounded-full border-4 border-yellow-500/25 flex items-center justify-center text-sm font-extrabold text-yellow-500 relative">
                      <div className="absolute inset-0 rounded-full border-b-4 border-yellow-500" />
                      10%
                    </div>
                    <p className="text-[10px] text-zinc-400 font-bold uppercase">Couples</p>
                  </div>
                </div>
              </div>

              {/* Chart 4: Membership growth */}
              <div className="glass-card rounded-2xl p-6 border-zinc-800 space-y-6">
                <div className="flex justify-between items-center border-b border-zinc-900 pb-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400">Membership Tiers Growth</h4>
                  <span className="text-[10px] text-zinc-500">Active enrollments</span>
                </div>

                <div className="h-48 flex items-center justify-around gap-4 text-xs">
                  <div className="flex flex-col items-center gap-1.5 flex-1">
                    <span className="text-[9px] text-zinc-500">1 Month</span>
                    <div className="w-8 bg-zinc-900 hover:bg-zinc-800 rounded border border-zinc-800/80 transition-all flex items-end justify-center" style={{ height: '35%' }}>
                      <span className="text-[10px] text-zinc-400 font-bold mb-1">3</span>
                    </div>
                  </div>

                  <div className="flex flex-col items-center gap-1.5 flex-1">
                    <span className="text-[9px] text-zinc-500">3 Months</span>
                    <div className="w-8 bg-zinc-900 hover:bg-zinc-800 rounded border border-zinc-800/80 transition-all flex items-end justify-center" style={{ height: '60%' }}>
                      <span className="text-[10px] text-zinc-400 font-bold mb-1">6</span>
                    </div>
                  </div>

                  <div className="flex flex-col items-center gap-1.5 flex-1">
                    <span className="text-[9px] text-yellow-500 font-semibold">1 Year</span>
                    <div className="w-8 bg-yellow-500/10 hover:bg-yellow-500/20 rounded border border-yellow-500/30 transition-all flex items-end justify-center" style={{ height: '90%' }}>
                      <span className="text-[10px] text-yellow-500 font-bold mb-1">8</span>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* VIEW 2: BRANCH MANAGEMENT */}
        {activeTab === 'branches' && (
          <div className="space-y-6 animate-fade-in text-left">
            <div className="flex justify-between items-center border-b border-zinc-900 pb-4">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-400">Gym active branches</h3>
                <p className="text-[10px] text-zinc-500 mt-1">Demo operates on corporate-controlled fixed branches.</p>
              </div>
              <span className="text-[10px] bg-yellow-500/10 border border-yellow-500/20 text-yellow-500 px-3 py-1 rounded">
                Fixed Branches (Admin Only)
              </span>
            </div>

            {/* Branch grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {db.branches.map((br: Branch) => {
                const manager = db.managers.find((m: Manager) => m.id === br.managerId);
                return (
                  <div key={br.id} className="glass-card rounded-2xl p-6 border-zinc-800 flex flex-col justify-between gap-6 group">
                    <div className="space-y-4">
                      <div className="flex justify-between items-start">
                        <h4 className="font-extrabold text-zinc-200 group-hover:text-yellow-500 transition-colors text-lg">
                          {br.name}
                        </h4>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] font-black uppercase">
                          {br.status}
                        </span>
                      </div>
                      
                      <p className="text-xs text-zinc-400 leading-relaxed">{br.location}</p>
                      
                      <div className="space-y-2 pt-4 border-t border-zinc-900 text-xs text-zinc-500">
                        <p>Phone: <strong className="text-zinc-300">{br.phone}</strong></p>
                        <p>Timings: <strong className="text-zinc-300">{br.timings}</strong></p>
                        <p>Manager: <strong className="text-yellow-500">{manager?.name || 'Unassigned'}</strong></p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* VIEW 3: BRANCH MANAGERS (PREDEFINED/READ-ONLY) */}
        {activeTab === 'managers' && (
          <div className="space-y-6 animate-fade-in text-left">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-400">Assigned Branch Managers</h3>
              <p className="text-[10px] text-zinc-550 mt-1">Predefined system managers list (Read-Only access).</p>
            </div>

            {/* Managers Table */}
            <div className="glass-card rounded-2xl overflow-hidden border-zinc-800">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-zinc-950 text-zinc-400 font-bold uppercase tracking-wider border-b border-zinc-800/80">
                    <th className="p-4">Manager Name</th>
                    <th className="p-4">Username</th>
                    <th className="p-4">Assigned Branch</th>
                    <th className="p-4">Contact Info</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/80 text-zinc-300">
                  {db.managers.map((m: Manager) => {
                    const branch = db.branches.find((b: Branch) => b.id === m.branchId);
                    return (
                      <tr key={m.id} className="hover:bg-zinc-900/40">
                        <td className="p-4 font-bold text-zinc-200">{m.name}</td>
                        <td className="p-4 font-mono text-zinc-400">{m.username}</td>
                        <td className="p-4 text-yellow-500 font-semibold">
                          {branch?.name.split(' - ')[1] || 'None'}
                        </td>
                        <td className="p-4 space-y-0.5 text-zinc-400">
                          <p>{m.email}</p>
                          <p className="text-[10px] text-zinc-500">{m.phone}</p>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* VIEW 4: GLOBAL DIRECTORY */}
        {activeTab === 'directory' && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center justify-between">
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
                  placeholder="Search globally by ID, name, or phone..."
                />
              </div>

              {/* Branch filter selection */}
              <select
                value={branchFilter}
                onChange={(e) => setBranchFilter(e.target.value)}
                className="bg-zinc-900 border border-zinc-800 text-zinc-300 rounded-xl px-3 py-2.5 text-xs focus:outline-none"
              >
                <option value="all">All Branches</option>
                {db.branches.map((b: Branch) => (
                  <option key={b.id} value={b.id}>{b.name.split(' - ')[1] || b.name}</option>
                ))}
              </select>
            </div>

            {/* Global Customer table */}
            <div className="glass-card rounded-2xl overflow-hidden border-zinc-800">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-zinc-950 text-zinc-400 font-bold uppercase tracking-wider border-b border-zinc-800/80">
                    <th className="p-4">Member ID</th>
                    <th className="p-4">Name / Contact</th>
                    <th className="p-4">Branch Office</th>
                    <th className="p-4">Subscription</th>
                    <th className="p-4">Cycle Price</th>
                    <th className="p-4 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/80 text-zinc-300">
                  {filteredCustomers.length > 0 ? (
                    filteredCustomers.map((c: Customer) => {
                      const cBranch = db.branches.find((b: Branch) => b.id === c.branchId);
                      return (
                        <tr key={c.id} className="hover:bg-zinc-900/40">
                          <td className="p-4 font-mono font-bold text-yellow-500">{c.id}</td>
                          <td className="p-4">
                            <p className="font-bold text-zinc-200">{c.name}</p>
                            <p className="text-[10px] text-zinc-500 mt-0.5">+91 {c.mobile}</p>
                          </td>
                          <td className="p-4 font-semibold text-zinc-300">
                            {cBranch?.name.split(' - ')[1] || 'Unassigned'}
                          </td>
                          <td className="p-4">
                            <p className="font-semibold text-zinc-200">
                              {c.planId === '1month' ? '1 Month' : c.planId === '3months' ? '3 Months' : '1 Year'}
                            </p>
                            <p className="text-[10px] text-zinc-500 mt-0.5">Exp: {c.endDate}</p>
                          </td>
                          <td className="p-4 font-bold text-zinc-100">₹{c.planPrice}</td>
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
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={6} className="p-12 text-center text-zinc-500">
                        No customer logs matched the search criteria.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* VIEW 5: SYSTEM SETTINGS */}
        {activeTab === 'settings' && (
          <div className="space-y-6 max-w-xl mx-auto py-12 animate-fade-in">
            <div className="text-center space-y-2 mb-8">
              <span className="w-12 h-12 rounded-2xl bg-yellow-500/10 border border-yellow-500/20 flex items-center justify-center text-yellow-500 mx-auto">
                <Settings className="w-6 h-6 animate-spin-slow" />
              </span>
              <h3 className="text-xl font-bold">Global Price Settings</h3>
              <p className="text-xs text-zinc-400 leading-relaxed max-w-xs mx-auto">
                Modify pricing configurations for all membership plan tiers.
              </p>
            </div>

            {settingsSuccess && (
              <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex gap-2.5 items-start animate-fade-in">
                <CheckCircle className="w-5 h-5 flex-shrink-0" />
                <span>Pricing updates saved successfully across all systems!</span>
              </div>
            )}

            <form onSubmit={handleSavePrices} className="space-y-6 text-xs text-left">
              <div className="glass-card rounded-2xl p-6 border-zinc-800 space-y-5">
                <h4 className="text-xs font-bold text-yellow-500 uppercase tracking-widest border-b border-zinc-900 pb-2">Plan Tiers Pricing</h4>
                
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-zinc-300">1 Month Kickstart Plan</span>
                    <div className="relative w-36">
                      <span className="absolute left-3 top-2.5 text-zinc-500">₹</span>
                      <input 
                        type="number"
                        value={planPrices['1month']}
                        onChange={(e) => setPlanPrices({ ...planPrices, '1month': parseInt(e.target.value) || 0 })}
                        className="w-full bg-zinc-950 border border-zinc-850 rounded-lg pl-6 pr-3 py-2 text-center font-bold text-zinc-200"
                      />
                    </div>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-zinc-300">3 Months Intensity Plan</span>
                    <div className="relative w-36">
                      <span className="absolute left-3 top-2.5 text-zinc-500">₹</span>
                      <input 
                        type="number"
                        value={planPrices['3months']}
                        onChange={(e) => setPlanPrices({ ...planPrices, '3months': parseInt(e.target.value) || 0 })}
                        className="w-full bg-zinc-950 border border-zinc-850 rounded-lg pl-6 pr-3 py-2 text-center font-bold text-zinc-200"
                      />
                    </div>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-zinc-300">1 Year Golden Pass Plan</span>
                    <div className="relative w-36">
                      <span className="absolute left-3 top-2.5 text-zinc-500">₹</span>
                      <input 
                        type="number"
                        value={planPrices['1year']}
                        onChange={(e) => setPlanPrices({ ...planPrices, '1year': parseInt(e.target.value) || 0 })}
                        className="w-full bg-zinc-950 border border-zinc-850 rounded-lg pl-6 pr-3 py-2 text-center font-bold text-zinc-200"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <button 
                type="submit"
                className="w-full py-4 rounded-xl bg-gradient-to-r from-yellow-400 to-yellow-600 text-zinc-950 text-xs font-black uppercase tracking-widest"
              >
                Save System Settings
              </button>
            </form>
          </div>
        )}

        {/* VIEW 6: EXPIRING MEMBERSHIPS */}
        {activeTab === 'expiring' && (
          <AdminExpiringMembershipsPanel 
            db={db}
            loadData={loadData}
          />
        )}

        {/* VIEW 7: DIET CHARTS LOG (SYSTEM WIDE) */}
        {activeTab === 'diets' && (
          <AdminDietChartsPanel 
            recentDiets={stats.recentDiets}
          />
        )}

        {/* VIEW 8: WORKOUT CHARTS LOG (SYSTEM WIDE) */}
        {activeTab === 'workouts' && (
          <AdminWorkoutChartsPanel 
            recentWorkouts={stats.recentWorkouts}
          />
        )}

      </main>

      {/* ------------------------------------------------------------------ */}
      {/* DIALOG MODALS SECTION (SIMULATED WINDOW POPUPS) */}
      {/* ------------------------------------------------------------------ */}

      {/* MODAL 1: CREATE BRANCH */}
      {showAddBranch && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-card rounded-3xl p-8 max-w-sm w-full border-yellow-500/20 space-y-6">
            <div className="flex justify-between items-center border-b border-zinc-900 pb-4">
              <h3 className="text-base font-bold text-zinc-100">
                Create Gym Branch
              </h3>
              <button 
                onClick={() => setShowAddBranch(false)}
                className="text-zinc-500 hover:text-zinc-300"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddBranchSubmit} className="space-y-5 text-xs text-left">
              <div>
                <label className="block text-[10px] font-semibold text-zinc-400 uppercase mb-2">Branch Name *</label>
                <input 
                  type="text" required
                  value={newBranch.name}
                  onChange={(e) => setNewBranch({...newBranch, name: e.target.value})}
                  className="w-full bg-zinc-950 border border-zinc-800 text-zinc-200 rounded-lg px-3 py-2.5 focus:outline-none"
                  placeholder="e.g. Golden Cell Gym - Miyapur"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-zinc-400 uppercase mb-2">Branch Location *</label>
                <input 
                  type="text" required
                  value={newBranch.location}
                  onChange={(e) => setNewBranch({...newBranch, location: e.target.value})}
                  className="w-full bg-zinc-950 border border-zinc-800 text-zinc-200 rounded-lg px-3 py-2.5 focus:outline-none"
                  placeholder="Street details"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-zinc-400 uppercase mb-2">Phone</label>
                <input 
                  type="tel"
                  value={newBranch.phone}
                  onChange={(e) => setNewBranch({...newBranch, phone: e.target.value})}
                  className="w-full bg-zinc-950 border border-zinc-800 text-zinc-200 rounded-lg px-3 py-2.5 focus:outline-none"
                  placeholder="Branch mobile"
                />
              </div>

              <div className="flex gap-4 pt-2">
                <button 
                  type="button"
                  onClick={() => setShowAddBranch(false)}
                  className="w-1/3 py-3 rounded-lg border border-zinc-800 text-zinc-300 font-bold hover:bg-zinc-900"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="w-2/3 py-3 rounded-lg bg-yellow-500 hover:bg-yellow-600 text-zinc-950 font-black uppercase tracking-wider"
                >
                  Create Branch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Predefined Manager placeholder (Add Manager Form modal removed) */}

    </div>
  );
}

// ------------------------------------------------------------------
// AUXILIARY ADMIN PANELS
// ------------------------------------------------------------------

function AdminExpiringMembershipsPanel({ db, loadData }: { db: any; loadData: () => void }) {
  const [expiryFilter, setExpiryFilter] = useState<'all' | 'today' | '7days' | '30days' | 'expired'>('all');
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [showRenewMember, setShowRenewMember] = useState(false);
  const [renewPlanId, setRenewPlanId] = useState<'1month' | '3months' | '1year'>('1month');

  const getDaysRemaining = (endDateStr: string) => {
    const today = new Date();
    today.setHours(0,0,0,0);
    const end = new Date(endDateStr);
    end.setHours(0,0,0,0);
    const diffTime = end.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const filtered = db.customers.filter((c: any) => {
    const days = getDaysRemaining(c.endDate);
    if (expiryFilter === 'today') return days === 0;
    if (expiryFilter === '7days') return days >= 0 && days <= 7;
    if (expiryFilter === '30days') return days >= 0 && days <= 30;
    if (expiryFilter === 'expired') return days < 0;
    return days <= 30; // default to showing expiring soon / expired
  });

  const handleRenewMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomerId) return;
    const todayStr = new Date().toISOString().split('T')[0];
    renewCustomerMembership(selectedCustomerId, renewPlanId, todayStr);
    setShowRenewMember(false);
    setSelectedCustomerId(null);
    loadData();
  };

  return (
    <div className="space-y-6 animate-fade-in text-left">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-900 pb-4">
        <div>
          <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-400">System-Wide Expiring Memberships</h3>
          <p className="text-[10px] text-zinc-500 mt-1">Global oversight of subscriber cycles and renewals.</p>
        </div>

        {/* Filter buttons */}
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
              <th className="p-4">Branch Name</th>
              <th className="p-4">Plan Name</th>
              <th className="p-4">Expiry Date</th>
              <th className="p-4">Days Left</th>
              <th className="p-4">Contact Number</th>
              <th className="p-4 text-center">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/80 text-zinc-300">
            {filtered.length > 0 ? (
              filtered.map((c: any) => {
                const days = getDaysRemaining(c.endDate);
                const cBranch = db.branches.find((b: any) => b.id === c.branchId);
                return (
                  <tr key={c.id} className="hover:bg-zinc-900/40">
                    <td className="p-4">
                      <p className="font-bold text-zinc-200">{c.name}</p>
                      <p className="text-[10px] text-zinc-500 font-mono mt-0.5">{c.id}</p>
                    </td>
                    <td className="p-4 font-semibold text-zinc-400">
                      {cBranch?.name.split(' - ')[1] || 'Unassigned'}
                    </td>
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
                    <td className="p-4 font-mono text-zinc-400">+91 {c.mobile}</td>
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

      {showRenewMember && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-card rounded-3xl p-8 max-w-sm w-full border-yellow-500/20 space-y-6">
            <div className="flex justify-between items-center border-b border-zinc-900 pb-4">
              <h3 className="text-base font-bold text-zinc-100">
                Renew Plan (Admin Control)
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
                  className="w-2/3 py-3 rounded-lg bg-yellow-500 hover:bg-yellow-600 text-zinc-950 font-black uppercase tracking-wider"
                >
                  Renew Plan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function AdminDietChartsPanel({ recentDiets }: { recentDiets: any[] }) {
  return (
    <div className="space-y-6 animate-fade-in text-left">
      <div>
        <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-400">System-Wide Uploaded Diet Plans</h3>
        <p className="text-[10px] text-zinc-500 mt-1">Review all active diet sheet documents uploaded by managers across branches.</p>
      </div>

      <div className="glass-card rounded-2xl overflow-hidden border-zinc-800">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-zinc-950 text-zinc-400 font-bold uppercase tracking-wider border-b border-zinc-800/80">
              <th className="p-4">Customer Name</th>
              <th className="p-4">Branch Office</th>
              <th className="p-4">Document Title</th>
              <th className="p-4">File Type</th>
              <th className="p-4">Upload Date</th>
              <th className="p-4 text-center">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/80 text-zinc-300">
            {recentDiets && recentDiets.length > 0 ? (
              recentDiets.map((d: any, idx: number) => (
                <tr key={idx} className="hover:bg-zinc-900/40">
                  <td className="p-4 font-bold text-zinc-200">{d.customerName}</td>
                  <td className="p-4 font-semibold text-yellow-500">{d.branchName}</td>
                  <td className="p-4 font-mono text-zinc-400 max-w-[200px] truncate" title={d.fileName}>{d.fileName}</td>
                  <td className="p-4 uppercase">
                    <span className={`px-2.5 py-0.5 rounded text-[9px] font-bold ${d.fileType === 'pdf' ? 'bg-red-500/10 text-red-400' : 'bg-blue-500/10 text-blue-400'}`}>
                      {d.fileType}
                    </span>
                  </td>
                  <td className="p-4">{d.uploadDate}</td>
                  <td className="p-4 text-center">
                    {/* Trigger simulated file download */}
                    <a
                      href={getStoredData().customers.find(c => c.id === d.id)?.dietPlanFile?.fileData}
                      download={d.fileName}
                      className="px-3 py-1.5 bg-zinc-950 border border-zinc-850 hover:border-yellow-500 rounded text-[10px] font-bold text-zinc-400 hover:text-yellow-500 flex items-center justify-center gap-1.5"
                    >
                      <Download className="w-3 h-3" /> Download
                    </a>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} className="p-12 text-center text-zinc-650">
                  No diet blueprints have been uploaded by managers yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AdminWorkoutChartsPanel({ recentWorkouts }: { recentWorkouts: any[] }) {
  return (
    <div className="space-y-6 animate-fade-in text-left">
      <div>
        <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-400">System-Wide Uploaded Workout Plans</h3>
        <p className="text-[10px] text-zinc-500 mt-1">Monitor assignments and downloads of physical workouts uploaded by managers.</p>
      </div>

      <div className="glass-card rounded-2xl overflow-hidden border-zinc-800">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-zinc-950 text-zinc-400 font-bold uppercase tracking-wider border-b border-zinc-800/80">
              <th className="p-4">Customer Name</th>
              <th className="p-4">Branch Office</th>
              <th className="p-4">Document Title</th>
              <th className="p-4">File Type</th>
              <th className="p-4">Upload Date</th>
              <th className="p-4 text-center">Downloads</th>
              <th className="p-4 text-center">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/80 text-zinc-300">
            {recentWorkouts && recentWorkouts.length > 0 ? (
              recentWorkouts.map((d: any, idx: number) => (
                <tr key={idx} className="hover:bg-zinc-900/40">
                  <td className="p-4 font-bold text-zinc-200">{d.customerName}</td>
                  <td className="p-4 font-semibold text-yellow-500">{d.branchName}</td>
                  <td className="p-4 font-mono text-zinc-405 max-w-[200px] truncate" title={d.fileName}>{d.fileName}</td>
                  <td className="p-4 uppercase">
                    <span className={`px-2.5 py-0.5 rounded text-[9px] font-bold ${
                      d.fileType === 'pdf' 
                        ? 'bg-red-500/10 text-red-400' 
                        : d.fileType === 'image' 
                        ? 'bg-blue-500/10 text-blue-400' 
                        : 'bg-yellow-500/10 text-yellow-400'
                    }`}>
                      {d.fileType}
                    </span>
                  </td>
                  <td className="p-4">{d.uploadDate}</td>
                  <td className="p-4 text-center font-bold text-zinc-400">{d.downloadsCount}</td>
                  <td className="p-4 text-center">
                    {d.fileType === 'text' ? (
                      <button
                        onClick={() => {
                          const cust = getStoredData().customers.find(c => c.id === d.id);
                          if (cust && cust.workoutPlanFile) {
                            alert(`Workout Instructions:\n\n${cust.workoutPlanFile.fileData}`);
                          }
                        }}
                        className="px-3 py-1.5 bg-zinc-950 border border-zinc-850 hover:border-yellow-500 rounded text-[10px] font-bold text-yellow-500 hover:bg-zinc-900 flex items-center justify-center gap-1.5 mx-auto"
                      >
                        View Instructions
                      </button>
                    ) : (
                      <a
                        href={getStoredData().customers.find(c => c.id === d.id)?.workoutPlanFile?.fileData}
                        download={d.fileName}
                        onClick={() => {
                          const db = getStoredData();
                          const idx = db.customers.findIndex(c => c.id === d.id);
                          if (idx !== -1 && db.customers[idx].workoutPlanFile) {
                            db.customers[idx].workoutPlanFile!.downloadsCount = (db.customers[idx].workoutPlanFile!.downloadsCount || 0) + 1;
                            saveStoredData(db);
                          }
                        }}
                        className="px-3 py-1.5 bg-zinc-950 border border-zinc-850 hover:border-yellow-500 rounded text-[10px] font-bold text-zinc-400 hover:text-yellow-500 flex items-center justify-center gap-1.5"
                      >
                        <Download className="w-3 h-3" /> Download
                      </a>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7} className="p-12 text-center text-zinc-650">
                  No workout blueprints have been uploaded by managers yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
