import AsyncStorage from '@react-native-async-storage/async-storage';
import { Picker } from '@react-native-picker/picker';
import * as FileSystem from 'expo-file-system';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import React, { useContext, useState } from 'react';
import { Alert, Button, FlatList, Image, KeyboardAvoidingView, Modal, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { WebView } from 'react-native-webview';
import DeleteIcon from '../components/DeleteIcon';
import DownloadIcon from '../components/DownloadIcon';
import EditIcon from '../components/EditIcon';
import EyeIcon from '../components/EyeIcon';
import FactoInvoiceIcon from '../components/FactoInvoiceIcon';
import InvoicePaidCheckbox from '../components/InvoicePaidCheckbox';
import { Client, DataContext, Invoice, InvoiceItem } from './dataContext';

const TEMPLATES = [
  { key: 'classic', name: 'Classique' },
  { key: 'modern', name: 'Moderne' },
  { key: 'minimal', name: 'Minimaliste' },
];

async function getLogoTag(profile: any) {
  if (!profile.logo) return '';
  let logoSrc = profile.logo;
  if (logoSrc.startsWith('file://')) {
    try {
      const base64 = await FileSystem.readAsStringAsync(logoSrc, { encoding: FileSystem.EncodingType.Base64 });
      return `<img src='data:image/png;base64,${base64}' style='width: 100px; height: 100px; border-radius: 18px; object-fit: cover; margin-bottom: 8px;' />`;
    } catch (e) {
      return '';
    }
  }
  return `<img src='${logoSrc}' style='width: 100px; height: 100px; border-radius: 18px; object-fit: cover; margin-bottom: 8px;' />`;
}

async function getInvoiceHTML(invoice: Invoice, client: Client | undefined, templateKey: string, profile: any) {
  const itemsRows = invoice.items.map((item: InvoiceItem) => `
    <tr>
      <td style="padding: 8px 4px; border-bottom: 1px solid #222;">${item.description}</td>
      <td style="padding: 8px 4px; border-bottom: 1px solid #222; text-align: center;">${item.quantity}</td>
      <td style="padding: 8px 4px; border-bottom: 1px solid #222; text-align: right;">${item.rate} €</td>
      <td style="padding: 8px 4px; border-bottom: 1px solid #222; text-align: right;">${parseFloat(item.rate || '0') * parseFloat(item.quantity || '0')} €</td>
    </tr>
  `).join('');
  const subtotal = invoice.items.reduce((sum: number, item: InvoiceItem) => sum + (parseFloat(item.rate || '0') * parseFloat(item.quantity || '0')), 0);
  const tax = subtotal * 0.05; // 5% for modern, 0 for classic
  const discount = templateKey === 'modern' ? subtotal * 0.1 : 0;
  const total = subtotal + (templateKey === 'modern' ? tax : 0) - discount;
  const logoTag = await getLogoTag(profile);

  if (templateKey === 'modern') {
    // MODERN STYLE (nouveau look épuré et coloré)
    return `
      <link href="https://fonts.googleapis.com/css2?family=Delight&display=swap" rel="stylesheet">
      <div style="font-family: 'Segoe UI', Arial, sans-serif; background: linear-gradient(90deg, #e0e7ff 0%, #f8fafc 100%); padding: 0; border-radius: 32px; max-width: 900px; margin: 40px auto; color: #222; overflow: hidden;">
        <div style="display: flex;">
          <div style="background: #2563EB; width: 32px; min-height: 100%;"></div>
          <div style="flex: 1; padding: 40px 48px 32px 48px;">
            <div style="display: flex; align-items: center; margin-bottom: 32px;">
              ${logoTag ? `<div style='background: #fff; border-radius: 12px; width: 72px; height: 72px; display: flex; align-items: center; justify-content: center; margin-right: 18px;'>${logoTag}</div>` : ''}
              <div>
                <div style="font-size: 38px; font-weight: bold; color: #2563EB; letter-spacing: -1px; font-family: 'Delight', Arial, sans-serif;">FACTURE</div>
                <div style="font-size: 16px; color: #444; font-weight: 500;">N° ${invoice.id || ''} — ${new Date().toLocaleDateString()}</div>
              </div>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 32px;">
              <div>
                <div style="font-size: 18px; font-weight: bold; margin-bottom: 6px; color: #222; font-family: 'Delight', Arial, sans-serif;">Facturé à :</div>
                <div style="font-size: 16px; font-weight: 500; color: #2563EB; margin-bottom: 2px;">${client ? client.firstName + ' ' + client.lastName : ''}</div>
                <div style="font-size: 14px; color: #444; margin-bottom: 2px;">${client?.company || ''}</div>
                <div style="font-size: 14px; color: #444; margin-bottom: 2px;">${client?.address || ''}</div>
              </div>
              <div style="text-align: right;">
                <div style="font-size: 15px; color: #444; margin-bottom: 2px;">Email : ${client?.email || ''}</div>
                <div style="font-size: 15px; color: #444; margin-bottom: 2px;">Téléphone : ${client?.phone || ''}</div>
              </div>
            </div>
            <table style="width: 100%; border-collapse: separate; border-spacing: 0 8px; margin-bottom: 32px;">
              <thead>
                <tr style="background: #2563EB; color: #fff;">
                  <th style="text-align: left; padding: 12px 8px; font-size: 16px; border-radius: 8px 0 0 8px; font-family: 'Delight', Arial, sans-serif;">Prestation</th>
                  <th style="text-align: center; padding: 12px 8px; font-size: 16px; font-family: 'Delight', Arial, sans-serif;">Qté</th>
                  <th style="text-align: right; padding: 12px 8px; font-size: 16px; font-family: 'Delight', Arial, sans-serif;">Tarif</th>
                  <th style="text-align: right; padding: 12px 8px; font-size: 16px; border-radius: 0 8px 8px 0; font-family: 'Delight', Arial, sans-serif;">Montant</th>
                </tr>
              </thead>
              <tbody>
                ${invoice.items.map((item: InvoiceItem) => `
                  <tr style="background: #fff; box-shadow: 0 2px 8px rgba(99,102,241,0.06);">
                    <td style="padding: 10px 8px; border-radius: 8px 0 0 8px;">${item.description}</td>
                    <td style="padding: 10px 8px; text-align: center;">${item.quantity}</td>
                    <td style="padding: 10px 8px; text-align: right;">${item.rate} €</td>
                    <td style="padding: 10px 8px; text-align: right; border-radius: 0 8px 8px 0; font-weight: bold;">${parseFloat(item.rate || '0') * parseFloat(item.quantity || '0')} €</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
            <div style="display: flex; justify-content: flex-end; margin-bottom: 32px;">
              <div style="background: #6366f1; color: #fff; padding: 24px 36px; border-radius: 18px; min-width: 260px;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 10px; font-size: 17px;"><span>Sous-total</span><span>${subtotal.toFixed(2)} €</span></div>
                <div style="display: flex; justify-content: space-between; margin-bottom: 10px; font-size: 17px;"><span>TVA [0%]</span><span>0.00 €</span></div>
                <div style="display: flex; justify-content: space-between; font-size: 26px; font-weight: bold; margin-top: 16px;"><span>TOTAL</span><span>${subtotal.toFixed(2)} €</span></div>
              </div>
            </div>
            <div style="margin-bottom: 32px;">
              <div style="font-weight: bold; margin-bottom: 6px; color: #222;">Conditions & Paiement</div>
              <div style="font-size: 15px; color: #444; margin-bottom: 6px;">Merci pour votre confiance !</div>
              <div style="font-size: 15px; color: #444;">Toutes les prestations sont dues à réception de la facture.</div>
              <div style="font-size: 15px; color: #444; margin-top: 8px;">Paiement par carte bancaire, virement ou Paypal : <b>${profile.email || ''}</b></div>
            </div>
            <div style="display: flex; align-items: center; margin-bottom: 8px;">
              <div style="font-size: 20px; font-weight: bold; color: #2563EB; margin-right: 18px;">${profile.name || ''}</div>
              <div style="font-size: 15px; color: #444;">${profile.siret ? 'SIRET : ' + profile.siret : ''}</div>
            </div>
            <div style="font-size: 15px; color: #2563EB;">${profile.address || ''} | ${profile.email || ''}</div>
          </div>
        </div>
      </div>
    `;
  }

  if (templateKey === 'minimal') {
    return `
      <div style="font-family: 'Segoe UI', Arial, sans-serif; background: #fff; color: #222; max-width: 900px; margin: 40px auto; border-radius: 18px; padding: 0; overflow: hidden;">
        <div style="display: flex; align-items: flex-start; padding: 32px 40px 0 40px;">
          <div style="flex: 0 0 90px; display: flex; align-items: flex-start; justify-content: center;">
            ${logoTag ? `<div style='width: 80px; height: 80px; display: flex; align-items: center; justify-content: center;'>${logoTag}</div>` : ''}
          </div>
          <div style="flex: 1; display: flex; flex-direction: column; align-items: flex-end;">
            <div style="font-size: 15px; color: #222; font-weight: bold;">Émetteur ou Émettrice</div>
            <div style="font-size: 18px; font-weight: bold; margin-bottom: 2px;">${profile.name || ''}</div>
            <div style="font-size: 15px; color: #222;">${profile.address || ''}</div>
            <div style="font-size: 15px; color: #222;">${profile.email || ''}</div>
            <div style="font-size: 15px; color: #222;">${profile.siret ? 'SIREN ' + profile.siret : ''}</div>
          </div>
        </div>
        <div style="padding: 0 40px 0 40px; margin-top: 18px; display: flex; align-items: flex-start; justify-content: space-between;">
          <div style="flex: 1;">
            <div style="font-size: 24px; font-weight: bold; color: #222; margin-bottom: 8px;">Facture</div>
            <div style="font-size: 15px; color: #222; font-weight: bold;">Numéro</div>
            <div style="font-size: 17px; font-weight: bold; margin-bottom: 2px;">${invoice.id || ''}</div>
            <div style="font-size: 15px; color: #222; font-weight: bold;">Date d'émission</div>
            <div style="font-size: 15px; margin-bottom: 2px;">${new Date().toLocaleDateString()}</div>
          </div>
          <div style="flex: 2; text-align: right;">
            <div style="font-size: 15px; color: #222; font-weight: bold;">Client ou Cliente</div>
            <div style="font-size: 18px; font-weight: bold; margin-bottom: 2px;">${client ? client.firstName + ' ' + client.lastName : ''}</div>
            <div style="font-size: 15px; color: #222;">${client?.company || ''}</div>
            <div style="font-size: 15px; color: #222;">${client?.address || ''}</div>
            <div style="font-size: 15px; color: #222;">${client?.email || ''}</div>
            <div style="font-size: 15px; color: #222;">${client?.phone || ''}</div>
          </div>
        </div>
        <div style="padding: 0 40px; margin-top: 32px;">
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 18px;">
            <thead>
              <tr style="background: #f6f6f6;">
                <th style="text-align: left; padding: 10px 6px; font-size: 15px;">Produits</th>
                <th style="text-align: center; padding: 10px 6px; font-size: 15px;">Qté</th>
                <th style="text-align: right; padding: 10px 6px; font-size: 15px;">Prix u. HT</th>
                <th style="text-align: right; padding: 10px 6px; font-size: 15px;">Total HT</th>
                <th style="text-align: right; padding: 10px 6px; font-size: 15px;">Total TTC</th>
              </tr>
            </thead>
            <tbody>
              ${invoice.items.map((item: InvoiceItem) => `
                <tr>
                  <td style="padding: 10px 6px; border-bottom: 1px solid #eee;">${item.description}</td>
                  <td style="padding: 10px 6px; text-align: center; border-bottom: 1px solid #eee;">${item.quantity}</td>
                  <td style="padding: 10px 6px; text-align: right; border-bottom: 1px solid #eee;">${item.rate} €</td>
                  <td style="padding: 10px 6px; text-align: right; border-bottom: 1px solid #eee;">${(parseFloat(item.rate || '0') * parseFloat(item.quantity || '0')).toFixed(2)} €</td>
                  <td style="padding: 10px 6px; text-align: right; border-bottom: 1px solid #eee;">${(parseFloat(item.rate || '0') * parseFloat(item.quantity || '0')).toFixed(2)} €</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          <div style="display: flex; justify-content: space-between; margin-top: 18px;">
            <div style="flex: 1;">
              <div style="font-size: 15px; color: #222; font-weight: bold; margin-bottom: 4px;">Détails TVA</div>
              <div style="font-size: 15px;">Taux : 0%</div>
              <div style="font-size: 15px;">Montant TVA : 0,00 €</div>
              <div style="font-size: 15px;">Base HT : ${subtotal.toFixed(2)} €</div>
            </div>
            <div style="flex: 1; text-align: right;">
              <div style="font-size: 15px; color: #222; font-weight: bold; margin-bottom: 4px;">Récapitulatif</div>
              <div style="font-size: 15px;">Total HT : ${subtotal.toFixed(2)} €</div>
              <div style="font-size: 15px;">Total TVA : 0,00 €</div>
              <div style="font-size: 18px; font-weight: bold; margin-top: 6px;">Total TTC : ${subtotal.toFixed(2)} €</div>
            </div>
          </div>
        </div>
        <div style="padding: 0 40px; margin-top: 32px; display: flex; gap: 24px;">
          <div style="flex: 1; background: #f6f6f6; border-radius: 10px; padding: 16px;">
            <div style="font-size: 15px; color: #222; font-weight: bold; margin-bottom: 4px;">Paiement</div>
            <div style="font-size: 15px;">Moyen de paiement : Virement</div>
            <div style="font-size: 15px;">Référence : Merci d'inclure la référence dans le libellé de votre virement pour que votre paiement soit correctement identifié.</div>
          </div>
          <div style="flex: 1; background: #f6f6f6; border-radius: 10px; padding: 16px;">
            <div style="font-size: 15px; color: #222; font-weight: bold; margin-bottom: 4px;">Mention spéciale</div>
            <div style="font-size: 15px;">Merci pour votre confiance !</div>
          </div>
        </div>
        <div style="padding: 0 40px; margin-top: 24px; margin-bottom: 18px;">
        </div>
        <div style="padding: 0 40px 18px 40px; font-size: 13px; color: #222; text-align: right; font-weight: bold;">${profile.name || ''} | ${profile.siret ? 'SIREN ' + profile.siret : ''}</div>
      </div>
    `;
  }

  if (templateKey === 'classic') {
    return `
      <div style="font-family: 'Segoe UI', Arial, Helvetica, sans-serif; background: #f8f6ed; color: #222; max-width: 900px; margin: 40px auto; border-radius: 18px; padding: 0; overflow: hidden;">
        <div style='padding: 48px 48px 0 48px;'>
          <div style='display: flex; justify-content: space-between; align-items: flex-start;'>
            <div style='font-size: 64px; font-weight: bold; letter-spacing: -2px; margin-bottom: 0; line-height: 1;'>Invoice</div>
            <div style='text-align: right; margin-top: 12px;'>
              <div style='font-size: 17px; margin-bottom: 2px;'>${new Date().toLocaleDateString()}</div>
              <div style='font-size: 17px; font-weight: bold;'>Invoice No. <span style='font-weight: 900;'>${invoice.id || ''}</span></div>
            </div>
          </div>
          <hr style='border: none; border-top: 2px solid #d6d2c4; margin: 32px 0 18px 0;' />
          <div style='display: flex; justify-content: flex-start; align-items: flex-start; margin-bottom: 18px;'>
            <div style='flex: 1;'>
              <div style='font-weight: bold; margin-bottom: 6px;'>Billed to:</div>
              <div style='margin-bottom: 2px;'>${client ? client.firstName + ' ' + client.lastName : ''}</div>
              <div style='margin-bottom: 2px; color: #444;'>${client?.phone || ''}</div>
              <div style='margin-bottom: 2px; color: #444;'>${client?.address || ''}</div>
            </div>
          </div>
          <hr style='border: none; border-top: 2px solid #d6d2c4; margin: 18px 0 18px 0;' />
          <table style='width: 100%; border-collapse: collapse; margin-bottom: 32px;'>
            <thead>
              <tr style='background: #f8f6ed; border-bottom: 2px solid #d6d2c4;'>
                <th style='text-align: left; padding: 10px 4px; font-size: 16px;'>Description</th>
                <th style='text-align: right; padding: 10px 4px; font-size: 16px;'>Rate</th>
                <th style='text-align: right; padding: 10px 4px; font-size: 16px;'>Hours</th>
                <th style='text-align: right; padding: 10px 4px; font-size: 16px;'>Amount</th>
              </tr>
            </thead>
            <tbody>
              ${invoice.items.map((item: InvoiceItem) => `
                <tr>
                  <td style='padding: 10px 4px; border-bottom: 1px solid #e6e2d8;'>${item.description}</td>
                  <td style='padding: 10px 4px; text-align: right; border-bottom: 1px solid #e6e2d8;'>${item.rate} €</td>
                  <td style='padding: 10px 4px; text-align: right; border-bottom: 1px solid #e6e2d8;'>${item.quantity}</td>
                  <td style='padding: 10px 4px; text-align: right; border-bottom: 1px solid #e6e2d8;'>${(parseFloat(item.rate || '0') * parseFloat(item.quantity || '0')).toFixed(2)} €</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          <div style='display: flex; flex-direction: column; align-items: flex-end; margin-bottom: 32px;'>
            <div style='font-size: 16px; margin-bottom: 4px;'>Subtotal <span style='margin-left: 32px; font-weight: bold;'>${subtotal.toFixed(2)} €</span></div>
            <div style='font-size: 16px; margin-bottom: 4px;'>Tax (0%) <span style='margin-left: 32px; font-weight: bold;'>0.00 €</span></div>
            <div style='font-size: 22px; font-weight: bold;'>Total <span style='margin-left: 32px;'>${subtotal.toFixed(2)} €</span></div>
          </div>
          <hr style='border: none; border-top: 2px solid #d6d2c4; margin: 32px 0 18px 0;' />
          <div style='display: flex; flex-direction: row; justify-content: space-between; align-items: flex-start; margin-bottom: 24px;'>
            <div style='flex: 1;'>
              <div style='font-weight: bold; margin-bottom: 4px;'>Payment Information</div>
              <div style='margin-bottom: 2px;'>${profile.name || ''}</div>
              <div style='margin-bottom: 2px;'>${profile.siret ? 'SIRET : ' + profile.siret : ''}</div>
              <div style='margin-bottom: 2px;'>${profile.email || ''}</div>
              <div style='margin-bottom: 2px;'>${profile.address || ''}</div>
            </div>
            <div style='flex: 1; text-align: right;'>
              <div style='font-weight: bold; margin-bottom: 4px;'>${profile.name || ''}</div>
              ${logoTag}
              <div style='margin-bottom: 2px;'>${profile.address || ''}</div>
              <div style='margin-bottom: 2px;'>${profile.email || ''}</div>
            </div>
          </div>
        </div>
      </div>
    `;
  }
}

export default function InvoicesScreen() {
  const { clients, invoices, addInvoice, deleteInvoice, updateInvoice, addClient } = useContext(DataContext);
  const [modalVisible, setModalVisible] = useState(false);
  const [editInvoice, setEditInvoice] = useState<Invoice | null>(null);
  const [form, setForm] = useState<Omit<Invoice, 'id' | 'paid'> & { paid?: boolean }>({ clientId: '', title: '', amount: '', template: 'classic', items: [ { description: '', rate: '', quantity: '' } ] });
  const [activeTab, setActiveTab] = useState<'invoices'>('invoices');
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [showClientForm, setShowClientForm] = useState(false);
  const [clientForm, setClientForm] = useState({ firstName: '', lastName: '', company: '', email: '', phone: '', address: '' });
  const [showTemplatePreview, setShowTemplatePreview] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [previewHTML, setPreviewHTML] = useState('');
  const [profile, setProfile] = useState<any>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  React.useEffect(() => {
    (async () => {
      const p = await AsyncStorage.getItem('userProfile');
      if (p) setProfile(JSON.parse(p));
      else setProfile({});
    })();
  }, []);

  const openCreateModal = async () => {
    setEditInvoice(null);
    setForm({ clientId: '', title: '', amount: '', template: 'classic', items: [{ description: '', rate: '', quantity: '' }] });
    // Recharge le profil à jour
    const p = await AsyncStorage.getItem('userProfile');
    if (p) setProfile(JSON.parse(p));
    setModalVisible(true);
  };

  const getNextInvoiceNumber = () => {
    const year = new Date().getFullYear();
    // Chercher le plus grand numéro existant pour l'année en cours
    const yearInvoices = invoices.filter(inv => inv.id && inv.id.startsWith(`${year}-`));
    let maxSeq = 0;
    for (const inv of yearInvoices) {
      const parts = inv.id.split('-');
      if (parts.length === 2 && !isNaN(Number(parts[1]))) {
        const seq = parseInt(parts[1]);
        if (seq > maxSeq) maxSeq = seq;
      }
    }
    const newSeq = maxSeq + 1;
    return `${year}-${String(newSeq).padStart(4, '0')}`;
  };

  const saveInvoice = async () => {
    console.log('saveInvoice form:', form, 'editInvoice:', editInvoice);
    if (!form.title || !form.clientId) {
      Alert.alert('Tous les champs sont obligatoires');
      return;
    }
    if (editInvoice) {
      updateInvoice({ ...editInvoice, ...form });
    } else {
      // Générer le numéro de facture basé sur la liste réelle
      const invoiceNumber = getNextInvoiceNumber();
      addInvoice({ ...form, paid: false, id: invoiceNumber } as any);
    }
    setModalVisible(false);
  };

  const handleDownload = async (invoice: Invoice) => {
    setDownloadingId(invoice.id);
    const client = clients.find((c: Client) => c.id === invoice.clientId);
    const html = await getInvoiceHTML(invoice, client, invoice.template, profile || {});
    try {
      const { uri } = await Print.printToFileAsync({ html });
      const d = new Date();
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      const safeTitle = (invoice.title || 'Facture').replace(/[^a-zA-Z0-9-_ ]/g, '').replace(/\s+/g, '_');
      const safeId = (invoice.id || '').replace(/[^a-zA-Z0-9-_]/g, '');
      // Extraire le numéro de séquence de la facture (après le tiret)
      let seq = '';
      if (invoice.id && invoice.id.includes('-')) {
        seq = invoice.id.split('-')[1];
      } else {
        seq = safeId;
      }
      const fileName = `${safeTitle}_${year}-${month}-${day}-${seq}.pdf`;
      const newUri = FileSystem.cacheDirectory + fileName;
      await FileSystem.moveAsync({ from: uri, to: newUri });
      await Sharing.shareAsync(newUri);
    } catch (e) {
      Alert.alert('Erreur', 'La génération du PDF a échoué.');
    }
    setDownloadingId(null);
  };

  const handleCreateClient = () => {
    if (!clientForm.firstName || !clientForm.lastName || !clientForm.email) return;
    const newClient = { ...clientForm };
    addClient(newClient);
    // Trouver l'id du client ajouté (le dernier de la liste)
    setTimeout(() => {
      const last = clients[clients.length - 1];
      setForm(f => ({ ...f, clientId: last ? last.id : '' }));
      setShowClientForm(false);
      setClientForm({ firstName: '', lastName: '', company: '', email: '', phone: '', address: '' });
    }, 100);
  };

  // Mapping des templates vers les images d'aperçu
  const templateImages = {
    classic: require('../assets/images/invoice-template-1.jpg'),
    modern: require('../assets/images/invoice-template-2.jpg'),
    minimal: require('../assets/images/invoice-template-3.jpg'),
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#f8f4f1', padding: 24, marginTop: 40 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'center', marginBottom: 24 }}>
        <TouchableOpacity onPress={() => setActiveTab('invoices')} style={{ marginRight: 32 }}>

        </TouchableOpacity>
      </View>
      {activeTab === 'invoices' && (
        <View style={{ alignItems: 'center', width: '100%' }}>
          {/* Titre modernisé avec icône */}
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: 18 }}>
            <FactoInvoiceIcon size={38} style={{ marginRight: 10 }} />
            <Text style={{ color: '#3a3e46', fontSize: 32, fontWeight: 'bold', fontFamily: 'Delight', textAlign: 'center', letterSpacing: -1 }}>
              Invoices
            </Text>
          </View>
          {/* Bouton modernisé */}
          <View style={{ alignItems: 'center', marginBottom: 24 }}>
            <TouchableOpacity onPress={openCreateModal} style={{ backgroundColor: '#111', borderRadius: 18, paddingVertical: 14, paddingHorizontal: 32 }}>
              <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 18, fontFamily: 'Delight' }}>Créer une facture</Text>
            </TouchableOpacity>
          </View>
          {/* Liste des factures modernisée */}
          <View style={{ marginTop: 32, width: '100%', maxWidth: 600 }}>
            {invoices.length === 0 ? (
              <Text style={{ color: '#888', fontSize: 16 }}>Aucune facture pour le moment.</Text>
            ) : (
              <FlatList
                data={invoices}
                keyExtractor={item => item.id}
                renderItem={({ item }: { item: Invoice }) => {
                  const client = clients.find((c: Client) => c.id === item.clientId);
                  return (
                    <View style={{ backgroundColor: '#eeeae7', borderRadius: 22, padding: 20, marginBottom: 24 }}>
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <View style={{ flex: 1 }}>
                          <Text style={{ color: '#3a3e46', fontSize: 20, fontWeight: 'bold', fontFamily: 'Delight', marginBottom: 2 }}>{item.title}</Text>
                          <Text style={{ color: '#6b6764', fontSize: 15, marginBottom: 2 }}>Client : {client ? `${client.firstName} ${client.lastName}` : '—'}</Text>
                          <Text style={{ color: '#6b6764', fontSize: 14, fontWeight: 'bold', marginBottom: 2 }}>Montant : {item.amount} €</Text>
                          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 2, marginTop: 2 }}>
                            <InvoicePaidCheckbox paid={item.paid} onToggle={() => updateInvoice({ id: item.id, paid: !item.paid })} size={22} />
                            <Text style={{ color: item.paid ? '#22c55e' : '#f59e42', fontWeight: 'bold', fontSize: 15, backgroundColor: item.paid ? '#e7fbe9' : '#fff7e6', borderRadius: 8, alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 2 }}>
                              {item.paid ? 'Payée' : 'Non payée'}
                            </Text>
                          </View>
                        <Text style={{ color: '#b0aca9', fontSize: 13, marginTop: 8 }}>Prestations :</Text>
                        {item.items && item.items.map((it: InvoiceItem, idx: number) => (
                          <Text key={idx} style={{ color: '#6b6764', fontSize: 13 }}>{it.description} - {it.rate}€/u x {it.quantity}</Text>
                        ))}
                        <Text style={{ color: '#b0aca9', fontSize: 13, marginTop: 8 }}>Template : {TEMPLATES.find(t => t.key === item.template)?.name || item.template}</Text>
                      </View>
                        <View style={{ flexDirection: 'column', alignItems: 'flex-end', gap: 10, marginTop: 12 }}>
                          <TouchableOpacity onPress={() => { setEditInvoice(item); setForm(item); setModalVisible(true); }} style={{ backgroundColor: '#f3f2f1', borderRadius: 50, padding: 8, marginBottom: 4 }}>
                            <EditIcon color="#111" size={20} />
                          </TouchableOpacity>
                          <TouchableOpacity onPress={() => handleDownload(item)} disabled={downloadingId === item.id} style={{ backgroundColor: '#f3f2f1', borderRadius: 50, padding: 8, marginBottom: 4 }}>
                            <DownloadIcon color="#111" size={20} />
                          </TouchableOpacity>
                          <TouchableOpacity onPress={async () => { setPreviewHTML(await getInvoiceHTML(item, client, item.template, profile || {})); setShowPreview(true); }} style={{ backgroundColor: '#f3f2f1', borderRadius: 50, padding: 8, marginBottom: 4 }}>
                            <EyeIcon color="#111" size={20} />
                          </TouchableOpacity>
                          <TouchableOpacity onPress={() => setConfirmDeleteId(item.id)} style={{ backgroundColor: '#f3f2f1', borderRadius: 50, padding: 8 }}>
                            <DeleteIcon color="#d32f2f" size={20} />
                          </TouchableOpacity>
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
      )}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={[styles.modalOverlay, { justifyContent: 'center', alignItems: 'center' }]}>
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, width: '100%', justifyContent: 'center', alignItems: 'center' }}>
            <View style={{ width: '92%', maxWidth: 420, backgroundColor: '#f8f4f1', borderRadius: 28, padding: 28, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 16, shadowOffset: { width: 0, height: 6 }, elevation: 6 }}>
              <ScrollView contentContainerStyle={{ paddingBottom: 8 }} keyboardShouldPersistTaps="handled">
                <Text style={{ color: '#3a3e46', fontSize: 24, fontWeight: 'bold', fontFamily: 'Delight', marginBottom: 18, textAlign: 'center' }}>{editInvoice ? 'Éditer la facture' : 'Créer une facture'}</Text>
                <Text style={{ color: '#3a3e46', marginBottom: 4, fontWeight: 'bold', fontSize: 15 }}>Titre</Text>
                <TextInput
                  placeholder="Titre"
                  value={form.title}
                  onChangeText={v => setForm(f => ({ ...f, title: v }))}
                  style={{ backgroundColor: '#f3f2f1', borderRadius: 12, padding: 14, marginBottom: 12, fontSize: 16, color: '#3a3e46', borderWidth: 1, borderColor: '#e0dcd7' }}
                  placeholderTextColor="#b0aca9"
                />
                <Text style={{ color: '#3a3e46', marginBottom: 4, fontWeight: 'bold', fontSize: 15 }}>Client</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
                  <View style={{ flex: 1, backgroundColor: '#f3f2f1', borderRadius: 12, borderWidth: 1, borderColor: '#e0dcd7', marginRight: 6, minHeight: 44, justifyContent: 'center' }}>
                    <Picker
                      selectedValue={form.clientId}
                      onValueChange={v => setForm(f => ({ ...f, clientId: v }))}
                      style={{ height: 44, minHeight: 44, color: '#3a3e46', fontSize: 16 }}
                      itemStyle={{ height: 44, minHeight: 44, color: '#3a3e46', fontSize: 16 }}
                    >
                      <Picker.Item label="Sélectionner un client" value="" />
                      {clients.map((c: Client) => (
                        <Picker.Item key={c.id} label={`${c.firstName} ${c.lastName}`} value={c.id} />
                      ))}
                    </Picker>
                  </View>
                  <TouchableOpacity onPress={() => setShowClientForm(v => !v)} style={{ backgroundColor: '#111', borderRadius: 12, paddingVertical: 8, paddingHorizontal: 14, marginLeft: 4 }}>
                    <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 13 }}>Créer un client</Text>
                  </TouchableOpacity>
                </View>
                {showClientForm && (
                  <View style={{ backgroundColor: '#f3f2f1', borderRadius: 16, padding: 12, marginBottom: 12, borderWidth: 1, borderColor: '#e0dcd7' }}>
                    <TextInput placeholder="Prénom" value={clientForm.firstName} onChangeText={v => setClientForm(f => ({ ...f, firstName: v }))} style={{ backgroundColor: '#fff', borderRadius: 10, padding: 10, marginBottom: 8, borderWidth: 1, borderColor: '#e0dcd7', color: '#3a3e46', fontSize: 16 }} placeholderTextColor="#b0aca9" />
                    <TextInput placeholder="Nom de famille" value={clientForm.lastName} onChangeText={v => setClientForm(f => ({ ...f, lastName: v }))} style={{ backgroundColor: '#fff', borderRadius: 10, padding: 10, marginBottom: 8, borderWidth: 1, borderColor: '#e0dcd7', color: '#3a3e46', fontSize: 16 }} placeholderTextColor="#b0aca9" />
                    <TextInput placeholder="Société (optionnel)" value={clientForm.company} onChangeText={v => setClientForm(f => ({ ...f, company: v }))} style={{ backgroundColor: '#fff', borderRadius: 10, padding: 10, marginBottom: 8, borderWidth: 1, borderColor: '#e0dcd7', color: '#3a3e46', fontSize: 16 }} placeholderTextColor="#b0aca9" />
                    <TextInput placeholder="Email" value={clientForm.email} onChangeText={v => setClientForm(f => ({ ...f, email: v }))} style={{ backgroundColor: '#fff', borderRadius: 10, padding: 10, marginBottom: 8, borderWidth: 1, borderColor: '#e0dcd7', color: '#3a3e46', fontSize: 16 }} placeholderTextColor="#b0aca9" keyboardType="email-address" />
                    <TextInput placeholder="Téléphone (optionnel)" value={clientForm.phone} onChangeText={v => setClientForm(f => ({ ...f, phone: v }))} style={{ backgroundColor: '#fff', borderRadius: 10, padding: 10, marginBottom: 8, borderWidth: 1, borderColor: '#e0dcd7', color: '#3a3e46', fontSize: 16 }} placeholderTextColor="#b0aca9" keyboardType="phone-pad" />
                    <TextInput placeholder="Adresse" value={clientForm.address} onChangeText={v => setClientForm(f => ({ ...f, address: v }))} style={{ backgroundColor: '#fff', borderRadius: 10, padding: 10, marginBottom: 8, borderWidth: 1, borderColor: '#e0dcd7', color: '#3a3e46', fontSize: 16 }} placeholderTextColor="#b0aca9" />
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 }}>
                      <Button title="Annuler" onPress={() => setShowClientForm(false)} color="#888" />
                      <Button title="Ajouter" onPress={handleCreateClient} color="#111" />
                    </View>
                  </View>
                )}
                <Text style={{ color: '#3a3e46', marginBottom: 4, fontWeight: 'bold', fontSize: 15 }}>Montant (€)</Text>
                <TextInput
                  placeholder="Montant (€)"
                  value={form.amount}
                  onChangeText={v => setForm(f => ({ ...f, amount: v }))}
                  style={{ backgroundColor: '#f3f2f1', borderRadius: 12, padding: 14, marginBottom: 12, fontSize: 16, color: '#3a3e46', borderWidth: 1, borderColor: '#e0dcd7' }}
                  placeholderTextColor="#b0aca9"
                  keyboardType="numeric"
                />
                <Text style={{ color: '#3a3e46', marginBottom: 4, fontWeight: 'bold', fontSize: 15 }}>Prestations</Text>
                {form.items.map((item, idx) => (
                  <View key={idx} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
                    <TextInput
                      placeholder="Description"
                      value={item.description}
                      onChangeText={v => {
                        const newItems = [...form.items];
                        newItems[idx].description = v;
                        setForm(f => ({ ...f, items: newItems }));
                      }}
                      style={{ backgroundColor: '#f3f2f1', borderRadius: 12, padding: 10, flex: 2, marginRight: 2, borderWidth: 1, borderColor: '#e0dcd7', color: '#3a3e46', fontSize: 16 }}
                      placeholderTextColor="#b0aca9"
                    />
                    <TextInput
                      placeholder="Tarif"
                      value={item.rate}
                      onChangeText={v => {
                        const newItems = [...form.items];
                        newItems[idx].rate = v;
                        setForm(f => ({ ...f, items: newItems }));
                      }}
                      style={{ backgroundColor: '#f3f2f1', borderRadius: 12, padding: 10, flex: 1, marginRight: 2, borderWidth: 1, borderColor: '#e0dcd7', color: '#3a3e46', fontSize: 16 }}
                      keyboardType="numeric"
                      placeholderTextColor="#b0aca9"
                    />
                    <TextInput
                      placeholder="Qté"
                      value={item.quantity}
                      onChangeText={v => {
                        const newItems = [...form.items];
                        newItems[idx].quantity = v;
                        setForm(f => ({ ...f, items: newItems }));
                      }}
                      style={{ backgroundColor: '#f3f2f1', borderRadius: 12, padding: 10, flex: 1, marginRight: 2, borderWidth: 1, borderColor: '#e0dcd7', color: '#3a3e46', fontSize: 16 }}
                      keyboardType="numeric"
                      placeholderTextColor="#b0aca9"
                    />
                    <TouchableOpacity onPress={() => {
                      const newItems = form.items.filter((_, i) => i !== idx);
                      setForm(f => ({ ...f, items: newItems.length ? newItems : [{ description: '', rate: '', quantity: '' }] }));
                    }}>
                      <Text style={{ color: '#ef4444', fontSize: 20, fontWeight: 'bold', marginLeft: 4 }}>×</Text>
                    </TouchableOpacity>
                  </View>
                ))}
                <TouchableOpacity
                  onPress={() => setForm(f => ({ ...f, items: [...f.items, { description: '', rate: '', quantity: '' }] }))}
                  style={{ marginBottom: 12, alignSelf: 'flex-start', backgroundColor: '#111', borderRadius: 10, paddingVertical: 6, paddingHorizontal: 14 }}
                >
                  <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 15 }}>+ Ajouter une ligne</Text>
                </TouchableOpacity>
                <Text style={{ color: '#3a3e46', marginBottom: 4, fontWeight: 'bold', fontSize: 15 }}>Modèle de facture</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
                  <View style={{ flex: 1, backgroundColor: '#f3f2f1', borderRadius: 12, borderWidth: 1, borderColor: '#e0dcd7', minHeight: 44, justifyContent: 'center' }}>
                    <Picker
                      selectedValue={form.template}
                      onValueChange={v => setForm(f => ({ ...f, template: v }))}
                      style={{ height: 44, minHeight: 44, color: '#3a3e46', fontSize: 16 }}
                      itemStyle={{ height: 44, minHeight: 44, color: '#3a3e46', fontSize: 16 }}
                    >
                      {TEMPLATES.map(tpl => (
                        <Picker.Item key={tpl.key} label={tpl.name} value={tpl.key} />
                      ))}
                    </Picker>
                  </View>
                  <TouchableOpacity onPress={() => setShowTemplatePreview(true)} style={{ marginLeft: 8, padding: 6, backgroundColor: '#f3f2f1', borderRadius: 50 }}>
                    <EyeIcon color="#111" size={22} />
                  </TouchableOpacity>
                </View>
                {/* Aperçu du template en plein écran */}
                <Modal visible={showTemplatePreview} transparent animationType="fade">
                  <TouchableOpacity style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.95)', justifyContent: 'center', alignItems: 'center' }} onPress={() => setShowTemplatePreview(false)}>
                    <Image
                      source={templateImages[form.template as keyof typeof templateImages]}
                      style={{ width: '90%', height: '80%', borderRadius: 18, resizeMode: 'contain', backgroundColor: 'white', shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 12, shadowOffset: { width: 0, height: 4 } }}
                    />
                  </TouchableOpacity>
                </Modal>
              </ScrollView>
              <View style={{ flexDirection: 'row', marginTop: 16 }}>
                <TouchableOpacity
                  onPress={() => setModalVisible(false)}
                  style={{
                    backgroundColor: '#E5E7EB',
                    borderRadius: 14,
                    paddingVertical: 14,
                    flex: 1,
                    marginRight: 8,
                    alignItems: 'center',
                    justifyContent: 'center',
                    minHeight: 48
                  }}>
                  <Text style={{ color: '#888', fontWeight: 'bold', fontSize: 16 }}>Annuler</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={saveInvoice}
                  style={{
                    backgroundColor: '#111',
                    borderRadius: 14,
                    paddingVertical: 14,
                    flex: 1,
                    marginLeft: 8,
                    alignItems: 'center',
                    justifyContent: 'center',
                    minHeight: 48
                  }}>
                  <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 16 }}>{editInvoice ? 'Enregistrer' : 'Créer'}</Text>
                </TouchableOpacity>
              </View>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>
      {/* Aperçu HTML de la facture en modal plein écran */}
      <Modal visible={showPreview} transparent animationType="fade">
        <TouchableOpacity style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.95)' }} onPress={() => setShowPreview(false)} activeOpacity={1}>
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 16 }}>
            <View style={{ width: '100%', height: '90%', backgroundColor: 'white', borderRadius: 18, overflow: 'hidden' }}>
              <WebView
                originWhitelist={['*']}
                source={{ html: previewHTML }}
                style={{ flex: 1, borderRadius: 18 }}
                showsVerticalScrollIndicator={false}
                showsHorizontalScrollIndicator={false}
              />
            </View>
          </View>
        </TouchableOpacity>
      </Modal>
      <Modal visible={!!confirmDeleteId} transparent animationType="fade">
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.18)', justifyContent: 'center', alignItems: 'center' }}>
          <View style={{ width: '90%', maxWidth: 340, backgroundColor: '#fff', borderRadius: 24, padding: 28, alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.10, shadowRadius: 16, shadowOffset: { width: 0, height: 6 }, elevation: 8 }}>
            <FactoInvoiceIcon size={48} style={{ marginBottom: 12 }} />
            <Text style={{ color: '#3a3e46', fontSize: 20, fontWeight: 'bold', fontFamily: 'Delight', textAlign: 'center', marginBottom: 12 }}>
            Êtes-vous sûr de vouloir supprimer la facture ?
            </Text>
        
            <View style={{ flexDirection: 'row', marginTop: 8 }}>
              <TouchableOpacity onPress={() => setConfirmDeleteId(null)} style={{ backgroundColor: '#E5E7EB', borderRadius: 14, paddingVertical: 14, flex: 1, marginRight: 8, alignItems: 'center', justifyContent: 'center', minHeight: 48 }}>
                <Text style={{ color: '#888', fontWeight: 'bold', fontSize: 16 }}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => { if (confirmDeleteId) deleteInvoice(confirmDeleteId); setConfirmDeleteId(null); }} style={{ backgroundColor: '#d32f2f', borderRadius: 14, paddingVertical: 14, flex: 1, marginLeft: 8, alignItems: 'center', justifyContent: 'center', minHeight: 48 }}>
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
