import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import React from 'react';
import { Image, KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import FactoProfileIcon from '../components/FactoProfileIcon';

export default function ProfileScreen() {
  const [name, setName] = React.useState('');
  const [siret, setSiret] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [address, setAddress] = React.useState('');
  const [logo, setLogo] = React.useState<string | null>(null);
  const [brandColor, setBrandColor] = React.useState('#2563EB');
  const [isLoading, setIsLoading] = React.useState(true);

  // Chargement du profil au démarrage
  React.useEffect(() => {
    (async () => {
      const p = await AsyncStorage.getItem('userProfile');
      if (p) {
        try {
          const profile = JSON.parse(p);
          setName(profile.name || '');
          setSiret(profile.siret || '');
          setEmail(profile.email || '');
          setAddress(profile.address || '');
          setLogo(profile.logo || null);
          setBrandColor(profile.brandColor || '#2563EB');
        } catch (e) {
          // ignore
        }
      }
      setIsLoading(false);
    })();
  }, []);

  // Sauvegarde automatique du profil (sauf au chargement initial)
  React.useEffect(() => {
    if (!isLoading) {
      const profile = { name, siret, email, address, logo, brandColor };
      AsyncStorage.setItem('userProfile', JSON.stringify(profile));
    }
  }, [name, siret, email, address, logo, brandColor, isLoading]);

  // Fonction pour choisir un logo
  const pickLogo = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });
    if (!result.canceled && result.assets && result.assets.length > 0) {
      setLogo(result.assets[0].uri);
    }
  };

  // Fonction de sauvegarde du profil
  const saveProfile = async () => {
    const profile = { name, siret, email, address, logo, brandColor };
    await AsyncStorage.setItem('userProfile', JSON.stringify(profile));
    alert('Profil sauvegardé !');
  };

  if (isLoading) return null;

  return (
    <View style={{ flex: 1, backgroundColor: '#f8f4f1', padding: 0, marginTop: 0 }}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ alignItems: 'center', padding: 24, paddingTop: 40, paddingBottom: 32 }} keyboardShouldPersistTaps="handled">
          {/* Titre modernisé avec logo */}
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: 18, marginTop: 8 }}>
            <FactoProfileIcon size={36} style={{ marginRight: 10 }} />
            <Text style={{ color: '#3a3e46', fontSize: 32, fontWeight: 'bold', fontFamily: 'Delight', textAlign: 'center', letterSpacing: -1 }}>
              Profil
            </Text>
          </View>
          {/* Carte profil modernisée */}
          <View style={{ width: '100%', maxWidth: 420, borderRadius: 28, padding: 0, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 16, shadowOffset: { width: 0, height: 6 }, elevation: 6 }}>
            <Text style={{ color: '#3a3e46', marginBottom: 4, fontWeight: 'bold', fontSize: 15, marginLeft: 4 }}>Nom</Text>
            <TextInput style={{ backgroundColor: '#fff', marginBottom: 12, borderRadius: 10, padding: 12, borderWidth: 1, borderColor: '#e0dcd7', color: '#3a3e46', fontSize: 16 }} value={name} onChangeText={setName} placeholderTextColor="#b0aca9" />
            <Text style={{ color: '#3a3e46', marginBottom: 4, fontWeight: 'bold', fontSize: 15, marginLeft: 4 }}>SIRET</Text>
            <TextInput style={{ backgroundColor: '#fff', marginBottom: 12, borderRadius: 10, padding: 12, borderWidth: 1, borderColor: '#e0dcd7', color: '#3a3e46', fontSize: 16 }} value={siret} onChangeText={setSiret} placeholderTextColor="#b0aca9" />
            <Text style={{ color: '#3a3e46', marginBottom: 4, fontWeight: 'bold', fontSize: 15, marginLeft: 4 }}>Email</Text>
            <TextInput style={{ backgroundColor: '#fff', marginBottom: 12, borderRadius: 10, padding: 12, borderWidth: 1, borderColor: '#e0dcd7', color: '#3a3e46', fontSize: 16 }} value={email} onChangeText={setEmail} placeholderTextColor="#b0aca9" />
            <Text style={{ color: '#3a3e46', marginBottom: 4, fontWeight: 'bold', fontSize: 15, marginLeft: 4 }}>Adresse</Text>
            <TextInput style={{ backgroundColor: '#fff', marginBottom: 12, borderRadius: 10, padding: 12, borderWidth: 1, borderColor: '#e0dcd7', color: '#3a3e46', fontSize: 16 }} value={address} onChangeText={setAddress} placeholderTextColor="#b0aca9" />
            {/* Ligne Logo + Couleur de marque */}
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16, gap: 16 }}>
              {/* Bloc Logo */}
              <View style={{ flex: 1, alignItems: 'center' }}>
                <Text style={{ color: '#3a3e46', marginBottom: 4, fontWeight: 'bold', fontSize: 15 }}>Logo</Text>
                {logo ? (
                  <Image source={{ uri: logo }} style={{ width: 60, height: 60, borderRadius: 12, marginBottom: 6 }} />
                ) : null}
                <TouchableOpacity onPress={pickLogo} style={{ backgroundColor: '#111', borderRadius: 10, paddingVertical: 8, paddingHorizontal: 18, alignItems: 'center', marginBottom: 0, marginTop: 2 }}>
                  <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 14 }}>{logo ? 'Changer' : 'Choisir'}</Text>
                </TouchableOpacity>
              </View>
              {/* Bloc Couleur de marque */}
              <View style={{ flex: 1, alignItems: 'center' }}>
                <Text style={{ color: '#3a3e46', marginBottom: 4, fontWeight: 'bold', fontSize: 15 }}>Couleur de marque</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <TextInput
                    style={{ backgroundColor: '#fff', borderRadius: 10, padding: 12, width: 100, marginRight: 8, borderWidth: 1, borderColor: '#e0dcd7', color: '#3a3e46', fontSize: 16 }}
                    value={brandColor}
                    onChangeText={setBrandColor}
                    placeholder="#2563EB"
                    maxLength={9}
                    autoCapitalize="none"
                    placeholderTextColor="#b0aca9"
                  />
                  <View style={{ width: 32, height: 32, borderRadius: 8, backgroundColor: brandColor, borderWidth: 1, borderColor: '#E5E7EB' }} />
                </View>
              </View>
            </View>
            <TouchableOpacity onPress={saveProfile} style={{ backgroundColor: '#111', borderRadius: 14, paddingVertical: 12, paddingHorizontal: 28, alignItems: 'center', marginTop: 8, alignSelf: 'center' }}>
              <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 16 }}>Enregistrer</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
} 