import React, { createContext, useContext, useState } from 'react';
import {
  INITIAL_ADMIN_CATALOG,
  INITIAL_APPOINTMENTS,
  INITIAL_CHAIRS,
  INITIAL_QUEUE,
} from '../data/studioData';

const StudioContext = createContext(null);

export function StudioProvider({ children }) {
  const [activeView, setActiveView] = useState('public'); // 'public' | 'owner'
  const [queue, setQueue] = useState(INITIAL_QUEUE);
  const [appointments, setAppointments] = useState(INITIAL_APPOINTMENTS);
  const [chairs, setChairs] = useState(INITIAL_CHAIRS);
  const [adminCatalog, setAdminCatalog] = useState(INITIAL_ADMIN_CATALOG);
  const [revenue, setRevenue] = useState({
    cash: 160,
    card: 325,
    target: 750,
    completedCuts: 6,
  });
  const [toast, setToast] = useState(null);

  const showNotification = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3200);
  };

  // Walk-in queue operations
  const addWalkIn = ({ name, phone, service, barber }) => {
    const newItem = {
      id: `q-${Date.now()}`,
      name,
      phone: phone || 'Walk-in',
      service,
      barber,
      waitText: 'Just Now',
      status: 'Waiting in lounge',
      isPriority: true,
      activeAction: null,
    };
    setQueue((prev) => [...prev, newItem]);
    showNotification(`${name} added to live waiting lounge queue.`);
  };

  const updateQueueItemStatus = (id, newStatus, actionKey) => {
    setQueue((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, status: newStatus, activeAction: actionKey }
          : item
      )
    );
    showNotification(`Patron queue status updated to "${newStatus}".`);
  };

  const removeQueueItem = (id) => {
    setQueue((prev) => prev.filter((item) => item.id !== id));
    showNotification('Walk-in patron removed from queue.');
  };

  // Appointment operations
  const markAppointmentCheckedIn = (id) => {
    setAppointments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: 'Checked In' } : a))
    );
    showNotification('Patron checked in and assigned to chair.');
  };

  const addAppointment = ({
    clientName,
    phone,
    time,
    barber,
    service,
    price = 35,
  }) => {
    let formattedTime = time || '02:30';
    let period = 'PM';
    if (time && time.includes(':')) {
      const parts = time.replace(/\s*(AM|PM)/i, '').split(':');
      let hour = parseInt(parts[0], 10);
      const mins = parts[1] || '00';
      if (time.toUpperCase().includes('AM')) {
        period = 'AM';
      } else if (time.toUpperCase().includes('PM')) {
        period = 'PM';
      } else {
        period = hour >= 12 ? 'PM' : 'AM';
        if (hour > 12) hour -= 12;
        if (hour === 0) hour = 12;
      }
      formattedTime = `${String(hour).padStart(2, '0')}:${mins}`;
    }

    const barberKey =
      barber?.toLowerCase().includes('alex')
        ? 'Alex'
        : barber?.toLowerCase().includes('elena')
        ? 'Elena'
        : 'Marcus';

    const newAppt = {
      id: `appt-${Date.now()}`,
      time: formattedTime,
      period,
      clientName,
      phone: phone || '+1 (210) 555-0199',
      barber: barberKey,
      barberFullName:
        barberKey === 'Alex'
          ? 'Alex Rodriguez'
          : barberKey === 'Elena'
          ? 'Elena Morales'
          : 'Marcus Hayes',
      chairLabel: `Chair (${barberKey})`,
      service,
      price,
      status: 'Confirmed',
      hasHistoryLink: true,
      hasSmsBtn: true,
    };

    setAppointments((prev) => [newAppt, ...prev]);
    showNotification(`Appointment confirmed for ${clientName} (${formattedTime} ${period}).`);
    return newAppt;
  };

  // Payment settlement
  const recordPayment = ({ clientName, totalAmount, method }) => {
    setRevenue((prev) => ({
      ...prev,
      cash: method === 'Cash' ? prev.cash + totalAmount : prev.cash,
      card: method !== 'Cash' ? prev.card + totalAmount : prev.card,
      completedCuts: prev.completedCuts + 1,
    }));
    setAppointments((prev) =>
      prev.map((a) =>
        a.clientName === clientName
          ? { ...a, status: 'Completed', settledMethod: method }
          : a
      )
    );
    showNotification(
      `Payment of $${totalAmount.toFixed(2)} (${method}) recorded for ${clientName}.`
    );
  };

  // Service Catalog operations
  const updateCatalogItem = (id, changes) => {
    setAdminCatalog((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...changes } : item))
    );
  };

  const addCatalogService = ({ name, description, price, duration }) => {
    const newItem = {
      id: `cat-${Date.now()}`,
      name,
      description:
        description || 'Custom tailored grooming ritual with straight-razor finish.',
      price: Number(price) || 35,
      duration: Number(duration) || 45,
      active: true,
    };
    setAdminCatalog((prev) => [...prev, newItem]);
    showNotification(`Service "${name}" created and added to active catalog.`);
  };

  // Toggle chair status
  const toggleChairStatus = (chairId) => {
    setChairs((prev) =>
      prev.map((c) =>
        c.id === chairId
          ? {
              ...c,
              status: c.status === 'BUSY' ? 'READY' : 'BUSY',
              currentLabel:
                c.status === 'BUSY' ? 'Station Ready & Sanitized' : 'In Chair: Walk-In Patron',
            }
          : c
      )
    );
  };

  return (
    <StudioContext.Provider
      value={{
        activeView,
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
        toast,
        showNotification,
      }}
    >
      {children}
    </StudioContext.Provider>
  );
}

export function useStudio() {
  const ctx = useContext(StudioContext);
  if (!ctx) throw new Error('useStudio must be used inside StudioProvider');
  return ctx;
}
