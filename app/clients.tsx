import React, { useContext } from 'react';
import { FlatList, Modal, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import DeleteIcon from '../components/DeleteIcon';
import EditIcon from '../components/EditIcon';
import FactoClientIcon from '../components/FactoClientIcon';
import { DataContext } from './dataContext';

interface Client {
  id: string;
  firstName: string;
  lastName: string;
  company: string;
  email: string;
  phone: string;
  address: string;
}

export default function ClientsScreen() {
  const { clients, addClient, deleteClient } = useContext(DataContext);
  const [modalVisible, setModalVisible] = React.useState(false);
  const [form, setForm] = React.useState({ firstName: '', lastName: '', company: '', email: '', phone: '', address: '' });
  const [confirmDeleteId, setConfirmDeleteId] = React.useState<string | null>(null);
  const [editClient, setEditClient] = React.useState<Client | null>(null);

  return (
    <View style={{ flex: 1, backgroundColor: '#f8f4f1', padding: 24, paddingTop: 40 }}>
      <View style={{ alignItems: 'center', width: '100%' }}>
        {/* Titre modernisé avec logo */}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: 18 }}>
          <FactoClientIcon size={36} style={{ marginRight: 10 }} />
          <Text style={{ color: '#3a3e46', fontSize: 32, fontWeight: 'bold', fontFamily: 'Delight', textAlign: 'center', letterSpacing: -1 }}>
            Clients
          </Text>
        </View>
        {/* Bouton modernisé */}
        <View style={{ alignItems: 'center', marginBottom: 24 }}>
          <TouchableOpacity onPress={() => setModalVisible(true)} style={{ backgroundColor: '#111', borderRadius: 18, paddingVertical: 14, paddingHorizontal: 32 }}>
            <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 18, fontFamily: 'Delight' }}>Ajouter un client</Text>
          </TouchableOpacity>
        </View>
        {/* Liste des clients modernisée */}
        <View style={{ marginTop: 32, width: '100%', maxWidth: 600 }}>
          {clients.length === 0 ? (
            <Text style={{ color: '#888', fontSize: 16 }}>Aucun client pour le moment.</Text>
          ) : (
            <FlatList
              data={clients}
              keyExtractor={item => item.id}
              renderItem={({ item }) => (
                <View style={{ backgroundColor: '#eeeae7', borderRadius: 22, padding: 20, marginBottom: 24, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: '#3a3e46', fontSize: 20, fontWeight: 'bold', fontFamily: 'Delight', marginBottom: 2 }}>{item.firstName} {item.lastName}</Text>
                    {item.company ? <Text style={{ color: '#6b6764', fontSize: 15, marginBottom: 2 }}>{item.company}</Text> : null}
                    <Text style={{ color: '#3a3e46', fontSize: 15, marginBottom: 2, fontStyle: 'italic' }}>{item.email}</Text>
                    {item.phone ? <Text style={{ color: '#3a3e46', fontSize: 15, marginBottom: 2, fontStyle: 'italic' }}>{item.phone}</Text> : null}
                    <Text style={{ color: '#6b6764', fontSize: 15, marginBottom: 2 }}>{item.address}</Text>
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <TouchableOpacity onPress={() => { setEditClient(item); setForm(item); setModalVisible(true); }} style={{ backgroundColor: '#f3f2f1', borderRadius: 50, padding: 8, flexDirection: 'row', alignItems: 'center', marginRight: 8 }}>
                      <EditIcon color="#111" size={20} />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => setConfirmDeleteId(item.id)} style={{ backgroundColor: '#f3f2f1', borderRadius: 50, padding: 8, flexDirection: 'row', alignItems: 'center' }}>
                      <DeleteIcon color="#d32f2f" size={20} />
                    </TouchableOpacity>
                  </View>
                </View>
              )}
              style={{ maxHeight: 520 }}
              contentContainerStyle={{ paddingBottom: 8 }}
              showsVerticalScrollIndicator={false}
            />
          )}
        </View>
      </View>
      {/* Modal d'ajout de client */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.12)', justifyContent: 'center', alignItems: 'center' }}>
          <View style={{ width: '92%', maxWidth: 420, backgroundColor: '#f8f4f1', borderRadius: 28, padding: 28, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 16, shadowOffset: { width: 0, height: 6 }, elevation: 6 }}>
            <Text style={{ color: '#3a3e46', fontSize: 24, fontWeight: 'bold', fontFamily: 'Delight', marginBottom: 18, textAlign: 'center' }}>
              {editClient ? 'Éditer le client' : 'Ajouter un client'}
            </Text>
            <TextInput placeholder="Prénom" value={form.firstName} onChangeText={v => setForm(f => ({ ...f, firstName: v }))} style={{ backgroundColor: '#fff', borderRadius: 10, padding: 10, marginBottom: 8, borderWidth: 1, borderColor: '#e0dcd7', color: '#3a3e46', fontSize: 16 }} placeholderTextColor="#b0aca9" />
            <TextInput placeholder="Nom de famille" value={form.lastName} onChangeText={v => setForm(f => ({ ...f, lastName: v }))} style={{ backgroundColor: '#fff', borderRadius: 10, padding: 10, marginBottom: 8, borderWidth: 1, borderColor: '#e0dcd7', color: '#3a3e46', fontSize: 16 }} placeholderTextColor="#b0aca9" />
            <TextInput placeholder="Société (optionnel)" value={form.company} onChangeText={v => setForm(f => ({ ...f, company: v }))} style={{ backgroundColor: '#fff', borderRadius: 10, padding: 10, marginBottom: 8, borderWidth: 1, borderColor: '#e0dcd7', color: '#3a3e46', fontSize: 16 }} placeholderTextColor="#b0aca9" />
            <TextInput placeholder="Email" value={form.email} onChangeText={v => setForm(f => ({ ...f, email: v }))} style={{ backgroundColor: '#fff', borderRadius: 10, padding: 10, marginBottom: 8, borderWidth: 1, borderColor: '#e0dcd7', color: '#3a3e46', fontSize: 16 }} placeholderTextColor="#b0aca9" keyboardType="email-address" />
            <TextInput placeholder="Téléphone (optionnel)" value={form.phone} onChangeText={v => setForm(f => ({ ...f, phone: v }))} style={{ backgroundColor: '#fff', borderRadius: 10, padding: 10, marginBottom: 8, borderWidth: 1, borderColor: '#e0dcd7', color: '#3a3e46', fontSize: 16 }} placeholderTextColor="#b0aca9" keyboardType="phone-pad" />
            <TextInput placeholder="Adresse" value={form.address} onChangeText={v => setForm(f => ({ ...f, address: v }))} style={{ backgroundColor: '#fff', borderRadius: 10, padding: 10, marginBottom: 8, borderWidth: 1, borderColor: '#e0dcd7', color: '#3a3e46', fontSize: 16 }} placeholderTextColor="#b0aca9" />
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 16 }}>
              <TouchableOpacity onPress={() => setModalVisible(false)} style={{ backgroundColor: '#E5E7EB', borderRadius: 14, paddingVertical: 12, paddingHorizontal: 28, flex: 1, marginRight: 8, alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 2 }}>
                <Text style={{ color: '#888', fontWeight: 'bold', fontSize: 16 }}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => {
                if (!form.firstName || !form.lastName || !form.email) return;
                if (editClient) {
                  // Update existing client
                  const updatedClient = { ...editClient, ...form };
                  // Assuming addClient handles both add and update, or you might need a separate update function
                  addClient(updatedClient);
                } else {
                  // Add new client
                  addClient(form);
                }
                setForm({ firstName: '', lastName: '', company: '', email: '', phone: '', address: '' });
                setEditClient(null); // Clear edit client after saving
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
            <FactoClientIcon size={48} style={{ marginBottom: 12 }} />
            <Text style={{ color: '#3a3e46', fontSize: 20, fontWeight: 'bold', fontFamily: 'Delight', textAlign: 'center', marginBottom: 12 }}>
              Êtes-vous sûr de vouloir supprimer ce client ?
            </Text>
            <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 8 }}>
              <TouchableOpacity onPress={() => setConfirmDeleteId(null)} style={{ backgroundColor: '#E5E7EB', borderRadius: 14, paddingVertical: 12, paddingHorizontal: 28, marginRight: 8, alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 2 }}>
                <Text style={{ color: '#888', fontWeight: 'bold', fontSize: 16 }}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => { if (confirmDeleteId) { deleteClient(confirmDeleteId); setConfirmDeleteId(null); } }} style={{ backgroundColor: '#ef4444', borderRadius: 14, paddingVertical: 12, paddingHorizontal: 28, marginLeft: 8, alignItems: 'center', shadowColor: '#d32f2f', shadowOpacity: 0.10, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 2 }}>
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
  clientItem: {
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
  clientName: {
    color: '#1E3A8A',
    fontSize: 18,
    fontWeight: 'bold',
    fontFamily: 'Delight',
  },
  clientCompany: {
    color: '#888',
    fontSize: 15,
    marginTop: 2,
  },
  clientEmail: {
    color: '#2563EB',
    fontSize: 14,
    marginTop: 2,
  },
  clientPhone: {
    color: '#2563EB',
    fontSize: 14,
    marginTop: 2,
  },
  clientAddress: {
    color: '#222',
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
}); 