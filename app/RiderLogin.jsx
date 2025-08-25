import React, { useState, useEffect } from "react";
import Icon from "@expo/vector-icons/FontAwesome6";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Image,
  BackHandler,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axiosInstance from "../utils/axiosInstance";
import Toast from "react-native-toast-message";
import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";

export default function RiderLogin() {
  const route = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isFocused, setIsFocused] = useState({
    email: false,
    password: false,
  });

  // Handle focus/blur for inputs
  const handleFocus = (field) => {
    setIsFocused({ ...isFocused, [field]: true });
  };

  const handleBlur = (field) => {
    setIsFocused({ ...isFocused, [field]: false });
  };

  // Password Visibility Function
  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  // Login Function
  const handleSubmit = async () => {
    if (!email || !password) {
      Toast.show({
        type: "error",
        text1: "Validation Error",
        text2: "Please fill in all fields",
      });
      return;
    }

    setLoading(true);

    try {
      const response = await axiosInstance.post(
        process.env.EXPO_PUBLIC_RIDER_LOGIN,
        {
          email,
          password,
        }
      );
      const { token, data } = response?.data;

      if (token && data?._id) {
        await AsyncStorage.setItem("token", token);
        await AsyncStorage.setItem("id", data._id);
        await AsyncStorage.setItem("utcourierAppRole", String(data.role));

        Toast.show({
          type: "success",
          text1: "Login Success",
          position: "top",
          visibilityTime: 2000,
        });

        setTimeout(() => {
          route.push("Profile");
        }, 2000);
      } else {
        Toast.show({
          type: "error",
          text1: "Login Failed",
          text2: response?.data?.message || "Invalid credentials",
        });
      }
    } catch (error) {
      console.log(error);
      Toast.show({
        type: "error",
        text1: error.response?.data?.message || "An error occurred",
      });
    } finally {
      setLoading(false);
    }
  };

  // App Exit Back Function
  const handleBackPress = () => {
    Alert.alert(
      "Exit App",
      "Are you sure you want to exit?",
      [
        { text: "No", style: "cancel" },
        { text: "Yes", onPress: () => BackHandler.exitApp() },
      ],
      { cancelable: true }
    );
    return true;
  };

  useEffect(() => {
    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      handleBackPress
    );

    return () => backHandler.remove();
  }, []);

  return (
    <LinearGradient
      colors={["#f5f7fa", "#c3cfe2"]}
      style={styles.gradientContainer}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardAvoidingView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContainer}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.container}>
            <Image
              source={require("../assets/images/login.png")}
              style={styles.logo}
              resizeMode="cover"
            />

            <Text style={styles.title}>Courier App</Text>
            <Text style={styles.subtitle}>Rider Login</Text>

            {/* Email Input */}
            <View
              style={[
                styles.inputContainer,
                isFocused.email && styles.inputContainerFocused,
              ]}
            >
              <Icon
                name="envelope"
                size={20}
                color={isFocused.email ? "#4a6da7" : "#888"}
                style={styles.inputIcon}
              />
              <TextInput
                style={styles.input}
                placeholder="Email"
                placeholderTextColor="#888"
                value={email}
                onChangeText={setEmail}
                onFocus={() => handleFocus("email")}
                onBlur={() => handleBlur("email")}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            {/* Password Input */}
            <View
              style={[
                styles.inputContainer,
                isFocused.password && styles.inputContainerFocused,
              ]}
            >
              <Icon
                name="lock"
                size={20}
                color={isFocused.password ? "#4a6da7" : "#888"}
                style={styles.inputIcon}
              />
              <TextInput
                style={styles.input}
                placeholder="Password"
                placeholderTextColor="#888"
                value={password}
                onChangeText={setPassword}
                onFocus={() => handleFocus("password")}
                onBlur={() => handleBlur("password")}
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity
                onPress={togglePasswordVisibility}
                style={styles.eyeIcon}
              >
                <Icon
                  name={showPassword ? "eye-slash" : "eye"}
                  size={20}
                  color="#888"
                />
              </TouchableOpacity>
            </View>

            {/* Login Button */}
            <TouchableOpacity
              style={styles.button}
              onPress={handleSubmit}
              disabled={loading}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={["#4a6da7", "#2193b0"]}
                style={styles.buttonGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                {loading ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.buttonText}>Login</Text>
                )}
              </LinearGradient>
            </TouchableOpacity>

            <Toast />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradientContainer: {
    flex: 1,
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: "center",
  },
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 30,
  },
  logo: {
    width: 250,
    height: 200,
    alignSelf: "center",
    marginBottom: 20,
    borderRadius: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: "700",
    color: "#2c3e50",
    textAlign: "center",
    marginBottom: 5,
    fontFamily: Platform.OS === "ios" ? "Helvetica Neue" : "sans-serif",
  },
  subtitle: {
    fontSize: 18,
    color: "#4a6da7",
    textAlign: "center",
    marginBottom: 30,
    fontWeight: "500",
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingHorizontal: 15,
    marginBottom: 20,
    height: 55,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
    borderWidth: 1,
    borderColor: "#eee",
  },
  inputContainerFocused: {
    borderColor: "#4a6da7",
    shadowColor: "#4a6da7",
    shadowOpacity: 0.2,
    shadowRadius: 5,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: "#333",
    paddingVertical: 0,
    height: "100%",
  },
  eyeIcon: {
    marginLeft: 10,
  },
  button: {
    borderRadius: 12,
    overflow: "hidden",
    marginTop: 10,
    height: 55,
    shadowColor: "#4a6da7",
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5,
  },
  buttonGradient: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
  },
  forgotPassword: {
    alignSelf: "center",
    marginTop: 20,
  },
  forgotPasswordText: {
    color: "#4a6da7",
    fontSize: 15,
    fontWeight: "500",
  },
});