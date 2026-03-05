import React, { useState, useEffect, useMemo } from 'react';
import axiosClient from '../../api/axiosClient';
import { 
    Award, DollarSign, Clock, Crown, Star, Gift, 
    Zap, TrendingUp, Coins, ArrowUpRight, ArrowDownLeft, ShieldCheck, Filter, CheckCircle2,
    Eye, EyeOff, Sparkles, ChevronRight
} from 'lucide-react'; 
import { useNavigate } from 'react-router-dom';
import { useStateContext } from "../../context/ContextProvider"; // Lấy user từ context để fallback

const TIER_LEVELS = [
    { key: 'Standard', min: 0, label: 'Thành Viên Mới', color: 'from-slate-400 to-slate-600', icon: <Star />, voucherValue: 0 },
    { key: 'Bronze', min: 5000000, label: 'Hạng Đồng', color: 'from-orange-500 to-amber-700', icon: <Award />, voucherValue: '50.000đ' },
    { key: 'Silver', min: 15000000, label: 'Hạng Bạc', color: 'from-slate-300 via-slate-100 to-slate-400', icon: <Award />, text: 'text-slate-800', voucherValue: '100.000đ' },
    { key: 'Gold', min: 40000000, label: 'Hạng Vàng', color: 'from-yellow-300 via-yellow-500 to-amber-600', icon: <Crown />, text: 'text-amber-900', voucherValue: '200.000đ' },
    { key: 'Diamond', min: 100000000, label: 'Hạng Kim Cương', color: 'from-blue-600 via-indigo-400 to-cyan-400', icon: <Zap />, voucherValue: '500.000đ' }
];

// --- 2. QUYỀN LỢI TỪNG HẠNG ---
const LEVEL_CONFIG = {
    'Standard': { discount: 0, benefits: ['Tích điểm 1% cho mọi giao dịch'] },
    'Bronze': { discount: 0, benefits: ['Tích điểm 1.5%', 'Quà sinh nhật thành viên'] },
    'Silver': { discount: 5, benefits: ['Tích điểm 2%', 'Giảm 5% dịch vụ Spa', 'Ưu tiên đặt lịch'] },
    'Gold': { discount: 10, benefits: ['Tích điểm 5%', 'Giảm 10% dịch vụ Spa', 'Miễn phí đưa đón < 5km', 'Quà lễ tết đặc biệt'] },
    'Diamond': { discount: 20, benefits: ['Tích điểm 10%', 'Giảm 20% trọn đời', 'Phòng chờ VIP', 'Bác sĩ riêng tư vấn 24/7'] },
};

