// import {
//   StyleSheet,
//   Text,
//   View,
//   ScrollView,
//   TouchableOpacity,
//   TextInput,
//   RefreshControl,
//   Clipboard,
//   Linking,
//   Platform,
// } from "react-native";
// import React, { useEffect, useState } from "react";
// import axiosInstance from "../../utils/axiosInstance";
// import AsyncStorage from "@react-native-async-storage/async-storage";
// import Icon from "@expo/vector-icons/Feather";
// import Close from "@expo/vector-icons/EvilIcons";
// import { LinearGradient } from "expo-linear-gradient";
// import Modal from "react-native-modal";
// import { Picker } from "@react-native-picker/picker";
// import WelcomeCard from "@/components/WelcomeCard";
// import DateTimePicker from "@react-native-community/datetimepicker";
// import Ionicons from "@expo/vector-icons/Ionicons";
// import MaterialIcons from "@expo/vector-icons/MaterialIcons";
// import AntDesign from "@expo/vector-icons/AntDesign";
// import { io } from "socket.io-client";

// export default function Home() {
//   // States
//   const [orders, setOrders] = useState([]);
//   const [id, setId] = useState(null);
//   const [filteredOrders, setFilteredOrders] = useState([]);
//   const [statusFilter, setStatusFilter] = useState("");
//   const [isDetailModalVisible, setDetailModalVisible] = useState(false);
//   const [isStatusModalVisible, setStatusModalVisible] = useState(false);
//   const [selectedOrder, setSelectedOrder] = useState(null);
//   const [status, setStatus] = useState("");
//   const [feedback, setFeedback] = useState("");
//   const [searchTerm, setSearchTerm] = useState("");
//   const [dateFilter, setDateFilter] = useState("");
//   const [showDatePicker, setShowDatePicker] = useState(false);
//   const [refreshing, setRefreshing] = useState(false);

//   // Realtime Socket Work
//   useEffect(() => {
//     const initializeSocket = async () => {
//       const id = await AsyncStorage.getItem("id");

//       const socket = io(process.env.EXPO_PUBLIC_URL, {
//         query: { riderId: id },
//       });

//       socket.on("connect", () => {
//         console.log("Connected to socket server");
//       });

//       // Listen for orders status update
//       socket.on("orderUpdated", (data) => {
//         setOrders((prevOrders) =>
//           prevOrders.map((order) =>
//             order._id === data.orderId
//               ? { ...order, status: data.status }
//               : order
//           )
//         );
//       });

//       socket.emit("joinRoom", id);
//       socket.on("newOrder", (newOrder) => {
//         setOrders((prevOrders) => [...prevOrders, newOrder]);
//       });

//       // Listen for orders status add to process
//       socket.on("ordersStatusChanged", (data) => {
//         setOrders((prevOrders) => {
//           const updatedOrdersMap = new Map(
//             [...prevOrders, ...data.orders].map((order) => [order._id, order])
//           );
//           return Array.from(updatedOrdersMap.values());
//         });
//       });

//       // Listen for the 'orderDeleted' event from the server
//       socket.on("orderDeleted", (data) => {
//         console.log("Order deleted:", data);
//         setOrders((prevOrders) =>
//           prevOrders.filter((order) => order._id !== data.orderId)
//         );
//       });

//       return () => {
//         socket.off("connect");
//         socket.off("orderUpdated");
//         socket.off("newOrder");
//         socket.off("ordersStatusChanged");
//         socket.off("orderDeleted");
//         socket.disconnect();
//       };
//     };

//     initializeSocket();
//   }, []);

//   // Detail Modal Toggle Function
//   const toggleDetailModal = (order = null) => {
//     setSelectedOrder(order);
//     setDetailModalVisible(!isDetailModalVisible);
//   };

//   // Status Modal Function
//   const toggleStatusModal = (order = null) => {
//     setSelectedOrder(order);
//     setStatus(order?.status || "");
//     setStatusModalVisible(!isStatusModalVisible);
//   };

//   // Get Id from Async Storage Open
//   useEffect(() => {
//     const fetchId = async () => {
//       const storedId = await AsyncStorage.getItem("id");
//       if (storedId) {
//         setId(storedId);
//       }
//     };

