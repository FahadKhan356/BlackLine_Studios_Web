import React, { useState } from 'react';
import {
  ASSETS,
  ENGINE_SERVICES,
  PUBLIC_BARBERS,
  PUBLIC_SERVICES,
} from '../data/studioData';
import { useStudio } from '../context/StudioContext';

const CALENDAR_DAYS = [
  { day: 29, disabled: true },
  { day: 30, disabled: true },
  { day: 1, label: 'Tuesday, Oct 1' },
  { day: 2, label: 'Wednesday, Oct 2' },
  { day: 3, label: 'Thursday, Oct 3' },
  { day: 4, label: 'Friday, Oct 4' },
  { day: 5, disabled: true, title: 'Shop Closed on Sundays' },
  { day: 6, label: 'Monday, Oct 6' },
  { day: 7, label: 'Tuesday, Oct 7' },
  { day: 8, label: 'Wednesday, Oct 8' },
  { day: 9, label: 'Wednesday, Oct 9' },
  { day: 10, label: 'Thursday, Oct 10' },
  { day: 11, label: 'Friday, Oct 11' },
  { day: 12, disabled: true, title: 'Closed Sunday' },
  { day: 13, label: 'Monday, Oct 13' },
  { day: 14, label: 'Tuesday, Oct 14' },
  { day: 15, label: 'Wednesday, Oct 15' },
  { day: 16, label: 'Thursday, Oct 16' },
  { day: 17, label: 'Friday, Oct 17' },
  { day: 18, label: 'Saturday, Oct 18' },
  { day: 19, disabled: true, title: 'Closed Sunday' },
];

const MIDDAY_SLOTS = [
  { time: '11:15 AM', disabled: false },
  { time: '12:30 PM', disabled: false },
  { time: '01:45 PM', disabled: false },
  { time: '02:15 PM', disabled: true },
];

const AFTERNOON_SLOTS = [
  { time: '03:00 PM', disabled: false },
  { time: '04:15 PM', disabled: false },
  { time: '05:30 PM', disabled: false },
  { time: '06:15 PM', disabled: false },
];

