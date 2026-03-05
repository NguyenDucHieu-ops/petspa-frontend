import Echo from 'laravel-echo';
import Pusher from 'pusher-js';

import { API_BASE_URL } from './api/axiosClient'; 

window.Pusher = Pusher;

const echo = new Echo({
    broadcaster: 'pusher',
    key: '92e371e1871ba4f84b9c', // Key từ .env
    cluster: 'ap1',             // Cluster từ .env
    encrypted: true,
    forceTLS: true,
    
    // Kết quả sẽ là: http://192.168.100.160:8000/api/broadcasting/auth
    authEndpoint: `${API_BASE_URL}/api/broadcasting/auth`,
    
    auth: {
        headers: {
            Authorization: `Bearer ${localStorage.getItem('ACCESS_TOKEN')}`,
            Accept: 'application/json',
        },
    },
});

export default echo;