//     fetchId();
//   }, []);

//   useEffect(() => {
//     if (id) {
//       getRidersOrder();
//     }
//   }, [id]);
//   // Get Id from Async Storage Close

//   // Filters Logic
//   useEffect(() => {
//     let tempOrders = orders.filter(
//       (order) =>
//         order.status !== "delivered" &&
//         order.status !== "complete" &&
//         order.status !== "Return_Receive" &&
//         order.status !== "pending"
//     );

//     if (statusFilter) {
//       tempOrders = tempOrders.filter((order) => order.status === statusFilter);
//     }

//     if (searchTerm) {
//       tempOrders = tempOrders.filter((order) => {
//         const trackingId = order.tracking_id
//           ? order.tracking_id.toString()
//           : "";
//         const custNumber = order.cust_number
//           ? order.cust_number.toString()
//           : "";
//         return (
//           trackingId.toLowerCase().includes(searchTerm.toLowerCase()) ||
//           custNumber.toLowerCase().includes(searchTerm.toLowerCase())
//         );
//       });
//     }

//     if (dateFilter) {
//       const selectedDate = new Date(dateFilter).toLocaleDateString("en-PK");
//       tempOrders = tempOrders.filter(
//         (order) => order.cutsomDate === selectedDate
//       );
//     }

//     setFilteredOrders(tempOrders);
//   }, [orders, statusFilter, searchTerm, dateFilter]);

//   // Date Handle Change Function
//   const handleDateChange = (event, selectedDate) => {
//     setShowDatePicker(false);
//     if (selectedDate) {
//       setDateFilter(selectedDate.toISOString().split("T")[0]);
//     }
//   };

//   // Riders Specific Orders Function
//   const getRidersOrder = async () => {
//     try {
//       const response = await axiosInstance.get(
//         `${process.env.EXPO_PUBLIC_RIDER_SPECIFIC}`
//       );
//       setOrders(response?.data?.data || []);
//     } catch (error) {
//       console.log("Error in Fetching Orders", error);
//     }
//   };

//   useEffect(() => {
//     getRidersOrder();
//   }, []);

//   // Status Update Function
//   const updateStatus = async (e) => {
//     e.preventDefault();
//     const updatedOrderData = { feedback, status };

//     try {
//       const response = await axiosInstance.put(
//         `/order/${selectedOrder._id}`,
//         updatedOrderData
//       );
//       if (response.data.success) {
//         setOrders((prevOrders) =>
//           prevOrders.map((order) =>
//             order._id === selectedOrder._id
//               ? { ...order, status, feedback }
//               : order
//           )
//         );
//         toggleStatusModal();
//       }
//     } catch (error) {
//       console.error("Error updating order:", error);
//       alert("Error updating order");
//     }
//   };

//   // Clear Filters
//   const clearFilter = () => {
//     setStatusFilter("");
//     setSearchTerm("");
//     setDateFilter("");
//   };

//   // Refreshing
//   const onRefresh = () => {
//     getRidersOrder();
//   };

//   return (
//     <>
//       <ScrollView
//         refreshControl={
//           <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
//         }
//       >
//         <WelcomeCard searchTerm={searchTerm} setSearchTerm={setSearchTerm} />
//         <View style={styles.container}>
//           <View>
//             {showDatePicker && (
//               <DateTimePicker
//                 value={dateFilter ? new Date(dateFilter) : new Date()}
//                 mode="date"
//                 display="default"
//                 onChange={handleDateChange}
//                 maximumDate={new Date()}
//                 style={{
//                   marginTop: 10,
//                   backgroundColor: "#f8f8f8",
//                   borderRadius: 10,
//                 }}
//               />
//             )}
//           </View>
// {/* Status Picker */}
// <View
//   style={{
//     flexDirection: "row",
//     alignItems: "center",
//     marginBottom: 10,
//     borderRadius: 10,
//     width: "100%",
//     backgroundColor: "#f8f8f8", // Add background color for consistency
//     paddingHorizontal: Platform.OS === 'ios' ? 0 : 8, // Different padding for iOS/Android
//     overflow: 'hidden', // Ensure rounded corners work
//   }}
// >
//   <View style={{ flex: 1 }}>
//     <Picker
//       selectedValue={statusFilter}
//       onValueChange={(value) => setStatusFilter(value)}
//       style={[
//         styles.statusPicker,
//         Platform.OS === 'android' && {
//           height: 50, // Slightly taller for better touch area
//           color: '#333', // Darker text for better visibility
//         },
//         Platform.OS === 'ios' && {
//           height: 120, // iOS needs more height
//           width: '100%',
//         }
//       ]}
//       dropdownIconColor="#203A43" // For Android dropdown icon
//       mode="dropdown" // Android specific
//     >
//       <Picker.Item label="Statuses" value="" />
//       <Picker.Item label="Pending" value="pending" />
//       <Picker.Item label="Hold" value="hold" />
//       <Picker.Item label="Canceled" value="canceled" />
//       <Picker.Item label="In Process" value="inprocess" />
//     </Picker>
//   </View>

