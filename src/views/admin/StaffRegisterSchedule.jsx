import { useState, useEffect, useCallback } from "react";
import axiosClient from "../../api/axiosClient";
import { toast } from "react-toastify";
import { Calendar, Clock, Send, Timer, Loader2, CalendarDays, CheckCircle2, XCircle, Hourglass } from "lucide-react";
import moment from "moment";
import "moment/locale/vi";

moment.locale('vi');

export default function StaffRegisterSchedule() {
    const [mySchedules, setMySchedules] = useState([]);
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);
    
    const todayStr = moment().format("YYYY-MM-DD");

    const [formData, setFormData] = useState({
        work_date: todayStr,
        start_time: "08:00",
        end_time: "17:00"
    });

    const fetchMySchedules = useCallback(async () => {
        try {
            const { data } = await axiosClient.get("/staff/my-schedules");
            // Sắp xếp lịch: ngày mới nhất lên đầu
            const sortedData = data.sort((a, b) => new Date(b.work_date) - new Date(a.work_date));
            setMySchedules(sortedData);
        } catch {
            toast.error("Không thể tải danh sách ca làm cá nhân.");
        } finally {
            setFetching(false);
        }
    }, []);

    useEffect(() => {
        fetchMySchedules();
    }, [fetchMySchedules]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const res = await axiosClient.post("/staff/register-schedule", formData);
            toast.success(res.data.message || "Đã gửi yêu cầu đăng ký!");
            fetchMySchedules();
        } catch (err) {
            const errorMsg = err.response?.data?.message || "Lỗi khi đăng ký ca làm.";
            toast.error(errorMsg);
        } finally {
            setLoading(false);
        }
    };

    const renderStatus = (status) => {
        switch (status) {
            case 'approved':
                return (
                    <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-600 border border-emerald-200">
                        <CheckCircle2 size={14} /> Đã duyệt
                    </span>
                );
            case 'rejected':
                return (
                    <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-red-100 text-red-600 border border-red-200">
                        <XCircle size={14} /> Từ chối
                    </span>
                );
            default:
                return (
                    <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-600 border border-amber-200">
                        <Hourglass size={14} /> Chờ duyệt
                    </span>
                );
        }
    };

    if (fetching) return (
        <div className="min-h-[60vh] flex flex-col items-center justify-center">
            <Loader2 className="animate-spin text-indigo-600 w-10 h-10 mb-4" />
            <p className="text-slate-500 font-medium animate-pulse">Đang tải dữ liệu...</p>
        </div>
    );

    return (
        <div className="min-h-screen bg-slate-50/50 p-4 md:p-8 font-sans">
            <div className="max-w-7xl mx-auto">
                {/* HEADER SECTION */}
                <div className="mb-8 md:mb-12">
                    <h1 className="text-3xl md:text-4xl font-black text-slate-900 mb-2 tracking-tight">
                        Đăng Ký <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">Ca Làm Việc</span>
                    </h1>
                    <p className="text-slate-500 font-medium text-base md:text-lg">Quản lý thời gian làm việc và theo dõi lịch đăng ký của bạn.</p>
                </div>

                <div className="grid lg:grid-cols-12 gap-8 items-start">
                    
                    {/* LEFT COLUMN: FORM ĐĂNG KÝ 
                        Fix: Thêm lg:sticky để chỉ dính trên PC, thêm max-h và overflow để cuộn nếu màn hình ngắn
                    */}
                    <div className="lg:col-span-4 lg:sticky lg:top-6 z-10 h-fit">
                        <div className="bg-white rounded-[2rem] shadow-xl shadow-indigo-100/50 overflow-hidden border border-slate-100 relative max-h-[calc(100vh-3rem)] overflow-y-auto custom-scrollbar">
                            {/* Decorative Top Bar */}
                            <div className="h-2 w-full bg-gradient-to-r from-indigo-500 to-purple-500 shrink-0"></div>

                            <form onSubmit={handleSubmit} className="p-6 md:p-8">
                                <div className="flex items-center gap-3 mb-6">
                                    <div className="p-3 bg-indigo-50 rounded-2xl text-indigo-600 shrink-0">
                                        <CalendarDays size={24} />
                                    </div>
                                    <h3 className="text-xl font-bold text-slate-800">Tạo yêu cầu mới</h3>
                                </div>

                                <div className="space-y-5">
                                    <div className="group">
                                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 ml-1">Ngày làm việc</label>
                                        <div className="relative">
                                            <input 
                                                type="date" 
                                                required
                                                min={todayStr} 
                                                className="w-full px-4 py-3.5 bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 transition-all font-bold text-slate-700 cursor-pointer"
                                                value={formData.work_date} 
                                                onChange={e => setFormData({...formData, work_date: e.target.value})} 
                                                style={{ colorScheme: 'light' }}
                                            />
                                        </div>
                                    </div>
                                    
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 ml-1">Bắt đầu</label>
                                            <div className="relative">
                                                <input 
                                                    type="time" 
                                                    required
                                                    className="w-full pl-4 pr-2 py-3.5 bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 transition-all font-bold text-slate-700 cursor-pointer" 
                                                    value={formData.start_time} 
                                                    onChange={e => setFormData({...formData, start_time: e.target.value})} 
                                                    style={{ textAlign: 'left', colorScheme: 'light' }}
                                                />
                                            </div>
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 ml-1">Kết thúc</label>
                                            <div className="relative">
                                                <input 
                                                    type="time" 
                                                    required
                                                    className="w-full pl-4 pr-2 py-3.5 bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 transition-all font-bold text-slate-700 cursor-pointer" 
                                                    value={formData.end_time} 
                                                    onChange={e => setFormData({...formData, end_time: e.target.value})} 
                                                    style={{ textAlign: 'left', colorScheme: 'light' }}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                    
                                    {/* CSS Inline fix cho icon đồng hồ/lịch */}
                                    <style>{`
                                        input[type="time"]::-webkit-calendar-picker-indicator,
                                        input[type="date"]::-webkit-calendar-picker-indicator {
                                            cursor: pointer;
                                            opacity: 0.6;
                                            transition: opacity 0.2s;
                                            padding: 5px;
                                        }
                                        input[type="time"]::-webkit-calendar-picker-indicator:hover,
                                        input[type="date"]::-webkit-calendar-picker-indicator:hover {
                                            opacity: 1;
                                            background-color: rgba(0,0,0,0.05);
                                            border-radius: 4px;
                                        }
                                        /* Ẩn thanh cuộn mặc định nhưng vẫn cho phép cuộn */
                                        .custom-scrollbar::-webkit-scrollbar {
                                            width: 4px;
                                        }
                                        .custom-scrollbar::-webkit-scrollbar-track {
                                            background: transparent;
                                        }
                                        .custom-scrollbar::-webkit-scrollbar-thumb {
                                            background-color: #cbd5e1;
                                            border-radius: 20px;
                                        }
                                    `}</style>

                                    <button 
                                        type="submit"
                                        disabled={loading} 
                                        className="w-full py-4 mt-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-2xl font-bold text-lg shadow-lg shadow-indigo-200 hover:shadow-indigo-300 hover:-translate-y-1 transition-all duration-300 flex items-center justify-center gap-2 active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed sticky bottom-0 z-20"
                                    >
                                        {loading ? <Loader2 className="animate-spin" /> : <><Send size={20} /> Gửi Đăng Ký</>}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>

                    {/* RIGHT COLUMN: LIST VIEW */}
                    <div className="lg:col-span-8">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-black text-slate-800 flex items-center gap-2">
                                <Timer className="text-indigo-600" size={24}/> 
                                Lịch Sử Đăng Ký
                                <span className="bg-white text-slate-600 text-xs font-bold px-2.5 py-1 rounded-lg border border-slate-200 shadow-sm">{mySchedules.length}</span>
                            </h2>
                        </div>

                        {mySchedules.length === 0 ? (
                            <div className="bg-white p-12 rounded-[2rem] border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-center h-[400px]">
                                <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-4 animate-bounce duration-[2000ms]">
                                    <Calendar className="text-slate-300" size={40} />
                                </div>
                                <h3 className="text-slate-800 font-bold text-lg mb-1">Chưa có dữ liệu</h3>
                                <p className="text-slate-400">Bạn chưa đăng ký ca làm việc nào.</p>
                            </div>
                        ) : (
                            <div className="space-y-4 pb-10">
                                {mySchedules.map((s, index) => {
                                    const mDate = moment(s.work_date);
                                    return (
                                        <div 
                                            key={s.id} 
                                            className="group bg-white p-5 rounded-3xl border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-slate-200/50 hover:border-indigo-100 transition-all duration-300 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                                            style={{ animationDelay: `${index * 50}ms` }}
                                        >
                                            <div className="flex items-center gap-5">
                                                {/* Calendar Date Box */}
                                                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-slate-50 to-slate-100 border border-slate-200 flex flex-col items-center justify-center text-slate-700 shadow-inner group-hover:from-indigo-50 group-hover:to-purple-50 group-hover:text-indigo-600 group-hover:border-indigo-100 transition-all shrink-0">
                                                    <span className="text-[10px] font-black uppercase tracking-wider">{mDate.format("MMM")}</span>
                                                    <span className="text-2xl font-black leading-none">{mDate.format("DD")}</span>
                                                </div>

                                                <div>
                                                    <h4 className="font-bold text-slate-800 text-lg capitalize mb-1">
                                                        {mDate.format("dddd")}
                                                    </h4>
                                                    <div className="flex flex-wrap items-center gap-3 text-sm font-semibold text-slate-500">
                                                        <span className="flex items-center gap-1.5 bg-slate-50 px-2 py-1 rounded-md border border-slate-100 group-hover:bg-white group-hover:shadow-sm transition-all">
                                                            <Clock size={14} className="text-indigo-500"/> 
                                                            {s.start_time.slice(0,5)} - {s.end_time.slice(0,5)}
                                                        </span>
                                                        <span className="text-xs text-slate-400 font-normal whitespace-nowrap">
                                                            ( {moment(s.end_time, "HH:mm").diff(moment(s.start_time, "HH:mm"), 'hours')} giờ )
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Status Badge */}
                                            <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto mt-2 sm:mt-0 pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-50">
                                                <span className="sm:hidden text-xs font-bold text-slate-400 uppercase">Trạng thái:</span>
                                                {renderStatus(s.status)}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}