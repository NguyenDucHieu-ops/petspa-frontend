import React, { useEffect, useState } from 'react';
import axiosClient from '../../api/axiosClient';
import { useStateContext } from "../../context/ContextProvider";
import { Gift, Award, Loader2, CheckCircle, AlertCircle, Ticket } from 'lucide-react';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export default function RewardStore() {
    const { user, setUser } = useStateContext(); // Lấy user context để cập nhật điểm ngay lập tức
    const [rewards, setRewards] = useState([]);
    const [loading, setLoading] = useState(true);
    const [processingId, setProcessingId] = useState(null);

    // Lấy danh sách quà
    useEffect(() => {
        const fetchRewards = async () => {
            try {
                const { data } = await axiosClient.get('/rewards');
                setRewards(data);
            } catch (error) {
                console.error("Lỗi tải danh sách quà", error);
            } finally {
                setLoading(false);
            }
        };
        fetchRewards();
    }, []);

    const handleRedeem = async (reward) => {
        // Xác nhận trước khi đổi
        if (!window.confirm(`Bạn có chắc muốn dùng ${reward.points_required.toLocaleString()} điểm để đổi "${reward.name}" không?`)) return;
        
        setProcessingId(reward.id);
        try {
            const { data } = await axiosClient.post('/rewards/redeem', { reward_id: reward.id });
            
            toast.success("🎉 " + data.message);
            
            // 🔥 QUAN TRỌNG: Cập nhật lại điểm của user trên giao diện ngay lập tức
            setUser({ ...user, loyalty_points: data.new_balance });

        } catch (error) {
            toast.error(error.response?.data?.message || "Đổi quà thất bại. Vui lòng thử lại.");
        } finally {
            setProcessingId(null);
        }
    };

    return (
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 min-h-screen bg-slate-50 font-sans">
            <ToastContainer position="top-right" theme="colored" autoClose={3000} />

            {/* === HEADER: VÍ ĐIỂM CỦA TÔI === */}
            <div className="bg-gradient-to-r from-indigo-900 to-purple-900 rounded-[2rem] p-8 md:p-12 text-white mb-10 shadow-2xl shadow-indigo-200 overflow-hidden relative">
                {/* Background Decor */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
                <div className="absolute bottom-0 left-0 w-48 h-48 bg-purple-500/20 rounded-full blur-3xl -ml-10 -mb-10 pointer-events-none"></div>

                <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-8">
                    <div className="text-center md:text-left">
                        <div className="flex items-center justify-center md:justify-start gap-3 mb-2">
                            <Gift className="text-yellow-400 animate-bounce" size={32} />
                            <h1 className="text-3xl md:text-4xl font-black tracking-tight">Cửa Hàng Đổi Quà</h1>
                        </div>
                        <p className="text-indigo-200 text-sm md:text-base max-w-lg">
                            Tích điểm từ các dịch vụ Spa để đổi lấy Voucher giảm giá và quà tặng độc quyền.
                        </p>
                    </div>

                    <div className="bg-white/10 backdrop-blur-md px-8 py-5 rounded-2xl border border-white/20 text-center shadow-lg min-w-[200px]">
                        <p className="text-[10px] font-black uppercase tracking-widest text-indigo-300 mb-1">Điểm tích lũy hiện có</p>
                        <div className="flex items-center justify-center gap-2 text-4xl md:text-5xl font-black text-yellow-400 drop-shadow-md">
                            <Award size={36} className="text-yellow-400" />
                            {user?.loyalty_points?.toLocaleString() || 0}
                        </div>
                    </div>
                </div>
            </div>

            {/* === DANH SÁCH QUÀ === */}
            <div>
                <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                    <Ticket className="text-indigo-600"/> Danh sách ưu đãi hiện có
                </h2>

                {loading ? (
                    <div className="flex justify-center items-center py-20">
                        <Loader2 className="animate-spin text-indigo-600 w-10 h-10" />
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {rewards.map(item => {
                            const canRedeem = (user?.loyalty_points || 0) >= item.points_required;
                            
                            return (
                                <div 
                                    key={item.id} 
                                    className={`relative group bg-white rounded-3xl p-6 border transition-all duration-300 flex flex-col justify-between
                                        ${canRedeem 
                                            ? 'border-slate-100 hover:shadow-xl hover:shadow-indigo-100 hover:-translate-y-1' 
                                            : 'border-slate-100 bg-slate-50 opacity-80 grayscale-[0.5]'
                                        }`}
                                >
                                    {/* Icon Quà */}
                                    <div className="flex justify-between items-start mb-4">
                                        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl shadow-sm
                                            ${canRedeem ? 'bg-indigo-50 text-indigo-600' : 'bg-slate-200 text-slate-400'}
                                        `}>
                                            <Gift size={28} strokeWidth={2} />
                                        </div>
                                        <span className={`px-3 py-1 rounded-full text-xs font-bold 
                                            ${canRedeem ? 'bg-green-100 text-green-700' : 'bg-slate-200 text-slate-500'}
                                        `}>
                                            {canRedeem ? 'Đủ điểm đổi' : 'Chưa đủ điểm'}
                                        </span>
                                    </div>

                                    {/* Nội dung */}
                                    <div className="mb-6">
                                        <h3 className="text-lg font-black text-slate-800 mb-2 group-hover:text-indigo-700 transition-colors">
                                            {item.name}
                                        </h3>
                                        <p className="text-sm text-slate-500 leading-relaxed min-h-[40px]">
                                            {item.description || "Ưu đãi đặc biệt dành cho thành viên thân thiết."}
                                        </p>
                                    </div>

                                    {/* Footer: Giá & Nút */}
                                    <div className="pt-4 border-t border-slate-100 flex items-center justify-between mt-auto">
                                        <div className="flex flex-col">
                                            <span className="text-[10px] font-bold uppercase text-slate-400">Yêu cầu</span>
                                            <span className={`text-lg font-black ${canRedeem ? 'text-indigo-600' : 'text-slate-500'}`}>
                                                {item.points_required.toLocaleString()} điểm
                                            </span>
                                        </div>

                                        <button 
                                            onClick={() => canRedeem && handleRedeem(item)}
                                            disabled={!canRedeem || processingId === item.id}
                                            className={`px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2
                                                ${canRedeem 
                                                    ? 'bg-slate-900 text-white hover:bg-indigo-600 shadow-lg active:scale-95' 
                                                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'}
                                            `}
                                        >
                                            {processingId === item.id ? (
                                                <><Loader2 className="animate-spin" size={14}/> Đang xử lý...</>
                                            ) : (
                                                <>{canRedeem ? 'Đổi Ngay' : 'Thiếu điểm'}</>
                                            )}
                                        </button>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                )}
                
                {!loading && rewards.length === 0 && (
                    <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-slate-300">
                        <AlertCircle className="mx-auto text-slate-300 mb-3" size={48}/>
                        <p className="text-slate-500">Chưa có quà nào trong hệ thống.</p>
                    </div>
                )}
            </div>
        </div>
    );
}