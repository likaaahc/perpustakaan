import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";

const Login = () => {
  const navigation = useNavigation();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async () => {
    if (!username || !password) {
      Alert.alert("Peringatan", "Username dan password harus diisi.");
      return;
    }

    try {
      const response = await fetch("http://192.168.225.23:8080/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();
      console.log("Login Response:", data);

      if (response.ok) {
        if (!data.id || !data.namaLengkap) {
          Alert.alert("Login Gagal", "Data pengguna tidak lengkap dari server.");
          return;
        }

        // Simpan data pengguna ke AsyncStorage
        await AsyncStorage.setItem("userId", data.id.toString());
        await AsyncStorage.setItem("namaLengkap", data.namaLengkap);
        await AsyncStorage.setItem("username", data.username || "");

        navigation.navigate("MainTabs");
      } else {
        Alert.alert("Login Gagal", data.message || "Username atau password salah.");
      }
    } catch (error) {
      console.error("Login error:", error);
      Alert.alert("Error", "Tidak bisa terhubung ke server.");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Login</Text>
      <TextInput
        style={styles.input}
        placeholder="Username"
        value={username}
        onChangeText={setUsername}
      />
      <TextInput
        style={styles.input}
        placeholder="Password"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />
      <TouchableOpacity style={styles.loginButton} onPress={handleLogin}>
        <Text style={styles.buttonText}>Login</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.registerButton}
        onPress={() => navigation.navigate("Register")}
      >
        <Text style={styles.buttonText}>Register</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 24 },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 32,
    textAlign: "center",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 6,
    padding: 12,
    marginBottom: 16,
  },
  loginButton: {
    backgroundColor: "#D11A2A",
    paddingVertical: 14,
    borderRadius: 6,
    marginBottom: 10,
  },
  registerButton: {
    backgroundColor: "#1a2c7c",
    paddingVertical: 14,
    borderRadius: 6,
  },
  buttonText: { color: "#fff", fontWeight: "bold", textAlign: "center" },
});

export default Login;
