import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { fetchWithAuth } from '../utils/api';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function Dashboard() {
  const [stats, setStats] = useState({ guests: 0, available: 0, occupied: 0 });
  const [guests, setGuests] = useState([]);
  const [refreshing, setRefreshing] = useState(true);
  const router = useRouter();

  const loadData = async () => {
    try {
      const [statsRes, guestsRes] = await Promise.all([
        fetchWithAuth('/dashboard'),
        fetchWithAuth('/guests')
      ]);
      const s = await statsRes.json();
      const g = await guestsRes.json();
      setStats(s);
      setGuests(g);
    } catch (err) {
      console.warn(err);
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleLogout = async () => {
    await AsyncStorage.clear();
    router.replace('/login');
  };

  const renderGuest = ({ item }: any) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.guestName}>{item.name}</Text>
        <View style={styles.roomBadge}>
          <Text style={styles.roomText}>{item.room || 'N/A'}</Text>
        </View>
      </View>
      <Text style={styles.dates}>{item.checkin} &rarr; {item.checkout}</Text>
      <View style={styles.statusBox}>
         <Text style={[styles.statusText, item.billing_status === 'paid' ? {color: '#10B981'} : {color: '#F59E0B'}]}>
             {item.billing_status?.toUpperCase() || 'UNKNOWN'}
         </Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Top Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Dashboard</Text>
          <Text style={styles.subtitle}>Hotel Overview</Text>
        </View>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>
      </View>

      {/* Stats row */}
      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>GUESTS</Text>
          <Text style={styles.statValue}>{stats.guests}</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>AVAILABLE</Text>
          <Text style={styles.statValue}>{stats.available}</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>OCCUPIED</Text>
          <Text style={styles.statValue}>{stats.occupied}</Text>
        </View>
      </View>

      {/* Action Buttons */}
      <View style={styles.actions}>
        <TouchableOpacity style={styles.actionBtn} onPress={() => router.push('/book')}>
          <Text style={styles.actionText}>+ New Booking</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.actionBtn, styles.actionBtnAlt]} onPress={() => router.push('/payment')}>
          <Text style={styles.actionTextAlt}>Payments</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionTitle}>Active Guests</Text>

      <FlatList
        data={guests}
        keyExtractor={(item: any) => item.id.toString()}
        renderItem={renderGuest}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => {setRefreshing(true); loadData();}} />}
        contentContainerStyle={{ paddingBottom: 40 }}
        ListEmptyComponent={
          !refreshing ? <Text style={styles.emptyText}>No active guests found.</Text> : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC', paddingHorizontal: 16 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 16, marginBottom: 24 },
  title: { fontSize: 28, fontWeight: '800', color: '#0F172A' },
  subtitle: { fontSize: 14, fontWeight: '600', color: '#94A3B8' },
  logoutBtn: { paddingHorizontal: 16, paddingVertical: 8, backgroundColor: '#FEE2E2', borderRadius: 20 },
  logoutText: { color: '#EF4444', fontWeight: 'bold' },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 24 },
  statBox: { flex: 1, backgroundColor: 'white', padding: 16, borderRadius: 16, marginHorizontal: 4, alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 },
  statLabel: { fontSize: 10, fontWeight: '800', color: '#94A3B8', marginBottom: 4 },
  statValue: { fontSize: 24, fontWeight: '800', color: '#4F46E5' },
  actions: { flexDirection: 'row', gap: 12, marginBottom: 24 },
  actionBtn: { flex: 1, backgroundColor: '#4F46E5', padding: 16, borderRadius: 16, alignItems: 'center' },
  actionText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
  actionBtnAlt: { backgroundColor: '#E0E7FF' },
  actionTextAlt: { color: '#4F46E5', fontWeight: 'bold', fontSize: 16 },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: '#0F172A', marginBottom: 12 },
  card: { backgroundColor: 'white', padding: 16, borderRadius: 16, marginBottom: 12, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 5, elevation: 2 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  guestName: { fontSize: 18, fontWeight: '700', color: '#1E293B' },
  roomBadge: { backgroundColor: '#EEF2FF', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12 },
  roomText: { color: '#4F46E5', fontWeight: 'bold', fontSize: 14 },
  dates: { fontSize: 14, color: '#64748B', marginBottom: 8 },
  statusBox: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, backgroundColor: '#F1F5F9' },
  statusText: { fontSize: 10, fontWeight: '800' },
  emptyText: { textAlign: 'center', color: '#94A3B8', marginTop: 32, fontStyle: 'italic' },
});
