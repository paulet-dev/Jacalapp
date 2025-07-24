import { Picker } from '@react-native-picker/picker';
import React, { useContext, useState } from 'react';
import { FlatList, Modal, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import DeleteIcon from '../components/DeleteIcon';
import FactoPaymentIcon from '../components/FactoPaymentIcon';
import InvoicePaidCheckbox from '../components/InvoicePaidCheckbox';
import { DataContext } from './dataContext';

export default function PaymentsScreen() {
  const { payments, addPayment, deletePayment, invoices, clients, updatePayment } = useContext(DataContext);
  const [modalVisible, setModalVisible] = useState(false);
  const [form, setForm] = useState<{ invoiceId: string; amount: string; date: string; status: 'Reçu' | 'En attente'; method: string; }>({ invoiceId: '', amount: '', date: '', status: 'En attente', method: '' });
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const handleAddPayment = () => {
    if (!form.invoiceId || !form.amount || !form.date) return;
    addPayment(form);
    setForm({ invoiceId: '', amount: '', date: '', status: 'En attente', method: '' });
    setModalVisible(false);
  };

  const toggleStatus = (id: string) => {
    const payment = payments.find(p => p.id === id);
    if (!payment) return;
    updatePayment({ id, status: payment.status === 'Reçu' ? 'En attente' : 'Reçu' });
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#f8f4f1', padding: 24, paddingTop: 40 }}>
      <View style={{ alignItems: 'center', width: '100%' }}>
        {/* Titre modernisé avec logo */}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: 18 }}>
          <FactoPaymentIcon size={36} style={{ marginRight: 10 }} />
          <Text style={{ color: '#3a3e46', fontSize: 32, fontWeight: 'bold', fontFamily: 'Delight', textAlign: 'center', letterSpacing: -1 }}>
            Paiements
          </Text>
        </View>
        {/* Bouton modernisé */}
        <View style={{ alignItems: 'center', marginBottom: 24 }}>
          <TouchableOpacity onPress={() => setModalVisible(true)} style={{ backgroundColor: '#111', borderRadius: 18, paddingVertical: 14, paddingHorizontal: 32 }}>
            <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 18, fontFamily: 'Delight' }}>Ajouter un paiement</Text>
          </TouchableOpacity>
        </View>
        {/* Liste des paiements modernisée */}
        <View style={{ marginTop: 32, width: '100%', maxWidth: 600 }}>
          {payments.length === 0 ? (
            <Text style={{ color: '#888', fontSize: 16 }}>Aucun paiement pour le moment.</Text>
          ) : (
            <FlatList
              data={payments}
              keyExtractor={item => item.id}
              renderItem={({ item }) => {
                const invoice = invoices.find(inv => inv.id === item.invoiceId);
                const client = invoice ? clients.find(c => c.id === invoice.clientId) : null;
                return (
                  <View style={{ backgroundColor: '#eeeae7', borderRadius: 22, padding: 20, marginBottom: 24, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: '#3a3e46', fontSize: 20, fontWeight: 'bold', fontFamily: 'Delight', marginBottom: 2 }}>Facture : {invoice ? invoice.title : '—'}</Text>
                      <Text style={{ color: '#6b6764', fontSize: 15, marginBottom: 2 }}>Client : {client ? `${client.firstName} ${client.lastName}` : '—'}</Text>
                      <Text style={{ color: '#6b6764', fontSize: 15, marginBottom: 2 }}>Date : {item.date}</Text>
                      <Text style={{ color: '#6b6764', fontSize: 15, marginBottom: 2 }}>Méthode : {item.method}</Text>
                      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 2, marginTop: 2 }}>
                        <InvoicePaidCheckbox paid={item.status === 'Reçu'} onToggle={() => toggleStatus(item.id)} size={22} />
                        <Text style={{ color: item.status === 'Reçu' ? '#22c55e' : '#f59e42', fontWeight: 'bold', fontSize: 15, backgroundColor: item.status === 'Reçu' ? '#e7fbe9' : '#fff7e6', borderRadius: 8, alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 2, marginLeft: 6 }}>
                          {item.status}
                        </Text>
                      </View>
                    </View>
                    {/* Badge montant */}
                    <View style={{ borderWidth: 3, borderColor: '#fff', backgroundColor: 'transparent', borderRadius: 50, paddingVertical: 10, paddingHorizontal: 22, minWidth: 80, alignItems: 'center', justifyContent: 'center', marginLeft: 16 }}>
                      <Text style={{ color: '#222', fontWeight: 'bold', fontSize: 22, fontFamily: 'Delight', textAlign: 'center' }}>{item.amount} €</Text>
                    </View>
                    <TouchableOpacity onPress={() => setConfirmDeleteId(item.id)} style={{ backgroundColor: '#f3f2f1', borderRadius: 50, padding: 8, flexDirection: 'row', alignItems: 'center', marginLeft: 8 }}>
                      <DeleteIcon color="#d32f2f" size={20} />
                    </TouchableOpacity>
                  </View>
                );
              }}
              style={{ maxHeight: 520 }}
              contentContainerStyle={{ paddingBottom: 8 }}
              showsVerticalScrollIndicator={false}
            />
          )}
        </View>
      </View>
      {/* Modal modernisée */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.12)', justifyContent: 'center', alignItems: 'center' }}>
          <View style={{ width: '92%', maxWidth: 420, backgroundColor: '#f8f4f1', borderRadius: 28, padding: 28, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 16, shadowOffset: { width: 0, height: 6 }, elevation: 6 }}>
            <Text style={{ color: '#3a3e46', fontSize: 24, fontWeight: 'bold', fontFamily: 'Delight', marginBottom: 18, textAlign: 'center' }}>Ajouter un paiement</Text>
            <Text style={{ color: '#3a3e46', marginBottom: 4, fontWeight: 'bold', fontSize: 15 }}>Facture</Text>
            <View style={{ backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: '#e0dcd7', marginBottom: 12 }}>
              <Picker
                selectedValue={form.invoiceId}
                onValueChange={v => setForm(f => ({ ...f, invoiceId: v }))}
                style={{ height: 44, minHeight: 44, color: '#3a3e46', fontSize: 16 }}
                itemStyle={{ height: 44, minHeight: 44, color: '#3a3e46', fontSize: 16 }}
              >
                <Picker.Item label="Sélectionner une facture" value="" />
                {invoices.map(inv => (
                  <Picker.Item key={inv.id} label={inv.title} value={inv.id} />
                ))}
              </Picker>
            </View>
            <Text style={{ color: '#3a3e46', marginBottom: 4, fontWeight: 'bold', fontSize: 15 }}>Montant (€)</Text>
            <TextInput
              placeholder="Montant (€)"
              value={form.amount}
              onChangeText={v => setForm(f => ({ ...f, amount: v }))}
              style={{ backgroundColor: '#fff', borderRadius: 10, padding: 10, marginBottom: 8, borderWidth: 1, borderColor: '#e0dcd7', color: '#3a3e46', fontSize: 16 }}
              placeholderTextColor="#b0aca9"
              keyboardType="numeric"
            />
            <Text style={{ color: '#3a3e46', marginBottom: 4, fontWeight: 'bold', fontSize: 15 }}>Date</Text>
            <TextInput
              placeholder="Date (JJ/MM/AAAA)"
              value={form.date}
              onChangeText={v => setForm(f => ({ ...f, date: v }))}
              style={{ backgroundColor: '#fff', borderRadius: 10, padding: 10, marginBottom: 8, borderWidth: 1, borderColor: '#e0dcd7', color: '#3a3e46', fontSize: 16 }}
              placeholderTextColor="#b0aca9"
            />
            <Text style={{ color: '#3a3e46', marginBottom: 4, fontWeight: 'bold', fontSize: 15 }}>Méthode de paiement</Text>
            <TextInput
              placeholder="Méthode de paiement (ex: Virement, CB, Chèque)"
              value={form.method}
              onChangeText={v => setForm(f => ({ ...f, method: v }))}
              style={{ backgroundColor: '#fff', borderRadius: 10, padding: 10, marginBottom: 8, borderWidth: 1, borderColor: '#e0dcd7', color: '#3a3e46', fontSize: 16 }}
              placeholderTextColor="#b0aca9"
            />
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }}>
              <TouchableOpacity onPress={() => setForm(f => ({ ...f, status: 'Reçu' }))} style={{ flex: 1, marginHorizontal: 4, borderRadius: 8, paddingVertical: 10, alignItems: 'center', backgroundColor: form.status === 'Reçu' ? '#22c55e' : '#F6F7FB' }}>
                <Text style={{ color: form.status === 'Reçu' ? 'white' : '#22c55e', fontWeight: 'bold' }}>Reçu</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setForm(f => ({ ...f, status: 'En attente' }))} style={{ flex: 1, marginHorizontal: 4, borderRadius: 8, paddingVertical: 10, alignItems: 'center', backgroundColor: form.status === 'En attente' ? '#f59e42' : '#F6F7FB' }}>
                <Text style={{ color: form.status === 'En attente' ? 'white' : '#f59e42', fontWeight: 'bold' }}>En attente</Text>
              </TouchableOpacity>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 16 }}>
              <TouchableOpacity onPress={() => setModalVisible(false)} style={{ backgroundColor: '#E5E7EB', borderRadius: 14, paddingVertical: 12, paddingHorizontal: 28, flex: 1, marginRight: 8, alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 2 }}>
                <Text style={{ color: '#888', fontWeight: 'bold', fontSize: 16 }}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => {
                if (!form.invoiceId || !form.amount || !form.date) return;
                addPayment(form);
                setForm({ invoiceId: '', amount: '', date: '', status: 'En attente', method: '' });
                setModalVisible(false);
              }} style={{ backgroundColor: '#111', borderRadius: 14, paddingVertical: 12, paddingHorizontal: 28, flex: 1, marginLeft: 8, alignItems: 'center', shadowColor: '#5090fe', shadowOpacity: 0.10, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 2 }}>
                <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 16 }}>Ajouter</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
      {/* Modal de confirmation suppression */}
      <Modal visible={!!confirmDeleteId} transparent animationType="fade">
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.18)', justifyContent: 'center', alignItems: 'center' }}>
          <View style={{ width: '90%', maxWidth: 340, backgroundColor: '#fff', borderRadius: 24, padding: 28, alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.10, shadowRadius: 16, shadowOffset: { width: 0, height: 6 }, elevation: 8 }}>
            <FactoPaymentIcon size={48} style={{ marginBottom: 12 }} />
            <Text style={{ color: '#3a3e46', fontSize: 20, fontWeight: 'bold', fontFamily: 'Delight', textAlign: 'center', marginBottom: 12 }}>
              Êtes-vous sûr de vouloir supprimer ce paiement ?
            </Text>
            <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 8 }}>
              <TouchableOpacity onPress={() => setConfirmDeleteId(null)} style={{ backgroundColor: '#E5E7EB', borderRadius: 14, paddingVertical: 12, paddingHorizontal: 28, marginRight: 8, alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 2 }}>
                <Text style={{ color: '#888', fontWeight: 'bold', fontSize: 16 }}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => { if (confirmDeleteId) { deletePayment(confirmDeleteId); setConfirmDeleteId(null); } }} style={{ backgroundColor: '#ef4444', borderRadius: 14, paddingVertical: 12, paddingHorizontal: 28, marginLeft: 8, alignItems: 'center', shadowColor: '#d32f2f', shadowOpacity: 0.10, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 2 }}>
                <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 16 }}>Supprimer</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  paymentItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  paymentClient: {
    color: '#1E3A8A',
    fontSize: 16,
    fontWeight: 'bold',
    fontFamily: 'Delight',
  },
  paymentAmount: {
    color: '#2563EB',
    fontSize: 16,
    marginTop: 2,
  },
  paymentDate: {
    color: '#222',
    fontSize: 15,
    marginTop: 2,
  },
  paymentMethod: {
    color: '#888',
    fontSize: 15,
    marginTop: 2,
    marginBottom: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.12)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '90%',
    maxWidth: 400,
    backgroundColor: 'white',
    borderRadius: 24,
    padding: 24,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  modalTitle: {
    color: '#1E3A8A',
    fontSize: 22,
    fontWeight: 'bold',
    fontFamily: 'Delight',
    marginBottom: 16,
    textAlign: 'center',
  },
  input: {
    backgroundColor: '#F6F7FB',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    fontSize: 16,
    color: '#222',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  statusBtn: {
    flex: 1,
    marginHorizontal: 4,
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
  },
}); 