//   <TouchableOpacity
//     onPress={() => setShowDatePicker(true)}
//     style={{
//       backgroundColor: "#203A43",
//       padding: 12,
//       borderRadius: 8,
//       marginLeft: 8,
//       justifyContent: 'center',
//       alignItems: 'center',
//       height: 45, // Match picker height
//     }}
//   >
//     <AntDesign name="calendar" size={16} color="white" />
//   </TouchableOpacity>

//   <TouchableOpacity
//     onPress={clearFilter}
//     style={[
//       styles.clearButton,
//       {
//         height: 45, // Match picker height
//         marginLeft: 8,
//       }
//     ]}
//   >
//     <Text style={{ color: "white" }}>Clear</Text>
//   </TouchableOpacity>
// </View>

//           {/* Fetch Orders */}
//           {filteredOrders.length > 0 ? (
//             filteredOrders.map((order) => {
//               const buttonStyle =
//                 order.status === "pending"
//                   ? styles.pendingButton
//                   : order.status === "canceled"
//                   ? styles.canceledButton
//                   : order.status === "return"
//                   ? styles.returnButton
//                   : order.status === "in process"
//                   ? styles.inProcessButton
//                   : order.status === "hold"
//                   ? styles.holdButton
//                   : styles.defaultButton;

//               return (
//                 <LinearGradient
//                   key={order._id}
//                   colors={["#2193b0", "#6dd5ed"]}
//                   start={{ x: 0, y: 0 }}
//                   end={{ x: 1, y: 0 }}
//                   style={styles.card}
//                 >
//                   <View style={styles.card}>
//                     <View
//                       style={{
//                         justifyContent: "space-between",
//                         alignItems: "center",
//                         flexDirection: "row",
//                         width: "100%",
//                         padding: 4,
//                         borderBottomWidth: 0.3,
//                         marginBottom: 10,
//                       }}
//                     >
//                       <View>
//                         <Text style={{ fontSize: 18 }}>
//                           Tracking # {order.tracking_id}
//                         </Text>
//                       </View>

//                       <View>
//                         <TouchableOpacity
//                           onPress={() => toggleDetailModal(order)}
//                         >
//                           <Icon name="info" size={18} color={"black"} />
//                         </TouchableOpacity>
//                       </View>
//                     </View>

//                     <Text style={styles.orderTitle}>
//                       <Ionicons name="person" size={16} />
//                       {" : "}
//                       {order.cust_name || "Customer Name"}
//                     </Text>

//                     <Text style={styles.orderDetail}>
//                       <Ionicons name="call" size={16} />
//                       {" : "}
//                       <Text
//                         style={{ color: "white" }}
//                         onPress={() => {
//                           let whatsappNumber = order.cust_number;

//                           if (whatsappNumber.startsWith("03")) {
//                             whatsappNumber = "+92" + whatsappNumber.slice(1);
//                           }

//                           Linking.openURL(`https://wa.me/${whatsappNumber}`);
//                         }}
//                         onLongPress={() => {
//                           Clipboard.setString(order.cust_number);
//                         }}
//                       >
//                         {order.cust_number}
//                       </Text>
//                     </Text>
//                     <Text style={styles.orderDetail}>
//                       <MaterialIcons name="attach-money" size={20} />
//                       {": "}
//                       {`Rs. ${order.amount}`}
//                     </Text>

