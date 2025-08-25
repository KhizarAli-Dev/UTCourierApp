import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Clipboard,
  FlatList,
  TouchableOpacity,
  Linking,
  Platform,
  ActivityIndicator,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Toast from "react-native-toast-message";
import axiosInstance from "../../utils/axiosInstance";
import { LinearGradient } from "expo-linear-gradient";
import DateTimePicker from "@react-native-community/datetimepicker";
import {
  AntDesign,
  Ionicons,
  MaterialIcons,
  Feather,
  EvilIcons,
} from "@expo/vector-icons";
import Modal from "react-native-modal";
import { Picker } from "@react-native-picker/picker";
import { io } from "socket.io-client";

function Delivered() {
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [dateFilter, setDateFilter] = useState("");
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [isDetailModalVisible, setDetailModalVisible] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initializeSocket = async () => {
      const id = await AsyncStorage.getItem("id");
      const socket = io(process.env.EXPO_PUBLIC_URL, {
        query: { riderId: id },
      });

      socket.on("connect", () => {
        console.log("Connected to socket server");
      });

      socket.on("orderUpdated", (data) => {
        setOrders((prevOrders) =>
          prevOrders.map((order) =>
            order._id === data.orderId
              ? { ...order, status: data.status }
              : order
          )
        );
      });

      socket.emit("joinRoom", id);

      socket.on("orderDeleted", (data) => {
        setOrders((prevOrders) =>
          prevOrders.filter((order) => order._id !== data.orderId)
        );
      });

      return () => {
        socket.off("connect");
        socket.off("orderUpdated");
        socket.off("orderDeleted");
        socket.disconnect();
      };
    };

    initializeSocket();
  }, []);

  const toggleDetailModal = (order = null) => {
    setSelectedOrder(order);
    setDetailModalVisible(!isDetailModalVisible);
  };

  useEffect(() => {
    const fetchId = async () => {
      const id = await AsyncStorage.getItem("id");
      if (id) {
        getRidersOrder();
      }
    };
    fetchId();
  }, []);

  const getRidersOrder = async () => {
    try {
      setRefreshing(true);
      setLoading(true);
      const response = await axiosInstance.get(
        process.env.EXPO_PUBLIC_RIDER_SPECIFIC
      );
      const filteredOrders =
        response?.data?.data?.filter(
          (order) =>
            order.status === "delivered" ||
            order.status === "complete" ||
            order.status === "Return_Receive"
        ) || [];
      setOrders(filteredOrders);
    } catch (error) {
      console.error("Error in Fetching Orders", error);
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "Failed to fetch orders",
      });
    } finally {
      setRefreshing(false);
      setLoading(false);
    }
  };

  useEffect(() => {
    let tempOrders = orders;
    if (dateFilter) {
      const selectedDate = new Date(dateFilter).toLocaleDateString("en-PK");
      tempOrders = tempOrders.filter(
        (order) => order.cutsomDate === selectedDate
      );
    }

    if (statusFilter) {
      tempOrders = tempOrders.filter((order) => order.status === statusFilter);
    }

    setFilteredOrders(tempOrders);
  }, [orders, dateFilter, statusFilter]);

  const handleDateChange = (event, selectedDate) => {
    setShowDatePicker(false);
    if (selectedDate) {
      setDateFilter(selectedDate.toISOString().split("T")[0]);
    }
  };

  const clearFilter = () => {
    setDateFilter("");
    setStatusFilter("");
  };

  const onRefresh = () => {
    getRidersOrder();
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "delivered":
        return "#4CAF50"; // Green
      case "complete":
        return "#2196F3"; // Blue
      case "Return_Receive":
        return "#FF9800"; // Orange
      default:
        return "#9E9E9E"; // Grey
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case "delivered":
        return "Delivered";
      case "complete":
        return "Completed";
      case "Return_Receive":
        return "Return Received";
      default:
        return status;
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={["#2193b0"]}
            tintColor="#2193b0"
          />
        }
      >
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Order History</Text>
          <Text style={styles.headerSubtitle}>
            View your delivered and completed orders
          </Text>
        </View>

        {/* Filters Section */}
        <View style={styles.filterContainer}>
          <View style={styles.filterRow}>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={statusFilter}
                onValueChange={(value) => setStatusFilter(value)}
                style={styles.picker}
                dropdownIconColor="#2193b0"
              >
                <Picker.Item label="All Statuses" value="" />
                <Picker.Item label="Delivered" value="delivered" />
                <Picker.Item label="Completed" value="complete" />
                <Picker.Item label="Return Received" value="Return_Receive" />
              </Picker>
            </View>

            <TouchableOpacity
              onPress={() => setShowDatePicker(true)}
              style={styles.dateButton}
            >
              <AntDesign name="calendar" size={18} color="#2193b0" />
              <Text style={styles.dateButtonText}>
                {dateFilter ? formatDate(dateFilter) : "Select Date"}
              </Text>
            </TouchableOpacity>
          </View>

          {(dateFilter || statusFilter) && (
            <TouchableOpacity onPress={clearFilter} style={styles.clearButton}>
              <Text style={styles.clearButtonText}>Clear Filters</Text>
            </TouchableOpacity>
          )}
        </View>

        {showDatePicker && (
          <DateTimePicker
            value={dateFilter ? new Date(dateFilter) : new Date()}
            mode="date"
            display={Platform.OS === "ios" ? "spinner" : "default"}
            onChange={handleDateChange}
            maximumDate={new Date()}
          />
        )}

        {/* Orders List */}
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#2193b0" />
          </View>
        ) : filteredOrders.length > 0 ? (
          filteredOrders.map((order) => (
            <TouchableOpacity
              key={order._id}
              onPress={() => toggleDetailModal(order)}
              activeOpacity={0.9}
            >
              <LinearGradient
                colors={["#2193b0", "#6dd5ed"]}
                style={styles.orderCard}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <View style={styles.orderHeader}>
                  <Text style={styles.trackingId}>#{order.tracking_id}</Text>
                  <View
                    style={[
                      styles.statusBadge,
                      { backgroundColor: getStatusColor(order.status) },
                    ]}
                  >
                    <Text style={styles.statusText}>
                      {getStatusText(order.status)}
                    </Text>
                  </View>
                </View>

                <View style={styles.orderDetails}>
                  <View style={styles.detailRow}>
                    <Ionicons name="person-outline" size={16} color="#FFF" />
                    <Text style={styles.detailText}>
                      {order.cust_name || "Customer Name"}
                    </Text>
                  </View>

                  <View style={styles.detailRow}>
                    <Ionicons name="call-outline" size={16} color="#FFF" />
                    <TouchableOpacity
                      onPress={() => {
                        let whatsappNumber = order.cust_number;
                        if (whatsappNumber.startsWith("03")) {
                          whatsappNumber = "+92" + whatsappNumber.slice(1);
                        }
                        Linking.openURL(`https://wa.me/${whatsappNumber}`);
                      }}
                      onLongPress={() => Clipboard.setString(order.cust_number)}
                    >
                      <Text style={[styles.detailText]}>
                        {order.cust_number}
                      </Text>
                    </TouchableOpacity>
                  </View>

                  <View style={styles.detailRow}>
                    <MaterialIcons name="attach-money" size={16} color="#FFF" />
                    <Text style={styles.detailText}>Rs. {order.amount}</Text>
                  </View>
                </View>

                <View style={styles.orderFooter}>
                  <Text style={styles.dateText}>{order.cutsomDate}</Text>
                  <Feather name="chevron-right" size={20} color="#2193b0" />
                </View>
              </LinearGradient>
            </TouchableOpacity>
          ))
        ) : (
          <View style={styles.emptyContainer}>
            <Feather name="package" size={50} color="#ccc" />
            <Text style={styles.emptyText}>No orders found</Text>
            <Text style={styles.emptySubtext}>Try adjusting your filters</Text>
          </View>
        )}
      </ScrollView>

      {/* Order Details Modal */}
      <Modal
        isVisible={isDetailModalVisible}
        animationIn="slideInUp"
        animationOut="slideOutDown"
        backdropTransitionOutTiming={0}
        onBackButtonPress={toggleDetailModal}
        onBackdropPress={toggleDetailModal}
        style={styles.modal}
      >
        <View style={styles.modalContainer}>
          {selectedOrder && (
            <>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Order Details</Text>
                <TouchableOpacity onPress={toggleDetailModal}>
                  <EvilIcons name="close" size={28} color="#555" />
                </TouchableOpacity>
              </View>

              <ScrollView style={styles.modalContent}>
                <View style={styles.detailCard}>
                  <Text style={styles.detailCardTitle}>
                    TRACKING #{selectedOrder.tracking_id}
                  </Text>
                  <View
                    style={[
                      styles.detailStatus,
                      { backgroundColor: getStatusColor(selectedOrder.status) },
                    ]}
                  >
                    <Text style={styles.detailStatusText}>
                      {getStatusText(selectedOrder.status)}
                    </Text>
                  </View>
                </View>

                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Customer Information</Text>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Name:</Text>
                    <Text style={styles.infoValue}>
                      {selectedOrder.cust_name}
                    </Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Phone:</Text>
                    <TouchableOpacity
                      onPress={() => {
                        let whatsappNumber = selectedOrder.cust_number;
                        if (whatsappNumber.startsWith("03")) {
                          whatsappNumber = "+92" + whatsappNumber.slice(1);
                        }
                        Linking.openURL(`https://wa.me/${whatsappNumber}`);
                      }}
                    >
                      <Text style={[styles.infoValue, { color: "#2193b0" }]}>
                        {selectedOrder.cust_number}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>

                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Delivery Information</Text>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Address:</Text>
                    <Text style={styles.infoValue}>
                      {selectedOrder.cust_address}
                    </Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>City:</Text>
                    <Text style={styles.infoValue}>
                      {selectedOrder.cust_city}
                    </Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Town:</Text>
                    <Text style={styles.infoValue}>
                      {selectedOrder.cust_town}
                    </Text>
                  </View>
                </View>

                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Order Information</Text>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Amount:</Text>
                    <Text style={styles.infoValue}>
                      Rs. {selectedOrder.amount}
                    </Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Date:</Text>
                    <Text style={styles.infoValue}>
                      {selectedOrder.cutsomDate}
                    </Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Feedback:</Text>
                    <Text style={styles.infoValue}>
                      {selectedOrder.feedback || "No feedback provided"}
                    </Text>
                  </View>
                </View>
              </ScrollView>
            </>
          )}
        </View>
      </Modal>

      <Toast />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F7FA",
  },
  scrollContainer: {
    paddingBottom: 20,
  },
  header: {
    padding: 20,
    paddingBottom: 10,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E0E6ED",
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "600",
    color: "#2D3748",
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#FFFFFF",
  },
  filterContainer: {
    padding: 15,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E0E6ED",
  },
  filterRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  pickerContainer: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 8,
    marginRight: 10,
    backgroundColor: "#F8FAFC",
  },
  picker: {
    height: Platform.OS === "ios" ? 120 : 50,
    color: "#2D3748",
  },
  dateButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 8,
    backgroundColor: "#F8FAFC",
  },
  dateButtonText: {
    marginLeft: 8,
    color: "#2193b0",
    fontWeight: "500",
  },
  clearButton: {
    alignSelf: "flex-end",
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  clearButtonText: {
    color: "#E53E3E",
    fontSize: 14,
    fontWeight: "500",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 50,
  },
  orderCard: {
    marginHorizontal: 15,
    marginVertical: 8,
    borderRadius: 12,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  orderHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#EDF2F7",
  },
  trackingId: {
    fontSize: 16,
    fontWeight: "600",
    color: "#2D3748",
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#FFFFFF",
    textTransform: "uppercase",
  },
  orderDetails: {
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },
  detailText: {
    marginLeft: 8,
    fontSize: 14,
    color: "#FFFFFF",
  },
  orderFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#EDF2F7",
  },
  dateText: {
    fontSize: 12,
    color: "#FFFFFF",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 40,
  },
  emptyText: {
    fontSize: 18,
    color: "#718096",
    marginTop: 16,
    fontWeight: "500",
  },
  emptySubtext: {
    fontSize: 14,
    color: "#A0AEC0",
    marginTop: 4,
  },
  modal: {
    margin: 0,
    justifyContent: "flex-end",
  },
  modalContainer: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: "85%",
    paddingBottom: 20,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: "#2D3748",
  },
  modalContent: {
    paddingHorizontal: 20,
  },
  detailCard: {
    backgroundColor: "#F8FAFC",
    borderRadius: 12,
    padding: 16,
    marginVertical: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  detailCardTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#4A5568",
  },
  detailStatus: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  detailStatusText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#4A5568",
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  infoLabel: {
    fontSize: 14,
    color: "#718096",
    flex: 1,
  },
  infoValue: {
    fontSize: 14,
    color: "#2D3748",
    flex: 2,
    textAlign: "right",
  },
});

export default Delivered;
