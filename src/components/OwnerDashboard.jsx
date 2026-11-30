import React, { useRef, useState } from 'react';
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

  const [activeSidebarNav, setActiveSidebarNav] = useState('owner-portal');
  const [shopOpen, setShopOpen] = useState(true);
  const walkinNameRef = useRef(null);

  // Express Walk-In form state
  const [walkinName, setWalkinName] = useState('');
  const [walkinPhone, setWalkinPhone] = useState('');
  const [walkinService, setWalkinService] = useState('Skin Fade ($35 · 45m)');
  const [walkinBarber, setWalkinBarber] = useState('First Available');

  // Schedule filters
  const [barberFilter, setBarberFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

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
  const completedApptsCount = appointments.filter(
    (a) => a.status === 'Completed'
  ).length;
  const totalApptsCount = appointments.length;

  const totalRevenue = revenue.cash + revenue.card;
  const targetPct = Math.min(
    100,
    ((totalRevenue / revenue.target) * 100).toFixed(1)
  );
  const weeklyGross = 2405 + totalRevenue;

  const filteredAppointments = appointments.filter((row) => {
    const matchBarber = barberFilter === 'all' || row.barber === barberFilter;
    const matchStatus = statusFilter === 'all' || row.status === statusFilter;
    return matchBarber && matchStatus;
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

  const scrollToPanel = (sectionId, navId) => {
    setActiveSidebarNav(navId);
    const el = document.getElementById(sectionId);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const paymentTotal = Math.max(
    0,
    paymentModal.basePrice +
      (Number(paymentModal.tip) || 0) -
      (Number(paymentModal.discount) || 0)
  );

  return (
    <div className="bg-surface font-body-md text-on-surface min-h-screen">
      {/* FIXED LEFT SIDEBAR */}
      <aside className="fixed left-0 top-0 h-full w-64 bg-surface-container-lowest shadow-[0_1px_8px_rgba(0,0,0,0.04)] z-50 hidden md:flex flex-col justify-between p-space-md">
        <div className="flex flex-col gap-space-lg">
          <div className="flex items-center gap-space-sm px-space-xs">
            <img
              alt="BlackLine Studios Logo"
              className="h-8 w-auto object-contain"
              src={ASSETS.logo}
            />
            <div className="flex flex-col">
              <span className="font-headline-sm text-body-lg uppercase tracking-tight text-on-surface font-bold">
                BlackLine
              </span>
              <span className="font-label-sm text-label-sm text-primary tracking-widest uppercase">
                Owner Studio Suite
              </span>
            </div>
          </div>

          <nav className="flex flex-col gap-space-xs">
            <button
              type="button"
              onClick={() => scrollToPanel('kpi-overview', 'owner-portal')}
              className={`flex items-center gap-space-sm px-space-md py-space-sm rounded-lg font-headline-sm text-body-sm transition-colors text-left ${
                activeSidebarNav === 'owner-portal'
                  ? 'bg-surface-container-high text-on-surface font-semibold'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              <span className="material-symbols-outlined text-[20px]">
                analytics
              </span>
              Operations Overview
            </button>
            <button
              type="button"
              onClick={() =>
                scrollToPanel('schedule-flow-section', 'appointment-management')
              }
              className={`flex items-center gap-space-sm px-space-md py-space-sm rounded-lg font-headline-sm text-body-sm transition-colors text-left ${
                activeSidebarNav === 'appointment-management'
                  ? 'bg-surface-container-high text-on-surface font-semibold'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              <span className="material-symbols-outlined text-[20px]">
                calendar_today
              </span>
              Schedule &amp; Booking
            </button>
            <button
              type="button"
              onClick={() => scrollToPanel('chair-roster-section', 'staff-chairs')}
              className={`flex items-center gap-space-sm px-space-md py-space-sm rounded-lg font-headline-sm text-body-sm transition-colors text-left ${
                activeSidebarNav === 'staff-chairs'
                  ? 'bg-surface-container-high text-on-surface font-semibold'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              <span className="material-symbols-outlined text-[20px]">badge</span>
              Barber Roster
            </button>
            <button
              type="button"
              onClick={() =>
                scrollToPanel('catalog-rates-section', 'service-catalog-settings')
              }
              className={`flex items-center gap-space-sm px-space-md py-space-sm rounded-lg font-headline-sm text-body-sm transition-colors text-left ${
                activeSidebarNav === 'service-catalog-settings'
                  ? 'bg-surface-container-high text-on-surface font-semibold'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              <span className="material-symbols-outlined text-[20px]">
                content_cut
              </span>
              Services &amp; Rates
            </button>
          </nav>
        </div>

        <div className="flex flex-col gap-space-sm pt-space-md">
          <button
            type="button"
            onClick={() => setActiveView('public')}
            className="flex items-center justify-between px-space-md py-space-sm rounded-lg bg-surface-container-low text-on-surface hover:bg-surface-container transition-colors"
          >
            <span className="font-headline-sm text-body-sm font-medium">
              Return to Public
            </span>
            <span className="material-symbols-outlined text-[18px]">
              arrow_forward
            </span>
          </button>
          <div className="flex items-center gap-space-sm px-space-xs pt-space-xs">
            <img
              alt="Profile"
              className="w-8 h-8 rounded-full object-cover"
              src={ASSETS.adminAvatar}
            />
            <div className="flex flex-col">
              <span className="font-headline-sm text-body-sm font-semibold text-on-surface">
                Lead Master Barber
              </span>
              <span className="font-label-sm text-label-sm text-on-surface-variant">
                Studio Administrator
              </span>
            </div>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <div className="md:pl-64">
        <header className="fixed top-0 left-0 md:left-64 right-0 h-20 bg-surface/90 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)] z-40 flex items-center justify-between px-gutter">
          <div className="flex items-center gap-space-sm">
            <button
              type="button"
              onClick={() => setActiveView('public')}
              className="md:hidden px-space-sm py-1 rounded bg-surface-container-high text-on-surface font-label-sm uppercase"
            >
              ← Public Site
            </button>
            <span className="font-label-md text-label-md tracking-wider uppercase text-on-surface-variant">
              1214 Babcock Rd · Admin Station
            </span>
          </div>
          <div className="flex items-center gap-space-md">
            <button
              type="button"
              onClick={() => {
                setShopOpen((prev) => !prev);
                showNotification(
                  `Shop status toggled to ${!shopOpen ? 'OPEN' : 'PRIVATE / AFTER-HOURS'}.`
                );
              }}
              className="flex items-center gap-space-xs px-space-md py-space-xs rounded-full bg-surface-container-high hover:bg-surface-container-highest transition-colors"
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  shopOpen ? 'bg-primary animate-pulse' : 'bg-error'
                }`}
              ></span>
              <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface font-semibold">
                Shop Status: {shopOpen ? 'Open' : 'Paused'}
              </span>
            </button>
            <a
              className="hidden sm:flex items-center gap-space-xs text-on-surface-variant hover:text-on-surface"
              href="tel:2104385973"
            >
              <span className="material-symbols-outlined text-[18px] text-primary">
                phone
              </span>
              <span className="font-label-md text-label-md font-semibold">
                +1 210-438-5973
              </span>
            </a>
            <img
              alt="Profile"
              className="w-8 h-8 rounded-full object-cover ring-1 ring-primary/40"
              src={ASSETS.adminAvatar}
            />
          </div>
        </header>

        <main className="relative pt-20 w-full px-gutter bg-surface">
          <div className="flex flex-col w-full pb-space-xl" id="kpi-overview">
            {/* Operational Header Strip */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-space-md py-space-md">
              <div className="flex flex-col">
                <div className="flex items-center gap-space-xs text-primary font-label-sm uppercase tracking-widest">
                  <span>Station Desk</span>
                  <span>•</span>
                  <span>San Antonio, TX</span>
                  <span>•</span>
                  <span className="text-on-surface-variant font-label-md">
                    TODAY · OCT 24
                  </span>
                </div>
                <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight mt-space-xs">
                  Floor &amp; Chair Operations
                </h1>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  Real-time walk-in dispatch, booking cadence, and daily settlement at
                  1214 Babcock.
                </p>
              </div>

              {/* Quick Action Launchers */}
              <div className="flex flex-wrap items-center gap-space-xs">
                <button
                  type="button"
                  onClick={() => {
                    const sec = document.getElementById('walkin-section');
                    if (sec) sec.scrollIntoView({ behavior: 'smooth' });
                    if (walkinNameRef.current) walkinNameRef.current.focus();
                  }}
                  className="flex items-center gap-space-xs px-space-md py-space-sm rounded bg-primary text-on-primary font-headline-sm text-body-sm font-semibold hover:opacity-95 transition-opacity shadow-sm"
                >
                  <span className="material-symbols-outlined text-[18px]">
                    person_add
                  </span>
                  <span>+ Add Walk-In (30s)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setApptModalOpen(true)}
                  className="flex items-center gap-space-xs px-space-md py-space-sm rounded bg-on-secondary-fixed text-on-secondary font-headline-sm text-body-sm font-semibold hover:bg-inverse-surface transition-colors shadow-sm"
                >
                  <span className="material-symbols-outlined text-[18px]">
                    calendar_add_on
                  </span>
                  <span>+ New Appointment</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    openPaymentModal('Walk-in Patron', 'Skin Fade & Beard', 40)
                  }
                  className="flex items-center gap-space-xs px-space-md py-space-sm rounded bg-surface-container-high text-on-surface font-headline-sm text-body-sm font-medium hover:bg-surface-container-highest transition-colors"
                >
                  <span className="material-symbols-outlined text-[18px]">
                    payments
                  </span>
                  <span>Log Payment</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    openCustomerHistoryModal(
                      'Carlos Gutierrez',
                      '+1 (210) 555-8392',
                      'Marcus Hayes'
                    )
                  }
                  className="flex items-center gap-space-xs px-space-md py-space-sm rounded bg-surface-container-high text-on-surface font-headline-sm text-body-sm font-medium hover:bg-surface-container-highest transition-colors shadow-sm"
                >
                  <span className="material-symbols-outlined text-[18px] text-primary">
                    person_search
                  </span>
                  <span>Customer History</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    openSmsModal(
                      'Carlos Gutierrez',
                      '+1 (210) 555-8392',
                      'Marcus Hayes',
                      '11:00 AM'
                    )
                  }
                  className="flex items-center gap-space-xs px-space-md py-space-sm rounded bg-surface-container-high text-on-surface font-headline-sm text-body-sm font-medium hover:bg-surface-container-highest transition-colors shadow-sm"
                >
                  <span className="material-symbols-outlined text-[18px] text-primary">
                    sms
                  </span>
                  <span>SMS Alerts</span>
                </button>
              </div>
            </div>

            {/* Section 1: KPI Metrics Banner */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter mt-space-sm">
              {/* Appointments KPI */}
              <div className="flex flex-col justify-between p-space-md bg-surface-container-lowest rounded-xl shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between text-on-surface-variant">
                  <span className="font-label-sm uppercase tracking-wider">
                    Today&apos;s Appointments
                  </span>
                  <span className="material-symbols-outlined text-primary text-[20px]">
                    calendar_today
                  </span>
                </div>
                <div className="my-space-sm">
                  <div className="flex items-baseline gap-space-xs">
                    <span className="font-headline-lg text-headline-lg font-bold text-on-surface">
                      {totalApptsCount + 9}
                    </span>
                    <span className="font-label-md text-label-md uppercase text-on-surface-variant">
                      Booked
                    </span>
                  </div>
                  <div className="w-full bg-surface-container h-1.5 rounded-full overflow-hidden my-space-xs flex">
                    <div
                      className="bg-primary h-full w-[64%]"
                      title="Confirmed"
                    ></div>
                    <div
                      className="bg-inverse-primary h-full w-[21%]"
                      title="Checked-in"
                    ></div>
                    <div
                      className="bg-secondary-fixed-dim h-full w-[15%]"
                      title="Completed"
                    ></div>
                  </div>
                </div>
                <div className="flex items-center justify-between text-on-surface-variant font-label-sm">
                  <span>
                    <strong className="text-on-surface font-semibold">
                      {confirmedCount + 7}
                    </strong>{' '}
                    Confirmed
                  </span>
                  <span>
                    <strong className="text-on-surface font-semibold">
                      {checkedInCount + 1}
                    </strong>{' '}
                    Checked-In
                  </span>
                  <span>
                    <strong className="text-on-surface font-semibold">
                      {completedApptsCount + 1}
                    </strong>{' '}
                    Completed
                  </span>
                </div>
              </div>

              {/* Walk-In Queue KPI */}
              <div className="flex flex-col justify-between p-space-md bg-surface-container-lowest rounded-xl shadow-sm hover:shadow-md transition-shadow relative overflow-hidden">
                <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-primary/5 rounded-full pointer-events-none"></div>
                <div className="flex items-center justify-between text-on-surface-variant">
                  <span className="font-label-sm uppercase tracking-wider">
                    Walk-in Queue
                  </span>
                  <span className="flex h-2 w-2 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                  </span>
                </div>
                <div className="my-space-sm">
                  <div className="flex items-baseline gap-space-xs">
                    <span className="font-headline-lg text-headline-lg font-bold text-on-surface">
                      {queue.length}
                    </span>
                    <span className="font-label-md text-label-md uppercase text-on-surface-variant">
                      In Lounge
                    </span>
                  </div>
                  <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                    Average wait:{' '}
                    <strong className="text-on-surface">
                      {queue.length * 4} mins
                    </strong>
                  </p>
                </div>
                <div className="flex items-center gap-space-xs font-label-sm text-primary">
                  <span className="material-symbols-outlined text-[16px]">
                    schedule
                  </span>
                  <span>Next chair release est. 6 mins</span>
                </div>
              </div>

              {/* Completed Services KPI */}
              <div className="flex flex-col justify-between p-space-md bg-surface-container-lowest rounded-xl shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between text-on-surface-variant">
                  <span className="font-label-sm uppercase tracking-wider">
                    Completed Cuts
                  </span>
                  <span className="material-symbols-outlined text-secondary text-[20px]">
                    check_circle
                  </span>
                </div>
                <div className="my-space-sm">
                  <div className="flex items-baseline gap-space-xs">
                    <span className="font-headline-lg text-headline-lg font-bold text-on-surface">
                      {revenue.completedCuts}
                    </span>
                    <span className="font-label-md text-label-md uppercase text-on-surface-variant">
                      Finished
                    </span>
                  </div>
                  <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                    Pacing at{' '}
                    <strong className="text-on-surface">1.8 cuts / hr</strong> across
                    3 active chairs
                  </p>
                </div>
                <div className="flex items-center gap-space-xs font-label-sm text-on-surface-variant">
                  <span className="material-symbols-outlined text-[16px] text-tertiary">
                    star
                  </span>
                  <span>100% On-time chair turnover</span>
                </div>
              </div>

              {/* Daily Revenue KPI */}
              <div className="flex flex-col justify-between p-space-md bg-inverse-surface text-inverse-on-surface rounded-xl shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between text-surface-container-highest">
                  <span className="font-label-sm uppercase tracking-wider">
                    Today&apos;s Estimated Revenue
                  </span>
                  <span className="material-symbols-outlined text-inverse-primary text-[20px]">
                    account_balance_wallet
                  </span>
                </div>
                <div className="my-space-sm">
                  <div className="flex items-baseline gap-space-xs">
                    <span className="font-headline-lg text-headline-lg font-bold text-inverse-on-surface">
                      ${totalRevenue.toFixed(2)}
                    </span>
                    <span className="font-label-sm text-label-sm text-inverse-primary uppercase tracking-widest font-bold">
                      Live
                    </span>
                  </div>
                  <div className="flex items-center gap-space-md mt-1 text-surface-container-highest font-label-md">
                    <span>
                      Cash:{' '}
                      <strong className="text-inverse-on-surface font-semibold">
                        ${revenue.cash}
                      </strong>
                    </span>
                    <span>
                      Card:{' '}
                      <strong className="text-inverse-on-surface font-semibold">
                        ${revenue.card}
                      </strong>
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between font-label-sm text-surface-container-highest pt-space-xs">
                  <span>Target: ${revenue.target.toFixed(2)}</span>
                  <span className="text-inverse-primary font-bold">
                    {targetPct}% reached
                  </span>
                </div>
              </div>
            </div>

            {/* Operational Two-Column Grid: Queue & Appointments */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter mt-space-lg">
              {/* LEFT PANEL: FAST WALK-IN QUEUE SYSTEM (5 cols) */}
              <div
                className="lg:col-span-5 flex flex-col gap-space-md"
                id="walkin-section"
              >
                {/* Rapid Walk-In Input Form */}
                <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm">
                  <div className="flex items-center justify-between mb-space-sm">
                    <div className="flex items-center gap-space-xs">
                      <span className="w-2 h-2 rounded-full bg-primary"></span>
                      <h2 className="font-headline-sm text-headline-sm text-on-surface tracking-tight">
                        Express Walk-In Entry
                      </h2>
                    </div>
                    <span className="font-label-sm text-label-sm uppercase text-on-surface-variant tracking-wider">
                      30-Sec Intake
                    </span>
                  </div>

                  <form
                    className="flex flex-col gap-space-xs"
                    onSubmit={handleWalkInSubmit}
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-xs">
                      <div>
                        <label className="block font-label-sm text-label-sm uppercase text-on-surface-variant mb-1 font-semibold">
                          Client Name
                        </label>
                        <input
                          ref={walkinNameRef}
                          className="w-full bg-surface-container-low px-space-sm py-2 rounded text-on-surface font-body-sm focus:outline-none focus:bg-surface-container-lowest shadow-inner transition-colors"
                          placeholder="e.g. Jordan Miller"
                          required
                          type="text"
                          value={walkinName}
                          onChange={(e) => setWalkinName(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="block font-label-sm text-label-sm uppercase text-on-surface-variant mb-1 font-semibold">
                          Phone (SMS Alert)
                        </label>
                        <input
                          className="w-full bg-surface-container-low px-space-sm py-2 rounded text-on-surface font-body-sm focus:outline-none focus:bg-surface-container-lowest shadow-inner transition-colors"
                          placeholder="(210) 000-0000"
                          type="tel"
                          value={walkinPhone}
                          onChange={(e) => setWalkinPhone(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-xs mt-1">
                      <div>
                        <label className="block font-label-sm text-label-sm uppercase text-on-surface-variant mb-1 font-semibold">
                          Service
                        </label>
                        <select
                          className="w-full bg-surface-container-low px-space-sm py-2 rounded text-on-surface font-body-sm focus:outline-none focus:bg-surface-container-lowest shadow-inner transition-colors"
                          value={walkinService}
                          onChange={(e) => setWalkinService(e.target.value)}
                        >
                          <option value="Skin Fade ($35 · 45m)">
                            Skin Fade ($35 · 45m)
                          </option>
                          <option value="Classic Taper Cut ($30 · 40m)">
                            Classic Taper ($30 · 40m)
                          </option>
                          <option value="Beard Sculpt & Shave ($20 · 25m)">
                            Beard Sculpt ($20 · 25m)
                          </option>
                          <option value="Full BlackLine Combo ($50 · 60m)">
                            BlackLine Combo ($50 · 60m)
                          </option>
                          <option value="Junior Cut ($25 · 30m)">
                            Junior Cut ($25 · 30m)
                          </option>
                        </select>
                      </div>
                      <div>
                        <label className="block font-label-sm text-label-sm uppercase text-on-surface-variant mb-1 font-semibold">
                          Chair Routing
                        </label>
                        <select
                          className="w-full bg-surface-container-low px-space-sm py-2 rounded text-on-surface font-body-sm focus:outline-none focus:bg-surface-container-lowest shadow-inner transition-colors"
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
                      className="mt-space-xs w-full py-2 bg-on-secondary-fixed text-on-secondary rounded font-headline-sm text-body-sm font-semibold hover:bg-inverse-surface transition-colors flex items-center justify-center gap-space-xs shadow-sm"
                      type="submit"
                    >
                      <span className="material-symbols-outlined text-[18px]">
                        add_circle
                      </span>
                      <span>Add to Live Queue</span>
                    </button>
                  </form>
                </div>

                {/* Real-Time Queue Monitor */}
                <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex flex-col flex-1">
                  <div className="flex items-center justify-between pb-space-sm">
                    <div>
                      <h3 className="font-headline-sm text-headline-sm text-on-surface">
                        Waiting Lounge
                      </h3>
                      <span className="font-body-sm text-body-sm text-on-surface-variant">
                        Live patron position &amp; countdown
                      </span>
                    </div>
                    <span className="px-space-sm py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed font-label-sm font-bold">
                      {queue.length} WAITING
                    </span>
                  </div>

                  <div className="flex flex-col gap-space-xs mt-space-xs overflow-y-auto max-h-[480px]">
                    {queue.length === 0 ? (
                      <div className="p-space-md rounded-lg bg-surface-container-low text-center text-on-surface-variant font-body-sm">
                        Waiting lounge is currently clear.
                      </div>
                    ) : (
                      queue.map((item, idx) => (
                        <div
                          key={item.id}
                          className="flex flex-col p-space-sm rounded-lg bg-surface-container-low hover:bg-surface-container transition-colors"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-space-sm">
                              <span
                                className={`w-6 h-6 rounded-full font-label-md flex items-center justify-center font-bold ${
                                  idx === 0
                                    ? 'bg-primary text-on-primary'
                                    : 'bg-surface-container-highest text-on-surface'
                                }`}
                              >
                                {idx + 1}
                              </span>
                              <div>
                                <div className="flex items-center gap-space-xs">
                                  <span className="font-headline-sm text-body-md font-bold text-on-surface">
                                    {item.name}
                                  </span>
                                  <span className="font-label-sm text-label-sm text-on-surface-variant font-mono">
                                    • {item.phone}
                                  </span>
                                </div>
                                <span className="font-body-sm text-body-sm text-on-surface-variant">
                                  {item.service} · {item.barber}
                                </span>
                              </div>
                            </div>
                            <div className="text-right">
                              <span
                                className={`inline-flex items-center gap-1 font-label-sm text-label-sm font-bold px-2 py-0.5 rounded ${
                                  idx === 0 || item.isPriority
                                    ? 'text-primary bg-primary-fixed'
                                    : 'text-on-surface bg-surface-container-high'
                                }`}
                              >
                                <span className="material-symbols-outlined text-[14px]">
                                  timer
                                </span>{' '}
                                {item.waitText}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center justify-between mt-space-sm pt-space-xs">
                            <span className="font-label-sm text-on-surface-variant">
                              Status:{' '}
                              <strong
                                className={
                                  idx === 0 || item.status === 'In Chair'
                                    ? 'text-primary font-bold'
                                    : 'text-on-surface'
                                }
                              >
                                {item.status}
                              </strong>
                            </span>
                            <div className="flex items-center gap-space-xs">
                              <button
                                type="button"
                                disabled={item.activeAction === 'call'}
                                onClick={() =>
                                  updateQueueItemStatus(item.id, 'Called', 'call')
                                }
                                className={`px-2.5 py-1 rounded bg-surface-container-high text-on-surface font-label-sm hover:bg-surface-container-highest transition-colors ${
                                  item.activeAction === 'call' ? 'opacity-50' : ''
                                }`}
                              >
                                {item.activeAction === 'call' ? 'Active' : 'Call'}
                              </button>
                              <button
                                type="button"
                                disabled={item.activeAction === 'chair'}
                                onClick={() =>
                                  updateQueueItemStatus(item.id, 'In Chair', 'chair')
                                }
                                className={`px-2.5 py-1 rounded bg-primary text-on-primary font-label-sm font-bold hover:opacity-90 transition-opacity ${
                                  item.activeAction === 'chair' ? 'opacity-50' : ''
                                }`}
                              >
                                {item.activeAction === 'chair' ? 'Active' : 'To Chair'}
                              </button>
                              <button
                                type="button"
                                onClick={() => removeQueueItem(item.id)}
                                className="p-1 rounded text-on-surface-variant hover:text-error hover:bg-error-container/30 transition-colors"
                                title="Cancel/No Show"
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

                  <div className="mt-auto pt-space-md flex items-center justify-between text-on-surface-variant font-label-sm">
                    <span>SMS automated notifications are active</span>
                    <span className="text-primary font-semibold">
                      Twillio Gateway: OK
                    </span>
                  </div>
                </div>
              </div>

              {/* RIGHT PANEL: APPOINTMENT SCHEDULE & CHAIR ROSTER (7 cols) */}
              <div
                className="lg:col-span-7 flex flex-col gap-space-md"
                id="chair-roster-section"
              >
                {/* Chair Overview Card Strip */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-space-sm">
                  {chairs.map((chair) => (
                    <div
                      key={chair.id}
                      className="p-space-sm bg-surface-container-lowest rounded-xl shadow-sm flex flex-col justify-between"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-label-sm uppercase tracking-wider text-on-surface-variant">
                          {chair.chairLabel}
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleChairStatus(chair.id)}
                          title="Click to toggle chair availability"
                          className={`px-2 py-0.5 rounded-full font-label-sm font-bold transition-colors ${
                            chair.status === 'BUSY'
                              ? 'bg-primary/20 text-primary'
                              : 'bg-inverse-primary/30 text-primary-container'
                          }`}
                        >
                          {chair.status}
                        </button>
                      </div>
                      <div className="flex items-center gap-space-xs my-space-xs">
                        <img
                          alt={chair.name}
                          className="w-10 h-10 rounded-full object-cover shadow-sm"
                          src={chair.avatar}
                        />
                        <div>
                          <span className="font-headline-sm text-body-md font-bold text-on-surface block">
                            {chair.name}
                          </span>
                          <span
                            className={`font-label-sm text-label-sm ${
                              chair.roleAccent === 'primary'
                                ? 'text-primary'
                                : 'text-secondary'
                            }`}
                          >
                            {chair.role}
                          </span>
                        </div>
                      </div>
                      <div className="bg-surface-container-low p-2 rounded text-on-surface font-label-sm flex items-center justify-between">
                        <span
                          className={`truncate ${
                            chair.status === 'READY'
                              ? 'text-on-surface-variant'
                              : ''
                          }`}
                        >
                          {chair.currentLabel}
                        </span>
                        <span
                          className={`font-bold ${
                            chair.status === 'READY'
                              ? 'text-primary'
                              : 'text-on-surface'
                          }`}
                        >
                          {chair.timeRemaining}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Schedule Matrix & Interactive Table */}
                <div
                  className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex-1 flex flex-col"
                  id="schedule-flow-section"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-xs pb-space-sm">
                    <div>
                      <h3 className="font-headline-sm text-headline-sm text-on-surface">
                        Daily Booking Flow
                      </h3>
                      <span className="font-body-sm text-body-sm text-on-surface-variant">
                        Confirmed appointments &amp; chair assignments
                      </span>
                    </div>

                    <div className="flex items-center gap-space-xs">
                      <select
                        className="bg-surface-container-low px-space-sm py-1.5 rounded text-on-surface font-label-sm font-semibold focus:outline-none focus:bg-surface-container-highest transition-colors"
                        value={barberFilter}
                        onChange={(e) => setBarberFilter(e.target.value)}
                      >
                        <option value="all">All Chairs (3)</option>
                        <option value="Marcus">Chair 1: Marcus</option>
                        <option value="Alex">Chair 2: Alex</option>
                        <option value="Elena">Chair 3: Elena</option>
                      </select>
                      <select
                        className="bg-surface-container-low px-space-sm py-1.5 rounded text-on-surface font-label-sm font-semibold focus:outline-none focus:bg-surface-container-highest transition-colors"
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                      >
                        <option value="all">All Statuses</option>
                        <option value="Checked In">Checked In</option>
                        <option value="Confirmed">Confirmed</option>
                        <option value="Completed">Completed</option>
                      </select>
                    </div>
                  </div>

                  {/* Schedule Items Table List */}
                  <div className="flex flex-col gap-space-xs overflow-y-auto max-h-[440px] pr-1">
                    {filteredAppointments.map((appt) => {
                      const isCompleted = appt.status === 'Completed';
                      const isCheckedIn = appt.status === 'Checked In';

                      return (
                        <div
                          key={appt.id}
                          className="flex flex-col md:flex-row md:items-center justify-between p-space-sm rounded-lg bg-surface-container-low hover:bg-surface-container transition-colors"
                        >
                          <div
                            className={`flex items-start md:items-center gap-space-sm ${
                              isCompleted ? 'opacity-75' : ''
                            }`}
                          >
                            <div
                              className={`flex flex-col items-center justify-center w-14 py-1 rounded ${
                                isCompleted
                                  ? 'bg-surface-container-highest text-on-surface-variant'
                                  : 'bg-surface-container-high text-on-surface'
                              }`}
                            >
                              <span className="font-headline-sm text-body-md font-bold leading-tight">
                                {appt.time}
                              </span>
                              <span className="font-label-sm text-label-sm uppercase text-on-surface-variant">
                                {appt.period}
                              </span>
                            </div>

                            <div>
                              <div className="flex items-center gap-space-xs">
                                <button
                                  type="button"
                                  onClick={() =>
                                    openCustomerHistoryModal(
                                      appt.clientName,
                                      appt.phone,
                                      appt.barberFullName
                                    )
                                  }
                                  className="font-headline-sm text-body-md font-bold text-on-surface hover:text-primary transition-colors flex items-center gap-1 group text-left"
                                  title="View Client Profile & History"
                                >
                                  <span>{appt.clientName}</span>
                                  <span className="material-symbols-outlined text-[14px] text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                                    open_in_new
                                  </span>
                                </button>

                                {isCheckedIn && (
                                  <span className="px-2 py-0.5 rounded text-primary-container bg-primary-fixed font-label-sm font-bold">
                                    Checked-In
                                  </span>
                                )}
                                {appt.status === 'Confirmed' && (
                                  <span className="px-2 py-0.5 rounded bg-surface-container-high text-on-surface font-label-sm font-semibold">
                                    Confirmed
                                  </span>
                                )}
                                {isCompleted && (
                                  <span className="px-2 py-0.5 rounded bg-secondary-container text-on-secondary-container font-label-sm font-semibold">
                                    Completed
                                  </span>
                                )}
                              </div>

                              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                                <span>{appt.service}</span>
                                <span>•</span>
                                <span>{appt.chairLabel}</span>
                                <span>•</span>
                                <span className="font-semibold text-on-surface font-mono">
                                  ${Number(appt.price).toFixed(2)}
                                  {isCompleted && appt.settledMethod
                                    ? ` · Settled (${appt.settledMethod})`
                                    : ''}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-space-xs mt-space-xs md:mt-0 self-end md:self-center">
                            {isCompleted ? (
                              <span className="material-symbols-outlined text-primary text-[20px]">
                                check_circle
                              </span>
                            ) : (
                              <>
                                {appt.status === 'Confirmed' && (
                                  <button
                                    type="button"
                                    onClick={() => markAppointmentCheckedIn(appt.id)}
                                    className="px-space-sm py-1.5 rounded bg-surface-container-high text-on-surface font-label-sm font-semibold hover:bg-surface-container-highest transition-colors"
                                  >
                                    Check-In
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() =>
                                    openPaymentModal(
                                      appt.clientName,
                                      appt.service,
                                      appt.price
                                    )
                                  }
                                  className={
                                    isCheckedIn
                                      ? 'px-space-sm py-1.5 rounded bg-primary text-on-primary font-label-sm font-semibold hover:opacity-95 transition-opacity flex items-center gap-1 shadow-sm'
                                      : 'px-space-sm py-1.5 rounded bg-surface-container-high text-on-surface font-label-sm font-semibold hover:bg-surface-container-highest transition-colors'
                                  }
                                >
                                  {isCheckedIn && (
                                    <span className="material-symbols-outlined text-[16px]">
                                      receipt_long
                                    </span>
                                  )}
                                  <span>{isCheckedIn ? 'Payment' : 'Pay'}</span>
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
                                  className="p-1.5 rounded bg-surface-container-high text-on-surface hover:text-primary hover:bg-surface-container-highest transition-colors"
                                  title="Send SMS Reminder"
                                >
                                  <span className="material-symbols-outlined text-[18px]">
                                    sms
                                  </span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    showNotification(
                                      `Reschedule drawer opened for ${appt.clientName} (${appt.time} ${appt.period}).`
                                    )
                                  }
                                  className="p-1.5 rounded bg-surface-container-high text-on-surface hover:bg-surface-container-highest transition-colors"
                                  title="Reschedule"
                                >
                                  <span className="material-symbols-outlined text-[18px]">
                                    edit_calendar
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
            </div>

            {/* Section 3: Revenue Insights & Fast Service Catalog Rates */}
            <div
              className="grid grid-cols-1 lg:grid-cols-12 gap-gutter mt-space-lg"
              id="catalog-rates-section"
            >
              {/* Service Catalog & Quick Rates Adjustment (7 cols) */}
              <div className="lg:col-span-7 bg-surface-container-lowest rounded-xl p-space-md shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-xs pb-space-sm">
                  <div>
                    <h3 className="font-headline-sm text-headline-sm text-on-surface">
                      Service Catalog &amp; Active Rates
                    </h3>
                    <span className="font-body-sm text-body-sm text-on-surface-variant">
                      Instant on-the-fly price and duration adjustment
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAddServiceModalOpen(true)}
                    className="px-space-sm py-1.5 rounded bg-surface-container-high text-on-surface font-label-sm font-semibold hover:bg-surface-container-highest transition-colors flex items-center gap-1 self-start sm:self-center"
                  >
                    <span className="material-symbols-outlined text-[16px]">
                      add
                    </span>{' '}
                    Add Service
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-sm mt-space-xs">
                  {adminCatalog.map((item) => (
                    <div
                      key={item.id}
                      className="p-space-sm rounded-lg bg-surface-container-low flex flex-col justify-between hover:bg-surface-container transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-headline-sm text-body-md font-bold text-on-surface">
                          {item.name}
                        </span>
                        <label className="relative inline-flex items-center cursor-pointer">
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
                          <div className="w-9 h-5 bg-surface-container-highest peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary"></div>
                        </label>
                      </div>
                      <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                        {item.description}
                      </p>
                      <div className="flex items-center justify-between mt-space-sm pt-space-xs">
                        <div className="flex items-center gap-1">
                          <span className="font-label-sm text-on-surface-variant">
                            $
                          </span>
                          <input
                            className="w-14 bg-surface-container-highest px-1.5 py-0.5 rounded font-mono font-bold text-on-surface text-body-sm focus:outline-none focus:ring-1 focus:ring-primary"
                            type="number"
                            value={item.price}
                            onChange={(e) =>
                              updateCatalogItem(item.id, {
                                price: Number(e.target.value),
                              })
                            }
                          />
                        </div>
                        <div className="flex items-center gap-1 font-label-sm text-on-surface-variant">
                          <span className="material-symbols-outlined text-[16px]">
                            schedule
                          </span>
                          <input
                            className="w-12 bg-surface-container-highest px-1.5 py-0.5 rounded font-mono font-bold text-on-surface text-body-sm focus:outline-none focus:ring-1 focus:ring-primary"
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

              {/* Revenue Snapshot Chart & Breakdown (5 cols) */}
              <div className="lg:col-span-5 bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex flex-col justify-between">
                <div className="flex items-center justify-between pb-space-xs">
                  <div>
                    <h3 className="font-headline-sm text-headline-sm text-on-surface">
                      Weekly Revenue Pacing
                    </h3>
                    <span className="font-body-sm text-body-sm text-on-surface-variant">
                      Current weekly gross: ${weeklyGross.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                  <span className="material-symbols-outlined text-primary text-[22px]">
                    trending_up
                  </span>
                </div>

                <div className="py-space-md">
                  <svg className="w-full h-32 overflow-visible" viewBox="0 0 320 120">
                    <line
                      className="text-surface-container-high"
                      stroke="currentColor"
                      strokeDasharray="3,3"
                      x1="0"
                      x2="320"
                      y1="20"
                      y2="20"
                    ></line>
                    <line
                      className="text-surface-container-high"
                      stroke="currentColor"
                      strokeDasharray="3,3"
                      x1="0"
                      x2="320"
                      y1="60"
                      y2="60"
                    ></line>
                    <line
                      className="text-surface-container-high"
                      stroke="currentColor"
                      x1="0"
                      x2="320"
                      y1="100"
                      y2="100"
                    ></line>
                    {/* Mon: $410 */}
                    <rect
                      className="fill-surface-container-high hover:fill-primary transition-colors cursor-pointer"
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
                    {/* Tue: $490 */}
                    <rect
                      className="fill-surface-container-high hover:fill-primary transition-colors cursor-pointer"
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
                    {/* Wed: $520 */}
                    <rect
                      className="fill-surface-container-high hover:fill-primary transition-colors cursor-pointer"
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
                    {/* Thu (Today): Dynamic */}
                    <rect
                      className="fill-primary hover:opacity-90 transition-opacity cursor-pointer"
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
                    {/* Fri: Est $680 */}
                    <rect
                      className="fill-surface-container hover:fill-primary transition-colors cursor-pointer"
                      height="82"
                      opacity="0.5"
                      rx="3"
                      width="24"
                      x="195"
                      y="18"
                    >
                      <title>Fri (Projected): $680.00</title>
                    </rect>
                    <text
                      className="text-[10px] font-mono fill-secondary"
                      textAnchor="middle"
                      x="207"
                      y="115"
                    >
                      FRI
                    </text>
                    {/* Sat: Est $785 */}
                    <rect
                      className="fill-surface-container hover:fill-primary transition-colors cursor-pointer"
                      height="90"
                      opacity="0.5"
                      rx="3"
                      width="24"
                      x="240"
                      y="10"
                    >
                      <title>Sat (Projected): $785.00</title>
                    </rect>
                    <text
                      className="text-[10px] font-mono fill-secondary"
                      textAnchor="middle"
                      x="252"
                      y="115"
                    >
                      SAT
                    </text>
                    {/* Sun: Closed */}
                    <rect
                      className="fill-surface-container-highest"
                      height="2"
                      rx="1"
                      width="24"
                      x="285"
                      y="98"
                    ></rect>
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

                <div className="bg-surface-container-low p-space-sm rounded-lg flex items-center justify-between font-label-sm">
                  <div className="flex items-center gap-space-xs">
                    <span className="w-3 h-3 rounded-sm bg-primary"></span>
                    <span className="text-on-surface">
                      Card Settlements:{' '}
                      {Math.round((revenue.card / totalRevenue) * 100)}%
                    </span>
                  </div>
                  <div className="flex items-center gap-space-xs">
                    <span className="w-3 h-3 rounded-sm bg-secondary"></span>
                    <span className="text-on-surface">
                      Cash in Drawer: ${revenue.cash.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Section 4: Business Profile & Automated Buffer Rules */}
            <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm mt-space-lg">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-space-md">
                <div className="flex items-start gap-space-md">
                  <div className="w-12 h-12 rounded-xl bg-surface-container flex items-center justify-center text-primary shrink-0">
                    <span className="material-symbols-outlined text-[28px]">
                      storefront
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <div className="flex items-center gap-space-xs">
                      <h4 className="font-headline-sm text-body-lg font-bold text-on-surface">
                        BlackLine Studios Barbershop
                      </h4>
                      <span className="px-2 py-0.5 rounded bg-primary-fixed text-on-primary-fixed font-label-sm font-bold">
                        VERIFIED HQ
                      </span>
                    </div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                      1214 Babcock Rd, San Antonio, TX 78201 ·{' '}
                      <a
                        className="text-primary hover:underline font-semibold font-mono"
                        href="tel:2104385973"
                      >
                        +1 210-438-5973
                      </a>
                    </p>
                    <div className="flex flex-wrap items-center gap-x-space-md gap-y-1 mt-space-xs font-label-sm text-on-surface-variant">
                      <span className="flex items-center gap-1">
                        <span className="material-symbols-outlined text-[16px] text-primary">
                          schedule
                        </span>{' '}
                        Mon - Sat: 11:00 AM – 7:00 PM
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="material-symbols-outlined text-[16px] text-error">
                          event_busy
                        </span>{' '}
                        Sunday: Closed
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-space-sm bg-surface-container-low p-space-sm rounded-lg">
                  <div className="flex flex-col">
                    <span className="font-label-sm text-label-sm uppercase text-on-surface-variant font-bold">
                      Cut Buffer Guard
                    </span>
                    <span className="font-body-sm text-body-sm font-semibold text-on-surface">
                      {bufferMins} Min Cushion Active
                    </span>
                  </div>
                  <div className="h-8 w-px bg-surface-container-high mx-space-xs hidden sm:block"></div>
                  <div className="flex flex-col">
                    <span className="font-label-sm text-label-sm uppercase text-on-surface-variant font-bold">
                      Double-Booking Shield
                    </span>
                    <span className="font-body-sm text-body-sm font-semibold text-primary">
                      {doubleBookingShield ? 'Auto-Prevent Enabled' : 'Manual Mode'}
                    </span>
                  </div>
                  <div className="h-8 w-px bg-surface-container-high mx-space-xs hidden sm:block"></div>
                  <button
                    type="button"
                    onClick={() => setRulesModalOpen(true)}
                    className="px-space-sm py-1.5 rounded bg-surface-container-high text-on-surface font-label-sm font-semibold hover:bg-surface-container-highest transition-colors"
                  >
                    Configure Rules
                  </button>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* MODAL 1: Quick Payment Settlement Dialog */}
      {paymentModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-inverse-surface/60 backdrop-blur-sm">
          <div className="bg-surface-container-lowest w-full max-w-md p-space-lg rounded-xl shadow-2xl m-space-md">
            <div className="flex items-center justify-between pb-space-sm">
              <div className="flex items-center gap-space-xs">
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

            <div className="my-space-sm bg-surface-container-low p-space-sm rounded-lg">
              <div className="flex justify-between text-body-sm font-semibold text-on-surface">
                <span>{paymentModal.clientName}</span>
                <span>{paymentModal.serviceName}</span>
              </div>
              <div className="flex justify-between text-label-sm text-on-surface-variant mt-1">
                <span>Base Fee:</span>
                <span className="font-mono font-bold text-on-surface">
                  ${paymentModal.basePrice.toFixed(2)}
                </span>
              </div>
            </div>

            <form
              className="flex flex-col gap-space-sm"
              onSubmit={handlePaymentSubmit}
            >
              <div>
                <label className="block font-label-sm uppercase text-on-surface-variant mb-1 font-semibold">
                  Payment Method
                </label>
                <div className="grid grid-cols-3 gap-space-xs">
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
                          setPaymentModal((prev) => ({
                            ...prev,
                            method: m.value,
                          }))
                        }
                        className={`flex flex-col items-center justify-center p-2 rounded cursor-pointer transition-colors ${
                          active
                            ? 'bg-surface-container-high ring-1 ring-primary'
                            : 'bg-surface-container hover:bg-surface-container-high'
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
              </div>

              <div className="grid grid-cols-2 gap-space-xs">
                <div>
                  <label className="block font-label-sm uppercase text-on-surface-variant mb-1 font-semibold">
                    Tip Amount
                  </label>
                  <div className="flex items-center gap-1 bg-surface-container-low px-2 py-1.5 rounded">
                    <span className="font-label-sm text-on-surface-variant">$</span>
                    <input
                      className="w-full bg-transparent font-mono text-on-surface focus:outline-none"
                      type="number"
                      value={paymentModal.tip}
                      onChange={(e) =>
                        setPaymentModal((prev) => ({
                          ...prev,
                          tip: e.target.value,
                        }))
                      }
                    />
                  </div>
                </div>
                <div>
                  <label className="block font-label-sm uppercase text-on-surface-variant mb-1 font-semibold">
                    Discount
                  </label>
                  <div className="flex items-center gap-1 bg-surface-container-low px-2 py-1.5 rounded">
                    <span className="font-label-sm text-on-surface-variant">$</span>
                    <input
                      className="w-full bg-transparent font-mono text-on-surface focus:outline-none"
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
              </div>

              <div className="flex items-center justify-between p-space-sm bg-surface-container rounded-lg mt-space-xs">
                <span className="font-headline-sm text-body-md font-bold text-on-surface">
                  Total Charged
                </span>
                <span className="font-headline-lg text-headline-sm font-bold text-primary font-mono">
                  ${paymentTotal.toFixed(2)}
                </span>
              </div>

              <button
                className="w-full py-2.5 rounded bg-primary text-on-primary font-headline-sm text-body-sm font-semibold hover:opacity-95 transition-opacity shadow-sm flex items-center justify-center gap-space-xs"
                type="submit"
              >
                <span className="material-symbols-outlined text-[18px]">
                  check_circle
                </span>{' '}
                Complete &amp; Print Receipt
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: Create New Appointment Dialog */}
      {apptModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-inverse-surface/60 backdrop-blur-sm">
          <div className="bg-surface-container-lowest w-full max-w-md p-space-lg rounded-xl shadow-2xl m-space-md">
            <div className="flex items-center justify-between pb-space-sm">
              <div className="flex items-center gap-space-xs">
                <span className="material-symbols-outlined text-primary">
                  edit_calendar
                </span>
                <h3 className="font-headline-sm text-headline-sm text-on-surface">
                  Book Appointment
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

            <form
              className="flex flex-col gap-space-xs mt-space-xs"
              onSubmit={handleNewApptSubmit}
            >
              <div>
                <label className="block font-label-sm uppercase text-on-surface-variant mb-1 font-semibold">
                  Client Full Name
                </label>
                <input
                  className="w-full bg-surface-container-low px-space-sm py-2 rounded text-on-surface font-body-sm focus:outline-none focus:bg-surface-container-lowest"
                  placeholder="e.g. Hector Ramos"
                  required
                  type="text"
                  value={newApptName}
                  onChange={(e) => setNewApptName(e.target.value)}
                />
              </div>
              <div>
                <label className="block font-label-sm uppercase text-on-surface-variant mb-1 font-semibold">
                  Client Phone
                </label>
                <input
                  className="w-full bg-surface-container-low px-space-sm py-2 rounded text-on-surface font-body-sm focus:outline-none focus:bg-surface-container-lowest"
                  placeholder="(210) 555-0199"
                  required
                  type="tel"
                  value={newApptPhone}
                  onChange={(e) => setNewApptPhone(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-2 gap-space-xs">
                <div>
                  <label className="block font-label-sm uppercase text-on-surface-variant mb-1 font-semibold">
                    Time Slot
                  </label>
                  <input
                    className="w-full bg-surface-container-low px-space-sm py-2 rounded text-on-surface font-body-sm focus:outline-none focus:bg-surface-container-lowest"
                    type="time"
                    value={newApptTime}
                    onChange={(e) => setNewApptTime(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block font-label-sm uppercase text-on-surface-variant mb-1 font-semibold">
                    Assigned Chair
                  </label>
                  <select
                    className="w-full bg-surface-container-low px-space-sm py-2 rounded text-on-surface font-body-sm focus:outline-none focus:bg-surface-container-lowest"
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
                  Selected Service
                </label>
                <select
                  className="w-full bg-surface-container-low px-space-sm py-2 rounded text-on-surface font-body-sm focus:outline-none focus:bg-surface-container-lowest"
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
                className="mt-space-sm w-full py-2.5 rounded bg-on-secondary-fixed text-on-secondary font-headline-sm text-body-sm font-semibold hover:bg-inverse-surface transition-colors shadow-sm"
                type="submit"
              >
                Confirm Chair Booking
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: Customer History & Profile Drawer / Dialog */}
      {historyModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-inverse-surface/60 backdrop-blur-sm">
          <div className="bg-surface-container-lowest w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col p-space-lg rounded-xl shadow-2xl m-space-md">
            <div className="flex items-center justify-between pb-space-sm border-b border-surface-container-high">
              <div className="flex items-center gap-space-sm">
                <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
                  <span className="material-symbols-outlined text-[24px]">
                    person
                  </span>
                </div>
                <div>
                  <div className="flex items-center gap-space-xs">
                    <h3 className="font-headline-sm text-headline-sm text-on-surface">
                      {historyModal.clientName}
                    </h3>
                    <span className="px-2 py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed font-label-sm font-bold">
                      VIP PATRON
                    </span>
                  </div>
                  <span className="font-label-sm text-label-sm text-on-surface-variant font-mono">
                    {historyModal.phone} · Client since Mar 2023
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  setHistoryModal((prev) => ({ ...prev, open: false }))
                }
                className="p-1.5 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-space-xs py-space-sm">
              <div className="bg-surface-container-low p-space-sm rounded-lg flex flex-col">
                <span className="font-label-sm uppercase text-on-surface-variant">
                  Total Visits
                </span>
                <span className="font-headline-sm text-body-lg font-bold text-on-surface">
                  14 cuts
                </span>
              </div>
              <div className="bg-surface-container-low p-space-sm rounded-lg flex flex-col">
                <span className="font-label-sm uppercase text-on-surface-variant">
                  Lifetime Spend
                </span>
                <span className="font-headline-sm text-body-lg font-bold text-primary font-mono">
                  $560.00
                </span>
              </div>
              <div className="bg-surface-container-low p-space-sm rounded-lg flex flex-col">
                <span className="font-label-sm uppercase text-on-surface-variant">
                  Primary Barber
                </span>
                <span className="font-headline-sm text-body-sm font-bold text-on-surface truncate">
                  {historyModal.barber}
                </span>
              </div>
              <div className="bg-surface-container-low p-space-sm rounded-lg flex flex-col">
                <span className="font-label-sm uppercase text-on-surface-variant">
                  Cadence
                </span>
                <span className="font-headline-sm text-body-sm font-bold text-on-surface">
                  Every ~16 days
                </span>
              </div>
            </div>

            <div className="bg-surface-container-high/40 p-space-sm rounded-lg my-space-xs border border-outline-variant/30">
              <div className="flex items-center gap-space-xs text-primary mb-1">
                <span className="material-symbols-outlined text-[16px]">
                  stylus_note
                </span>
                <span className="font-label-sm uppercase font-bold tracking-wider">
                  Stylist Formula &amp; Preferences
                </span>
              </div>
              <p className="font-body-sm text-body-sm text-on-surface">
                #1.5 low skin fade on sides, textured crop on top with shear taper.
                Natural squared neckline, beard lined with straight razor &amp;
                finished with tea tree oil. Prefers no peppermint spray.
              </p>
            </div>

            <div className="flex flex-col flex-1 overflow-y-auto max-h-[260px] pr-1 mt-space-xs">
              <span className="font-label-sm uppercase text-on-surface-variant font-semibold mb-space-xs tracking-wider">
                Past Visit Ledger (Recorded at 1214 Babcock)
              </span>
              <div className="flex flex-col gap-space-xs">
                <div className="p-space-sm rounded-lg bg-surface-container-low flex flex-col sm:flex-row sm:items-center justify-between gap-space-xs">
                  <div className="flex flex-col">
                    <div className="flex items-center gap-space-xs">
                      <span className="font-headline-sm text-body-sm font-bold text-on-surface">
                        Skin Fade + Hot Towel Beard Shape
                      </span>
                      <span className="font-label-sm text-label-sm text-on-surface-variant font-mono">
                        Oct 10, 2024
                      </span>
                    </div>
                    <span className="font-body-sm text-body-sm text-on-surface-variant">
                      Chair 1 ({historyModal.barber}) · Settled (Card •••• 4018)
                    </span>
                  </div>
                  <div className="flex items-center gap-space-sm">
                    <span className="font-headline-sm text-body-md font-bold text-on-surface font-mono">
                      $40.00
                    </span>
                    <span className="text-[11px] font-label-sm px-1.5 py-0.5 rounded bg-surface-container-high text-on-surface">
                      + $8 Tip
                    </span>
                  </div>
                </div>

                <div className="p-space-sm rounded-lg bg-surface-container-low flex flex-col sm:flex-row sm:items-center justify-between gap-space-xs">
                  <div className="flex flex-col">
                    <div className="flex items-center gap-space-xs">
                      <span className="font-headline-sm text-body-sm font-bold text-on-surface">
                        BlackLine Signature Combo
                      </span>
                      <span className="font-label-sm text-label-sm text-on-surface-variant font-mono">
                        Sep 22, 2024
                      </span>
                    </div>
                    <span className="font-body-sm text-body-sm text-on-surface-variant">
                      Chair 1 ({historyModal.barber}) · Settled (Cash)
                    </span>
                  </div>
                  <div className="flex items-center gap-space-sm">
                    <span className="font-headline-sm text-body-md font-bold text-on-surface font-mono">
                      $50.00
                    </span>
                    <span className="text-[11px] font-label-sm px-1.5 py-0.5 rounded bg-surface-container-high text-on-surface">
                      + $10 Tip
                    </span>
                  </div>
                </div>

                <div className="p-space-sm rounded-lg bg-surface-container-low flex flex-col sm:flex-row sm:items-center justify-between gap-space-xs">
                  <div className="flex flex-col">
                    <div className="flex items-center gap-space-xs">
                      <span className="font-headline-sm text-body-sm font-bold text-on-surface">
                        Skin Fade Maintenance
                      </span>
                      <span className="font-label-sm text-label-sm text-on-surface-variant font-mono">
                        Sep 06, 2024
                      </span>
                    </div>
                    <span className="font-body-sm text-body-sm text-on-surface-variant">
                      Chair 1 ({historyModal.barber}) · Settled (Card •••• 4018)
                    </span>
                  </div>
                  <div className="flex items-center gap-space-sm">
                    <span className="font-headline-sm text-body-md font-bold text-on-surface font-mono">
                      $35.00
                    </span>
                    <span className="text-[11px] font-label-sm px-1.5 py-0.5 rounded bg-surface-container-high text-on-surface">
                      + $7 Tip
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-space-md mt-space-sm border-t border-surface-container-high flex flex-wrap items-center justify-between gap-space-xs">
              <button
                type="button"
                onClick={() => {
                  setHistoryModal((prev) => ({ ...prev, open: false }));
                  setNewApptName(historyModal.clientName);
                  setNewApptPhone(historyModal.phone);
                  setApptModalOpen(true);
                }}
                className="px-space-md py-2 rounded bg-surface-container-high text-on-surface font-headline-sm text-body-sm font-semibold hover:bg-surface-container-highest transition-colors flex items-center gap-space-xs"
              >
                <span className="material-symbols-outlined text-[18px]">
                  calendar_today
                </span>
                <span>Book Next Visit</span>
              </button>
              <div className="flex items-center gap-space-xs">
                <button
                  type="button"
                  onClick={() => {
                    const { clientName, phone, barber } = historyModal;
                    setHistoryModal((prev) => ({ ...prev, open: false }));
                    openSmsModal(clientName, phone, barber, 'Today 11:00 AM');
                  }}
                  className="px-space-md py-2 rounded bg-on-secondary-fixed text-on-secondary font-headline-sm text-body-sm font-semibold hover:bg-inverse-surface transition-colors flex items-center gap-space-xs shadow-sm"
                >
                  <span className="material-symbols-outlined text-[18px] text-inverse-primary">
                    sms
                  </span>
                  <span>Send SMS Reminder</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 4: SMS Reminder & Automated Messaging Center */}
      {smsModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-inverse-surface/60 backdrop-blur-sm">
          <div className="bg-surface-container-lowest w-full max-w-lg p-space-lg rounded-xl shadow-2xl m-space-md">
            <div className="flex items-center justify-between pb-space-sm">
              <div className="flex items-center gap-space-xs">
                <span className="material-symbols-outlined text-primary text-[24px]">
                  sms_failed
                </span>
                <h3 className="font-headline-sm text-headline-sm text-on-surface">
                  SMS Dispatch &amp; Reminders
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

            <div className="flex items-center justify-between p-space-xs px-space-sm bg-surface-container-low rounded-lg mb-space-sm font-label-sm">
              <div className="flex items-center gap-space-xs">
                <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
                <span className="text-on-surface font-semibold">
                  Gateway: Twilio Barbershop Desk
                </span>
              </div>
              <span className="text-primary font-mono">A2P 10DLC Active</span>
            </div>

            <form className="flex flex-col gap-space-sm" onSubmit={handleSendSms}>
              <div className="grid grid-cols-2 gap-space-xs">
                <div>
                  <label className="block font-label-sm uppercase text-on-surface-variant mb-1 font-semibold">
                    Recipient Patron
                  </label>
                  <input
                    className="w-full bg-surface-container-low px-space-sm py-2 rounded text-on-surface font-body-sm focus:outline-none focus:bg-surface-container-lowest shadow-inner"
                    readOnly
                    type="text"
                    value={smsModal.clientName}
                  />
                </div>
                <div>
                  <label className="block font-label-sm uppercase text-on-surface-variant mb-1 font-semibold">
                    Mobile Number
                  </label>
                  <input
                    className="w-full bg-surface-container-low px-space-sm py-2 rounded text-on-surface font-body-sm font-mono focus:outline-none focus:bg-surface-container-lowest shadow-inner"
                    type="tel"
                    value={smsModal.phone}
                    onChange={(e) =>
                      setSmsModal((prev) => ({ ...prev, phone: e.target.value }))
                    }
                  />
                </div>
              </div>

              <div>
                <label className="block font-label-sm uppercase text-on-surface-variant mb-1 font-semibold">
                  Preset Dispatch Template
                </label>
                <div className="grid grid-cols-3 gap-space-xs">
                  <button
                    type="button"
                    onClick={() => applySmsTemplate('reminder')}
                    className="py-1.5 px-2 text-center rounded bg-surface-container hover:bg-surface-container-high text-on-surface font-label-sm transition-colors"
                  >
                    1-Hr Reminder
                  </button>
                  <button
                    type="button"
                    onClick={() => applySmsTemplate('chair_ready')}
                    className="py-1.5 px-2 text-center rounded bg-surface-container hover:bg-surface-container-high text-on-surface font-label-sm transition-colors"
                  >
                    Chair Ready
                  </button>
                  <button
                    type="button"
                    onClick={() => applySmsTemplate('rebook')}
                    className="py-1.5 px-2 text-center rounded bg-surface-container hover:bg-surface-container-high text-on-surface font-label-sm transition-colors"
                  >
                    Rebook Prompt
                  </button>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-label-sm uppercase text-on-surface-variant font-semibold">
                    Message Body Preview
                  </label>
                  <span className="font-label-sm text-on-surface-variant font-mono">
                    {smsModal.body.length} / 160 (1 segment)
                  </span>
                </div>
                <textarea
                  className="w-full h-24 bg-surface-container-low p-space-sm rounded text-on-surface font-body-sm focus:outline-none focus:bg-surface-container-lowest shadow-inner transition-colors resize-none"
                  value={smsModal.body}
                  onChange={(e) =>
                    setSmsModal((prev) => ({ ...prev, body: e.target.value }))
                  }
                />
                <div className="flex items-center gap-space-xs mt-1 text-[11px] text-on-surface-variant font-label-sm">
                  <span>Supported tags:</span>
                  <span className="px-1 rounded bg-surface-container-high font-mono">
                    {'{{customer_name}}'}
                  </span>
                  <span className="px-1 rounded bg-surface-container-high font-mono">
                    {'{{barber_name}}'}
                  </span>
                  <span className="px-1 rounded bg-surface-container-high font-mono">
                    {'{{time}}'}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-space-xs">
                <label className="flex items-center gap-space-xs cursor-pointer font-label-sm text-on-surface-variant">
                  <input
                    checked={smsModal.includeReview}
                    onChange={(e) =>
                      setSmsModal((prev) => ({
                        ...prev,
                        includeReview: e.target.checked,
                      }))
                    }
                    className="rounded text-primary focus:ring-0"
                    type="checkbox"
                  />
                  <span>Include Google Review link after haircut</span>
                </label>
              </div>

              <div className="flex items-center gap-space-xs mt-space-xs">
                <button
                  className="flex-1 py-2.5 rounded bg-primary text-on-primary font-headline-sm text-body-sm font-semibold hover:opacity-95 transition-opacity shadow-sm flex items-center justify-center gap-space-xs"
                  type="submit"
                >
                  <span className="material-symbols-outlined text-[18px]">
                    send
                  </span>
                  <span>Send SMS Alert Now</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSmsModal((prev) => ({ ...prev, open: false }))}
                  className="py-2.5 px-space-md rounded bg-surface-container-high text-on-surface font-label-sm font-semibold hover:bg-surface-container-highest transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 5: Add New Service to Catalog */}
      {addServiceModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-inverse-surface/60 backdrop-blur-sm">
          <div className="bg-surface-container-lowest w-full max-w-md p-space-lg rounded-xl shadow-2xl m-space-md">
            <div className="flex items-center justify-between pb-space-sm">
              <div className="flex items-center gap-space-xs">
                <span className="material-symbols-outlined text-primary">
                  content_cut
                </span>
                <h3 className="font-headline-sm text-headline-sm text-on-surface">
                  Add Catalog Service
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setAddServiceModalOpen(false)}
                className="text-on-surface-variant hover:text-on-surface"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form
              className="flex flex-col gap-space-sm mt-space-xs"
              onSubmit={handleAddServiceSubmit}
            >
              <div>
                <label className="block font-label-sm uppercase text-on-surface-variant mb-1 font-semibold">
                  Service Name
                </label>
                <input
                  className="w-full bg-surface-container-low px-space-sm py-2 rounded text-on-surface font-body-sm focus:outline-none"
                  placeholder="e.g. Executive Hot Towel Facial"
                  required
                  type="text"
                  value={newServiceName}
                  onChange={(e) => setNewServiceName(e.target.value)}
                />
              </div>
              <div>
                <label className="block font-label-sm uppercase text-on-surface-variant mb-1 font-semibold">
                  Description
                </label>
                <input
                  className="w-full bg-surface-container-low px-space-sm py-2 rounded text-on-surface font-body-sm focus:outline-none"
                  type="text"
                  value={newServiceDesc}
                  onChange={(e) => setNewServiceDesc(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-2 gap-space-xs">
                <div>
                  <label className="block font-label-sm uppercase text-on-surface-variant mb-1 font-semibold">
                    Rate ($)
                  </label>
                  <input
                    className="w-full bg-surface-container-low px-space-sm py-2 rounded text-on-surface font-mono focus:outline-none"
                    type="number"
                    value={newServicePrice}
                    onChange={(e) => setNewServicePrice(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block font-label-sm uppercase text-on-surface-variant mb-1 font-semibold">
                    Duration (min)
                  </label>
                  <input
                    className="w-full bg-surface-container-low px-space-sm py-2 rounded text-on-surface font-mono focus:outline-none"
                    type="number"
                    value={newServiceDuration}
                    onChange={(e) => setNewServiceDuration(e.target.value)}
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded bg-primary text-on-primary font-headline-sm text-body-sm font-semibold hover:opacity-95 transition-opacity"
              >
                Create &amp; Publish Service
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 6: Configure Buffer Rules */}
      {rulesModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-inverse-surface/60 backdrop-blur-sm">
          <div className="bg-surface-container-lowest w-full max-w-md p-space-lg rounded-xl shadow-2xl m-space-md">
            <div className="flex items-center justify-between pb-space-sm">
              <div className="flex items-center gap-space-xs">
                <span className="material-symbols-outlined text-primary">
                  tune
                </span>
                <h3 className="font-headline-sm text-headline-sm text-on-surface">
                  Station Buffer &amp; Shield Rules
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setRulesModalOpen(false)}
                className="text-on-surface-variant hover:text-on-surface"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="flex flex-col gap-space-md mt-space-xs">
              <div>
                <label className="block font-label-sm uppercase text-on-surface-variant mb-1 font-semibold">
                  Cut Buffer Cushion (Sanitization Window)
                </label>
                <select
                  className="w-full bg-surface-container-low px-space-sm py-2 rounded text-on-surface font-body-sm"
                  value={bufferMins}
                  onChange={(e) => setBufferMins(Number(e.target.value))}
                >
                  <option value={5}>5 Minutes Between Cuts</option>
                  <option value={10}>10 Minutes Between Cuts (Recommended)</option>
                  <option value={15}>15 Minutes Between Cuts</option>
                </select>
              </div>
              <div className="flex items-center justify-between p-space-sm rounded-lg bg-surface-container-low">
                <div>
                  <span className="font-headline-sm text-body-sm font-bold text-on-surface block">
                    Double-Booking Shield
                  </span>
                  <span className="font-body-sm text-body-sm text-on-surface-variant">
                    Lock overlapping chair slots automatically
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={doubleBookingShield}
                  onChange={(e) => setDoubleBookingShield(e.target.checked)}
                  className="w-5 h-5 accent-primary"
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  setRulesModalOpen(false);
                  showNotification(
                    'Shop buffer rules synced across Square and online booking engine.'
                  );
                }}
                className="w-full py-2.5 rounded bg-primary text-on-primary font-headline-sm text-body-sm font-semibold"
              >
                Save &amp; Sync Rules
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
