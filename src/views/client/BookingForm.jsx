import React, { useState, useEffect, useMemo, useRef } from 'react';
import axiosClient from '../../api/axiosClient';
import { useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import 'react-toastify/dist/ReactToastify.css';
import { 
    Calendar, Clock, DollarSign, User, PawPrint, Award, 
    CheckCircle2, ArrowRight, Sparkles, Loader2, Hourglass, Ticket, ArrowUpRight,
    Info, X, Gift, ShieldCheck
} from "lucide-react";
import moment from 'moment';

export default function BookingForm() {
    // --- STATE LOGIC ---
    const [pets, setPets] = useState([]);
    const [services, setServices] = useState([]);
    const [staffs, setStaffs] = useState([]); 
    const [slots, setSlots] = useState([]);
    const [loading, setLoading] = useState(false);
    const [isCalculating, setIsCalculating] = useState(false); 
    const [paymentMethod, setPaymentMethod] = useState('cash');
    const [userLoyaltyPoints, setUserLoyaltyPoints] = useState(0); 
    const [customerLevel, setCustomerLevel] = useState('Standard'); // Lưu hạng thành viên
    
    // Voucher State
    const [vouchers, setVouchers] = useState([]); 
    const [selectedVoucher, setSelectedVoucher] = useState(null); 
    const [voucherDetail, setVoucherDetail] = useState(null);

    const [priceData, setPriceData] = useState({
        base_price: 0,
        discount_amount: 0,
        tier_discount: 0,      // 🔥 [MỚI]
        voucher_discount: 0,   // 🔥 [MỚI]
        birthday_discount: 0,  // 🔥 [MỚI]
        points_used_for_discount: 0,
        final_price: 0,
    });
    
    const [formData, setFormData] = useState({
        pet_id: "",
        service_ids: [], 
        staff_id: "",
        date: "",
        time: "",
        note: ""
    });

    const navigate = useNavigate();
    const pollingInterval = useRef(null);

    // Cleanup khi component unmount
    useEffect(() => {
        return () => {
            if (pollingInterval.current) clearInterval(pollingInterval.current);
        };
    }, []);

   const formatCurrency = (amount) => {
    return new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND'
    }).format(amount || 0);
};

    // --- FETCH DATA ---
    useEffect(() => {
        axiosClient.get('/my-pets').then(({data}) => {
            const petsArray = Array.isArray(data) ? data : [];
            setPets(petsArray);
        }).catch(() => toast.error("Vui lòng đăng nhập để đặt lịch"));

        axiosClient.get('/services').then(({data}) => setServices(data));
        
        axiosClient.get('/stylists').then(({data}) => {
            const staffWithRoles = data.map(st => ({
                ...st,
                role: (st.name.includes('Lễ Tân') || st.role === 'staff') ? 'staff' : 'vet' 
            }));
            setStaffs(staffWithRoles);
        });
        
        axiosClient.get('/client/loyalty-info').then(({data}) => {
            const points = data.loyalty_info ? data.loyalty_info.loyalty_points : (data.loyalty_points || 0);
            const level = data.loyalty_info ? data.loyalty_info.customer_level : (data.customer_level || 'Standard');
            setUserLoyaltyPoints(points);
            setCustomerLevel(level);
        }).catch(() => {});

        axiosClient.get('/my-vouchers').then(({data}) => {
            setVouchers(data || []);
        }).catch(() => {});
    }, []);

    // --- MEMOIZED DATA ---
    const selectedPet = useMemo(() => pets.find(p => p.id == formData.pet_id), [formData.pet_id, pets]);

    const hasVetService = useMemo(() => {
        return formData.service_ids.some(id => {
            const s = services.find(srv => srv.id === id);
            return s && s.type === 'vet_exam';
        });
    }, [formData.service_ids, services]);

    const filteredStaffs = useMemo(() => {
        if (!staffs || staffs.length === 0) return [];
        const vets = staffs.filter(st => st.role === 'vet');
        const pureStaffs = staffs.filter(st => st.role === 'staff' && !st.name.includes('Lễ Tân'));
        if (hasVetService) return vets; 
        return pureStaffs;
    }, [staffs, hasVetService]);

    const totalDuration = useMemo(() => {
        return formData.service_ids.reduce((total, id) => {
            const s = services.find(srv => srv.id === id);
            return total + (s ? s.duration_minutes : 0);
        }, 0);
    }, [formData.service_ids, services]);

    const endTimeEstimate = useMemo(() => {
        if (!formData.time || totalDuration === 0) return null;
        const [hours, minutes] = formData.time.split(':').map(Number);
        const d = new Date();
        d.setHours(hours, minutes + totalDuration);
        const endH = d.getHours().toString().padStart(2, '0');
        const endM = d.getMinutes().toString().padStart(2, '0');
        return `${endH}:${endM}`;
    }, [formData.time, totalDuration]);

    // --- HANDLERS ---
    const handleServiceChange = (serviceId) => {
        setFormData(prev => {
            const currentIds = prev.service_ids;
            let newIds;
            if (currentIds.includes(serviceId)) {
                newIds = currentIds.filter(id => id !== serviceId);
            } else {
                newIds = [...currentIds, serviceId];
            }
            return { ...prev, service_ids: newIds, staff_id: "", time: "" };
        });
    };

    const fetchSlots = (date, staffId) => {
        if (!date) return;
        let url = `/slots-check?date=${date}`;
        if (staffId) url += `&staff_id=${staffId}`;
        axiosClient.get(url).then(({data}) => {
            setSlots(data.available_slots);
        });
    };

    const handleDateChange = (e) => {
        const date = e.target.value;
        setFormData(prev => ({...prev, date, time: ""}));
        fetchSlots(date, formData.staff_id);
    };

    const handleStaffChange = (e) => {
        const staffId = e.target.value;
        setFormData(prev => ({...prev, staff_id: staffId, time: ""}));
        if (formData.date) fetchSlots(formData.date, staffId);
    };
    
    const handleToggleVoucher = (voucher) => {
        const minOrder = parseFloat(voucher.min_order_value || 0); 
        if (priceData.base_price < minOrder) {
            toast.warn(`Đơn hàng chưa đủ ${formatCurrency(minOrder)} để dùng voucher này.`);
            return;
        }

        if (selectedVoucher && selectedVoucher.id === voucher.id) {
            setSelectedVoucher(null);
        } else {
            setSelectedVoucher(voucher);
        }
    };

    // --- TÍNH TIỀN ---
    useEffect(() => {
        if (!formData.pet_id || formData.service_ids.length === 0) {
            setPriceData({ base_price: 0, discount_amount: 0, tier_discount: 0, voucher_discount: 0, birthday_discount: 0, points_used_for_discount: 0, final_price: 0 });
            return;
        }

        setIsCalculating(true);
        const timer = setTimeout(async () => {
            try {
                if (selectedVoucher) {
                    const tempBasePriceResponse = await axiosClient.post('/calculate-price', {
                        pet_id: formData.pet_id,
                        service_ids: formData.service_ids,
                        points_to_redeem: 0,
                        voucher_code: null 
                    });
                    
                    const currentBasePrice = tempBasePriceResponse.data.base_price;
                    const minOrder = parseFloat(selectedVoucher.min_order_value || 0);

                    if (currentBasePrice < minOrder) {
                        setSelectedVoucher(null);
                        toast.info(`Đã bỏ voucher ${selectedVoucher.code} vì không đủ điều kiện đơn hàng.`);
                    }
                }

                const { data } = await axiosClient.post('/calculate-price', {
                    pet_id: formData.pet_id,
                    service_ids: formData.service_ids,
                    points_to_redeem: 0, 
                    voucher_code: selectedVoucher ? selectedVoucher.code : null 
                });
                setPriceData(data);
            } catch (error) {
                console.error("Lỗi tính tiền:", error);
            } finally {
                setIsCalculating(false);
            }
        }, 500);

        return () => clearTimeout(timer);
    }, [formData.pet_id, formData.service_ids, selectedVoucher]); 

    const isSlotValid = (timeStr) => {
        const selectedDate = new Date(formData.date);
        const today = new Date();
        if (selectedDate.setHours(0,0,0,0) > today.setHours(0,0,0,0)) return true; 
        if (selectedDate.toDateString() === today.toDateString()) {
            const [hour] = timeStr.split(':').map(Number);
            return hour > new Date().getHours();
        }
        return false;
    };

    // --- SUBMIT ---
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.pet_id) return toast.error("🐶 Bạn quên chọn bé cưng rồi nè!");
        if (formData.service_ids.length === 0) return toast.error("✨ Vui lòng chọn ít nhất 1 dịch vụ!");
        if (!formData.date) return toast.error("📅 Bạn chưa chọn ngày hẹn!");
        if (!formData.time) return toast.warn("⏰ Vui lòng chọn khung giờ trống phù hợp!");
        
        if (hasVetService && !formData.staff_id) {
             return toast.error("👨‍⚕️ Dịch vụ Khám bệnh yêu cầu phải chọn Bác sĩ cụ thể.");
        }
        
        if (!isSlotValid(formData.time)) {
            return toast.error("⛔ Khung giờ này đã qua hoặc không hợp lệ. Vui lòng chọn lại.");
        }

        if (selectedPet && (selectedPet.weight === null || selectedPet.weight <= 0)) {
             toast.warn("⚠️ Bé cưng chưa có cân nặng, giá có thể chưa chính xác. Nhân viên sẽ cân lại tại Spa.");
        }

        if (priceData.final_price <= 0 && paymentMethod === 'vnpay') {
             toast.info("Đơn hàng 0đ sẽ được xác nhận ngay lập tức.");
        }

        if (pollingInterval.current) clearInterval(pollingInterval.current);
        setLoading(true);
        
        const payload = { 
            ...formData, 
            staff_id: formData.staff_id || null,
            booking_time: `${formData.date} ${formData.time}`,
            points_to_redeem: 0, 
            note: formData.note,
            payment_method: paymentMethod, 
            final_price: priceData.final_price,
            voucher_code: selectedVoucher ? selectedVoucher.code : null
        };

        try {
            const response = await axiosClient.post('/bookings', payload);
            
            // 👇 LOGIC VNPAY MỚI (CHUYỂN HƯỚNG THẲNG)
            if (paymentMethod === 'vnpay' && response.data.vnpay_url && priceData.final_price > 0) {
                
                toast.info("Đang chuyển sang cổng thanh toán VNPAY...");

                // Chuyển hướng ngay trên tab hiện tại sau 1.5s
                setTimeout(() => {
                    window.location.href = response.data.vnpay_url;
                }, 1500);

                return; // Dừng hàm tại đây, không làm gì thêm
            }

            // 👇 LOGIC THANH TOÁN TIỀN MẶT
            toast.success("🎉 Đặt lịch thành công! Cảm ơn bạn.");
            setTimeout(() => navigate('/my-history'), 1500);
            setLoading(false);

        } catch (err) {
            const serverMessage = err.response?.data?.message;
            if (err.response?.status === 409) {
                 toast.error("⚠️ Giờ này vừa có người đặt mất rồi! Vui lòng chọn giờ khác.");
                 fetchSlots(formData.date, formData.staff_id);
            } else if (serverMessage) {
                 toast.error(`Lỗi: ${serverMessage}`);
            } else {
                 toast.error("🚨 Có lỗi xảy ra. Vui lòng thử lại sau.");
            }
            setLoading(false);
        }
    };

    const getPetImage = (pet) => pet.image ? pet.image : `https://ui-avatars.com/api/?name=${pet.name}&background=random`;

    return (
        <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8 font-sans">
            <ToastContainer position="top-center" theme="colored" />
            
            <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
                
                {/* --- CỘT TRÁI: FORM NHẬP LIỆU --- */}
                <div className="lg:col-span-8 space-y-6">
                    
                    {/* Header */}
                    <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 flex items-center justify-between">
                        <div>
                            <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                                <Sparkles className="text-yellow-500" /> Đặt Lịch Spa & Khám
                            </h1>
                            <p className="text-slate-500 text-sm mt-1">Chăm sóc bé cưng với dịch vụ 5 sao chuẩn quốc tế.</p>
                        </div>
                        <div className="hidden sm:block text-right">
                            <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Thành viên</p>
                            <div className="flex items-center gap-1 text-indigo-600 font-bold">
                                <Award size={16} /> {userLoyaltyPoints.toLocaleString()} điểm
                            </div>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        
                        {/* 1. CHỌN PET & DỊCH VỤ */}
                        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
                            <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                                <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 text-sm">1</div>
                                Thông Tin Cơ Bản
                            </h2>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Chọn Pet */}
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-3">Chọn Bé Cưng</label>
                                    <div className="grid grid-cols-2 gap-3 max-h-48 overflow-y-auto pr-1 custom-scrollbar">
                                        {pets.map(pet => (
                                            <div 
                                                key={pet.id}
                                                onClick={() => setFormData({...formData, pet_id: pet.id})}
                                                className={`cursor-pointer p-3 rounded-xl border transition-all flex items-center gap-3
                                                    ${formData.pet_id == pet.id 
                                                        ? 'border-indigo-500 bg-indigo-50 ring-2 ring-indigo-200' 
                                                        : 'border-slate-200 hover:border-indigo-300 hover:bg-slate-50'
                                                    }`}
                                            >
                                                <img src={getPetImage(pet)} alt={pet.name} className="w-10 h-10 rounded-full object-cover shadow-sm" />
                                                <div className="min-w-0">
                                                    <p className="font-bold text-sm truncate text-slate-800">{pet.name}</p>
                                                    <p className="text-xs text-slate-500">{pet.weight}kg</p>
                                                </div>
                                                {formData.pet_id == pet.id && <CheckCircle2 size={16} className="text-indigo-600 ml-auto" />}
                                            </div>
                                        ))}
                                        <div className="border border-dashed border-slate-300 rounded-xl p-3 flex items-center justify-center text-slate-400 hover:text-indigo-500 hover:border-indigo-400 cursor-pointer transition" onClick={() => navigate('/profile')}>
                                            <span className="text-xs font-bold">+ Thêm bé mới</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Chọn Dịch Vụ */}
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-3 flex justify-between">
                                        <span>Chọn Dịch Vụ</span>
                                        {totalDuration > 0 && (
                                            <span className="text-indigo-600 text-xs flex items-center gap-1 bg-indigo-50 px-2 py-0.5 rounded-full">
                                                <Hourglass size={12}/> Tổng: {totalDuration} phút
                                            </span>
                                        )}
                                    </label>
                                    <div className="space-y-2 max-h-48 overflow-y-auto pr-1 custom-scrollbar">
                                        {services.map(sv => {
                                            const isSelected = formData.service_ids.includes(sv.id);
                                            return (
                                                <div 
                                                    key={sv.id}
                                                    onClick={() => handleServiceChange(sv.id)}
                                                    className={`cursor-pointer p-3 rounded-xl border transition-all flex justify-between items-center
                                                        ${isSelected 
                                                            ? 'border-indigo-500 bg-indigo-50 ring-2 ring-indigo-200' 
                                                            : 'border-slate-200 hover:border-indigo-300 hover:bg-slate-50'
                                                        }`}
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <div className={`p-2 rounded-lg ${sv.type === 'vet_exam' ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'}`}>
                                                            {sv.type === 'vet_exam' ? <User size={16}/> : <PawPrint size={16}/>}
                                                        </div>
                                                        <div>
                                                            <p className="font-bold text-sm text-slate-800">{sv.name}</p>
                                                            <p className="text-xs text-slate-500">
                                                                {sv.duration_minutes} phút 
                                                                {sv.prices && sv.prices.length > 0 && ` • Từ ${formatCurrency(sv.prices[0].price)}`}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    {isSelected && <CheckCircle2 size={18} className="text-indigo-600" />}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* 2. CHỌN THỜI GIAN & NHÂN VIÊN */}
                        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
                            <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                                <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 text-sm">2</div>
                                Thời Gian & Nhân Viên
                            </h2>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">Ngày Hẹn</label>
                                    <div className="relative group">
                                        <Calendar className="absolute left-3 top-3 text-slate-400 group-focus-within:text-indigo-500 transition" size={20} />
                                        <input 
                                            type="date" 
                                            className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition outline-none font-medium text-slate-700"
                                            onChange={handleDateChange} 
                                            min={new Date().toISOString().split("T")[0]} 
                                            required 
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                                        {hasVetService ? 'Bác Sĩ (Bắt buộc do có Khám bệnh)' : 'Stylist (Tùy chọn)'}
                                    </label>
                                    <div className="relative group">
                                        <User className="absolute left-3 top-3 text-slate-400 group-focus-within:text-indigo-500 transition" size={20} />
                                        <select 
                                            className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition outline-none font-medium text-slate-700 appearance-none bg-white"
                                            onChange={handleStaffChange} 
                                            value={formData.staff_id}
                                        >
                                            <option value="">-- Ngẫu nhiên --</option>
                                            {filteredStaffs.map(st => (
                                                <option key={st.id} value={st.id}>{st.name} {st.role === 'vet' ? '(Bác sĩ)' : '(Stylist)'}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                            </div>

                            {/* Slot Picker */}
                            {formData.date ? (
                                <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                                    <p className="text-xs font-bold text-slate-500 uppercase mb-3 flex items-center gap-2">
                                        <Clock size={14}/> Khung giờ trống
                                    </p>
                                    <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                                        {slots.filter(isSlotValid).map(slot => (
                                            <button 
                                                type="button" 
                                                key={slot} 
                                                onClick={() => setFormData({...formData, time: slot})}
                                                className={`py-2 px-1 text-sm font-bold rounded-lg transition-all border
                                                    ${formData.time === slot 
                                                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-md transform scale-105' 
                                                        : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-400 hover:text-indigo-600'
                                                    }`}
                                            >
                                                {slot}
                                            </button>
                                        ))}
                                    </div>
                                    {slots.filter(isSlotValid).length === 0 && (
                                        <p className="text-center text-sm text-red-500 py-2 italic">Rất tiếc, ngày này đã kín lịch. Vui lòng chọn ngày khác.</p>
                                    )}
                                </div>
                            ) : (
                                <div className="text-center p-6 bg-slate-50 rounded-xl border border-dashed border-slate-300 text-slate-400 text-sm">
                                    Vui lòng chọn ngày để xem giờ trống
                                </div>
                            )}
                        </div>

                        {/* 3. THANH TOÁN & GHI CHÚ */}
                        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
                            <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                                <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 text-sm">3</div>
                                Thanh Toán & Ưu Đãi
                            </h2>

                            {vouchers.length > 0 && (
                                <div className="mb-6">
                                    <label className="text-sm font-bold text-slate-700 flex items-center gap-2 mb-2">
                                        <Ticket size={18} className="text-indigo-600"/> Áp dụng Voucher
                                    </label>
                                    
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-48 overflow-y-auto custom-scrollbar p-1">
                                        {vouchers.map(v => {
                                            const isSelected = selectedVoucher && selectedVoucher.id === v.id;
                                            const minOrder = parseFloat(v.min_order_value || 0); 
                                            const isEligible = priceData.base_price >= minOrder;

                                            return (
                                                <div 
                                                    key={v.id}
                                                    className={`relative border rounded-xl p-3 flex flex-col gap-2 transition-all
                                                        ${!isEligible ? 'opacity-50 cursor-not-allowed bg-slate-50' : 'cursor-pointer bg-white hover:border-indigo-300'}
                                                        ${isSelected ? 'border-indigo-500 bg-indigo-50 ring-1 ring-indigo-200' : 'border-slate-200'}
                                                    `}
                                                    onClick={() => isEligible && handleToggleVoucher(v)}
                                                >
                                                    <div className="flex items-center justify-between">
                                                        <div className="flex flex-col">
                                                            <span className="font-bold text-indigo-700 text-sm">{v.code}</span>
                                                            <span className="text-xs text-slate-600 font-medium">{v.name}</span>
                                                        </div>
                                                        <button 
                                                            type="button"
                                                            onClick={(e) => {
                                                                e.stopPropagation(); 
                                                                setVoucherDetail(v);
                                                            }}
                                                            className="p-1 text-slate-400 hover:text-indigo-600 transition-colors"
                                                        >
                                                            <Info size={16} />
                                                        </button>
                                                    </div>
                                                    
                                                    <div className="flex justify-between items-center mt-1">
                                                        <span className="text-[10px] text-slate-400">HSD: {moment(v.expires_at).format('DD/MM/YYYY')}</span>
                                                        {isSelected && <CheckCircle2 size={16} className="text-indigo-600"/>}
                                                    </div>
                                                    {!isEligible && (
                                                        <p className="text-[10px] text-red-500 font-bold flex items-center gap-1">
                                                            <X size={10}/> Đơn tối thiểu: {formatCurrency(minOrder)}
                                                        </p>
                                                    )}
                                                </div>
                                            )
                                        })}
                                    </div>
                                    {selectedVoucher && (
                                        <p className="text-xs text-green-600 font-medium mt-2">
                                            ✅ Đang dùng: <span className="font-bold">{selectedVoucher.name}</span>
                                        </p>
                                    )}
                                </div>
                            )}

                            {/* POPUP CHI TIẾT VOUCHER */}
                            {voucherDetail && (
                                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
                                    <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 relative animate-in zoom-in-95 duration-200">
                                        <button 
                                            onClick={() => setVoucherDetail(null)} 
                                            className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"
                                        >
                                            <X size={20} />
                                        </button>
                                        <div className="text-center mb-6">
                                            <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-3 text-indigo-600">
                                                <Ticket size={24} />
                                            </div>
                                            <h3 className="text-lg font-bold text-slate-800">{voucherDetail.name}</h3>
                                            <p className="text-sm font-mono text-indigo-600 font-bold bg-indigo-50 px-3 py-1 rounded-lg inline-block mt-2">
                                                {voucherDetail.code}
                                            </p>
                                        </div>
                                        <div className="space-y-3 text-sm text-slate-600">
                                            <div className="flex justify-between border-b border-slate-100 pb-2">
                                                <span>Giảm giá:</span>
                                                <span className="font-bold text-green-600">
                                                    {voucherDetail.discount_type === 'percent' ? `${voucherDetail.discount_value}%` : formatCurrency(voucherDetail.discount_value)}
                                                </span>
                                            </div>
                                            <div className="flex justify-between border-b border-slate-100 pb-2">
                                                <span>Đơn tối thiểu:</span>
                                                <span className="font-bold">{formatCurrency(voucherDetail.min_order_value || 0)}</span>
                                            </div>
                                            <div className="flex justify-between border-b border-slate-100 pb-2">
                                                <span>Hạn sử dụng:</span>
                                                <span className="font-bold">{moment(voucherDetail.expires_at).format('DD/MM/YYYY')}</span>
                                            </div>
                                        </div>
                                        <button 
                                            onClick={() => setVoucherDetail(null)}
                                            className="w-full mt-6 py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-colors"
                                        >
                                            Đóng
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* Ghi chú */}
                            <div className="mb-6">
                                <label className="block text-sm font-semibold text-slate-700 mb-2">Ghi chú thêm</label>
                                <textarea
                                    className="w-full p-3 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition outline-none text-sm"
                                    rows="2" 
                                    value={formData.note} 
                                    onChange={e => setFormData({...formData, note: e.target.value})} 
                                    placeholder="Ví dụ: Bé sợ người lạ, da nhạy cảm..."
                                ></textarea>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div 
                                    onClick={() => setPaymentMethod('cash')}
                                    className={`cursor-pointer p-4 rounded-xl border transition-all flex items-center gap-3
                                        ${paymentMethod === 'cash' 
                                            ? 'border-indigo-600 bg-indigo-50 shadow-md ring-1 ring-indigo-200' 
                                            : 'border-slate-200 bg-white hover:bg-slate-50'
                                        }`}
                                >
                                    <div className="w-5 h-5 rounded-full border-2 border-slate-300 flex items-center justify-center">
                                        {paymentMethod === 'cash' && <div className="w-2.5 h-2.5 rounded-full bg-indigo-600"></div>}
                                    </div>
                                    <span className="font-bold text-slate-700">Thanh Toán Tại Cửa Hàng</span>
                                </div>

                                <div 
                                    onClick={() => setPaymentMethod('vnpay')}
                                    className={`cursor-pointer p-4 rounded-xl border transition-all flex items-center gap-3
                                        ${paymentMethod === 'vnpay' 
                                            ? 'border-blue-600 bg-blue-50 shadow-md ring-1 ring-blue-200' 
                                            : 'border-slate-200 bg-white hover:bg-slate-50'
                                        }`}
                                >
                                    <div className="w-5 h-5 rounded-full border-2 border-slate-300 flex items-center justify-center">
                                        {paymentMethod === 'vnpay' && <div className="w-2.5 h-2.5 rounded-full bg-blue-600"></div>}
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="font-bold text-slate-700">VNPAY / Banking</span>
                                        <span className="text-[10px] text-slate-500">Quét mã QR tiện lợi</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                    </form>
                </div>

                {/* --- CỘT PHẢI: TỔNG QUAN (CHI TIẾT GIẢM GIÁ) --- */}
                <div className="lg:col-span-4">
                    <div className="sticky top-6 space-y-6">
                        
                        <div className="bg-indigo-900 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500 rounded-full blur-3xl opacity-30 pointer-events-none"></div>
                            
                            <h2 className="text-xl font-bold mb-6 flex items-center gap-2 relative z-10 text-yellow-400">
                                <DollarSign size={22}/> Tóm Tắt Thanh Toán
                            </h2>

                            <div className="space-y-4 text-indigo-100 text-sm relative z-10 border-b border-indigo-700/50 pb-4 mb-4">
                                <div className="flex justify-between">
                                    <span>Giá dịch vụ gốc:</span>
                                    <span className="font-medium text-white">
                                        {isCalculating ? <Loader2 size={14} className="animate-spin inline"/> : formatCurrency(priceData.base_price)}
                                    </span>
                                </div>

                                {/* 🔥 CHI TIẾT GIẢM GIÁ HIỆN Ở ĐÂY */}
                                {priceData.discount_amount > 0 && (
                                    <div className="space-y-2 mt-2 pt-2 border-t border-indigo-800/50">
                                        <p className="text-[10px] font-black uppercase tracking-widest text-indigo-300">Chi tiết ưu đãi:</p>
                                        
                                        {/* 1. Giảm hạng thành viên */}
                                        {priceData.tier_discount > 0 && (
                                            <div className="flex justify-between text-sky-300">
                                                <span className="flex items-center gap-1"><ShieldCheck size={12}/> Hạng {customerLevel}:</span>
                                                <span className="font-bold">- {formatCurrency(priceData.tier_discount)}</span>
                                            </div>
                                        )}

                                        {/* 2. Giảm Voucher */}
                                        {priceData.voucher_discount > 0 && (
                                            <div className="flex justify-between text-emerald-400">
                                                <span className="flex items-center gap-1"><Ticket size={12}/> Voucher:</span>
                                                <span className="font-bold">- {formatCurrency(priceData.voucher_discount)}</span>
                                            </div>
                                        )}

                                        {/* 3. Giảm sinh nhật */}
                                        {priceData.birthday_discount > 0 && (
                                            <div className="flex justify-between text-pink-400">
                                                <span className="flex items-center gap-1"><Gift size={12}/> Quà sinh nhật:</span>
                                                <span className="font-bold">- {formatCurrency(priceData.birthday_discount)}</span>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>

                            <div className="flex justify-between items-center relative z-10 mb-6">
                                <div>
                                    <span className="text-xs font-semibold opacity-70 block uppercase tracking-wider">Tổng cộng giảm:</span>
                                    <span className="text-emerald-400 font-bold">-{formatCurrency(priceData.discount_amount)}</span>
                                </div>
                                <div className="text-right">
                                    <span className="text-xs font-semibold opacity-70 block uppercase tracking-wider">Thành tiền:</span>
                                    <span className="text-3xl font-extrabold text-yellow-400 tracking-tight">
                                        {isCalculating ? <Loader2 className="animate-spin"/> : formatCurrency(priceData.final_price)}
                                    </span>
                                </div>
                            </div>

                            <button 
                                onClick={handleSubmit} 
                                disabled={loading || isCalculating}
                                className={`w-full py-4 rounded-xl font-bold text-indigo-950 flex items-center justify-center gap-2 shadow-lg transition-transform active:scale-95
                                    ${loading ? 'bg-slate-300 cursor-wait' : 'bg-yellow-400 hover:bg-yellow-300'}
                                    disabled:opacity-50
                                `}
                            >
                                {loading ? 'Đang xử lý...' : (
                                    <>
                                        Xác Nhận Đặt Lịch <ArrowRight size={20}/>
                                    </>
                                )}
                            </button>
                        </div>

                        {/* Info Preview Card */}
                        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
                            <h3 className="font-bold text-slate-800 mb-4 text-sm uppercase tracking-wider">Thông tin tóm tắt</h3>
                            <div className="space-y-4">
                                <div className="flex items-start gap-3">
                                    <div className="p-2 bg-slate-100 rounded-lg text-slate-500"><PawPrint size={16}/></div>
                                    <div>
                                        <p className="text-xs text-slate-500 font-semibold">Bé cưng</p>
                                        <p className="text-sm font-bold text-slate-800">{pets.find(p => p.id == formData.pet_id)?.name || "---"}</p>
                                    </div>
                                </div>
                                
                                <div className="flex items-start gap-3">
                                    <div className="p-2 bg-slate-100 rounded-lg text-slate-500"><Sparkles size={16}/></div>
                                    <div className="flex-1">
                                        <p className="text-xs text-slate-500 font-semibold mb-1">Dịch vụ ({formData.service_ids.length})</p>
                                        <ul className="list-disc list-inside space-y-1">
                                            {formData.service_ids.map(id => {
                                                const s = services.find(srv => srv.id === id);
                                                return s ? <li key={id} className="text-sm font-bold text-slate-800">{s.name}</li> : null;
                                            })}
                                        </ul>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <div className="p-2 bg-slate-100 rounded-lg text-slate-500"><Clock size={16}/></div>
                                    <div>
                                        <p className="text-xs text-slate-500 font-semibold">Thời gian</p>
                                        <p className="text-sm font-bold text-slate-800">
                                            {formData.time ? `${formData.time} - ${formData.date.split('-').reverse().join('/')}` : "---"}
                                        </p>
                                        {endTimeEstimate && (
                                            <p className="text-xs text-indigo-600 mt-1 font-medium bg-indigo-50 px-2 py-1 rounded-md inline-block">
                                                Dự kiến xong: {endTimeEstimate}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>

            </div>
        </div>
    );
}