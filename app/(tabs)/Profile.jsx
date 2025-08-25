// import {
//   StyleSheet,
//   Text,
//   View,
//   TouchableOpacity,
//   ScrollView,
//   RefreshControl,
//   Image,
//   ActivityIndicator,
// } from "react-native";
// import React, { useEffect, useState } from "react";
// import AsyncStorage from "@react-native-async-storage/async-storage";
// import { useRouter } from "expo-router";
// import axiosInstance from "../../utils/axiosInstance";
// import { LinearGradient } from "expo-linear-gradient";
// import Modal from "react-native-modal";

// export default function Profile() {
//   const route = useRouter();
//   const [rider, setRider] = useState(null);
//   const [id, setId] = useState(null);
//   const [refreshing, setRefreshing] = useState(false);
//   const [modalVisible, setModalVisible] = useState(false);

//   // Get Rider Id
//   useEffect(() => {
//     const fetchId = async () => {
//       const storedId = await AsyncStorage.getItem("id");
//       setId(storedId);
//     };
//     fetchId();
//   }, []);

//   useEffect(() => {
//     if (id) {
//       getRiderDetails();
//     }
//   }, [id]);

//   // Rider Details Funtion
//   const getRiderDetails = async () => {
//     try {
//       const RIDER_DETAILS = `${process.env.EXPO_PUBLIC_PROFILE_URL}${id}`;
//       const response = await axiosInstance.get(RIDER_DETAILS);
//       setRider(response?.data?.data);
//     } catch (error) {
//       console.log("Error in fetching Rider Details", error);
//     }
//   };

//   // Logout Funtion
//   const handleLogout = async () => {
//     try {
//       await AsyncStorage.removeItem("token");
//       await AsyncStorage.removeItem("id");
//       route.push("RiderLogin"); // Navigate back to login screen after logout
//     } catch (error) {
//       console.log("Error in logout", error);
//     }
//   };

//   // Swipe Refresh Funtion
//   const onRefresh = () => {
//     getRiderDetails();
//   };

//   // Toggle modal visibility
//   const openModal = () => {
//     setModalVisible(true);
//   };

//   const closeModal = () => {
//     setModalVisible(false);
//   };

//   return (
//     <>
//       <ScrollView
//         refreshControl={
//           <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
//         }
//       >
//         <View style={styles.container}>
//           {rider ? (
//             <>
//               <LinearGradient
//                 colors={["#16222A", "#3A6073"]}
//                 start={{ x: 0, y: 0 }}
//                 end={{ x: 0, y: 1 }}
//                 style={styles.profileGradient}
//               >
//                 <View style={styles.profileHeader}>
//                   {rider?.image?.url && (
//                     <TouchableOpacity onPress={openModal}>
//                       <Image
//                         source={{ uri: rider.image.url }}
//                         style={styles.profileImage}
//                       />
//                     </TouchableOpacity>
//                   )}
//                   <Text style={styles.name}>{rider.name}</Text>
//                 </View>
//               </LinearGradient>

//               <View style={styles.infoContainer}>
//                 {/* Account Info Section */}
//                 <LinearGradient
//                   colors={["#0F2027", "#2C5364"]}
//                   start={{ x: 0, y: 0 }}
//                   end={{ x: 1, y: 0 }}
//                   style={styles.card}
//                 >
//                   <View>
//                     <Text style={styles.cardTitle}>Account Info</Text>
//                     <View style={styles.cardContent}>
//                       <Text style={styles.infoText}>
//                         <Text style={styles.label}>Role: </Text>
//                         {rider.role === 1 ? "Admin" : "Rider"}
//                       </Text>
//                       <Text style={styles.infoText}>
//                         <Text style={styles.label}>Balance: </Text>
//                         {rider.remaining_balance}
//                       </Text>
//                     </View>
//                   </View>
//                 </LinearGradient>

//                 {/* Contact Details Section */}
//                 <LinearGradient
//                   colors={["#0F2027", "#2C5364"]}
//                   start={{ x: 0, y: 0 }}
//                   end={{ x: 1, y: 0 }}
//                   style={styles.card}
//                 >
//                   <View>
//                     <Text style={styles.cardTitle}>Contact Details</Text>
//                     <View style={styles.cardContent}>
//                       <Text style={styles.infoText}>
//                         <Text style={styles.label}>Email: </Text>
//                         {rider.email}
//                       </Text>
//                       <Text style={styles.infoText}>
//                         <Text style={styles.label}>Location: </Text>
//                         {rider.location}
//                       </Text>
//                     </View>
//                   </View>
//                 </LinearGradient>

