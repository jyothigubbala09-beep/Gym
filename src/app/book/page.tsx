// src/app/book/page.tsx
"use client";

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import { 
  ArrowLeft, Dumbbell, ShieldCheck, CreditCard, 
  Wallet, Landmark, ArrowRight, Loader2, CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { getStoredData, addCustomer, Branch } from '@/lib/db';

function BookingFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preSelectedPlan = searchParams.get('plan') || '1year';

  const [branches, setBranches] = useState<Branch[]>([]);
  const [step, setStep] = useState<'form' | 'payment' | 'processing'>('form');

  // Form Fields
  const [formData, setFormData] = useState({
    name: '',
    mobile: '',
    age: '',
    gender: 'Male' as 'Male' | 'Female' | 'Couple',
    height: '',
    weight: '',
    address: '',
    emergencyName: '',
    emergencyRelation: '',
    emergencyMobile: '',
    branchId: '',
    planId: preSelectedPlan as '1month' | '3months' | '1year',
    hasPersonalTrainer: false,
  });

  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card' | 'netbanking'>('upi');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const db = getStoredData();
    setBranches(db.branches);
    if (db.branches.length > 0) {
      setFormData(prev => ({ ...prev, branchId: db.branches[0].id }));
    }
  }, []);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Basic Validation
    if (!formData.name || !formData.mobile || !formData.age || !formData.height || !formData.weight || !formData.address) {
      setError('Please fill in all mandatory fields.');
      return;
    }
    if (formData.mobile.length !== 10) {
      setError('Mobile number must be exactly 10 digits.');
      return;
    }
    if (!formData.emergencyName || !formData.emergencyMobile) {
      setError('Please provide emergency contact name and phone number.');
      return;
    }

    setStep('payment');
  };

  const handlePaymentSubmit = () => {
    setStep('processing');
    
    // Simulate payment authorization
    setTimeout(() => {
      // Save customer details
      const db = getStoredData();
      const branch = db.branches.find(b => b.id === formData.branchId);
      const branchPlans = branch?.plans || db.systemSettings.plans;
      const planPrice = branchPlans[formData.planId];
      const trainerFee = (branch?.plans && branch.plans.personalTrainer !== undefined) ? branch.plans.personalTrainer : 1000;
      
      const startDate = new Date().toISOString().split('T')[0];
      const sDate = new Date();
      if (formData.planId === '1month') {
        sDate.setMonth(sDate.getMonth() + 1);
      } else if (formData.planId === '3months') {
        sDate.setMonth(sDate.getMonth() + 3);
      } else {
        sDate.setFullYear(sDate.getFullYear() + 1);
      }
      const endDate = sDate.toISOString().split('T')[0];

      const newCustomer = addCustomer({
        name: formData.name,
        mobile: formData.mobile,
        age: parseInt(formData.age),
        gender: formData.gender,
        height: parseFloat(formData.height),
        weight: parseFloat(formData.weight),
        address: formData.address,
        emergencyContact: `${formData.emergencyName} (${formData.emergencyRelation}) - ${formData.emergencyMobile}`,
        branchId: formData.branchId,
        planId: formData.planId,
        planPrice: planPrice,
        startDate: startDate,
        endDate: endDate,
        status: 'active',
        hasPersonalTrainer: formData.hasPersonalTrainer,
        trainerFee: trainerFee,
      });

      // Clear search query and route to invoice page
      router.push(`/invoice/${newCustomer.id}`);
    }, 3000);
  };

  const getPlanPrice = (planId: '1month' | '3months' | '1year') => {
    if (typeof window === 'undefined') return 1500;
    const db = getStoredData();
    const branch = db.branches.find(b => b.id === formData.branchId);
    if (branch && branch.plans) {
      return branch.plans[planId] || 1500;
    }
    return db.systemSettings.plans[planId] || 1500;
  };

  const getTrainerFee = () => {
    if (typeof window === 'undefined') return 1000;
    const db = getStoredData();
    const branch = db.branches.find(b => b.id === formData.branchId);
    if (branch && branch.plans && branch.plans.personalTrainer !== undefined) {
      return branch.plans.personalTrainer;
    }
    return 1000;
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col justify-center items-center py-12 px-4 sm:px-6 lg:px-8 font-sans">
      
      <div className="w-full max-w-2xl">
        
        {/* Header Back Link */}
        <Link 
          href="/" 
          className="inline-flex items-center gap-2 text-zinc-400 hover:text-yellow-500 text-sm font-semibold mb-8 group transition-colors"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Back to website
        </Link>

        {/* Branding header */}
        <div className="text-center mb-8 flex flex-col items-center">
          <Image
            src="/logo.png"
            alt="Golden Cell Gym"
            width={100}
            height={100}
            priority
            className="object-contain mb-4"
          />
          <h2 className="text-2xl font-extrabold tracking-tight text-gold-gradient">MEMBERSHIP REGISTRATION</h2>
          <p className="text-zinc-400 text-xs mt-1">Become a certified member of Golden Cell Gym</p>
        </div>

        {/* Outer step box */}
        <div className="glass-card rounded-3xl p-8 border-yellow-500/10 shadow-2xl relative">
          
          {/* STEP indicator */}
          <div className="flex justify-between items-center mb-8 border-b border-zinc-900 pb-6 text-xs font-bold uppercase tracking-wider text-zinc-500">
            <span className={step === 'form' ? 'text-yellow-500' : 'text-zinc-500'}>1. Personal Info</span>
            <span className="h-px bg-zinc-900 flex-1 mx-4" />
            <span className={step === 'payment' ? 'text-yellow-500' : 'text-zinc-500'}>2. Simulated Payment</span>
            <span className="h-px bg-zinc-900 flex-1 mx-4" />
            <span className={step === 'processing' ? 'text-yellow-500 animate-pulse' : 'text-zinc-500'}>3. Activation</span>
          </div>

          {/* Validation error */}
          {error && (
            <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex gap-2.5 items-start mb-6 animate-fade-in">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* STEP 1: FILL FORM */}
          {step === 'form' && (
            <form onSubmit={handleFormSubmit} className="space-y-6">
              
              {/* Core Personal Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-widest mb-2">Full Name *</label>
                  <input 
                    type="text" 
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="w-full bg-zinc-950/80 border border-zinc-800 focus:border-yellow-500 text-zinc-100 rounded-xl px-4 py-3.5 text-sm focus:outline-none transition-colors"
                    placeholder="e.g. Rahul Sharma"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-widest mb-2">Mobile Number *</label>
                  <input 
                    type="tel" 
                    required
                    maxLength={10}
                    value={formData.mobile}
                    onChange={(e) => setFormData({...formData, mobile: e.target.value.replace(/[^0-9]/g, '')})}
                    className="w-full bg-zinc-950/80 border border-zinc-800 focus:border-yellow-500 text-zinc-100 rounded-xl px-4 py-3.5 text-sm focus:outline-none transition-colors"
                    placeholder="10 digit phone number"
                  />
                </div>
              </div>

              {/* Physical details row */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-widest mb-2">Age *</label>
                  <input 
                    type="number" 
                    required
                    min={12}
                    max={100}
                    value={formData.age}
                    onChange={(e) => setFormData({...formData, age: e.target.value})}
                    className="w-full bg-zinc-950/80 border border-zinc-800 focus:border-yellow-500 text-zinc-100 rounded-xl px-4 py-3.5 text-sm focus:outline-none transition-colors text-center"
                    placeholder="Years"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-widest mb-2">Gender *</label>
                  <select 
                    value={formData.gender}
                    onChange={(e) => setFormData({...formData, gender: e.target.value as any})}
                    className="w-full bg-zinc-950/80 border border-zinc-800 focus:border-yellow-500 text-zinc-100 rounded-xl px-3 py-3.5 text-sm focus:outline-none transition-colors"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Couple">Couple</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-widest mb-2">Height (cm) *</label>
                  <input 
                    type="number" 
                    required
                    value={formData.height}
                    onChange={(e) => setFormData({...formData, height: e.target.value})}
                    className="w-full bg-zinc-950/80 border border-zinc-800 focus:border-yellow-500 text-zinc-100 rounded-xl px-4 py-3.5 text-sm focus:outline-none transition-colors text-center"
                    placeholder="cm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-widest mb-2">Weight (kg) *</label>
                  <input 
                    type="number" 
                    required
                    value={formData.weight}
                    onChange={(e) => setFormData({...formData, weight: e.target.value})}
                    className="w-full bg-zinc-950/80 border border-zinc-800 focus:border-yellow-500 text-zinc-100 rounded-xl px-4 py-3.5 text-sm focus:outline-none transition-colors text-center"
                    placeholder="kg"
                  />
                </div>
              </div>

              {/* Address */}
              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-widest mb-2">Residential Address *</label>
                <input 
                  type="text" 
                  required
                  value={formData.address}
                  onChange={(e) => setFormData({...formData, address: e.target.value})}
                  className="w-full bg-zinc-950/80 border border-zinc-800 focus:border-yellow-500 text-zinc-100 rounded-xl px-4 py-3.5 text-sm focus:outline-none transition-colors"
                  placeholder="Street lane, area, landmark details"
                />
              </div>

              {/* Emergency Contact */}
              <div className="p-5 rounded-2xl bg-zinc-950 border border-zinc-900 space-y-4">
                <h4 className="text-xs font-bold text-yellow-500 uppercase tracking-widest border-b border-zinc-900 pb-2">Emergency Contact Information</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[10px] font-semibold text-zinc-400 uppercase tracking-wider mb-2">Contact Name *</label>
                    <input 
                      type="text" 
                      required
                      value={formData.emergencyName}
                      onChange={(e) => setFormData({...formData, emergencyName: e.target.value})}
                      className="w-full bg-zinc-900 border border-zinc-800 focus:border-yellow-500 text-zinc-100 rounded-lg px-3 py-2.5 text-xs focus:outline-none"
                      placeholder="Name"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-zinc-400 uppercase tracking-wider mb-2">Relation *</label>
                    <input 
                      type="text" 
                      required
                      value={formData.emergencyRelation}
                      onChange={(e) => setFormData({...formData, emergencyRelation: e.target.value})}
                      className="w-full bg-zinc-900 border border-zinc-800 focus:border-yellow-500 text-zinc-100 rounded-lg px-3 py-2.5 text-xs focus:outline-none"
                      placeholder="e.g. Father, Spouse"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-zinc-400 uppercase tracking-wider mb-2">Phone Number *</label>
                    <input 
                      type="tel" 
                      required
                      maxLength={10}
                      value={formData.emergencyMobile}
                      onChange={(e) => setFormData({...formData, emergencyMobile: e.target.value.replace(/[^0-9]/g, '')})}
                      className="w-full bg-zinc-900 border border-zinc-800 focus:border-yellow-500 text-zinc-100 rounded-lg px-3 py-2.5 text-xs focus:outline-none"
                      placeholder="10 digit number"
                    />
                  </div>
                </div>
              </div>

              {/* Branch and Plan Selection */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-widest mb-2">Select Branch *</label>
                  <select 
                    value={formData.branchId}
                    onChange={(e) => setFormData({...formData, branchId: e.target.value})}
                    className="w-full bg-zinc-950/80 border border-zinc-800 focus:border-yellow-500 text-zinc-100 rounded-xl px-3 py-3.5 text-sm focus:outline-none transition-colors"
                  >
                    {branches.map((br) => (
                      <option key={br.id} value={br.id}>{br.name.split(' - ')[1] || br.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-widest mb-2">Select Plan Tier *</label>
                  <select 
                    value={formData.planId}
                    onChange={(e) => setFormData({...formData, planId: e.target.value as any})}
                    className="w-full bg-zinc-950/80 border border-zinc-800 focus:border-yellow-500 text-zinc-100 rounded-xl px-3 py-3.5 text-sm focus:outline-none transition-colors"
                  >
                    <option value="1month">1 Month - ₹1500</option>
                    <option value="3months">3 Months - ₹3600</option>
                    <option value="1year">1 Year - ₹8999</option>
                  </select>
                </div>
              </div>

              {/* Personal Trainer Checkbox Option */}
              <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-900 flex items-center justify-between">
                <label className="flex items-center gap-3 cursor-pointer select-none text-xs">
                  <input 
                    type="checkbox"
                    checked={formData.hasPersonalTrainer}
                    onChange={(e) => setFormData({...formData, hasPersonalTrainer: e.target.checked})}
                    className="w-4 h-4 rounded bg-zinc-900 border-zinc-850 text-yellow-500 focus:ring-0 focus:ring-offset-0 accent-yellow-500"
                  />
                  <div>
                    <p className="font-bold text-zinc-200">Add Personal Trainer</p>
                    <p className="text-[10px] text-zinc-500 mt-0.5">Extra charges of ₹1,000 / month applicable</p>
                  </div>
                </label>
                {formData.hasPersonalTrainer && (
                  <span className="px-3 py-1 bg-yellow-500/10 border border-yellow-500/20 text-yellow-500 rounded font-mono font-bold text-xs">
                    +₹1,000/mo
                  </span>
                )}
              </div>

              {/* Submit to Payment */}
              <button 
                type="submit"
                className="w-full mt-6 py-4 rounded-xl bg-gradient-to-r from-yellow-400 to-yellow-600 hover:from-yellow-500 hover:to-yellow-700 text-zinc-950 text-sm font-extrabold tracking-widest uppercase transition-all shadow-md flex items-center justify-center gap-2"
              >
                Proceed to Payment <ArrowRight className="w-4 h-4" />
              </button>

            </form>
          )}

          {/* STEP 2: SIMULATED PAYMENT */}
          {step === 'payment' && (
            <div className="space-y-6 animate-fade-in">
              <div className="p-5 rounded-2xl bg-zinc-950 border border-zinc-900 space-y-4">
                <div className="flex justify-between items-center border-b border-zinc-900 pb-4">
                  <div>
                    <p className="text-zinc-400 text-[10px] uppercase tracking-wider font-bold">Subscription Total</p>
                    <h4 className="text-2xl font-black text-gold-gradient mt-1">
                      ₹{((getPlanPrice(formData.planId)) + (formData.hasPersonalTrainer ? (getTrainerFee() * (formData.planId === '1month' ? 1 : formData.planId === '3months' ? 3 : 12)) : 0)).toLocaleString('en-IN')}
                    </h4>
                    <p className="text-[9px] text-zinc-500 mt-0.5">Includes taxes & service fees</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-zinc-200">{formData.planId === '1month' ? '1 Month Plan' : formData.planId === '3months' ? '3 Months Plan' : '1 Year Pass'}</p>
                    <p className="text-xs text-zinc-400 mt-1">Branch: {branches.find(b => b.id === formData.branchId)?.name.split(' - ')[1] || 'Default'}</p>
                  </div>
                </div>
                
                {/* Itemized pricing breakdown */}
                <div className="space-y-2 text-xs text-zinc-400">
                  <div className="flex justify-between">
                    <span>Base Membership Plan Fee:</span>
                    <span>₹{getPlanPrice(formData.planId).toLocaleString('en-IN')}</span>
                  </div>
                  {formData.hasPersonalTrainer && (
                    <div className="flex justify-between text-yellow-500 font-semibold">
                      <span>Personal Trainer Add-on (₹{getTrainerFee().toLocaleString('en-IN')} x {formData.planId === '1month' ? '1' : formData.planId === '3months' ? '3' : '12'} mo):</span>
                      <span>+₹{(getTrainerFee() * (formData.planId === '1month' ? 1 : formData.planId === '3months' ? 3 : 12)).toLocaleString('en-IN')}</span>
                    </div>
                  )}
                </div>
              </div>

              <h3 className="text-sm font-bold text-zinc-300 uppercase tracking-widest">Select simulated method</h3>
              
              {/* Payment Methods Grid */}
              <div className="grid grid-cols-3 gap-4">
                <button 
                  onClick={() => setPaymentMethod('upi')}
                  className={`p-4 rounded-xl border flex flex-col items-center gap-2 transition-all ${
                    paymentMethod === 'upi' 
                      ? 'border-yellow-500 bg-yellow-500/5 text-yellow-500' 
                      : 'border-zinc-800 bg-zinc-900/40 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <Wallet className="w-5 h-5" />
                  <span className="text-xs font-semibold">UPI Sim</span>
                </button>
                
                <button 
                  onClick={() => setPaymentMethod('card')}
                  className={`p-4 rounded-xl border flex flex-col items-center gap-2 transition-all ${
                    paymentMethod === 'card' 
                      ? 'border-yellow-500 bg-yellow-500/5 text-yellow-500' 
                      : 'border-zinc-800 bg-zinc-900/40 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <CreditCard className="w-5 h-5" />
                  <span className="text-xs font-semibold">Card Sim</span>
                </button>

                <button 
                  onClick={() => setPaymentMethod('netbanking')}
                  className={`p-4 rounded-xl border flex flex-col items-center gap-2 transition-all ${
                    paymentMethod === 'netbanking' 
                      ? 'border-yellow-500 bg-yellow-500/5 text-yellow-500' 
                      : 'border-zinc-800 bg-zinc-900/40 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <Landmark className="w-5 h-5" />
                  <span className="text-xs font-semibold">NetBanking</span>
                </button>
              </div>

              {/* UPI Screen Mock */}
              {paymentMethod === 'upi' && (
                <div className="p-6 rounded-2xl bg-zinc-950 border border-zinc-900 text-center space-y-4">
                  <div className="w-36 h-36 bg-zinc-900 border border-yellow-500/20 mx-auto rounded-lg flex items-center justify-center">
                    {/* Visual QR simulation */}
                    <div className="w-28 h-28 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-yellow-500/20 via-zinc-900 to-zinc-950 flex flex-col items-center justify-center p-2 rounded border border-yellow-500/30">
                      <span className="text-[10px] font-black text-yellow-500 uppercase tracking-widest">GOLDEN CELL UPI</span>
                      <span className="text-[8px] text-zinc-500 mt-1">Scan using any UPI App</span>
                    </div>
                  </div>
                  <p className="text-xs text-zinc-400 leading-relaxed max-w-sm mx-auto">
                    Scanning simulation: A mock UPI code has been active. Click the button below to authorize simulation.
                  </p>
                </div>
              )}

              {/* Card Screen Mock */}
              {paymentMethod === 'card' && (
                <div className="p-6 rounded-2xl bg-zinc-950 border border-zinc-900 space-y-4">
                  <div className="space-y-3">
                    <label className="block text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">Cardholder Name</label>
                    <input 
                      type="text" 
                      className="w-full bg-zinc-900 border border-zinc-800 text-zinc-200 rounded-lg px-3 py-2 text-xs focus:outline-none"
                      placeholder="e.g. Rahul Sharma"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="col-span-2 space-y-3">
                      <label className="block text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">Card Number</label>
                      <input 
                        type="text" 
                        maxLength={16}
                        className="w-full bg-zinc-900 border border-zinc-800 text-zinc-200 rounded-lg px-3 py-2 text-xs focus:outline-none font-mono"
                        placeholder="4111 2222 3333 4444"
                      />
                    </div>
                    <div className="space-y-3">
                      <label className="block text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">Expiry / CVV</label>
                      <input 
                        type="text" 
                        className="w-full bg-zinc-900 border border-zinc-800 text-zinc-200 rounded-lg px-3 py-2 text-xs focus:outline-none text-center"
                        placeholder="MM/YY"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* NetBanking Screen Mock */}
              {paymentMethod === 'netbanking' && (
                <div className="p-6 rounded-2xl bg-zinc-950 border border-zinc-900 space-y-4">
                  <label className="block text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">Select Bank</label>
                  <select className="w-full bg-zinc-900 border border-zinc-800 text-zinc-200 rounded-lg px-3 py-2.5 text-xs focus:outline-none">
                    <option>HDFC Bank (Opposite branch)</option>
                    <option>State Bank of India</option>
                    <option>ICICI Bank</option>
                    <option>Axis Bank</option>
                  </select>
                </div>
              )}

              {/* Action buttons */}
              <div className="flex gap-4">
                <button 
                  onClick={() => setStep('form')}
                  className="w-1/3 py-4 rounded-xl border border-zinc-800 text-zinc-300 text-sm font-bold hover:bg-zinc-900 transition-colors"
                >
                  Back
                </button>
                <button 
                  onClick={handlePaymentSubmit}
                  className="w-2/3 py-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-zinc-950 text-sm font-extrabold tracking-widest uppercase transition-all shadow-md shadow-emerald-500/10 flex items-center justify-center gap-2"
                >
                  Authorize Payment <ShieldCheck className="w-4 h-4" />
                </button>
              </div>

            </div>
          )}

          {/* STEP 3: PROCESSING LOADER */}
          {step === 'processing' && (
            <div className="py-16 text-center space-y-6 animate-fade-in">
              <Loader2 className="w-12 h-12 text-yellow-500 animate-spin mx-auto" />
              <div className="space-y-2">
                <h3 className="text-xl font-bold text-zinc-200">Processing Simulated Transaction</h3>
                <p className="text-xs text-zinc-400 max-w-xs mx-auto">
                  Verifying transaction state, creating digital membership profile, and compiling invoice...
                </p>
              </div>
              <div className="w-48 h-1 bg-zinc-900 mx-auto rounded-full overflow-hidden relative">
                <div className="absolute top-0 bottom-0 left-0 bg-yellow-500 animate-[pulse_1.5s_infinite]" style={{ width: '40%' }} />
              </div>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}

export default function BookPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col justify-center items-center py-12 px-4 sm:px-6 lg:px-8 font-sans">
        <div className="text-center space-y-4">
          <Loader2 className="w-10 h-10 text-yellow-500 animate-spin mx-auto" />
          <p className="text-zinc-500 text-sm">Loading registration details...</p>
        </div>
      </div>
    }>
      <BookingFormContent />
    </Suspense>
  );
}
