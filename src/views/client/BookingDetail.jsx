import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import bookingApi from "../../api/bookingApi";
import ReviewModal from "./ReviewModal";
import { 
    Loader2, ChevronLeft, Calendar, Clock, User, 
    Stethoscope, Pill, CreditCard, Star, CheckCircle2, 
    PawPrint, Scissors, AlertCircle, ShieldCheck
} from "lucide-react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const BookingDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showReview, setShowReview] = useState(false);

  const fetchDetail = async () => {
    try {
      setLoading(true);
      const res = await bookingApi.getDetail(id);
      let booking = res.data.data || res.data;

      if (booking.note) {
        booking.note = {
          health_notes: booking.note.note || "",
          medicine_used: booking.note.medicine || "",
          staff_id: booking.note.staff_id,
          health_status: booking.note.health_status,
          id: booking.note.id,
          booking_id: booking.note.booking_id,
        };
      }
      setDetail(booking);
    } catch (error) {
      console.error("Lỗi tải chi tiết:", error);
      toast.error("Không thể tải thông tin chi tiết.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetail();
  }, [id]);

  const getStatusStyle = (status) => {
    const config = {
      'pending': { label: 'Chờ xác nhận', color: 'text-amber-600 bg-amber-50 border-amber-100' },
      'confirmed': { label: 'Đã xác nhận', color: 'text-blue-600 bg-blue-50 border-blue-100' },
      'processing': { label: 'Đang thực hiện', color: 'text-indigo-600 bg-indigo-50 border-indigo-100' },
      'finished': { label: 'Hoàn thành', color: 'text-emerald-600 bg-emerald-50 border-emerald-100' },
      'completed': { label: 'Đã thanh toán', color: 'text-emerald-600 bg-emerald-50 border-emerald-100' },
      'cancelled': { label: 'Đã hủy', color: 'text-rose-600 bg-rose-50 border-rose-100' },
      'default': { label: status, color: 'text-slate-500 bg-slate-50 border-slate-100' }
    };
    return config[status] || config['default'];
  };

  // --- HÀM FORMAT TIỀN VIỆT NAM ---
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('vi-VN', { 
        style: 'currency', 
        currency: 'VND' 
    }).format(amount || 0);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 bg-[#FCFDFF]">
        <div className="w-10 h-10 border-4 border-indigo-50 border-t-indigo-600 rounded-full animate-spin"></div>
        <p className="mt-4 text-slate-400 font-bold text-xs uppercase tracking-widest">Đang tải hồ sơ dịch vụ...</p>
      </div>
    );
  }

  if (!detail) {
    return (
      <div className="max-w-md mx-auto my-20 p-8 text-center bg-white rounded-[2rem] border border-slate-100 shadow-xl">
        <AlertCircle size={48} className="mx-auto text-slate-200 mb-4" />
        <p className="text-slate-900 font-black mb-6">Không tìm thấy đơn hàng</p>
        <button onClick={() => navigate(-1)} className="px-6 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold uppercase tracking-widest">Quay lại</button>
      </div>
    );
  }

  const note = detail.note || {};
  const statusUI = getStatusStyle(detail.status);

  return (
    <div className="max-w-4xl mx-auto px-6 py-12 font-sans bg-[#FCFDFF] animate-in fade-in duration-700">
      <ToastContainer />
      
      {/* 1. TOP NAVIGATION & STATUS */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-6">
        <button 
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-slate-400 hover:text-slate-900 transition-colors group"
        >
          <div className="p-2 rounded-full group-hover:bg-slate-100 transition-all">
            <ChevronLeft size={20} strokeWidth={2.5} />
          </div>
          <span className="text-sm font-black uppercase tracking-widest">Quay lại lịch sử</span>
        </button>

        <div className="flex items-center gap-3">
          <span className="text-[11px] font-black text-slate-300 uppercase tracking-widest italic">Trạng thái:</span>
          <span className={`px-4 py-2 rounded-full text-[12px] font-black uppercase tracking-wider border ${statusUI.color}`}>
            {statusUI.label}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* 2. MAIN CONTENT - LEFT SIDE (2/3) */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* SERVICE SUMMARY CARD */}
          <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.05)] overflow-hidden">
             <div className="p-8 md:p-10 border-b border-slate-50 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-50/30">
                <div>
                   <h1 className="text-3xl font-black text-slate-900 tracking-tight mb-1">
                      {detail.service?.name || "Dịch vụ Spa"}
                   </h1>
                   <p className="text-slate-400 text-xs font-bold uppercase tracking-[0.2em]">Booking ID: #{detail.code || detail.id}</p>
                </div>
                <div className="w-14 h-14 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-indigo-100">
                   {detail.service?.name?.includes("Khám") ? <Stethoscope size={28}/> : <Scissors size={28}/>}
                </div>
             </div>

             <div className="p-8 md:p-10 grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="space-y-6">
                   <div className="flex items-start gap-4">
                      <div className="p-3 bg-slate-50 rounded-2xl text-slate-400"><User size={20}/></div>
                      <div>
                         <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest mb-1">Bác sĩ / Nhân viên</p>
                         <p className="text-[15px] font-bold text-slate-800">{detail.stylist?.name || "Chưa chỉ định"}</p>
                      </div>
                   </div>
                   <div className="flex items-start gap-4">
                      <div className="p-3 bg-slate-50 rounded-2xl text-slate-400"><PawPrint size={20}/></div>
                      <div>
                         <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest mb-1">Thú cưng thực hiện</p>
                         <p className="text-[15px] font-bold text-slate-800">{detail.pet?.name || "N/A"}</p>
                      </div>
                   </div>
                </div>

                <div className="space-y-6">
                   <div className="flex items-start gap-4">
                      <div className="p-3 bg-slate-50 rounded-2xl text-slate-400"><Calendar size={20}/></div>
                      <div>
                         <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest mb-1">Ngày thực hiện</p>
                         <p className="text-[15px] font-bold text-slate-800">{new Date(detail.booking_time).toLocaleDateString('vi-VN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                      </div>
                   </div>
                   <div className="flex items-start gap-4">
                      <div className="p-3 bg-slate-50 rounded-2xl text-slate-400"><Clock size={20}/></div>
                      <div>
                         <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest mb-1">Thời gian đặt hẹn</p>
                         <p className="text-[15px] font-bold text-slate-800">{new Date(detail.booking_time).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}</p>
                      </div>
                   </div>
                </div>
             </div>
          </div>

          {/* MEDICAL & TREATMENT NOTES (Premium Record Style) */}
          <div className="bg-slate-900 rounded-[2.5rem] p-8 md:p-10 text-white relative overflow-hidden shadow-2xl">
             <div className="absolute top-0 right-0 p-8 opacity-10"><Stethoscope size={120} /></div>
             
             <div className="relative z-10 space-y-10">
                <div className="flex items-center gap-3 mb-6">
                   <CheckCircle2 className="text-indigo-400" size={24} />
                   <h3 className="text-xl font-black tracking-tight italic uppercase">Bản ghi y tế & Trị liệu</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                   <div className="space-y-3">
                      <label className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em] flex items-center gap-2">
                        <ShieldCheck size={14}/> Tình trạng & Ghi chú
                      </label>
                      <div className="p-5 bg-white/5 rounded-2xl border border-white/10 backdrop-blur-sm min-h-[100px]">
                         <p className="text-sm font-medium leading-relaxed text-slate-300 italic">
                            {note.health_notes || "Nhân viên chưa cập nhật ghi chú cho bé."}
                         </p>
                      </div>
                   </div>

                   <div className="space-y-3">
                      <label className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em] flex items-center gap-2">
                        <Pill size={14}/> Thuốc & Sản phẩm sử dụng
                      </label>
                      <div className="p-5 bg-white/5 rounded-2xl border border-white/10 backdrop-blur-sm min-h-[100px]">
                         <p className="text-sm font-medium leading-relaxed text-slate-300">
                            {note.medicine_used || "Không sử dụng thuốc đặc trị."}
                         </p>
                      </div>
                   </div>
                </div>
             </div>
          </div>
        </div>

        {/* 3. ASIDE AREA - RIGHT SIDE (1/3) */}
        <div className="space-y-8">
           {/* PAYMENT SUMMARY CARD */}
           <div className="bg-white rounded-[2.5rem] border border-slate-100 p-8 shadow-sm">
              <div className="flex items-center gap-2 mb-8">
                 <CreditCard size={18} className="text-slate-400" />
                 <h3 className="font-black text-slate-900 uppercase text-xs tracking-widest">Chi phí dịch vụ</h3>
              </div>
              
              <div className="space-y-4">
                 <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-400 font-medium">Giá dịch vụ</span>
                    {/* 👇 Đã áp dụng formatCurrency */}
                    <span className="text-slate-900 font-bold">{formatCurrency(detail.final_price)}</span>
                 </div>
                 <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-400 font-medium">Khuyến mãi</span>
                    <span className="text-emerald-500 font-bold">- {formatCurrency(0)}</span>
                 </div>
                 <div className="pt-4 border-t border-slate-50 flex justify-between items-center">
                    <span className="text-slate-900 font-black uppercase text-xs">Tổng cộng</span>
                    {/* 👇 Đã áp dụng formatCurrency */}
                    <span className="text-2xl font-black text-indigo-600 tracking-tight">{formatCurrency(detail.final_price)}</span>
                 </div>
              </div>
           </div>

           {/* REVIEW ACTION AREA */}
           <div className="bg-slate-50 rounded-[2.5rem] p-8 border border-slate-100">
              {detail.status !== "finished" && detail.status !== "completed" ? (
                <div className="text-center space-y-4">
                   <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center mx-auto text-slate-300 shadow-sm">
                      <Clock size={24} />
                   </div>
                   <p className="text-[13px] text-slate-500 font-bold leading-relaxed px-2 italic">
                      Dịch vụ đang được thực hiện. Bạn có thể đánh giá sau khi hoàn tất!
                   </p>
                </div>
              ) : detail.reviewed ? (
                <div className="space-y-6">
                   <div className="flex items-center justify-center gap-1">
                      {[1,2,3,4,5].map(i => (
                         <Star key={i} size={16} className={i <= detail.review?.rating ? "fill-yellow-400 text-yellow-400" : "text-slate-200"} />
                      ))}
                   </div>
                   <div className="p-4 bg-white rounded-2xl border border-slate-100 shadow-inner relative">
                      <div className="absolute -top-3 left-6 px-2 bg-slate-50 text-[10px] font-black text-slate-400 uppercase tracking-widest">Đánh giá của bạn</div>
                      <p className="text-[13px] text-slate-600 font-medium italic text-center">"{detail.review?.comment || "Chưa để lại nhận xét."}"</p>
                   </div>
                   <div className="flex items-center justify-center gap-2 text-[11px] font-black text-emerald-600 bg-emerald-50 py-2 rounded-xl border border-emerald-100">
                      <CheckCircle2 size={14}/> Đã gửi đánh giá
                   </div>
                </div>
              ) : (
                <div className="text-center space-y-6">
                   <div className="w-16 h-16 bg-white rounded-[1.5rem] flex items-center justify-center mx-auto shadow-sm animate-bounce-slow">
                      <Star size={32} className="text-yellow-500 fill-yellow-400 opacity-60" />
                   </div>
                   <div>
                      <h4 className="font-black text-slate-900 text-sm uppercase tracking-widest mb-2">Để lại cảm nhận</h4>
                      <p className="text-xs text-slate-400 font-medium mb-6 px-2 leading-relaxed">Hãy dành 30 giây để giúp PetSpa cải thiện chất lượng phục vụ!</p>
                      <button
                         onClick={() => setShowReview(true)}
                         className="w-full py-4 bg-slate-900 text-white font-black rounded-2xl shadow-xl hover:bg-indigo-600 transition-all uppercase tracking-widest text-[11px]"
                      >
                         Đánh giá ngay ✨
                      </button>
                   </div>
                </div>
              )}
           </div>
        </div>
      </div>

      {showReview && (
        <ReviewModal
          bookingId={detail.id}
          onClose={() => setShowReview(false)}
          onSuccess={fetchDetail}
        />
      )}
      
      <style dangerouslySetInnerHTML={{ __html: `
        .animate-bounce-slow {
          animation: bounce 3s infinite;
        }
        @keyframes bounce {
          0%, 100% { transform: translateY(-5%); }
          50% { transform: translateY(0); }
        }
      `}} />
    </div>
  );
};

export default BookingDetail;