//                     <View style={styles.statusContainer}>
//                       <Text style={styles.orderDetail}>Status:</Text>
//                       {order.status === "pending" ? (
//                         <TouchableOpacity>
//                           <Text style={[styles.statusButton, buttonStyle]}>
//                             {order.status}
//                           </Text>
//                         </TouchableOpacity>
//                       ) : (
//                         <TouchableOpacity
//                           onPress={() => toggleStatusModal(order)}
//                         >
//                           <Text style={[styles.statusButton, buttonStyle]}>
//                             {order.status}
//                           </Text>
//                         </TouchableOpacity>
//                       )}
//                     </View>
//                   </View>
//                 </LinearGradient>
//               );
//             })
//           ) : (
//             <Text>No orders found</Text>
//           )}
//           {/* Detail Modal */}
//           <Modal
//             isVisible={isDetailModalVisible}
//             animationIn={"bounceInUp"}
//             animationOut={"bounceOutDown"}
//             animationOutTiming={1000}
//             animationInTiming={1000}
//             onBackButtonPress={toggleDetailModal}
//             onBackdropPress={toggleDetailModal}
//           >
//             <View style={styles.modalContainer}>
//               <View style={styles.modalTableContent}>
//                 {selectedOrder && (
//                   <>
//                     <TouchableOpacity
//                       onPress={toggleDetailModal}
//                       style={[
//                         styles.closeButtonContainer,
//                         { alignSelf: "flex-end" },
//                       ]}
//                     >
//                       <Close name="close" size={30} color={"black"} />
//                     </TouchableOpacity>
//                     <Text style={styles.modalTableTitle}>Order Details</Text>

//                     {/* Table View */}
//                     <View style={styles.table}>
//                       <View style={styles.tableRow}>
//                         <Text style={styles.tableLabel}>Name:</Text>
//                         <Text style={styles.tableValue}>
//                           {selectedOrder.cust_name}
//                         </Text>
//                       </View>
//                       <View style={styles.tableRow}>
//                         <Text style={styles.tableLabel}>Contact #:</Text>
//                         <Text style={styles.tableValue}>
//                           {selectedOrder.cust_number}
//                         </Text>
//                       </View>
//                       <View style={styles.tableRow}>
//                         <Text style={styles.tableLabel}>Address:</Text>
//                         <Text style={styles.tableValue}>
//                           {selectedOrder.cust_address}
//                         </Text>
//                       </View>
//                       <View style={styles.tableRow}>
//                         <Text style={styles.tableLabel}>City:</Text>
//                         <Text style={styles.tableValue}>
//                           {selectedOrder.cust_city}
//                         </Text>
//                       </View>
//                       <View style={styles.tableRow}>
//                         <Text style={styles.tableLabel}>Town:</Text>
//                         <Text style={styles.tableValue}>
//                           {selectedOrder.cust_town}
//                         </Text>
//                       </View>
//                       <View style={styles.tableRow}>
//                         <Text style={styles.tableLabel}>Amount:</Text>
//                         <Text style={styles.tableValue}>
//                           {selectedOrder.amount}
//                         </Text>
//                       </View>
//                       <View style={styles.tableRow}>
//                         <Text style={styles.tableLabel}>Feedback:</Text>
//                         <Text style={styles.tableValue}>
//                           {!selectedOrder.feedback
//                             ? "No Feedback"
//                             : selectedOrder.feedback}
//                         </Text>
//                       </View>
//                       <View style={styles.tableRow}>
//                         <Text style={styles.tableLabel}>Date:</Text>
//                         <Text style={styles.tableValue}>
//                           {selectedOrder.cutsomDate}
//                         </Text>
//                       </View>
//                       <View style={styles.tableRow}>
//                         <Text style={styles.tableLabel}>Status:</Text>
//                         <Text style={styles.tableValue}>
//                           {selectedOrder.status}
//                         </Text>
//                       </View>
//                     </View>
//                   </>
//                 )}
//               </View>
//             </View>
//           </Modal>

