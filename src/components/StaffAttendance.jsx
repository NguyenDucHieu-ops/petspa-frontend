import React, { useState, useEffect, useRef, useCallback } from 'react';
import axiosClient from '../api/axiosClient.js';
import { Power, Timer } from 'lucide-react';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export default function StaffAttendance() {
  const [attendanceStatus, setAttendanceStatus] = useState('loading');
  const [timeElapsed, setTimeElapsed] = useState(0);
  const timerRef = useRef(null);

  // --- HÀM LOAD STATUS ---
  const loadStatus = useCallback(async () => {
    const token = localStorage.getItem('ACCESS_TOKEN');

    if (!token) {
      setAttendanceStatus('checked_out');
      setTimeElapsed(0);
      return;
    }

    try {
      setAttendanceStatus('loading');
      const { data } = await axiosClient.get('/staff/attendance/status');

      if (data.status === 'checked_in' && data.check_in_time) {
        const checkInDate = new Date(data.check_in_time);
        setAttendanceStatus('checked_in');

        if (!isNaN(checkInDate.getTime())) {
          setTimeElapsed(Math.floor((Date.now() - checkInDate.getTime()) / 1000));
        } else {
          console.error("Dữ liệu check_in_time không hợp lệ:", data.check_in_time);
          setAttendanceStatus('error');
        }
      } else {
        setAttendanceStatus('checked_out');
        setTimeElapsed(0);
      }
    } catch (error) {
      console.error("Lỗi khi lấy trạng thái:", error.response || error.message);

      if (error.response?.status === 401) {
        setAttendanceStatus('checked_out');
      } else {
        setAttendanceStatus('error');
      }
    }
  }, []);

  // --- Gọi hàm khi component mount ---
useEffect(() => {
loadStatus();
// eslint-disable-next-line react-hooks/exhaustive-deps
}, []); // ⭐ Thay thế [loadStatus] bằng []
  // --- TIMER ĐẾM GIỜ KHI CHECK-IN ---
  useEffect(() => {
    if (attendanceStatus === 'checked_in') {
      timerRef.current = setInterval(() => setTimeElapsed(prev => prev + 1), 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [attendanceStatus]);

  // --- FORMAT THỜI GIAN ---
  const formatTime = (totalSeconds) => {
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // --- CHECK-IN ---
  const handleCheckIn = async () => {
    try {
      await axiosClient.post('/staff/check-in');
      toast.success("Check-in thành công!");
      loadStatus();
    } catch (error) {
      toast.error(error.response?.data?.message || "Lỗi Check-in.");
    }
  };

  // --- CHECK-OUT ---
  const handleCheckOut = async () => {
    if (!window.confirm("Bạn chắc chắn muốn Check-out chứ?")) return;
    try {
      const res = await axiosClient.post('/staff/check-out');
      toast.success(res.data.message || "Check-out thành công!");
      loadStatus();
    } catch (error) {
      toast.error(error.response?.data?.message || "Lỗi Check-out.");
    }
  };

  // --- HIỂN THỊ ---
  if (attendanceStatus === 'loading') {
    return <div className="p-4 text-center">Đang tải trạng thái...</div>;
  }

  if (attendanceStatus === 'error') {
    return (
      <div className="p-4 text-center text-red-600 font-bold">
        Lỗi: Không tải được trạng thái chấm công. Vui lòng thử lại hoặc đăng nhập lại.
      </div>
    );
  }

  return (
    <div className="p-4 bg-white rounded-xl shadow flex items-center justify-between">
      <div className="flex items-center gap-3">
        <Timer className="text-indigo-600" size={24} />
        <div>
          <p className="text-xs font-semibold text-gray-500 uppercase">Trạng thái</p>
          {attendanceStatus === 'checked_in' ? (
            <p className="font-bold text-lg text-green-600 flex items-center gap-2">
              Đang làm việc:
              <span className="text-xl font-mono text-indigo-700">{formatTime(timeElapsed)}</span>
            </p>
          ) : (
            <p className="font-bold text-lg text-red-600">Đã Check-out</p>
          )}
        </div>
      </div>

      {attendanceStatus === 'checked_in' ? (
        <button
          onClick={handleCheckOut}
          className="px-4 py-2 bg-red-500 text-white rounded-lg font-bold hover:bg-red-600 active:scale-95 flex items-center gap-2"
        >
          <Power size={18} /> Check-out
        </button>
      ) : (
        <button
          onClick={handleCheckIn}
          className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-bold hover:bg-indigo-700 active:scale-95 flex items-center gap-2"
        >
          <Power size={18} /> Check-in
        </button>
      )}
    </div>
  );
}
