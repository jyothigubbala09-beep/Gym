// src/app/page.tsx
"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { 
  Dumbbell, Flame, Sparkles, Activity, UserCheck, Apple, 
  MapPin, Phone, Clock, ArrowRight, CheckCircle2, 
  Menu, X, Users, Award, ShieldCheck, Zap, ChevronRight
} from 'lucide-react';
import { getStoredData } from '@/lib/db';

export default function Home() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [contactForm, setContactForm] = useState({ name: '', phone: '', email: '', message: '' });
  const [submitted, setSubmitted] = useState(false);
  const [activeTab, setActiveTab] = useState('all');
  const [gymData, setGymData] = useState<any>(null);

  useEffect(() => {
    // Force initial loading from local database
    const data = getStoredData();
    setGymData(data);
  }, []);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactForm.name || !contactForm.phone) return;
    
    // Simulate API submission
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setContactForm({ name: '', phone: '', email: '', message: '' });
    }, 4000);
  };

  const services = [
    { name: 'Weight Loss', desc: 'Custom tailored cardio and calorie-deficit routines to shed weight efficiently.', icon: Flame },
    { name: 'Fat Loss', desc: 'Focus on body recomposition, targeting high metabolic rates and lean tissues.', icon: Activity },
    { name: 'Body Shape Correction', desc: 'Correct posture, build symmetry, and sculpt aesthetic proportions.', icon: Sparkles },
    { name: 'Muscle Building', desc: 'Hypertrophy programs focusing on progressive overload and heavy lifting.', icon: Dumbbell },
    { name: 'Personal Training', desc: 'One-on-one expert guidance to push limits, correct form, and fast-track results.', icon: UserCheck },
    { name: 'Diet Guidance', desc: 'Customized macro-nutrient meal charts designed for your fitness goals.', icon: Apple },
  ];

  const plans = [
    { id: '1month', name: '1 Month Kickstart', price: '₹1,500', duration: 'Month', popular: false, desc: 'Perfect for beginners starting their journey.' },
    { id: '3months', name: '3 Months Intensity', price: '₹3,600', duration: '3 Months', popular: false, desc: 'Build momentum and notice clear physical changes.' },
    { id: '1year', name: '1 Year Golden Pass', price: '₹8,999', duration: 'Year', popular: true, desc: 'Maximum transformation. Includes premium perks & guidance.' },
  ];

  const branches = gymData?.branches || [
    { id: 'kompally', name: 'Golden Cell Gym - Kompally', location: 'Beside HDFC Bank Road, Kompally', phone: '+91 98765 43210', timings: '5:30 AM - 1:00 PM, 5:30 PM - 10:00 PM', status: 'active' },
    { id: 'suchitra', name: 'Golden Cell Gym - Suchitra', location: 'Opposite Suchitra Circle, Above HDFC Bank', phone: '+91 98765 43211', timings: '5:30 AM - 1:00 PM, 5:30 PM - 10:00 PM', status: 'active' },
    { id: 'medchal', name: 'Golden Cell Gym - Medchal', location: 'Near Medchal Highway, Beside lane of Yjayanthi Theatre', phone: '+91 98765 43212', timings: '5:30 AM - 1:00 PM, 5:30 PM - 10:00 PM', status: 'active' }
  ];

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col font-sans selection:bg-yellow-500 selection:text-black">
      
      {/* HEADER NAVBAR */}
      <header className="sticky top-0 z-50 glass-card bg-zinc-950/80 border-b border-yellow-500/10 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <Image
              src="/logo.png"
              alt="Golden Cell Gym"
              width={64}
              height={64}
              priority
              className="object-contain"
            />
            <div className="flex flex-col text-left">
              <span className="font-extrabold text-xl tracking-tight text-gold-gradient leading-none">GOLDEN CELL</span>
              <span className="text-[10px] uppercase font-bold tracking-widest text-red-500 mt-0.5">GYM</span>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-8">
            <a href="#services" className="text-sm font-semibold text-zinc-300 hover:text-yellow-500 transition-colors">Services</a>
            <a href="#focus" className="text-sm font-semibold text-zinc-300 hover:text-yellow-500 transition-colors">Target Focus</a>
            <a href="#plans" className="text-sm font-semibold text-zinc-300 hover:text-yellow-500 transition-colors">Plans</a>
            <a href="#branches" className="text-sm font-semibold text-zinc-300 hover:text-yellow-500 transition-colors">Branches</a>
            <a href="#contact" className="text-sm font-semibold text-zinc-300 hover:text-yellow-500 transition-colors">Contact</a>
          </nav>

          {/* Desktop Action Buttons */}
          <div className="hidden md:flex items-center gap-4">
            <Link 
              href="/login" 
              className="px-5 py-2.5 rounded-full border border-yellow-500/30 hover:border-yellow-500 text-sm font-bold text-yellow-500 hover:bg-yellow-500/5 transition-all"
            >
              Dashboard Portal
            </Link>
            <Link 
              href="/book" 
              className="px-6 py-2.5 rounded-full bg-gradient-to-r from-yellow-400 to-yellow-600 hover:from-yellow-500 hover:to-yellow-700 text-sm font-bold text-zinc-950 shadow-md shadow-yellow-500/10 hover:shadow-yellow-500/25 transform hover:-translate-y-0.5 transition-all"
            >
              Join Now
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg text-zinc-300 hover:text-yellow-500 focus:outline-none"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Navigation Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden border-b border-yellow-500/10 bg-zinc-950/95 backdrop-blur-lg px-4 pt-2 pb-6 flex flex-col gap-4">
            <a 
              href="#services" 
              onClick={() => setMobileMenuOpen(false)}
              className="text-base font-medium py-2 border-b border-zinc-900 text-zinc-300 hover:text-yellow-500"
            >
              Services
            </a>
            <a 
              href="#focus" 
              onClick={() => setMobileMenuOpen(false)}
              className="text-base font-medium py-2 border-b border-zinc-900 text-zinc-300 hover:text-yellow-500"
            >
              Target Focus
            </a>
            <a 
              href="#plans" 
              onClick={() => setMobileMenuOpen(false)}
              className="text-base font-medium py-2 border-b border-zinc-900 text-zinc-300 hover:text-yellow-500"
            >
              Plans
            </a>
            <a 
              href="#branches" 
              onClick={() => setMobileMenuOpen(false)}
              className="text-base font-medium py-2 border-b border-zinc-900 text-zinc-300 hover:text-yellow-500"
            >
              Branches
            </a>
            <a 
              href="#contact" 
              onClick={() => setMobileMenuOpen(false)}
              className="text-base font-medium py-2 border-b border-zinc-900 text-zinc-300 hover:text-yellow-500"
            >
              Contact
            </a>
            <div className="flex flex-col gap-3 mt-4">
              <Link 
                href="/login" 
                className="w-full text-center py-3 rounded-full border border-yellow-500/20 text-yellow-500 text-sm font-bold"
              >
                Dashboard Portal
              </Link>
              <Link 
                href="/book" 
                className="w-full text-center py-3 rounded-full bg-gradient-to-r from-yellow-400 to-yellow-600 text-zinc-950 text-sm font-bold"
              >
                Join Now
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* HERO BANNER SECTION */}
      <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden border-b border-yellow-500/10">
        {/* Background Image with Gradients */}
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{ 
            backgroundImage: "url('/hero-bg.png')",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/70 to-zinc-950/40" />
        <div className="absolute inset-0 bg-radial-gradient from-transparent via-zinc-950/50 to-zinc-950" />
        
        {/* Content Container */}
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center flex flex-col items-center">
          {/* Top tag */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-yellow-500/10 border border-yellow-500/20 text-yellow-500 text-xs font-bold uppercase tracking-widest mb-6 animate-pulse">
            <Zap className="w-3.5 h-3.5 fill-yellow-500" /> Premium Fitness Destination
          </div>

          {/* Heading */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight mb-6">
            TRANSFORM YOUR BODY <br />
            <span className="text-gold-gradient">ELEVATE YOUR MIND</span>
          </h1>

          {/* Description */}
          <p className="max-w-2xl text-lg sm:text-xl text-zinc-300 mb-10 leading-relaxed">
            Unleash your true strength at <span className="font-semibold text-yellow-500">Golden Cell Gym</span>. 
            Experience elite training, custom nutrition guidance, and advanced facilities across three premium locations.
          </p>

          {/* Call to Actions */}
          <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
            <Link 
              href="/book" 
              className="px-8 py-4 rounded-full bg-gradient-to-r from-yellow-400 to-yellow-600 hover:from-yellow-500 hover:to-yellow-700 text-zinc-950 text-base font-extrabold shadow-lg shadow-yellow-500/20 hover:shadow-yellow-500/40 transform hover:-translate-y-0.5 transition-all text-center flex items-center justify-center gap-2"
            >
              Start Free Trial <ArrowRight className="w-5 h-5" />
            </Link>
            <a 
              href="#plans" 
              className="px-8 py-4 rounded-full glass-card hover:bg-zinc-900 border border-yellow-500/20 hover:border-yellow-500/50 text-zinc-200 text-base font-bold transition-all text-center"
            >
              Explore Memberships
            </a>
          </div>

          {/* Address Bar */}
          <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl w-full border-t border-zinc-800/80 pt-8 text-zinc-400 text-sm">
            <div className="flex items-center justify-center md:justify-start gap-3">
              <MapPin className="w-5 h-5 text-red-500 flex-shrink-0" />
              <span className="text-left leading-snug">Beside Lane of Yjayanthi Theatre, Opp HDFC Bank, Ramulamma Nilayam</span>
            </div>
            <div className="flex items-center justify-center gap-3">
              <Clock className="w-5 h-5 text-yellow-500 flex-shrink-0" />
              <span className="text-left leading-snug">
                Morning: 5:30 AM - 1:00 PM <br />
                Evening: 5:30 PM - 10:00 PM
              </span>
            </div>
            <div className="flex items-center justify-center md:justify-end gap-3">
              <Phone className="w-5 h-5 text-yellow-500 flex-shrink-0" />
              <span className="text-left leading-snug">
                Inquiries: +91 98765 43210 <br />
                Support: 24/7 Assistance
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* TARGET AUDIENCE FOCUS SECTION */}
      <section id="focus" className="py-24 bg-zinc-950 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-4">
              WELCOME TO EVERY <span className="text-red-gradient">BODY</span>
            </h2>
            <div className="h-1 w-20 bg-yellow-500 mx-auto rounded-full mb-6" />
            <p className="text-zinc-400 text-lg">
              We design specialized atmospheres and tailored workout blueprints specifically customized for:
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Men */}
            <div className="glass-card glass-card-hover p-8 rounded-2xl flex flex-col justify-between h-[320px] relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-24 h-24 bg-yellow-500/5 rounded-full blur-2xl group-hover:bg-yellow-500/10 transition-all" />
              <div>
                <span className="w-12 h-12 rounded-xl bg-yellow-500/10 border border-yellow-500/20 flex items-center justify-center text-yellow-500 mb-6">
                  <Dumbbell className="w-6 h-6" />
                </span>
                <h3 className="text-2xl font-bold text-zinc-100 mb-3">Men's Strength</h3>
                <p className="text-zinc-400 text-sm leading-relaxed">
                  Focus on heavy compounds, hypertrophy layouts, progressive power increases, and muscle-mass definition designed to unleash your inner titan.
                </p>
              </div>
              <div className="flex items-center text-yellow-500 text-sm font-bold mt-4 cursor-pointer">
                Learn workout templates <ChevronRight className="w-4 h-4 ml-1 transform group-hover:translate-x-1 transition-all" />
              </div>
            </div>

            {/* Women */}
            <div className="glass-card glass-card-hover p-8 rounded-2xl flex flex-col justify-between h-[320px] relative overflow-hidden group border-red-500/10">
              <div className="absolute top-0 right-0 w-24 h-24 bg-red-500/5 rounded-full blur-2xl group-hover:bg-red-500/10 transition-all" />
              <div>
                <span className="w-12 h-12 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-500 mb-6">
                  <Activity className="w-6 h-6" />
                </span>
                <h3 className="text-2xl font-bold text-zinc-100 mb-3">Women's Shaping</h3>
                <p className="text-zinc-400 text-sm leading-relaxed">
                  Focus on high-intensity fat burning, tone development, core training, stability, strength building, and posture correction in a secure environment.
                </p>
              </div>
              <div className="flex items-center text-red-400 text-sm font-bold mt-4 cursor-pointer">
                Learn workout templates <ChevronRight className="w-4 h-4 ml-1 transform group-hover:translate-x-1 transition-all" />
              </div>
            </div>

            {/* Couples */}
            <div className="glass-card glass-card-hover p-8 rounded-2xl flex flex-col justify-between h-[320px] relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-24 h-24 bg-yellow-500/5 rounded-full blur-2xl group-hover:bg-yellow-500/10 transition-all" />
              <div>
                <span className="w-12 h-12 rounded-xl bg-yellow-500/10 border border-yellow-500/20 flex items-center justify-center text-yellow-500 mb-6">
                  <Users className="w-6 h-6" />
                </span>
                <h3 className="text-2xl font-bold text-zinc-100 mb-3">Couples Training</h3>
                <p className="text-zinc-400 text-sm leading-relaxed">
                  Accelerate your joint fitness goals with synced partner exercises, mutual motivation programs, and flexible timing options for busy pairs.
                </p>
              </div>
              <div className="flex items-center text-yellow-500 text-sm font-bold mt-4 cursor-pointer">
                Learn workout templates <ChevronRight className="w-4 h-4 ml-1 transform group-hover:translate-x-1 transition-all" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SERVICES SECTION */}
      <section id="services" className="py-24 bg-zinc-900/50 border-y border-zinc-900 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs uppercase font-extrabold tracking-widest text-yellow-500">Core Services</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight mt-2 mb-4">
              WHAT WE EXCEL AT
            </h2>
            <div className="h-1 w-20 bg-yellow-500 mx-auto rounded-full mb-6" />
            <p className="text-zinc-400 text-lg">
              Explore our core pillars of transformation. No shortcuts, just scientifically backable methods.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {services.map((srv, idx) => {
              const IconComp = srv.icon;
              return (
                <div key={idx} className="glass-card p-6 rounded-2xl flex gap-5 hover:bg-zinc-900/80 transition-all border-l-[3px] hover:border-l-yellow-500">
                  <span className="w-12 h-12 rounded-xl bg-yellow-500/5 border border-yellow-500/10 flex items-center justify-center text-yellow-500 flex-shrink-0 mt-1">
                    <IconComp className="w-6 h-6" />
                  </span>
                  <div>
                    <h3 className="font-bold text-lg text-zinc-100 mb-2">{srv.name}</h3>
                    <p className="text-zinc-400 text-sm leading-relaxed">{srv.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* PLANS SECTION */}
      <section id="plans" className="py-24 bg-zinc-950 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs uppercase font-extrabold tracking-widest text-red-500">Membership Tiers</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight mt-2 mb-4">
              INVEST IN YOUR HEALTH
            </h2>
            <div className="h-1 w-20 bg-red-500 mx-auto rounded-full mb-6" />
            <p className="text-zinc-400 text-lg">
              Simple, transparent pricing. Choose the cycle that suits your commitment.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
            {plans.map((pln, idx) => (
              <div 
                key={idx} 
                className={`glass-card rounded-3xl p-8 flex flex-col justify-between relative overflow-hidden ${
                  pln.popular 
                    ? 'border-yellow-500/40 ring-1 ring-yellow-500/30 shadow-xl shadow-yellow-500/5 bg-zinc-900/60' 
                    : 'hover:border-zinc-700'
                }`}
              >
                {pln.popular && (
                  <div className="absolute top-0 right-0 bg-gradient-to-r from-yellow-400 to-yellow-600 text-zinc-950 text-xs font-black uppercase py-1.5 px-6 rounded-bl-2xl tracking-widest shadow-md">
                    Recommended
                  </div>
                )}
                
                <div>
                  <h3 className="text-xl font-bold text-zinc-200 mb-2">{pln.name}</h3>
                  <p className="text-zinc-400 text-xs leading-relaxed mb-6 h-12">{pln.desc}</p>
                  
                  {/* Pricing */}
                  <div className="flex items-baseline mb-6 border-b border-zinc-800 pb-6">
                    <span className="text-4xl sm:text-5xl font-black text-gold-gradient tracking-tight">{pln.price}</span>
                    <span className="text-zinc-400 text-sm ml-2">/ {pln.duration}</span>
                  </div>
                  
                  {/* Features */}
                  <ul className="space-y-4 mb-8 text-sm text-zinc-300">
                    <li className="flex items-center gap-3">
                      <CheckCircle2 className="w-5 h-5 text-yellow-500 flex-shrink-0" />
                      <span>Unlimited gym access during slots</span>
                    </li>
                    <li className="flex items-center gap-3">
                      <CheckCircle2 className="w-5 h-5 text-yellow-500 flex-shrink-0" />
                      <span>Certified branch trainers support</span>
                    </li>
                    <li className="flex items-center gap-3">
                      <CheckCircle2 className="w-5 h-5 text-yellow-500 flex-shrink-0" />
                      <span>Weight & Body Shape Monitoring</span>
                    </li>
                    {pln.id !== '1month' && (
                      <li className="flex items-center gap-3">
                        <CheckCircle2 className="w-5 h-5 text-yellow-500 flex-shrink-0" />
                        <span className="font-semibold text-yellow-500/90">Diet Guidance Inclusion</span>
                      </li>
                    )}
                    {pln.id === '1year' && (
                      <>
                        <li className="flex items-center gap-3">
                          <CheckCircle2 className="w-5 h-5 text-yellow-500 flex-shrink-0" />
                          <span className="font-semibold text-yellow-500/90">Multi-Branch Access (Kompally/Suchitra/Medchal)</span>
                        </li>
                        <li className="flex items-center gap-3">
                          <CheckCircle2 className="w-5 h-5 text-yellow-500 flex-shrink-0" />
                          <span>1-on-1 Personal Trainer Consultations</span>
                        </li>
                      </>
                    )}
                  </ul>
                </div>

                <Link 
                  href={`/book?plan=${pln.id}`} 
                  className={`w-full text-center py-3 rounded-full text-sm font-extrabold tracking-wide transition-all ${
                    pln.popular 
                      ? 'bg-gradient-to-r from-yellow-400 to-yellow-600 hover:from-yellow-500 hover:to-yellow-700 text-zinc-950 shadow-md shadow-yellow-500/10' 
                      : 'bg-zinc-900 border border-zinc-800 text-zinc-300 hover:border-yellow-500 hover:text-yellow-500'
                  }`}
                >
                  Select This Plan
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* BRANCHES LIST SECTION */}
      <section id="branches" className="py-24 bg-zinc-900/40 border-y border-zinc-900/60 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs uppercase font-extrabold tracking-widest text-yellow-500">Multi-Branch Network</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight mt-2 mb-4">
              OUR ACTIVE BRANCHES
            </h2>
            <div className="h-1 w-20 bg-yellow-500 mx-auto rounded-full mb-6" />
            <p className="text-zinc-400 text-lg">
              Visit any of our active branches close to you. Experience premium standards uniformly.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {branches.map((br: any, idx: number) => (
              <div key={idx} className="glass-card rounded-2xl p-8 hover:border-yellow-500/20 group">
                <div className="flex items-center justify-between mb-6">
                  <span className="w-12 h-12 rounded-xl bg-yellow-500/5 border border-yellow-500/10 flex items-center justify-center text-yellow-500">
                    <MapPin className="w-6 h-6" />
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold uppercase">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                    Open
                  </span>
                </div>
                
                <h3 className="text-2xl font-bold text-zinc-100 group-hover:text-yellow-500 transition-colors mb-3">
                  {br.name.split(' - ')[1] || br.name} Branch
                </h3>
                
                <p className="text-zinc-400 text-sm leading-relaxed mb-6 min-h-12">
                  {br.location}
                </p>
                
                <div className="space-y-3 pt-6 border-t border-zinc-800/80 text-sm text-zinc-400">
                  <div className="flex items-center gap-3">
                    <Phone className="w-4 h-4 text-zinc-500" />
                    <span>{br.phone}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Clock className="w-4 h-4 text-zinc-500" />
                    <span className="text-xs">{br.timings}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* GALLERY / FACILITY DOCK */}
      <section className="py-24 bg-zinc-950 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs uppercase font-extrabold tracking-widest text-red-500">Visual Experience</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight mt-2 mb-4">
              PREMIUM TRAINING FLOORS
            </h2>
            <div className="h-1 w-20 bg-red-500 mx-auto rounded-full mb-6" />
            <p className="text-zinc-400 text-lg">
              Take a virtual glance at our highly equipped arenas designed to push your parameters.
            </p>
          </div>

          {/* Grid layout containing cards resembling actual premium photos */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2 md:row-span-2 rounded-2xl h-[350px] md:h-[500px] glass-card flex flex-col justify-end p-8 relative overflow-hidden group">
              <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1540497077202-7c8a3999166f?q=80&w=600')] bg-cover bg-center group-hover:scale-105 transition-transform duration-700" />
              <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/40 to-transparent" />
              <div className="relative z-10">
                <span className="text-xs font-black text-yellow-500 uppercase tracking-widest">Strength Gym Zone</span>
                <h4 className="text-2xl font-bold mt-1 text-white">Elite Weight Training Arena</h4>
              </div>
            </div>

            <div className="rounded-2xl h-[242px] glass-card flex flex-col justify-end p-6 relative overflow-hidden group">
              <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=500')] bg-cover bg-center group-hover:scale-105 transition-transform duration-700" />
              <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/40 to-transparent" />
              <div className="relative z-10">
                <span className="text-xs font-black text-yellow-500 uppercase tracking-widest">Cardio Zone</span>
                <h4 className="text-lg font-bold mt-1 text-white">Advanced Treadmills</h4>
              </div>
            </div>

            <div className="rounded-2xl h-[242px] glass-card flex flex-col justify-end p-6 relative overflow-hidden group">
              <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1518611012118-696072aa579a?q=80&w=500')] bg-cover bg-center group-hover:scale-105 transition-transform duration-700" />
              <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/40 to-transparent" />
              <div className="relative z-10">
                <span className="text-xs font-black text-yellow-500 uppercase tracking-widest">Flexibility Zone</span>
                <h4 className="text-lg font-bold mt-1 text-white">Yoga & Core Stretch</h4>
              </div>
            </div>

            <div className="md:col-span-2 rounded-2xl h-[242px] glass-card flex flex-col justify-end p-6 relative overflow-hidden group">
              <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?q=80&w=600')] bg-cover bg-center group-hover:scale-105 transition-transform duration-700" />
              <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/40 to-transparent" />
              <div className="relative z-10">
                <span className="text-xs font-black text-yellow-500 uppercase tracking-widest">Personal consultation</span>
                <h4 className="text-lg font-bold mt-1 text-white">1-on-1 Diet Planning Tables</h4>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CONTACT & ENQUIRY SECTION */}
      <section id="contact" className="py-24 bg-zinc-900/20 border-t border-zinc-900 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            
            {/* Left side details */}
            <div>
              <span className="text-xs uppercase font-extrabold tracking-widest text-yellow-500">Contact Support</span>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight mt-2 mb-6">
                GET IN TOUCH FOR A <br />
                <span className="text-gold-gradient">FREE CONSULTATION</span>
              </h2>
              
              <p className="text-zinc-400 text-base leading-relaxed mb-8">
                Have questions regarding plans, timings, or branch locations? Submit your details, and a branch manager will contact you within 2 hours.
              </p>

              <div className="space-y-6">
                <div className="flex gap-4">
                  <span className="w-10 h-10 rounded-lg bg-yellow-500/5 border border-yellow-500/10 flex items-center justify-center text-yellow-500 flex-shrink-0">
                    <MapPin className="w-5 h-5" />
                  </span>
                  <div>
                    <h4 className="font-bold text-zinc-200">Main Office Address</h4>
                    <p className="text-sm text-zinc-400 leading-relaxed mt-1">
                      Ramulamma Nilayam, 2nd Floor, Beside Lane of Yjayanthi Theatre, Opp HDFC Bank, Medchal Road.
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <span className="w-10 h-10 rounded-lg bg-yellow-500/5 border border-yellow-500/10 flex items-center justify-center text-yellow-500 flex-shrink-0">
                    <Phone className="w-5 h-5" />
                  </span>
                  <div>
                    <h4 className="font-bold text-zinc-200">Phone Support</h4>
                    <p className="text-sm text-zinc-400 mt-1">
                      +91 98765 43210 (Main Reception) <br />
                      +91 99999 88881 (Kompally Branch Manager)
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <span className="w-10 h-10 rounded-lg bg-yellow-500/5 border border-yellow-500/10 flex items-center justify-center text-yellow-500 flex-shrink-0">
                    <Clock className="w-5 h-5" />
                  </span>
                  <div>
                    <h4 className="font-bold text-zinc-200">Working Shifts</h4>
                    <p className="text-sm text-zinc-400 mt-1">
                      Morning Shift: 5:30 AM - 1:00 PM <br />
                      Evening Shift: 5:30 PM - 10:00 PM (Monday - Saturday) <br />
                      Sunday Session: 6:00 AM - 12:00 PM (No evening session)
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right side form */}
            <div className="glass-card rounded-3xl p-8 border-yellow-500/10 relative">
              {submitted ? (
                <div className="py-16 text-center animate-fade-in">
                  <span className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mx-auto mb-6">
                    <CheckCircle2 className="w-8 h-8" />
                  </span>
                  <h3 className="text-2xl font-bold text-zinc-200 mb-2">Request Received!</h3>
                  <p className="text-zinc-400 text-sm max-w-xs mx-auto">
                    We will call you back shortly on the mobile number provided. Prepare to get fit!
                  </p>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} className="space-y-6">
                  <h3 className="text-xl font-bold text-zinc-200">Drop an Inquiry</h3>
                  
                  <div>
                    <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-widest mb-2">Your Name *</label>
                    <input 
                      type="text" 
                      required
                      value={contactForm.name}
                      onChange={(e) => setContactForm({...contactForm, name: e.target.value})}
                      className="w-full bg-zinc-950/80 border border-zinc-800 focus:border-yellow-500 text-zinc-100 rounded-lg px-4 py-3 text-sm focus:outline-none transition-colors"
                      placeholder="Enter your full name"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-widest mb-2">Mobile Number *</label>
                      <input 
                        type="tel" 
                        required
                        value={contactForm.phone}
                        onChange={(e) => setContactForm({...contactForm, phone: e.target.value})}
                        className="w-full bg-zinc-950/80 border border-zinc-800 focus:border-yellow-500 text-zinc-100 rounded-lg px-4 py-3 text-sm focus:outline-none transition-colors"
                        placeholder="10 digit phone number"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-widest mb-2">Email Address</label>
                      <input 
                        type="email" 
                        value={contactForm.email}
                        onChange={(e) => setContactForm({...contactForm, email: e.target.value})}
                        className="w-full bg-zinc-950/80 border border-zinc-800 focus:border-yellow-500 text-zinc-100 rounded-lg px-4 py-3 text-sm focus:outline-none transition-colors"
                        placeholder="name@email.com"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-widest mb-2">Message</label>
                    <textarea 
                      rows={3}
                      value={contactForm.message}
                      onChange={(e) => setContactForm({...contactForm, message: e.target.value})}
                      className="w-full bg-zinc-950/80 border border-zinc-800 focus:border-yellow-500 text-zinc-100 rounded-lg px-4 py-3 text-sm focus:outline-none transition-colors resize-none"
                      placeholder="Ask about slots, offers, or personal training packages..."
                    />
                  </div>

                  <button 
                    type="submit"
                    className="w-full py-4 rounded-xl bg-gradient-to-r from-yellow-400 to-yellow-600 hover:from-yellow-500 hover:to-yellow-700 text-zinc-950 text-sm font-extrabold tracking-widest uppercase transition-all shadow-md shadow-yellow-500/10 hover:shadow-yellow-500/25"
                  >
                    Submit Enquiry
                  </button>
                </form>
              )}
            </div>

          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-zinc-950 border-t border-zinc-900 py-12 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <Image
              src="/logo.png"
              alt="Golden Cell Gym"
              width={48}
              height={48}
              className="object-contain"
            />
            <div className="flex flex-col text-left">
              <span className="font-extrabold text-sm tracking-tight text-gold-gradient leading-none">GOLDEN CELL GYM</span>
              <span className="text-[9px] uppercase font-bold tracking-widest text-zinc-500 mt-0.5">Copyright © 2026</span>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-6 text-sm text-zinc-400">
            <a href="#services" className="hover:text-yellow-500 transition-colors">Services</a>
            <a href="#plans" className="hover:text-yellow-500 transition-colors">Plans</a>
            <a href="#branches" className="hover:text-yellow-500 transition-colors">Branches</a>
            <Link href="/login" className="hover:text-yellow-500 transition-colors font-bold text-yellow-500/80">Staff Portal</Link>
          </div>

          <div className="text-zinc-500 text-xs text-center md:text-right">
            Designed for Client Presentation Demo only. <br />
            Runs entirely on local client state.
          </div>
        </div>
      </footer>

    </div>
  );
}