//           {/* Status Update Modal */}
//           <Modal
//             isVisible={isStatusModalVisible}
//             animationIn={"bounceInUp"}
//             animationOut={"bounceOutDown"}
//             animationOutTiming={1000}
//             animationInTiming={1000}
//             onBackButtonPress={toggleStatusModal}
//             onBackdropPress={toggleStatusModal}
//           >
//             <View style={styles.modalContainer}>
//               <View style={styles.modalContent}>
//                 <Text style={styles.modalTitle}>Update Status</Text>
//                 <Picker
//                   selectedValue={status}
//                   style={styles.picker}
//                   onValueChange={(itemValue) => setStatus(itemValue)}
//                 >
//                   <Picker.Item label="Return" value="return" />
//                   <Picker.Item label="Delivered" value="delivered" />
//                   <Picker.Item label="Hold" value="hold" />
//                   <Picker.Item label="Canceled" value="canceled" />
//                 </Picker>
//                 {["return", "hold", "canceled"].includes(status) ? (
//                   <TextInput
//                     style={styles.feedbackInput}
//                     placeholder="Feedback"
//                     value={feedback}
//                     onChangeText={setFeedback}
//                     editable={true}
//                   />
//                 ) : (
//                   <TextInput
//                     style={[styles.feedbackInput, { display: "none" }]}
//                     placeholder="Feedback"
//                     value={feedback}
//                     onChangeText={setFeedback}
//                   />
//                 )}
//                 <TouchableOpacity
//                   onPress={updateStatus}
//                   style={styles.updateButtonContainer}
//                 >
//                   <Text style={styles.updateButton}>Update Now</Text>
//                 </TouchableOpacity>
//                 <TouchableOpacity
//                   onPress={toggleStatusModal}
//                   style={styles.closeButtonContainer}
//                 >
//                   <Text style={styles.closeButton}>
//                     <Close name="close" size={30} color={"black"} />
//                   </Text>
//                 </TouchableOpacity>
//               </View>
//             </View>
//           </Modal>
//         </View>
//       </ScrollView>
//     </>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     paddingHorizontal: 12,
//     paddingVertical: 8,
//     backgroundColor: "#FAF9F6",
//   },
// card: {
//   borderRadius: 12,
//   padding: 10,
//   marginVertical: 6,
// },
// orderTitle: { fontSize: 16, color: "white", fontWeight: "600" },
//   trackingTitle: {
//     fontSize: 18,

//     color: "white",
//   },

//   modalContainer: {
//     flex: 1,
//     justifyContent: "center",
//     alignItems: "center",
//     width: "100%",
//     height: "100%",
//   },
//   modalContent: {
//     backgroundColor: "#f8f9fa",
//     padding: 25,
//     borderRadius: 12,
//     width: "90%",
//     alignItems: "center",
//     shadowColor: "#000",
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.3,
//     shadowRadius: 8,
//     elevation: 5,
//   },
//   modalTitle: {
//     fontSize: 22,
//     fontWeight: "bold",
//     color: "#333",
//     marginBottom: 15,
//     textAlign: "center",
//   },
//   modalText: {
//     fontSize: 16,
//     color: "#555",
//     marginVertical: 6,
//     textAlign: "center",
//   },
//   picker: {
//     width: "100%",
//     marginVertical: 15,
//     paddingLeft: 10,
//     backgroundColor: "#e9ecef",
//   },
//   feedbackInput: {
//     width: "100%",
//     padding: 12,
//     backgroundColor: "#e9ecef",
//     borderRadius: 8,
//     marginTop: 10,
//     fontSize: 15,
//     color: "#333",
//   },
//   updateButtonContainer: {
//     backgroundColor: "#007bff",
//     paddingVertical: 10,
//     paddingHorizontal: 20,
//     borderRadius: 8,
//     marginTop: 15,
//   },
//   updateButton: {
//     fontSize: 16,
//     color: "white",
//     textAlign: "center",
//   },

//   closeButton: {
//     fontSize: 16,
//     color: "white",
//     textAlign: "center",
//   },

