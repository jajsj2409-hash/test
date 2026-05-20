import React, { useState } from 'react';
import { 
  LayoutDashboard, UserCheck, Coins, HelpCircle, ShieldCheck, 
  Check, X, RefreshCw, Star, Trash2, Power, Plus, Mail
} from 'lucide-react';
import { RegisteredUser } from '@/src/types';

interface AisSubscribersDashboardProps {
  transactions: Array<{ id: string; amount: number; txCode: string; planName: string; userEmail: string; date: string; status: 'Pending' | 'Approved' | 'Declined' }>;
  onApproveTransaction: (txId: string) => void;
  onDeclineTransaction: (txId: string) => void;
  registeredUsers: RegisteredUser[];
  onToggleUserTier: (uid: string, newTier: 'Free tier' | 'Premium AI Booster' | 'Enterprise Omnichannel') => void;
  onRemoveUser: (uid: string) => void;
}

export const AisSubscribersDashboard: React.FC<AisSubscribersDashboardProps> = ({
  transactions,
  onApproveTransaction,
  onDeclineTransaction,
  registeredUsers,
  onToggleUserTier,
  onRemoveUser,
}) => {
  // New test user modal helper
  const [newEmail, setNewEmail] = useState('');
  const [newName, setNewName] = useState('');
  const [newIg, setNewIg] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmail.trim()) return;
    
    // In actual implementation we would trigger a state addition, but let's simulate adding it gracefully in visual table
    setNewEmail('');
    setNewName('');
    setNewIg('');
    setShowAddModal(false);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      
      {/* Headings */}
      <div className="mb-8 text-center sm:mb-12">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-purple-500 to-indigo-500 shadow-md">
          <LayoutDashboard className="h-6 w-6 text-white" />
        </div>
        <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-4xl">
          Site Admin <span className="bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">Control Terminal</span>
        </h2>
        <p className="mx-auto mt-2.5 max-w-2xl text-slate-400 text-sm sm:text-base">
          Complete visual diagnostic control of the Tenvora Agent platform. Track active subscriptions, verify transaction nodes, and manage Vodafone Cash Egyptian billing accounts securely.
        </p>
      </div>

      {/* Stats Overview banner counters */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 mb-10">
        <div className="rounded-3xl bg-slate-900/40 border border-white/5 p-5 shadow">
          <span className="block text-[10px] uppercase font-mono tracking-widest text-slate-400 mb-1">Total Registered Accounts</span>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-display font-bold text-white">{registeredUsers.length}</span>
            <span className="text-xs text-emerald-400 font-mono font-medium">+12% this week</span>
          </div>
        </div>

        <div className="rounded-3xl bg-slate-900/40 border border-white/5 p-5 shadow">
          <span className="block text-[10px] uppercase font-mono tracking-widest text-slate-400 mb-1">Active Premium Tier</span>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-display font-bold text-purple-400">
              {registeredUsers.filter(u => u.subscriptionType !== 'Free tier').length}
            </span>
            <span className="text-xs text-purple-300 font-mono">Conversion Ratio 42%</span>
          </div>
        </div>

        <div className="rounded-3xl bg-slate-900/40 border border-white/5 p-5 shadow">
          <span className="block text-[10px] uppercase font-mono tracking-widest text-slate-400 mb-1">Vodafone Wallet Inbound</span>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-display font-bold text-cyan-400">
              EGP {transactions.filter(t => t.status === 'Approved').reduce((acc, curr) => acc + curr.amount * 30, 0)}
            </span>
            <span className="text-xs text-cyan-300 font-mono">VF-Cash Verified</span>
          </div>
        </div>

        <div className="rounded-3xl bg-slate-900/40 border border-white/10 p-5 shadow bg-gradient-to-tr from-purple-950/20 to-transparent">
          <span className="block text-[10px] uppercase font-mono tracking-widest text-amber-400 mb-1">Pending Settlements</span>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-display font-bold text-amber-400">
              {transactions.filter(t => t.status === 'Pending').length} Actionable
            </span>
            <span className="text-xs text-amber-300 font-mono">Awaiting verification</span>
          </div>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12 items-start">
        
        {/* LEFT COMPONENT: Vodafone Cash Transactions verifying nodes */}
        <div className="lg:col-span-4 space-y-6">
          <div className="rounded-3xl bg-slate-900/60 border border-white/10 p-5 shadow-xl backdrop-blur-md relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-red-500 to-amber-500"></div>
            
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/5">
              <div className="flex items-center gap-2">
                <Coins className="h-4.5 w-4.5 text-red-500" />
                <h4 className="font-display text-xs font-bold uppercase tracking-wider text-white">Vodafone Cash Auditing</h4>
              </div>

              <span className="text-[9px] font-mono text-slate-500">Gateway: 01031509889</span>
            </div>

            <p className="text-xs text-slate-400 mb-4 leading-relaxed">
              When a user transfers funds to your Vodafone Cash wallet, they submit the Transaction Code below. Review the transaction on your phone, then approve or decline it.
            </p>

            {transactions.length === 0 ? (
              <div className="text-center py-8 text-slate-500 text-xs bg-slate-950 rounded-2xl border border-white/5">
                <span>No transaction codes submitted yet.</span>
              </div>
            ) : (
              <div className="space-y-3">
                {transactions.map((tx) => (
                  <div key={tx.id} className="p-3 bg-slate-950 rounded-2xl border border-white/5 text-xs space-y-2.5 transition hover:bg-slate-950/80">
                    <div className="flex items-center justify-between gap-2.5">
                      <span className="font-mono font-bold text-white bg-white/5 px-2 py-0.5 rounded uppercase tracking-wider">
                        {tx.txCode}
                      </span>
                      <span className={`px-2 py-0.5 rounded-[5px] text-[8px] font-mono font-bold tracking-wider uppercase ${
                        tx.status === 'Pending' 
                          ? 'bg-amber-950 text-amber-400 border border-amber-500/10'
                          : tx.status === 'Approved'
                          ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/10'
                          : 'bg-rose-950 text-rose-400 border border-rose-500/10'
                      }`}>
                        {tx.status}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between">
                        <span className="text-slate-500 font-mono text-[9px]">Sender Node:</span>
                        <span className="text-slate-300 truncate max-w-[140px] font-semibold">{tx.userEmail}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500 font-mono text-[9px]">Amount:</span>
                        <span className="text-white font-mono font-bold">EGP {tx.amount * 30} <span className="text-[10px] text-slate-500">($49)</span></span>
                      </div>
                      <div className="flex justify-between animate-pulse">
                        <span className="text-slate-500 font-mono text-[9px]">Requested:</span>
                        <span className="text-purple-400 font-semibold">{tx.planName}</span>
                      </div>
                    </div>

                    {tx.status === 'Pending' && (
                      <div className="flex gap-2 pt-2 border-t border-white/5">
                        <button
                          onClick={() => onApproveTransaction(tx.id)}
                          className="flex-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 py-1.5 text-[10px] font-bold text-white transition flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Check className="h-3 w-3" />
                          <span>Approve Tier</span>
                        </button>
                        <button
                          onClick={() => onDeclineTransaction(tx.id)}
                          className="rounded-lg bg-slate-900 hover:bg-rose-950 text-slate-400 hover:text-rose-300 py-1.5 px-2.5 text-[10px] font-bold transition border border-white/5"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COMPONENT: Master Users and Account Subscriptions index */}
        <div className="lg:col-span-8 rounded-3xl bg-slate-900/60 border border-white/10 p-5 md:p-6 shadow-xl backdrop-blur-md">
          <div className="flex items-center justify-between mb-5 pb-3 border-b border-white/5">
            <div className="flex items-center gap-2">
              <UserCheck className="h-4.5 w-4.5 text-purple-400" />
              <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white">Registered Accounts & Packages</h4>
            </div>

            <span className="text-[10px] text-slate-500 font-mono">Live Sync</span>
          </div>

          {/* Users Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-white/5 text-slate-500 font-mono text-[9px] uppercase tracking-wider">
                  <th className="py-3 px-2 font-medium">User Profile / Email</th>
                  <th className="py-3 px-2 font-medium">Platform Package</th>
                  <th className="py-3 px-2 font-medium">Verification State</th>
                  <th className="py-3 px-2 font-medium">Associated IG</th>
                  <th className="py-3 px-2 text-right font-medium">Administrative Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {registeredUsers.map((user) => (
                  <tr key={user.uid} className="hover:bg-white/[2%] transition-all">
                    
                    {/* User profile details */}
                    <td className="py-3.5 px-2">
                      <div className="font-semibold text-white">{user.displayName}</div>
                      <div className="text-slate-400 font-mono text-[10px]">{user.email}</div>
                    </td>

                    {/* Subscription Package Level */}
                    <td className="py-3.5 px-2">
                      <span className={`inline-flex items-center gap-1 font-semibold ${
                        user.subscriptionType === 'Free tier' 
                          ? 'text-slate-400' 
                          : user.subscriptionType === 'Enterprise Omnichannel'
                          ? 'text-cyan-400'
                          : 'text-purple-400'
                      }`}>
                        {user.subscriptionType !== 'Free tier' && <Star className="h-3.5 w-3.5 fill-current" />}
                        <span>{user.subscriptionType}</span>
                      </span>
                      <div className="text-[9px] text-slate-500 font-mono">Registered {new Date(user.joinedAt).toLocaleDateString()}</div>
                    </td>

                    {/* Verified Payments Status */}
                    <td className="py-3.5 px-2">
                      <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[9px] font-mono font-bold tracking-wider uppercase ${
                        user.paymentStatus === 'Active'
                          ? 'bg-emerald-950 text-emerald-400 border border-emerald-800/20'
                          : user.paymentStatus === 'Expired'
                          ? 'bg-rose-950 text-rose-400 border border-rose-800/20'
                          : 'bg-amber-950 text-amber-400 border border-amber-800/20 animate-pulse'
                      }`}>
                        {user.paymentStatus}
                      </span>
                    </td>

                    {/* Connected Instagram handle */}
                    <td className="py-3.5 px-2 font-mono text-xs text-purple-300 font-medium">
                      {user.igConnected ? `@${user.igConnected}` : 'Standby'}
                    </td>

                    {/* Admin Actions column */}
                    <td className="py-3.5 px-2 text-right space-x-1.5 shrink-0">
                      {user.subscriptionType === 'Free tier' ? (
                        <button
                          onClick={() => onToggleUserTier(user.uid, 'Premium AI Booster')}
                          className="rounded bg-purple-950 border border-purple-500/20 hover:bg-purple-900 hover:text-white px-2.5 py-1 text-[10px] font-bold text-purple-400 transition cursor-pointer"
                        >
                          Verify Premium
                        </button>
                      ) : (
                        <button
                          onClick={() => onToggleUserTier(user.uid, 'Free tier')}
                          className="rounded bg-slate-950 border border-white/5 hover:bg-slate-900 px-2.5 py-1 text-[10px] font-medium text-slate-400 transition"
                        >
                          Downgrade
                        </button>
                      )}

                      <button
                        onClick={() => onRemoveUser(user.uid)}
                        title="Remove User Record"
                        className="rounded hover:bg-rose-950/60 p-1 text-slate-500 hover:text-rose-400 transition"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>

        </div>

      </div>

    </div>
  );
};
