// src/app/invoice/[id]/page.tsx
"use client";

import React, { use, useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { 
  Printer, ArrowLeft, CheckCircle2, CreditCard, 
  MapPin, Phone, Calendar, Download, User, UserCheck, Dumbbell
} from 'lucide-react';
import { getStoredData, Customer } from '@/lib/db';
import { QRCode } from '@/lib/qr';

export default function InvoicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const db = getStoredData();
    const found = db.customers.find(c => c.id === id);
    if (found) {
      setCustomer(found);
    }
    setLoading(false);
  }, [id]);

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center font-sans">
        <p className="text-zinc-400 text-sm">Loading invoice records...</p>
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col items-center justify-center gap-6 font-sans">
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-bold text-red-400">Invoice Record Not Found</h2>
          <p className="text-sm text-zinc-500">The membership identifier specified does not exist in local database.</p>
        </div>
        <Link href="/" className="px-6 py-2.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 text-sm font-bold rounded-full border border-zinc-800">
          Return to home
        </Link>
      </div>
    );
  }

  const latestPayment = customer.paymentHistory[0] || {
    amount: customer.planPrice,
    date: customer.startDate,
    method: 'UPI Sim',
    invoiceId: 'INV-MOCK',
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 py-12 px-4 sm:px-6 lg:px-8 font-sans print:bg-white print:text-zinc-900">
      
      <div className="max-w-3xl mx-auto space-y-8">
        
        {/* Back and Action Controls (hidden in print) */}
        <div className="flex justify-between items-center print:hidden">
          <Link 
            href="/" 
            className="inline-flex items-center gap-2 text-zinc-400 hover:text-yellow-500 text-sm font-semibold group transition-colors"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Back to website
          </Link>

          <div className="flex gap-4">
            <button 
              onClick={handlePrint}
              className="px-5 py-2.5 rounded-full bg-zinc-900 border border-zinc-800 hover:border-yellow-500/50 text-zinc-300 hover:text-yellow-500 text-sm font-bold transition-all flex items-center gap-2"
            >
              <Printer className="w-4 h-4" /> Print Receipt
            </button>
            <Link 
              href="/login"
              className="px-6 py-2.5 rounded-full bg-gradient-to-r from-yellow-400 to-yellow-600 hover:from-yellow-500 hover:to-yellow-700 text-zinc-950 text-sm font-extrabold shadow-md transition-all flex items-center gap-2"
            >
              <UserCheck className="w-4 h-4" /> Member Login
            </Link>
          </div>
        </div>

        {/* Top Success Banner (hidden in print) */}
        <div className="p-6 rounded-3xl bg-emerald-500/10 border border-emerald-500/20 text-center space-y-2 print:hidden">
          <span className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 mx-auto">
            <CheckCircle2 className="w-6 h-6" />
          </span>
          <h3 className="text-lg font-bold text-zinc-200">Registration Complete!</h3>
          <p className="text-xs text-zinc-400 max-w-sm mx-auto">
            Your payment of ₹{customer.planPrice.toLocaleString('en-IN')} has been simulated successfully. Your digital card is active.
          </p>
        </div>

        {/* 1. DIGITAL MEMBERSHIP CARD */}
        <div className="glass-card rounded-3xl border-yellow-500/25 p-8 relative overflow-hidden bg-gradient-to-br from-zinc-900 via-zinc-950 to-zinc-900 shadow-2xl print:border-zinc-300 print:shadow-none">
          {/* Glowing gradient backdrops */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-yellow-500/5 rounded-full blur-3xl print:hidden" />
          <div className="absolute bottom-0 left-0 w-32 h-32 bg-red-500/5 rounded-full blur-3xl print:hidden" />
          
          <div className="flex flex-col md:flex-row justify-between gap-8 items-center">
            
            {/* Left side card details */}
            <div className="space-y-6 flex-1 text-center md:text-left w-full">
              <div className="flex items-center gap-3 justify-center md:justify-start">
                <Image
                  src="/logo.png"
                  alt="Golden Cell Gym"
                  width={52}
                  height={52}
                  className="object-contain"
                />
                <div className="flex flex-col text-left">
                  <h4 className="font-extrabold text-base text-gold-gradient tracking-tight leading-none">GOLDEN CELL GYM</h4>
                  <span className="text-[9px] uppercase font-bold tracking-widest text-red-500 mt-0.5">Official Membership Pass</span>
                </div>
              </div>

              {/* Grid info */}
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <p className="text-zinc-500 uppercase tracking-wider font-semibold text-[10px]">Member Name</p>
                  <p className="text-sm font-bold text-zinc-200 mt-0.5">{customer.name}</p>
                </div>
                <div>
                  <p className="text-zinc-500 uppercase tracking-wider font-semibold text-[10px]">Membership ID</p>
                  <p className="text-sm font-mono font-bold text-yellow-500 mt-0.5">{customer.id}</p>
                </div>
                <div>
                  <p className="text-zinc-500 uppercase tracking-wider font-semibold text-[10px]">Start Date</p>
                  <p className="text-sm font-semibold text-zinc-300 mt-0.5">{customer.startDate}</p>
                </div>
                <div>
                  <p className="text-zinc-500 uppercase tracking-wider font-semibold text-[10px]">Expiry Date</p>
                  <p className="text-sm font-semibold text-zinc-300 mt-0.5">{customer.endDate}</p>
                </div>
              </div>

              <div className="pt-4 border-t border-zinc-800/80 flex flex-col sm:flex-row gap-4 justify-between text-xs text-zinc-400">
                <div className="flex items-center gap-3 justify-center md:justify-start">
                  <MapPin className="w-4 h-4 text-red-500" />
                  <span>Branch: {customer.branchId.charAt(0).toUpperCase() + customer.branchId.slice(1)}</span>
                </div>
                <div className="flex items-center gap-3 justify-center md:justify-start">
                  <User className="w-4 h-4 text-yellow-500" />
                  <span>Personal Trainer: {customer.hasPersonalTrainer ? 'Active' : 'None'}</span>
                </div>
              </div>
            </div>

            {/* Right side QR code */}
            <div className="flex flex-col items-center justify-center flex-shrink-0 bg-zinc-950 p-4 rounded-2xl border border-zinc-900 print:bg-white print:border-zinc-300">
              <QRCode value={customer.id} size={130} />
              <p className="text-[9px] font-mono text-zinc-500 uppercase mt-3 tracking-widest">Verify at entry gates</p>
            </div>

          </div>
        </div>

        {/* 2. DETAILED INVOICE BILL */}
        <div className="glass-card rounded-3xl p-8 space-y-8 bg-zinc-900/30 print:bg-white print:border-zinc-300">
          
          {/* Bill header */}
          <div className="flex justify-between items-start border-b border-zinc-800/80 pb-6 print:border-zinc-300">
            <div>
              <h3 className="text-xl font-extrabold text-zinc-200 print:text-zinc-900">INVOICE RECEIPT</h3>
              <p className="text-zinc-500 text-xs mt-1 font-mono">{latestPayment.invoiceId}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-zinc-500 font-semibold uppercase tracking-wider">Date of Issue</p>
              <p className="text-sm font-bold text-zinc-300 mt-1 print:text-zinc-900">{latestPayment.date}</p>
            </div>
          </div>

          {/* Details columns */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-zinc-400 leading-relaxed">
            <div>
              <h5 className="font-bold text-zinc-300 uppercase tracking-widest text-[10px] mb-2 print:text-zinc-700">Billing Provider</h5>
              <p className="font-bold text-zinc-200 print:text-zinc-900">Golden Cell Gym Private Ltd.</p>
              <p>Opposite HDFC Bank, Ramulamma Nilayam</p>
              <p>Medchal Road, Hyderabad, Telangana</p>
              <p>Email: finance@goldencellgym.com</p>
            </div>
            <div>
              <h5 className="font-bold text-zinc-300 uppercase tracking-widest text-[10px] mb-2 print:text-zinc-700">Billing Customer</h5>
              <p className="font-bold text-zinc-200 print:text-zinc-900">{customer.name}</p>
              <p>Mobile: +91 {customer.mobile}</p>
              <p>Address: {customer.address}</p>
              <p>Gender: {customer.gender} | Age: {customer.age}</p>
            </div>
          </div>

          {/* Items Table */}
          <div className="border border-zinc-800/80 rounded-2xl overflow-hidden print:border-zinc-300">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-zinc-950 text-zinc-400 font-bold uppercase tracking-wider border-b border-zinc-800/80 print:bg-zinc-100 print:text-zinc-700 print:border-zinc-300">
                  <th className="p-4">Description</th>
                  <th className="p-4 text-center">Duration</th>
                  <th className="p-4 text-right">Price</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/80 print:divide-zinc-200">
                <tr className="text-zinc-300 print:text-zinc-900">
                  <td className="p-4">
                    <p className="font-bold">
                      {customer.planId === '1month' ? '1 Month Kickstart Pass' : customer.planId === '3months' ? '3 Months Intensity Pass' : '1 Year Golden Pass'}
                    </p>
                    <p className="text-[10px] text-zinc-500 mt-1">Access to cardio zones, strength floors & locker facilities</p>
                  </td>
                  <td className="p-4 text-center">
                    {customer.planId === '1month' ? '1 Month' : customer.planId === '3months' ? '3 Months' : '1 Year'}
                  </td>
                  <td className="p-4 text-right font-semibold">
                    ₹{customer.planPrice.toLocaleString('en-IN')}
                  </td>
                </tr>
                {customer.hasPersonalTrainer && (
                  <tr className="text-zinc-300 print:text-zinc-900 border-t border-zinc-800/60 print:border-zinc-200">
                    <td className="p-4">
                      <p className="font-bold text-yellow-500">Personal Trainer Add-on</p>
                      <p className="text-[10px] text-zinc-500 mt-1">One-on-one customized personal coaching split (₹{(customer.trainerFee || 1000).toLocaleString('en-IN')} / month)</p>
                    </td>
                    <td className="p-4 text-center">
                      {customer.planId === '1month' ? '1 Month' : customer.planId === '3months' ? '3 Months' : '1 Year'}
                    </td>
                    <td className="p-4 text-right font-semibold text-yellow-500">
                      ₹{((customer.planId === '1month' ? 1 : customer.planId === '3months' ? 3 : 12) * (customer.trainerFee || 1000)).toLocaleString('en-IN')}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Totals block */}
          <div className="flex justify-between items-center pt-6 border-t border-zinc-800/80 text-sm print:border-zinc-300">
            <div className="flex items-center gap-3 text-xs text-zinc-400">
              <CreditCard className="w-5 h-5 text-zinc-500" />
              <span>Simulated Payment via: <strong className="text-zinc-200 print:text-zinc-800">{latestPayment.method}</strong></span>
            </div>
            <div className="text-right">
              <span className="text-zinc-400 text-xs font-semibold uppercase mr-4">Total Paid</span>
              <span className="text-2xl font-black text-gold-gradient tracking-tight">
                ₹{(customer.planPrice + (customer.hasPersonalTrainer ? ((customer.trainerFee || 1000) * (customer.planId === '1month' ? 1 : customer.planId === '3months' ? 3 : 12)) : 0)).toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          {/* Subtext warning */}
          <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-900 text-zinc-500 text-[10px] leading-relaxed text-center print:border-zinc-300">
            DISCLAIMER: This is a simulated transaction receipt created specifically for client presentation. No actual financial subscriptions, contracts, or payments have been processed.
          </div>

        </div>

      </div>

    </div>
  );
}
