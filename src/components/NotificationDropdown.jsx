import { useState, useEffect, useRef, useCallback } from "react";
import { Bell, MessageCircle, Gift, Calendar, Info, ChevronRight } from "lucide-react";
import { useNavigate, Link } from "react-router-dom"; 
import { useStateContext } from "../context/ContextProvider";
import axiosClient from "../api/axiosClient";

export default function NotificationDropdown() {
    const { user } = useStateContext();
    const navigate = useNavigate();

    const [isOpen, setIsOpen] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);

    const dropdownRef = useRef(null);
    const buttonRef = useRef(null);
    const notificationSoundRef = useRef(null);

    // ===========================================
    // 1. CẤU HÌNH ÂM THANH
    // ===========================================
    useEffect(() => {
        try {
            const audio = new Audio(
                "https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3"
            );
            audio.load();
            notificationSoundRef.current = audio;
        } catch (error) {
            console.error("Failed to initialize Audio object:", error);
        }
    }, []);

    const playSound = useCallback(() => {
        const audio = notificationSoundRef.current;
        if (audio) {
            audio.currentTime = 0;
            audio.play().catch(err => {
                console.warn("Autoplay was prevented by the browser.", err);
            });
        }
    }, []);

    // ===========================================
    // 2. FORMATTER "ĐA NĂNG"
    // ===========================================
    const formatApiNotification = useCallback((notif) => {
        const data = notif.data || {};
        
        // Logic xác định loại icon dựa trên type gửi từ Server
        let iconType = 'info';
        if (data.type && (data.type.includes('voucher') || data.type.includes('promo'))) iconType = 'gift';
        if (data.type && data.type.includes('chat')) iconType = 'chat';
        if (data.type && (data.type.includes('reminder') || data.type.includes('booking'))) iconType = 'calendar';

        return {
            id: notif.id,
            title: data.title || "Thông báo hệ thống", 
            message: data.message || "Bạn có thông báo mới",
            time: new Date(notif.created_at),
            type: data.type || 'system',
            iconType: iconType,
            isRead: notif.read_at !== null,
            // Ưu tiên link trực tiếp, nếu không có thì check booking_id, không có nữa thì null
            link: data.link || (data.booking_id ? `/my-history/${data.booking_id}` : null), 
        };
    }, []);

    // ===========================================
    // 3. FETCH DATA (CHỈ LẤY 5 TIN MỚI NHẤT)
    // ===========================================
    const fetchNotifications = useCallback(async (isBackgroundUpdate = false) => {
        if (!user?.id) return;
        if (!isBackgroundUpdate) setLoading(true);

        try {
            // Gọi API mới: get-latest
            const { data } = await axiosClient.get("/user/notifications/latest");
            const formatted = data.notifications.map(formatApiNotification);

            setNotifications(prev => {
                // Logic phát tiếng: Nếu ID tin mới nhất khác ID tin cũ nhất => Có tin mới
                if (formatted.length > 0 && prev.length > 0 && formatted[0].id !== prev[0].id) {
                    playSound();
                }
                return formatted;
            });
            
            // Cập nhật số chưa đọc từ server trả về
            setUnreadCount(data.unread_count);

        } catch (err) {
            console.error(err);
        } finally {
            if (!isBackgroundUpdate) setLoading(false);
        }
    }, [user?.id, formatApiNotification, playSound]);

    // ===========================================
    // 4. POLLING (30s gọi lại 1 lần)
    // ===========================================
    useEffect(() => {
        fetchNotifications(false);
        const intervalId = setInterval(() => {
            fetchNotifications(true);
        }, 30000); 
        return () => clearInterval(intervalId);
    }, [fetchNotifications]);

    // ===========================================
    // 5. CLICK HANDLERS
    // ===========================================
    // Đóng dropdown khi click ra ngoài
    useEffect(() => {
        const handleOutside = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target) &&
                buttonRef.current && !buttonRef.current.contains(e.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("pointerdown", handleOutside);
        return () => document.removeEventListener("pointerdown", handleOutside);
    }, []);

    const markAllAsRead = async () => {
        if (!unreadCount) return;
        try {
            await axiosClient.post("/user/notifications/mark-as-read");
            setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
            setUnreadCount(0);
        } catch (e) {
            console.error(e);
        }
    };

    const handleNotificationClick = async (notif) => {
        if (!notif.isRead) {
            try {
                await axiosClient.patch(`/user/notifications/${notif.id}/read`);
                setNotifications(prev => prev.map(n => (n.id === notif.id ? { ...n, isRead: true } : n)));
                setUnreadCount(prev => Math.max(0, prev - 1));
            } catch (err) {
                console.error(err);
            }
        }
        setIsOpen(false);
        if (notif.link) {
            navigate(notif.link);
        }
    };

    // Helper render Icon
    const renderIcon = (type) => {
        switch (type) {
            case 'gift': return <Gift size={18} className="text-pink-500" />;
            case 'chat': return <MessageCircle size={18} className="text-blue-500" />;
            case 'calendar': return <Calendar size={18} className="text-orange-500" />;
            default: return <Info size={18} className="text-gray-500" />;
        }
    };

    if (!user?.id) return null;

    return (
        <div className="relative">
            <button
                ref={buttonRef}
                onClick={() => setIsOpen(!isOpen)}
                className="relative p-2 rounded-full hover:bg-gray-100 transition-colors focus:outline-none"
            >
                <Bell size={22} />
                {unreadCount > 0 && (
                    <span className="absolute top-0 right-0 w-5 h-5 bg-red-500 text-white text-[10px] font-bold flex items-center justify-center rounded-full animate-bounce">
                        {unreadCount > 9 ? "9+" : unreadCount}
                    </span>
                )}
            </button>

            {isOpen && (
                <div
                    ref={dropdownRef}
                    className="absolute right-0 top-full mt-3 w-80 sm:w-96 bg-white rounded-xl shadow-2xl border overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-200"
                >
                    <div className="p-4 border-b flex justify-between items-center bg-gray-50">
                        <h3 className="font-bold text-sm text-gray-700">Thông báo mới</h3>
                        <span onClick={markAllAsRead} className="text-xs text-indigo-600 cursor-pointer hover:underline font-medium">
                            Đánh dấu đã đọc
                        </span>
                    </div>

                    <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
                        {loading ? (
                            <div className="p-6 text-center text-indigo-500 italic text-sm">Đang tải...</div>
                        ) : notifications.length === 0 ? (
                            <div className="p-8 text-center flex flex-col items-center gap-2">
                                <Bell className="text-gray-200" size={40} />
                                <span className="text-gray-400 text-sm">Chưa có thông báo nào.</span>
                            </div>
                        ) : (
                            notifications.map((n) => (
                                <div
                                    key={n.id}
                                    onClick={() => handleNotificationClick(n)}
                                    className={`p-4 border-b cursor-pointer hover:bg-gray-50 transition-all flex gap-3 items-start ${
                                        !n.isRead ? "bg-indigo-50/40" : ""
                                    }`}
                                >
                                    <div className="mt-1 p-2 bg-white rounded-full border shadow-sm shrink-0">
                                        {renderIcon(n.iconType)}
                                    </div>
                                    <div className="flex-1">
                                        <div className="font-bold text-sm text-gray-800 mb-0.5">{n.title}</div>
                                        <div className="text-xs text-gray-600 line-clamp-2 leading-relaxed">{n.message}</div>
                                        <div className="text-[10px] text-gray-400 mt-2 font-medium">
                                            {n.time.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })} • {n.time.toLocaleDateString('vi-VN', {day: '2-digit', month: '2-digit'})}
                                        </div>
                                    </div>
                                    {!n.isRead && <div className="w-2 h-2 bg-indigo-500 rounded-full mt-2"></div>}
                                </div>
                            ))
                        )}
                    </div>

                    {/* NÚT XEM TẤT CẢ - ĐIỂM QUAN TRỌNG */}
                    <Link 
                        to="/notifications" 
                        onClick={() => setIsOpen(false)}
                        className="p-3 bg-gray-50 hover:bg-gray-100 border-t flex justify-center items-center text-sm font-semibold text-indigo-600 transition-colors"
                    >
                        Xem tất cả lịch sử <ChevronRight size={16} className="ml-1"/>
                    </Link>
                </div>
            )}
        </div>
    );
}