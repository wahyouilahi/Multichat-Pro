import React, { useState } from 'react';
import { 
  Shield, Lock, Key, Activity, CheckCircle2, 
  AlertTriangle, Filter, Search, Download, Clock
} from 'lucide-react';
import { AuditLog } from '../types';

interface SecurityPageProps {
  auditLogs: AuditLog[];
}

export const SecurityPage: React.FC<SecurityPageProps> = ({ auditLogs = [] }) => {
  const [filterAction, setFilterAction] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const filteredLogs = (auditLogs || []).filter(log => {
    const matchesAction = filterAction === 'ALL' || log.action === filterAction;
    const matchesSearch = log.details.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          log.actor.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          log.ipAddress.includes(searchQuery);
    return matchesAction && matchesSearch;
  });

  return (
    <div className="w-full h-full overflow-y-auto p-4 sm:p-6 md:p-8" id="security-page-container">
      <div className="max-w-7xl mx-auto space-y-8 pb-24">
      
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold mb-1.5">
          <Shield size={14} />
          Enterprise Security & Audit Compliance
        </div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
          Security, Encryption & Audit Trail
        </h1>
        <p className="text-xs text-slate-400">
          Hardware-accelerated AES-256-GCM encryption-at-rest, JWT token authorization guards, and immutable activity logs.
        </p>
      </div>

      {/* Security Status Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        
        {/* Encryption Engine */}
        <div className="bg-slate-900/90 border border-slate-800 p-5 rounded-3xl space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-slate-400 tracking-wider">
              Encryption Engine
            </span>
            <span className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
              <Lock size={16} />
            </span>
          </div>
          <h3 className="text-lg font-bold text-white">AES-256-GCM</h3>
          <p className="text-[11px] text-slate-400">
            Keys are encrypted with authenticated cipher tags and stored with zero plaintext leakage.
          </p>
          <div className="pt-2 flex items-center gap-1.5 text-xs text-emerald-400 font-semibold">
            <CheckCircle2 size={14} />
            <span>Hardware KMS Active</span>
          </div>
        </div>

        {/* Access Token Guard */}
        <div className="bg-slate-900/90 border border-slate-800 p-5 rounded-3xl space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-slate-400 tracking-wider">
              Session & JWT Guard
            </span>
            <span className="p-2 rounded-xl bg-blue-500/10 text-blue-400">
              <Key size={16} />
            </span>
          </div>
          <h3 className="text-lg font-bold text-white">MFA & Bearer Auth</h3>
          <p className="text-[11px] text-slate-400">
            HttpOnly secure cookie refresh rotation and cryptographic JWT payload inspection.
          </p>
          <div className="pt-2 flex items-center gap-1.5 text-xs text-blue-400 font-semibold">
            <CheckCircle2 size={14} />
            <span>Zero Unauthorized Access</span>
          </div>
        </div>

        {/* Rate Limiter */}
        <div className="bg-slate-900/90 border border-slate-800 p-5 rounded-3xl space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-slate-400 tracking-wider">
              API Rate Limiting
            </span>
            <span className="p-2 rounded-xl bg-purple-500/10 text-purple-400">
              <Activity size={16} />
            </span>
          </div>
          <h3 className="text-lg font-bold text-white">DDoS & Spam Guard</h3>
          <p className="text-[11px] text-slate-400">
            Sliding window rate-limiter protects against credential harvesting and webhook spikes.
          </p>
          <div className="pt-2 flex items-center gap-1.5 text-xs text-purple-400 font-semibold">
            <CheckCircle2 size={14} />
            <span>100 req/min Threshold</span>
          </div>
        </div>

      </div>

      {/* Audit Logs Table */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-5 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-bold text-white">System Audit & Compliance Trail</h3>
            <p className="text-xs text-slate-400">Chronological log of logins, outbound messaging, AI queries, and setting modifications</p>
          </div>

          <div className="flex items-center gap-3">
            {/* Filter */}
            <select
              value={filterAction}
              onChange={(e) => setFilterAction(e.target.value)}
              className="bg-slate-950 border border-slate-800 text-xs font-medium text-slate-300 rounded-xl px-3 py-2 outline-none"
            >
              <option value="ALL">All Actions</option>
              <option value="LOGIN">LOGIN</option>
              <option value="CONNECT_INTEGRATION">CONNECT_INTEGRATION</option>
              <option value="SEND_MESSAGE">SEND_MESSAGE</option>
              <option value="AI_REQUEST">AI_REQUEST</option>
              <option value="CHANGE_SETTINGS">CHANGE_SETTINGS</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                <th className="pb-3">Action</th>
                <th className="pb-3">Actor / User</th>
                <th className="pb-3">Event Details</th>
                <th className="pb-3">IP / Gateway</th>
                <th className="pb-3">Timestamp</th>
                <th className="pb-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-sans">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-3.5 font-bold font-mono text-[11px] text-blue-400">
                    {log.action}
                  </td>
                  <td className="py-3.5 text-slate-200 truncate max-w-[150px]">
                    {log.actor}
                  </td>
                  <td className="py-3.5 text-slate-300 max-w-xs truncate">
                    {log.details}
                  </td>
                  <td className="py-3.5 font-mono text-[11px] text-slate-400">
                    {log.ipAddress}
                  </td>
                  <td className="py-3.5 text-slate-400 text-[11px] whitespace-nowrap">
                    {log.timestamp}
                  </td>
                  <td className="py-3.5 text-right">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      <CheckCircle2 size={10} />
                      {log.status}
                    </span>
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
