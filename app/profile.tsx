import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import React from 'react';
import { Button, Image, Text, TextInput, View } from 'react-native';

export default function ProfileScreen() {
  const [name, setName] = React.useState('');
  const [siret, setSiret] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [address, setAddress] = React.useState('');
  const [logo, setLogo] = React.useState<string | null>(null);
  const [brandColor, setBrandColor] = React.useState('#2563EB');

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

  return (
    <View style={{ flex: 1, backgroundColor: '#F6F7FB', padding: 24, justifyContent: 'center', alignItems: 'center' }}>
      <View style={{ width: '100%', maxWidth: 420, backgroundColor: 'white', borderRadius: 28, padding: 28, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 2 }}>
        <Text style={{ color: '#1E3A8A', fontSize: 28, fontWeight: 'bold', marginBottom: 16, fontFamily: 'Delight' }}>Profile</Text>
        <Text style={{ color: '#1E3A8A', marginBottom: 4 }}>Name</Text>
        <TextInput style={{ backgroundColor: '#F6F7FB', marginBottom: 12, borderRadius: 6, padding: 8 }} value={name} onChangeText={setName} />
        <Text style={{ color: '#1E3A8A', marginBottom: 4 }}>SIRET</Text>
        <TextInput style={{ backgroundColor: '#F6F7FB', marginBottom: 12, borderRadius: 6, padding: 8 }} value={siret} onChangeText={setSiret} />
        <Text style={{ color: '#1E3A8A', marginBottom: 4 }}>Email</Text>
        <TextInput style={{ backgroundColor: '#F6F7FB', marginBottom: 12, borderRadius: 6, padding: 8 }} value={email} onChangeText={setEmail} />
        <Text style={{ color: '#1E3A8A', marginBottom: 4 }}>Adresse</Text>
        <TextInput style={{ backgroundColor: '#F6F7FB', marginBottom: 12, borderRadius: 6, padding: 8 }} value={address} onChangeText={setAddress} />
        <Text style={{ color: '#1E3A8A', marginBottom: 4 }}>Logo</Text>
        {logo ? (
          <Image source={{ uri: logo }} style={{ width: 80, height: 80, borderRadius: 12, marginBottom: 8 }} />
        ) : null}
        <Button title={logo ? 'Changer le logo' : 'Choisir un logo'} onPress={pickLogo} color="#2563EB" />
        <Text style={{ color: '#1E3A8A', marginBottom: 4 }}>Couleur de marque</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
          <TextInput
            style={{ backgroundColor: '#F6F7FB', borderRadius: 6, padding: 8, width: 120, marginRight: 12, borderWidth: 1, borderColor: '#E5E7EB', color: '#1E3A8A' }}
            value={brandColor}
            onChangeText={setBrandColor}
            placeholder="#2563EB"
            maxLength={9}
            autoCapitalize="none"
          />
          <View style={{ width: 32, height: 32, borderRadius: 8, backgroundColor: brandColor, borderWidth: 1, borderColor: '#E5E7EB' }} />
        </View>
        <Button title="Save" onPress={saveProfile} color="#2563EB" />
      </View>
    </View>
  );
} 