import React, { useState, useEffect } from 'react';
import { House, Role, User } from './types';
import { StorageService } from './services/storageService';
import { Navbar } from './components/Navbar';
import { HouseSearchAndList } from './components/HouseSearchAndList';
import { SmartRecommendationView } from './components/SmartRecommendationView';
import { OwnerDashboard } from './components/OwnerDashboard';
import { TenantDashboard } from './components/TenantDashboard';
import { SpringBootSuite } from './components/SpringBootSuite';
import { HouseDetailModal } from './components/HouseDetailModal';
import { RentalRequestModal } from './components/RentalRequestModal';
import { AuthModal } from './components/AuthModal';
import { CustomizeModal } from './components/CustomizeModal';
import { CheckCircle, ShieldAlert, Sparkles, Building2, UserCheck, SlidersHorizontal } from 'lucide-react';

export default function App() {
  // Initialize storage seeds
  useEffect(() => {
    StorageService.initStorage();
  }, []);

  // Current session user: default to Tenant Priya Verma for instant exploratory experience
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = StorageService.getCurrentUser();
    if (saved) return saved;
    // Default to sample tenant
    const users = StorageService.getUsers();
    return users.find((u) => u.role === 'TENANT') || null;
  });

  const [activeTab, setActiveTab] = useState<'explore' | 'recommend' | 'dashboard' | 'spring'>('explore');
  const [selectedHouse, setSelectedHouse] = useState<House | null>(null);
  const [applyingHouse, setApplyingHouse] = useState<House | null>(null);
  const [authModal, setAuthModal] = useState<{ isOpen: boolean; mode: 'login' | 'register' }>({
    isOpen: false,
    mode: 'login',
  });
  
  // Quick Customize Names & Houses modal state
  const [customizeModal, setCustomizeModal] = useState<{
    isOpen: boolean;
    initialHouse?: House | null;
    initialTab?: 'users' | 'houses';
  }>({
    isOpen: false,
    initialHouse: null,
    initialTab: 'users',
  });

  // Dark mode state
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('smart_rental_dark_mode') === 'true';
    } catch (e) {
      return false;
    }
  });

  const toggleDarkMode = () => {
    setDarkMode(prev => {
      const next = !prev;
      try {
        localStorage.setItem('smart_rental_dark_mode', String(next));
      } catch (e) {}
      return next;
    });
  };

  // Notification banner
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const triggerRefresh = () => {
    setRefreshKey((prev) => prev + 1);
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Switch role handler (Owner <-> Tenant)
  const handleSwitchRole = (newRole: Role) => {
    const users = StorageService.getUsers();
    const targetUser = users.find((u) => u.role === newRole);
    if (targetUser) {
      StorageService.setCurrentUser(targetUser);
      setCurrentUser(targetUser);
      showToast(`Switched active session to ${targetUser.name} (${newRole})`);
      triggerRefresh();
    }
  };

  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user);
    showToast(`Welcome back, ${user.name}!`);
    triggerRefresh();
  };

  const handleLogout = () => {
    StorageService.logout();
    setCurrentUser(null);
    showToast('Signed out successfully.');
    triggerRefresh();
  };

  const handleSelectHouse = (house: House) => {
    setSelectedHouse(house);
  };

  const handleApplyHouse = (house: House) => {
    if (!currentUser) {
      setAuthModal({ isOpen: true, mode: 'login' });
      return;
    }
    if (currentUser.role === 'OWNER') {
      showToast('You are signed in as a House Owner. Please switch to Tenant mode to send rental applications.');
      return;
    }
    setApplyingHouse(house);
  };

  const handleSubmitRentalRequest = (
    house: House,
    moveInDate: string,
    durationMonths: number,
    message: string
  ) => {
    if (!currentUser) return;
    const res = StorageService.createRentalRequest(
      {
        houseId: house.id,
        moveInDate,
        durationMonths,
        message,
      },
      currentUser
    );
    if (res.success) {
      showToast(`Rental request sent to ${house.ownerName} successfully!`);
      setApplyingHouse(null);
      triggerRefresh();
    } else {
      alert(res.message);
    }
  };

  return (
    <div className={`min-h-screen flex flex-col font-sans transition-colors ${darkMode ? 'dark bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      
      {/* Top Navigation */}
      <Navbar
        currentUser={currentUser}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenAuth={(mode) => setAuthModal({ isOpen: true, mode })}
        onLogout={handleLogout}
        onSwitchRole={handleSwitchRole}
        onResetData={triggerRefresh}
        darkMode={darkMode}
        onToggleDarkMode={toggleDarkMode}
        onOpenCustomize={() => setCustomizeModal({ isOpen: true, initialTab: 'users' })}
      />

      {/* Floating Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2.5 text-xs font-semibold animate-in slide-in-from-bottom-2 border border-slate-800">
          <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Quick Role Simulation Bar */}
      <div className="bg-slate-900 border-b border-slate-800 text-white px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between text-xs gap-3">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 text-emerald-400 font-bold">
            <UserCheck className="w-4 h-4" />
            <span>Interactive Multi-Role Simulator:</span>
          </div>
          <span className="text-slate-300 hidden sm:inline">
            Currently acting as{' '}
            <strong className="text-white underline underline-offset-2">
              {currentUser ? `${currentUser.name} (${currentUser.role})` : 'Guest'}
            </strong>
          </span>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-slate-400 text-[11px] font-medium hidden md:inline">Quick Role Toggle:</span>
          <button
            onClick={() => handleSwitchRole('OWNER')}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
              currentUser?.role === 'OWNER'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            Owner ({StorageService.getUsers().find(u => u.role === 'OWNER')?.name || 'Owner'})
          </button>
          <button
            onClick={() => handleSwitchRole('TENANT')}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
              currentUser?.role === 'TENANT'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            Tenant ({StorageService.getUsers().find(u => u.role === 'TENANT')?.name || 'Tenant'})
          </button>
          <button
            onClick={() => setCustomizeModal({ isOpen: true, initialTab: 'users' })}
            className="px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 border border-emerald-500/40 flex items-center gap-1 transition-colors"
            title="Customize user names or house listings"
          >
            <SlidersHorizontal className="w-3 h-3" />
            <span>Customize</span>
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        
        {/* View 1: Explore & Filter Houses */}
        {activeTab === 'explore' && (
          <HouseSearchAndList
            key={`explore-${refreshKey}`}
            houses={StorageService.getHouses()}
            currentUser={currentUser}
            onSelectHouse={handleSelectHouse}
            onApplyHouse={handleApplyHouse}
            onOpenAuth={(mode) => setAuthModal({ isOpen: true, mode })}
          />
        )}

        {/* View 2: Smart House Recommendation Engine */}
        {activeTab === 'recommend' && (
          <SmartRecommendationView
            key={`recommend-${refreshKey}`}
            currentUser={currentUser}
            onSelectHouse={handleSelectHouse}
            onApplyHouse={handleApplyHouse}
            onOpenAuth={(mode) => setAuthModal({ isOpen: true, mode })}
          />
        )}

        {/* View 3: Role-Specific Dashboard */}
        {activeTab === 'dashboard' && (
          <div key={`dashboard-${refreshKey}`}>
            {!currentUser ? (
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-12 text-center max-w-md mx-auto border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 my-8">
                <Building2 className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto" />
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Sign in to Access Dashboard</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  Log in as a House Owner to manage property listings and accept tenant applications, or as a Tenant to track your rental requests.
                </p>
                <div className="flex items-center justify-center gap-3 pt-2">
                  <button
                    onClick={() => setAuthModal({ isOpen: true, mode: 'login' })}
                    className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs"
                  >
                    Sign In
                  </button>
                  <button
                    onClick={() => handleSwitchRole('OWNER')}
                    className="px-4 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl"
                  >
                    Login as Demo Owner
                  </button>
                </div>
              </div>
            ) : currentUser.role === 'OWNER' ? (
              <OwnerDashboard
                currentUser={currentUser}
                onRefreshData={triggerRefresh}
                onSelectHouse={handleSelectHouse}
              />
            ) : (
              <TenantDashboard
                currentUser={currentUser}
                onRefreshData={triggerRefresh}
                onSelectHouse={handleSelectHouse}
                onExploreHouses={() => setActiveTab('explore')}
              />
            )}
          </div>
        )}

        {/* View 4: Spring Boot, JPA, MySQL Suite & Interview Guide */}
        {activeTab === 'spring' && (
          <SpringBootSuite />
        )}

      </main>

      {/* House Detail Modal */}
      {selectedHouse && (
        <HouseDetailModal
          house={selectedHouse}
          currentUser={currentUser}
          onClose={() => setSelectedHouse(null)}
          onOpenRentalRequest={(house) => {
            setSelectedHouse(null);
            handleApplyHouse(house);
          }}
          onOpenAuth={(mode) => setAuthModal({ isOpen: true, mode })}
          onEditHouse={(house) => {
            setSelectedHouse(null);
            setCustomizeModal({
              isOpen: true,
              initialHouse: house,
              initialTab: 'houses',
            });
          }}
        />
      )}

      {/* Customize Names & Houses Modal */}
      {customizeModal.isOpen && (
        <CustomizeModal
          isOpen={customizeModal.isOpen}
          onClose={() => setCustomizeModal({ isOpen: false, initialHouse: null })}
          onDataChanged={() => {
            triggerRefresh();
            setCurrentUser(StorageService.getCurrentUser());
          }}
          initialHouseToEdit={customizeModal.initialHouse}
          initialTab={customizeModal.initialTab}
        />
      )}

      {/* Rental Application Modal */}
      {applyingHouse && currentUser && (
        <RentalRequestModal
          house={applyingHouse}
          tenant={currentUser}
          onClose={() => setApplyingHouse(null)}
          onRequestSubmitted={() => {
            showToast(`Rental request submitted to ${applyingHouse.ownerName}!`);
            setApplyingHouse(null);
            triggerRefresh();
          }}
        />
      )}

      {/* Authentication Modal */}
      {authModal.isOpen && (
        <AuthModal
          initialMode={authModal.mode}
          onClose={() => setAuthModal({ isOpen: false, mode: 'login' })}
          onLoginSuccess={handleLoginSuccess}
        />
      )}

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 mt-12 py-6 px-4 text-center text-xs text-slate-500 space-y-1">
        <p className="font-semibold text-slate-700">
          Smart Rental House Management System • Engineering Project & Placement Portfolio
        </p>
        <p className="text-[11px] text-slate-400">
          Built with React 18, TypeScript, Tailwind CSS, Spring Boot 3.2 REST API, Spring Data JPA, Hibernate ORM & MySQL 8.0
        </p>
      </footer>
    </div>
  );
}
