import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useEffect, useState } from 'react';

export interface Client {
  id: string;
  firstName: string;
  lastName: string;
  company: string;
  email: string;
  phone: string;
  address: string;
}

export interface InvoiceItem {
  description: string;
  rate: string;
  quantity: string;
}

export interface Invoice {
  id: string;
  clientId: string;
  title: string;
  amount: string;
  paid: boolean;
  template: string;
  items: InvoiceItem[];
}

export interface Payment {
  id: string;
  invoiceId: string;
  amount: string;
  date: string;
  status: 'Reçu' | 'En attente';
  method: string;
}

interface DataContextType {
  clients: Client[];
  addClient: (c: Omit<Client, 'id'>) => void;
  deleteClient: (id: string) => void;
  invoices: Invoice[];
  addInvoice: (i: Omit<Invoice, 'id'>) => void;
  updateInvoice: (i: Partial<Invoice> & { id: string }) => void;
  deleteInvoice: (id: string) => void;
  payments: Payment[];
  addPayment: (p: Omit<Payment, 'id'>) => void;
  deletePayment: (id: string) => void;
  updatePayment: (p: Partial<Payment> & { id: string }) => void;
}

export const DataContext = createContext<DataContextType>({} as any);

export const DataProvider = ({ children }: { children: React.ReactNode }) => {
  const [clients, setClients] = useState<Client[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Chargement des données au démarrage
  useEffect(() => {
    (async () => {
      const c = await AsyncStorage.getItem('clients');
      const i = await AsyncStorage.getItem('invoices');
      const p = await AsyncStorage.getItem('payments');
      if (c) setClients(JSON.parse(c));
      if (i) setInvoices(JSON.parse(i));
      if (p) setPayments(JSON.parse(p));
      setIsLoading(false);
    })();
  }, []);

  // Sauvegarde automatique (uniquement après chargement)
  useEffect(() => { 
    if (!isLoading) {
      console.log('Sauvegarde invoices', invoices);
      AsyncStorage.setItem('invoices', JSON.stringify(invoices)); 
    }
  }, [invoices, isLoading]);
  useEffect(() => { if (!isLoading) AsyncStorage.setItem('clients', JSON.stringify(clients)); }, [clients, isLoading]);
  useEffect(() => { if (!isLoading) AsyncStorage.setItem('payments', JSON.stringify(payments)); }, [payments, isLoading]);

  // Clients
  const addClient = (c: Omit<Client, 'id'>) => setClients(prev => [...prev, { ...c, id: Date.now().toString() }]);
  const deleteClient = (id: string) => setClients(prev => prev.filter(c => c.id !== id));

  // Invoices
  const addInvoice = (i: Omit<Invoice, 'id'> & { id?: string }) => setInvoices(prev => [...prev, { ...i, id: i.id || Date.now().toString() }]);
  const updateInvoice = (i: Partial<Invoice> & { id: string }) => setInvoices(prev => prev.map(inv => inv.id === i.id ? { ...inv, ...i } : inv));
  const deleteInvoice = (id: string) => setInvoices(prev => prev.filter(inv => inv.id !== id));

  // Payments
  const addPayment = (p: Omit<Payment, 'id'>) => setPayments(prev => [...prev, { ...p, id: Date.now().toString() }]);
  const deletePayment = (id: string) => setPayments(prev => prev.filter(pay => pay.id !== id));
  const updatePayment = (p: Partial<Payment> & { id: string }) => setPayments(prev => prev.map(pay => pay.id === p.id ? { ...pay, ...p } : pay));

  if (isLoading) return null;
  return (
    <DataContext.Provider value={{ clients, addClient, deleteClient, invoices, addInvoice, updateInvoice, deleteInvoice, payments, addPayment, deletePayment, updatePayment }}>
      {children}
    </DataContext.Provider>
  );
}; 