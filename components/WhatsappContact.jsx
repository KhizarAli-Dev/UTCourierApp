import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Linking,
  Clipboard,
  Alert,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

const WhatsAppContact = ({ order }) => {
  const [isPreparingMessage, setIsPreparingMessage] = useState(false);

  // Function to format phone number for WhatsApp
  const formatPhoneNumber = (phoneNumber) => {
    let formattedNumber = phoneNumber;

    // Remove any non-digit characters
    formattedNumber = formattedNumber.replace(/\D/g, "");

    // Check if number starts with 03 (Pakistan mobile format)
    if (formattedNumber.startsWith("03")) {
      formattedNumber = "+92" + formattedNumber.slice(1);
    }
    // If number starts with 92 but doesn't have +, add it
    else if (
      formattedNumber.startsWith("92") &&
      formattedNumber.length === 11
    ) {
      formattedNumber = "+" + formattedNumber;
    }
    // If number starts with 0 but not 03 (landline or other)
    else if (formattedNumber.startsWith("0")) {
      // For landlines, we can't use WhatsApp, so return as is
      return formattedNumber;
    }

    return formattedNumber;
  };

  // Function to create WhatsApp message with order details
  const createWhatsAppMessage = () => {
    const currentTime = new Date().toLocaleTimeString();
    const currentDate = new Date().toLocaleDateString();

    return `Hello ${order.cust_name || "Valued Customer"}!

Your order #${order.tracking_id} details:
- Amount: Rs. ${order.amount}
- Delivery To: ${order.cust_town}
- Address: ${order.cust_address}
- Status: ${order.status}

This is a message from your delivery rider. I'll be delivering your order soon.

Thank you for your patience!`;
  };

  // Function to handle WhatsApp communication
  const handleWhatsAppCommunication = async () => {
    try {
      setIsPreparingMessage(true);

      const formattedNumber = formatPhoneNumber(order.cust_number);
      const message = createWhatsAppMessage();

      // Check if it's a mobile number (WhatsApp compatible)
      if (formattedNumber.startsWith("+92") && formattedNumber.length === 13) {
        // Create WhatsApp URL
        const whatsappUrl = `https://wa.me/${formattedNumber}?text=${encodeURIComponent(
          message
        )}`;

        // Check if WhatsApp is installed
        Linking.canOpenURL(whatsappUrl)
          .then((supported) => {
            if (supported) {
              Linking.openURL(whatsappUrl);
            } else {
              // If WhatsApp is not installed, offer to copy the message
              Alert.alert(
                "WhatsApp Not Installed",
                "Would you like to copy the message to clipboard?",
                [
                  {
                    text: "Cancel",
                    style: "cancel",
                  },
                  {
                    text: "Copy Message",
                    onPress: () => {
                      Clipboard.setString(message);
                      Alert.alert(
                        "Message Copied",
                        "The message has been copied to your clipboard."
                      );
                    },
                  },
                ]
              );
            }
          })
          .catch((err) => {
            console.error("An error occurred", err);
            Alert.alert("Error", "Could not open WhatsApp. Please try again.");
          });
      } else {
        // For non-mobile numbers, copy the message to clipboard
        Clipboard.setString(message);
        Alert.alert(
          "Message Prepared",
          "The message has been copied to your clipboard as this number may not support WhatsApp.",
          [{ text: "OK" }]
        );
      }
    } catch (error) {
      console.error("Error preparing WhatsApp message:", error);
      Alert.alert("Error", "Could not prepare the message. Please try again.");
    } finally {
      setIsPreparingMessage(false);
    }
  };

  // Function to handle long press (copy number only)
  const handleLongPress = () => {
    Clipboard.setString(order.cust_number);
    Alert.alert("Copied", "Phone number copied to clipboard!");
  };

  return (
    <View style={styles.detailRow}>
      <Ionicons name="call-outline" size={16} color="#555" />
      <TouchableOpacity
        onPress={handleWhatsAppCommunication}
        onLongPress={handleLongPress}
        disabled={isPreparingMessage}
      >
        <Text
          style={[styles.detailText, isPreparingMessage && styles.disabledText]}
        >
          {isPreparingMessage ? "Preparing message..." : order.cust_number}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = {
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },
  detailText: {
    marginLeft: 8,
    fontSize: 14,
    color: "#FFF",
  },
  disabledText: {
    color: "#ccc",
  },
};

export default WhatsAppContact;
