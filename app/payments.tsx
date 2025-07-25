import { Picker } from '@react-native-picker/picker';
import React, { useContext, useState } from 'react';
import { FlatList, Modal, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import DeleteIcon from '../components/DeleteIcon';
import EditIcon from '../components/EditIcon';
import FactoPaymentIcon from '../components/FactoPaymentIcon';
import InvoicePaidCheckbox from '../components/InvoicePaidCheckbox';
import { DataContext } from './dataContext';

export default function PaymentsScreen() {
  const { payments, addPayment, deletePayment, invoices, clients, updatePayment } = useContext(DataContext);
  const [modalVisible, setModalVisible] = useState(false);
  const [form, setForm] = useState<{ invoiceId: string; amount: string; date: string; status: 'Reçu' | 'En attente'; method: string; }>({ invoiceId: '', amount: '', date: '', status: 'En attente', method: '' });
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [editPayment, setEditPayment] = useState<any>(null);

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
                  <View style={{ backgroundColor: '#eeeae7', borderRadius: 22, padding: 20, marginBottom: 24 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 2 }}>
                      <Text style={{ color: '#3a3e46', fontSize: 18, fontWeight: 'bold', fontFamily: 'Delight' }}>Facture : {invoice ? invoice.title : '—'}</Text>
                      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <TouchableOpacity onPress={() => { setEditPayment(item); setForm(item); setModalVisible(true); }} style={{ backgroundColor: '#f3f2f1', borderRadius: 50, padding: 8, marginRight: 4 }}>
                          <EditIcon color="#111" size={20} />
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => setConfirmDeleteId(item.id)} style={{ backgroundColor: '#f3f2f1', borderRadius: 50, padding: 8 }}>
                          <DeleteIcon color="#d32f2f" size={20} />
                        </TouchableOpacity>
                      </View>
                    </View>
                    <Text style={{ color: '#6b6764', fontSize: 15, fontStyle: 'italic', marginBottom: 2 }}>Client : {client ? `${client.firstName} ${client.lastName}` : '—'}</Text>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 2, marginBottom: 2 }}>
                      <Text style={{ color: '#b0aca9', fontSize: 14 }}>Date : {item.date}</Text>
                      <Text style={{ color: '#b0aca9', fontSize: 14 }}>Méthode : {item.method}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <InvoicePaidCheckbox paid={item.status === 'Reçu'} onToggle={() => toggleStatus(item.id)} size={22} />
                        <Text style={{ color: item.status === 'Reçu' ? '#22c55e' : '#f59e42', fontWeight: 'bold', fontSize: 15, backgroundColor: item.status === 'Reçu' ? '#e7fbe9' : '#fff7e6', borderRadius: 8, alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 2, marginLeft: 6 }}>
                          {item.status}
                        </Text>
                      </View>
                      <View style={{ backgroundColor: '#f3f2f1', borderRadius: 50, paddingVertical: 8, paddingHorizontal: 20, minWidth: 70, alignItems: 'center' }}>
                        <Text style={{ color: '#222', fontWeight: 'bold', fontSize: 18, fontFamily: 'Delight', textAlign: 'center' }}>{item.amount} €</Text>
                      </View>
                    </View>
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
            <Text style={{ color: '#3a3e46', fontSize: 24, fontWeight: 'bold', fontFamily: 'Delight', marginBottom: 18, textAlign: 'center' }}>
              {editPayment ? 'Éditer le paiement' : 'Ajouter un paiement'}
            </Text>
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
                if (editPayment) {
                  updatePayment({ id: editPayment.id, ...form });
                } else {
                  addPayment(form);
                }
                setForm({ invoiceId: '', amount: '', date: '', status: 'En attente', method: '' });
                setEditPayment(null);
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