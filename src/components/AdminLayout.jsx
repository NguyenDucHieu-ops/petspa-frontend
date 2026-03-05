import { Navigate, Outlet, Link, useLocation } from "react-router-dom";
import { useStateContext } from "../context/ContextProvider";
import {
    LayoutDashboard, Calendar, LogOut, Dog, Scissors, Store, Star, Landmark,
    Clock, DollarSign, Stethoscope, CalendarCheck, Trophy, Menu, Bell,
    Search, ChevronRight, ChevronDown, UserCheck, Users, LayoutGrid,
    Activity, MessageSquare, Settings, PieChart, Gift, BookOpen 
} from "lucide-react";
import axiosClient from "../api/axiosClient";
import ChatBoxAdmin from "./ChatBoxAdmin";
import { useState, useMemo } from "react"; 
import moment from "moment";

const NavItem = ({ to, icon: Icon, label, onClick, currentPath }) => {
    const isActive = currentPath === to;

    return (
        <Link
            to={to}
            onClick={onClick}
            className={`
                group relative flex items-center gap-3 px-4 py-3 rounded-lg
                text-[13px] font-semibold transition-all duration-200 mb-1
                ${
                    isActive
                        ? "bg-indigo-600 text-white shadow-md shadow-indigo-200"
                        : "text-slate-600 hover:bg-indigo-50 hover:text-indigo-700"
                }
            `}
        >
            {Icon && (
                <Icon
                    size={18}
                    className={`transition-transform duration-200 ${
                        isActive ? "scale-100" : "group-hover:scale-110 text-slate-400 group-hover:text-indigo-600"
                    } ${isActive ? "!text-white" : ""}`}
                />
            )}
            <span className="flex-1 truncate">{label}</span>
            {isActive && <ChevronRight size={14} className="opacity-80" />}
        </Link>
    );
};

// --- COMPONENT MENU GROUP ---
const NavGroup = ({ title, icon: Icon, children, currentPath }) => {
    
    const hasActiveChild = useMemo(() => {
        const childrenArray = Array.isArray(children) ? children : [children];
        return childrenArray.some(child => child?.props?.to === currentPath);
    }, [children, currentPath]);

    const [isOpen, setIsOpen] = useState(hasActiveChild);
    const [prevPath, setPrevPath] = useState(currentPath);

    if (currentPath !== prevPath) {
        setPrevPath(currentPath); 
        if (hasActiveChild) {
            setIsOpen(true);
        }
    }

    return (
        <div className="mb-2">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`
                    w-full flex items-center gap-3 px-4 py-3 rounded-lg
                    text-[13px] font-bold uppercase tracking-wide transition-all duration-200
                    ${isOpen ? "text-indigo-700 bg-indigo-50/50" : "text-slate-500 hover:bg-slate-50 hover:text-slate-700"}
                `}
            >
                {Icon && <Icon size={18} className={isOpen ? "text-indigo-600" : "text-slate-400"} />}
                <span className="flex-1 text-left">{title}</span>
                <ChevronDown
                    size={15}
                    className={`transition-transform duration-300 ${isOpen ? "rotate-180 text-indigo-600" : "text-slate-400"}`}
                />
            </button>
            
            <div 
                className={`
                    overflow-hidden transition-all duration-300 ease-in-out
                    ${isOpen ? "max-h-[500px] opacity-100 mt-1" : "max-h-0 opacity-0"}
                `}
            >
                <div className="pl-3 border-l-2 border-slate-100 ml-4 space-y-1">
                    {children}
                </div>
            </div>
        </div>
    );
};

