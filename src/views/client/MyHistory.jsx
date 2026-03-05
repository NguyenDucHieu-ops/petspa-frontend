import React, { useEffect, useState } from "react";
import bookingApi from "../../api/bookingApi";
import { Link } from "react-router-dom";
import { 
    Loader2, AlertCircle, Star, CheckCircle2, 
    Calendar, Clock, PawPrint, ChevronRight, 
    Search, Filter, ReceiptText, ArrowRight,
    CreditCard 
} from "lucide-react";
import { toast, ToastContainer } from "react-toastify";
import 'react-toastify/dist/ReactToastify.css';
import ReviewModal from "./ReviewModal";
import PaymentResultModal from "./PaymentResultModal";

const MyHistory = () => {
    const [list, setList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showReviewModal, setShowReviewModal] = useState(false);
    const [selectedBookingId, setSelectedBookingId] = useState(null);

   const fetchData = async () => {
        try {
            setLoading(true);
            const res = await bookingApi.getMyHistory();
            const rawData = res.data.data || res.data;

            const sortedData = [...rawData].sort((a, b) => b.id - a.id);
            
            setList(sortedData);
        } catch (error) {
            console.error("Lỗi tải lịch sử:", error);
            toast.error("Không thể tải lịch sử đặt lịch.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleOpenReview = (bookingId) => {
        setSelectedBookingId(bookingId);
        setShowReviewModal(true);
    };

    const getStatusStyle = (status) => {
        const config = {
            'pending': { label: 'Chờ xác nhận', color: 'text-amber-600 bg-amber-50 border-amber-100' },
            'confirmed': { label: 'Đã xác nhận', color: 'text-blue-600 bg-blue-50 border-blue-100' },
            'booked': { label: 'Đã đặt (Chờ làm)', color: 'text-indigo-600 bg-indigo-50 border-indigo-100' },
            'processing': { label: 'Đang thực hiện', color: 'text-indigo-600 bg-indigo-50 border-indigo-100' },
            'finished': { label: 'Hoàn thành', color: 'text-emerald-600 bg-emerald-50 border-emerald-100' },
            'completed': { label: 'Đã thanh toán', color: 'text-emerald-600 bg-emerald-50 border-emerald-100' },
            'cancelled': { label: 'Đã hủy', color: 'text-rose-600 bg-rose-50 border-rose-100' },
            'default': { label: status, color: 'text-slate-500 bg-slate-50 border-slate-100' }
        };
        return config[status] || config['default'];
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-32">
                <div className="relative">
                    <div className="w-12 h-12 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin"></div>
                </div>
                <p className="mt-4 text-slate-500 font-medium animate-pulse text-sm">Đang truy xuất dữ liệu...</p>
            </div>
        );
    }

    return (
        <div className="max-w-5xl mx-auto px-6 py-8 animate-fade-in">
            <PaymentResultModal /> 
            <ToastContainer />
            
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
                <div>
                    <h1 className="text-4xl font-black text-slate-900 tracking-tight mb-2">Lịch sử đặt lịch</h1>
                    <p className="text-slate-500 font-medium">Theo dõi và quản lý các dịch vụ chăm sóc thú cưng của bạn.</p>
                </div>
                <div className="flex items-center gap-2 text-[13px] font-bold text-indigo-600 bg-indigo-50 px-4 py-2 rounded-full border border-indigo-100 shadow-sm">
                    <ReceiptText size={16} />
                    Tổng số: {list.length} đơn hàng
                </div>
            </div>

            {list.length === 0 ? (
                <div className="text-center py-24 bg-white rounded-[2.5rem] border border-slate-200/60 shadow-sm">
                    <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
                        <Calendar className="text-slate-300" size={40} />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-2">Chưa có lịch sử giao dịch</h3>
                    <p className="text-slate-400 max-w-xs mx-auto mb-8 font-medium">Bạn chưa thực hiện đơn đặt lịch nào tại PetSpa.</p>
                    <Link to="/booking" className="inline-flex items-center gap-2 px-8 py-3.5 bg-indigo-600 text-white font-bold rounded-2xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100">
                        Đặt lịch ngay hôm nay <ArrowRight size={18}/>
                    </Link>
                </div>
            ) : (
                <div className="space-y-4">
                    {list.map(item => {
                        const statusUI = getStatusStyle(item.status);
                        const dateObj = new Date(item.booking_time);
                        
                        return (
                            <div key={item.id} className="group bg-white rounded-[1.5rem] border border-slate-200/60 p-5 md:p-6 hover:shadow-[0_15px_30px_-10px_rgba(0,0,0,0.05)] hover:border-indigo-100 transition-all duration-300 flex flex-col md:flex-row items-center gap-6">
                                <div className="flex flex-col items-center justify-center min-w-[80px] h-20 bg-slate-50 rounded-2xl border border-slate-100 group-hover:bg-indigo-50 group-hover:border-indigo-100 transition-colors">
                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest group-hover:text-indigo-400">Tháng {dateObj.getMonth() + 1}</span>
                                    <span className="text-2xl font-black text-slate-800 group-hover:text-indigo-600">{dateObj.getDate()}</span>
                                </div>

                                <div className="flex-1 min-w-0 w-full">
                                    <div className="flex flex-wrap items-center gap-2 mb-2">
                                        <h2 className="text-lg font-black text-slate-900 truncate group-hover:text-indigo-600 transition-colors">
                                            {item.service?.name || "Dịch vụ Spa"}
                                        </h2>
                                        <span className="text-[11px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-md uppercase tracking-tight">
                                            #{item.code || item.id}
                                        </span>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-2 text-[13px]">
                                        <div className="flex items-center gap-2 text-slate-600 font-medium">
                                            <PawPrint size={14} className="text-slate-400" />
                                            <span>Thú cưng: <span className="text-slate-900 font-bold">{item.pet?.name || "N/A"}</span></span>
                                        </div>
                                        <div className="flex items-center gap-2 text-slate-600 font-medium">
                                            <Clock size={14} className="text-slate-400" />
                                            <span>Giờ hẹn: <span className="text-slate-900 font-bold">{dateObj.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}</span></span>
                                        </div>
                                        {/* 👇 2. Thêm hiển thị giá tiền tại đây */}
                                        <div className="flex items-center gap-2 text-slate-600 font-medium">
                                            <CreditCard size={14} className="text-slate-400" />
                                            <span>Chi phí: <span className="text-emerald-600 font-bold">{Number(item.final_price || 0).toLocaleString('vi-VN')} đ</span></span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-row md:flex-col items-center md:items-end gap-3 w-full md:w-auto pt-4 md:pt-0 border-t md:border-t-0 border-slate-100">
                                    <span className={`px-3 py-1.5 rounded-full text-[11px] font-black uppercase tracking-wider border ${statusUI.color}`}>
                                        {statusUI.label}
                                    </span>
                                    
                                    <div className="flex items-center gap-2 ml-auto md:ml-0">
                                        {item.can_review ? (
                                            <button
                                                onClick={() => handleOpenReview(item.id)}
                                                className="flex items-center gap-1.5 px-4 py-2 bg-amber-500 text-white text-[13px] font-bold rounded-xl hover:bg-amber-600 transition-all shadow-lg shadow-amber-100"
                                            >
                                                <Star size={14} fill="currentColor" /> Đánh giá
                                            </button>
                                        ) : (
                                            (item.status === 'finished' || item.status === 'completed') && (
                                                <div className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-[12px] font-bold border ${
                                                    item.review_status_text === 'Đã đánh giá' ? 'text-emerald-600 border-emerald-100 bg-emerald-50/50' : 'text-slate-400 border-slate-100 bg-slate-50'
                                                }`}>
                                                    {item.review_status_text === 'Đã đánh giá' && <CheckCircle2 size={14} />}
                                                    {item.review_status_text || "Kết thúc"}
                                                </div>
                                            )
                                        )}

                                        <Link
                                            to={`/my-history/${item.id}`}
                                            className="p-2.5 bg-slate-100 text-slate-600 hover:bg-indigo-600 hover:text-white rounded-xl transition-all"
                                        >
                                            <ChevronRight size={18} />
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {showReviewModal && (
                <ReviewModal 
                    bookingId={selectedBookingId} 
                    onClose={() => setShowReviewModal(false)}
                    onSuccess={() => {
                        fetchData();
                        toast.success("Cảm ơn bạn đã để lại đánh giá! ✨");
                    }}
                />
            )}
        </div>
    );
};

export default MyHistory;