export default function PublicWebsite() {
  const { setActiveView, addAppointment, showNotification } = useStudio();

  const [activeNav, setActiveNav] = useState('public-website');
  const [step, setStep] = useState(1);
  const [availableEngineServices, setAvailableEngineServices] = useState(ENGINE_SERVICES);
  const [selectedServiceIds, setSelectedServiceIds] = useState([
    'svc-classic',
    'svc-btrim',
  ]);
  const [selectedBarberId, setSelectedBarberId] = useState('any');
  const [selectedDate, setSelectedDate] = useState('Wednesday, Oct 9');
  const [selectedDayNum, setSelectedDayNum] = useState(9);
  const [selectedTime, setSelectedTime] = useState('12:30 PM');

  // Guest info form state
  const [custName, setCustName] = useState('Julian Delgado');
  const [custPhone, setCustPhone] = useState('+1 210-555-0184');
  const [custEmail, setCustEmail] = useState('julian.delgado@example.com');
  const [custNotes, setCustNotes] = useState('');
  const [bookingConfirmed, setBookingConfirmed] = useState(false);
  const [bookingCode, setBookingCode] = useState('#BLS-8492');
  const [lightboxItem, setLightboxItem] = useState(null);

  const selectedServices = availableEngineServices.filter((s) =>
    selectedServiceIds.includes(s.id)
  );
  const totalDuration = selectedServices.reduce((acc, s) => acc + s.duration, 0);
  const totalPrice = selectedServices.reduce((acc, s) => acc + s.price, 0);

  const getBarberDisplayName = () => {
    if (selectedBarberId === 'any') return 'Any Available Barber';
    const found = PUBLIC_BARBERS.find((b) => b.id === selectedBarberId);
    return found ? found.engineLabel : 'Any Available Barber';
  };

  const toggleServiceId = (id) => {
    setBookingConfirmed(false);
    setSelectedServiceIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const scrollToSection = (sectionId, navKey) => {
    if (navKey) setActiveNav(navKey);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const selectQuickService = (serviceObj) => {
    setBookingConfirmed(false);
    // Ensure service is present in engine list
    if (!availableEngineServices.some((s) => s.id === serviceObj.id)) {
      setAvailableEngineServices((prev) => [
        ...prev,
        {
          id: serviceObj.id,
          name: serviceObj.engineName || serviceObj.name,
          price: serviceObj.price,
          duration: serviceObj.duration,
          description: serviceObj.shortDesc || serviceObj.description,
        },
      ]);
    }
    setSelectedServiceIds((prev) =>
      prev.includes(serviceObj.id) ? prev : [...prev, serviceObj.id]
    );
    setStep(1);
    scrollToSection('booking-engine', 'book-appointment');
    showNotification(`${serviceObj.name} added to your reservation summary.`);
  };

  const selectBarberInEngine = (barberId) => {
    setBookingConfirmed(false);
    setSelectedBarberId(barberId);
    setStep(3);
    scrollToSection('booking-engine', 'book-appointment');
  };

  const handleFinalizeBooking = () => {
    if (selectedServices.length === 0) {
      showNotification('Please select at least one service first.');
      setStep(1);
      return;
    }
    const code = `#BLS-${Math.floor(1000 + Math.random() * 9000)}`;
    setBookingCode(code);
    setBookingConfirmed(true);

    // Sync with live Owner Portal schedule
    addAppointment({
      clientName: custName || 'Walk-in Guest',
      phone: custPhone || '+1 210-555-0184',
      time: selectedTime,
      barber: getBarberDisplayName(),
      service: selectedServices.map((s) => s.name).join(' + '),
      price: totalPrice,
    });
  };

  return (
    <div className="bg-surface font-body-md text-on-surface min-h-screen">
      {/* FIXED HEADER */}
      <header className="fixed top-0 left-0 right-0 w-full z-50 bg-surface/90 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
        <div className="h-20 w-full px-margin-mobile md:px-margin flex items-center justify-between gap-gutter">
          <div
            className="flex items-center gap-space-md shrink-0 cursor-pointer"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            <img
              alt="BlackLine Studios Logo"
              className="h-11 w-11 rounded-lg object-cover shadow-sm ring-1 ring-outline-variant/40 bg-black"
              src={ASSETS.logo}
            />
            <div className="flex flex-col">
              <span className="font-headline-sm text-headline-sm tracking-tight text-on-surface uppercase font-bold leading-tight">
                BlackLine Studios
              </span>
              <span className="font-label-sm text-label-sm uppercase tracking-widest text-on-surface-variant">
                Barbershop · San Antonio, TX
              </span>
            </div>
          </div>

          <nav className="hidden lg:flex items-center gap-space-sm p-space-xs bg-surface-container-low rounded-xl">
            <button
              type="button"
              onClick={() => {
                setActiveNav('public-website');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`px-space-md py-space-sm transition-colors rounded-lg font-headline-sm text-body-sm ${
                activeNav === 'public-website'
                  ? 'bg-surface-container-high text-on-surface font-semibold shadow-[0_1px_4px_rgba(0,0,0,0.02)]'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Public Website
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('services-menu', 'services-and-pricing')}
              className={`px-space-md py-space-sm rounded-lg font-headline-sm text-body-sm transition-colors ${
                activeNav === 'services-and-pricing'
                  ? 'bg-surface-container-high text-on-surface font-semibold shadow-[0_1px_4px_rgba(0,0,0,0.02)]'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Services &amp; Pricing
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('our-barbers', 'our-barbers')}
              className={`px-space-md py-space-sm rounded-lg font-headline-sm text-body-sm transition-colors ${
                activeNav === 'our-barbers'
                  ? 'bg-surface-container-high text-on-surface font-semibold shadow-[0_1px_4px_rgba(0,0,0,0.02)]'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Our Barbers
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('booking-engine', 'book-appointment')}
              className="px-space-md py-space-sm rounded-lg font-headline-sm text-body-sm bg-primary text-on-primary font-medium hover:bg-primary-container transition-colors shadow-sm"
            >
              Book Appointment
            </button>
            <button
              type="button"
              onClick={() => setActiveView('owner')}
              className="px-space-md py-space-sm rounded-lg font-headline-sm text-body-sm text-on-surface-variant hover:text-on-surface transition-colors flex items-center gap-space-xs"
            >
              <span className="material-symbols-outlined text-[16px] text-tertiary">
                lock
              </span>
              Owner Portal
            </button>
          </nav>

          <div className="flex items-center gap-space-md shrink-0">
            <a
              className="hidden xl:flex items-center gap-space-xs px-space-md py-space-sm rounded-lg bg-surface-container-lowest text-on-surface hover:bg-surface-container transition-colors"
              href="tel:2104385973"
            >
              <span className="material-symbols-outlined text-[18px] text-primary">
                call
              </span>
              <span className="font-label-md text-label-md tracking-wider font-semibold">
                +1 210-438-5973
              </span>
            </a>
            <div className="hidden sm:flex items-center gap-space-xs px-space-md py-space-sm rounded-full bg-surface-container-high">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
              <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface font-medium">
                Open Today 11am-7pm
              </span>
            </div>
            <div className="flex items-center pl-space-xs">
              <button
                type="button"
                onClick={() => setActiveView('owner')}
                className="transition-transform hover:scale-105"
                title="Staff Owner Portal Access"
              >
                <img
                  alt="Profile"
                  className="w-8 h-8 rounded-full object-cover ring-1 ring-primary/40"
                  src={ASSETS.adminAvatar}
                />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="w-full pt-20 bg-surface">
        <div className="flex flex-col w-full">
          {/* HERO SECTION */}
          <section className="relative w-full overflow-hidden bg-surface-container-lowest -mt-20 pt-20">
            <div className="relative w-full px-margin-mobile md:px-margin py-space-xl max-w-[1280px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-gutter items-center min-h-[720px]">
              {/* Left Content Column */}
              <div className="lg:col-span-7 flex flex-col gap-space-md z-10">
                <div className="inline-flex items-center gap-space-xs px-space-md py-space-xs rounded-full bg-surface-container-high w-fit shadow-sm">
                  <span
                    className="material-symbols-outlined text-[16px] text-primary"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    star
                  </span>
                  <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface font-semibold">
                    San Antonio&apos;s trusted local barbershop • 4.9★ Rating • Clean &amp;
                    Family-Friendly
                  </span>
                </div>

                <div className="flex flex-col">
                  <span className="font-label-md text-label-md uppercase tracking-widest text-primary font-bold">
                    BlackLine Studios · Babcock Rd
                  </span>
                  <h1 className="font-display-lg text-display-lg text-on-surface uppercase tracking-tight mt-space-xs leading-none">
                    A Better Cut.
                    <br />
                    <span className="text-primary italic font-normal">A Better</span>{' '}
                    Experience.
                  </h1>
                </div>

                <p className="font-body-lg text-body-lg text-on-surface-variant max-w-xl">
                  Professional cuts, clean fades, and straight-razor discipline in an
                  elevated, welcoming neighborhood sanctuary. Tailored precision for
                  gentlemen of every generation.
                </p>

                <div className="flex flex-wrap items-center gap-space-md pt-space-xs">
                  <button
                    type="button"
                    onClick={() => scrollToSection('booking-engine', 'book-appointment')}
                    className="px-space-lg py-space-sm bg-primary text-on-primary font-headline-sm text-body-md rounded-lg shadow-md hover:bg-primary-container transition-all flex items-center gap-space-xs"
                  >
                    <span>Book an Appointment</span>
                    <span className="material-symbols-outlined text-[18px]">
                      calendar_month
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToSection('services-menu', 'services-and-pricing')}
                    className="px-space-lg py-space-sm bg-surface-container-lowest text-on-surface font-headline-sm text-body-md rounded-lg shadow-sm hover:bg-surface-container transition-all flex items-center gap-space-xs"
                  >
                    <span>Explore Services</span>
                    <span className="material-symbols-outlined text-[18px]">
                      expand_more
                    </span>
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-space-sm pt-space-md max-w-lg">
                  <div className="flex flex-col p-space-sm rounded-lg bg-surface-container-low shadow-sm">
                    <span className="font-headline-md text-headline-md text-on-surface font-bold">
                      1214
                    </span>
                    <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
                      Babcock Rd, SA
                    </span>
                  </div>
                  <div className="flex flex-col p-space-sm rounded-lg bg-surface-container-low shadow-sm">
                    <span className="font-headline-md text-headline-md text-on-surface font-bold">
                      11am-7pm
                    </span>
                    <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
                      Mon – Sat Open
                    </span>
                  </div>
                  <div className="flex flex-col p-space-sm rounded-lg bg-surface-container-low shadow-sm">
                    <span className="font-headline-md text-headline-md text-primary font-bold">
                      100%
                    </span>
                    <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
                      Razor Precision
                    </span>
                  </div>
                </div>
              </div>

              {/* Right Visual Feature */}
              <div className="lg:col-span-5 relative mt-space-lg lg:mt-0">
                <div className="relative w-full aspect-[4/5] rounded-xl overflow-hidden shadow-xl bg-surface-container-highest">
                  <img
                    alt="Master barber performing a sharp precision skin fade cut"
                    className="w-full h-full object-cover"
                    src={ASSETS.heroImage}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-inverse-surface/80 via-transparent to-transparent flex flex-col justify-end p-space-lg">
                    <div className="inline-flex items-center gap-space-xs px-space-sm py-space-xs rounded bg-surface-container-lowest/90 backdrop-blur-md w-fit mb-space-xs">
                      <span className="w-2 h-2 rounded-full bg-primary"></span>
                      <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface font-semibold">
                        Station 01 Live
                      </span>
                    </div>
                    <p className="font-headline-sm text-headline-sm text-inverse-on-surface font-medium">
                      Classic Razor Finish &amp; Fade Detail
                    </p>
                    <span className="font-label-sm text-label-sm text-tertiary-fixed-dim uppercase tracking-wider">
                      San Antonio, TX · Walk-ins &amp; Online Booking
                    </span>
                  </div>
                </div>

                {/* Decorative Offset Stat Plaque */}
                <div className="-mt-8 -ml-4 sm:-ml-8 relative z-20 w-fit p-space-md rounded-xl bg-surface-container-lowest shadow-xl flex items-center gap-space-md">
                  <div className="w-10 h-10 rounded-full bg-primary-fixed flex items-center justify-center text-on-primary-fixed">
                    <span className="material-symbols-outlined text-[22px]">
                      content_cut
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <span className="font-headline-sm text-headline-sm text-on-surface leading-tight">
                      Master Craftsmanship
                    </span>
                    <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
                      Hot Towel &amp; Tonic Included
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* NOTICE BANNER */}
          <div className="w-full bg-surface-container-high py-space-sm px-margin-mobile md:px-margin">
            <div className="max-w-[1280px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-space-sm">
              <div className="flex items-center gap-space-sm">
                <span className="material-symbols-outlined text-[20px] text-tertiary">
                  info
                </span>
                <span className="font-body-sm text-body-sm text-on-surface">
                  *Prices &amp; durations shown below are sample values for demonstration;
                  master barber confirmation provided upon final check-in.
                </span>
              </div>
              <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant shrink-0">
                Direct Booking Engine v2.4
              </span>
            </div>
          </div>

          {/* SERVICES & PRICING PREVIEW */}
          <section
            className="w-full px-margin-mobile md:px-margin py-space-xl max-w-[1280px] mx-auto"
            id="services-menu"
          >
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-space-md mb-space-lg">
              <div className="flex flex-col">
                <span className="font-label-sm text-label-sm uppercase tracking-widest text-primary font-bold">
                  Refined Grooming Menu
                </span>
                <h2 className="font-headline-lg text-headline-lg text-on-surface uppercase tracking-tight">
                  Services &amp; Pricing
                </h2>
              </div>
              <p className="font-body-sm text-body-sm text-on-surface-variant max-w-md">
                Select a single cut or combine with precision beard grooming for the
                complete signature BlackLine treatment.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter">
              {/* Haircuts Category */}
              <div className="flex flex-col p-space-lg rounded-xl bg-surface-container-lowest shadow-md">
                <div className="flex items-center justify-between pb-space-sm mb-space-md">
                  <div className="flex items-center gap-space-xs">
                    <span className="material-symbols-outlined text-primary text-[24px]">
                      content_cut
                    </span>
                    <h3 className="font-headline-md text-headline-md text-on-surface">
                      Precision Haircuts
                    </h3>
                  </div>
                  <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant bg-surface-container px-space-xs py-space-xs rounded">
                    5 Cuts Available
                  </span>
                </div>

                <div className="flex flex-col gap-space-sm">
                  {PUBLIC_SERVICES.haircuts.map((svc) => (
                    <div
                      key={svc.id}
                      className="p-space-md rounded-lg bg-surface-container-low hover:bg-surface-container transition-all flex items-center justify-between gap-space-md"
                    >
                      <div className="flex flex-col min-w-0">
                        <span className="font-headline-sm text-headline-sm text-on-surface">
                          {svc.name}
                        </span>
                        <span className="font-body-sm text-body-sm text-on-surface-variant truncate">
                          {svc.description}
                        </span>
                        <span className="font-label-sm text-label-sm text-secondary mt-space-xs">
                          {svc.meta}
                        </span>
                      </div>
                      <div className="flex flex-col items-end shrink-0 gap-space-xs">
                        <span className="font-headline-md text-headline-md text-primary font-bold">
                          ${svc.price}
                        </span>
                        <button
                          type="button"
                          onClick={() => selectQuickService(svc)}
                          className="px-space-md py-space-xs bg-on-secondary-fixed text-on-secondary text-label-sm font-label-sm rounded uppercase hover:bg-inverse-surface transition-colors"
                        >
                          Book Now
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Beard & Grooming Category */}
              <div className="flex flex-col p-space-lg rounded-xl bg-surface-container-lowest shadow-md">
                <div className="flex items-center justify-between pb-space-sm mb-space-md">
                  <div className="flex items-center gap-space-xs">
                    <span className="material-symbols-outlined text-primary text-[24px]">
                      face
                    </span>
                    <h3 className="font-headline-md text-headline-md text-on-surface">
                      Beard &amp; Grooming
                    </h3>
                  </div>
                  <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant bg-surface-container px-space-xs py-space-xs rounded">
                    6 Treatments
                  </span>
                </div>

                <div className="flex flex-col gap-space-sm">
                  {PUBLIC_SERVICES.beard.map((svc) => (
                    <div
                      key={svc.id}
                      className="p-space-md rounded-lg bg-surface-container-low hover:bg-surface-container transition-all flex items-center justify-between gap-space-md"
                    >
                      <div className="flex flex-col min-w-0">
                        <span className="font-headline-sm text-headline-sm text-on-surface">
                          {svc.name}
                        </span>
                        <span className="font-body-sm text-body-sm text-on-surface-variant truncate">
                          {svc.description}
                        </span>
                        <span className="font-label-sm text-label-sm text-secondary mt-space-xs">
                          {svc.meta}
                        </span>
                      </div>
                      <div className="flex flex-col items-end shrink-0 gap-space-xs">
                        <span className="font-headline-md text-headline-md text-primary font-bold">
                          ${svc.price}
                        </span>
                        <button
                          type="button"
                          onClick={() => selectQuickService(svc)}
                          className="px-space-md py-space-xs bg-on-secondary-fixed text-on-secondary text-label-sm font-label-sm rounded uppercase hover:bg-inverse-surface transition-colors"
                        >
                          Book Now
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* BARBERS ROSTER & SHOP GALLERY */}
          <section
            className="w-full bg-surface-container-low py-space-xl px-margin-mobile md:px-margin"
            id="our-barbers"
          >
            <div className="max-w-[1280px] mx-auto flex flex-col gap-space-xl">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-space-md">
                <div className="flex flex-col">
                  <span className="font-label-sm text-label-sm uppercase tracking-widest text-primary font-bold">
                    The BlackLine Collective
                  </span>
                  <h2 className="font-headline-lg text-headline-lg text-on-surface uppercase tracking-tight">
                    Our Master Barbers
                  </h2>
                </div>
                <div className="flex items-center gap-space-sm">
                  <span className="material-symbols-outlined text-primary text-[20px]">
                    verified
                  </span>
                  <span className="font-body-sm text-body-sm text-on-surface font-medium">
                    Licensed Texas Master Barbers · 10+ Years Combined Expertise
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter">
                {PUBLIC_BARBERS.map((barber) => (
                  <div
                    key={barber.id}
                    className="flex flex-col rounded-xl overflow-hidden bg-surface-container-lowest shadow-md hover:shadow-xl transition-all group"
                  >
                    <div className="relative w-full aspect-[4/5] bg-surface-container-high overflow-hidden">
                      <img
                        alt={barber.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        src={barber.portrait}
                      />
                      <div className="absolute top-space-sm left-space-sm bg-inverse-surface text-inverse-on-surface px-space-sm py-space-xs rounded font-label-sm text-label-sm uppercase tracking-wider font-semibold">
                        {barber.tier}
                      </div>
                      <div className="absolute bottom-space-sm right-space-sm bg-surface-container-lowest/90 backdrop-blur-sm px-space-sm py-space-xs rounded font-label-sm text-label-sm text-on-surface font-semibold flex items-center gap-space-xs">
                        <span
                          className="material-symbols-outlined text-[14px] text-primary"
                          style={{ fontVariationSettings: "'FILL' 1" }}
                        >
                          star
                        </span>
                        <span>{barber.rating}</span>
                      </div>
                    </div>
                    <div className="p-space-lg flex flex-col gap-space-sm">
                      <div className="flex justify-between items-baseline">
                        <h3 className="font-headline-md text-headline-md text-on-surface">
                          {barber.name}
                        </h3>
                        <span className="font-label-sm text-label-sm text-secondary uppercase font-semibold">
                          {barber.schedule}
                        </span>
                      </div>
                      <p className="font-body-sm text-body-sm text-on-surface-variant">
                        {barber.bio}
                      </p>
                      <div className="flex flex-wrap gap-space-xs pt-space-xs">
                        {barber.tags.map((tag) => (
                          <span
                            key={tag}
                            className="px-space-sm py-space-xs rounded bg-surface-container text-on-surface-variant font-label-sm text-label-sm"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => selectBarberInEngine(barber.id)}
                        className="mt-space-sm w-full py-space-sm rounded-lg bg-surface-container-high hover:bg-primary hover:text-on-primary text-on-surface font-headline-sm text-body-sm font-semibold transition-colors flex items-center justify-center gap-space-xs"
                      >
                        <span>Book with {barber.name.split(' ')[0]}</span>
                        <span className="material-symbols-outlined text-[18px]">
                          arrow_forward
                        </span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Studio Craft Gallery Grid */}
              <div className="flex flex-col gap-space-md pt-space-lg">
                <div className="flex items-center justify-between">
                  <span className="font-headline-sm text-headline-sm text-on-surface uppercase tracking-tight font-bold">
                    Studio Work &amp; Discipline
                  </span>
                  <span className="font-label-sm text-label-sm text-primary uppercase font-bold tracking-widest">
                    1214 Babcock Portfolio
                  </span>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-space-md">
                  {ASSETS.gallery.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => setLightboxItem(item)}
                      className="relative aspect-square rounded-xl overflow-hidden shadow-sm group cursor-pointer"
                    >
                      <img
                        alt={item.alt}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                        src={item.src}
                      />
                      <div className="absolute inset-0 bg-inverse-surface/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-between p-space-sm">
                        <span className="font-label-sm text-label-sm text-inverse-on-surface uppercase">
                          {item.label}
                        </span>
                        <span className="material-symbols-outlined text-inverse-on-surface text-[18px]">
                          zoom_in
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* INTERACTIVE STEP-BY-STEP ONLINE BOOKING ENGINE */}
          <section
            className="w-full px-margin-mobile md:px-margin py-space-xl max-w-[1280px] mx-auto"
            id="booking-engine"
          >
            <div className="flex flex-col gap-space-xs mb-space-lg">
              <div className="flex items-center gap-space-xs">
                <span className="w-2.5 h-2.5 rounded-full bg-primary animate-pulse"></span>
                <span className="font-label-sm text-label-sm uppercase tracking-widest text-primary font-bold">
                  Online Reservation Engine
                </span>
              </div>
              <h2 className="font-display-lg text-headline-lg text-on-surface uppercase tracking-tight">
                Reserve Your Barber Chair
              </h2>
              <p className="font-body-md text-body-md text-on-surface-variant max-w-xl">
                Select your required grooming services, preferred master barber, and your
                desired appointment slot in San Antonio.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter items-start">
              {/* Steps Wizard Container (8 Col) */}
              <div className="lg:col-span-8 flex flex-col gap-space-lg">
                {/* Step Indicator Bar */}
                <div className="w-full bg-surface-container-low p-space-sm rounded-xl shadow-sm flex items-center justify-between overflow-x-auto">
                  {[
                    { num: 1, title: 'Services' },
                    { num: 2, title: 'Barber' },
                    { num: 3, title: 'Date & Time' },
                    { num: 4, title: 'Details' },
                  ].map((s, idx) => (
                    <React.Fragment key={s.num}>
                      <button
                        type="button"
                        onClick={() => setStep(s.num)}
                        className={`flex items-center gap-space-xs px-space-md py-space-xs rounded-lg font-headline-sm text-body-sm shrink-0 transition-colors ${
                          step === s.num
                            ? 'bg-inverse-surface text-inverse-on-surface font-semibold'
                            : 'text-on-surface-variant hover:text-on-surface'
                        }`}
                      >
                        <span
                          className={`w-5 h-5 rounded-full text-[11px] flex items-center justify-center font-bold ${
                            step === s.num
                              ? 'bg-primary text-on-primary'
                              : 'bg-surface-container text-on-surface'
                          }`}
                        >
                          {s.num}
                        </span>
                        <span>{s.title}</span>
                      </button>
                      {idx < 3 && <span className="text-outline-variant">/</span>}
                    </React.Fragment>
                  ))}
                </div>

                {/* STEP 1: SERVICE SELECTION */}
                {step === 1 && (
                  <div className="flex flex-col gap-space-md">
                    <div className="flex items-center justify-between">
                      <h3 className="font-headline-md text-headline-md text-on-surface">
                        Step 1: Choose Service(s)
                      </h3>
                      <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">
                        Multi-select enabled
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md">
                      {availableEngineServices.map((svc) => {
                        const isChecked = selectedServiceIds.includes(svc.id);
                        return (
                          <div
                            key={svc.id}
                            onClick={() => toggleServiceId(svc.id)}
                            className={`relative flex p-space-md rounded-xl bg-surface-container-lowest shadow-sm hover:shadow-md cursor-pointer transition-all ${
                              isChecked ? 'ring-2 ring-primary' : ''
                            }`}
                          >
                            <div className="flex flex-col w-full">
                              <div className="flex justify-between items-start">
                                <span className="font-headline-sm text-headline-sm text-on-surface">
                                  {svc.name}
                                </span>
                                <span className="font-headline-md text-headline-md text-primary font-bold">
                                  ${svc.price}
                                </span>
                              </div>
                              <p className="font-body-sm text-body-sm text-on-surface-variant mt-space-xs">
                                {svc.description}
                              </p>
                              <div className="flex items-center justify-between mt-space-sm pt-space-xs">
                                <span className="font-label-sm text-label-sm text-secondary">
                                  {svc.duration} MIN
                                </span>
                                {isChecked ? (
                                  <span className="font-label-sm text-label-sm text-primary font-bold flex items-center gap-space-xs">
                                    <span className="material-symbols-outlined text-[16px]">
                                      check_circle
                                    </span>{' '}
                                    Selected
                                  </span>
                                ) : (
                                  <span className="font-label-sm text-label-sm text-secondary flex items-center gap-space-xs">
                                    <span className="material-symbols-outlined text-[16px]">
                                      radio_button_unchecked
                                    </span>{' '}
                                    Add
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="flex justify-end pt-space-md">
                      <button
                        type="button"
                        onClick={() => setStep(2)}
                        className="px-space-xl py-space-sm bg-on-secondary-fixed text-on-secondary font-headline-sm text-body-md rounded-lg shadow-sm hover:bg-inverse-surface transition-all flex items-center gap-space-xs"
                      >
                        <span>Next: Select Barber</span>
                        <span className="material-symbols-outlined text-[18px]">
                          arrow_forward
                        </span>
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 2: BARBER SELECTION */}
                {step === 2 && (
                  <div className="flex flex-col gap-space-md">
                    <div className="flex items-center justify-between">
                      <h3 className="font-headline-md text-headline-md text-on-surface">
                        Step 2: Choose Barber
                      </h3>
                      <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">
                        San Antonio Staff
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md">
                      {/* Option: Any Barber */}
                      <div
                        onClick={() => setSelectedBarberId('any')}
                        className={`p-space-md rounded-xl bg-surface-container-lowest shadow-sm hover:shadow-md cursor-pointer transition-all flex items-center gap-space-md ${
                          selectedBarberId === 'any' ? 'ring-2 ring-primary' : ''
                        }`}
                      >
                        <div className="w-12 h-12 rounded-full bg-primary-fixed text-on-primary-fixed flex items-center justify-center shrink-0">
                          <span className="material-symbols-outlined text-[24px]">
                            group
                          </span>
                        </div>
                        <div className="flex flex-col min-w-0 flex-1">
                          <span className="font-headline-sm text-headline-sm text-on-surface">
                            Any Available Barber
                          </span>
                          <span className="font-body-sm text-body-sm text-on-surface-variant">
                            Recommended for fastest availability &amp; walk-in speed.
                          </span>
                        </div>
                        <span
                          className={`material-symbols-outlined text-[22px] ${
                            selectedBarberId === 'any'
                              ? 'text-primary'
                              : 'text-secondary'
                          }`}
                        >
                          {selectedBarberId === 'any'
                            ? 'check_circle'
                            : 'radio_button_unchecked'}
                        </span>
                      </div>

                      {PUBLIC_BARBERS.map((barber) => {
                        const isSelected = selectedBarberId === barber.id;
                        return (
                          <div
                            key={barber.id}
                            onClick={() => setSelectedBarberId(barber.id)}
                            className={`p-space-md rounded-xl bg-surface-container-lowest shadow-sm hover:shadow-md cursor-pointer transition-all flex items-center gap-space-md ${
                              isSelected ? 'ring-2 ring-primary' : ''
                            }`}
                          >
                            <div className="w-12 h-12 rounded-full bg-surface-container-high overflow-hidden shrink-0">
                              <img
                                alt={barber.name}
                                className="w-full h-full object-cover"
                                src={barber.avatar}
                              />
                            </div>
                            <div className="flex flex-col min-w-0 flex-1">
                              <div className="flex items-center gap-space-xs">
                                <span className="font-headline-sm text-headline-sm text-on-surface">
                                  {barber.name}
                                </span>
                                <span
                                  className={`font-label-sm text-label-sm uppercase font-bold ${
                                    barber.id === 'marcus'
                                      ? 'text-primary'
                                      : 'text-secondary'
                                  }`}
                                >
                                  {barber.shortTag}
                                </span>
                              </div>
                              <span className="font-body-sm text-body-sm text-on-surface-variant truncate">
                                {barber.shortDesc}
                              </span>
                            </div>
                            <span
                              className={`material-symbols-outlined text-[22px] ${
                                isSelected ? 'text-primary' : 'text-secondary'
                              }`}
                            >
                              {isSelected
                                ? 'check_circle'
                                : 'radio_button_unchecked'}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    <div className="flex justify-between pt-space-md">
                      <button
                        type="button"
                        onClick={() => setStep(1)}
                        className="px-space-lg py-space-sm bg-surface-container text-on-surface font-headline-sm text-body-md rounded-lg hover:bg-surface-container-high transition-all flex items-center gap-space-xs"
                      >
                        <span className="material-symbols-outlined text-[18px]">
                          arrow_back
                        </span>
                        <span>Back</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setStep(3)}
                        className="px-space-xl py-space-sm bg-on-secondary-fixed text-on-secondary font-headline-sm text-body-md rounded-lg shadow-sm hover:bg-inverse-surface transition-all flex items-center gap-space-xs"
                      >
                        <span>Next: Date &amp; Time</span>
                        <span className="material-symbols-outlined text-[18px]">
                          arrow_forward
                        </span>
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 3: DATE & TIME SELECTION */}
                {step === 3 && (
                  <div className="flex flex-col gap-space-md">
                    <div className="flex items-center justify-between">
                      <h3 className="font-headline-md text-headline-md text-on-surface">
                        Step 3: Date &amp; Time Slot
                      </h3>
                      <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">
                        San Antonio Local Time (CT)
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter">
                      {/* Visual Calendar Selector (7 Col) */}
                      <div className="md:col-span-7 flex flex-col p-space-md rounded-xl bg-surface-container-lowest shadow-sm">
                        <div className="flex items-center justify-between pb-space-sm mb-space-sm">
                          <span className="font-headline-sm text-headline-sm text-on-surface font-bold">
                            October 2024
                          </span>
                          <div className="flex items-center gap-space-xs">
                            <button
                              type="button"
                              onClick={() =>
                                showNotification('Showing October 2024 schedule window.')
                              }
                              className="w-8 h-8 rounded-lg bg-surface-container flex items-center justify-center hover:bg-surface-container-high text-on-surface"
                            >
                              <span className="material-symbols-outlined text-[16px]">
                                chevron_left
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                showNotification('Showing October 2024 schedule window.')
                              }
                              className="w-8 h-8 rounded-lg bg-surface-container flex items-center justify-center hover:bg-surface-container-high text-on-surface"
                            >
                              <span className="material-symbols-outlined text-[16px]">
                                chevron_right
                              </span>
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-7 gap-1 text-center font-label-sm text-label-sm text-secondary mb-space-xs font-semibold">
                          <span>MO</span>
                          <span>TU</span>
                          <span>WE</span>
                          <span>TH</span>
                          <span>FR</span>
                          <span>SA</span>
                          <span>SU</span>
                        </div>

                        <div className="grid grid-cols-7 gap-1">
                          {CALENDAR_DAYS.map((d, idx) => {
                            if (d.disabled) {
                              return (
                                <button
                                  key={idx}
                                  type="button"
                                  title={d.title || 'Unavailable'}
                                  className="h-10 rounded text-outline-variant font-label-md text-label-md cursor-not-allowed"
                                >
                                  {d.day}
                                </button>
                              );
                            }
                            const isSelected = selectedDayNum === d.day;
                            return (
                              <button
                                key={idx}
                                type="button"
                                onClick={() => {
                                  setSelectedDayNum(d.day);
                                  setSelectedDate(d.label);
                                }}
                                className={`h-10 rounded font-label-md text-label-md transition-colors ${
                                  isSelected
                                    ? 'bg-inverse-surface text-inverse-on-surface font-bold shadow-sm'
                                    : 'hover:bg-surface-container-high text-on-surface'
                                }`}
                              >
                                {d.day}
                              </button>
                            );
                          })}
                        </div>

                        <div className="mt-space-md pt-space-xs flex items-center justify-between text-on-surface-variant font-label-sm text-label-sm">
                          <span>
                            Selected Date:{' '}
                            <b className="text-on-surface">{selectedDate}</b>
                          </span>
                          <span className="text-primary font-medium">
                            11am - 7pm open
                          </span>
                        </div>
                      </div>

                      {/* Time Slots Selector (5 Col) */}
                      <div className="md:col-span-5 flex flex-col p-space-md rounded-xl bg-surface-container-lowest shadow-sm">
                        <span className="font-headline-sm text-headline-sm text-on-surface mb-space-xs">
                          Available Slots
                        </span>
                        <p className="font-label-sm text-label-sm text-on-surface-variant mb-space-sm">
                          Computed from selected {totalDuration} min service window:
                        </p>

                        <div className="flex flex-col gap-space-xs max-h-64 overflow-y-auto pr-space-xs">
                          <span className="font-label-sm text-label-sm text-primary uppercase font-bold tracking-wider mt-space-xs">
                            Midday (11:00 AM – 2:00 PM)
                          </span>
                          <div className="grid grid-cols-2 gap-space-xs">
                            {MIDDAY_SLOTS.map((slot) =>
                              slot.disabled ? (
                                <button
                                  key={slot.time}
                                  type="button"
                                  className="py-space-xs px-space-sm rounded font-label-md text-label-md bg-surface-container-high text-outline-variant text-center cursor-not-allowed line-through"
                                >
                                  {slot.time}
                                </button>
                              ) : (
                                <button
                                  key={slot.time}
                                  type="button"
                                  onClick={() => setSelectedTime(slot.time)}
                                  className={`py-space-xs px-space-sm rounded font-label-md text-label-md text-center transition-colors ${
                                    selectedTime === slot.time
                                      ? 'bg-inverse-surface text-inverse-on-surface font-bold'
                                      : 'bg-surface-container text-on-surface hover:bg-surface-container-high'
                                  }`}
                                >
                                  {slot.time}
                                </button>
                              )
                            )}
                          </div>

                          <span className="font-label-sm text-label-sm text-primary uppercase font-bold tracking-wider mt-space-sm">
                            Afternoon &amp; Evening
                          </span>
                          <div className="grid grid-cols-2 gap-space-xs">
                            {AFTERNOON_SLOTS.map((slot) => (
                              <button
                                key={slot.time}
                                type="button"
                                onClick={() => setSelectedTime(slot.time)}
                                className={`py-space-xs px-space-sm rounded font-label-md text-label-md text-center transition-colors ${
                                  selectedTime === slot.time
                                    ? 'bg-inverse-surface text-inverse-on-surface font-bold'
                                    : 'bg-surface-container text-on-surface hover:bg-surface-container-high'
                                }`}
                              >
                                {slot.time}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-between pt-space-md">
                      <button
                        type="button"
                        onClick={() => setStep(2)}
                        className="px-space-lg py-space-sm bg-surface-container text-on-surface font-headline-sm text-body-md rounded-lg hover:bg-surface-container-high transition-all flex items-center gap-space-xs"
                      >
                        <span className="material-symbols-outlined text-[18px]">
                          arrow_back
                        </span>
                        <span>Back</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setStep(4)}
                        className="px-space-xl py-space-sm bg-on-secondary-fixed text-on-secondary font-headline-sm text-body-md rounded-lg shadow-sm hover:bg-inverse-surface transition-all flex items-center gap-space-xs"
                      >
                        <span>Next: Guest Info</span>
                        <span className="material-symbols-outlined text-[18px]">
                          arrow_forward
                        </span>
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 4: GUEST INFORMATION & FINAL CONFIRMATION */}
                {step === 4 && (
                  <div className="flex flex-col gap-space-md">
                    <div className="flex items-center justify-between">
                      <h3 className="font-headline-md text-headline-md text-on-surface">
                        Step 4: Customer Details &amp; Confirmation
                      </h3>
                      <span className="font-label-sm text-label-sm text-primary uppercase font-bold">
                        Fast Guest Checkout
                      </span>
                    </div>

                    <div className="p-space-lg rounded-xl bg-surface-container-lowest shadow-md flex flex-col gap-space-md">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md">
                        <div className="flex flex-col gap-space-xs">
                          <label className="font-label-sm text-label-sm uppercase tracking-wider text-secondary font-semibold">
                            Full Name *
                          </label>
                          <input
                            className="p-space-sm bg-surface-container-low text-on-surface rounded-lg font-body-md focus:bg-surface-container focus:outline-none transition-colors"
                            placeholder="e.g. Julian Delgado"
                            type="text"
                            value={custName}
                            onChange={(e) => setCustName(e.target.value)}
                          />
                        </div>
                        <div className="flex flex-col gap-space-xs">
                          <label className="font-label-sm text-label-sm uppercase tracking-wider text-secondary font-semibold">
                            San Antonio Phone Number *
                          </label>
                          <input
                            className="p-space-sm bg-surface-container-low text-on-surface rounded-lg font-body-md focus:bg-surface-container focus:outline-none transition-colors"
                            placeholder="+1 210-xxx-xxxx"
                            type="tel"
                            value={custPhone}
                            onChange={(e) => setCustPhone(e.target.value)}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md">
                        <div className="flex flex-col gap-space-xs">
                          <label className="font-label-sm text-label-sm uppercase tracking-wider text-secondary font-semibold">
                            Email Address (Optional confirmation)
                          </label>
                          <input
                            className="p-space-sm bg-surface-container-low text-on-surface rounded-lg font-body-md focus:bg-surface-container focus:outline-none transition-colors"
                            placeholder="name@domain.com"
                            type="email"
                            value={custEmail}
                            onChange={(e) => setCustEmail(e.target.value)}
                          />
                        </div>
                        <div className="flex flex-col gap-space-xs">
                          <label className="font-label-sm text-label-sm uppercase tracking-wider text-secondary font-semibold">
                            Special Requests / Haircut Notes
                          </label>
                          <input
                            className="p-space-sm bg-surface-container-low text-on-surface rounded-lg font-body-md focus:bg-surface-container focus:outline-none transition-colors"
                            placeholder="Low skin taper, keep natural mustache bulk"
                            type="text"
                            value={custNotes}
                            onChange={(e) => setCustNotes(e.target.value)}
                          />
                        </div>
                      </div>

                      {bookingConfirmed && (
                        <div className="flex flex-col p-space-md rounded-xl bg-surface-container-high gap-space-sm">
                          <div className="flex items-center gap-space-xs text-primary">
                            <span className="material-symbols-outlined text-[24px]">
                              verified
                            </span>
                            <span className="font-headline-sm text-headline-sm uppercase font-bold text-on-surface">
                              Appointment Reserved!
                            </span>
                          </div>
                          <p className="font-body-sm text-body-sm text-on-surface">
                            Reference Code:{' '}
                            <strong className="font-label-md text-label-md tracking-wider bg-surface-container-lowest px-space-xs py-space-xs rounded">
                              {bookingCode}
                            </strong>
                            . A confirmation SMS was scheduled for{' '}
                            <span>{custPhone}</span> and synced to the Owner Studio Suite.
                          </p>
                          <div className="flex flex-wrap items-center gap-space-sm pt-space-xs">
                            <button
                              type="button"
                              onClick={() =>
                                showNotification(
                                  `Added ${bookingCode} (${selectedDate} at ${selectedTime}) to Google Calendar.`
                                )
                              }
                              className="px-space-md py-space-xs rounded bg-surface-container-lowest text-on-surface font-headline-sm text-body-sm hover:bg-surface-container transition-all flex items-center gap-space-xs shadow-sm"
                            >
                              <span className="material-symbols-outlined text-[16px] text-primary">
                                event
                              </span>
                              <span>Add to Google Calendar</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                showNotification(
                                  `Downloaded Apple iCal (.ics) pass for ${bookingCode}.`
                                )
                              }
                              className="px-space-md py-space-xs rounded bg-surface-container-lowest text-on-surface font-headline-sm text-body-sm hover:bg-surface-container transition-all flex items-center gap-space-xs shadow-sm"
                            >
                              <span className="material-symbols-outlined text-[16px] text-primary">
                                calendar_today
                              </span>
                              <span>Add to Apple iCal</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setActiveView('owner')}
                              className="px-space-md py-space-xs rounded bg-inverse-surface text-inverse-on-surface font-headline-sm text-body-sm hover:opacity-90 transition-all flex items-center gap-space-xs shadow-sm"
                            >
                              <span className="material-symbols-outlined text-[16px] text-inverse-primary">
                                analytics
                              </span>
                              <span>View in Owner Portal</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex justify-between pt-space-md">
                      <button
                        type="button"
                        onClick={() => setStep(3)}
                        className="px-space-lg py-space-sm bg-surface-container text-on-surface font-headline-sm text-body-md rounded-lg hover:bg-surface-container-high transition-all flex items-center gap-space-xs"
                      >
                        <span className="material-symbols-outlined text-[18px]">
                          arrow_back
                        </span>
                        <span>Back</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleFinalizeBooking}
                        className={`px-space-xl py-space-sm font-headline-sm text-body-md rounded-lg shadow-md transition-all flex items-center gap-space-xs ${
                          bookingConfirmed
                            ? 'bg-inverse-surface text-inverse-on-surface'
                            : 'bg-primary text-on-primary hover:bg-primary-container'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[20px]">
                          check
                        </span>
                        <span>
                          {bookingConfirmed
                            ? `Appointment Locked ${bookingCode}`
                            : 'Confirm & Lock Appointment'}
                        </span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Live Cart / Appointment Summary (4 Col - Desktop Sticky) */}
              <div className="lg:col-span-4 sticky top-24 flex flex-col rounded-xl bg-surface-container-lowest p-space-lg shadow-lg">
                <div className="flex items-center justify-between pb-space-sm mb-space-sm">
                  <span className="font-headline-sm text-headline-sm text-on-surface uppercase font-bold tracking-tight">
                    Appointment Summary
                  </span>
                  <span className="w-2 h-2 rounded-full bg-primary animate-ping"></span>
                </div>

                <div className="flex flex-col gap-space-xs mb-space-md">
                  {selectedServices.length === 0 ? (
                    <span className="font-body-sm text-secondary italic">
                      No services selected
                    </span>
                  ) : (
                    selectedServices.map((s) => (
                      <div
                        key={s.id}
                        className="flex justify-between items-center text-body-sm font-body-sm"
                      >
                        <span className="text-on-surface">{s.name}</span>
                        <span className="font-headline-sm text-headline-sm text-on-surface font-medium">
                          ${s.price.toFixed(2)}
                        </span>
                      </div>
                    ))
                  )}
                </div>

                <div className="flex flex-col gap-space-xs p-space-sm rounded-lg bg-surface-container-low mb-space-md">
                  <div className="flex items-center gap-space-xs text-on-surface-variant font-label-sm text-label-sm">
                    <span className="material-symbols-outlined text-[16px] text-primary">
                      person
                    </span>
                    <span>Barber:</span>
                    <strong className="text-on-surface">
                      {getBarberDisplayName()}
                    </strong>
                  </div>
                  <div className="flex items-center gap-space-xs text-on-surface-variant font-label-sm text-label-sm">
                    <span className="material-symbols-outlined text-[16px] text-primary">
                      event
                    </span>
                    <span>Date:</span>
                    <strong className="text-on-surface">{selectedDate}</strong>
                  </div>
                  <div className="flex items-center gap-space-xs text-on-surface-variant font-label-sm text-label-sm">
                    <span className="material-symbols-outlined text-[16px] text-primary">
                      schedule
                    </span>
                    <span>Time:</span>
                    <strong className="text-on-surface">
                      {selectedTime} ({totalDuration} Min)
                    </strong>
                  </div>
                  <div className="flex items-center gap-space-xs text-on-surface-variant font-label-sm text-label-sm">
                    <span className="material-symbols-outlined text-[16px] text-primary">
                      pin_drop
                    </span>
                    <span>1214 Babcock Rd, San Antonio</span>
                  </div>
                </div>

                <div className="flex flex-col pt-space-xs gap-space-xs">
                  <div className="flex justify-between items-center text-body-sm text-on-surface-variant">
                    <span>Estimated Duration</span>
                    <span className="font-label-md text-label-md font-bold text-on-surface">
                      {totalDuration} mins
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-body-sm text-on-surface-variant">
                    <span>Deposit Due Today</span>
                    <span className="font-label-md text-label-md text-primary font-bold">
                      $0.00 (Pay in Shop)
                    </span>
                  </div>
                  <div className="flex justify-between items-baseline pt-space-xs">
                    <span className="font-headline-sm text-headline-sm text-on-surface uppercase font-bold">
                      Total Estimate
                    </span>
                    <span className="font-display-lg text-headline-lg text-primary font-bold">
                      ${totalPrice.toFixed(2)}
                    </span>
                  </div>
                </div>

                <p className="font-label-sm text-label-sm text-on-surface-variant mt-space-md">
                  *Cash, Card, &amp; Apple Pay accepted in shop. Please arrive 5 minutes
                  early to enjoy a complementary hot towel or beverage.
                </p>
              </div>
            </div>
          </section>

          {/* SHOP DETAILS & LOCATION */}
          <section className="w-full bg-surface-container-low py-space-xl px-margin-mobile md:px-margin">
            <div className="max-w-[1280px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-gutter items-center">
              <div className="lg:col-span-6 flex flex-col gap-space-md">
                <span className="font-label-sm text-label-sm uppercase tracking-widest text-primary font-bold">
                  San Antonio Studio
                </span>
                <h2 className="font-headline-lg text-headline-lg text-on-surface uppercase tracking-tight">
                  Visit BlackLine Studios
                </h2>
                <p className="font-body-md text-body-md text-on-surface-variant">
                  Located on Babcock Rd in San Antonio, BlackLine Studios provides
                  classic straight-razor craftsmanship and razor-sharp fades in an
                  immaculate, unpretentious atmosphere.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-md pt-space-xs">
                  <div className="flex flex-col p-space-md rounded-xl bg-surface-container-lowest shadow-sm">
                    <div className="flex items-center gap-space-xs mb-space-xs text-primary">
                      <span className="material-symbols-outlined text-[20px]">
                        pin_drop
                      </span>
                      <span className="font-label-sm text-label-sm uppercase font-bold text-on-surface">
                        Physical Address
                      </span>
                    </div>
                    <p className="font-body-sm text-body-sm text-on-surface font-medium leading-relaxed">
                      1214 Babcock Rd
                      <br />
                      San Antonio, TX 78201
                      <br />
                      United States
                    </p>
                  </div>

                  <div className="flex flex-col p-space-md rounded-xl bg-surface-container-lowest shadow-sm">
                    <div className="flex items-center gap-space-xs mb-space-xs text-primary">
                      <span className="material-symbols-outlined text-[20px]">
                        call
                      </span>
                      <span className="font-label-sm text-label-sm uppercase font-bold text-on-surface">
                        Direct Line
                      </span>
                    </div>
                    <p className="font-body-sm text-body-sm text-on-surface font-medium leading-relaxed">
                      <a
                        className="hover:text-primary transition-colors font-semibold"
                        href="tel:2104385973"
                      >
                        +1 210-438-5973
                      </a>
                      <br />
                      <span className="font-label-sm text-label-sm text-secondary">
                        Walk-in queue checks welcome
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex flex-col p-space-md rounded-xl bg-surface-container-lowest shadow-sm">
                  <div className="flex items-center gap-space-xs mb-space-xs text-primary">
                    <span className="material-symbols-outlined text-[20px]">
                      schedule
                    </span>
                    <span className="font-label-sm text-label-sm uppercase font-bold text-on-surface">
                      Studio Operational Hours
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-sm font-body-sm text-body-sm text-on-surface">
                    <div className="flex justify-between">
                      <span>Monday – Saturday:</span>{' '}
                      <strong>11:00 AM – 7:00 PM</strong>
                    </div>
                    <div className="flex justify-between">
                      <span>Sunday:</span>{' '}
                      <span className="text-secondary italic">Closed</span>
                    </div>
                  </div>
                </div>

                <div className="p-space-sm rounded-lg bg-surface-container text-on-surface-variant font-label-sm text-label-sm">
                  <strong>Notice:</strong> Independent concept website &amp; custom
                  booking platform for BlackLine Studios, not an integrated Booksy
                  replacement.
                </div>
              </div>

              <div className="lg:col-span-6 flex flex-col gap-space-sm">
                <div
                  className="w-full h-80 rounded-xl bg-cover bg-center shadow-lg overflow-hidden relative"
                  style={{ backgroundImage: `url('${ASSETS.mapBg}')` }}
                >
                  <div className="absolute top-space-md left-space-md bg-inverse-surface/90 text-inverse-on-surface px-space-md py-space-xs rounded-lg backdrop-blur-sm shadow-md flex items-center gap-space-xs">
                    <span className="w-2.5 h-2.5 rounded-full bg-primary animate-pulse"></span>
                    <span className="font-label-sm text-label-sm font-semibold uppercase tracking-wider">
                      1214 Babcock Rd · Studio Hub
                    </span>
                  </div>
                  <div className="absolute bottom-space-md right-space-md">
                    <a
                      className="px-space-md py-space-xs rounded-lg bg-surface-container-lowest text-on-surface font-headline-sm text-body-sm shadow-md hover:bg-surface-container transition-all flex items-center gap-space-xs"
                      href="https://maps.google.com/?q=1214+Babcock+Rd+San+Antonio+TX+78201"
                      rel="noopener noreferrer"
                      target="_blank"
                    >
                      <span className="material-symbols-outlined text-[18px] text-primary">
                        directions
                      </span>
                      <span>Open in Google Maps</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* FOOTER */}
      <footer className="w-full bg-surface-container-lowest shadow-[0_-1px_8px_rgba(0,0,0,0.02)] mt-space-xl">
        <div className="w-full px-margin-mobile md:px-margin py-space-xl max-w-[1280px] mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-gutter mb-space-xl">
            <div className="md:col-span-2 flex flex-col gap-space-sm">
              <div className="flex items-center gap-space-md mb-space-xs">
                <img
                  alt="BlackLine Studios Logo"
                  className="h-10 w-10 rounded-lg object-cover shadow-sm ring-1 ring-outline-variant/40 bg-black"
                  src={ASSETS.logo}
                />
                <span className="font-headline-sm text-headline-sm uppercase tracking-tight text-on-surface font-bold">
                  BlackLine Studios
                </span>
              </div>
              <p className="font-body-md text-body-md text-on-surface-variant max-w-md">
                Master grooming, refined cuts, and classic straight-razor discipline at
                San Antonio&apos;s premier elevated neighborhood studio.
              </p>
              <div className="flex items-center gap-space-xs mt-space-sm text-on-surface-variant">
                <span className="material-symbols-outlined text-[18px] text-primary">
                  pin_drop
                </span>
                <span className="font-body-sm text-body-sm">
                  1214 Babcock Rd, San Antonio, TX 78201
                </span>
              </div>
              <div className="flex items-center gap-space-xs text-on-surface-variant">
                <span className="material-symbols-outlined text-[18px] text-primary">
                  phone_iphone
                </span>
                <span className="font-label-md text-label-md font-semibold">
                  +1 210-438-5973
                </span>
              </div>
              <a
                href={ASSETS.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-space-xs text-on-surface-variant hover:text-primary transition-colors w-fit"
              >
                <span className="material-symbols-outlined text-[18px] text-primary">
                  photo_camera
                </span>
                <span className="font-label-md text-label-md font-semibold">
                  @blacklinestudios.sa
                </span>
              </a>
            </div>

            <div className="flex flex-col gap-space-sm">
              <span className="font-label-sm text-label-sm uppercase tracking-widest text-primary font-bold">
                Studio Hours
              </span>
              <ul className="flex flex-col gap-space-xs font-body-sm text-body-sm text-on-surface-variant">
                <li className="flex justify-between">
                  <span className="text-on-surface">Mon – Sat:</span>
                  <span>11:00 AM – 7:00 PM</span>
                </li>
                <li className="flex justify-between">
                  <span className="text-on-surface">Sunday:</span>
                  <span>By Special Request</span>
                </li>
                <li className="mt-space-xs font-label-sm text-label-sm text-primary">
                  Walk-ins subject to queue availability
                </li>
              </ul>
            </div>

            <div className="flex flex-col gap-space-sm">
              <span className="font-label-sm text-label-sm uppercase tracking-widest text-primary font-bold">
                Navigation
              </span>
              <div className="flex flex-col gap-space-xs font-body-sm text-body-sm items-start">
                <button
                  type="button"
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="text-on-surface-variant hover:text-on-surface transition-colors"
                >
                  Public Experience
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('services-menu', 'services-and-pricing')}
                  className="text-on-surface-variant hover:text-on-surface transition-colors"
                >
                  Services &amp; Pricing Menu
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('our-barbers', 'our-barbers')}
                  className="text-on-surface-variant hover:text-on-surface transition-colors"
                >
                  Master Barber Roster
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('booking-engine', 'book-appointment')}
                  className="text-on-surface-variant hover:text-on-surface transition-colors"
                >
                  Book an Appointment
                </button>
                <button
                  type="button"
                  onClick={() => setActiveView('owner')}
                  className="text-on-surface-variant hover:text-on-surface transition-colors"
                >
                  Staff / Owner Portal
                </button>
              </div>
            </div>
          </div>

          <div className="pt-space-lg flex flex-col md:flex-row items-center justify-between gap-space-md">
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
              © 2024 BlackLine Studios. All rights reserved.
            </span>
            <span className="font-label-sm text-label-sm tracking-wide text-on-surface-variant">
              Independent website &amp; management concept for 1214 Babcock Rd, San
              Antonio, TX
            </span>
          </div>
        </div>
      </footer>

      {/* GALLERY LIGHTBOX MODAL */}
      {lightboxItem && (
        <div
          className="fixed inset-0 z-50 bg-inverse-surface/80 backdrop-blur-sm flex items-center justify-center p-space-md"
          onClick={() => setLightboxItem(null)}
        >
          <div
            className="bg-surface-container-lowest rounded-xl max-w-lg w-full overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={lightboxItem.src}
              alt={lightboxItem.alt}
              className="w-full aspect-square object-cover"
            />
            <div className="p-space-md flex items-center justify-between">
              <div>
                <span className="font-label-sm text-label-sm uppercase text-primary font-bold">
                  1214 Babcock Portfolio
                </span>
                <h4 className="font-headline-sm text-headline-sm text-on-surface">
                  {lightboxItem.label}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                className="px-space-md py-space-xs rounded-lg bg-surface-container-high text-on-surface font-label-sm uppercase font-bold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
