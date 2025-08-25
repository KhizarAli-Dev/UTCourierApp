import React, { useState, useEffect } from "react";
import { StyleSheet, Text, View, Button, Alert } from "react-native";
import { CameraView, Camera } from "expo-camera";
import axiosInstance from "../../utils/axiosInstance";
import AsyncStorage from "@react-native-async-storage/async-storage";

const OrderScan = () => {
  const [hasPermission, setHasPermission] = useState(null);
  const [scanned, setScanned] = useState(false);
  const [scannedData, setScannedData] = useState(null);
  const [scanOrderDetails, setScanOrderDetails] = useState(null);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  // Get role from AsyncStorage when component mounts
  useEffect(() => {
    const getRole = async () => {
      try {
        const storedRole = await AsyncStorage.getItem("utcourierAppRole");
        setRole(Number(storedRole));
      } catch (error) {
        console.error("Error getting role:", error);
      }
    };

    getRole();
  }, []);

  // Permission Request
  useEffect(() => {
    const getCameraPermissions = async () => {
      const { status } = await Camera.requestCameraPermissionsAsync();
      setHasPermission(status === "granted");
    };

    getCameraPermissions();
  }, []);

  // Handle BarCode Scanning
  const handleBarCodeScanned = ({ data }) => {
    setScanned(true);
    setScannedData(data);
    setMessage(""); // Reset message when new scan occurs
  };

  // Process scanned data based on role
  useEffect(() => {
    if (scanned && scannedData) {
      handleScan();
    }
  }, [scanned, scannedData, role]);

  const handleScan = async () => {
    setLoading(true);
    try {
      if (role === 1) {
        await ReturnReceived();
      } else {
        await AddToProcess();
      }
    } catch (error) {
      console.log(error);
      Alert.alert("Error", error.response?.data?.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const AddToProcess = async () => {
    const res = await axiosInstance.post(process.env.EXPO_PUBLIC_ORDER_SCAN, {
      tracking_id: scannedData,
    });
    setScanOrderDetails(res.data.data);
    setMessage(`Order found. Current status: ${res.data.data.status}`);
  };

  const ReturnReceived = async () => {
    const res = await axiosInstance.post(process.env.EXPO_PUBLIC_SCAN_RR, {
      tracking_id: scannedData,
    });
    
    setScanOrderDetails(res.data.data);
    
    if (res.data.data.status === "Return_Receive") {
      setMessage("Order status updated to Return_Receive");
    } else {
      setMessage(`Order found. Current status: ${res.data.data.status}`);
    }
  };

  // Render Scanner or Scan Result
  if (hasPermission === null) {
    return <Text>Requesting for camera permission</Text>;
  }

  if (hasPermission === false) {
    return <Text>No access to camera</Text>;
  }

  return (
    <View style={styles.container}>
      {scanned ? (
        <View style={styles.resultContainer}>
          <Text style={styles.header}>Order Details</Text>
          
          {loading ? (
            <Text>Processing scan...</Text>
          ) : scanOrderDetails ? (
            <>
              <Text style={styles.resultText}>
                <Text style={{ fontWeight: "bold" }}>Tracking ID: </Text>
                {scanOrderDetails.tracking_id}
              </Text>
              <Text style={styles.resultText}>
                <Text style={{ fontWeight: "bold" }}>Status: </Text>
                {scanOrderDetails.status}
              </Text>
              {message ? (
                <Text style={[styles.resultText, styles.messageText]}>
                  {message}
                </Text>
              ) : null}
            </>
          ) : (
            <Text>No order details available</Text>
          )}
          
          <View style={styles.buttonContainer}>
            <Button 
              title="Scan Next Order" 
              onPress={() => {
                setScanned(false);
                setScanOrderDetails(null);
              }} 
              disabled={loading}
            />
          </View>
        </View>
      ) : (
        <View style={styles.scannerContainer}>
          <CameraView
            onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
            style={StyleSheet.absoluteFillObject}
          />
          {/* Scanner Frame */}
          <View style={styles.frameContainer}>
            <View style={styles.scannerFrame}></View>
          </View>
          <Text style={styles.scanText}>Scan the order barcode</Text>
        </View>
      )}
    </View>
  );
};

export default OrderScan;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  header: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    color: "#333",
  },
  scannerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
  },
  frameContainer: {
    position: "absolute",
    top: "30%",
    left: "10%",
    width: "80%",
    height: "40%",
    justifyContent: "center",
    alignItems: "center",
  },
  scannerFrame: {
    width: "100%",
    height: "100%",
    borderWidth: 3,
    borderColor: "#38b000",
    borderRadius: 10,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
  },
  scanText: {
    position: "absolute",
    bottom: "25%",
    color: "white",
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
    padding: 10,
    borderRadius: 5,
  },
  resultContainer: {
    width: "90%",
    padding: 20,
    backgroundColor: "#f8f8f8",
    borderRadius: 10,
    alignItems: "center",
  },
  resultText: {
    fontSize: 16,
    marginBottom: 10,
    color: "#444",
  },
  messageText: {
    color: "#38b000",
    fontWeight: "bold",
    marginTop: 10,
  },
  buttonContainer: {
    marginTop: 20,
    width: "100%",
  },
});