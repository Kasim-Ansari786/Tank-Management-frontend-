import axios from "axios";
import { toast } from "sonner";

const API_URL = "http://localhost:3000/api";

const getAuthHeaders = () => {
  const token = localStorage.getItem("auth_token");
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: token.startsWith("Bearer ") ? token : `Bearer ${token}` } : {}),
  };
};


const setAxiosAuthHeader = () => {
  const token = localStorage.getItem('auth_token');
  if (token) {
    axios.defaults.headers.common['Authorization'] = token.startsWith('Bearer ') ? token : `Bearer ${token}`;
  } else {
    delete axios.defaults.headers.common['Authorization'];
  }
};
setAxiosAuthHeader();

// Export helper so UI/auth code can update axios defaults after login/logout
export { setAxiosAuthHeader };

export const getUserIdFromToken = () => {
  const token = localStorage.getItem('auth_token');
  if (!token) return null;
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(window.atob(base64));
    return payload.user_id;
  } catch (e) {
    return null;
  }
};

const axiosInstance = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// 🔐 Automatically attach token to every request
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("auth_token") || localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = token.startsWith('Bearer ') ? token : `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// 🚫 Handle unauthorized globally
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      window.location.href = "/auth";
    }
    return Promise.reject(error);
  }
);

// Global response interceptor: clear expired/invalid tokens and redirect to auth
axios.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const data = error.response?.data;
    if ((status === 401 || status === 403) && data && typeof data.error === "string") {
      const msg = data.error.toLowerCase();
      if (msg.includes("token") || msg.includes("expired") || msg.includes("forbidden")) {
        localStorage.removeItem("auth_token");
        localStorage.removeItem("auth_user");
        toast.error(data.error || "Session expired. Please log in again.");
        const redirectTo = data.redirectTo || "/auth";
        setTimeout(() => {
          window.location.href = redirectTo;
        }, 700);
      }
    }

    return Promise.reject(error);
  }
);

export const registerUser = async (userData) => {
  try {
    const response = await axios.post(`${API_URL}/register`, userData, {
      headers: {
        "Content-Type": "application/json",
      },
    });

    return response.data;
  } catch (error) {
    console.error(
      "Registration API Error:",
      error.response?.data || error.message || error,
    );
    throw error;
  }
};

export const loginUser = async (credentials) => {
  try {
    const response = await axios.post(`${API_URL}/auth/login`, credentials, {
      headers: {
        "Content-Type": "application/json",
      },
    });
    return response.data;
  } catch (error) {
    console.error(
      "Login API Error:",
      error.response?.data || error.message || error,
    );
    throw error;
  }
};

//add the tank API call here
export const addTank = async (tankData) => {
  try {
    const response = await axios.post(`${API_URL}/tanks/add-tank`, tankData, {
      headers: getAuthHeaders(), 
    });
    return response.data?.tank ?? response.data;
  } catch (error) {
    console.error("Error adding tank:", error.response?.data || error.message);
    throw error;
  }
};

//fecth tanks API call here
export const fetchTanks = async () => {
  const token = localStorage.getItem("auth_token");
  const response = await axios.get(`${API_URL}/tanks/fetch`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data?.data ?? response.data;
};

//update tank API call here
export const updateTank = async (tankId, tankData) => {
  try {
    const response = await axios.put(`${API_URL}/tanks/${tankId}`, tankData, {
      headers: getAuthHeaders(),
    });
    return response.data?.tank ?? response.data;
  }
    catch (error) {
    console.error("Error updating tank:", error.response?.data || error.message);
    throw error;
  }
};

// delete tank
export const deleteTank = async (tankId) => {
  try {
    const response = await axios.delete(`${API_URL}/tanks/${tankId}`, {
      headers: getAuthHeaders(),
    });
    return response.data;
  } catch (error) {
    console.error("Error deleting tank:", error.response?.data || error.message);
    throw error;
  }
};

axios.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const data = error.response?.data;

    if ((status === 401 || status === 403) && data?.error) {
      const msg = data.error.toLowerCase();
      if (msg.includes("token") || msg.includes("expired") || msg.includes("forbidden")) {
        localStorage.removeItem("auth_token");
        localStorage.removeItem("auth_user");
        toast.error("Session expired. Please log in again.");
        setTimeout(() => { window.location.href = "/auth"; }, 700);
      }
    }
    return Promise.reject(error);
  }
);

// Tanker API Calls
export const addTankers = async (tankerData) => {
  const response = await axios.post(`${API_URL}/tankers/add-tank`, tankerData, {
    headers: getAuthHeaders(),
  });
  return response.data;
};

export const fetchTankers = async () => {
  const response = await axios.get(`${API_URL}/tankers/fetch`, {
    headers: getAuthHeaders(),
  });
  return response.data?.data ?? response.data;
};

export const updateTanker = async (tankerId, tankerData) => {
  const response = await axios.put(`${API_URL}/tankers/${tankerId}`, tankerData, {
    headers: getAuthHeaders(),
  });
  return response.data;
};

export const deleteTanker = async (tankerId) => {
  const response = await axios.delete(`${API_URL}/tankers/${tankerId}`, {
    headers: getAuthHeaders(),
  });
  return response.data;
};


export const createReceiver = async (receiverData) => {
  const response = await axiosInstance.post(`/receivers`, receiverData);
  return response.data;
};


// 2. Get All Active Receivers for a User
export const getReceivers = async (userId) => {
  const response = await axiosInstance.get(`/receivers/user/${userId}`);
  const rows = response.data?.data ?? response.data ?? [];
  return (Array.isArray(rows) ? rows : []).map(r => ({
    receiver_id: r.receiver_id ?? r.id ?? r._id,
    receiver_name: r.receiver_name ?? r.name ?? r.receiverName ?? '',
    contactNumber: r.contact_number ?? r.contactNumber ?? '',
    gate_no: r.gate_no ?? r.gateNo ?? '',
    location: r.location ?? r.address ?? r.location_name ?? '',
    employeeId: r.employee_id ?? r.employeeId ?? r.emp_id ?? r.empId ?? null,
    designation: r.designation ?? r.title ?? r.position ?? null,
    addedDate: r.added_date ?? r.addedDate ?? r.created_at ?? null,
    addedTime: r.added_time ?? r.addedTime ?? null,
  }));
};


//3. Update a Receiver
export const updateReceiver = async (receiverId, receiverData) => {
  const response = await axiosInstance.put(`/receivers/${receiverId}`, receiverData);
  return response.data;
};


 //4. Deactivate (Soft Delete) a Receiver 
export const deleteReceiver = async (receiverId) => {
  const response = await axiosInstance.patch(`/receivers/${receiverId}/deactivate`);
  return response.data;
};



export const createDriver = async (driverData) => {
  if (driverData?.photoFile) {
    const form = new FormData();
    form.append('name', driverData.name || '');
    form.append('contactNumber', driverData.contactNumber || '');
    form.append('licenseNumber', driverData.licenseNumber || '');
    form.append('trackNo', driverData.trackNo || '');
    form.append('aadharCardNo', driverData.aadharCardNo || '');
    if (driverData.added_date) form.append('added_date', driverData.added_date);
    if (driverData.user_id) form.append('user_id', driverData.user_id);
    if (driverData.vendor_name) form.append('vendor_name', driverData.vendor_name);
    form.append('profile_image', driverData.photoFile);

    const response = await axiosInstance.post(`/drivers`, form, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  }

  const response = await axiosInstance.post(`/drivers`, driverData);
  return response.data;
};

export const getDrivers = async (userId) => {
  const response = await axiosInstance.get(`/drivers/user/${userId}`);
  const data = response.data;
  const rows = Array.isArray(data) ? data : (data?.data ?? data?.rows ?? []);
  const normalized = rows.map((r) => ({
    id: r.driver_id ?? r.id ?? r._id,
    name: r.driver_name ?? r.name ?? "",
    contactNumber: r.contact_number ?? r.contactNumber ?? "",
    licenseNumber: r.license_number ?? r.licenseNumber ?? "",
    trackNo: r.truck_no ?? r.trackNo ?? "",
    aadharCardNo: r.aadhar_card_no ?? r.aadharCardNo ?? "",
    profile_image: r.profile_image ? (r.profile_image.startsWith('http') ? r.profile_image : `${API_URL}${r.profile_image}`) : null,
    vendor_name: r.vendor_name ?? r.vendorName ?? r.vendor ?? "",
    added_date: r.added_date ?? r.created_at ?? r.addedDate ?? null,
    createdAt: r.added_date ?? r.created_at ?? r.addedDate ?? null,
  }));

  return normalized;
};      

export const updateDriver = async (driverId, driverData) => {
  if (driverData?.photoFile) {
    const form = new FormData();
    if (driverData.name) form.append('name', driverData.name);
    if (driverData.contactNumber) form.append('contactNumber', driverData.contactNumber);
    if (driverData.licenseNumber) form.append('licenseNumber', driverData.licenseNumber);
    if (driverData.trackNo) form.append('trackNo', driverData.trackNo);
    if (driverData.aadharCardNo) form.append('aadharCardNo', driverData.aadharCardNo);
    if (driverData.added_date) form.append('added_date', driverData.added_date);
    if (driverData.vendor_name) form.append('vendor_name', driverData.vendor_name);
    form.append('profile_image', driverData.photoFile);

    const response = await axiosInstance.put(`/drivers/${driverId}`, form, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  }

  const response = await axiosInstance.put(`/drivers/${driverId}`, driverData);
  return response.data;
};


export const deleteDriver = async (driverId) => {   
    const response = await axiosInstance.delete(`/drivers/${driverId}`);
    return response.data;
};  


export const createDelivery = async (deliveryData) => {
  const response = await axiosInstance.post(`/deliveries`, deliveryData);
  return response.data;
}   

export const getDeliveriesByUser = async (userId) => {
  const response = await axiosInstance.get(`/deliveries/user/${userId}`);
  const rows = response.data?.data ?? response.data ?? [];
  return (Array.isArray(rows) ? rows : []).map(r => ({
    delivery_id: r.delivery_id ?? r.id ?? r.deliveryId,
    delivery_datetime: r.delivery_datetime ?? r.delivery_datetime ?? r.deliveryDate,
    delivery_date: (r.delivery_datetime ? new Date(r.delivery_datetime).toLocaleDateString() : (r.delivery_date || r.deliveryDate || '')),
    delivery_time: (r.delivery_datetime ? new Date(r.delivery_datetime).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }) : (r.delivery_time ? (new Date(`1970-01-01T${r.delivery_time}`).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })) : (r.deliveryTime ? (new Date(`1970-01-01T${r.deliveryTime}`).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })) : ''))),
    tank_name: r.tank_no ?? r.tank_name ?? r.tankName ?? r.tank_no,
    tank_id: r.tank_id ?? r.tankid ?? r.tankId ?? null,
    tanker_name: r.tanker_no ?? r.tanker_name ?? r.tankerName ?? r.tanker_no,
    tanker_id: r.tanker_id ?? r.tankerid ?? r.tankerId ?? null,
    tanker_vehicle_no: r.tanker_vehicle_no ?? r.tankerVehicleNo ?? r.vehicle_no ?? r.tanker_vehicle_no ?? null,
    driver_name: r.driver_name ?? r.driverName ?? r.driver_name,
    receiver_name: r.receiver_name ?? r.receiverName ?? r.receiver_name,
    gate_no: r.gate_no ?? r.gateNo ?? r.gate_no,
    building_wing: r.building_wing ?? r.buildingWing ?? r.building_wing,
    quantity: r.quantity ?? r.qty ?? 0
  }));
};

export const updateDelivery = async (deliveryId, deliveryData) => {
  const response = await axiosInstance.put(`/deliveries/${deliveryId}`, deliveryData);
  return response.data;
};

export const deactivateDelivery = async (deliveryId) => {
  const response = await axiosInstance.patch(`/deliveries/${deliveryId}/deactivate`);
  return response.data;
};

export const getActiveTanks = async (userId) => {
  const response = await axiosInstance.get(`/deliveries/tanks/${userId}`);
  const rows = response.data?.data ?? response.data ?? [];
  return (Array.isArray(rows) ? rows : []).map(r => ({
    tank_id: r.tank_id ?? r.tankid ?? r.id,
    tank_name: r.tank_no ?? r.tank_name ?? r.tankernumber ?? r.tanknumber ?? r.name
  }));
};

export const getActiveTankers = async (userId) => {
  const response = await axiosInstance.get(`/deliveries/tankers/${userId}`);
  const rows = response.data?.data ?? response.data ?? [];
  return (Array.isArray(rows) ? rows : []).map(r => ({
    tanker_id: r.tanker_id ?? r.tankerid ?? r.id,
    tanker_name: r.tanker_name ?? r.ownername ?? r.tankernumber ?? r.tanker_number ?? r.name
  }));
};  

// Daily Report API Call
export const getDailyTankReport = async (selectedDate) => {
  try {
    const userId = getUserIdFromToken();
    if (!userId) throw new Error('User not authenticated');
    let dateStr = '';
    if (selectedDate) {
      const d = new Date(selectedDate);
      dateStr = d.toISOString().slice(0, 10);
    }

    const url = `/reports/tank-summary/${userId}${dateStr ? `?date=${dateStr}` : ''}`;
    const response = await axiosInstance.get(url);
    const rows = response.data?.data ?? response.data ?? [];
    return (Array.isArray(rows) ? rows : []).map(r => ({
      id: r.id ?? r.tank_id ?? r.tankId,
      tankNumber: r.tankNumber ?? r.tank_no ?? r.tank_no,
      totalDelivered: Number(r.totalDelivered ?? r.totaldelivered ?? 0),
      deliveries: Number(r.deliveries ?? 0),
      drivers: (r.drivers || r.Drivers || '').toString().split(',').map(s => s.trim()).filter(Boolean)
    }));
  } catch (error) {
    const status = error.response?.status;
    const data = error.response?.data;
    if (status === 404 || (data && data.success === true && Array.isArray(data.data) && data.data.length === 0)) {
      return [];
    }
    console.error("Error fetching daily tank report:", error.response?.data || error.message);
    throw error;
  }
};


//driver performance report API call
export const getDriverPerformanceReport = async (userId) => {
  try {
    const uid = userId || getUserIdFromToken();
    if (!uid) throw new Error('User not authenticated');
    const response = await axiosInstance.get(`/driver-reports/${uid}`);
    const rows = response.data?.data ?? response.data ?? [];
    return (Array.isArray(rows) ? rows : []).map(r => ({
      id: r.driver_id ?? r.id ?? r.driverId,
      name: r.driver_name ?? r.name ?? r.driverName ?? 'Unknown',
      totalDeliveries: Number(r.total_deliveries ?? r.totalDeliveries ?? r.deliveries ?? 0),
      totalQuantity: Number(r.total_quantity ?? r.totalQuantity ?? r.total_delivered ?? r.totalDelivered ?? 0),
      tanksServed: Array.isArray(r.tanks_served) ? r.tanks_served : (r.tanks_served ? r.tanks_served.toString().split(',').map(s => s.trim()) : (r.tanks || []))
    }));
  } catch (error) {
    const status = error.response?.status;
    const data = error.response?.data;
    if (status === 404 || (data && data.success === true && Array.isArray(data.data) && data.data.length === 0)) {
      return [];
    }
    console.error("Error fetching driver performance report:", error.response?.data || error.message);
    throw error;
  }
};