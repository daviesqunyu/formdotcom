import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, SafeAreaView, TouchableOpacity, TextInput } from 'react-native';
import { useEffect, useState } from 'react';
import MapView, { Marker, Region } from 'react-native-maps';
import * as Location from 'expo-location';
import { supabase } from './src/lib/supabase';

export default function App() {
  const [region, setRegion] = useState<Region>({
    latitude: -1.286389,
    longitude: 36.817223,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
  });
  const [userPos, setUserPos] = useState<{ latitude: number; longitude: number } | null>(null);
  const [locating, setLocating] = useState(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authMsg, setAuthMsg] = useState<string | null>(null);

  useEffect(() => {
    // Request permission and try to locate the user on mount
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') return;
        setLocating(true);
        const pos = await Location.getCurrentPositionAsync({});
        const coords = {
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        };
        setUserPos(coords);
        setRegion((r) => ({ ...r, ...coords }));
      } finally {
        setLocating(false);
      }
    })();
  }, []);

  const onLocate = async () => {
    try {
      setLocating(true);
      const pos = await Location.getCurrentPositionAsync({});
      const coords = { latitude: pos.coords.latitude, longitude: pos.coords.longitude };
      setUserPos(coords);
      setRegion((r) => ({ ...r, ...coords }));
    } finally {
      setLocating(false);
    }
  };

  const signUp = async () => {
    setAuthMsg(null);
    const { error } = await supabase.auth.signUp({ email, password });
    setAuthMsg(error ? error.message : 'Signed up. You can sign in now.');
  };

  const signIn = async () => {
    setAuthMsg(null);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setAuthMsg(error ? error.message : 'Signed in.');
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>form.com — Nairobi</Text>
      <View style={styles.logoWrap}>
        <View style={styles.logo}/>
      </View>

      <View style={styles.card}>
        <Text style={styles.subtitle}>Map</Text>
        <View style={{ height: 220, borderRadius: 12, overflow: 'hidden' }}>
          <MapView style={{ flex: 1 }} region={region} onRegionChangeComplete={setRegion}>
            {userPos && <Marker coordinate={userPos} title="You" />}
          </MapView>
        </View>
        <TouchableOpacity style={[styles.button, { marginTop: 10 }]} onPress={onLocate}>
          <Text style={styles.buttonText}>{locating ? 'Locating...' : 'Locate me'}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <Text style={styles.subtitle}>Sign in</Text>
        <TextInput
          placeholder="Email"
          autoCapitalize="none"
          keyboardType="email-address"
          style={styles.input}
          value={email}
          onChangeText={setEmail}
        />
        <TextInput
          placeholder="Password"
          secureTextEntry
          style={styles.input}
          value={password}
          onChangeText={setPassword}
        />
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TouchableOpacity style={[styles.button, { flex: 1 }]} onPress={signIn}>
            <Text style={styles.buttonText}>Sign in</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.buttonAlt, { flex: 1 }]} onPress={signUp}>
            <Text style={styles.buttonAltText}>Sign up</Text>
          </TouchableOpacity>
        </View>
        {authMsg ? <Text style={styles.textMuted}>{authMsg}</Text> : null}
      </View>

      <StatusBar style="auto" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'stretch',
    justifyContent: 'flex-start',
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    marginBottom: 16,
  },
  card: {
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  logoWrap: {
    alignItems: 'center',
    marginBottom: 16,
  },
  logo: {
    width: 120,
    height: 120,
    borderRadius: 24,
    backgroundColor: '#111827',
  },
  subtitle: {
    fontSize: 18,
    fontWeight: '500',
    marginBottom: 8,
  },
  textMuted: {
    color: '#6b7280',
    marginTop: 8,
  },
  button: {
    backgroundColor: '#111827',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
  },
  buttonAlt: {
    backgroundColor: '#e5e7eb',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonAltText: {
    color: '#111827',
    fontWeight: '600',
  },
  input: {
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 10,
  },
});
