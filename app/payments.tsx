import React from 'react';
import { Text, View } from 'react-native';

export default function PaymentsScreen() {
  return (
    <View style={{ flex: 1, backgroundColor: '#F6F7FB', padding: 24, justifyContent: 'center', alignItems: 'center' }}>
      <View style={{ width: '100%', maxWidth: 420, backgroundColor: 'white', borderRadius: 28, padding: 28, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 2 }}>
        <Text style={{ color: '#1E3A8A', fontSize: 28, fontWeight: 'bold', marginBottom: 16, fontFamily: 'Delight' }}>Payments</Text>
        <View style={{ marginTop: 32 }}>
          <Text style={{ color: '#888', fontSize: 16 }}>No payments yet.</Text>
        </View>
      </View>
    </View>
  );
} 