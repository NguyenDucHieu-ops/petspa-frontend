import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Gift, MessageCircle, Calendar, Info, Loader2, CheckCheck, ChevronLeft } from "lucide-react";
import axiosClient from "../../api/axiosClient"; 

export default function NotificationsPage() {
    const [notifications, setNotifications] = useState([]);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    // ==========================================
    // 1. HÀM LOAD DỮ LIỆU (PHÂN TRANG)
    // ==========================================
    const loadNotifications = async (pageNumber) => {
        setLoading(true);
        try {
            // Gọi API lấy danh sách (có phân trang)
            const { data } = await axiosClient.get(`/user/notifications?page=${pageNumber}`);
            
            // Format dữ liệu trả về để tránh lỗi null/undefined
            const newNotifs = data.data.map(notif => ({
                id: notif.id,
                data: notif.data || {},
                read_at: notif.read_at,
                created_at: notif.created_at
            }));

            if (pageNumber === 1) {
                setNotifications(newNotifs);
            } else {
                setNotifications(prev => [...prev, ...newNotifs]);
            }

            // Kiểm tra xem backend còn trang tiếp theo không
            // (Laravel paginate trả về next_page_url là null nếu hết trang)
            if (!data.next_page_url) {
                setHasMore(false);
            }
        } catch (error) {
            console.error("Lỗi tải thông báo:", error);
        } finally {
            setLoading(false);
        }
    };

    // Chạy lần đầu khi vào trang
    useEffect(() => {
        loadNotifications(1);
    }, []);

    // ==========================================
    // 2. CÁC HÀM XỬ LÝ (CLICK, LOAD MORE)
    // ==========================================
    
    // Nút tải thêm
    const handleLoadMore = () => {
        const nextPage = page + 1;
        setPage(nextPage);
        loadNotifications(nextPage);
    };

    // Click vào 1 thông báo
    const handleClick = async (notif) => {
        // 1. Nếu chưa đọc -> Gọi API đánh dấu đã đọc
        if (!notif.read_at) {
            try {
                await axiosClient.patch(`/user/notifications/${notif.id}/read`);
                // Cập nhật giao diện ngay lập tức (đỡ phải load lại API)
                setNotifications(prev => 
                    prev.map(n => n.id === notif.id ? {...n, read_at: new Date()} : n)
                );
            } catch (err) {
                console.error(err);
            }
        }
        
        // 2. Điều hướng (Nếu có link)
        const link = notif.data.link || (notif.data.booking_id ? `/my-history/${notif.data.booking_id}` : null);
        if (link) {
            navigate(link);
        }
    };

    // Đánh dấu tất cả là đã đọc
    const handleMarkAllRead = async () => {
        try {
            await axiosClient.post("/user/notifications/mark-as-read");
            setNotifications(prev => prev.map(n => ({ ...n, read_at: new Date() })));
        } catch (error) {
            console.error(error);
        }
    }

    // ==========================================
    // 3. UI HELPER (ICON & FORMAT DATE)
    // ==========================================
    
    // Chọn icon dựa trên loại thông báo
    const getIcon = (type) => {
        if (type?.includes('voucher') || type?.includes('promo')) return <Gift className="text-pink-500" size={20} />;
        if (type?.includes('chat')) return <MessageCircle className="text-blue-500" size={20} />;
        if (type?.includes('reminder') || type?.includes('booking')) return <Calendar className="text-orange-500" size={20} />;
        if (type?.includes('success')) return <CheckCheck className="text-green-500" size={20} />;
        return <Info className="text-gray-500" size={20} />;
    };

    // Format ngày giờ kiểu Việt Nam
    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('vi-VN', {
            hour: '2-digit', 
            minute: '2-digit',
            day: '2-digit', 
            month: '2-digit', 
            year: 'numeric'
        });
    };

    // ==========================================
    // 4. RENDER GIAO DIỆN
    // ==========================================
    return (
        <div className="min-h-screen bg-gray-50 py-6 px-4 md:px-8">
            <div className="max-w-3xl mx-auto">
                {/* Header */}
                <div className="flex justify-between items-center mb-6">
                    <div className="flex items-center gap-2">
                        <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-200 rounded-full md:hidden">
                            <ChevronLeft size={20} />
                        </button>
                        <h1 className="text-2xl font-bold text-gray-800">Thông báo</h1>
                    </div>
                    
                    {notifications.some(n => !n.read_at) && (
                        <button 
                            onClick={handleMarkAllRead}
                            className="text-sm font-medium text-indigo-600 hover:text-indigo-800 hover:underline transition-colors"
                        >
                            Đánh dấu tất cả đã đọc
                        </button>
                    )}
                </div>
                
                {/* Danh sách thông báo */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    {notifications.length === 0 && !loading ? (
                        <div className="p-12 text-center flex flex-col items-center">
                            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                                <Info className="text-gray-400" size={32} />
                            </div>
                            <h3 className="text-gray-900 font-medium">Chưa có thông báo nào</h3>
                            <p className="text-gray-500 text-sm mt-1">Các cập nhật mới sẽ xuất hiện tại đây.</p>
                        </div>
                    ) : (
                        notifications.map((notif) => (
                            <div 
                                key={notif.id} 
                                onClick={() => handleClick(notif)}
                                className={`p-5 border-b last:border-b-0 hover:bg-gray-50 cursor-pointer transition-all duration-200 flex gap-4 items-start relative group ${
                                    !notif.read_at ? 'bg-indigo-50/40' : 'bg-white'
                                }`}
                            >
                                {/* Cột Icon */}
                                <div className={`mt-1 p-2.5 rounded-full shrink-0 shadow-sm border ${
                                    !notif.read_at ? 'bg-white border-indigo-100' : 'bg-gray-50 border-gray-100'
                                }`}>
                                    {getIcon(notif.data.type)}
                                </div>
                                
                                {/* Cột Nội dung */}
                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-start mb-1 gap-2">
                                        <h4 className={`text-base truncate pr-2 ${!notif.read_at ? 'font-bold text-gray-900' : 'font-medium text-gray-700'}`}>
                                            {notif.data.title || "Thông báo hệ thống"}
                                        </h4>
                                        <span className="text-xs text-gray-400 whitespace-nowrap pt-1">
                                            {formatDate(notif.created_at)}
                                        </span>
                                    </div>
                                    
                                    <p className={`text-sm leading-relaxed ${!notif.read_at ? 'text-gray-700' : 'text-gray-500'}`}>
                                        {notif.data.message || "Không có nội dung chi tiết."}
                                    </p>
                                    
                                    {/* Badge Voucher (Nếu là loại voucher) */}
                                    {notif.data.type && (notif.data.type.includes('voucher') || notif.data.type.includes('gift')) && (
                                        <span className="inline-flex items-center gap-1 mt-2 px-3 py-1 bg-gradient-to-r from-pink-50 to-rose-50 text-pink-600 text-xs font-bold rounded-full border border-pink-100">
                                            🎁 Quà tặng đang chờ bạn
                                        </span>
                                    )}
                                </div>

                                {/* Chấm xanh (Chưa đọc) */}
                                {!notif.read_at && (
                                    <div className="absolute top-1/2 right-4 -translate-y-1/2 w-2.5 h-2.5 bg-indigo-500 rounded-full shadow-sm md:static md:mt-3 md:shadow-none"></div>
                                )}
                            </div>
                        ))
                    )}
                </div>

                {/* Khu vực nút Load More */}
                <div className="mt-8 text-center pb-8">
                    {loading && (
                        <div className="flex justify-center items-center gap-2 text-indigo-500 mb-4 animate-pulse">
                            <Loader2 className="animate-spin" size={20} /> 
                            <span className="text-sm font-medium">Đang tải thêm...</span>
                        </div>
                    )}
                    
                    {!loading && hasMore && notifications.length > 0 && (
                        <button 
                            onClick={handleLoadMore} 
                            className="px-6 py-2.5 bg-white border border-gray-200 rounded-full text-sm font-semibold text-gray-600 hover:bg-gray-50 hover:text-indigo-600 hover:border-indigo-200 transition-all shadow-sm active:scale-95"
                        >
                            Xem thông báo cũ hơn
                        </button>
                    )}
                    
                    {!hasMore && notifications.length > 0 && (
                        <div className="flex items-center justify-center gap-2 text-gray-400 text-sm italic">
                            <div className="w-12 h-[1px] bg-gray-200"></div>
                            <span>Đã hiển thị tất cả</span>
                            <div className="w-12 h-[1px] bg-gray-200"></div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}