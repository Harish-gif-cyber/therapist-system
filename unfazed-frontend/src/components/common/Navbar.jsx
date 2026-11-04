import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  Calendar,
  Users,
  FileText,
  BarChart3,
  ExternalLink,
  LogOut,
  Sparkles,
  ChevronDown,
  Copy,
  Check,
  ShieldCheck,
} from 'lucide-react';
import UpgradeModal from './UpgradeModal';

export default function Navbar() {
  const { user, logout, entitlements, switchTier } = useAuth();
  const location = useLocation();
  const [copied, setCopied] = useState(false);
  const [isUpgradeOpen, setIsUpgradeOpen] = useState(false);
  const [tierMenuOpen, setTierMenuOpen] = useState(false);

  const navLinks = [
    { label: 'Overview', path: '/dashboard', icon: BarChart3 },
    { label: 'Clients', path: '/clients', icon: Users },
    { label: 'Schedule', path: '/schedule', icon: Calendar },
    { label: 'Clinical Notes', path: '/notes', icon: FileText },
    { label: 'Analytics', path: '/analytics', icon: BarChart3 },
  ];

  const publicUrl = user ? `${window.location.origin}/${user.slug}` : '';

  const handleCopy = () => {
    navigator.clipboard.writeText(publicUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const currentTier = entitlements?.tier || user?.subscription_tier || 'Starter';

  return (
    <>
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Left: Brand Logo & Navigation */}
            <div className="flex items-center space-x-8">
              <Link to="/dashboard" className="flex items-center space-x-2">
                <span className="w-8 h-8 rounded-lg bg-teal-700 text-white flex items-center justify-center font-black text-lg shadow-sm">
                  U
                </span>
                <span className="font-extrabold text-xl tracking-tight text-slate-900">
                  UNFAZED<span className="text-teal-600">.</span>
                </span>
              </Link>

              <nav className="hidden md:flex space-x-1">
                {navLinks.map((link) => {
                  const Icon = link.icon;
                  const isActive = location.pathname === link.path;
                  return (
                    <Link
                      key={link.path}
                      to={link.path}
                      className={`inline-flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-teal-50 text-teal-800'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                      }`}
                    >
                      <Icon className="w-4 h-4 mr-2" />
                      {link.label}
                    </Link>
                  );
                })}
              </nav>
            </div>

            {/* Right: Branded link pill, Tier switcher & User dropdown */}
            <div className="flex items-center space-x-3">
              {/* Branded Profile Link Pill */}
              {user && (
                <div className="hidden lg:flex items-center bg-slate-100 hover:bg-slate-200/80 rounded-full pl-3 pr-1 py-1 text-xs border border-slate-200 transition-colors">
                  <span className="text-slate-500 mr-1">Link:</span>
                  <span className="font-mono font-semibold text-teal-700 mr-2">/{user.slug}</span>
                  <button
                    onClick={handleCopy}
                    title="Copy Branded Link"
                    className="p-1 rounded-full hover:bg-white text-slate-600 hover:text-slate-900 transition-colors"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                  <a
                    href={`/${user.slug}`}
                    target="_blank"
                    rel="noreferrer"
                    title="Open Public Branded Page"
                    className="p-1 rounded-full hover:bg-white text-slate-600 hover:text-teal-700 transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}

              {/* Entitlement Tier Badge / Quick Switcher */}
              <div className="relative">
                <button
                  onClick={() => setTierMenuOpen(!tierMenuOpen)}
                  className={`inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-xs font-semibold transition-all ${
                    currentTier === 'Practice'
                      ? 'bg-indigo-100 text-indigo-800 border border-indigo-200'
                      : currentTier === 'Pro'
                      ? 'bg-teal-100 text-teal-800 border border-teal-200'
                      : 'bg-amber-100 text-amber-800 border border-amber-200'
                  }`}
                  title="Click to toggle test tiers"
                >
                  <Sparkles className="w-3 h-3" />
                  <span>{currentTier} Plan</span>
                  <ChevronDown className="w-3 h-3 opacity-60" />
                </button>

                {tierMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-xl bg-white shadow-xl ring-1 ring-black ring-opacity-5 py-2 z-50">
                    <div className="px-3 py-1.5 border-b border-slate-100 text-xs font-bold text-slate-400 uppercase tracking-wider">
                      Switch Active Tier (Demo)
                    </div>
                    {['Starter', 'Pro', 'Practice'].map((tierOption) => (
                      <button
                        key={tierOption}
                        onClick={async () => {
                          await switchTier(tierOption);
                          setTierMenuOpen(false);
                        }}
                        className={`w-full text-left px-4 py-2 text-xs flex items-center justify-between hover:bg-slate-50 ${
                          currentTier === tierOption ? 'font-bold text-teal-700 bg-teal-50/50' : 'text-slate-700'
                        }`}
                      >
                        <span>{tierOption} Plan</span>
                        {currentTier === tierOption && <Check className="w-3.5 h-3.5 text-teal-600" />}
                      </button>
                    ))}
                    <div className="pt-2 border-t border-slate-100 px-3">
                      <button
                        onClick={() => {
                          setTierMenuOpen(false);
                          setIsUpgradeOpen(true);
                        }}
                        className="text-xs text-teal-700 hover:text-teal-900 font-semibold flex items-center space-x-1"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>Compare Plan Capabilities</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Therapist Profile & Logout */}
              {user && (
                <div className="flex items-center space-x-3 border-l border-slate-200 pl-3">
                  <img
                    src={user.avatar || 'https://images.unsplash.com/photo-1594824813637-c737976e1966?w=100'}
                    alt={user.name}
                    className="w-8 h-8 rounded-full object-cover border border-slate-200"
                  />
                  <span className="hidden sm:inline-block text-xs font-semibold text-slate-700 max-w-[120px] truncate">
                    {user.name}
                  </span>
                  <button
                    onClick={logout}
                    title="Logout"
                    className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-slate-100 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <UpgradeModal isOpen={isUpgradeOpen} onClose={() => setIsUpgradeOpen(false)} />
    </>
  );
}
