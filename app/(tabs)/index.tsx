import React, { useEffect, useState } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  StyleSheet, 
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView
} from 'react-native';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  onAuthStateChanged 
} from 'firebase/auth';
import { auth } from '../../constants/firebaseConfig';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLogin, setIsLogin] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    // Cek user tersimpan di AsyncStorage
    loadUser();

    // Listen auth state changes
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        const userData = {
          uid: currentUser.uid,
          email: currentUser.email,
        };
        setUser(userData);
        await AsyncStorage.setItem('user', JSON.stringify(userData));
      } else {
        setUser(null);
        await AsyncStorage.removeItem('user');
      }
    });

    return unsubscribe;
  }, []);

  const loadUser = async () => {
    try {
      const savedUser = await AsyncStorage.getItem('user');
      if (savedUser) {
        setUser(JSON.parse(savedUser));
      }
    } catch (error) {
      console.error('Error loading user:', error);
    }
  };

  const handleAuth = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Email dan password harus diisi!');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Error', 'Password minimal 6 karakter!');
      return;
    }

    setLoading(true);
    try {
      if (isLogin) {
        // Login
        await signInWithEmailAndPassword(auth, email, password);
        Alert.alert('Berhasil', 'Login berhasil!');
      } else {
        // Register
        await createUserWithEmailAndPassword(auth, email, password);
        Alert.alert('Berhasil', 'Registrasi berhasil!');
        setIsLogin(true);
        setPassword('');
      }
    } catch (error: any) {
      let errorMessage = 'Akun belum terdaftar!';
      
      if (error.code === 'auth/invalid-email') {
        errorMessage = 'Format email tidak valid';
      } else if (error.code === 'auth/user-not-found') {
        errorMessage = 'Email tidak terdaftar';
      } else if (error.code === 'auth/wrong-password') {
        errorMessage = 'Password salah';
      } else if (error.code === 'auth/email-already-in-use') {
        errorMessage = 'Email sudah terdaftar';
      } else if (error.code === 'auth/weak-password') {
        errorMessage = 'Password terlalu lemah';
      } else if (error.code === 'auth/network-request-failed') {
        errorMessage = 'Tidak ada koneksi internet';
      }
      
      Alert.alert('Error', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    Alert.alert(
      'Konfirmasi',
      'Apakah Anda yakin ingin logout?',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            await auth.signOut();
            Alert.alert('Berhasil', 'Logout berhasil!');
          }
        }
      ]
    );
  };

  // Jika sudah login, tampilkan dashboard
  if (user) {
    return (
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.welcomeCard}>
          <Text style={styles.welcomeEmoji}></Text>
          <Text style={styles.title}>Selamat Datang!</Text>
          <View style={styles.userInfoContainer}>
            <Text style={styles.userInfoLabel}>Email:</Text>
            <Text style={styles.userInfo}>{user.email}</Text>
          </View>
          {/* <View style={styles.userInfoContainer}>
            <Text style={styles.userInfoLabel}>User ID:</Text>
            <Text style={styles.userInfoSmall}>{user.uid}</Text>
          </View> */}
        </View>
        
        <TouchableOpacity 
          style={styles.button}
          onPress={() => router.push('/explore')}
        >
          <Text style={styles.buttonText}>📊 Lihat Data Mahasiswa</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.button, styles.logoutButton]}
          onPress={handleLogout}
        >
          <Text style={styles.buttonText}>Logout</Text>
        </TouchableOpacity>

        {/* <View style={styles.infoBox}>
          <Text style={styles.infoTitle}>Local Storage</Text>
          <Text style={styles.infoText}>
            Session Anda disimpan dengan AsyncStorage. Data tetap tersimpan meskipun app ditutup.
          </Text>
        </View> */}
      </ScrollView>
    );
  }

  // Form Login/Register
  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.logo}></Text>
          <Text style={styles.title}>
            {isLogin ? 'Login' : 'Register'}
          </Text>
          <Text style={styles.subtitle}>
            {isLogin ? 'Masuk ke akun Anda' : 'Buat akun baru'}
          </Text>
        </View>
        
        <View style={styles.form}>
          <TextInput
            style={styles.input}
            placeholder="Email"
            placeholderTextColor="#999"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            editable={!loading}
          />
          
          <TextInput
            style={styles.input}
            placeholder="Password (min. 6 karakter)"
            placeholderTextColor="#999"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            editable={!loading}
          />
          
          <TouchableOpacity 
            style={[styles.button, loading && styles.buttonDisabled]} 
            onPress={handleAuth}
            disabled={loading}
          >
            <Text style={styles.buttonText}>
              {loading ? 'Memproses...' : isLogin ? 'Login' : 'Register'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity 
            onPress={() => setIsLogin(!isLogin)}
            disabled={loading}
          >
            <Text style={styles.switchText}>
              {isLogin 
                ? 'Belum punya akun? Register' 
                : 'Sudah punya akun? Login'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* <View style={styles.infoBox}>
          <Text style={styles.infoTitle}>ℹ️ Info</Text>
          <Text style={styles.infoText}>
            • Gunakan email dan password yang valid{'\n'}
            • Password minimal 6 karakter{'\n'}
            • Data akan tersimpan secara aman di Firebase
          </Text>
        </View> */}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
  },
  logo: {
    fontSize: 60,
    marginBottom: 10,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
  form: {
    marginBottom: 20,
  },
  input: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5,
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  switchText: {
    marginTop: 20,
    textAlign: 'center',
    color: '#007AFF',
    fontSize: 14,
  },
  welcomeCard: {
    backgroundColor: 'white',
    padding: 25,
    borderRadius: 15,
    marginBottom: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  welcomeEmoji: {
    fontSize: 50,
    marginBottom: 10,
  },
  userInfoContainer: {
    marginTop: 10,
    alignItems: 'center',
  },
  userInfoLabel: {
    fontSize: 12,
    color: '#999',
    marginBottom: 3,
  },
  userInfo: {
    fontSize: 16,
    color: '#333',
    fontWeight: '600',
  },
  userInfoSmall: {
    fontSize: 12,
    color: '#666',
  },
  logoutButton: {
    backgroundColor: '#FF3B30',
  },
  infoBox: {
    marginTop: 20,
    padding: 15,
    backgroundColor: '#E3F2FD',
    borderRadius: 10,
  },
  infoTitle: {
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#1976D2',
    fontSize: 14,
  },
  infoText: {
    color: '#555',
    fontSize: 13,
    lineHeight: 20,
  },
});