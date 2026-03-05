import { useState, useEffect, useRef } from "react";
import { useStateContext } from "../../context/ContextProvider";
import axiosClient, { API_BASE_URL } from "../../api/axiosClient";
import {
    User, Dog, Plus, Trash2, X, Upload, Camera, Pencil, Crown, Gift, Star, 
    Mail, Phone, Cake, MapPin, 
    ChevronRight, CheckCircle2, Scale, Calendar, Sparkles, ShieldCheck,
    Activity, Loader2, Zap, Ticket 
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import 'react-toastify/dist/ReactToastify.css';
import MyVouchers from "./MyVouchers";

// --- 1. CONFIG & UTILS ---

const getResourceImageUrl = (path) => {
    if (!path) return "https://ui-avatars.com/api/?name=User&background=6366f1&color=fff";
    if (path.startsWith('http') || path.startsWith('blob:')) return path;
    
    let cleanPath = path.startsWith('/') ? path.substring(1) : path;
    if (!cleanPath.startsWith('storage/')) cleanPath = `storage/${cleanPath}`;
    
    return `${API_BASE_URL}/${cleanPath}?t=${new Date().getTime()}`;
};

const LEVEL_CONFIG = {
    'Standard': { 
        bg: 'bg-gradient-to-br from-slate-400 to-slate-600', 
        icon: <User size={20} className="text-white"/>, 
        label: 'Thành Viên Mới', 
        benefits: ['Tích điểm 1%', 'Ưu đãi sinh nhật (Giảm 5%)'], // 👈 Cập nhật text
        textClass: 'text-white'
    },
    'Bronze': { 
        bg: 'bg-gradient-to-br from-orange-500 to-amber-700', 
        icon: <Star size={20} className="text-white"/>, 
        label: 'Hạng Đồng', 
        benefits: ['Tích điểm 1%', 'Ưu đãi sinh nhật (Giảm 5%)'],
        textClass: 'text-white'
    },
    'Silver': { 
        bg: 'bg-gradient-to-br from-slate-300 via-slate-100 to-slate-400', 
        icon: <Star size={20} className="text-slate-600"/>, 
        label: 'Hạng Bạc', 
        benefits: ['Tích điểm 2%', 'Giảm 5% Spa', 'Ưu đãi sinh nhật (Giảm 5%)'], 
        textClass: 'text-slate-800' 
    },
    'Gold': { 
        bg: 'bg-gradient-to-br from-yellow-400 via-amber-400 to-yellow-600', 
        icon: <Crown size={20} className="text-white"/>, 
        label: 'Hạng Vàng', 
        benefits: ['Tích điểm 5%', 'Giảm 10% Spa', 'Ưu tiên đặt lịch', 'Ưu đãi sinh nhật (Giảm 5%)'], 
        textClass: 'text-white' 
    },
    'Diamond': { 
        bg: 'bg-gradient-to-br from-blue-600 via-indigo-500 to-cyan-400', 
        icon: <Zap size={20} className="text-white"/>, 
        label: 'Hạng Kim Cương', 
        benefits: ['Tích điểm 10%', 'Giảm 20% Toàn bộ', 'Quà sinh nhật đặc biệt', 'Ưu đãi sinh nhật (Giảm 5%)'],
        textClass: 'text-white'
    }
};

const DEFAULT_PET_FORM = { name: "", species: "dog", weight: "", age_month: "", tags: [] };

const ProfileSkeleton = () => (
    <div className="animate-pulse space-y-4">
        <div className="h-32 bg-slate-200 rounded-[2rem]"></div>
        <div className="h-10 bg-slate-200 rounded-xl w-1/3"></div>
        <div className="h-4 bg-slate-200 rounded-full w-1/2"></div>
    </div>
);

export default function Profile() {
    const { user, setUser } = useStateContext();
    const navigate = useNavigate();
    
    const [activeTab, setActiveTab] = useState("info");
    const [isLoading, setIsLoading] = useState(false); 
    
    const userAvatarRef = useRef(null);
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phone: "",        
        birthday: "",     
        address: "",
        avatar_url: null,
        avatar_file: null
    });

    const [pets, setPets] = useState([]);
    const [isFetchingPets, setIsFetchingPets] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [petForm, setPetForm] = useState(DEFAULT_PET_FORM);
    const [availableTags, setAvailableTags] = useState([]);
    const [editingPetId, setEditingPetId] = useState(null);
    const [petAvatar, setPetAvatar] = useState({ file: null, preview: null });
    const [loyaltyInfo, setLoyaltyInfo] = useState(null);

    useEffect(() => {
        if (user) {
            setFormData({
                name: user.name || "",
                email: user.email || "",
                phone: user.phone || "",           
                birthday: user.birthday || "",     
                address: user.address || "",
                avatar_url: getResourceImageUrl(user.avatar),
                avatar_file: null
            });
        }
    }, [user]);

    useEffect(() => {
        return () => {
            if (formData.avatar_url && formData.avatar_url.startsWith('blob:')) URL.revokeObjectURL(formData.avatar_url);
            if (petAvatar.preview && petAvatar.preview.startsWith('blob:')) URL.revokeObjectURL(petAvatar.preview);
        };
    }, [formData.avatar_url, petAvatar.preview]);

    useEffect(() => {
        const loadData = async () => {
            try {
                const [tagsRes, loyaltyRes, petsRes] = await Promise.allSettled([
                    axiosClient.get("/pet-tags"),
                    axiosClient.get("/client/loyalty-info"),
                    axiosClient.get("/my-pets")
                ]);

                if (tagsRes.status === 'fulfilled') setAvailableTags(tagsRes.value.data || []);
                if (loyaltyRes.status === 'fulfilled') setLoyaltyInfo(loyaltyRes.value.data);
                if (petsRes.status === 'fulfilled') setPets(petsRes.value.data || []);
            } catch (error) {
                console.error("Error loading profile data", error);
            } finally {
                setIsFetchingPets(false);
            }
        };
        loadData();
    }, []);

    const isBirthdayToday = () => {
        if (!user?.birthday) return false;
        const today = new Date();
        const dob = new Date(user.birthday);
        return today.getDate() === dob.getDate() && today.getMonth() === dob.getMonth();
    };

    const isMissingBirthday = () => !user?.birthday;

    const handleUserAvatarSelect = (e) => {
        const file = e.target.files[0];
        if (file) {
            setFormData(prev => ({
                ...prev,
                avatar_file: file,
                avatar_url: URL.createObjectURL(file)
            }));
        }
    };

    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        const data = new FormData();
        data.append('name', formData.name);
        data.append('email', formData.email);
        data.append('phone', formData.phone || '');       
        data.append('birthday', formData.birthday || ''); 
        data.append('address', formData.address || '');
        if (formData.avatar_file) data.append('avatar', formData.avatar_file);
        data.append('_method', 'PUT');

        try {
            const res = await axiosClient.post("/update-profile", data, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setUser({ ...user, ...(res.data.user || res.data) });
            toast.success("Cập nhật hồ sơ thành công! 🎉");
        } catch (err) {
            console.error(err);
            const msg = err.response?.data?.errors ? Object.values(err.response.data.errors)[0][0] : "Lỗi cập nhật.";
            toast.error(msg);
        } finally {
            setIsLoading(false);
        }
    };

    const openModal = (pet = null) => {
        if (pet) {
            setEditingPetId(pet.id);
            setPetForm({
                name: pet.name,
                species: pet.species,
                weight: pet.weight,
                age_month: pet.age_month || "",
                tags: pet.tags?.map(t => t.id) || []
            });
            setPetAvatar({ file: null, preview: getResourceImageUrl(pet.photo) });
        } else {
            setEditingPetId(null);
            setPetForm(DEFAULT_PET_FORM);
            setPetAvatar({ file: null, preview: null });
        }
        setShowModal(true);
    };

    const handlePetAvatarSelect = (e) => {
        const file = e.target.files[0];
        if (file) {
            setPetAvatar({ file, preview: URL.createObjectURL(file) });
        }
    };

    const handleSavePet = async (e) => {
        e.preventDefault();
        if (!petForm.name || !petForm.weight) return toast.warn("Vui lòng nhập Tên và Cân nặng");

        setIsLoading(true);
        const data = new FormData();
        Object.keys(petForm).forEach(key => {
            if (key === 'tags') data.append('tags', JSON.stringify(petForm.tags));
            else data.append(key, petForm[key]);
        });
        if (petAvatar.file) data.append('photo', petAvatar.file);

        try {
            if (editingPetId) {
                data.append('_method', 'PUT');
                await axiosClient.post(`/pets/${editingPetId}`, data, { headers: { 'Content-Type': 'multipart/form-data' } });
                toast.success("Cập nhật thông tin bé thành công! 🐶");
            } else {
                await axiosClient.post('/pets', data, { headers: { 'Content-Type': 'multipart/form-data' } });
                toast.success("Chào đón thành viên mới! 🐱");
            }
            
            const res = await axiosClient.get("/my-pets");
            setPets(res.data || []);
            setShowModal(false);
        } catch (err) {
            console.error(err);
            toast.error("Có lỗi xảy ra khi lưu thông tin thú cưng.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleDeletePet = async (id) => {
        if (!window.confirm("Bạn chắc chắn muốn xóa hồ sơ của bé này? Hành động không thể hoàn tác.")) return;

        try {
            await axiosClient.delete(`/pets/${id}`);
            setPets(prev => prev.filter(p => p.id !== id));
            toast.success("Đã xóa hồ sơ thành công.");
        } catch (err) {
            console.error(err);
            toast.error("Lỗi khi xóa hồ sơ.");
        }
    };

    const currentLevel = user?.customer_level || loyaltyInfo?.level || 'Standard';
    const levelData = LEVEL_CONFIG[currentLevel] || LEVEL_CONFIG['Standard'];

    return (
        <div className="max-w-7xl mx-auto my-8 px-4 sm:px-6 lg:px-8 font-sans bg-[#FCFDFF] min-h-screen">
            <ToastContainer position="top-right" theme="colored" autoClose={3000} />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                
                {/* === LEFT COLUMN: PROFILE CARD === */}
                <div className="lg:col-span-4 space-y-6 animate-in slide-in-from-left duration-500">
                    
                    {/* User Card */}
                    <div className="bg-white rounded-[2rem] shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden relative">
                        <div className="h-32 bg-slate-900 relative overflow-hidden">
                            <div className="absolute inset-0 bg-gradient-to-br from-indigo-600/30 to-purple-600/30"></div>
                            <div className="absolute -right-6 -top-6 text-white/5 rotate-12">
                                <Crown size={180} />
                            </div>
                        </div>

                        <div className="px-6 pb-8 relative flex flex-col items-center">
                            <div className="relative -mt-16 group">
                                <div className="w-32 h-32 p-1 bg-white rounded-[2rem] shadow-2xl">
                                    <img 
                                        src={formData.avatar_url} 
                                        alt="Avatar" 
                                        className="w-full h-full rounded-[1.8rem] object-cover bg-slate-100" 
                                    />
                                </div>
                                <button 
                                    onClick={() => userAvatarRef.current.click()} 
                                    className="absolute -bottom-2 -right-2 p-2.5 bg-slate-900 text-white rounded-xl border-4 border-white shadow-lg hover:bg-indigo-600 transition-colors"
                                >
                                    <Camera size={16} />
                                </button>
                                <input type="file" ref={userAvatarRef} onChange={handleUserAvatarSelect} className="hidden" accept="image/*" />
                            </div>

                            <div className="text-center mt-4">
                                <h2 className="text-2xl font-black text-slate-900 tracking-tight">{formData.name}</h2>
                                <div className="flex items-center justify-center gap-1.5 mt-1 text-slate-500 text-xs font-bold uppercase tracking-wider bg-slate-50 px-3 py-1 rounded-full w-fit mx-auto">
                                    <ShieldCheck size={14} className="text-indigo-500" /> Thành viên chính thức
                                </div>
                            </div>

                            <div className={`mt-8 w-full p-6 rounded-[1.5rem] ${levelData.bg} shadow-lg shadow-indigo-200/50 relative overflow-hidden group transition-transform hover:scale-[1.02] duration-300`}>
                                <div className="relative z-10">
                                    <div className="flex justify-between items-start mb-6">
                                        <div className="p-2 bg-white/20 backdrop-blur-md rounded-lg text-white border border-white/20">
                                            {levelData.icon}
                                        </div>
                                        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white/60">Hạng Thành Viên</span>
                                    </div>
                                    <h3 className={`text-xl font-black tracking-tight ${levelData.textClass} mb-1`}>{levelData.label}</h3>
                                    
                                    <div className="grid grid-cols-2 gap-4 border-t border-white/10 pt-4 mt-4">
                                        <div>
                                            <p className="text-[9px] font-black uppercase opacity-70 text-white">Điểm tích lũy</p>
                                            <p className={`text-lg font-black ${levelData.textClass}`}>{user?.loyalty_points?.toLocaleString() || 0}</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-[9px] font-black uppercase opacity-70 text-white">Tổng chi tiêu</p>
                                            <p className={`text-sm font-black ${levelData.textClass}`}>{user?.lifetime_revenue?.toLocaleString()} đ</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="absolute top-0 right-0 -mr-12 -mt-12 w-32 h-32 bg-white/10 rounded-full blur-2xl group-hover:bg-white/20 transition-all"></div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-[2rem] p-6 shadow-lg shadow-slate-200/50 border border-slate-100">
                        <div className="flex items-center gap-3 mb-5">
                            <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600">
                                <Gift size={20} strokeWidth={2.5} />
                            </div>
                            <h3 className="font-black text-slate-800 uppercase text-xs tracking-widest">Quyền lợi hạng {levelData.label}</h3>
                        </div>
                        <ul className="space-y-3">
                            {levelData.benefits.map((benefit, index) => (
                                <li key={index} className="flex items-center gap-3 text-sm font-medium text-slate-600 bg-slate-50/50 p-3 rounded-xl">
                                    <div className="min-w-[20px] h-5 rounded-full bg-green-100 flex items-center justify-center">
                                        <CheckCircle2 size={12} className="text-green-600" />
                                    </div>
                                    {benefit}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                {/* === RIGHT COLUMN: TABS & CONTENT === */}
                <div className="lg:col-span-8 animate-in fade-in duration-700 space-y-6">
                    
                    {/* 👇 BIRTHDAY BANNER - UPDATED CONTENT */}
                    {isBirthdayToday() && (
                        <div className="animate-bounce">
                            <div className="bg-gradient-to-r from-pink-500 via-red-500 to-yellow-500 p-[2px] rounded-2xl">
                                <div className="bg-white rounded-[14px] p-4 flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 bg-pink-100 rounded-full flex items-center justify-center text-2xl animate-pulse">🎂</div>
                                        <div>
                                            <h3 className="font-black text-slate-900 text-lg">Chúc mừng sinh nhật, {user.name}! 🎉</h3>
                                            <p className="text-slate-500 text-sm">Hệ thống tự động áp dụng ưu đãi <strong>GIẢM 5%</strong> cho tất cả dịch vụ của bạn hôm nay!</p>
                                        </div>
                                    </div>
                                    <button 
                                        onClick={() => navigate('/booking')}
                                        className="hidden sm:block px-6 py-2 bg-slate-900 text-white font-bold rounded-xl hover:bg-pink-600 transition-colors shadow-lg"
                                    >
                                        Đặt lịch ngay
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* 👇 MISSING BIRTHDAY WARNING */}
                    {isMissingBirthday() && (
                        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center gap-4">
                            <div className="p-2 bg-amber-100 rounded-lg text-amber-600"><Gift size={20}/></div>
                            <div className="flex-1">
                                <h4 className="font-bold text-amber-800 text-sm">Bạn chưa cập nhật ngày sinh?</h4>
                                <p className="text-amber-600 text-xs">Cập nhật ngay để nhận ưu đãi <strong>giảm giá 5% tự động</strong> vào ngày sinh nhật nhé!</p>
                            </div>
                        </div>
                    )}

                    <div className="bg-white p-2 rounded-2xl shadow-sm border border-slate-100 flex gap-2 overflow-x-auto custom-scrollbar">
                        {[
                            { id: 'info', icon: User, label: 'Thông tin cá nhân' },
                            { id: 'pets', icon: Dog, label: 'Thú cưng của tôi' },
                            { id: 'vouchers', icon: Ticket, label: 'Ví Voucher' }
                        ].map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex-1 min-w-fit py-3 px-6 rounded-xl text-sm font-black uppercase tracking-wider transition-all duration-300 flex items-center justify-center gap-2 whitespace-nowrap
                                    ${activeTab === tab.id 
                                        ? 'bg-slate-900 text-white shadow-md' 
                                        : 'bg-transparent text-slate-400 hover:bg-slate-50 hover:text-slate-600'
                                    }`}
                            >
                                <tab.icon size={16} /> <span>{tab.label}</span>
                            </button>
                        ))}
                    </div>

                    <div className="bg-white rounded-[2.5rem] shadow-xl shadow-slate-200/50 border border-slate-100 p-8 min-h-[500px] relative">
                        {activeTab === "info" && (
                            <form onSubmit={handleUpdateProfile} className="space-y-8 animate-in slide-in-from-bottom-2">
                                <div className="border-b border-slate-100 pb-4">
                                    <h3 className="text-2xl font-black text-slate-900 tracking-tight">Cài đặt tài khoản</h3>
                                    <p className="text-slate-400 text-sm mt-1">Quản lý thông tin cá nhân và địa chỉ giao hàng.</p>
                                </div>
                                
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Họ và tên</label>
                                        <div className="relative group">
                                            <User className="absolute left-4 top-4 text-slate-400 group-focus-within:text-indigo-600 transition-colors" size={18} />
                                            <input 
                                                className="w-full pl-12 pr-4 py-4 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:bg-white focus:border-indigo-600 focus:ring-0 transition-all outline-none font-bold text-slate-700"
                                                value={formData.name} 
                                                onChange={e=>setFormData({...formData, name:e.target.value})}
                                                placeholder="Nhập họ tên của bạn"
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email (Không thể đổi)</label>
                                        <div className="relative">
                                            <Mail className="absolute left-4 top-4 text-slate-400" size={18} />
                                            <input 
                                                className="w-full pl-12 pr-4 py-4 bg-slate-100/50 border-2 border-slate-100/50 rounded-2xl outline-none font-bold text-slate-400 cursor-not-allowed" 
                                                value={formData.email} 
                                                disabled 
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Số điện thoại</label>
                                        <div className="relative group">
                                            <Phone className="absolute left-4 top-4 text-slate-400 group-focus-within:text-indigo-600 transition-colors" size={18} />
                                            <input 
                                                type="tel"
                                                className="w-full pl-12 pr-4 py-4 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:bg-white focus:border-indigo-600 focus:ring-0 transition-all outline-none font-bold text-slate-700"
                                                value={formData.phone} 
                                                onChange={e=>setFormData({...formData, phone:e.target.value})}
                                                placeholder="0912..."
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Ngày sinh (Để nhận quà 🎂)</label>
                                        <div className="relative group">
                                            <Cake className="absolute left-4 top-4 text-slate-400 group-focus-within:text-pink-500 transition-colors" size={18} />
                                            <input 
                                                type="date"
                                                className="w-full pl-12 pr-4 py-4 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:bg-white focus:border-pink-500 focus:ring-0 transition-all outline-none font-bold text-slate-700"
                                                value={formData.birthday} 
                                                onChange={e=>setFormData({...formData, birthday:e.target.value})}
                                            />
                                        </div>
                                    </div>

                                    <div className="md:col-span-2 space-y-2">
                                         <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Địa chỉ</label>
                                         <div className="relative group">
                                            <MapPin className="absolute left-4 top-4 text-slate-400 group-focus-within:text-indigo-600 transition-colors" size={18} />
                                            <input 
                                                className="w-full pl-12 pr-4 py-4 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:bg-white focus:border-indigo-600 focus:ring-0 transition-all outline-none font-bold text-slate-700"
                                                value={formData.address} 
                                                onChange={e=>setFormData({...formData, address:e.target.value})}
                                                placeholder="Nhập địa chỉ của bạn"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="flex justify-end pt-4">
                                    <button 
                                        type="submit"
                                        className="group flex items-center gap-3 bg-indigo-600 text-white px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-900 transition-all shadow-lg hover:shadow-xl disabled:bg-slate-300 disabled:cursor-not-allowed" 
                                        disabled={isLoading}
                                    >
                                        {isLoading && <Loader2 size={16} className="animate-spin" />}
                                        {isLoading ? "Đang lưu..." : "Lưu thay đổi"} 
                                        {!isLoading && <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />}
                                    </button>
                                </div>
                            </form>
                        )}

                        {activeTab === "pets" && (
                            <div className="animate-in slide-in-from-bottom-2">
                                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4 border-b border-slate-100 pb-6">
                                    <div>
                                        <h3 className="text-2xl font-black text-slate-900 tracking-tight">Thành viên bốn chân</h3>
                                        <p className="text-slate-400 text-sm mt-1">Quản lý hồ sơ để đặt lịch Spa dễ dàng hơn.</p>
                                    </div>
                                    <button onClick={() => openModal()} className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-xl font-black text-[11px] uppercase tracking-widest hover:bg-slate-900 shadow-lg transition-all active:scale-95">
                                        <Plus size={16} strokeWidth={3} /> Thêm bé mới
                                    </button>
                                </div>

                                {isFetchingPets ? (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <ProfileSkeleton /><ProfileSkeleton />
                                    </div>
                                ) : pets.length > 0 ? (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        {pets.map((pet) => (
                                            <div key={pet.id} className="group relative bg-white border border-slate-100 p-5 rounded-[2rem] hover:shadow-2xl hover:shadow-indigo-100/50 hover:border-indigo-100 transition-all duration-300 flex items-start gap-5">
                                                <div className="relative shrink-0">
                                                    <div className="w-24 h-24 rounded-[1.5rem] overflow-hidden bg-slate-100 border border-slate-100">
                                                        <img src={getResourceImageUrl(pet.photo)} alt={pet.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"/>
                                                    </div>
                                                    <div className={`absolute -bottom-2 -right-2 p-1.5 rounded-lg text-white shadow-md border-2 border-white ${pet.species === 'dog' ? 'bg-blue-500' : 'bg-orange-500'}`}>
                                                        {pet.species === 'dog' ? <Dog size={12} fill="currentColor"/> : <Sparkles size={12} fill="currentColor"/>}
                                                    </div>
                                                </div>

                                                <div className="flex-1 min-w-0">
                                                    <div className="flex justify-between items-start">
                                                        <h4 className="font-black text-slate-800 text-lg truncate">{pet.name}</h4>
                                                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                            <button onClick={() => openModal(pet)} className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"><Pencil size={14} /></button>
                                                            <button onClick={() => handleDeletePet(pet.id)} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"><Trash2 size={14} /></button>
                                                        </div>
                                                    </div>
                                                    
                                                    <div className="flex gap-3 mt-2 text-[11px] font-bold text-slate-400 uppercase tracking-tight">
                                                        <span className="flex items-center gap-1 bg-slate-50 px-2 py-1 rounded-md"><Scale size={12}/> {pet.weight}kg</span>
                                                        <span className="flex items-center gap-1 bg-slate-50 px-2 py-1 rounded-md"><Calendar size={12}/> {pet.age_month ? `${Math.floor(pet.age_month/12)}T ${pet.age_month%12}t` : 'Unknown'}</span>
                                                    </div>

                                                    <div className="flex flex-wrap gap-1.5 mt-3">
                                                        {pet.tags?.slice(0, 2).map(tag => (
                                                            <span key={tag.id} className="text-[9px] px-2 py-0.5 rounded-md text-white font-bold uppercase" style={{ backgroundColor: tag.color_code || '#cbd5e1' }}>
                                                                {tag.name}
                                                            </span>
                                                        ))}
                                                        {pet.tags?.length > 2 && <span className="text-[9px] px-2 py-0.5 bg-slate-100 text-slate-400 rounded-md font-bold">+{pet.tags.length - 2}</span>}
                                                    </div>

                                                    <button 
                                                        onClick={() => navigate(`/pets/${pet.id}/health`)}
                                                        className="mt-4 w-full flex items-center justify-center gap-2 bg-slate-900 text-white py-2 rounded-xl text-[10px] font-black uppercase tracking-wider hover:bg-indigo-600 transition-colors"
                                                    >
                                                        <Activity size={12} /> Sổ sức khỏe
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-16 bg-slate-50 rounded-[2rem] border-2 border-dashed border-slate-200 flex flex-col items-center justify-center">
                                        <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mb-4 shadow-sm">
                                            <Dog size={32} className="text-slate-300" />
                                        </div>
                                        <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-1">Chưa có thú cưng</h3>
                                        <p className="text-xs text-slate-400 max-w-xs mx-auto">Thêm hồ sơ bé cưng để bắt đầu đặt lịch dịch vụ.</p>
                                    </div>
                                )}
                            </div>
                        )}

                        {activeTab === "vouchers" && (
                            <div className="animate-in slide-in-from-bottom-2">
                                <MyVouchers />
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* === MODAL: ADD/EDIT PET === */}
            {showModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300" onClick={() => setShowModal(false)}></div>
                    <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-lg overflow-hidden relative z-10 animate-in zoom-in-95 duration-300 flex flex-col max-h-[90vh]">
                        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-white sticky top-0 z-20">
                            <h3 className="text-xl font-black text-slate-900 tracking-tight ml-2">{editingPetId ? "Cập nhật hồ sơ" : "Thêm thành viên mới"}</h3>
                            <button onClick={() => setShowModal(false)} className="p-2 bg-slate-50 hover:bg-slate-100 rounded-full transition-colors"><X size={20} className="text-slate-500"/></button>
                        </div>
                        
                        <form onSubmit={handleSavePet} className="p-8 space-y-6 overflow-y-auto custom-scrollbar">
                            <div className="flex flex-col items-center">
                                <div className="relative group cursor-pointer w-32 h-32">
                                    <img 
                                        src={petAvatar.preview || "https://placedog.net/300/300?r"} 
                                        alt="Preview" 
                                        className="w-full h-full object-cover rounded-[2rem] border-4 border-slate-50 shadow-lg group-hover:scale-105 transition-transform duration-300" 
                                    />
                                    <div className="absolute inset-0 bg-slate-900/40 rounded-[2rem] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                        <Upload className="text-white" size={24} />
                                    </div>
                                    <input type="file" onChange={handlePetAvatarSelect} className="absolute inset-0 opacity-0 cursor-pointer" accept="image/*" />
                                </div>
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-3">Ảnh đại diện</span>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-5">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Tên bé *</label>
                                    <input required className="w-full p-3.5 bg-slate-50 rounded-xl outline-none font-bold text-sm focus:ring-2 focus:ring-indigo-100 transition-all" value={petForm.name} onChange={e => setPetForm({...petForm, name: e.target.value})} placeholder="VD: Bơ, Lạc..."/>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Loài</label>
                                    <select className="w-full p-3.5 bg-slate-50 rounded-xl font-bold text-sm outline-none cursor-pointer" value={petForm.species} onChange={e => setPetForm({...petForm, species: e.target.value})}>
                                        <option value="dog">Cún 🐶</option><option value="cat">Mèo 🐱</option>
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-5">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Cân nặng (kg) *</label>
                                    <input type="number" step="0.1" required className="w-full p-3.5 bg-slate-50 rounded-xl outline-none font-bold text-sm focus:ring-2 focus:ring-indigo-100 transition-all" value={petForm.weight} onChange={e => setPetForm({...petForm, weight: e.target.value})} />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Tuổi (Tháng)</label>
                                    <input type="number" className="w-full p-3.5 bg-slate-50 rounded-xl outline-none font-bold text-sm focus:ring-2 focus:ring-indigo-100 transition-all" value={petForm.age_month} onChange={e => setPetForm({...petForm, age_month: e.target.value})} />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Đặc điểm / Tính cách</label>
                                <div className="flex flex-wrap gap-2">
                                    {availableTags.map(tag => {
                                        const isSelected = petForm.tags.includes(tag.id);
                                        return (
                                            <button 
                                                key={tag.id} 
                                                type="button" 
                                                onClick={() => {
                                                    setPetForm(prev => ({
                                                        ...prev, 
                                                        tags: isSelected ? prev.tags.filter(t => t !== tag.id) : [...prev.tags, tag.id]
                                                    }));
                                                }} 
                                                className={`px-3 py-2 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all border
                                                    ${isSelected ? 'border-transparent text-white shadow-md transform scale-105' : 'bg-white border-slate-200 text-slate-400 hover:border-slate-300'}`}
                                                style={isSelected ? { backgroundColor: tag.color_code } : {}}
                                            >
                                                {tag.name}
                                            </button>
                                        )
                                    })}
                                </div>
                            </div>
                        </form>

                        <div className="p-6 border-t border-slate-50 bg-white sticky bottom-0 z-20">
                            <button onClick={handleSavePet} disabled={isLoading} className="w-full py-4 bg-slate-900 text-white font-black rounded-xl shadow-xl hover:bg-indigo-600 transition-all uppercase tracking-[0.2em] text-[11px] disabled:bg-slate-300 flex justify-center items-center gap-2">
                                {isLoading && <Loader2 size={14} className="animate-spin"/>}
                                {isLoading ? "Đang xử lý..." : "Lưu hồ sơ"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
            
            <style dangerouslySetInnerHTML={{ __html: `
                .custom-scrollbar::-webkit-scrollbar { width: 4px; }
                .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background: #E2E8F0; border-radius: 10px; }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #CBD5E1; }
            `}} />
        </div>
    );
}