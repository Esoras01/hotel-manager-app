import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { fetchWithAuth } from '../utils/api';

export default function BookingScreen() {
  const [name, setName] = useState('');
  const [room, setRoom] = useState('');
  const [checkin, setCheckin] = useState('');
  const [checkout, setCheckout] = useState('');
  const router = useRouter();

  const handleBook = async () => {
    if (!name || !room) {
      Alert.alert('Error', 'Name and Room are required');
      return;
    }

    try {
      const res = await fetchWithAuth('/add', {
        method: 'POST',
        body: JSON.stringify({ name, room, checkin, checkout })
      });

      const data = await res.json();
      
      if (res.ok) {
        Alert.alert('Success', 'Guest booked successfully!');
        router.back();
      } else {
        Alert.alert('Error', data.error || 'Failed to book');
      }
    } catch (err) {
      Alert.alert('Error', 'Network request failed');
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.label}>Guest Name *</Text>
      <TextInput
        style={styles.input}
        placeholder="John Doe"
        value={name}
        onChangeText={setName}
      />

      <Text style={styles.label}>Room Number *</Text>
      <TextInput
        style={styles.input}
        placeholder="101"
        keyboardType="numeric"
        value={room}
        onChangeText={setRoom}
      />

      <Text style={styles.label}>Check In Date</Text>
      <TextInput
        style={styles.input}
        placeholder="YYYY-MM-DD"
        value={checkin}
        onChangeText={setCheckin}
      />

      <Text style={styles.label}>Check Out Date</Text>
      <TextInput
        style={styles.input}
        placeholder="YYYY-MM-DD"
        value={checkout}
        onChangeText={setCheckout}
      />

      <TouchableOpacity style={styles.submitBtn} onPress={handleBook}>
        <Text style={styles.submitText}>Confirm Booking</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC', padding: 24 },
  label: { fontSize: 12, fontWeight: '700', color: '#64748B', textTransform: 'uppercase', marginBottom: 8 },
  input: { backgroundColor: 'white', borderWidth: 2, borderColor: '#E2E8F0', borderRadius: 12, padding: 16, fontSize: 16, marginBottom: 24 },
  submitBtn: { backgroundColor: '#10B981', padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 12 },
  submitText: { color: 'white', fontWeight: '800', fontSize: 16 },
});