//                 {/* Logout Button */}
//                 <TouchableOpacity
//                   style={styles.logoutButton}
//                   onPress={handleLogout}
//                 >
//                   <Text style={styles.logoutButtonText}>Logout</Text>
//                 </TouchableOpacity>
//               </View>
//             </>
//           ) : (
//             <View>
//               <ActivityIndicator size="large" color="2193b0" />
//             </View>
//           )}
//         </View>
//       </ScrollView>

//       {/* Modal for Enlarged Profile Image */}
//       <Modal
//         isVisible={modalVisible}
//         animationIn={"zoomIn"}
//         animationOut={"zoomOut"}
//         animationOutTiming={500}
//         animationInTiming={500}
//         onBackdropPress={closeModal}
//       >
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalContent}>
//             {/* Check if image exists before rendering */}
//             {rider?.image?.url && (
//               <TouchableOpacity onPress={closeModal}>
//                 <Image
//                   source={{ uri: rider.image.url }}
//                   style={styles.enlargedImage}
//                 />
//               </TouchableOpacity>
//             )}
//           </View>
//         </View>
//       </Modal>
//     </>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: "#f5f7fa",
//   },
//   profileHeader: {
//     alignItems: "center",
//     marginBottom: 30,
//     marginTop: 40,
//     padding: 18,
//   },
//   profileGradient: {
//     borderBottomLeftRadius: 50,
//     borderBottomRightRadius: 50,
//   },
//   profileImage: {
//     width: 150,
//     height: 150,
//     borderRadius: 100,
//     marginBottom: 10,
//     borderWidth: 3,
//     borderColor: "rgba(255, 255, 255, 0.3)",
//   },
//   name: {
//     fontSize: 26,
//     fontWeight: "bold",
//     color: "white",
//   },
//   infoContainer: {
//     flex: 1,
//     marginTop: 8,
//     paddingHorizontal: 10,
//   },
//   card: {
//     borderRadius: 15,
//     padding: 18,
//     marginVertical: 8,
//     shadowColor: "#000",
//     shadowOffset: { width: 0, height: 4 },
//     shadowOpacity: 0.3,
//     shadowRadius: 6,
//     elevation: 8,
//   },
//   cardTitle: {
//     fontSize: 20,
//     fontWeight: "700",
//     color: "#fff",
//     marginBottom: 10,
//     textAlign: "center",
//     textTransform: "uppercase",
//   },
//   cardContent: {
//     paddingLeft: 8,
//     borderTopWidth: 1,
//     borderTopColor: "rgba(255, 255, 255, 0.3)",
//     paddingTop: 10,
//     marginTop: 10,
//   },
//   infoText: {
//     fontSize: 17,
//     color: "#e0e0e0",
//     marginBottom: 6,
//   },
//   label: {
//     fontWeight: "bold",
//     color: "#fff",
//   },
//   loadingText: {
//     fontSize: 18,
//     color: "#7d3c98",
//     textAlign: "center",
//     marginTop: 20,
//   },
//   logoutButton: {
//     backgroundColor: "#6f0000",
//     padding: 12,
//     borderRadius: 10,
//     alignItems: "center",
//     marginTop: 20,
//   },
//   logoutButtonText: {
//     color: "#fff",
//     fontSize: 18,
//     fontWeight: "bold",
//   },
//   modalOverlay: {
//     flex: 1,
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   modalContent: {
//     alignItems: "center",
//     justifyContent: "center",
//   },
//   enlargedImage: {
//     width: 300,
//     height: 300,
//     borderRadius: 20,
//   },
// });



import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  RefreshControl,
  Image,
  ActivityIndicator,
} from "react-native";
import React, { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import axiosInstance from "../../utils/axiosInstance";
import { LinearGradient } from "expo-linear-gradient";
import Modal from "react-native-modal";
import { Ionicons, MaterialIcons, Feather } from "@expo/vector-icons";

export default function Profile() {
  const route = useRouter();
  const [rider, setRider] = useState(null);
  const [id, setId] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [loading, setLoading] = useState(true);

  // Get Rider Id
  useEffect(() => {
    const fetchId = async () => {
      const storedId = await AsyncStorage.getItem("id");
      setId(storedId);
    };
    fetchId();
  }, []);

  useEffect(() => {
    if (id) {
      getRiderDetails();
    }
  }, [id]);

  // Rider Details Function
  const getRiderDetails = async () => {
    try {
      setRefreshing(true);
      setLoading(true);
      const RIDER_DETAILS = `${process.env.EXPO_PUBLIC_PROFILE_URL}${id}`;
      const response = await axiosInstance.get(RIDER_DETAILS);
      setRider(response?.data?.data);
    } catch (error) {
      console.log("Error in fetching Rider Details", error);
    } finally {
      setRefreshing(false);
      setLoading(false);
    }
  };

  // Logout Function
  const handleLogout = async () => {
    try {
      await AsyncStorage.removeItem("token");
      await AsyncStorage.removeItem("id");
      route.push("RiderLogin");
    } catch (error) {
      console.log("Error in logout", error);
    }
  };

  // Swipe Refresh Function
  const onRefresh = () => {
    getRiderDetails();
  };

  // Toggle modal visibility
  const openModal = () => {
    setModalVisible(true);
  };

  const closeModal = () => {
    setModalVisible(false);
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
        {/* Header Section */}
        <LinearGradient
          colors={["#2193b0", "#6dd5ed"]}
          style={styles.header}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
        >
          <View style={styles.profileHeader}>
            <TouchableOpacity onPress={openModal} style={styles.imageContainer}>
              {rider?.image?.url ? (
                <Image
                  source={{ uri: rider.image.url }}
                  style={styles.profileImage}
                />
              ) : (
                <View style={styles.placeholderImage}>
                  <Ionicons name="person" size={40} color="#fff" />
                </View>
              )}
              <View style={styles.editIcon}>
                <Feather name="edit-3" size={14} color="#2193b0" />
              </View>
            </TouchableOpacity>
            <Text style={styles.name}>{rider?.name || "Rider Name"}</Text>
            <Text style={styles.role}>
              {rider?.role === 1 ? "Admin" : "Delivery Rider"}
            </Text>
          </View>
        </LinearGradient>

        {/* Content Section */}
        <View style={styles.content}>
          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#2193b0" />
            </View>
          ) : rider ? (
            <>
              {/* Account Info Card */}
              <View style={styles.card}>
                <View style={styles.cardHeader}>
                  <Ionicons name="wallet-outline" size={20} color="#2193b0" />
                  <Text style={styles.cardTitle}>Account Information</Text>
                </View>
                <View style={styles.cardContent}>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Balance</Text>
                    <Text style={styles.infoValue}>
                      Rs. {rider.remaining_balance || "0.00"}
                    </Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Status</Text>
                    <View style={styles.statusBadge}>
                      <Text style={styles.statusText}>Active</Text>
                    </View>
                  </View>
                </View>
              </View>

              {/* Contact Info Card */}
              <View style={styles.card}>
                <View style={styles.cardHeader}>
                  <Ionicons name="person-outline" size={20} color="#2193b0" />
                  <Text style={styles.cardTitle}>Contact Details</Text>
                </View>
                <View style={styles.cardContent}>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Email</Text>
                    <Text style={styles.infoValue}>{rider.email}</Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Location</Text>
                    <Text style={styles.infoValue}>{rider.location || "Not specified"}</Text>
                  </View>
                </View>
              </View>

              {/* Stats Card */}
              {/* <View style={styles.card}>
                <View style={styles.cardHeader}>
                  <Ionicons name="stats-chart-outline" size={20} color="#2193b0" />
                  <Text style={styles.cardTitle}>Performance</Text>
                </View>
                <View style={styles.statsContainer}>
                  <View style={styles.statItem}>
                    <Text style={styles.statNumber}>24</Text>
                    <Text style={styles.statLabel}>Delivered</Text>
                  </View>
                  <View style={styles.statDivider} />
                  <View style={styles.statItem}>
                    <Text style={styles.statNumber}>3</Text>
                    <Text style={styles.statLabel}>Pending</Text>
                  </View>
                  <View style={styles.statDivider} />
                  <View style={styles.statItem}>
                    <Text style={styles.statNumber}>97%</Text>
                    <Text style={styles.statLabel}>Rate</Text>
                  </View>
                </View>
              </View> */}

              {/* Logout Button */}
              <TouchableOpacity
                style={styles.logoutButton}
                onPress={handleLogout}
              >
                <Ionicons name="log-out-outline" size={20} color="#fff" />
                <Text style={styles.logoutButtonText}>Logout</Text>
              </TouchableOpacity>
            </>
          ) : (
            <View style={styles.errorContainer}>
              <Ionicons name="alert-circle-outline" size={50} color="#ccc" />
              <Text style={styles.errorText}>Failed to load profile</Text>
              <Text style={styles.errorSubtext}>Pull down to refresh</Text>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Modal for Enlarged Profile Image */}
      <Modal
        isVisible={modalVisible}
        animationIn="zoomIn"
        animationOut="zoomOut"
        backdropTransitionOutTiming={0}
        onBackButtonPress={closeModal}
        onBackdropPress={closeModal}
        style={styles.modal}
      >
        <View style={styles.modalContainer}>
          <TouchableOpacity style={styles.closeButton} onPress={closeModal}>
            <Ionicons name="close" size={28} color="#fff" />
          </TouchableOpacity>
          {rider?.image?.url ? (
            <Image
              source={{ uri: rider.image.url }}
              style={styles.enlargedImage}
              resizeMode="contain"
            />
          ) : (
            <View style={styles.placeholderImageLarge}>
              <Ionicons name="person" size={80} color="#ccc" />
            </View>
          )}
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F7FA",
  },
  scrollContainer: {
    flexGrow: 1,
  },
  header: {
    padding: 20,
    paddingTop: 50,
    paddingBottom: 30,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  profileHeader: {
    alignItems: "center",
  },
  imageContainer: {
    position: "relative",
    marginBottom: 15,
  },
  profileImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 3,
    borderColor: "rgba(255, 255, 255, 0.5)",
  },
  placeholderImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: "rgba(255, 255, 255, 0.5)",
  },
  editIcon: {
    position: "absolute",
    bottom: 5,
    right: 5,
    backgroundColor: "#fff",
    borderRadius: 12,
    width: 24,
    height: 24,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  name: {
    fontSize: 24,
    fontWeight: "600",
    color: "#fff",
    marginBottom: 5,
  },
  role: {
    fontSize: 16,
    color: "rgba(255, 255, 255, 0.8)",
  },
  content: {
    flex: 1,
    padding: 15,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 50,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    marginBottom: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#EDF2F7",
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#2D3748",
    marginLeft: 10,
  },
  cardContent: {
    // Content styles
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  infoLabel: {
    fontSize: 14,
    color: "#718096",
  },
  infoValue: {
    fontSize: 14,
    color: "#2D3748",
    fontWeight: "500",
  },
  statusBadge: {
    backgroundColor: "#C6F6D5",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    color: "#2F855A",
    fontWeight: "600",
  },
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
  },
  statItem: {
    alignItems: "center",
  },
  statNumber: {
    fontSize: 20,
    fontWeight: "700",
    color: "#2193b0",
    marginBottom: 5,
  },
  statLabel: {
    fontSize: 12,
    color: "#718096",
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: "#E2E8F0",
  },
  logoutButton: {
    backgroundColor: "#E53E3E",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    padding: 15,
    borderRadius: 10,
    marginTop: 10,
    marginBottom: 30,
  },
  logoutButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
    marginLeft: 10,
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 40,
  },
  errorText: {
    fontSize: 18,
    color: "#718096",
    marginTop: 16,
    fontWeight: "500",
  },
  errorSubtext: {
    fontSize: 14,
    color: "#A0AEC0",
    marginTop: 4,
  },
  modal: {
    margin: 0,
    justifyContent: "center",
    alignItems: "center",
  },
  modalContainer: {
    backgroundColor: "rgba(0, 0, 0, 0.8)",
    borderRadius: 20,
    padding: 20,
    alignItems: "center",
    justifyContent: "center",
    width: "90%",
    height: "60%",
  },
  closeButton: {
    position: "absolute",
    top: 10,
    right: 10,
    zIndex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    borderRadius: 20,
    padding: 5,
  },
  enlargedImage: {
    width: "100%",
    height: "100%",
    borderRadius: 10,
  },
  placeholderImageLarge: {
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    justifyContent: "center",
    alignItems: "center",
  },
});