//   modalTableContent: {
//     width: "100%",
//     backgroundColor: "white",
//     padding: 20,
//     borderRadius: 10,
//     alignItems: "center",
//     shadowColor: "#000",
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.2,
//     shadowRadius: 4,
//     elevation: 5,
//   },
//   closeButtonContainer: {
//     position: "absolute",
//     top: 10,
//     right: 10,
//     padding: 5,
//   },
//   modalTableTitle: {
//     fontSize: 20,
//     fontWeight: "bold",
//     marginBottom: 20,
//     color: "#232526",
//   },
//   table: {
//     width: "100%",
//     borderTopWidth: 1,
//     borderColor: "black",
//     marginTop: 10,
//   },
//   tableRow: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     paddingVertical: 10,
//     paddingHorizontal: 5,
//     borderBottomWidth: 1,
//     borderColor: "black",
//   },
//   tableLabel: {
//     fontSize: 16,
//     fontWeight: "bold",
//     color: "#232526",
//     flex: 1,
//   },
//   tableValue: {
//     fontSize: 16,
//     color: "#232526",
//     flex: 1,
//     textAlign: "left",
//   },

//   pendingButton: {
//     backgroundColor: "#fbd100",
//     color: "black",
//     padding: 4,
//     borderRadius: 5,
//   },
//   canceledButton: {
//     backgroundColor: "#e53e3e",
//     color: "white",
//     padding: 4,
//     borderRadius: 5,
//   },
//   returnButton: {
//     backgroundColor: "#f97316",
//     color: "white",
//     padding: 4,
//     borderRadius: 5,
//   },
//   inProcessButton: {
//     backgroundColor: "#3b82f6",
//     color: "white",
//     padding: 4,
//     borderRadius: 5,
//   },
//   holdButton: {
//     backgroundColor: "#8b5cf6",
//     color: "white",
//     padding: 4,
//     borderRadius: 5,
//   },
//   defaultButton: {
//     backgroundColor: "#d1d5db",
//     color: "black",
//     padding: 4,
//     borderRadius: 5,
//   },

// statusContainer: {
//   flexDirection: "row",
//   alignItems: "center",
//   marginTop: 10,
// },
// orderDetail: {
//   fontSize: 14,
//   color: "#fff",
//   marginTop: 4,
// },
// statusButton: {
//   fontSize: 14,
//   paddingVertical: 5,
//   paddingHorizontal: 10,
//   borderRadius: 5,
//   textTransform: "capitalize",
// },

// statusPicker: {
//   flex: 1,
//   height: Platform.OS === 'ios' ? 120 : 50,
//   width: '100%',
//   borderRadius: 8,
//   backgroundColor: "#f8f8f8",
//   fontSize: 16,
//   color: "#555",
// },
// clearButton: {
//   backgroundColor: "#0575E6",
//   paddingVertical: 12,
//   paddingHorizontal: 14,
//   borderRadius: 8,
//   justifyContent: 'center',
//   alignItems: 'center',
// },
// });

import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  RefreshControl,
  Clipboard,
  Linking,
  Platform,
  ActivityIndicator,
} from "react-native";
import React, { useEffect, useState } from "react";
import axiosInstance from "../../utils/axiosInstance";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { LinearGradient } from "expo-linear-gradient";
import Modal from "react-native-modal";
import { Picker } from "@react-native-picker/picker";
import WelcomeCard from "@/components/WelcomeCard";
import DateTimePicker from "@react-native-community/datetimepicker";
import {
  AntDesign,
  Ionicons,
  MaterialIcons,
  Feather,
  EvilIcons,
} from "@expo/vector-icons";
import { io } from "socket.io-client";
import Toast from "react-native-toast-message";
import WhatsAppContact from "../../components/WhatsappContact";

