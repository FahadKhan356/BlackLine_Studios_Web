import React from 'react';
import { StudioProvider, useStudio } from './context/StudioContext';
import PublicWebsite from './components/PublicWebsite';
import OwnerDashboard from './components/OwnerDashboard';

function StudioShell() {
  const { activeView, setActiveView, toast, queue, appointments } = useStudio();

  return (
    <div className="relative min-h-screen bg-surface text-on-surface">
      {activeView === 'public' ? <PublicWebsite /> : <OwnerDashboard />}

      {/* GLOBAL OPERATIONAL TOAST NOTIFICATION */}
      {toast && (
        <div className="fixed top-24 right-6 z-[60] bg-inverse-surface text-inverse-on-surface px-space-md py-space-sm rounded-xl shadow-2xl flex items-center gap-space-sm border border-primary/40 animate-bounce">
          <span className="material-symbols-outlined text-inverse-primary text-[20px]">
            check_circle
          </span>
          <span className="font-body-sm text-body-sm font-medium">
            {toast.message}
          </span>
        </div>
      )}

      {/* CLIENT PITCH LIVE VIEW SWITCHER PILL */}
      <div className="fixed bottom-5 right-5 z-[55] flex items-center gap-1 p-1.5 rounded-full bg-inverse-surface/95 text-inverse-on-surface shadow-2xl backdrop-blur-md border border-outline/30">
        <button
          type="button"
          onClick={() => {
            setActiveView('public');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className={`px-3 py-1.5 rounded-full font-label-sm text-label-sm uppercase tracking-wider transition-all flex items-center gap-1.5 ${
            activeView === 'public'
              ? 'bg-primary text-on-primary font-bold shadow-sm'
              : 'text-inverse-on-surface/80 hover:text-inverse-on-surface'
          }`}
        >
          <span className="material-symbols-outlined text-[15px]">
            storefront
          </span>
          <span>Public &amp; Booking</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setActiveView('owner');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className={`px-3 py-1.5 rounded-full font-label-sm text-label-sm uppercase tracking-wider transition-all flex items-center gap-1.5 ${
            activeView === 'owner'
              ? 'bg-primary text-on-primary font-bold shadow-sm'
              : 'text-inverse-on-surface/80 hover:text-inverse-on-surface'
          }`}
        >
          <span className="material-symbols-outlined text-[15px]">
            analytics
          </span>
          <span>Owner Suite ({appointments.length} Appts · {queue.length} Queue)</span>
        </button>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <StudioProvider>
      <StudioShell />
    </StudioProvider>
  );
}
