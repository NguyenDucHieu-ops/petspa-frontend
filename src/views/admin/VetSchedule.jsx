import { useEffect, useState, useMemo, useCallback } from "react";
import axiosClient from "../../api/axiosClient.js";
import {
    Loader2,
    ArrowLeft,
    ArrowRight,
    Stethoscope,
    ClipboardPen,
    CheckCircle,
    UserCheck,
    CalendarCheck,
    Clock, 
} from "lucide-react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import moment from "moment";
import { useNavigate } from "react-router-dom";

const getTimelineHours = () => {
    const arr = [];
    for (let i = 8; i <= 21; i++) {
        arr.push(i.toString().padStart(2, "0") + ":00");
    }
    return arr;
};

const VN_DAYS = ["Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];

export default function VetSchedule() {
    const navigate = useNavigate();
    const [tasks, setTasks] = useState([]); 
    const [myShifts, setMyShifts] = useState([]); 
    const [loading, setLoading] = useState(true);

    const [weekStart, setWeekStart] = useState(moment().startOf("week").add(1, "day")); 

    const weekEnd = useMemo(() => moment(weekStart).clone().add(6, "day"), [weekStart]);

    const weekDays = useMemo(() => {
        const arr = [];
        for (let i = 0; i < 7; i++) {
            arr.push(moment(weekStart).clone().add(i, "day"));
        }
        return arr;
    }, [weekStart]);

    const groupedTasks = useMemo(() => {
        const map = {};
        tasks.forEach((t) => {
            const d = moment(t.booking_time).format("YYYY-MM-DD");
            const h = moment(t.booking_time).format("HH:00");
            if (!map[d]) map[d] = {};
            if (!map[d][h]) map[d][h] = [];
            map[d][h].push(t);
        });
        return map;
    }, [tasks]);

    const activeShifts = useMemo(() => {
        const map = {};
        myShifts.forEach(s => {
            if (s.status !== 'approved') return;
            const d = s.work_date;
            if (!map[d]) map[d] = [];
            map[d].push({ start: s.start_time, end: s.end_time });
        });
        return map;
    }, [myShifts]);

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const start = weekStart.format("YYYY-MM-DD");
            const end = weekEnd.format("YYYY-MM-DD");
            
            const [taskRes, shiftRes] = await Promise.all([
                axiosClient.get(`/staff/tasks?start=${start}&end=${end}`),
                axiosClient.get(`/staff/my-schedules`)
            ]);

            setTasks(taskRes.data);
            setMyShifts(shiftRes.data);
        } catch (error) {
            console.error("Fetch Error:", error);
            toast.error("Không thể đồng bộ lịch trình!");
        } finally {
            setLoading(false);
        }
    }, [weekStart, weekEnd]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const changeWeek = (n) => {
        setWeekStart(prev => moment(prev).add(7 * n, "day"));
    };

    const isInsideShift = (dateStr, hourStr) => {
        const shifts = activeShifts[dateStr];
        if (!shifts) return false;
        const currentHour = parseInt(hourStr);
        return shifts.some(s => {
            const startH = parseInt(s.start.split(':')[0]);
            const endH = parseInt(s.end.split(':')[0]);
            return currentHour >= startH && currentHour < endH;
        });
    };

    // ⭐ SỬA LOGIC HIỂN THỊ NÚT BẤM (ĐỒNG BỘ VỚI TRANG CHI TIẾT)
    const renderVetAction = (task) => {
        const { status } = task;
        
        // 1. Nhóm chưa đến (Pending/Confirmed/Booked) -> Hiện "Đợi Check-in" (Màu vàng)
        if (['pending', 'confirmed', 'booked'].includes(status)) {
            return (
                <div 
                    onClick={() => navigate(`/vet-exam/${task.id}`)} // Vẫn cho bấm vào xem nếu muốn
                    className="mt-2 w-full bg-yellow-50 text-yellow-600 hover:bg-yellow-100 text-[10px] py-1.5 px-2 rounded-lg flex items-center justify-center gap-1 font-bold border border-yellow-200 cursor-pointer transition-colors"
                >
                    <Clock size={12} /> Đợi Check-in
                </div>
            );
        }

        // 2. Nhóm đã Check-in (Waiting/Check_in) -> Nút hành động BẬT SÁNG (Màu tím + Pulse)
        if (['waiting_for_vet', 'check_in'].includes(status)) {
            return (
                <button 
                    onClick={() => navigate(`/vet-exam/${task.id}`)}
                    className="mt-2 w-full bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] py-1.5 px-2 rounded-lg flex items-center justify-center gap-1 transition-all shadow-md font-black animate-pulse"
                >
                    <Stethoscope size={12} /> KHÁM NGAY
                </button>
            );
        }
        
        // 3. Nhóm đang khám -> Nút Kê đơn (Màu cam)
        if (status === 'examining') {
            return (
                <button 
                    onClick={() => navigate(`/vet-exam/${task.id}`)}
                    className="mt-2 w-full bg-orange-500 hover:bg-orange-600 text-white text-[10px] py-1.5 px-2 rounded-lg flex items-center justify-center gap-1 transition-all shadow-md font-black"
                >
                    <ClipboardPen size={12} /> KÊ ĐƠN
                </button>
            );
        }
        
        // 4. Nhóm đã xong -> Hiện nhãn Đã Khám (Màu xanh)
        if (['vet_prescribed', 'processing', 'finished', 'completed', 'drying', 'finishing'].includes(status)) {
            return (
                <div 
                    onClick={() => navigate(`/vet-exam/${task.id}`)}
                    className="mt-2 w-full bg-emerald-50 text-emerald-700 hover:bg-emerald-100 cursor-pointer text-[10px] py-1.5 px-2 rounded-lg border border-emerald-200 flex items-center justify-center gap-1 font-black transition-all"
                >
                    <CheckCircle size={12} /> ĐÃ KHÁM
                </div>
            );
        }
        
        // Fallback cho cancelled/no_show
        if (['cancelled', 'no_show'].includes(status)) {
             return <div className="mt-2 text-[10px] text-gray-400 font-bold italic text-center bg-gray-100 rounded py-1">Đã hủy</div>;
        }

        return <div className="mt-2 text-[10px] text-slate-300 font-bold italic text-center">---</div>;
    };

    return (
        <div className="p-6 h-full flex flex-col bg-slate-50 min-h-screen">
            <ToastContainer />
            
            <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-8 gap-6">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-4">
                        <div className="p-3 bg-indigo-600 rounded-2xl shadow-xl shadow-indigo-200">
                            <Stethoscope className="text-white" size={32} />
                        </div>
                        LỊCH TRỰC BÁC SĨ
                    </h1>
                    <p className="text-slate-500 font-bold mt-2 flex items-center gap-2">
                        <CalendarCheck size={18} className="text-indigo-400" />
                        Quản lý ca trực và lịch hẹn chuyên môn
                    </p>
                </div>

                <div className="flex items-center bg-white p-2 rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100">
                    <button onClick={() => changeWeek(-1)} className="p-3 hover:bg-slate-50 rounded-xl transition-all text-slate-600">
                        <ArrowLeft size={20} strokeWidth={3} />
                    </button>
                    <div className="font-black px-6 text-slate-700 min-w-[220px] text-center text-sm">
                        {weekStart.format("DD [Tháng] MM")} — {weekEnd.format("DD [Tháng] MM, YYYY")}
                    </div>
                    <button onClick={() => changeWeek(1)} className="p-3 hover:bg-slate-50 rounded-xl transition-all text-slate-600">
                        <ArrowRight size={20} strokeWidth={3} />
                    </button>
                </div>
            </div>

            {loading ? (
                <div className="flex-1 flex flex-col items-center justify-center">
                    <Loader2 className="animate-spin text-indigo-600 mb-4" size={60} />
                    <p className="text-slate-400 font-black uppercase tracking-widest text-xs">Đang đồng bộ dữ liệu...</p>
                </div>
            ) : (
                <div className="flex-1 overflow-auto border border-slate-200 rounded-[2.5rem] bg-white shadow-2xl relative">
                    <div className="grid grid-cols-8 border-b border-slate-100 bg-white/90 backdrop-blur-md sticky top-0 z-40">
                        <div className="p-6 font-black text-slate-400 border-r border-slate-50 text-center text-[11px] uppercase tracking-[0.2em] flex items-center justify-center bg-slate-50/50">GIỜ</div>
                        {weekDays.map((d, idx) => {
                            const isToday = d.isSame(moment(), 'day');
                            return (
                                <div key={idx} className={`p-5 text-center border-r border-slate-50 last:border-r-0 ${isToday ? 'bg-indigo-50/30' : ''}`}>
                                    <div className={`font-black text-xs uppercase ${isToday ? 'text-indigo-600' : 'text-slate-400'}`}>{VN_DAYS[d.day()]}</div>
                                    <div className={`text-2xl font-black mt-1 ${isToday ? 'text-indigo-600' : 'text-slate-800'}`}>{d.format("DD")}</div>
                                </div>
                            );
                        })}
                    </div>

                    {getTimelineHours().map((hour) => (
                        <div key={hour} className="grid grid-cols-8 border-b border-slate-50 min-h-[140px] group transition-all">
                            <div className="p-4 font-black text-slate-300 border-r border-slate-50 flex items-start justify-center bg-slate-50/20 text-xs pt-6 tracking-tighter">{hour}</div>
                            {weekDays.map((d, idx) => {
                                const dateStr = d.format("YYYY-MM-DD");
                                const list = groupedTasks[dateStr]?.[hour] || [];
                                const isDirectlyInShift = isInsideShift(dateStr, hour);
                                return (
                                    <div 
                                        key={idx} 
                                        className={`p-2 border-r border-slate-50 last:border-r-0 relative flex flex-col gap-2 group/cell transition-colors ${isDirectlyInShift ? 'bg-white' : 'bg-slate-50/50'}`}
                                        style={!isDirectlyInShift ? { backgroundImage: 'linear-gradient(45deg, #f8fafc 25%, transparent 25%, transparent 50%, #f8fafc 50%, #f8fafc 75%, transparent 75%, transparent)' , backgroundSize: '20px 20px' } : {}}
                                    >
                                        {isDirectlyInShift && <div className="absolute left-0 top-0 bottom-0 w-1 bg-emerald-400 rounded-r-full"></div>}
                                        {isDirectlyInShift && list.length === 0 && (
                                            <div className="flex flex-col items-center justify-center h-full opacity-0 group-hover/cell:opacity-100 transition-opacity">
                                                <div className="bg-emerald-50 text-emerald-600 px-3 py-1 rounded-full text-[9px] font-black uppercase flex items-center gap-1 border border-emerald-100">
                                                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></div>
                                                    Sẵn sàng
                                                </div>
                                            </div>
                                        )}
                                        {list.map(task => (
                                            <div key={task.id} className={`p-3 rounded-[1.2rem] border shadow-xl transition-all hover:scale-[1.03] z-10 cursor-pointer ${['waiting_for_vet', 'examining'].includes(task.status) ? 'bg-white border-indigo-200 ring-4 ring-indigo-500/5' : 'bg-slate-50 border-slate-100 opacity-90'}`}>
                                                <div className="flex justify-between items-start mb-2">
                                                    <div className="flex items-center gap-2 min-w-0">
                                                        <div className="w-6 h-6 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-600"><UserCheck size={14} /></div>
                                                        <span className="font-black text-[12px] text-slate-800 truncate uppercase tracking-tighter">{task.pet?.name}</span>
                                                    </div>
                                                    <span className="text-[10px] bg-slate-800 px-2 py-0.5 rounded-md text-white font-black">{task.pet?.weight}kg</span>
                                                </div>
                                                <div className="bg-indigo-50/50 p-2 rounded-xl mb-2 border border-indigo-100/50"><p className="text-[10px] text-indigo-600 font-black truncate uppercase tracking-widest">{task.service?.name}</p></div>
                                                {renderVetAction(task)}
                                            </div>
                                        ))}
                                        {!isDirectlyInShift && <div className="absolute inset-0 flex items-center justify-center"><span className="text-[9px] font-black text-slate-300 uppercase tracking-widest -rotate-45">Nghỉ trực</span></div>}
                                    </div>
                                );
                            })}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}