export default function AdminLayout() {
    const { user, token, setUser, setToken, loadingUser } = useStateContext();
    const location = useLocation();
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    if (loadingUser) {
        return (
            <div className="flex h-screen items-center justify-center bg-[#F8FAFC]">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin" />
                    <p className="text-slate-400 text-sm font-medium animate-pulse">Đang tải dữ liệu...</p>
                </div>
            </div>
        );
    }

    if (!token || !user) return <Navigate to="/login" />;
    if (user.role === "customer") return <Navigate to="/" />;

    if (location.pathname === "/admin" || location.pathname === "/dashboard") {
        if (user.role === "receptionist") return <Navigate to="/reception-tasks" replace />; 
        if (user.role === "staff" || user.role === "vet") return <Navigate to="/staff-tasks" replace />;      
    }

    const isAdmin = user.role === "admin";
    const isVet = user.role === "vet";
    const isStaff = user.role === "staff";
    const isReceptionist = user.role === "receptionist";

    const onLogout = (e) => {
        e.preventDefault();
        axiosClient.post("/logout").then(() => {
            setUser(null);
            setToken(null);
        });
    };

    const handleNavClick = () => setIsSidebarOpen(false);

    return (
        <div className="flex min-h-screen bg-[#F8FAFC] text-slate-900 relative font-sans">
            {isSidebarOpen && (
                <div
                    className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-40 md:hidden"
                    onClick={() => setIsSidebarOpen(false)}
                />
            )}

            <aside
                className={`
                    fixed inset-y-0 left-0 z-50 w-72
                    bg-white border-r border-slate-200 shadow-xl shadow-slate-200/50
                    transition-transform duration-300 ease-out
                    ${isSidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
                    flex flex-col
                `}
            >
                <div className="h-20 flex items-center px-6 border-b border-slate-100 bg-white">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 shadow-lg shadow-indigo-200 flex items-center justify-center text-white">
                            <Dog size={24} strokeWidth={2.5} />
                        </div>
                        <div>
                            <h1 className="text-xl font-black tracking-tight text-slate-800 leading-none">
                                PetSpa<span className="text-indigo-600">.</span>
                            </h1>
                            <p className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-widest">
                                {isAdmin ? 'Quản Trị Viên' : (isReceptionist ? 'Lễ Tân' : (isVet ? 'Bác Sĩ' : 'Nhân Viên'))}
                            </p>
                        </div>
                    </div>
                </div>

                <nav className="flex-1 overflow-y-auto p-4 space-y-1 custom-scrollbar">
                    
                    {isAdmin && (
                        <>
                            <NavItem to="/dashboard" icon={LayoutDashboard} label="Tổng quan (Dashboard)" currentPath={location.pathname} onClick={handleNavClick} />

                            <NavGroup title="Vận Hành & Lịch" icon={Calendar} currentPath={location.pathname}>
                                <NavItem to="/master-calendar" label="Lịch tổng thể" currentPath={location.pathname} onClick={handleNavClick} />
                                <NavItem to="/bookings" label="Quản lý lịch hẹn" currentPath={location.pathname} onClick={handleNavClick} />
                                <NavItem to="/approve-schedules" label="Duyệt ca làm việc" currentPath={location.pathname} onClick={handleNavClick} />
                            </NavGroup>

                            {/* 🔥 NHÓM MARKETING & SỰ KIỆN */}
                            <NavGroup title="Marketing & Nội dung" icon={Gift} currentPath={location.pathname}>
                                <NavItem to="/marketing/events" label="Quản lý Minigame" currentPath={location.pathname} onClick={handleNavClick} />
                                {/* 👇 [MỚI] Thêm menu Blog */}
                                <NavItem to="/admin/posts" label="Quản lý Bài viết Blog" currentPath={location.pathname} onClick={handleNavClick} />
                            </NavGroup>

                            <NavGroup title="Quản Lý Hệ Thống" icon={Settings} currentPath={location.pathname}>
                                <NavItem to="/users" label="Tài khoản (Users)" currentPath={location.pathname} onClick={handleNavClick} />
                                <NavItem to="/all-staff-schedules" label="Hồ sơ nhân sự" currentPath={location.pathname} onClick={handleNavClick} />
                                <NavItem to="/vip-customers" label="Khách hàng VIP" currentPath={location.pathname} onClick={handleNavClick} />
                                <NavItem to="/manage-services" label="Dịch vụ & Bảng giá" currentPath={location.pathname} onClick={handleNavClick} />
                            </NavGroup>

                            <NavGroup title="Chăm Sóc Khách Hàng" icon={MessageSquare} currentPath={location.pathname}>
                                <NavItem to="/pet-health" label="Hồ sơ sức khỏe Pet" currentPath={location.pathname} onClick={handleNavClick} />
                                <NavItem to="/reviews" label="Đánh giá & Feedback" currentPath={location.pathname} onClick={handleNavClick} />
                                <NavItem to="/contacts" label="Hộp thư hỗ trợ" currentPath={location.pathname} onClick={handleNavClick} />
                            </NavGroup>

                            <NavGroup title="Tài Chính & Báo Cáo" icon={PieChart} currentPath={location.pathname}>
                                <NavItem to="/reports/payroll" label="Bảng lương nhân viên" currentPath={location.pathname} onClick={handleNavClick} />
                                <NavItem to="/reports/top-staff" label="Top nhân viên xuất sắc" currentPath={location.pathname} onClick={handleNavClick} />
                                <NavItem to="/attendance/history" label="Lịch sử chấm công" currentPath={location.pathname} onClick={handleNavClick} />
                            </NavGroup>
                        </>
                    )}

                    {isReceptionist && (
                        <>
                            <NavItem to="/reception-tasks" icon={LayoutDashboard} label="Bàn làm việc Lễ tân" currentPath={location.pathname} onClick={handleNavClick} />
                            
                            <NavGroup title="Quản lý khách & Lịch" icon={CalendarCheck} currentPath={location.pathname}>
                                <NavItem to="/bookings" label="Tất cả lịch hẹn" currentPath={location.pathname} onClick={handleNavClick} />
                                <NavItem to="/reception/today-staff" label="Lịch thợ hôm nay" currentPath={location.pathname} onClick={handleNavClick} />
                                <NavItem to="/pos-system" label="Thanh toán tại quầy" currentPath={location.pathname} onClick={handleNavClick} />
                            </NavGroup>

                            <NavGroup title="Hỗ trợ & Tra cứu" icon={Search} currentPath={location.pathname}>
                                <NavItem to="/vip-customers" label="Tra cứu khách VIP" currentPath={location.pathname} onClick={handleNavClick} />
                                <NavItem to="/pet-health" label="Hồ sơ sức khỏe Pet" currentPath={location.pathname} onClick={handleNavClick} />
                                <NavItem to="/contacts" label="Tin nhắn hỗ trợ" currentPath={location.pathname} onClick={handleNavClick} />
                                {/* Lễ tân cũng có thể viết bài nếu bạn muốn, thêm dòng này vào: */}
                                {/* <NavItem to="/admin/posts" label="Quản lý Bài viết" currentPath={location.pathname} onClick={handleNavClick} /> */}
                            </NavGroup>
                        </>
                    )}

                    {(isStaff || isVet) && (
                        <>
                            <div className="mb-4">
                                <p className="px-4 mt-2 mb-2 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">Không gian làm việc</p>
                                <NavItem to="/staff-tasks" icon={isVet ? Stethoscope : Scissors} label="Lịch công việc của tôi" currentPath={location.pathname} onClick={handleNavClick} />
                                {isVet && (
                                     <NavItem to="/vet-schedule" icon={Calendar} label="Lịch trực Bác sĩ" currentPath={location.pathname} onClick={handleNavClick} />
                                )}
                                <NavItem to="/staff/register-schedule" icon={Clock} label="Đăng ký ca làm việc" currentPath={location.pathname} onClick={handleNavClick} />
                            </div>

                            <div className="mb-4">
                                <p className="px-4 mt-2 mb-2 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">Tra cứu & Hỗ trợ</p>
                                <NavItem to="/pet-health" icon={Activity} label="Hồ sơ sức khỏe Pet" currentPath={location.pathname} onClick={handleNavClick} />
                                {isStaff && (
                                    <NavItem to="/contacts" icon={MessageSquare} label="Hỗ trợ khách hàng" currentPath={location.pathname} onClick={handleNavClick} />
                                )}
                            </div>
                        </>
                    )}
                </nav>

                <div className="p-4 bg-white border-t border-slate-100">
                    <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200/60 hover:border-indigo-200 transition-colors group">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-white flex items-center justify-center font-bold text-sm shadow-md ring-2 ring-white">
                            {user.name?.[0]?.toUpperCase()}
                        </div>
                        <div className="flex-1 overflow-hidden">
                            <p className="text-sm font-bold text-slate-800 truncate group-hover:text-indigo-700 transition-colors">{user.name}</p>
                            <div className="flex items-center gap-1.5 mt-0.5">
                                <span className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)] animate-pulse"></span>
                                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Online</p>
                            </div>
                        </div>
                        <button
                            onClick={onLogout}
                            className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                            title="Đăng xuất"
                        >
                            <LogOut size={18} />
                        </button>
                    </div>
                </div>
            </aside>

            <div className="flex-1 md:ml-72 flex flex-col min-w-0 bg-[#F8FAFC]">
                <header className="h-16 bg-white/80 backdrop-blur-md border-b border-slate-200/80 px-6 flex items-center justify-between sticky top-0 z-30">
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                            className="md:hidden p-2 rounded-lg hover:bg-slate-100 transition-colors text-slate-600"
                        >
                            <Menu size={24} />
                        </button>
                        
                        <div className="hidden sm:block">
                            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                                {isAdmin ? 'Trung Tâm Quản Trị' : 'Không Gian Làm Việc'}
                            </h2>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="hidden md:flex items-center bg-slate-100 rounded-full px-4 py-2 border border-transparent focus-within:bg-white focus-within:border-indigo-200 focus-within:shadow-sm transition-all w-64">
                            <Search size={16} className="text-slate-400" />
                            <input
                                className="ml-2 bg-transparent outline-none text-sm w-full placeholder:text-slate-400"
                                placeholder="Tìm nhanh (Ctrl+K)..."
                            />
                        </div>

                        <button className="relative p-2.5 rounded-full hover:bg-slate-100 transition-colors text-slate-600 hover:text-indigo-600">
                            <Bell size={20} />
                            <span className="absolute top-2 right-2.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white" />
                        </button>
                        
                        <div className="hidden xs:flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-200 rounded-full shadow-sm text-xs font-semibold text-slate-600">
                            <Calendar size={14} className="text-indigo-500" />
                            {moment().format("DD/MM/YYYY")}
                        </div>
                    </div>
                </header>

                <main className="flex-1 p-6 lg:p-8 overflow-x-hidden">
                    <div className="max-w-7xl mx-auto animate-in fade-in duration-500">
                        <Outlet />
                    </div>
                </main>
            </div>

            <ChatBoxAdmin />
        </div>
    );
}