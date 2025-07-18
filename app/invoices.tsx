import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import React, { useState } from 'react';
import { Alert, Button, FlatList, Modal, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import TemplatesGallery from './templates';

// Type de prestation
interface InvoiceItem {
  description: string;
  rate: string;
  quantity: string;
}
// Type de facture
interface Invoice {
  id: string;
  title: string;
  amount: string;
  client: string;
  paid: boolean;
  items?: InvoiceItem[];
}

export default function InvoicesScreen() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editInvoice, setEditInvoice] = useState<Invoice | null>(null);
  const [form, setForm] = useState({
    title: '',
    amount: '',
    client: '',
    template: 'classic',
    items: [
      { description: '', rate: '', quantity: '' }
    ]
  });
  const [selectedTemplate, setSelectedTemplate] = useState('classic');
  const [templateModalVisible, setTemplateModalVisible] = useState(false);
  const [activeTab, setActiveTab] = useState<'invoices' | 'templates'>('invoices');

  // Modèles HTML de facture
  const invoiceTemplates: Record<string, (invoice: Invoice, user: any) => string> = {
    classic: (invoice, user) => `
      <div style="font-family: Arial; padding: 32px;">
        <img src="${user.logo || ''}" style="width: 100px; height: 100px; object-fit: contain; margin-bottom: 16px;" />
        <h1 style="color: ${user.brandColor || '#1E3A8A'};">Facture</h1>
        <p><strong>Freelance :</strong> ${user.name || ''} <br/> SIRET : ${user.siret || ''} <br/> Email : ${user.email || ''} <br/> Adresse : ${user.address || ''}</p>
        <hr/>
        <p><strong>Client :</strong> ${invoice.client}</p>
        <p><strong>Titre :</strong> ${invoice.title}</p>
        <p><strong>Montant :</strong> ${invoice.amount} €</p>
        <p><strong>Status :</strong> ${invoice.paid ? 'Payée' : 'Non payée'}</p>
      </div>
    `,
    modern: (invoice, user) => `
      <div style="font-family: 'Segoe UI', sans-serif; background: #f6f7fb; padding: 40px; border-radius: 24px;">
        <div style="display: flex; align-items: center; margin-bottom: 24px;">
          <img src="${user.logo || ''}" style="width: 60px; height: 60px; border-radius: 12px; margin-right: 16px;" />
          <div>
            <h2 style="margin: 0; color: ${user.brandColor || '#2563EB'};">${user.name || ''}</h2>
            <div style="font-size: 12px; color: #888;">SIRET : ${user.siret || ''}</div>
            <div style="font-size: 12px; color: #888;">${user.email || ''}</div>
            <div style="font-size: 12px; color: #888;">${user.address || ''}</div>
          </div>
        </div>
        <h1 style="color: ${user.brandColor || '#2563EB'};">Facture</h1>
        <div style="margin-bottom: 12px;"><strong>Client :</strong> ${invoice.client}</div>
        <div style="margin-bottom: 12px;"><strong>Titre :</strong> ${invoice.title}</div>
        <div style="margin-bottom: 12px;"><strong>Montant :</strong> <span style="color: #22c55e;">${invoice.amount} €</span></div>
        <div style="margin-bottom: 12px;"><strong>Status :</strong> <span style="color: ${invoice.paid ? '#22c55e' : '#f59e42'};">${invoice.paid ? 'Payée' : 'Non payée'}</span></div>
      </div>
    `,
    minimal: (invoice, user) => `
      <div style="font-family: 'Helvetica Neue', Arial, sans-serif; padding: 40px; color: #222;">
        <div style="display: flex; align-items: center; margin-bottom: 24px;">
          <img src="${user.logo || ''}" style="width: 48px; height: 48px; margin-right: 16px;" />
          <span style="font-size: 20px; font-weight: bold;">${user.name || ''}</span>
        </div>
        <h2 style="color: ${user.brandColor || '#222'}; margin-bottom: 24px;">Facture</h2>
        <div style="margin-bottom: 8px;"><strong>Client :</strong> ${invoice.client}</div>
        <div style="margin-bottom: 8px;"><strong>Titre :</strong> ${invoice.title}</div>
        <div style="margin-bottom: 8px;"><strong>Montant :</strong> ${invoice.amount} €</div>
        <div style="margin-bottom: 8px;"><strong>Status :</strong> ${invoice.paid ? 'Payée' : 'Non payée'}</div>
      </div>
    `,
    corporate: (invoice, user) => `
      <div style="font-family: 'Roboto', Arial, sans-serif; border: 4px solid ${user.brandColor || '#1E3A8A'}; border-radius: 18px; padding: 36px;">
        <div style="background: ${user.brandColor || '#1E3A8A'}; color: white; padding: 18px 24px; border-radius: 12px 12px 0 0; margin-bottom: 24px; display: flex; align-items: center;">
          <img src="${user.logo || ''}" style="width: 40px; height: 40px; margin-right: 16px; border-radius: 8px; background: white;" />
          <span style="font-size: 22px; font-weight: bold;">${user.name || ''}</span>
        </div>
        <h2 style="color: ${user.brandColor || '#1E3A8A'}; margin-bottom: 18px;">Facture</h2>
        <div style="margin-bottom: 8px;"><strong>Client :</strong> ${invoice.client}</div>
        <div style="margin-bottom: 8px;"><strong>Titre :</strong> ${invoice.title}</div>
        <div style="margin-bottom: 8px;"><strong>Montant :</strong> ${invoice.amount} €</div>
        <div style="margin-bottom: 8px;"><strong>Status :</strong> ${invoice.paid ? 'Payée' : 'Non payée'}</div>
      </div>
    `,
    fun: (invoice, user) => `
      <div style="font-family: 'Comic Sans MS', cursive, sans-serif; padding: 36px; background: #fffbe7; border-radius: 24px; border: 2px dashed ${user.brandColor || '#f59e42'};">
        <div style="display: flex; align-items: center; margin-bottom: 18px;">
          <img src="${user.logo || ''}" style="width: 50px; height: 50px; margin-right: 14px; border-radius: 50%; border: 2px solid ${user.brandColor || '#f59e42'};" />
          <span style="font-size: 22px; font-weight: bold; color: ${user.brandColor || '#f59e42'};">${user.name || ''}</span>
        </div>
        <h2 style="color: ${user.brandColor || '#f59e42'}; margin-bottom: 16px;">Facture 🎉</h2>
        <div style="margin-bottom: 8px;"><strong>Client :</strong> ${invoice.client}</div>
        <div style="margin-bottom: 8px;"><strong>Titre :</strong> ${invoice.title}</div>
        <div style="margin-bottom: 8px;"><strong>Montant :</strong> ${invoice.amount} €</div>
        <div style="margin-bottom: 8px;"><strong>Status :</strong> ${invoice.paid ? 'Payée' : 'Non payée'}</div>
      </div>
    `,
    prominimal: (invoice, user) => {
      // Calcul des totaux
      const items = invoice.items || [];
      const subtotal = items.reduce((sum, item) => {
        const rate = parseFloat(item.rate.replace(',', '.')) || 0;
        const qty = parseFloat(item.quantity.replace(',', '.')) || 0;
        return sum + rate * qty;
      }, 0);
      const tax = 0; // Peut être adapté
      const total = subtotal + tax;
      return `
      <div style="font-family: 'Inter', 'Arial', sans-serif; background: #faf9f6; color: #111; padding: 48px 32px; min-width: 600px;">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 32px;">
          <div style="display: flex; align-items: center;">
            ${user.logo ? `<img src='${user.logo}' style='width: 60px; height: 60px; object-fit: contain; margin-right: 24px; border-radius: 12px; background: #fff;' />` : ''}
            <h1 style="font-size: 48px; font-weight: bold; margin: 0; letter-spacing: -2px;">Invoice</h1>
          </div>
          <div style="text-align: right;">
            <div style="font-size: 16px; margin-bottom: 4px;">${new Date().toLocaleDateString()}</div>
            <div style="font-size: 16px;"><b>Invoice No.</b> ${invoice.id}</div>
          </div>
        </div>
        <hr style="margin: 24px 0; border: none; border-top: 1.5px solid #d6d6d6;" />
        <div style="margin-bottom: 24px;">
          <div style="font-weight: bold; margin-bottom: 4px;">Billed to:</div>
          <div>${invoice.client || '-'}</div>
        </div>
        <hr style="margin: 24px 0; border: none; border-top: 1.5px solid #d6d6d6;" />
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 24px;">
          <thead>
            <tr>
              <th style="text-align: left; padding: 8px 0; font-size: 15px;">Description</th>
              <th style="text-align: right; padding: 8px 0; font-size: 15px;">Rate</th>
              <th style="text-align: right; padding: 8px 0; font-size: 15px;">Qty</th>
              <th style="text-align: right; padding: 8px 0; font-size: 15px;">Amount</th>
            </tr>
          </thead>
          <tbody>
            ${items.map(item => `
              <tr>
                <td style="padding: 6px 0; border-top: 1px solid #e5e5e5;">${item.description || '-'}</td>
                <td style="padding: 6px 0; border-top: 1px solid #e5e5e5; text-align: right;">${item.rate ? item.rate + ' €' : '-'}</td>
                <td style="padding: 6px 0; border-top: 1px solid #e5e5e5; text-align: right;">${item.quantity || '-'}</td>
                <td style="padding: 6px 0; border-top: 1px solid #e5e5e5; text-align: right;">${item.rate && item.quantity ? (parseFloat(item.rate.replace(',', '.')) * parseFloat(item.quantity.replace(',', '.'))).toFixed(2) + ' €' : '-'}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
        <div style="display: flex; flex-direction: column; align-items: flex-end; margin-bottom: 32px;">
          <div style="font-size: 16px; margin-bottom: 4px;">Subtotal <span style="margin-left: 32px; font-weight: bold;">${subtotal.toFixed(2)} €</span></div>
          <div style="font-size: 16px; margin-bottom: 4px;">Tax (0%) <span style="margin-left: 32px; font-weight: bold;">${tax.toFixed(2)} €</span></div>
          <div style="font-size: 20px; font-weight: bold;">Total <span style="margin-left: 32px;">${total.toFixed(2)} €</span></div>
        </div>
        <hr style="margin: 24px 0; border: none; border-top: 1.5px solid #d6d6d6;" />
        <div style="display: flex; justify-content: space-between; margin-top: 32px;">
          <div>
            <div style="font-weight: bold; margin-bottom: 4px;">Payment Information</div>
            <div>${user.name || ''}</div>
            <div>Bank: ${user.bank || 'N/A'}</div>
            <div>Account No: ${user.account || 'N/A'}</div>
          </div>
          <div>
            <div style="font-weight: bold; margin-bottom: 4px;">${invoice.client || '-'}</div>
            <div>${user.address || ''}</div>
            <div>${user.email || ''}</div>
          </div>
        </div>
      </div>
      `;
    }
  };

  // Récupère le profil utilisateur depuis AsyncStorage
  const getUserProfile = async () => {
    try {
      const json = await AsyncStorage.getItem('userProfile');
      if (json) return JSON.parse(json);
    } catch {}
    return { name: '', siret: '', email: '', address: '', logo: '', brandColor: '#1E3A8A' }; // Added brandColor
  };

  // Ouvre le modal pour créer une nouvelle facture
  const openCreateModal = () => {
    setEditInvoice(null);
    setForm({ title: '', amount: '', client: '', template: 'classic', items: [{ description: '', rate: '', quantity: '' }] });
    setSelectedTemplate('classic');
    setModalVisible(true);
  };

  // Ouvre le modal pour éditer une facture
  const openEditModal = (invoice: Invoice) => {
    setEditInvoice(invoice);
    setForm({ title: invoice.title, amount: invoice.amount, client: invoice.client, template: invoice.template || 'classic', items: invoice.items || [{ description: '', rate: '', quantity: '' }] });
    setSelectedTemplate(invoice.template || 'classic');
    setModalVisible(true);
  };

  // Calcul du montant total à partir des lignes de prestations
  const calculateTotal = (items: InvoiceItem[]) => {
    return items.reduce((sum, item) => {
      const rate = parseFloat(item.rate.replace(',', '.')) || 0;
      const qty = parseFloat(item.quantity.replace(',', '.')) || 0;
      return sum + rate * qty;
    }, 0).toFixed(2);
  };

  // Sauvegarde la facture (création ou édition)
  const saveInvoice = () => {
    if (!form.title || !form.client) {
      Alert.alert('All fields are required');
      return;
    }
    const total = calculateTotal(form.items);
    if (editInvoice) {
      setInvoices(invoices.map(inv => inv.id === editInvoice.id ? { ...editInvoice, ...form, amount: total } : inv));
    } else {
      setInvoices([
        ...invoices,
        { id: Date.now().toString(), ...form, amount: total, paid: false },
      ]);
    }
    setModalVisible(false);
  };

  // Supprime une facture
  const deleteInvoice = (id: string) => {
    Alert.alert('Delete Invoice', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => setInvoices(invoices.filter(inv => inv.id !== id)) },
    ]);
  };

  // Marque une facture comme payée/non payée
  const togglePaid = (id: string) => {
    setInvoices(invoices.map(inv => inv.id === id ? { ...inv, paid: !inv.paid } : inv));
  };

  // Génère un PDF pour une facture et propose de le partager/télécharger (expo-print)
  const generatePDF = async (invoice: Invoice) => {
    const userProfile = await getUserProfile();
    let logoBase64 = '';
    if (userProfile.logo) {
      try {
        const base64 = await FileSystem.readAsStringAsync(userProfile.logo, { encoding: FileSystem.EncodingType.Base64 });
        logoBase64 = `data:image/png;base64,${base64}`;
      } catch {}
    }
    const userProfileWithLogo = { ...userProfile, logo: logoBase64 };
    const htmlContent = invoiceTemplates[invoice.template || 'classic'](invoice, userProfileWithLogo);
    try {
      const { uri } = await Print.printToFileAsync({ html: htmlContent });
      await Sharing.shareAsync(uri);
    } catch (e) {
      Alert.alert('Erreur', 'La génération du PDF a échoué.');
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#F6F7FB', padding: 24, alignItems: 'center' }}>
      <View style={{ width: '100%', maxWidth: 420, backgroundColor: 'white', borderRadius: 28, padding: 28, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 2, marginTop: 56, minHeight: 600 }}>
        {/* Onglets internes */}
        <View style={{ flexDirection: 'row', justifyContent: 'center', marginBottom: 24 }}>
          <TouchableOpacity onPress={() => setActiveTab('invoices')} style={{ marginRight: 32 }}>
            <Text style={{ fontSize: 28, fontWeight: 'bold', color: activeTab === 'invoices' ? '#1E3A8A' : '#d1d5db', textDecorationLine: activeTab === 'invoices' ? 'underline' : 'none', textDecorationThickness: 4 }}>Invoices</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setActiveTab('templates')}>
            <Text style={{ fontSize: 28, fontWeight: 'bold', color: activeTab === 'templates' ? '#ef4444' : '#d1d5db', textDecorationLine: activeTab === 'templates' ? 'underline' : 'none', textDecorationThickness: 4 }}>Templates</Text>
          </TouchableOpacity>
        </View>
        {/* Contenu selon l'onglet */}
        {activeTab === 'invoices' ? (
          <>
            <Button title="Create Invoice" onPress={openCreateModal} color="#2563EB" />
            <View style={{ marginTop: 32 }}>
              {invoices.length === 0 ? (
                <Text style={{ color: '#888', fontSize: 16 }}>No invoices yet.</Text>
              ) : (
                <FlatList
                  data={invoices}
                  keyExtractor={item => item.id}
                  renderItem={({ item }) => (
                    <View style={styles.invoiceItem}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.invoiceTitle}>{item.title}</Text>
                        <Text style={styles.invoiceClient}>Client: {item.client}</Text>
                        <Text style={styles.invoiceAmount}>Amount: {item.amount} €</Text>
                        <Text style={{ color: item.paid ? '#22c55e' : '#f59e42', fontWeight: 'bold' }}>{item.paid ? 'Paid' : 'Unpaid'}</Text>
                      </View>
                      <View style={{ justifyContent: 'space-between', alignItems: 'flex-end' }}>
                        <TouchableOpacity onPress={() => togglePaid(item.id)}>
                          <Text style={{ color: item.paid ? '#22c55e' : '#f59e42', marginBottom: 8 }}>{item.paid ? 'Mark Unpaid' : 'Mark Paid'}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => openEditModal(item)}>
                          <Text style={{ color: '#2563EB', marginBottom: 8 }}>Edit</Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => generatePDF(item)}>
                          <Text style={{ color: '#2563EB', marginBottom: 8 }}>Télécharger en PDF</Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => deleteInvoice(item.id)}>
                          <Text style={{ color: '#ef4444' }}>Delete</Text>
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
          </>
        ) : (
          <TemplatesGallery />
        )}
      </View>
      {/* Modal de création/édition */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{editInvoice ? 'Edit Invoice' : 'Create Invoice'}</Text>
            <TextInput
              placeholder="Title"
              value={form.title}
              onChangeText={v => setForm(f => ({ ...f, title: v }))}
              style={styles.input}
              placeholderTextColor="#888"
            />
            <TextInput
              placeholder="Client"
              value={form.client}
              onChangeText={v => setForm(f => ({ ...f, client: v }))}
              style={styles.input}
              placeholderTextColor="#888"
            />
            <Text style={{ color: '#1E3A8A', marginBottom: 4, marginTop: 8 }}>Prestations</Text>
            {form.items.map((item, idx) => (
              <View key={idx} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
                <TextInput
                  placeholder="Description"
                  value={item.description}
                  onChangeText={v => {
                    const newItems = [...form.items];
                    newItems[idx].description = v;
                    setForm(f => ({ ...f, items: newItems }));
                  }}
                  style={[styles.input, { flex: 2, marginRight: 4 }]}
                  placeholderTextColor="#888"
                />
                <TextInput
                  placeholder="Tarif"
                  value={item.rate}
                  onChangeText={v => {
                    const newItems = [...form.items];
                    newItems[idx].rate = v;
                    setForm(f => ({ ...f, items: newItems }));
                  }}
                  style={[styles.input, { flex: 1, marginRight: 4 }]}
                  keyboardType="numeric"
                  placeholderTextColor="#888"
                />
                <TextInput
                  placeholder="Qté"
                  value={item.quantity}
                  onChangeText={v => {
                    const newItems = [...form.items];
                    newItems[idx].quantity = v;
                    setForm(f => ({ ...f, items: newItems }));
                  }}
                  style={[styles.input, { flex: 1, marginRight: 4 }]}
                  keyboardType="numeric"
                  placeholderTextColor="#888"
                />
                <TouchableOpacity onPress={() => {
                  const newItems = form.items.filter((_, i) => i !== idx);
                  setForm(f => ({ ...f, items: newItems.length ? newItems : [{ description: '', rate: '', quantity: '' }] }));
                }}>
                  <Text style={{ color: '#ef4444', fontSize: 18, fontWeight: 'bold' }}>×</Text>
                </TouchableOpacity>
              </View>
            ))}
            <TouchableOpacity
              onPress={() => setForm(f => ({ ...f, items: [...f.items, { description: '', rate: '', quantity: '' }] }))}
              style={{ marginBottom: 12 }}
            >
              <Text style={{ color: '#2563EB', fontWeight: 'bold' }}>+ Ajouter une ligne</Text>
            </TouchableOpacity>
            <Text style={{ color: '#1E3A8A', marginBottom: 4, marginTop: 8 }}>Modèle de facture</Text>
            <TouchableOpacity
              style={{ backgroundColor: '#F6F7FB', borderRadius: 8, borderWidth: 1, borderColor: '#E5E7EB', padding: 12, marginBottom: 16 }}
              onPress={() => setTemplateModalVisible(true)}
              activeOpacity={0.7}
            >
              <Text style={{ color: '#1E3A8A', fontSize: 16 }}>
                {form.template === 'modern' ? 'Moderne' : 'Classique'}
              </Text>
            </TouchableOpacity>
            <Modal visible={templateModalVisible} transparent animationType="fade">
              <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.18)', justifyContent: 'center', alignItems: 'center' }}>
                <View style={{ backgroundColor: 'white', borderRadius: 18, padding: 24, minWidth: 220, alignItems: 'center' }}>
                  <Text style={{ color: '#1E3A8A', fontWeight: 'bold', fontSize: 18, marginBottom: 16 }}>Choisir un modèle</Text>
                  <TouchableOpacity
                    style={{ padding: 12, borderRadius: 8, width: 160, backgroundColor: form.template === 'classic' ? '#2563EB' : '#F6F7FB', marginBottom: 10 }}
                    onPress={() => { setForm(f => ({ ...f, template: 'classic' })); setSelectedTemplate('classic'); setTemplateModalVisible(false); }}
                  >
                    <Text style={{ color: form.template === 'classic' ? 'white' : '#1E3A8A', textAlign: 'center', fontSize: 16 }}>Classique</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={{ padding: 12, borderRadius: 8, width: 160, backgroundColor: form.template === 'modern' ? '#2563EB' : '#F6F7FB', marginBottom: 10 }}
                    onPress={() => { setForm(f => ({ ...f, template: 'modern' })); setSelectedTemplate('modern'); setTemplateModalVisible(false); }}
                  >
                    <Text style={{ color: form.template === 'modern' ? 'white' : '#1E3A8A', textAlign: 'center', fontSize: 16 }}>Moderne</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={{ padding: 12, borderRadius: 8, width: 160, backgroundColor: form.template === 'minimal' ? '#2563EB' : '#F6F7FB', marginBottom: 10 }}
                    onPress={() => { setForm(f => ({ ...f, template: 'minimal' })); setSelectedTemplate('minimal'); setTemplateModalVisible(false); }}
                  >
                    <Text style={{ color: form.template === 'minimal' ? 'white' : '#1E3A8A', textAlign: 'center', fontSize: 16 }}>Minimaliste</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={{ padding: 12, borderRadius: 8, width: 160, backgroundColor: form.template === 'corporate' ? '#2563EB' : '#F6F7FB', marginBottom: 10 }}
                    onPress={() => { setForm(f => ({ ...f, template: 'corporate' })); setSelectedTemplate('corporate'); setTemplateModalVisible(false); }}
                  >
                    <Text style={{ color: form.template === 'corporate' ? 'white' : '#1E3A8A', textAlign: 'center', fontSize: 16 }}>Corporate</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={{ padding: 12, borderRadius: 8, width: 160, backgroundColor: form.template === 'fun' ? '#2563EB' : '#F6F7FB' }}
                    onPress={() => { setForm(f => ({ ...f, template: 'fun' })); setSelectedTemplate('fun'); setTemplateModalVisible(false); }}
                  >
                    <Text style={{ color: form.template === 'fun' ? 'white' : '#1E3A8A', textAlign: 'center', fontSize: 16 }}>Fun</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={{ padding: 12, borderRadius: 8, width: 160, backgroundColor: form.template === 'prominimal' ? '#2563EB' : '#F6F7FB', marginBottom: 10 }}
                    onPress={() => { setForm(f => ({ ...f, template: 'prominimal' })); setSelectedTemplate('prominimal'); setTemplateModalVisible(false); }}
                  >
                    <Text style={{ color: form.template === 'prominimal' ? 'white' : '#1E3A8A', textAlign: 'center', fontSize: 16 }}>Pro Minimal</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => setTemplateModalVisible(false)} style={{ marginTop: 18 }}>
                    <Text style={{ color: '#888', fontSize: 15 }}>Annuler</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </Modal>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 16 }}>
              <Button title="Cancel" onPress={() => setModalVisible(false)} color="#888" />
              <Button title={editInvoice ? 'Save' : 'Create'} onPress={saveInvoice} color="#2563EB" />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  invoiceItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#F6F7FB',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  invoiceTitle: {
    color: '#1E3A8A',
    fontSize: 18,
    fontWeight: 'bold',
    fontFamily: 'Delight',
  },
  invoiceClient: {
    color: '#2563EB',
    fontSize: 14,
    marginTop: 2,
  },
  invoiceAmount: {
    color: '#222',
    fontSize: 16,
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