function LoyaltyPoints() {
    const { user } = useStateContext(); // Lấy user để fallback
    const navigate = useNavigate();
    const [loyaltyData, setLoyaltyData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [filterType, setFilterType] = useState('all');
    const [showId, setShowId] = useState(false);

    const fetchLoyaltyInfo = async () => {
        setLoading(true);
        try {
            const response = await axiosClient.get('/client/loyalty-info'); 
            setLoyaltyData(response.data);
        } catch (err) {
            console.error("Lỗi:", err);
            setError("Hệ thống đang bảo trì, vui lòng quay lại sau.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLoyaltyInfo();
    }, []);

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(Number(amount || 0)); 
    };

    // 👇 LẤY DỮ LIỆU TỪ loyaltyData (ƯU TIÊN) HOẶC user (FALLBACK)
    const info = loyaltyData?.loyalty_info || {
        id: user?.id,
        loyalty_points: user?.loyalty_points || 0,
        lifetime_revenue: user?.lifetime_revenue || 0, // Dùng cái mới nhất từ server
        customer_level: user?.customer_level || 'Standard'
    };

    const currentLevelKey = info.customer_level || 'Standard';
    
    const tierStyle = TIER_LEVELS.find(t => t.key === currentLevelKey) || TIER_LEVELS[0];
    const tierBenefits = LEVEL_CONFIG[currentLevelKey]?.benefits || [];
    
    // Tính toán tiến độ dựa trên lifetime_revenue MỚI NHẤT
    const calculateProgress = (currentRevenue) => {
        const nextTier = TIER_LEVELS.find(t => t.min > currentRevenue);
        if (!nextTier) return { percent: 100, remaining: 0, nextLabel: "Max Level", nextObj: null }; 

        const currentTierObj = [...TIER_LEVELS].reverse().find(t => t.min <= currentRevenue) || TIER_LEVELS[0];
        
        const totalGap = nextTier.min - currentTierObj.min;
        const currentProgress = currentRevenue - currentTierObj.min;
        const percent = Math.min(100, Math.max(0, (currentProgress / totalGap) * 100));
        
        return {
            percent: percent,
            remaining: nextTier.min - currentRevenue,
            nextLabel: nextTier.label,
            nextObj: nextTier 
        };
    };

    const progress = calculateProgress(info.lifetime_revenue || 0);
    const nextTierConfig = progress.nextObj ? LEVEL_CONFIG[progress.nextObj.key] : null;

    const filteredTransactions = useMemo(() => {
        if (!loyaltyData) return [];
        let data = loyaltyData.transactions.data || [];
        if (filterType === 'earned') return data.filter(t => t.points_change > 0);
        if (filterType === 'redeemed') return data.filter(t => t.points_change < 0);
        return data;
    }, [loyaltyData, filterType]);
    
    if (loading) return (
        <div className="flex flex-col items-center justify-center py-32 bg-[#FCFDFF]">
            <div className="w-10 h-10 border-4 border-indigo-50 border-t-indigo-600 rounded-full animate-spin"></div>
            <p className="mt-4 text-slate-400 font-bold text-xs uppercase tracking-widest">Đang tải dữ liệu...</p>
        </div>
    );

    if (error) return (
        <div className="max-w-md mx-auto my-20 p-8 text-center bg-white rounded-[2rem] border border-slate-100 shadow-xl">
            <p className="text-slate-500 text-sm mb-6">{error}</p>
            <button onClick={fetchLoyaltyInfo} className="px-6 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold uppercase tracking-widest">Thử lại</button>
        </div>
    );

    return (
        <div className="max-w-6xl mx-auto p-6 md:p-12 font-sans bg-[#FCFDFF]">
            
            {/* HEADER */}
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-12 gap-6">
                <div>
                    <span className="text-indigo-600 font-black text-[11px] uppercase tracking-[0.2em] mb-2 block">Chương Trình Khách Hàng Thân Thiết</span>
                    <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight flex items-center gap-3">
                        Hạng thành viên <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">& Ưu đãi</span>
                    </h1>
                </div>
                
                <div 
                    onClick={() => navigate('/rewards')} 
                    className="flex items-center gap-2 p-1.5 bg-white border border-slate-200 rounded-2xl shadow-sm cursor-pointer hover:border-indigo-300 transition-all hover:scale-105 active:scale-95 group"
                >
                    <div className="bg-indigo-600 p-2 rounded-xl text-white group-hover:bg-indigo-700 transition-colors">
                        <Gift size={18} />
                    </div>
                    <div className="pr-4">
                        <p className="text-[10px] font-bold text-slate-400 uppercase leading-none">Ví Voucher</p>
                        <p className="text-[13px] font-bold text-slate-800 flex items-center gap-1">
                            Xem quà của bạn <ArrowUpRight size={12} className="text-indigo-500"/>
                        </p>
                    </div>
                </div>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                
                {/* LEFT SIDE: THẺ & TIẾN ĐỘ */}
                <div className="lg:col-span-5 space-y-8">
                    
                    {/* 1. THẺ THÀNH VIÊN VIP */}
                    <div className={`aspect-[1.6/1] w-full rounded-[2.5rem] shadow-2xl relative overflow-hidden group transition-all duration-500 hover:scale-[1.02] bg-gradient-to-br ${tierStyle.color} p-8 flex flex-col justify-between ${tierStyle.text || 'text-white'}`}>
                        <div className="absolute top-[-20%] right-[-10%] w-64 h-64 bg-white/10 rounded-full blur-[60px]"></div>
                        <div className="absolute bottom-0 left-0 w-full h-1/2 bg-black/5 backdrop-blur-[2px]"></div>
                        
                        <div className="flex justify-between items-start relative z-10">
                            <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/30">
                                {React.cloneElement(tierStyle.icon, { size: 24, strokeWidth: 2.5 })}
                            </div>
                            <div className="text-right">
                                <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-70">PetSpa. Priority</p>
                                <Crown className="ml-auto mt-2 opacity-40" size={32} />
                            </div>
                        </div>

                        <div className="relative z-10">
                            <h2 className="text-3xl font-black tracking-tighter mb-1">{tierStyle.label}</h2>
                            <p className="text-xs font-bold uppercase tracking-widest opacity-60">Thành viên chính thức</p>
                        </div>

                        <div className="flex justify-between items-end relative z-10 pt-4 border-t border-white/10">
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-widest opacity-60 mb-1">Mã thẻ</p>
                                <div className="flex items-center gap-2 cursor-pointer" onClick={() => setShowId(!showId)}>
                                    <p className="text-sm font-mono font-bold tracking-[0.2em]">
                                        {showId 
                                            ? String(info.id || 0).padStart(12, '0') 
                                            : `**** **** ${String(info.id || 0).padStart(4, '0')}`}
                                    </p>
                                    <div className="opacity-60 hover:opacity-100 transition-opacity">
                                        {showId ? <EyeOff size={14}/> : <Eye size={14}/>}
                                    </div>
                                </div>
                            </div>
                            <div className="w-10 h-7 rounded bg-gradient-to-br from-yellow-200 to-yellow-500 opacity-80 flex items-center justify-center border border-yellow-600/30">
                                <div className="w-6 h-4 border border-black/20 rounded-sm"></div>
                            </div>
                        </div>
                    </div>

                    {/* 2. THANH TIẾN ĐỘ & ĐỘNG LỰC */}
                    {progress.remaining > 0 ? (
                        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-20 h-20 bg-indigo-50 rounded-bl-full -mr-4 -mt-4 z-0"></div>

                            <div className="relative z-10">
                                <div className="flex justify-between items-end mb-3">
                                    <div>
                                        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">Mục tiêu tiếp theo</p>
                                        <p className="text-lg font-black text-slate-800 flex items-center gap-2">
                                            Lên {progress.nextLabel} <Sparkles size={16} className="text-yellow-500 fill-yellow-500 animate-pulse"/>
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-[10px] font-medium text-slate-400">Cần tích lũy thêm</p>
                                        <p className="text-lg font-bold text-indigo-600">{formatCurrency(progress.remaining)}</p>
                                    </div>
                                </div>

                                <div className="w-full bg-slate-100 rounded-full h-4 overflow-hidden mb-4 border border-slate-100">
                                    <div 
                                        className="bg-gradient-to-r from-indigo-500 to-purple-500 h-4 rounded-full transition-all duration-1000 ease-out relative" 
                                        style={{ width: `${progress.percent}%` }}
                                    >
                                        <div className="absolute top-0 right-0 bottom-0 w-2 bg-white/30 animate-pulse"></div>
                                    </div>
                                </div>

                                {/* CALL TO ACTION */}
                                <div className="bg-indigo-50/50 rounded-xl p-3 border border-indigo-100">
                                    <p className="text-xs font-bold text-slate-600 mb-2">🎁 Phần thưởng khi thăng hạng:</p>
                                    <div className="flex gap-2 overflow-x-auto custom-scrollbar pb-1">
                                        <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg border border-indigo-100 shadow-sm min-w-max">
                                            <Gift size={14} className="text-pink-500" />
                                            <span className="text-xs font-bold text-slate-700">
                                                Tặng Voucher <span className="text-pink-600">{progress.nextObj?.voucherValue}</span>
                                            </span>
                                        </div>
                                        {nextTierConfig && nextTierConfig.discount > 0 && (
                                            <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg border border-indigo-100 shadow-sm min-w-max">
                                                <Zap size={14} className="text-yellow-500" />
                                                <span className="text-xs font-bold text-slate-700">
                                                    Giảm <span className="text-indigo-600">{nextTierConfig.discount}%</span> trọn đời
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="bg-gradient-to-r from-yellow-100 to-amber-100 p-6 rounded-3xl border border-yellow-200 text-center">
                            <Crown size={32} className="mx-auto text-yellow-600 mb-2"/>
                            <h3 className="font-black text-yellow-800">Đẳng cấp tối thượng!</h3>
                            <p className="text-xs text-yellow-700 mt-1">Bạn đã đạt hạng cao nhất. Cảm ơn bạn đã đồng hành cùng PetSpa!</p>
                        </div>
                    )}

                    {/* STATS */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm hover:border-indigo-100 transition-colors">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
                                    <Coins size={20} />
                                </div>
                                <span className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Ví điểm</span>
                            </div>
                            <p className="text-3xl font-black text-slate-900 leading-none">{info.loyalty_points.toLocaleString('vi-VN')}</p>
                            <p className="text-[11px] text-slate-400 font-medium mt-2 flex items-center gap-1">
                                <TrendingUp size={10} className="text-green-500" /> Khả dụng đổi thưởng
                            </p>
                        </div>

                        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm hover:border-green-100 transition-colors">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="p-2 bg-green-50 text-green-600 rounded-xl">
                                    <DollarSign size={20} />
                                </div>
                                <span className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Chi tiêu</span>
                            </div>
                            {/* 👇 HIỂN THỊ DỮ LIỆU MỚI NHẤT */}
                            <p className="text-2xl font-black text-slate-900 leading-none truncate">{formatCurrency(info.lifetime_revenue)}</p>
                            <p className="text-[11px] text-slate-400 font-medium mt-2">Tổng doanh thu trọn đời</p>
                        </div>
                    </div>

                    {/* QUYỀN LỢI HIỆN TẠI */}
                    {tierBenefits.length > 0 && (
                        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                            <div className="flex items-center gap-2 mb-4">
                                <div className="p-1.5 bg-yellow-100 text-yellow-700 rounded-lg">
                                    <Star size={16} />
                                </div>
                                <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wider">Đặc quyền của bạn ({tierStyle.label})</h3>
                            </div>
                            <ul className="space-y-3">
                                {tierBenefits.map((benefit, index) => (
                                    <li key={index} className="flex items-center gap-3 text-xs font-bold text-slate-600">
                                        <div className="min-w-[16px] h-4 rounded-full bg-green-100 flex items-center justify-center">
                                            <CheckCircle2 size={10} className="text-green-600" />
                                        </div>
                                        {benefit}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>

                {/* RIGHT SIDE: ACTIVITY */}
                <div className="lg:col-span-7">
                    <div className="bg-white rounded-[2.5rem] border border-slate-200/60 shadow-sm overflow-hidden flex flex-col h-full min-h-[600px]">
                        <div className="p-8 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="flex items-center gap-3">
                                <div className="p-2.5 bg-slate-900 text-white rounded-xl">
                                    <Clock size={20} />
                                </div>
                                <h2 className="text-xl font-black text-slate-900">Lịch sử hoạt động</h2>
                            </div>
                            
                            <div className="flex bg-slate-100 p-1 rounded-xl">
                                <button onClick={() => setFilterType('all')} className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all ${filterType === 'all' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}>Tất cả</button>
                                <button onClick={() => setFilterType('earned')} className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all ${filterType === 'earned' ? 'bg-white text-green-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}>Tích điểm</button>
                                <button onClick={() => setFilterType('redeemed')} className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all ${filterType === 'redeemed' ? 'bg-white text-red-500 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}>Đổi quà</button>
                            </div>
                        </div>
                        
                        <div className="flex-1 overflow-y-auto custom-scrollbar">
                            {filteredTransactions.length > 0 ? (
                                <div className="divide-y divide-slate-50 px-4">
                                    {filteredTransactions.map((tx) => (
                                        <div key={tx.id} className="group p-5 flex items-center justify-between hover:bg-slate-50/80 transition-all rounded-2xl my-1 animate-fade-in-up">
                                            <div className="flex items-center gap-4">
                                                <div className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110 ${tx.points_change > 0 ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                                                    {tx.points_change > 0 ? <ArrowUpRight size={20} /> : <ArrowDownLeft size={20} />}
                                                </div>
                                                <div>
                                                    <p className="text-[14px] font-bold text-slate-800 mb-1">{tx.reason}</p>
                                                    <p className="text-[11px] font-medium text-slate-400 flex items-center gap-1">
                                                        <Clock size={10} /> {new Date(tx.transaction_date).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <span className={`text-[15px] font-black tabular-nums ${tx.points_change > 0 ? 'text-green-600' : 'text-red-500'}`}>
                                                    {tx.points_change > 0 ? `+${tx.points_change}` : tx.points_change}
                                                </span>
                                                <p className="text-[10px] font-bold text-slate-300 uppercase tracking-tighter">Points</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="flex flex-col items-center justify-center h-full py-20 text-center opacity-40">
                                    <div className="bg-slate-50 p-4 rounded-full mb-3"><Filter size={32} className="text-slate-300" /></div>
                                    <p className="text-sm font-bold text-slate-500">Không tìm thấy giao dịch nào</p>
                                </div>
                            )}
                        </div>

                        <div className="p-6 bg-slate-50/50 border-t border-slate-100">
                            <div className="flex items-center gap-2 text-[11px] font-bold text-slate-400 uppercase tracking-widest justify-center">
                                <ShieldCheck size={14} className="text-green-500" />
                                Bảo mật & xác thực bởi hệ thống PetSpa
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <style dangerouslySetInnerHTML={{ __html: `
                .custom-scrollbar::-webkit-scrollbar { width: 4px; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background: #E2E8F0; border-radius: 10px; }
                .animate-fade-in-up { animation: fadeInUp 0.4s ease-out forwards; }
                @keyframes fadeInUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
            `}} />
        </div>
    );
}

export default LoyaltyPoints;