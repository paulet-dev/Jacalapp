import React from 'react';
import { ScrollView, View, Text, TouchableOpacity, Alert } from 'react-native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { invoiceTemplates } from './invoices';

const templates = [
  { key: 'classic', name: 'Classique', color: '#1E3A8A' },
  { key: 'modern', name: 'Moderne', color: '#2563EB' },
  { key: 'minimal', name: 'Minimaliste', color: '#222' },
  { key: 'corporate', name: 'Corporate', color: '#1E3A8A' },
  { key: 'fun', name: 'Fun', color: '#f59e42' },
  { key: 'prominimal', name: 'Pro Minimal', color: '#111' },
];

const fakeInvoice = {
  id: '12345',
  title: 'Exemple de facture',
  amount: '2750',
  client: 'Imani Olowe',
  paid: false,
  items: [
    { description: 'Copy Writing', rate: '50', quantity: '5' },
    { description: 'Website Design', rate: '100', quantity: '15' },
    { description: 'Website Development', rate: '100', quantity: '10' },
  ],
  template: 'classic',
};
const fakeUser = {
  name: 'Samira Hadid',
  siret: '123456789',
  email: 'hello@reallygreatsite.com',
  address: '123 Anywhere St, Any City, ST 12345',
  logo: '',
  brandColor: '#1E3A8A',
  bank: 'Really Great Bank',
  account: '0123 4567 8901',
};

export default function TemplatesGallery() {
  const previewPDF = async (key) => {
    try {
      const html = invoiceTemplates[key](fakeInvoice, fakeUser);
      const { uri } = await Print.printToFileAsync({ html });
      await Sharing.shareAsync(uri);
    } catch (e) {
      Alert.alert('Erreur', 'Impossible de générer le PDF.');
    }
  };
  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#F6F7FB', padding: 24 }}>
      <Text style={{ color: '#1E3A8A', fontSize: 28, fontWeight: 'bold', marginBottom: 24, fontFamily: 'Delight' }}>Aperçu des modèles de facture</Text>
      {templates.map(tpl => (
        <View key={tpl.key} style={{ backgroundColor: 'white', borderRadius: 18, padding: 20, marginBottom: 24, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 2 }}>
          <Text style={{ color: tpl.color, fontSize: 20, fontWeight: 'bold', marginBottom: 8 }}>{tpl.name}</Text>
          {/* Mini-aperçu stylisé */}
          <View style={{ backgroundColor: '#faf9f6', borderRadius: 8, padding: 16, borderWidth: 1, borderColor: '#eee', marginBottom: 8 }}>
            <Text style={{ color: tpl.color, fontWeight: 'bold', fontSize: 18 }}>Invoice</Text>
            <Text style={{ color: '#888', fontSize: 12 }}>Client : ...</Text>
            <Text style={{ color: '#888', fontSize: 12 }}>Prestations : ...</Text>
            <Text style={{ color: '#888', fontSize: 12 }}>Total : ...</Text>
          </View>
          <TouchableOpacity onPress={() => previewPDF(tpl.key)} style={{ backgroundColor: tpl.color, borderRadius: 8, paddingVertical: 8, paddingHorizontal: 18, alignSelf: 'flex-start', marginTop: 8 }}>
            <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 15 }}>Prévisualiser PDF</Text>
          </TouchableOpacity>
          <Text style={{ color: '#888', fontSize: 13, marginTop: 8 }}>Un aperçu rapide du style « {tpl.name} »</Text>
        </View>
      ))}
    </ScrollView>
  );
} 