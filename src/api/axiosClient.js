import axios from 'axios';
import { toast } from 'react-toastify';

//export const API_BASE_URL = "http://192.168.100.160:8000"; 
// export const API_BASE_URL = "http://10.18.15.179:8000"; 
export const API_BASE_URL = "http://127.0.0.1:8000";
const axiosClient = axios.create({

  baseURL: `${API_BASE_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});


axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('ACCESS_TOKEN');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    try {
      const { response } = error;

      if (response && response.status === 401) {
        localStorage.removeItem('ACCESS_TOKEN');
        localStorage.removeItem('USER_INFO');
        // Có thể dùng window.location.href = '/login'
      }

      if (response && response.status === 403) {
        try {
          toast.error(
            'Ní không có quyền truy cập tính năng này. Vui lòng liên hệ quản trị viên.'
          );
        } catch {
          console.warn('Toast error: Quyền truy cập bị từ chối.');
        }
      }
    } catch (err) {
      console.error("Axios Interceptor Error:", err);
    }

    throw error;
  }
);

export default axiosClient;