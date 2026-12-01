import React, { useState } from 'react';
import { ASSETS } from '../data/studioData';
import { useStudio } from '../context/StudioContext';

export default function OwnerDashboard() {
  const {
    setActiveView,
    queue,
    addWalkIn,
    updateQueueItemStatus,
    removeQueueItem,
    appointments,
    markAppointmentCheckedIn,
    addAppointment,
    chairs,
    toggleChairStatus,
    adminCatalog,
    updateCatalogItem,
    addCatalogService,
    revenue,
    recordPayment,
    showNotification,
  } = useStudio();

  // Active workspace tab: 'overview' | 'schedule' | 'chairs' | 'services'
  const [activeTab, setActiveTab] = useState('overview');
  const [shopOpen, setShopOpen] = useState(true);

  // Express Walk-In Modal State
  const [walkinModalOpen, setWalkinModalOpen] = useState(false);
  const [walkinName, setWalkinName] = useState('');
  const [walkinPhone, setWalkinPhone] = useState('');
  const [walkinService, setWalkinService] = useState('Skin Fade ($35 · 45m)');
  const [walkinBarber, setWalkinBarber] = useState('First Available');

  // Schedule filters & search
  const [barberFilter, setBarberFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Payment Modal State
  const [paymentModal, setPaymentModal] = useState({
    open: false,
    clientName: 'Devon Vance',
    serviceName: 'Skin Fade',
    basePrice: 35,
    method: 'Card',
    tip: 7,
    discount: 0,
  });

  // New Appointment Modal State
  const [apptModalOpen, setApptModalOpen] = useState(false);
  const [newApptName, setNewApptName] = useState('');
  const [newApptPhone, setNewApptPhone] = useState('');
  const [newApptTime, setNewApptTime] = useState('14:30');
  const [newApptBarber, setNewApptBarber] = useState('Marcus');
  const [newApptService, setNewApptService] = useState('Skin Fade ($35)');

  // Customer History Modal State
  const [historyModal, setHistoryModal] = useState({
    open: false,
    clientName: 'Carlos Gutierrez',
    phone: '+1 (210) 555-8392',
    barber: 'Marcus Hayes',
  });

  // SMS Modal State
  const [smsModal, setSmsModal] = useState({
    open: false,
    clientName: 'Carlos Gutierrez',
    phone: '+1 (210) 555-8392',
    barber: 'Marcus Hayes',
    time: '11:00 AM',
    body: 'Hey Carlos! Your chair with Marcus at BlackLine Studios (1214 Babcock) is set for 11:00 AM. Reply 1 to confirm or call 210-438-5973.',
    includeReview: true,
  });

  // Add New Service Modal State
  const [addServiceModalOpen, setAddServiceModalOpen] = useState(false);
  const [newServiceName, setNewServiceName] = useState('');
  const [newServiceDesc, setNewServiceDesc] = useState(
    'Precision shear & razor work with hot aromatic steam towel.'
  );
  const [newServicePrice, setNewServicePrice] = useState(35);
  const [newServiceDuration, setNewServiceDuration] = useState(45);

  // Buffer Rules Config Modal State
  const [rulesModalOpen, setRulesModalOpen] = useState(false);
  const [bufferMins, setBufferMins] = useState(10);
  const [doubleBookingShield, setDoubleBookingShield] = useState(true);

  // Computed KPI values
  const confirmedCount = appointments.filter((a) => a.status === 'Confirmed').length;
  const checkedInCount = appointments.filter((a) => a.status === 'Checked In').length;
  const totalApptsCount = appointments.length;

  const totalRevenue = revenue.cash + revenue.card;
  const targetPct = Math.min(100, Math.round((totalRevenue / revenue.target) * 100));
  const weeklyGross = 2405 + totalRevenue;

  const filteredAppointments = appointments.filter((row) => {
    const matchBarber = barberFilter === 'all' || row.barber === barberFilter;
    const matchStatus = statusFilter === 'all' || row.status === statusFilter;
    const matchSearch =
      !searchQuery.trim() ||
      row.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      row.service.toLowerCase().includes(searchQuery.toLowerCase());
    return matchBarber && matchStatus && matchSearch;
  });

  const handleWalkInSubmit = (e) => {
    e.preventDefault();
    if (!walkinName.trim()) return;
    addWalkIn({
      name: walkinName.trim(),
      phone: walkinPhone.trim(),
      service: walkinService.split(' (')[0],
      barber: walkinBarber,
    });
    setWalkinName('');
    setWalkinPhone('');
    setWalkinModalOpen(false);
  };

  const openPaymentModal = (clientName, serviceName, basePrice) => {
    setPaymentModal({
      open: true,
      clientName,
      serviceName,
      basePrice: Number(basePrice) || 35,
      method: 'Card',
      tip: 7,
      discount: 0,
    });
  };

  const handlePaymentSubmit = (e) => {
    e.preventDefault();
    const total = Math.max(
      0,
      paymentModal.basePrice +
        (Number(paymentModal.tip) || 0) -
        (Number(paymentModal.discount) || 0)
    );
    recordPayment({
      clientName: paymentModal.clientName,
      totalAmount: total,
      method: paymentModal.method,
    });
    setPaymentModal((prev) => ({ ...prev, open: false }));
  };

  const handleNewApptSubmit = (e) => {
    e.preventDefault();
    if (!newApptName.trim()) return;
    const priceMatch = newApptService.match(/\$(\d+)/);
    const parsedPrice = priceMatch ? Number(priceMatch[1]) : 35;
    addAppointment({
      clientName: newApptName.trim(),
      phone: newApptPhone.trim(),
      time: newApptTime,
      barber: newApptBarber,
      service: newApptService,
      price: parsedPrice,
    });
    setNewApptName('');
    setNewApptPhone('');
    setApptModalOpen(false);
  };

  const openCustomerHistoryModal = (clientName, phone, barber) => {
    setHistoryModal({
      open: true,
      clientName,
      phone: phone || '+1 (210) 555-8392',
      barber: barber || 'Marcus Hayes',
    });
  };

  const openSmsModal = (clientName, phone, barber, time) => {
    const firstName = clientName.split(' ')[0];
    const barberFirst = (barber || 'Marcus').split(' ')[0];
    setSmsModal({
      open: true,
      clientName,
      phone: phone || '+1 (210) 555-8392',
      barber: barber || 'Marcus Hayes',
      time: time || '11:00 AM',
      body: `Hey ${firstName}! Your chair with ${barberFirst} at BlackLine Studios (1214 Babcock) is set for ${
        time || '11:00 AM'
      }. Reply 1 to confirm or call 210-438-5973.`,
      includeReview: true,
    });
  };

  const applySmsTemplate = (tplKey) => {
    const firstName = smsModal.clientName.split(' ')[0];
    const barberFirst = smsModal.barber.split(' ')[0];
    if (tplKey === 'reminder') {
      setSmsModal((prev) => ({
        ...prev,
        body: `Hey ${firstName}! Reminder: Your chair with ${barberFirst} at BlackLine Studios (1214 Babcock) is in 1 hour (${prev.time}). Reply 1 to confirm.`,
      }));
    } else if (tplKey === 'chair_ready') {
      setSmsModal((prev) => ({
        ...prev,
        body: `BlackLine Studios: Hey ${firstName}, ${barberFirst}'s chair is sanitized and ready for you now! Head up to Station 1 when you're ready.`,
      }));
    } else if (tplKey === 'rebook') {
      setSmsModal((prev) => ({
        ...prev,
        body: `Thanks for visiting BlackLine Studios, ${firstName}! Lock in your next fresh fade with ${barberFirst} in 2 weeks: blacklinestudios.com/book`,
      }));
    }
  };

  const handleSendSms = (e) => {
    e.preventDefault();
    showNotification(
      `SMS dispatched via Twilio Desk to ${smsModal.clientName} (${smsModal.phone}).`
    );
    setSmsModal((prev) => ({ ...prev, open: false }));
  };

  const handleAddServiceSubmit = (e) => {
    e.preventDefault();
    if (!newServiceName.trim()) return;
    addCatalogService({
      name: newServiceName.trim(),
      description: newServiceDesc.trim(),
      price: newServicePrice,
      duration: newServiceDuration,
    });
    setNewServiceName('');
    setAddServiceModalOpen(false);
  };

  const paymentTotal = Math.max(
    0,
    paymentModal.basePrice +
      (Number(paymentModal.tip) || 0) -
      (Number(paymentModal.discount) || 0)
  );

  const navItems = [
    {
      id: 'overview',
      label: 'Floor Overview',
      icon: 'space_dashboard',
      badge: queue.length > 0 ? `${queue.length}` : null,
    },
    {
      id: 'schedule',
      label: 'Schedule & Bookings',
      icon: 'calendar_today',
      badge: `${totalApptsCount}`,
    },
    {
      id: 'chairs',
      label: 'Barbers & Revenue',
      icon: 'badge',
      badge: null,
    },
    {
      id: 'services',
      label: 'Services & Rules',
      icon: 'content_cut',
      badge: null,
    },
  ];

  const pageMeta = {
    overview: {
      title: 'Floor Operations',
      subtitle: 'Live waiting lounge, active chairs, and today’s schedule at 1214 Babcock.',
    },
    schedule: {
      title: 'Schedule & Bookings',
      subtitle: 'Filter appointments, check patrons in, send SMS reminders, and view client history.',
    },
    chairs: {
      title: 'Barbers & Revenue',
      subtitle: 'Chair availability, shift status, and weekly revenue pacing.',
    },
    services: {
      title: 'Services & Studio Rules',
      subtitle: 'Update menu pricing, cut durations, and booking buffer protection.',
    },
  }[activeTab];

  return (
    <div className="bg-surface font-body-md text-on-surface min-h-screen">
      {/* FIXED LEFT SIDEBAR */}
      <aside className="fixed left-0 top-0 h-full w-64 bg-surface-container-lowest border-r border-outline-variant/35 z-50 hidden md:flex flex-col justify-between p-5">
        <div className="flex flex-col gap-7">
          {/* Brand */}
          <div className="flex items-center gap-3 px-1">
            <img
              alt="BlackLine Studios Logo"
              className="h-10 w-10 rounded-lg object-cover shadow-sm ring-1 ring-outline-variant/40 bg-black"
              src={ASSETS.logo}
            />
            <div className="flex flex-col">
              <span className="font-headline-sm text-body-lg uppercase tracking-tight text-on-surface font-bold leading-tight">
                BlackLine
              </span>
              <span className="font-label-sm text-label-sm text-primary tracking-widest uppercase">
                Owner Suite
              </span>
            </div>
          </div>

          {/* Focused Navigation */}
          <nav className="flex flex-col gap-1.5">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded-lg font-headline-sm text-body-sm transition-all text-left ${
                    isActive
                      ? 'bg-on-secondary-fixed text-on-secondary font-semibold shadow-sm'
                      : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <span
                      className={`material-symbols-outlined text-[20px] ${
                        isActive ? 'text-inverse-primary' : 'text-on-surface-variant'
                      }`}
                    >
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                  </span>
                  {item.badge && (
                    <span
                      className={`px-2 py-0.5 rounded-full font-label-sm text-[10px] font-bold ${
                        isActive
                          ? 'bg-primary text-on-primary'
                          : 'bg-surface-container-high text-on-surface-variant'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="flex flex-col gap-3 pt-4 border-t border-outline-variant/30">
          <button
            type="button"
            onClick={() => setActiveView('public')}
            className="flex items-center justify-between px-3.5 py-2.5 rounded-lg bg-surface-container-low text-on-surface hover:bg-surface-container transition-colors"
          >
            <span className="font-headline-sm text-body-sm font-medium">
              Public Website
            </span>
            <span className="material-symbols-outlined text-[18px]">
              arrow_forward
            </span>
          </button>

          <div className="flex items-center gap-3 px-1 pt-1">
            <img
              alt="Profile"
              className="w-9 h-9 rounded-full object-cover ring-1 ring-outline-variant/50"
              src={ASSETS.adminAvatar}
            />
            <div className="flex flex-col min-w-0">
              <span className="font-headline-sm text-body-sm font-semibold text-on-surface truncate">
                Marcus Hayes
              </span>
              <span className="font-label-sm text-label-sm text-on-surface-variant">
                Studio Owner
              </span>
            </div>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT SHELL */}
      <div className="md:pl-64">
        {/* CLEAN TOP BAR */}
        <header className="sticky top-0 h-16 bg-surface/95 backdrop-blur-md border-b border-outline-variant/30 z-40 flex items-center justify-between px-5 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setActiveView('public')}
              className="md:hidden px-2.5 py-1 rounded-lg bg-surface-container-high text-on-surface font-label-sm uppercase"
            >
              ← Site
            </button>
            <span className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant">
              1214 Babcock Rd · Today, Oct 24
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setShopOpen((prev) => !prev);
                showNotification(
                  `Shop status switched to ${!shopOpen ? 'OPEN' : 'PAUSED'}.`
                );
              }}
              className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface-container-lowest border border-outline-variant/40 hover:border-primary/50 transition-colors"
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  shopOpen ? 'bg-primary animate-pulse' : 'bg-error'
                }`}
              ></span>
              <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface font-semibold">
                {shopOpen ? 'Open' : 'Paused'}
              </span>
            </button>

            <a
              className="hidden sm:flex items-center gap-1.5 text-on-surface-variant hover:text-on-surface font-label-md text-label-md"
              href="tel:2104385973"
            >
              <span className="material-symbols-outlined text-[17px] text-primary">
                phone
              </span>
              <span>210-438-5973</span>
            </a>
          </div>
        </header>

        {/* MOBILE TAB STRIP */}
        <div className="md:hidden flex items-center gap-1.5 overflow-x-auto px-4 py-2.5 bg-surface-container-lowest border-b border-outline-variant/30">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`px-3 py-1.5 rounded-lg font-label-sm uppercase whitespace-nowrap ${
                activeTab === item.id
                  ? 'bg-on-secondary-fixed text-on-secondary font-bold'
                  : 'bg-surface-container-low text-on-surface-variant'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* WORKSPACE CANVAS */}
        <main className="max-w-[1260px] mx-auto px-5 lg:px-8 py-6 pb-24 flex flex-col gap-6">
          {/* CLEAN PAGE HEADER + ONLY 2 PRIMARY ACTIONS */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h1 className="font-headline-lg text-[28px] leading-tight text-on-surface font-semibold tracking-tight">
                {pageMeta.title}
              </h1>
              <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                {pageMeta.subtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setWalkinModalOpen(true)}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-primary text-on-primary font-headline-sm text-body-sm font-semibold hover:bg-primary-container transition-colors shadow-sm"
              >
                <span className="material-symbols-outlined text-[18px]">
                  person_add
                </span>
                <span>Add Walk-In</span>
              </button>

              <button
                type="button"
                onClick={() => setApptModalOpen(true)}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-on-secondary-fixed text-on-secondary font-headline-sm text-body-sm font-semibold hover:bg-inverse-surface transition-colors shadow-sm"
              >
                <span className="material-symbols-outlined text-[18px]">
                  calendar_add_on
                </span>
                <span>New Booking</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  openPaymentModal('Walk-in Patron', 'Skin Fade & Beard', 40)
                }
                className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-surface-container-lowest border border-outline-variant/50 text-on-surface font-headline-sm text-body-sm font-medium hover:bg-surface-container-low transition-colors"
              >
                <span className="material-symbols-outlined text-[18px] text-primary">
                  payments
                </span>
                <span>Log Pay</span>
              </button>
            </div>
          </div>

          {/* ========================================================== */}
          {/* VIEW 1: FLOOR OVERVIEW (CALM, UNCLUTTERED COMMAND CENTER)  */}
          {/* ========================================================== */}
          {activeTab === 'overview' && (
            <>
              {/* 4 Clean KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="p-5 bg-surface-container-lowest rounded-xl border border-outline-variant/35 flex flex-col justify-between gap-3">
                  <div className="flex items-center justify-between">
                    <span className="font-label-sm uppercase tracking-wider text-on-surface-variant">
                      Today&apos;s Bookings
                    </span>
                    <span className="material-symbols-outlined text-primary text-[20px]">
                      calendar_today
                    </span>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="font-headline-lg text-[32px] font-bold text-on-surface leading-none">
                      {totalApptsCount + 9}
                    </span>
                    <span className="font-body-sm text-on-surface-variant">
                      total
                    </span>
                  </div>
                  <span className="font-label-sm text-on-surface-variant">
                    {confirmedCount + 7} confirmed · {checkedInCount + 1} in chair
                  </span>
                </div>

                <div className="p-5 bg-surface-container-lowest rounded-xl border border-outline-variant/35 flex flex-col justify-between gap-3">
                  <div className="flex items-center justify-between">
                    <span className="font-label-sm uppercase tracking-wider text-on-surface-variant">
                      Waiting Lounge
                    </span>
                    <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="font-headline-lg text-[32px] font-bold text-on-surface leading-none">
                      {queue.length}
                    </span>
                    <span className="font-body-sm text-on-surface-variant">
                      patrons
                    </span>
                  </div>
                  <span className="font-label-sm text-primary font-semibold">
                    ~{queue.length * 4} min avg wait
                  </span>
                </div>

                <div className="p-5 bg-surface-container-lowest rounded-xl border border-outline-variant/35 flex flex-col justify-between gap-3">
                  <div className="flex items-center justify-between">
                    <span className="font-label-sm uppercase tracking-wider text-on-surface-variant">
                      Completed Cuts
                    </span>
                    <span className="material-symbols-outlined text-secondary text-[20px]">
                      check_circle
                    </span>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="font-headline-lg text-[32px] font-bold text-on-surface leading-none">
                      {revenue.completedCuts}
                    </span>
                    <span className="font-body-sm text-on-surface-variant">
                      finished
                    </span>
                  </div>
                  <span className="font-label-sm text-on-surface-variant">
                    3 chairs active · On schedule
                  </span>
                </div>

                <div className="p-5 bg-on-secondary-fixed text-inverse-on-surface rounded-xl flex flex-col justify-between gap-3 shadow-sm">
                  <div className="flex items-center justify-between text-surface-container-highest">
                    <span className="font-label-sm uppercase tracking-wider">
                      Today&apos;s Revenue
                    </span>
                    <span className="font-label-sm text-inverse-primary font-bold">
                      {targetPct}% GOAL
                    </span>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="font-headline-lg text-[32px] font-bold text-inverse-on-surface leading-none">
                      ${totalRevenue.toFixed(0)}
                    </span>
                    <span className="font-label-sm text-surface-container-highest">
                      / ${revenue.target}
                    </span>
                  </div>
                  <span className="font-label-sm text-surface-container-highest">
                    Cash ${revenue.cash} · Card ${revenue.card}
                  </span>
                </div>
              </div>

              {/* Compact Live Chairs Strip */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {chairs.map((chair) => (
                  <button
                    key={chair.id}
                    type="button"
                    onClick={() => toggleChairStatus(chair.id)}
                    title="Click to toggle READY / BUSY"
                    className="p-4 bg-surface-container-lowest rounded-xl border border-outline-variant/35 hover:border-primary/50 transition-all flex items-center justify-between gap-3 text-left"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        alt={chair.name}
                        className="w-10 h-10 rounded-full object-cover shrink-0"
                        src={chair.avatar}
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-headline-sm text-body-md font-semibold text-on-surface truncate">
                            {chair.name}
                          </span>
                          <span className="font-label-sm text-on-surface-variant">
                            {chair.chairLabel}
                          </span>
                        </div>
                        <span className="font-body-sm text-on-surface-variant truncate block">
                          {chair.currentLabel} · {chair.timeRemaining}
                        </span>
                      </div>
                    </div>

                    <span
                      className={`px-2.5 py-1 rounded-full font-label-sm font-bold shrink-0 ${
                        chair.status === 'BUSY'
                          ? 'bg-primary-fixed text-on-primary-fixed'
                          : 'bg-surface-container-high text-primary'
                      }`}
                    >
                      {chair.status}
                    </span>
                  </button>
                ))}
              </div>

              {/* Clean 2-Column Main Floor: Waiting Lounge + Today's Schedule */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                {/* LEFT: Waiting Lounge (5 Cols) */}
                <div className="lg:col-span-5 bg-surface-container-lowest rounded-xl border border-outline-variant/35 overflow-hidden flex flex-col">
                  <div className="px-5 py-4 border-b border-outline-variant/25 flex items-center justify-between">
                    <div>
                      <h2 className="font-headline-sm text-body-lg font-semibold text-on-surface">
                        Waiting Lounge
                      </h2>
                      <p className="font-body-sm text-on-surface-variant">
                        {queue.length} walk-in{queue.length === 1 ? '' : 's'} queued
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setWalkinModalOpen(true)}
                      className="px-3 py-1.5 rounded-lg bg-surface-container-low hover:bg-surface-container text-on-surface font-label-sm uppercase font-bold flex items-center gap-1 transition-colors"
                    >
                      <span className="material-symbols-outlined text-[15px] text-primary">
                        add
                      </span>
                      Walk-In
                    </button>
                  </div>

                  <div className="divide-y divide-outline-variant/25">
                    {queue.length === 0 ? (
                      <div className="p-8 text-center text-on-surface-variant font-body-sm">
                        Lounge is clear — no walk-ins waiting.
                      </div>
                    ) : (
                      queue.map((item, idx) => (
                        <div
                          key={item.id}
                          className="p-4 hover:bg-surface-container-low/60 transition-colors flex flex-col gap-3"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-3 min-w-0">
                              <span
                                className={`w-7 h-7 rounded-full font-label-md flex items-center justify-center font-bold shrink-0 ${
                                  idx === 0
                                    ? 'bg-primary text-on-primary'
                                    : 'bg-surface-container-high text-on-surface'
                                }`}
                              >
                                {idx + 1}
                              </span>
                              <div className="min-w-0">
                                <span className="font-headline-sm text-body-md font-semibold text-on-surface block truncate">
                                  {item.name}
                                </span>
                                <span className="font-body-sm text-on-surface-variant block truncate">
                                  {item.service} · {item.barber}
                                </span>
                              </div>
                            </div>
                            <span className="font-label-sm font-bold text-primary bg-primary-fixed/70 px-2 py-0.5 rounded shrink-0">
                              {item.waitText}
                            </span>
                          </div>

                          <div className="flex items-center justify-between pl-10">
                            <span className="font-label-sm text-on-surface-variant">
                              {item.status}
                            </span>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                disabled={item.activeAction === 'call'}
                                onClick={() =>
                                  updateQueueItemStatus(item.id, 'Called', 'call')
                                }
                                className={`px-2.5 py-1 rounded-md bg-surface-container-high text-on-surface font-label-sm font-semibold hover:bg-surface-container-highest transition-colors ${
                                  item.activeAction === 'call' ? 'opacity-50' : ''
                                }`}
                              >
                                {item.activeAction === 'call' ? 'Called' : 'Call'}
                              </button>
                              <button
                                type="button"
                                disabled={item.activeAction === 'chair'}
                                onClick={() =>
                                  updateQueueItemStatus(item.id, 'In Chair', 'chair')
                                }
                                className={`px-2.5 py-1 rounded-md bg-on-secondary-fixed text-on-secondary font-label-sm font-semibold hover:bg-inverse-surface transition-colors ${
                                  item.activeAction === 'chair' ? 'opacity-50' : ''
                                }`}
                              >
                                {item.activeAction === 'chair' ? 'Seated' : 'Seat'}
                              </button>
                              <button
                                type="button"
                                onClick={() => removeQueueItem(item.id)}
                                className="p-1 rounded text-on-surface-variant hover:text-error transition-colors"
                                title="Remove from queue"
                              >
                                <span className="material-symbols-outlined text-[16px]">
                                  close
                                </span>
                              </button>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* RIGHT: Today's Schedule (7 Cols) */}
                <div className="lg:col-span-7 bg-surface-container-lowest rounded-xl border border-outline-variant/35 overflow-hidden flex flex-col">
                  <div className="px-5 py-4 border-b border-outline-variant/25 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="font-headline-sm text-body-lg font-semibold text-on-surface">
                        Today&apos;s Schedule
                      </h2>
                      <p className="font-body-sm text-on-surface-variant">
                        Upcoming &amp; active appointments
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <select
                        className="bg-surface-container-low border border-outline-variant/30 px-2.5 py-1.5 rounded-lg text-on-surface font-label-sm font-semibold focus:outline-none"
                        value={barberFilter}
                        onChange={(e) => setBarberFilter(e.target.value)}
                      >
                        <option value="all">All Chairs</option>
                        <option value="Marcus">Marcus</option>
                        <option value="Alex">Alex</option>
                        <option value="Elena">Elena</option>
                      </select>

                      <button
                        type="button"
                        onClick={() => setActiveTab('schedule')}
                        className="px-2.5 py-1.5 rounded-lg text-primary hover:bg-surface-container-low font-label-sm font-bold transition-colors"
                      >
                        Full View →
                      </button>
                    </div>
                  </div>

                  <div className="divide-y divide-outline-variant/25">
                    {filteredAppointments.map((appt) => {
                      const isCompleted = appt.status === 'Completed';
                      const isCheckedIn = appt.status === 'Checked In';
                      return (
                        <div
                          key={appt.id}
                          className={`px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-surface-container-low/50 transition-colors ${
                            isCompleted ? 'opacity-65' : ''
                          }`}
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            <div className="w-14 py-1.5 rounded-lg bg-surface-container-low text-center shrink-0">
                              <span className="font-label-md font-bold text-on-surface block leading-none">
                                {appt.time}
                              </span>
                              <span className="font-label-sm text-[9px] text-on-surface-variant uppercase">
                                {appt.period}
                              </span>
                            </div>

                            <div className="min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <button
                                  type="button"
                                  onClick={() =>
                                    openCustomerHistoryModal(
                                      appt.clientName,
                                      appt.phone,
                                      appt.barberFullName
                                    )
                                  }
                                  className="font-headline-sm text-body-md font-semibold text-on-surface hover:text-primary transition-colors text-left"
                                >
                                  {appt.clientName}
                                </button>
                                <span
                                  className={`px-2 py-0.5 rounded-full font-label-sm text-[10px] font-bold ${
                                    isCheckedIn
                                      ? 'bg-primary-fixed text-on-primary-fixed'
                                      : isCompleted
                                      ? 'bg-secondary-container text-on-secondary-container'
                                      : 'bg-surface-container-high text-on-surface-variant'
                                  }`}
                                >
                                  {appt.status}
                                </span>
                              </div>
                              <span className="font-body-sm text-on-surface-variant block truncate">
                                {appt.service} · {appt.barber} · ${appt.price}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 self-end sm:self-center shrink-0">
                            {isCompleted ? (
                              <span className="font-label-sm text-primary flex items-center gap-1 font-semibold">
                                <span className="material-symbols-outlined text-[16px]">
                                  check_circle
                                </span>
                                Paid
                              </span>
                            ) : (
                              <>
                                {appt.status === 'Confirmed' ? (
                                  <button
                                    type="button"
                                    onClick={() => markAppointmentCheckedIn(appt.id)}
                                    className="px-3 py-1.5 rounded-lg bg-surface-container-high text-on-surface hover:bg-surface-container-highest font-label-sm font-semibold transition-colors"
                                  >
                                    Check-In
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      openPaymentModal(
                                        appt.clientName,
                                        appt.service,
                                        appt.price
                                      )
                                    }
                                    className="px-3 py-1.5 rounded-lg bg-primary text-on-primary hover:bg-primary-container font-label-sm font-semibold transition-colors"
                                  >
                                    Checkout
                                  </button>
                                )}

                                <button
                                  type="button"
                                  onClick={() =>
                                    openSmsModal(
                                      appt.clientName,
                                      appt.phone,
                                      appt.barberFullName,
                                      `${appt.time} ${appt.period}`
                                    )
                                  }
                                  className="p-1.5 rounded-lg text-on-surface-variant hover:text-primary hover:bg-surface-container-low transition-colors"
                                  title="Send SMS Reminder"
                                >
                                  <span className="material-symbols-outlined text-[18px]">
                                    sms
                                  </span>
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* ========================================================== */}
          {/* VIEW 2: FULL SCHEDULE & BOOKINGS DESK                      */}
          {/* ========================================================== */}
          {activeTab === 'schedule' && (
            <div className="bg-surface-container-lowest rounded-xl border border-outline-variant/35 overflow-hidden">
              {/* Filter Bar */}
              <div className="p-5 border-b border-outline-variant/25 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-sm">
                  <span className="material-symbols-outlined text-[18px] text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2">
                    search
                  </span>
                  <input
                    type="text"
                    placeholder="Search client or service..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 rounded-lg bg-surface-container-low text-body-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {['all', 'Confirmed', 'Checked In', 'Completed'].map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStatusFilter(st)}
                      className={`px-3 py-1.5 rounded-lg font-label-sm font-semibold transition-colors ${
                        statusFilter === st
                          ? 'bg-on-secondary-fixed text-on-secondary'
                          : 'bg-surface-container-low text-on-surface-variant hover:text-on-surface'
                      }`}
                    >
                      {st === 'all' ? 'All Statuses' : st}
                    </button>
                  ))}

                  <select
                    className="bg-surface-container-low border border-outline-variant/30 px-3 py-1.5 rounded-lg text-on-surface font-label-sm font-semibold focus:outline-none"
                    value={barberFilter}
                    onChange={(e) => setBarberFilter(e.target.value)}
                  >
                    <option value="all">All Chairs (3)</option>
                    <option value="Marcus">Chair 1: Marcus</option>
                    <option value="Alex">Chair 2: Alex</option>
                    <option value="Elena">Chair 3: Elena</option>
                  </select>
                </div>
              </div>

              {/* Clean Full Appointment Rows */}
              <div className="divide-y divide-outline-variant/25">
                {filteredAppointments.length === 0 ? (
                  <div className="p-10 text-center text-on-surface-variant font-body-sm">
                    No appointments match your current filter.
                  </div>
                ) : (
                  filteredAppointments.map((appt) => {
                    const isCompleted = appt.status === 'Completed';
                    const isCheckedIn = appt.status === 'Checked In';

                    return (
                      <div
                        key={appt.id}
                        className="px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-surface-container-low/50 transition-colors"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-16 py-2 rounded-lg bg-surface-container-low text-center shrink-0">
                            <span className="font-headline-sm text-body-md font-bold text-on-surface block leading-none">
                              {appt.time}
                            </span>
                            <span className="font-label-sm text-on-surface-variant">
                              {appt.period}
                            </span>
                          </div>

                          <div>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  openCustomerHistoryModal(
                                    appt.clientName,
                                    appt.phone,
                                    appt.barberFullName
                                  )
                                }
                                className="font-headline-sm text-body-md font-semibold text-on-surface hover:text-primary transition-colors"
                              >
                                {appt.clientName}
                              </button>
                              <span
                                className={`px-2 py-0.5 rounded-full font-label-sm text-[10px] font-bold ${
                                  isCheckedIn
                                    ? 'bg-primary-fixed text-on-primary-fixed'
                                    : isCompleted
                                    ? 'bg-secondary-container text-on-secondary-container'
                                    : 'bg-surface-container-high text-on-surface'
                                }`}
                              >
                                {appt.status}
                              </span>
                            </div>
                            <p className="font-body-sm text-on-surface-variant mt-0.5">
                              {appt.service} · {appt.chairLabel} ·{' '}
                              <span className="font-mono font-semibold text-on-surface">
                                ${Number(appt.price).toFixed(2)}
                              </span>
                              {isCompleted && appt.settledMethod
                                ? ` · Settled (${appt.settledMethod})`
                                : ''}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 self-end md:self-center">
                          <button
                            type="button"
                            onClick={() =>
                              openCustomerHistoryModal(
                                appt.clientName,
                                appt.phone,
                                appt.barberFullName
                              )
                            }
                            className="px-3 py-1.5 rounded-lg bg-surface-container-low hover:bg-surface-container text-on-surface font-label-sm font-semibold transition-colors"
                          >
                            History
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              openSmsModal(
                                appt.clientName,
                                appt.phone,
                                appt.barberFullName,
                                `${appt.time} ${appt.period}`
                              )
                            }
                            className="px-3 py-1.5 rounded-lg bg-surface-container-low hover:bg-surface-container text-on-surface font-label-sm font-semibold transition-colors"
                          >
                            SMS
                          </button>
                          {!isCompleted && appt.status === 'Confirmed' && (
                            <button
                              type="button"
                              onClick={() => markAppointmentCheckedIn(appt.id)}
                              className="px-3 py-1.5 rounded-lg bg-on-secondary-fixed text-on-secondary font-label-sm font-semibold hover:bg-inverse-surface transition-colors"
                            >
                              Check-In
                            </button>
                          )}
                          {!isCompleted && (
                            <button
                              type="button"
                              onClick={() =>
                                openPaymentModal(
                                  appt.clientName,
                                  appt.service,
                                  appt.price
                                )
                              }
                              className="px-3 py-1.5 rounded-lg bg-primary text-on-primary font-label-sm font-semibold hover:bg-primary-container transition-colors"
                            >
                              Pay
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* ========================================================== */}
          {/* VIEW 3: BARBERS & REVENUE PACING                           */}
          {/* ========================================================== */}
          {activeTab === 'chairs' && (
            <div className="flex flex-col gap-6">
              {/* 3 Spacious Chair Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {chairs.map((chair) => (
                  <div
                    key={chair.id}
                    className="p-5 bg-surface-container-lowest rounded-xl border border-outline-variant/35 flex flex-col justify-between gap-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-label-sm uppercase tracking-wider text-on-surface-variant font-bold">
                        {chair.chairLabel}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleChairStatus(chair.id)}
                        className={`px-2.5 py-0.5 rounded-full font-label-sm font-bold transition-colors ${
                          chair.status === 'BUSY'
                            ? 'bg-primary-fixed text-on-primary-fixed'
                            : 'bg-surface-container-high text-primary'
                        }`}
                      >
                        {chair.status}
                      </button>
                    </div>

                    <div className="flex items-center gap-3.5">
                      <img
                        alt={chair.name}
                        className="w-14 h-14 rounded-full object-cover"
                        src={chair.avatar}
                      />
                      <div>
                        <h3 className="font-headline-sm text-body-lg font-bold text-on-surface">
                          {chair.name}
                        </h3>
                        <span className="font-label-sm text-primary font-semibold">
                          {chair.role}
                        </span>
                      </div>
                    </div>

                    <div className="p-3 rounded-lg bg-surface-container-low flex items-center justify-between font-body-sm">
                      <span className="text-on-surface-variant">
                        {chair.currentLabel}
                      </span>
                      <span className="font-label-md font-bold text-on-surface">
                        {chair.timeRemaining}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleChairStatus(chair.id)}
                      className="w-full py-2 rounded-lg bg-surface-container-high hover:bg-surface-container-highest text-on-surface font-label-sm uppercase font-bold transition-colors"
                    >
                      Switch to {chair.status === 'BUSY' ? 'READY' : 'BUSY'}
                    </button>
                  </div>
                ))}
              </div>

              {/* Weekly Revenue Pacing + Register Split */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-8 bg-surface-container-lowest rounded-xl border border-outline-variant/35 p-6 flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="font-headline-sm text-headline-sm text-on-surface">
                        Weekly Revenue Pacing
                      </h3>
                      <p className="font-body-sm text-on-surface-variant">
                        Gross this week:{' '}
                        <strong className="text-on-surface">
                          $
                          {weeklyGross.toLocaleString('en-US', {
                            minimumFractionDigits: 2,
                          })}
                        </strong>
                      </p>
                    </div>
                    <span className="material-symbols-outlined text-primary text-[24px]">
                      trending_up
                    </span>
                  </div>

                  <svg className="w-full h-40 overflow-visible" viewBox="0 0 320 120">
                    <line
                      className="text-surface-container-high"
                      stroke="currentColor"
                      strokeDasharray="3,3"
                      x1="0"
                      x2="320"
                      y1="20"
                      y2="20"
                    />
                    <line
                      className="text-surface-container-high"
                      stroke="currentColor"
                      strokeDasharray="3,3"
                      x1="0"
                      x2="320"
                      y1="60"
                      y2="60"
                    />
                    <line
                      className="text-surface-container-high"
                      stroke="currentColor"
                      x1="0"
                      x2="320"
                      y1="100"
                      y2="100"
                    />
                    <rect
                      className="fill-surface-container-high hover:fill-primary transition-colors"
                      height="55"
                      rx="3"
                      width="24"
                      x="15"
                      y="45"
                    >
                      <title>Mon: $410.00</title>
                    </rect>
                    <text
                      className="text-[10px] font-mono fill-secondary"
                      textAnchor="middle"
                      x="27"
                      y="115"
                    >
                      MON
                    </text>
                    <rect
                      className="fill-surface-container-high hover:fill-primary transition-colors"
                      height="65"
                      rx="3"
                      width="24"
                      x="60"
                      y="35"
                    >
                      <title>Tue: $490.00</title>
                    </rect>
                    <text
                      className="text-[10px] font-mono fill-secondary"
                      textAnchor="middle"
                      x="72"
                      y="115"
                    >
                      TUE
                    </text>
                    <rect
                      className="fill-surface-container-high hover:fill-primary transition-colors"
                      height="70"
                      rx="3"
                      width="24"
                      x="105"
                      y="30"
                    >
                      <title>Wed: $520.00</title>
                    </rect>
                    <text
                      className="text-[10px] font-mono fill-secondary"
                      textAnchor="middle"
                      x="117"
                      y="115"
                    >
                      WED
                    </text>
                    <rect
                      className="fill-primary"
                      height="64"
                      rx="3"
                      width="24"
                      x="150"
                      y="36"
                    >
                      <title>Today: ${totalRevenue.toFixed(2)}</title>
                    </rect>
                    <text
                      className="text-[10px] font-mono font-bold fill-primary"
                      textAnchor="middle"
                      x="162"
                      y="115"
                    >
                      THU
                    </text>
                    <rect
                      className="fill-surface-container hover:fill-primary transition-colors"
                      height="82"
                      opacity="0.55"
                      rx="3"
                      width="24"
                      x="195"
                      y="18"
                    >
                      <title>Fri (Est): $680.00</title>
                    </rect>
                    <text
                      className="text-[10px] font-mono fill-secondary"
                      textAnchor="middle"
                      x="207"
                      y="115"
                    >
                      FRI
                    </text>
                    <rect
                      className="fill-surface-container hover:fill-primary transition-colors"
                      height="90"
                      opacity="0.55"
                      rx="3"
                      width="24"
                      x="240"
                      y="10"
                    >
                      <title>Sat (Est): $785.00</title>
                    </rect>
                    <text
                      className="text-[10px] font-mono fill-secondary"
                      textAnchor="middle"
                      x="252"
                      y="115"
                    >
                      SAT
                    </text>
                    <rect
                      className="fill-surface-container-highest"
                      height="2"
                      rx="1"
                      width="24"
                      x="285"
                      y="98"
                    />
                    <text
                      className="text-[10px] font-mono fill-outline-variant"
                      textAnchor="middle"
                      x="297"
                      y="115"
                    >
                      SUN
                    </text>
                  </svg>
                </div>

                <div className="lg:col-span-4 bg-on-secondary-fixed text-inverse-on-surface rounded-xl p-6 flex flex-col justify-between gap-4">
                  <div>
                    <span className="font-label-sm uppercase tracking-wider text-inverse-primary font-bold">
                      Daily Drawer Summary
                    </span>
                    <h3 className="font-headline-lg text-[34px] font-bold mt-1">
                      ${totalRevenue.toFixed(2)}
                    </h3>
                    <p className="font-body-sm text-surface-container-highest">
                      {targetPct}% of ${revenue.target.toFixed(0)} daily target
                    </p>
                  </div>

                  <div className="flex flex-col gap-2.5 pt-3 border-t border-white/10 font-body-sm">
                    <div className="flex justify-between">
                      <span className="text-surface-container-highest">
                        Card &amp; Apple Pay
                      </span>
                      <span className="font-mono font-bold">
                        ${revenue.card.toFixed(2)} (
                        {Math.round((revenue.card / totalRevenue) * 100)}%)
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-surface-container-highest">
                        Cash in Register
                      </span>
                      <span className="font-mono font-bold">
                        ${revenue.cash.toFixed(2)}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      openPaymentModal('Walk-in Patron', 'Custom Cut', 38)
                    }
                    className="w-full py-2.5 rounded-lg bg-primary text-on-primary font-headline-sm text-body-sm font-semibold hover:bg-primary-container transition-colors"
                  >
                    + Log Chair Payment
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================== */}
          {/* VIEW 4: SERVICES CATALOG & STUDIO RULES                    */}
          {/* ========================================================== */}
          {activeTab === 'services' && (
            <div className="flex flex-col gap-6">
              {/* Service Catalog */}
              <div className="bg-surface-container-lowest rounded-xl border border-outline-variant/35 p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-outline-variant/25">
                  <div>
                    <h2 className="font-headline-sm text-headline-sm text-on-surface">
                      Service Catalog &amp; Active Rates
                    </h2>
                    <p className="font-body-sm text-on-surface-variant">
                      Edit prices, durations, or toggle services live on the booking
                      engine.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAddServiceModalOpen(true)}
                    className="px-4 py-2 rounded-lg bg-on-secondary-fixed text-on-secondary font-headline-sm text-body-sm font-semibold hover:bg-inverse-surface transition-colors flex items-center gap-1.5 self-start sm:self-center"
                  >
                    <span className="material-symbols-outlined text-[17px]">
                      add
                    </span>
                    Add Service
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-5">
                  {adminCatalog.map((item) => (
                    <div
                      key={item.id}
                      className="p-4 rounded-xl bg-surface-container-low border border-outline-variant/25 flex flex-col justify-between gap-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="font-headline-sm text-body-md font-semibold text-on-surface">
                            {item.name}
                          </span>
                          <p className="font-body-sm text-on-surface-variant mt-0.5">
                            {item.description}
                          </p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer shrink-0">
                          <input
                            checked={item.active}
                            onChange={(e) =>
                              updateCatalogItem(item.id, {
                                active: e.target.checked,
                              })
                            }
                            className="sr-only peer"
                            type="checkbox"
                          />
                          <div className="w-9 h-5 bg-surface-container-highest rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary"></div>
                        </label>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-outline-variant/20">
                        <div className="flex items-center gap-1.5">
                          <span className="font-label-sm text-on-surface-variant">
                            Rate $
                          </span>
                          <input
                            className="w-16 bg-surface-container-lowest border border-outline-variant/40 px-2 py-1 rounded-md font-mono font-bold text-on-surface text-body-sm focus:outline-none focus:border-primary"
                            type="number"
                            value={item.price}
                            onChange={(e) =>
                              updateCatalogItem(item.id, {
                                price: Number(e.target.value),
                              })
                            }
                          />
                        </div>
                        <div className="flex items-center gap-1.5 font-label-sm text-on-surface-variant">
                          <span className="material-symbols-outlined text-[16px]">
                            schedule
                          </span>
                          <input
                            className="w-14 bg-surface-container-lowest border border-outline-variant/40 px-2 py-1 rounded-md font-mono font-bold text-on-surface text-body-sm focus:outline-none focus:border-primary"
                            type="number"
                            value={item.duration}
                            onChange={(e) =>
                              updateCatalogItem(item.id, {
                                duration: Number(e.target.value),
                              })
                            }
                          />
                          <span>min</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Studio HQ & Buffer Guard */}
              <div className="bg-surface-container-lowest rounded-xl border border-outline-variant/35 p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-surface-container-low flex items-center justify-center text-primary shrink-0">
                    <span className="material-symbols-outlined text-[26px]">
                      storefront
                    </span>
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-headline-sm text-body-lg font-bold text-on-surface">
                        BlackLine Studios Barbershop
                      </h3>
                      <span className="px-2 py-0.5 rounded bg-primary-fixed text-on-primary-fixed font-label-sm font-bold">
                        VERIFIED HQ
                      </span>
                    </div>
                    <p className="font-body-sm text-on-surface-variant mt-0.5">
                      1214 Babcock Rd, San Antonio, TX 78201 · Mon–Sat 11:00 AM –
                      7:00 PM
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  <div>
                    <span className="font-label-sm uppercase text-on-surface-variant block">
                      Cut Buffer
                    </span>
                    <span className="font-body-sm font-semibold text-on-surface">
                      {bufferMins} min cushion
                    </span>
                  </div>
                  <div className="h-7 w-px bg-outline-variant/40 hidden sm:block"></div>
                  <div>
                    <span className="font-label-sm uppercase text-on-surface-variant block">
                      Overlap Shield
                    </span>
                    <span className="font-body-sm font-semibold text-primary">
                      {doubleBookingShield ? 'Active' : 'Manual'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setRulesModalOpen(true)}
                    className="px-4 py-2 rounded-lg bg-surface-container-high hover:bg-surface-container-highest text-on-surface font-label-sm uppercase font-bold transition-colors"
                  >
                    Configure Rules
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ============================================================ */}
      {/* MODALS (ALL INTERACTIVE CAPABILITIES KEPT CLEAN & FOCUSED)   */}
      {/* ============================================================ */}

      {/* MODAL 0: Express Walk-In Intake (30s) */}
      {walkinModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-inverse-surface/60 backdrop-blur-sm p-4">
          <div className="bg-surface-container-lowest w-full max-w-md p-6 rounded-xl shadow-2xl border border-outline-variant/30">
            <div className="flex items-center justify-between pb-4 border-b border-outline-variant/25">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">
                  person_add
                </span>
                <h3 className="font-headline-sm text-headline-sm text-on-surface">
                  Express Walk-In Intake
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setWalkinModalOpen(false)}
                className="text-on-surface-variant hover:text-on-surface"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <form className="flex flex-col gap-3.5 mt-4" onSubmit={handleWalkInSubmit}>
              <div>
                <label className="block font-label-sm uppercase text-on-surface-variant mb-1 font-semibold">
                  Client Name *
                </label>
                <input
                  autoFocus
                  className="w-full bg-surface-container-low border border-outline-variant/30 px-3 py-2.5 rounded-lg text-on-surface font-body-sm focus:outline-none focus:border-primary"
                  placeholder="e.g. Jordan Miller"
                  required
                  type="text"
                  value={walkinName}
                  onChange={(e) => setWalkinName(e.target.value)}
                />
              </div>

              <div>
                <label className="block font-label-sm uppercase text-on-surface-variant mb-1 font-semibold">
                  Phone (SMS Chair Alert)
                </label>
                <input
                  className="w-full bg-surface-container-low border border-outline-variant/30 px-3 py-2.5 rounded-lg text-on-surface font-body-sm focus:outline-none focus:border-primary"
                  placeholder="(210) 000-0000"
                  type="tel"
                  value={walkinPhone}
                  onChange={(e) => setWalkinPhone(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-label-sm uppercase text-on-surface-variant mb-1 font-semibold">
                    Service
                  </label>
                  <select
                    className="w-full bg-surface-container-low border border-outline-variant/30 px-2.5 py-2.5 rounded-lg text-on-surface font-body-sm focus:outline-none"
                    value={walkinService}
                    onChange={(e) => setWalkinService(e.target.value)}
                  >
                    <option value="Skin Fade ($35 · 45m)">Skin Fade ($35)</option>
                    <option value="Classic Taper ($30 · 40m)">Classic Taper ($30)</option>
                    <option value="Beard Sculpt ($20 · 25m)">Beard Sculpt ($20)</option>
                    <option value="BlackLine Combo ($50 · 60m)">BlackLine Combo ($50)</option>
                    <option value="Junior Cut ($25 · 30m)">Junior Cut ($25)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-label-sm uppercase text-on-surface-variant mb-1 font-semibold">
                    Chair Routing
                  </label>
                  <select
                    className="w-full bg-surface-container-low border border-outline-variant/30 px-2.5 py-2.5 rounded-lg text-on-surface font-body-sm focus:outline-none"
                    value={walkinBarber}
                    onChange={(e) => setWalkinBarber(e.target.value)}
                  >
                    <option value="First Available">First Available</option>
                    <option value="Marcus (Chair 1)">Marcus (Chair 1)</option>
                    <option value="Alex (Chair 2)">Alex (Chair 2)</option>
                    <option value="Elena (Chair 3)">Elena (Chair 3)</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="mt-2 w-full py-2.5 rounded-lg bg-primary text-on-primary font-headline-sm text-body-sm font-semibold hover:bg-primary-container transition-colors"
              >
                Add to Waiting Lounge
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 1: Quick Payment Settlement */}
      {paymentModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-inverse-surface/60 backdrop-blur-sm p-4">
          <div className="bg-surface-container-lowest w-full max-w-md p-6 rounded-xl shadow-2xl border border-outline-variant/30">
            <div className="flex items-center justify-between pb-3 border-b border-outline-variant/25">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">
                  point_of_sale
                </span>
                <h3 className="font-headline-sm text-headline-sm text-on-surface">
                  Log Chair Payment
                </h3>
              </div>
              <button
                type="button"
                onClick={() =>
                  setPaymentModal((prev) => ({ ...prev, open: false }))
                }
                className="text-on-surface-variant hover:text-on-surface"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="my-4 bg-surface-container-low p-3.5 rounded-lg">
              <div className="flex justify-between text-body-sm font-semibold text-on-surface">
                <span>{paymentModal.clientName}</span>
                <span>{paymentModal.serviceName}</span>
              </div>
              <div className="flex justify-between text-label-sm text-on-surface-variant mt-1">
                <span>Base Fee</span>
                <span className="font-mono font-bold text-on-surface">
                  ${paymentModal.basePrice.toFixed(2)}
                </span>
              </div>
            </div>

            <form className="flex flex-col gap-3.5" onSubmit={handlePaymentSubmit}>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { value: 'Cash', label: 'Cash', icon: 'payments' },
                  { value: 'Card', label: 'Card', icon: 'credit_card' },
                  { value: 'Apple Pay', label: 'Digital', icon: 'contactless' },
                ].map((m) => {
                  const active = paymentModal.method === m.value;
                  return (
                    <button
                      key={m.value}
                      type="button"
                      onClick={() =>
                        setPaymentModal((prev) => ({ ...prev, method: m.value }))
                      }
                      className={`flex flex-col items-center justify-center p-2.5 rounded-lg transition-colors ${
                        active
                          ? 'bg-surface-container-high ring-1 ring-primary'
                          : 'bg-surface-container-low hover:bg-surface-container'
                      }`}
                    >
                      <span
                        className={`material-symbols-outlined text-[20px] ${
                          active ? 'text-primary' : 'text-on-surface'
                        }`}
                      >
                        {m.icon}
                      </span>
                      <span className="font-label-sm text-on-surface mt-1 font-semibold">
                        {m.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-label-sm uppercase text-on-surface-variant mb-1 font-semibold">
                    Tip ($)
                  </label>
                  <input
                    className="w-full bg-surface-container-low border border-outline-variant/30 px-3 py-2 rounded-lg font-mono text-on-surface focus:outline-none focus:border-primary"
                    type="number"
                    value={paymentModal.tip}
                    onChange={(e) =>
                      setPaymentModal((prev) => ({ ...prev, tip: e.target.value }))
                    }
                  />
                </div>
                <div>
                  <label className="block font-label-sm uppercase text-on-surface-variant mb-1 font-semibold">
                    Discount ($)
                  </label>
                  <input
                    className="w-full bg-surface-container-low border border-outline-variant/30 px-3 py-2 rounded-lg font-mono text-on-surface focus:outline-none focus:border-primary"
                    type="number"
                    value={paymentModal.discount}
                    onChange={(e) =>
                      setPaymentModal((prev) => ({
                        ...prev,
                        discount: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>

              <div className="flex items-center justify-between p-3.5 bg-surface-container rounded-lg">
                <span className="font-headline-sm text-body-md font-bold text-on-surface">
                  Total Charged
                </span>
                <span className="font-headline-md text-primary font-bold font-mono">
                  ${paymentTotal.toFixed(2)}
                </span>
              </div>

              <button
                className="w-full py-2.5 rounded-lg bg-primary text-on-primary font-headline-sm text-body-sm font-semibold hover:bg-primary-container transition-colors"
                type="submit"
              >
                Complete &amp; Record Payment
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: Create New Appointment */}
      {apptModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-inverse-surface/60 backdrop-blur-sm p-4">
          <div className="bg-surface-container-lowest w-full max-w-md p-6 rounded-xl shadow-2xl border border-outline-variant/30">
            <div className="flex items-center justify-between pb-3 border-b border-outline-variant/25">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">
                  edit_calendar
                </span>
                <h3 className="font-headline-sm text-headline-sm text-on-surface">
                  New Chair Booking
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setApptModalOpen(false)}
                className="text-on-surface-variant hover:text-on-surface"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <form className="flex flex-col gap-3 mt-4" onSubmit={handleNewApptSubmit}>
              <div>
                <label className="block font-label-sm uppercase text-on-surface-variant mb-1 font-semibold">
                  Client Full Name *
                </label>
                <input
                  className="w-full bg-surface-container-low border border-outline-variant/30 px-3 py-2 rounded-lg text-on-surface font-body-sm focus:outline-none focus:border-primary"
                  placeholder="e.g. Hector Ramos"
                  required
                  type="text"
                  value={newApptName}
                  onChange={(e) => setNewApptName(e.target.value)}
                />
              </div>

              <div>
                <label className="block font-label-sm uppercase text-on-surface-variant mb-1 font-semibold">
                  Client Phone *
                </label>
                <input
                  className="w-full bg-surface-container-low border border-outline-variant/30 px-3 py-2 rounded-lg text-on-surface font-body-sm focus:outline-none focus:border-primary"
                  placeholder="(210) 555-0199"
                  required
                  type="tel"
                  value={newApptPhone}
                  onChange={(e) => setNewApptPhone(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-label-sm uppercase text-on-surface-variant mb-1 font-semibold">
                    Time Slot
                  </label>
                  <input
                    className="w-full bg-surface-container-low border border-outline-variant/30 px-3 py-2 rounded-lg text-on-surface font-body-sm"
                    type="time"
                    value={newApptTime}
                    onChange={(e) => setNewApptTime(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block font-label-sm uppercase text-on-surface-variant mb-1 font-semibold">
                    Barber
                  </label>
                  <select
                    className="w-full bg-surface-container-low border border-outline-variant/30 px-2.5 py-2 rounded-lg text-on-surface font-body-sm"
                    value={newApptBarber}
                    onChange={(e) => setNewApptBarber(e.target.value)}
                  >
                    <option value="Marcus">Marcus (Chair 1)</option>
                    <option value="Alex">Alex (Chair 2)</option>
                    <option value="Elena">Elena (Chair 3)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-label-sm uppercase text-on-surface-variant mb-1 font-semibold">
                  Service
                </label>
                <select
                  className="w-full bg-surface-container-low border border-outline-variant/30 px-2.5 py-2 rounded-lg text-on-surface font-body-sm"
                  value={newApptService}
                  onChange={(e) => setNewApptService(e.target.value)}
                >
                  <option value="Skin Fade ($35)">Skin Fade ($35)</option>
                  <option value="Classic Taper ($30)">Classic Taper ($30)</option>
                  <option value="Full BlackLine Combo ($50)">
                    Full BlackLine Combo ($50)
                  </option>
                  <option value="Beard Grooming ($15)">Beard Grooming ($15)</option>
                </select>
              </div>

              <button
                className="mt-2 w-full py-2.5 rounded-lg bg-on-secondary-fixed text-on-secondary font-headline-sm text-body-sm font-semibold hover:bg-inverse-surface transition-colors"
                type="submit"
              >
                Confirm Booking
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: Customer History & Formula */}
      {historyModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-inverse-surface/60 backdrop-blur-sm p-4">
          <div className="bg-surface-container-lowest w-full max-w-xl max-h-[88vh] overflow-y-auto p-6 rounded-xl shadow-2xl border border-outline-variant/30 flex flex-col gap-4">
            <div className="flex items-center justify-between pb-3 border-b border-outline-variant/25">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-headline-sm text-headline-sm text-on-surface">
                    {historyModal.clientName}
                  </h3>
                  <span className="px-2 py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed font-label-sm font-bold">
                    VIP
                  </span>
                </div>
                <span className="font-label-sm text-on-surface-variant font-mono">
                  {historyModal.phone} · Primary: {historyModal.barber}
                </span>
              </div>
              <button
                type="button"
                onClick={() =>
                  setHistoryModal((prev) => ({ ...prev, open: false }))
                }
                className="text-on-surface-variant hover:text-on-surface"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="bg-surface-container-low p-3 rounded-lg">
                <span className="font-label-sm uppercase text-on-surface-variant block">
                  Visits
                </span>
                <span className="font-headline-sm text-body-lg font-bold">
                  14 cuts
                </span>
              </div>
              <div className="bg-surface-container-low p-3 rounded-lg">
                <span className="font-label-sm uppercase text-on-surface-variant block">
                  Spend
                </span>
                <span className="font-headline-sm text-body-lg font-bold text-primary font-mono">
                  $560
                </span>
              </div>
              <div className="bg-surface-container-low p-3 rounded-lg">
                <span className="font-label-sm uppercase text-on-surface-variant block">
                  Cadence
                </span>
                <span className="font-headline-sm text-body-md font-bold">
                  ~16 days
                </span>
              </div>
            </div>

            <div className="bg-surface-container-low p-3.5 rounded-lg border border-outline-variant/30">
              <span className="font-label-sm uppercase text-primary font-bold block mb-1">
                Saved Cut Formula
              </span>
              <p className="font-body-sm text-on-surface">
                #1.5 low skin fade on sides, textured crop on top with shear taper.
                Natural squared neckline, straight razor beard line &amp; tea tree
                oil finish.
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <span className="font-label-sm uppercase text-on-surface-variant font-semibold">
                Recent Visits
              </span>
              {[
                {
                  svc: 'Skin Fade + Hot Towel Beard',
                  date: 'Oct 10, 2024',
                  price: '$40.00 (+$8 tip)',
                },
                {
                  svc: 'BlackLine Signature Combo',
                  date: 'Sep 22, 2024',
                  price: '$50.00 (+$10 tip)',
                },
                {
                  svc: 'Skin Fade Maintenance',
                  date: 'Sep 06, 2024',
                  price: '$35.00 (+$7 tip)',
                },
              ].map((v) => (
                <div
                  key={v.date}
                  className="p-3 rounded-lg bg-surface-container-low flex items-center justify-between font-body-sm"
                >
                  <div>
                    <span className="font-semibold text-on-surface block">
                      {v.svc}
                    </span>
                    <span className="font-label-sm text-on-surface-variant">
                      {v.date}
                    </span>
                  </div>
                  <span className="font-mono font-bold text-on-surface">
                    {v.price}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  const { clientName, phone, barber } = historyModal;
                  setHistoryModal((prev) => ({ ...prev, open: false }));
                  openSmsModal(clientName, phone, barber, 'Today');
                }}
                className="px-4 py-2 rounded-lg bg-surface-container-high text-on-surface font-label-sm uppercase font-bold"
              >
                Send SMS
              </button>
              <button
                type="button"
                onClick={() => {
                  setHistoryModal((prev) => ({ ...prev, open: false }));
                  setNewApptName(historyModal.clientName);
                  setNewApptPhone(historyModal.phone);
                  setApptModalOpen(true);
                }}
                className="px-4 py-2 rounded-lg bg-primary text-on-primary font-label-sm uppercase font-bold"
              >
                Book Next Visit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 4: SMS Dispatch */}
      {smsModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-inverse-surface/60 backdrop-blur-sm p-4">
          <div className="bg-surface-container-lowest w-full max-w-md p-6 rounded-xl shadow-2xl border border-outline-variant/30">
            <div className="flex items-center justify-between pb-3 border-b border-outline-variant/25">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">
                  sms
                </span>
                <h3 className="font-headline-sm text-headline-sm text-on-surface">
                  Send SMS Reminder
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSmsModal((prev) => ({ ...prev, open: false }))}
                className="text-on-surface-variant hover:text-on-surface"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <form className="flex flex-col gap-3.5 mt-4" onSubmit={handleSendSms}>
              <div className="flex items-center justify-between text-body-sm bg-surface-container-low px-3 py-2 rounded-lg">
                <span className="font-semibold text-on-surface">
                  {smsModal.clientName}
                </span>
                <span className="font-mono text-on-surface-variant">
                  {smsModal.phone}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => applySmsTemplate('reminder')}
                  className="py-1.5 rounded-lg bg-surface-container-low hover:bg-surface-container font-label-sm font-semibold"
                >
                  1-Hr Reminder
                </button>
                <button
                  type="button"
                  onClick={() => applySmsTemplate('chair_ready')}
                  className="py-1.5 rounded-lg bg-surface-container-low hover:bg-surface-container font-label-sm font-semibold"
                >
                  Chair Ready
                </button>
                <button
                  type="button"
                  onClick={() => applySmsTemplate('rebook')}
                  className="py-1.5 rounded-lg bg-surface-container-low hover:bg-surface-container font-label-sm font-semibold"
                >
                  Rebook Link
                </button>
              </div>

              <textarea
                className="w-full h-24 bg-surface-container-low border border-outline-variant/30 p-3 rounded-lg text-on-surface font-body-sm focus:outline-none focus:border-primary resize-none"
                value={smsModal.body}
                onChange={(e) =>
                  setSmsModal((prev) => ({ ...prev, body: e.target.value }))
                }
              />

              <button
                className="w-full py-2.5 rounded-lg bg-primary text-on-primary font-headline-sm text-body-sm font-semibold hover:bg-primary-container transition-colors"
                type="submit"
              >
                Send SMS Now
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 5: Add Service */}
      {addServiceModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-inverse-surface/60 backdrop-blur-sm p-4">
          <div className="bg-surface-container-lowest w-full max-w-md p-6 rounded-xl shadow-2xl border border-outline-variant/30">
            <div className="flex items-center justify-between pb-3 border-b border-outline-variant/25">
              <h3 className="font-headline-sm text-headline-sm text-on-surface">
                Add New Service
              </h3>
              <button
                type="button"
                onClick={() => setAddServiceModalOpen(false)}
                className="text-on-surface-variant hover:text-on-surface"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form
              className="flex flex-col gap-3 mt-4"
              onSubmit={handleAddServiceSubmit}
            >
              <input
                className="w-full bg-surface-container-low border border-outline-variant/30 px-3 py-2 rounded-lg text-body-sm"
                placeholder="Service Name (e.g. Hot Towel Facial)"
                required
                value={newServiceName}
                onChange={(e) => setNewServiceName(e.target.value)}
              />
              <input
                className="w-full bg-surface-container-low border border-outline-variant/30 px-3 py-2 rounded-lg text-body-sm"
                placeholder="Short description"
                value={newServiceDesc}
                onChange={(e) => setNewServiceDesc(e.target.value)}
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  className="w-full bg-surface-container-low border border-outline-variant/30 px-3 py-2 rounded-lg font-mono text-body-sm"
                  type="number"
                  placeholder="Price ($)"
                  value={newServicePrice}
                  onChange={(e) => setNewServicePrice(e.target.value)}
                />
                <input
                  className="w-full bg-surface-container-low border border-outline-variant/30 px-3 py-2 rounded-lg font-mono text-body-sm"
                  type="number"
                  placeholder="Minutes"
                  value={newServiceDuration}
                  onChange={(e) => setNewServiceDuration(e.target.value)}
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-primary text-on-primary font-headline-sm text-body-sm font-semibold"
              >
                Publish Service
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 6: Buffer Rules */}
      {rulesModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-inverse-surface/60 backdrop-blur-sm p-4">
          <div className="bg-surface-container-lowest w-full max-w-md p-6 rounded-xl shadow-2xl border border-outline-variant/30 flex flex-col gap-4">
            <div className="flex items-center justify-between pb-3 border-b border-outline-variant/25">
              <h3 className="font-headline-sm text-headline-sm text-on-surface">
                Booking Buffer Rules
              </h3>
              <button
                type="button"
                onClick={() => setRulesModalOpen(false)}
                className="text-on-surface-variant hover:text-on-surface"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div>
              <label className="block font-label-sm uppercase text-on-surface-variant mb-1 font-semibold">
                Cut Buffer Cushion
              </label>
              <select
                className="w-full bg-surface-container-low border border-outline-variant/30 px-3 py-2 rounded-lg text-body-sm"
                value={bufferMins}
                onChange={(e) => setBufferMins(Number(e.target.value))}
              >
                <option value={5}>5 Minutes</option>
                <option value={10}>10 Minutes (Recommended)</option>
                <option value={15}>15 Minutes</option>
              </select>
            </div>
            <label className="flex items-center justify-between p-3 rounded-lg bg-surface-container-low cursor-pointer">
              <span className="font-body-sm font-semibold text-on-surface">
                Double-Booking Overlap Shield
              </span>
              <input
                type="checkbox"
                checked={doubleBookingShield}
                onChange={(e) => setDoubleBookingShield(e.target.checked)}
                className="w-4 h-4 accent-primary"
              />
            </label>
            <button
              type="button"
              onClick={() => {
                setRulesModalOpen(false);
                showNotification('Studio buffer rules updated & synced.');
              }}
              className="w-full py-2.5 rounded-lg bg-primary text-on-primary font-headline-sm text-body-sm font-semibold"
            >
              Save Rules
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
