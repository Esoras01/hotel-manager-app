import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { fetchWithAuth } from '../utils/api';

export default function PaymentScreen() {
  const [guestId, setGuestId] = useState('');
  const [amount, setAmount] = useState('');
  const [status, setStatus] = useState('paid');
  const router = useRouter();

  const handlePay = async () => {
    if (!guestId || !amount) {
      Alert.alert('Error', 'Guest ID and Amount are required');
      return;
    }

    try {
      const res = await fetchWithAuth('/payment', {
        method: 'POST',
        body: JSON.stringify({ guest_id: parseInt(guestId), amount: parseFloat(amount), status }),
      });

      const data = await res.json();
      
      if (res.ok) {
        Alert.alert('Success', 'Payment saved successfully!');
        setGuestId('');
        setAmount('');
      } else {
        Alert.alert('Error', data.error || 'Payment failed');
      }
    } catch (err) {
      Alert.alert('Error', 'Network request failed');
    }
  };

  const createStripeLink = async () => {
    if (!amount) {
        Alert.alert('Error', 'Please enter an amount to generate Stripe Checkout');
        return;
    }
    
    try {
      const res = await fetchWithAuth('/create-payment', {
        method: 'POST',
        body: JSON.stringify({ amount: parseFloat(amount) }),
      });

      const data = await res.json();
      if (res.ok) {
        Alert.alert('Success', `Stripe Link generated: ${data.url}`);
        // Optionally use expo-linking to open the URL in browser
      } else {
        Alert.alert('Error', 'Failed to create stripe link');
      }
    } catch (err) {
      Alert.alert('Error', 'Network request failed');
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.label}>Guest ID</Text>
      <TextInput
        style={styles.input}
        placeholder="123"
        keyboardType="numeric"
        value={guestId}
        onChangeText={setGuestId}
      />

      <Text style={styles.label}>Amount ($)</Text>
      <TextInput
        style={styles.input}
        placeholder="150.00"
        keyboardType="decimal-pad"
        value={amount}
        onChangeText={setAmount}
      />

      <TouchableOpacity style={styles.submitBtn} onPress={handlePay}>
        <Text style={styles.submitText}>Save Offline Payment</Text>
      </TouchableOpacity>

      <TouchableOpacity style={[styles.submitBtn, styles.stripeBtn]} onPress={createStripeLink}>
        <Text style={styles.submitText}>Generate Stripe Checkout</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC', padding: 24 },
  label: { fontSize: 12, fontWeight: '700', color: '#64748B', textTransform: 'uppercase', marginBottom: 8 },
  input: { backgroundColor: 'white', borderWidth: 2, borderColor: '#E2E8F0', borderRadius: 12, padding: 16, fontSize: 16, marginBottom: 24 },
  submitBtn: { backgroundColor: '#4F46E5', padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 12 },
  stripeBtn: { backgroundColor: '#6366F1', marginTop: 12 },
  submitText: { color: 'white', fontWeight: '800', fontSize: 16 },
});
