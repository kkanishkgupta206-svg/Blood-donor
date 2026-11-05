import React, { useState } from 'react';
import { 
  Droplet, 
  Search, 
  UserPlus, 
  LayoutDashboard, 
  ShieldCheck, 
  Moon, 
  Sun, 
  Menu, 
  X,
  HeartHandshake,
  Building2,
  LogOut,
  MapPin,
  User as UserIcon
} from 'lucide-react';
import { UserAuth, UserLocation } from '../types';

interface NavbarProps {
  activeTab: 'search' | 'nearby' | 'compatibility' | 'how-it-works' | 'register' | 'dashboard' | 'admin';
  setActiveTab: (tab: 'search' | 'nearby' | 'compatibility' | 'how-it-works' | 'register' | 'dashboard' | 'admin') => void;
  isDark: boolean;
  setIsDark: (dark: boolean) => void;
  pendingRequestCount: number;
  onOpenPrivacy: () => void;
  userAuth: UserAuth | null;
  userLocation: UserLocation | null;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  isDark,
  setIsDark,
  pendingRequestCount,
  onOpenPrivacy,
  userAuth,
  userLocation,
  onLogout,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isAdmin = !!userAuth?.isAdmin;

  const navLinks = [
    { id: 'search', label: 'Find Donors', icon: Search },
    { id: 'nearby', label: 'Nearby Facilities', icon: Building2 },
    { id: 'compatibility', label: 'Compatibility', icon: Droplet },
    { id: 'how-it-works', label: 'How It Works', icon: HeartHandshake },
    { id: 'register', label: 'Register as Donor', icon: UserPlus },
    { id: 'dashboard', label: 'Donor Portal', icon: LayoutDashboard, badge: pendingRequestCount > 0 ? pendingRequestCount : null },
    ...(isAdmin ? [{ id: 'admin' as const, label: 'Admin Operations', icon: ShieldCheck, badge: 'OPS' }] : []),
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/90 dark:bg-[#1B2340]/90 backdrop-blur-xl border-b border-stone-200/80 dark:border-white/10 transition-colors shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3">
          
          {/* Brand Wordmark (Zone 1) with polished ruby-to-coral logo */}
          <button 
            onClick={() => setActiveTab('search')} 
            className="flex items-center gap-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B3202F] rounded-xl p-1 group shrink-0 cursor-pointer"
            aria-label="Blood Donor Finder Home"
          >
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#961924] via-[#B3202F] to-[#FF6B6B] flex items-center justify-center text-white shadow-md shadow-rose-900/30 group-hover:scale-105 transition-all">
              <Droplet className="w-5 h-5 fill-white" />
            </div>
            <div>
              <span className="text-base sm:text-lg font-bold tracking-tight text-stone-900 dark:text-white flex items-center gap-1.5 font-serif-heading">
                Blood Donor Finder
              </span>
              <span className="text-[10px] font-semibold text-[#B3202F] dark:text-rose-400 block -mt-1 tracking-wide">
                Punjab Network · SDG 3
              </span>
            </div>
          </button>

          {/* Desktop Nav Links (Zone 2) */}
          <nav className="hidden lg:flex items-center gap-1 text-xs xl:text-sm font-medium">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = activeTab === link.id;
              const isSpecialAdmin = link.id === 'admin';
              return (
                <button
                  key={link.id}
                  onClick={() => setActiveTab(link.id as any)}
                  className={`px-3 py-1.5 rounded-xl transition-all flex items-center gap-1.5 relative whitespace-nowrap cursor-pointer ${
                    isActive 
                      ? 'text-[#B3202F] dark:text-rose-400 bg-rose-50/90 dark:bg-rose-950/60 font-bold shadow-xs' 
                      : isSpecialAdmin
                      ? 'text-rose-700 dark:text-rose-300 font-semibold bg-rose-50/60 dark:bg-rose-950/30 hover:bg-rose-100 dark:hover:bg-rose-900/40'
                      : 'text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white hover:bg-stone-100/80 dark:hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{link.label}</span>
                  {link.badge !== null && link.badge !== undefined && (
                    <span className={`ml-1 px-1.5 py-0.2 text-[10px] font-bold rounded-full ${
                      isSpecialAdmin ? 'bg-stone-900 text-rose-300 border border-rose-500/30' : 'bg-gradient-to-r from-[#B3202F] to-[#FF6B6B] text-white shadow-xs'
                    }`}>
                      {link.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Action Zone (Zone 3) */}
          <div className="flex items-center gap-2 shrink-0">
            
            {/* Admin Portal Quick Switcher / Access (Admin Only) */}
            {isAdmin && (
              <button
                type="button"
                onClick={() => setActiveTab(activeTab === 'admin' ? 'search' : 'admin')}
                className={`px-2.5 py-1.5 text-xs font-bold rounded-xl border flex items-center gap-1.5 transition-all cursor-pointer ${
                  activeTab === 'admin'
                    ? 'bg-gradient-to-r from-[#B3202F] to-[#FF6B6B] text-white border-transparent shadow-md'
                    : 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-900 hover:bg-rose-100'
                }`}
                title="Toggle Admin Operations Portal"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{activeTab === 'admin' ? 'Admin Active' : 'Admin Portal'}</span>
              </button>
            )}

            {/* User Location Chip */}
            {userLocation && (
              <div 
                className="hidden xl:flex items-center gap-1 text-[11px] font-bold text-stone-600 dark:text-stone-300 bg-stone-100 dark:bg-[#151C33] px-2.5 py-1 rounded-xl border border-stone-200 dark:border-[#283256] max-w-[150px] truncate shadow-xs"
                title={`Saved location: ${userLocation.area}, ${userLocation.city}`}
              >
                <MapPin className="w-3 h-3 text-[#B3202F] shrink-0" />
                <span className="truncate">{userLocation.city}</span>
              </div>
            )}

            {/* Privacy Policy */}
            <button
              onClick={onOpenPrivacy}
              title="Privacy Policy & Medical Standards"
              className="p-1.5 text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-white rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
              aria-label="Privacy Policy"
            >
              <ShieldCheck className="w-4 h-4" />
            </button>

            {/* Dark Mode Toggle */}
            <button
              onClick={() => setIsDark(!isDark)}
              className="p-1.5 text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-white rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
              aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Log Out Button */}
            {userAuth && (
              <button
                onClick={onLogout}
                title={`Logged in as ${userAuth.email}. Click to log out.`}
                className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-stone-600 dark:text-stone-300 hover:text-[#B3202F] dark:hover:text-rose-400 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors cursor-pointer"
                aria-label="Log out"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Log out</span>
              </button>
            )}

            {/* Mobile menu trigger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-1.5 text-stone-600 dark:text-stone-300 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 px-4 pt-3 pb-5 space-y-2">
          {userAuth && (
            <div className="p-2.5 mb-2 rounded-xl bg-stone-50 dark:bg-stone-800 text-xs text-stone-600 dark:text-stone-300 flex items-center justify-between">
              <div className="flex items-center gap-2 truncate">
                <UserIcon className="w-4 h-4 text-[#B3202F] shrink-0" />
                <span className="truncate">{userAuth.name || userAuth.email}</span>
              </div>
              <button
                onClick={() => { setMobileMenuOpen(false); onLogout(); }}
                className="text-xs font-bold text-[#B3202F] flex items-center gap-1"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Log out</span>
              </button>
            </div>
          )}

          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = activeTab === link.id;
            return (
              <button
                key={link.id}
                onClick={() => {
                  setActiveTab(link.id as any);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive 
                    ? 'bg-rose-50 text-[#B3202F] dark:bg-rose-950/40 dark:text-rose-400 font-bold' 
                    : 'text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-4 h-4" />
                  <span>{link.label}</span>
                </div>
                {link.badge !== null && link.badge !== undefined && (
                  <span className="px-2 py-0.5 text-xs font-bold bg-[#B3202F] text-white rounded-full">
                    {link.badge}
                  </span>
                )}
              </button>
            );
          })}

        </div>
      )}
    </header>
  );
};
