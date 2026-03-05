/* src/components/ClientLayout.jsx */
import { useEffect, useState, useRef } from "react";
import { Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import { useStateContext } from "../context/ContextProvider";
import axiosClient, { API_BASE_URL } from "../api/axiosClient";
import { 
    LogOut, History, CalendarPlus, User, Home as HomeIcon, 
    Sparkles, ChevronDown, Award, Users, Mail, BookOpen,
    Lock, KeyRound, X, Save, Loader2 // 🔥 Thêm các icon cần thiết
} from "lucide-react";
import Footer from "./Footer";
import ChatBox from "./ChatBox"; 
import NotificationDropdown from "./NotificationDropdown"; 
import LuckyEventWidget from "./LuckyEventWidget"; 
import echo from "../echo"; 
import { toast, ToastContainer } from "react-toastify";
import 'react-toastify/dist/ReactToastify.css';
import ScrollToTop from "./ScrollToTop";

const getResourceImageUrl = (path) => {
    if (!path) return null;
    if (path.startsWith('http') || path.startsWith('blob:')) return path;
    let cleanPath = path.startsWith('/') ? path.substring(1) : path;
    if (!cleanPath.startsWith('storage/')) cleanPath = `storage/${cleanPath}`;
    return `${API_BASE_URL}/${cleanPath}`;
};

export default function ClientLayout() {
    const { user, token, setUser, setToken } = useStateContext();
    const location = useLocation();
    const navigate = useNavigate();
    const [scrolled, setScrolled] = useState(false);
    const [showDropdown, setShowDropdown] = useState(false);
    const dropdownRef = useRef(null);
    const notificationSoundRef = useRef(null);

    // 🔥 STATE CHO MODAL ĐỔI MẬT KHẨU
    const [showPassModal, setShowPassModal] = useState(false);
    const [isChangingPass, setIsChangingPass] = useState(false);
    const [passData, setPassData] = useState({
        current_password: "",
        new_password: "",
        new_password_confirmation: ""
    });

    const isHomePage = location.pathname === "/";

    useEffect(() => {
        try {
            const audio = new Audio("https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3");
            audio.load();
            notificationSoundRef.current = audio; 
        } catch (error) {
            console.error("Failed to initialize Audio object:", error);
        }
    }, []);

    const playSound = () => {
        const audio = notificationSoundRef.current;
        if (audio) {
            audio.currentTime = 0; 
            audio.play().catch(() => {});
        }
    };

    // Logic đổi mật khẩu
    const handleUpdatePassword = async (e) => {
        e.preventDefault();
        if (passData.new_password !== passData.new_password_confirmation) {
            return toast.error("Mật khẩu xác nhận không khớp!");
        }
        if (passData.new_password.length < 6) {
            return toast.warning("Mật khẩu mới phải từ 6 ký tự!");
        }

        setIsChangingPass(true);
        try {
            await axiosClient.post('/user/change-password', passData);
            toast.success("Đổi mật khẩu thành công! 🎉");
            setShowPassModal(false);
            setPassData({ current_password: "", new_password: "", new_password_confirmation: "" });
        } catch (err) {
            toast.error(err.response?.data?.message || "Mật khẩu cũ không chính xác!");
        } finally {
            setIsChangingPass(false);
        }
    };

    useEffect(() => {
        if (user?.id) {
            const bookingChannel = echo.private(`bookings.${user.id}`);
            bookingChannel.listen('.status.updated', (e) => {
                const status = e.booking.status;
                const petName = e.petName || 'Bé cưng';
                let msg = "";
                switch(status) {
                    case 'check_in': case 'confirmed': msg = `🏠 Bé ${petName} đã Check-in thành công!`; break;
                    case 'processing': msg = `🛁 Bé ${petName} đang được tắm gội và làm đẹp!`; break;
                    case 'drying': msg = `💨 Bé ${petName} đang được sấy lông!`; break;
                    case 'finished': msg = `🎉 Bé ${petName} đã XONG. Sen đến đón nha!`; break;
                    case 'cancelled': msg = `❌ Lịch của bé ${petName} đã bị hủy.`; break;
                    default: return;
                }
                toast.info(msg, { icon: "🐾", autoClose: 8000 });
                playSound(); 
            });
            return () => bookingChannel.stopListening('.status.updated');
        }
    }, [user]);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener("scroll", onScroll);
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    useEffect(() => {
        function handleClickOutside(e) {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setShowDropdown(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const logout = (ev) => {
        ev.preventDefault();
        axiosClient.post("/logout")
            .then(() => {
                setUser(null);
                setToken(null);
                localStorage.removeItem('ACCESS_TOKEN'); 
                navigate("/login");
            });
    };

    const navItemClass = (path) =>
        `group relative flex items-center gap-2 px-5 py-2 rounded-full text-[14px] font-semibold transition-all duration-300 ${
            location.pathname === path
                ? "text-indigo-600 bg-indigo-50/80"
                : "text-slate-500 hover:text-indigo-600 hover:bg-indigo-50/50"
        }`;

    return (
        <div className="min-h-screen flex flex-col bg-[#FDFDFF] font-sans">
            <ScrollToTop />
            <ToastContainer />

            <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${scrolled || !isHomePage ? "py-3 bg-white/90 backdrop-blur-md border-b border-slate-200/50 shadow-sm" : "py-6 bg-transparent"}`}>
                <div className="max-w-7xl mx-auto px-8 flex justify-between items-center h-14">
                    <Link to="/" className="group flex items-center gap-2.5">
                        <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
                            <Sparkles size={20} className="text-white fill-white/20" />
                        </div>
                        <span className="text-xl font-black tracking-tight text-slate-800">PetSpa<span className="text-indigo-600">.</span></span>
                    </Link>

                    <nav className="hidden md:flex items-center gap-1 bg-slate-100/40 p-1 rounded-full border border-slate-200/30">
                        <Link to="/" className={navItemClass("/")}><HomeIcon size={15} strokeWidth={2.5} /> Trang chủ</Link>
                        <Link to="/services" className={navItemClass("/services")}><Sparkles size={15} strokeWidth={2.5} /> Dịch vụ</Link>
                        <Link to="/our-team" className={navItemClass("/our-team")}><Users size={15} strokeWidth={2.5} /> Đội ngũ</Link>
                        <Link to="/blog" className={navItemClass("/blog")}><BookOpen size={15} strokeWidth={2.5} /> Cẩm nang</Link>
                        <Link to="/contact" className={navItemClass("/contact")}><Mail size={15} strokeWidth={2.5} /> Liên hệ</Link> 
                        <Link to="/booking" className={navItemClass("/booking")}><CalendarPlus size={15} strokeWidth={2.5} /> Đặt lịch</Link>
                        <Link to="/my-history" className={navItemClass("/my-history")}><History size={15} strokeWidth={2.5} /> Lịch sử</Link>
                    </nav>

                    <div className="flex items-center gap-3">
                        {user?.id && <NotificationDropdown />}
                        <div className="relative" ref={dropdownRef}>
                            <button onClick={() => setShowDropdown(!showDropdown)} className="flex items-center gap-2.5 p-1 pr-3 rounded-full border border-slate-200 bg-white hover:border-indigo-300 transition-all">
                                <div className="w-8 h-8 rounded-full flex items-center justify-center overflow-hidden shadow-inner bg-slate-100">
                                    {user?.avatar ? (
                                        <img src={getResourceImageUrl(user.avatar)} alt="Avatar" className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full bg-gradient-to-tr from-indigo-600 to-purple-500 flex items-center justify-center text-white text-xs font-bold">{(user?.name || "G")?.charAt(0).toUpperCase()}</div>
                                    )}
                                </div>
                                <div className="hidden lg:block text-left">
                                    <p className="text-[13px] font-bold text-slate-700 leading-none mb-0.5 max-w-[100px] truncate">{user?.name || "Khách hàng"}</p>
                                    <p className="text-[10px] font-medium text-slate-400 uppercase tracking-wider leading-none">Thành viên</p>
                                </div>
                                <ChevronDown size={14} className={`text-slate-400 transition-transform ${showDropdown ? 'rotate-180' : ''}`} />
                            </button>

                            {showDropdown && (
                                <div className="absolute right-0 top-full mt-3 w-64 bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                                    <div className="p-4 border-b border-slate-50 bg-slate-50/50">
                                        <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-1">Tài khoản</p>
                                        <p className="text-sm font-bold text-slate-800 truncate">{user?.email}</p>
                                    </div>
                                    <div className="p-2">
                                        <Link to="/profile" onClick={() => setShowDropdown(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 rounded-xl transition-colors"><User size={16} className="text-slate-400" /> Hồ sơ</Link>
                                        <Link to="/loyalty" onClick={() => setShowDropdown(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 rounded-xl transition-colors"><Award size={16} className="text-slate-400" /> Điểm thưởng</Link>
                                        
                                        {/* 🔥 NÚT ĐỔI MẬT KHẨU MỞ MODAL */}
                                        <button 
                                            onClick={() => { setShowPassModal(true); setShowDropdown(false); }} 
                                            className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-orange-50 hover:text-orange-600 rounded-xl transition-colors"
                                        >
                                            <Lock size={16} className="text-slate-400" /> Đổi mật khẩu
                                        </button>

                                        <div className="my-2 border-t border-slate-100"></div>
                                        <button onClick={logout} className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-bold text-red-500 hover:bg-red-50 rounded-xl transition-colors"><LogOut size={16} /> Đăng xuất</button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </header>

            {/* 🔥 MODAL ĐỔI MẬT KHẨU TRỰC TIẾP */}
            {showPassModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm animate-in fade-in" onClick={() => setShowPassModal(false)}></div>
                    <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-md overflow-hidden relative z-10 animate-in zoom-in-95">
                        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                            <h3 className="text-xl font-black text-slate-800 tracking-tight flex items-center gap-2">
                                <KeyRound className="text-orange-500" size={24} /> Đổi mật khẩu
                            </h3>
                            <button onClick={() => setShowPassModal(false)} className="p-2 bg-slate-50 hover:bg-slate-100 rounded-full text-slate-500"><X size={20}/></button>
                        </div>
                        
                        <form onSubmit={handleUpdatePassword} className="p-8 space-y-5">
                            <div>
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Mật khẩu hiện tại</label>
                                <div className="relative group mt-1">
                                    <Lock className="absolute left-4 top-3.5 text-slate-400 group-focus-within:text-orange-500 transition-colors" size={18} />
                                    <input 
                                        type="password" required
                                        className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:bg-white focus:border-orange-500 outline-none font-bold text-slate-700 transition-all"
                                        placeholder="••••••••"
                                        value={passData.current_password}
                                        onChange={e => setPassData({...passData, current_password: e.target.value})}
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Mật khẩu mới</label>
                                <div className="relative group mt-1">
                                    <KeyRound className="absolute left-4 top-3.5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" size={18} />
                                    <input 
                                        type="password" required
                                        className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:bg-white focus:border-indigo-600 outline-none font-bold text-slate-700 transition-all"
                                        placeholder="Tối thiểu 6 ký tự"
                                        value={passData.new_password}
                                        onChange={e => setPassData({...passData, new_password: e.target.value})}
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Xác nhận mật khẩu mới</label>
                                <div className="relative group mt-1">
                                    <KeyRound className="absolute left-4 top-3.5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" size={18} />
                                    <input 
                                        type="password" required
                                        className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:bg-white focus:border-indigo-600 outline-none font-bold text-slate-700 transition-all"
                                        placeholder="••••••••"
                                        value={passData.new_password_confirmation}
                                        onChange={e => setPassData({...passData, new_password_confirmation: e.target.value})}
                                    />
                                </div>
                            </div>

                            <button 
                                type="submit" disabled={isChangingPass}
                                className="w-full py-4 bg-slate-900 text-white font-black rounded-2xl shadow-xl hover:bg-indigo-600 transition-all uppercase tracking-[0.2em] text-[11px] flex justify-center items-center gap-2 disabled:bg-slate-300 mt-4"
                            >
                                {isChangingPass ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                                {isChangingPass ? "Đang xử lý..." : "Cập nhật mật khẩu"}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            <main className={`flex-1 w-full ${isHomePage ? 'pt-0' : 'pt-28 pb-10'}`}>
                <div className={isHomePage ? "" : "max-w-7xl mx-auto px-6"}>
                    <Outlet />
                </div>
            </main>

            <Footer />
            <LuckyEventWidget />

            {token && (
                <div className="fixed bottom-6 right-6 z-50">
                    <ChatBox />
                </div>
            )}
        </div>
    );
}