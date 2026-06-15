import React, { createContext, useContext, useState, useEffect } from 'react';
import { db } from '../config/firebase';
import { collection, onSnapshot, query, orderBy, where } from 'firebase/firestore';
import { useAuth } from './AuthContext'; // <-- Import useAuth

const TicketContext = createContext();

export function TicketProvider({ children }) {
  const { currentUser } = useAuth(); // <-- Grab the logged-in user
  const [tickets, setTickets] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const addNotification = (msg) => {
    setNotifications(prev => [{ id: Date.now(), msg }, ...prev]);
  };
  
  const clearNotifications = () => setNotifications([]);

  useEffect(() => {
    // 1. If nobody is logged in, don't query the database
    if (!currentUser) {
      setTickets([]);
      setLoading(false);
      return;
    }

    // 2. Build a smart query based on the user's role
    let q;
    if (currentUser.role === 'Client') {
      // Clients ONLY fetch tickets where the client_id matches their own UID
      q = query(
        collection(db, 'tickets'), 
        where('client_id', '==', currentUser.uid)
        // Note: Removing orderBy here temporarily to prevent needing a complex Firebase Index right away
      );
    } else {
      // Support Engineers and Admins fetch everything
      q = query(collection(db, 'tickets'), orderBy('created_at', 'desc'));
    }
    
    // 3. Listen to the smart query
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const liveTickets = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      // Sort client tickets locally since we removed orderBy in their query
      if (currentUser.role === 'Client') {
        liveTickets.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      }

      setTickets(liveTickets);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [currentUser]); // <-- Rerun this effect if the user changes

  return (
    <TicketContext.Provider value={{ 
      tickets, 
      notifications, 
      addNotification,
      clearNotifications
    }}>
      {!loading ? children : <div className="min-h-screen flex items-center justify-center font-semibold text-slate-500">Connecting to secure server...</div>}
    </TicketContext.Provider>
  );
}

export const useTickets = () => useContext(TicketContext);