import React, { useState } from 'react';
import { User, Role } from '../types';
import { StorageService } from '../services/storageService';
import { 
  Home, 
  Sparkles, 
  LayoutDashboard, 
  FileCode2, 
  RotateCcw, 
  UserCheck, 
  LogIn, 
  LogOut, 
  Building2, 
  ShieldCheck,
  ChevronDown,
  Moon,
  Sun,
  Menu,
  X,
  SlidersHorizontal
} from 'lucide-react';

export type ActiveTab = 'explore' | 'recommend' | 'dashboard' | 'spring';

interface NavbarProps {
  currentUser: User | null;
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onLogout: () => void;
  onSwitchRole: (role: Role) => void;
  onResetData?: () => void;
  darkMode?: boolean;
  onToggleDarkMode?: () => void;
  onOpenCustomize?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentUser,
  activeTab,
  onSelectTab,
  onOpenAuth,
  onLogout,
  onSwitchRole,
  onResetData,
  darkMode = false,
  onToggleDarkMode,
  onOpenCustomize,
}) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const users = StorageService.getUsers();
  const ownerUser = users.find(u => u.role === 'OWNER') || users[0];
  const tenantUser = users.find(u => u.role === 'TENANT') || users[1];

  const handleReset = () => {
    if (window.confirm('Reset all properties and rental applications to default database state?')) {
      StorageService.resetToSampleData();
      if (onResetData) onResetData();
      setDropdownOpen(false);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800 shadow-xs transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Brand */}
          <div 
            onClick={() => { onSelectTab('explore'); setMobileMenuOpen(false); }}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-md shadow-emerald-500/20 group-hover:scale-105 transition-transform">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-lg text-slate-900 dark:text-white tracking-tight">SmartRental</span>
                <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                  Full-Stack Suite
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 -mt-0.5 font-medium hidden sm:block">House Management & Recommendation Engine</p>
            </div>
          </div>

          {/* Desktop Navigation Tabs */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-100/90 dark:bg-slate-800/80 p-1 rounded-xl border border-slate-200/80 dark:border-slate-700/80 text-sm font-medium">
            <button
              onClick={() => onSelectTab('explore')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg transition-all ${
                activeTab === 'explore'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs font-semibold'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/50 dark:hover:bg-slate-700/50'
              }`}
            >
              <Home className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Explore Houses</span>
            </button>

            <button
              onClick={() => onSelectTab('recommend')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg transition-all ${
                activeTab === 'recommend'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs font-semibold'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/50 dark:hover:bg-slate-700/50'
              }`}
            >
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>Smart Recommender</span>
            </button>

            <button
              onClick={() => onSelectTab('dashboard')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg transition-all ${
                activeTab === 'dashboard'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs font-semibold'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/50 dark:hover:bg-slate-700/50'
              }`}
            >
              <LayoutDashboard className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <span>
                {currentUser?.role === 'OWNER' ? 'Owner Dashboard' : 'Tenant Dashboard'}
              </span>
            </button>

            <button
              onClick={() => onSelectTab('spring')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg transition-all ${
                activeTab === 'spring'
                  ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-xs font-semibold'
                  : 'text-emerald-700 dark:text-emerald-400 hover:text-emerald-900 dark:hover:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 font-semibold'
              }`}
            >
              <FileCode2 className="w-4 h-4" />
              <span>Spring Boot & SQL Hub</span>
            </button>
          </nav>

          {/* User Controls & Theme Toggle */}
          <div className="flex items-center gap-2.5">
            
            {/* Dark / Light Mode Toggle Button */}
            {onToggleDarkMode && (
              <button
                onClick={onToggleDarkMode}
                className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                title={darkMode ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
                aria-label="Toggle Theme"
              >
                {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
              </button>
            )}

            {/* Quick Customize Button */}
            {onOpenCustomize && (
              <button
                onClick={onOpenCustomize}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-emerald-500/30 bg-emerald-50/70 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 font-bold text-xs transition-all shadow-xs"
                title="Customize Owner/Tenant names and house properties"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span className="hidden sm:inline">Customize</span>
              </button>
            )}

            {/* Quick Demo Switcher Pill */}
            <div className="hidden lg:flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs">
              <span className="px-2 text-slate-500 dark:text-slate-400 font-medium">Role:</span>
              <button
                onClick={() => onSwitchRole('OWNER')}
                className={`px-2.5 py-1 rounded-md transition-colors font-medium flex items-center gap-1 ${
                  currentUser?.role === 'OWNER'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                Owner
              </button>
              <button
                onClick={() => onSwitchRole('TENANT')}
                className={`px-2.5 py-1 rounded-md transition-colors font-medium flex items-center gap-1 ${
                  currentUser?.role === 'TENANT'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                <UserCheck className="w-3.5 h-3.5" />
                Tenant
              </button>
            </div>

            {currentUser ? (
              <div className="relative">
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-2 p-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                >
                  <img
                    src={currentUser.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'}
                    alt={currentUser.name}
                    className="w-8 h-8 rounded-lg object-cover border border-slate-200 dark:border-slate-700"
                  />
                  <div className="text-left hidden sm:block">
                    <p className="text-xs font-bold text-slate-900 dark:text-white leading-tight">{currentUser.name}</p>
                    <span className={`inline-block text-[10px] font-bold px-1.5 py-0.2 rounded ${
                      currentUser.role === 'OWNER'
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                        : 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300'
                    }`}>
                      {currentUser.role}
                    </span>
                  </div>
                  <ChevronDown className="w-4 h-4 text-slate-400" />
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 py-2 z-50 animate-in fade-in slide-in-from-top-2">
                    <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-800">
                      <p className="text-xs text-slate-400 font-medium">Signed in as</p>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{currentUser.name}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{currentUser.email}</p>
                    </div>

                    <div className="py-1">
                      <p className="px-4 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Switch Persona</p>
                      <button
                        onClick={() => { onSwitchRole('OWNER'); setDropdownOpen(false); }}
                        className="w-full text-left px-4 py-1.5 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-between"
                      >
                        <span>Rajesh Sharma (Owner)</span>
                        {currentUser.role === 'OWNER' && <span className="text-emerald-600 font-bold">✓</span>}
                      </button>
                      <button
                        onClick={() => { onSwitchRole('TENANT'); setDropdownOpen(false); }}
                        className="w-full text-left px-4 py-1.5 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-between"
                      >
                        <span>Priya Verma (Tenant)</span>
                        {currentUser.role === 'TENANT' && <span className="text-indigo-600 font-bold">✓</span>}
                      </button>
                    </div>

                    <div className="border-t border-slate-100 dark:border-slate-800 pt-1">
                      {onOpenCustomize && (
                        <button
                          onClick={() => { onOpenCustomize(); setDropdownOpen(false); }}
                          className="w-full text-left px-4 py-2 text-xs text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 flex items-center gap-2 font-bold"
                        >
                          <SlidersHorizontal className="w-3.5 h-3.5" />
                          Customize Names & Houses
                        </button>
                      )}
                      <button
                        onClick={handleReset}
                        className="w-full text-left px-4 py-2 text-xs text-amber-700 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/40 flex items-center gap-2 font-medium"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Reset to Sample Database
                      </button>
                      <button
                        onClick={() => { onLogout(); setDropdownOpen(false); }}
                        className="w-full text-left px-4 py-2 text-xs text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center gap-2 font-medium"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onOpenAuth('login')}
                  className="px-3.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors flex items-center gap-1.5"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Sign In</span>
                </button>
                <button
                  onClick={() => onOpenAuth('register')}
                  className="px-3.5 py-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-xs transition-colors hidden sm:block"
                >
                  Register
                </button>
              </div>
            )}

            {/* Mobile menu toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 md:hidden rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden py-3 border-t border-slate-100 dark:border-slate-800 space-y-1 animate-in fade-in">
            <button
              onClick={() => { onSelectTab('explore'); setMobileMenuOpen(false); }}
              className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium ${
                activeTab === 'explore' ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-bold' : 'text-slate-700 dark:text-slate-300'
              }`}
            >
              <Home className="w-4 h-4 text-emerald-600" />
              <span>Explore Houses</span>
            </button>

            <button
              onClick={() => { onSelectTab('recommend'); setMobileMenuOpen(false); }}
              className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium ${
                activeTab === 'recommend' ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-bold' : 'text-slate-700 dark:text-slate-300'
              }`}
            >
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>Smart Recommender</span>
            </button>

            <button
              onClick={() => { onSelectTab('dashboard'); setMobileMenuOpen(false); }}
              className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium ${
                activeTab === 'dashboard' ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-bold' : 'text-slate-700 dark:text-slate-300'
              }`}
            >
              <LayoutDashboard className="w-4 h-4 text-indigo-600" />
              <span>{currentUser?.role === 'OWNER' ? 'Owner Dashboard' : 'Tenant Dashboard'}</span>
            </button>

            <button
              onClick={() => { onSelectTab('spring'); setMobileMenuOpen(false); }}
              className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium ${
                activeTab === 'spring' ? 'bg-emerald-600 text-white font-bold' : 'text-emerald-700 dark:text-emerald-400'
              }`}
            >
              <FileCode2 className="w-4 h-4" />
              <span>Spring Boot & SQL Hub</span>
            </button>

            {onOpenCustomize && (
              <button
                onClick={() => { onOpenCustomize(); setMobileMenuOpen(false); }}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50/60 dark:bg-emerald-950/40"
              >
                <SlidersHorizontal className="w-4 h-4 text-emerald-600" />
                <span>Customize Names & Houses</span>
              </button>
            )}
          </div>
        )}
      </div>
    </header>
  );
};