export default function Home() {
  // States
  const [orders, setOrders] = useState([]);
  const [id, setId] = useState(null);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [isDetailModalVisible, setDetailModalVisible] = useState(false);
  const [isStatusModalVisible, setStatusModalVisible] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [status, setStatus] = useState("");
  const [feedback, setFeedback] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  // Realtime Socket Work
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
      socket.on("newOrder", (newOrder) => {
        setOrders((prevOrders) => [...prevOrders, newOrder]);
      });

      socket.on("ordersStatusChanged", (data) => {
        setOrders((prevOrders) => {
          const updatedOrdersMap = new Map(
            [...prevOrders, ...data.orders].map((order) => [order._id, order])
          );
          return Array.from(updatedOrdersMap.values());
        });
      });

      socket.on("orderDeleted", (data) => {
        console.log("Order deleted:", data);
        setOrders((prevOrders) =>
          prevOrders.filter((order) => order._id !== data.orderId)
        );
      });

      return () => {
        socket.off("connect");
        socket.off("orderUpdated");
        socket.off("newOrder");
        socket.off("ordersStatusChanged");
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

  const toggleStatusModal = (order = null) => {
    setSelectedOrder(order);
    setStatus(order?.status || "");
    setStatusModalVisible(!isStatusModalVisible);
  };

  useEffect(() => {
    const fetchId = async () => {
      const storedId = await AsyncStorage.getItem("id");
      if (storedId) {
        setId(storedId);
      }
    };
    fetchId();
  }, []);

  useEffect(() => {
    if (id) {
      getRidersOrder();
    }
  }, [id]);

  // Filters Logic
  useEffect(() => {
    let tempOrders = orders.filter(
      (order) =>
        order.status !== "delivered" &&
        order.status !== "complete" &&
        order.status !== "Return_Receive" &&
        order.status !== "pending"
    );

    if (statusFilter) {
      tempOrders = tempOrders.filter((order) => order.status === statusFilter);
    }

    if (searchTerm) {
      tempOrders = tempOrders.filter((order) => {
        const trackingId = order.tracking_id
          ? order.tracking_id.toString()
          : "";
        const custNumber = order.cust_number
          ? order.cust_number.toString()
          : "";
        return (
          trackingId.toLowerCase().includes(searchTerm.toLowerCase()) ||
          custNumber.toLowerCase().includes(searchTerm.toLowerCase())
        );
      });
    }

    if (dateFilter) {
      const selectedDate = new Date(dateFilter).toLocaleDateString("en-PK");
      tempOrders = tempOrders.filter(
        (order) => order.cutsomDate === selectedDate
      );
    }

    setFilteredOrders(tempOrders);
  }, [orders, statusFilter, searchTerm, dateFilter]);

  const handleDateChange = (event, selectedDate) => {
    setShowDatePicker(false);
    if (selectedDate) {
      setDateFilter(selectedDate.toISOString().split("T")[0]);
    }
  };

  const getRidersOrder = async () => {
    try {
      setRefreshing(true);
      setLoading(true);
      const response = await axiosInstance.get(
        `${process.env.EXPO_PUBLIC_RIDER_SPECIFIC}`
      );
      setOrders(response?.data?.data || []);
    } catch (error) {
      console.log("Error in Fetching Orders", error);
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

  const updateStatus = async (e) => {
    e.preventDefault();
    const updatedOrderData = { feedback, status };

    try {
      const response = await axiosInstance.put(
        `/order/${selectedOrder._id}`,
        updatedOrderData
      );
      if (response.data.success) {
        setOrders((prevOrders) =>
          prevOrders.map((order) =>
            order._id === selectedOrder._id
              ? { ...order, status, feedback }
              : order
          )
        );
        toggleStatusModal();
        Toast.show({
          type: "success",
          text1: "Success",
          text2: "Order status updated",
        });
      }
    } catch (error) {
      console.error("Error updating order:", error);
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "Failed to update order status",
      });
    }
  };

  const clearFilter = () => {
    setStatusFilter("");
    setSearchTerm("");
    setDateFilter("");
  };

  const onRefresh = () => {
    getRidersOrder();
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "inprocess":
        return "#3b82f6"; // Blue
      case "hold":
        return "#8b5cf6"; // Purple
      case "canceled":
        return "#ef4444"; // Red
      case "return":
        return "#f97316"; // Orange
      default:
        return "#9ca3af"; // Gray
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case "inprocess":
        return "In Process";
      case "hold":
        return "On Hold";
      case "canceled":
        return "Canceled";
      case "return":
        return "Return";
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
        <WelcomeCard searchTerm={searchTerm} setSearchTerm={setSearchTerm} />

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
                <Picker.Item label="In Process" value="inprocess" />
                <Picker.Item label="On Hold" value="hold" />
                <Picker.Item label="Canceled" value="canceled" />
                <Picker.Item label="Return" value="return" />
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

                {/* <View style={styles.orderDetails}>
                  <View style={styles.detailRow}>
                    <Ionicons name="person-outline" size={16} color="#555" />
                    <Text style={styles.detailText}>
                      {order.cust_name || "Customer Name"}
                    </Text>
                  </View>

                  <View style={styles.detailRow}>
                    <Ionicons name="call-outline" size={16} color="#555" />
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
                    <MaterialIcons name="attach-money" size={16} color="#555" />
                    <Text style={styles.detailText}>Rs. {order.amount}</Text>
                  </View>
                </View> */}

                {/* In your order card component */}
                <View style={styles.orderDetails}>
                  <View style={styles.detailRow}>
                    <Ionicons name="person-outline" size={16} color="#555" />
                    <Text style={styles.detailText}>
                      {order.cust_name || "Customer Name"}
                    </Text>
                  </View>

                  {/* Replace your existing contact row with this */}
                  <WhatsAppContact order={order} />

                  <View style={styles.detailRow}>
                    <Ionicons name="location-outline" size={16} color="#555" />
                    <Text style={styles.detailText}>{order.cust_town}</Text>
                  </View>

                  <View style={styles.detailRow}>
                    <MaterialIcons name="attach-money" size={16} color="#555" />
                    <Text style={styles.detailText}>Rs. {order.amount}</Text>
                  </View>
                </View>

                <View style={styles.orderFooter}>
                  <Text style={styles.dateText}>{order.cutsomDate}</Text>
                  <TouchableOpacity
                    onPress={() => toggleStatusModal(order)}
                    style={styles.statusUpdateButton}
                  >
                    <Text style={styles.statusUpdateButtonText}>
                      Update Status
                    </Text>
                  </TouchableOpacity>
                </View>
              </LinearGradient>
            </TouchableOpacity>
          ))
        ) : (
          <View style={styles.emptyContainer}>
            <Feather name="package" size={50} color="#ccc" />
            <Text style={styles.emptyText}>No active orders found</Text>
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

      {/* Status Update Modal */}
      <Modal
        isVisible={isStatusModalVisible}
        animationIn="slideInUp"
        animationOut="slideOutDown"
        backdropTransitionOutTiming={0}
        onBackButtonPress={toggleStatusModal}
        onBackdropPress={toggleStatusModal}
        style={styles.modal}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Update Order Status</Text>
            <TouchableOpacity onPress={toggleStatusModal}>
              <EvilIcons name="close" size={28} color="#555" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={status}
                onValueChange={(itemValue) => setStatus(itemValue)}
                style={styles.picker}
              >
                <Picker.Item label="Select Status" value="" />
                <Picker.Item label="In Process" value="inprocess" />
                <Picker.Item label="On Hold" value="hold" />
                <Picker.Item label="Canceled" value="canceled" />
                <Picker.Item label="Return" value="return" />
              </Picker>
            </View>

            {(status === "hold" ||
              status === "canceled" ||
              status === "return") && (
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Feedback/Reason</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter feedback or reason"
                  value={feedback}
                  onChangeText={setFeedback}
                  multiline
                  numberOfLines={3}
                />
              </View>
            )}

            <TouchableOpacity
              onPress={updateStatus}
              style={styles.primaryButton}
              disabled={!status}
            >
              <Text style={styles.primaryButtonText}>Update Status</Text>
            </TouchableOpacity>
          </ScrollView>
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
  statusUpdateButton: {
    backgroundColor: "#2193b0",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  statusUpdateButtonText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "500",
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
  inputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    color: "#4A5568",
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    color: "#2D3748",
    backgroundColor: "#F8FAFC",
    minHeight: 100,
    textAlignVertical: "top",
  },
  primaryButton: {
    backgroundColor: "#2193b0",
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 10,
    opacity: 1,
  },
  primaryButtonDisabled: {
    opacity: 0.5,
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
});
