import React, { createContext, useContext, useState, useEffect } from 'react';
import { db } from '../config/firebase';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';

const TicketContext = createContext();

export function TicketProvider({ children }) {
  const [tickets, setTickets] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  // Global Notification Helper
  const addNotification = (msg) => {
    setNotifications(prev => [{ id: Date.now(), msg }, ...prev]);
  };
  const clearNotifications = () => setNotifications([]);
  // Live Firestore Listener
  useEffect(() => {
    // Look at the 'tickets' collection, order by newest first
    const q = query(collection(db, 'tickets'), orderBy('created_at', 'desc'));
    
    // onSnapshot listens for ANY changes in the database in real-time
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const liveTickets = snapshot.docs.map(doc => ({
        id: doc.id, // Using Firestore's unique document ID
        ...doc.data()
      }));
      
      setTickets(liveTickets);
      setLoading(false);
    });

    // Cleanup the listener when the app unmounts
    return () => unsubscribe();
  }, []);

  return (
    <TicketContext.Provider value={{ 
      tickets, 
      notifications, 
      addNotification,
      clearNotifications
    }}>
      {/* Wait to render the app until the first batch of tickets loads */}
      {!loading ? children : <div className="min-h-screen flex items-center justify-center">Loading Database...</div>}
    </TicketContext.Provider>
  );
}

export const useTickets = () => useContext(TicketContext);