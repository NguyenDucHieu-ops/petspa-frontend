import React, { useState, useEffect } from "react";
import axiosClient from "../../api/axiosClient.js";
import { 
    Clock, UserRound, Loader2, Calendar, 
    ArrowRight, Filter, Users, Timer, ChevronLeft, ChevronRight 
} from "lucide-react";

function AttendanceHistory() {
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(false);
    const [totalMinutes, setTotalMinutes] = useState(0);

    const [pagination, setPagination] = useState({
        current_page: 1,
        last_page: 1,
        total: 0,
    });

    const today = new Date();
    const defaultStartDate = new Date(today.getFullYear(), today.getMonth(), 1).toISOString().split("T")[0];
    const defaultEndDate = today.toISOString().split("T")[0];

    const [startDate, setStartDate] = useState(defaultStartDate);
    const [endDate, setEndDate] = useState(defaultEndDate);
    const [filterKey, setFilterKey] = useState(0);

    useEffect(() => {
        let isMounted = true;
        const loadHistory = async () => {
            setLoading(true);
            try {
                const res = await axiosClient.get("/admin/attendance/history", {
                    params: {
                        page: pagination.current_page,
                        start_date: startDate,
                        end_date: endDate,
                    },
                });
                if (!isMounted) return;
                
                const data = res.data;
                const list = data.data || [];
                setHistory(list);

                const total = list.reduce((acc, cur) => acc + (cur.duration_minutes || 0), 0);
                setTotalMinutes(total);

                setPagination({
                    current_page: data.current_page,
                    last_page: data.last_page,
                    total: data.total,
                });
            } catch (error) {
                console.error("❌ API error:", error);
                if (isMounted) {
                    setHistory([]);
                    setTotalMinutes(0);
                }
            } finally {
                if (isMounted) setLoading(false);
            }
        };

        loadHistory();
        return () => { isMounted = false; };
    }, [pagination.current_page, startDate, endDate, filterKey]);

    const applyFilter = () => {
        if (pagination.current_page !== 1) {
            setPagination(prev => ({ ...prev, current_page: 1 }));
        } else {
            setFilterKey(prev => prev + 1);
        }
    };

    const handlePageChange = (page) => {
        if (page >= 1 && page <= pagination.last_page) {
            setPagination(prev => ({ ...prev, current_page: page }));
        }
    };

    const formatDuration = (minutes) => {
        if (!minutes) return "0h 0m";
        const h = Math.floor(minutes / 60);
        const m = minutes % 60;
        return `${h}h ${m}m`;
    };

    const formatDateTime = (isoString) => {
        if (!isoString) return { date: "—", time: "—" };
        const d = new Date(isoString);
        return {
            date: d.toLocaleDateString("vi-VN", { day: '2-digit', month: '2-digit', year: 'numeric' }),
            time: d.toLocaleTimeString("vi-VN", { hour: '2-digit', minute: '2-digit' })
        };
    };

    return (
        <div className="max-w-7xl mx-auto px-4 py-8 font-sans animate-fade-in">
            
            {/* 1. HEADER & SUMMARY SECTION */}
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-6">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
                        <div className="p-2.5 bg-slate-900 text-white rounded-2xl shadow-lg">
                            <Clock size={28} />
                        </div>
                        Nhật ký Chấm công
                    </h1>
                    <p className="text-slate-500 font-medium mt-2 ml-14">Quản lý và đối soát thời gian làm việc của đội ngũ.</p>
                </div>

                <div className="flex items-center gap-4">
                    <div className="bg-white p-4 px-6 rounded-[1.5rem] border border-slate-100 shadow-sm flex items-center gap-4">
                        <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center">
                            <Timer size={22} />
                        </div>
                        <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Tổng thời gian lọc</p>
                            <p className="text-xl font-black text-slate-900 tabular-nums">{formatDuration(totalMinutes)}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* 2. FILTER TOOLBAR */}
            <div className="bg-white/60 backdrop-blur-md p-4 rounded-[2rem] border border-slate-200/60 flex flex-wrap items-center gap-6 mb-8 shadow-sm">
                <div className="flex items-center gap-3">
                    <div className="flex items-center bg-white border border-slate-200 rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-indigo-500/20 transition-all shadow-inner">
                        <div className="pl-4 text-slate-400"><Calendar size={16} /></div>
                        <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="p-2.5 text-sm font-bold text-slate-700 outline-none border-none bg-transparent w-40"/>
                        <span className="px-1 text-slate-300 font-bold"><ArrowRight size={14} /></span>
                        <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="p-2.5 text-sm font-bold text-slate-700 outline-none border-none bg-transparent w-40"/>
                    </div>
                </div>

                <button 
                    onClick={applyFilter} 
                    className="flex items-center gap-2 px-8 py-3 bg-slate-900 text-white rounded-xl font-black text-xs uppercase tracking-[0.15em] hover:bg-indigo-600 transition-all shadow-xl shadow-slate-200"
                >
                    <Filter size={14} strokeWidth={3} />
                    Lọc dữ liệu
                </button>
            </div>

            {/* 3. MAIN DATA TABLE */}
            <div className="bg-white rounded-[2.5rem] border border-slate-200/60 shadow-sm overflow-hidden min-h-[400px] flex flex-col">
                {loading ? (
                    <div className="flex-1 flex flex-col items-center justify-center py-40">
                        <Loader2 className="animate-spin text-indigo-600 mb-4" size={40} />
                        <p className="text-slate-400 font-black text-[11px] uppercase tracking-widest">Đang trích xuất nhật ký...</p>
                    </div>
                ) : history.length === 0 ? (
                    <div className="flex-1 flex flex-col items-center justify-center py-40 text-center">
                        <Users size={60} strokeWidth={1} className="text-slate-200 mb-4" />
                        <p className="text-slate-500 font-bold uppercase text-xs tracking-widest">Không có dữ liệu trong khoảng thời gian này</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse tabular-nums">
                            <thead>
                                <tr className="bg-slate-50/80 border-b border-slate-100">
                                    <th className="px-8 py-5 text-[11px] font-black text-slate-400 uppercase tracking-widest">Nhân viên</th>
                                    <th className="px-6 py-5 text-[11px] font-black text-slate-400 uppercase tracking-widest text-center">Thời điểm vào</th>
                                    <th className="px-6 py-5 text-[11px] font-black text-slate-400 uppercase tracking-widest text-center">Thời điểm ra</th>
                                    <th className="px-8 py-5 text-[11px] font-black text-indigo-600 uppercase tracking-widest text-right">Thời gian làm</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {history.map((item) => {
                                    const inData = formatDateTime(item.check_in_time);
                                    const outData = formatDateTime(item.check_out_time);
                                    return (
                                        <tr key={item.id} className="group hover:bg-indigo-50/30 transition-all">
                                            <td className="px-8 py-5">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-500 border border-white shadow-sm group-hover:scale-110 transition-transform">
                                                        <UserRound size={20} />
                                                    </div>
                                                    <span className="font-bold text-slate-800 text-[15px]">{item.user?.name || "N/A"}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-5 text-center">
                                                <p className="text-sm font-bold text-slate-700">{inData.time}</p>
                                                <p className="text-[10px] font-bold text-slate-400 uppercase">{inData.date}</p>
                                            </td>
                                            <td className="px-6 py-5 text-center">
                                                <p className="text-sm font-bold text-slate-700">{outData.time}</p>
                                                <p className="text-[10px] font-bold text-slate-400 uppercase">{outData.date}</p>
                                            </td>
                                            <td className="px-8 py-5 text-right">
                                                <span className="inline-block px-4 py-1.5 bg-indigo-50 text-indigo-700 rounded-xl font-black text-[13px] border border-indigo-100/50">
                                                    {formatDuration(item.duration_minutes)}
                                                </span>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* 4. MODERN PAGINATION */}
                {!loading && pagination.last_page > 1 && (
                    <div className="mt-auto p-6 bg-slate-50/50 border-t border-slate-100 flex items-center justify-between">
                        <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest">
                            Trang {pagination.current_page} / {pagination.last_page}
                        </p>
                        
                        <div className="flex items-center gap-2">
                            <button
                                disabled={pagination.current_page === 1}
                                onClick={() => handlePageChange(pagination.current_page - 1)}
                                className="p-2.5 bg-white border border-slate-200 rounded-xl text-slate-400 hover:text-indigo-600 hover:border-indigo-200 transition-all disabled:opacity-30 shadow-sm"
                            >
                                <ChevronLeft size={20} />
                            </button>

                            <div className="flex items-center px-4 h-10 bg-white border border-slate-200 rounded-xl font-black text-sm text-indigo-600 shadow-inner">
                                {pagination.current_page}
                            </div>

                            <button
                                disabled={pagination.current_page === pagination.last_page}
                                onClick={() => handlePageChange(pagination.current_page + 1)}
                                className="p-2.5 bg-white border border-slate-200 rounded-xl text-slate-400 hover:text-indigo-600 hover:border-indigo-200 transition-all disabled:opacity-30 shadow-sm"
                            >
                                <ChevronRight size={20} />
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* CUSTOM STYLES */}
            <style dangerouslySetInnerHTML={{ __html: `
                .animate-fade-in { animation: fadeIn 0.5s ease-out forwards; }
                @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
                .tabular-nums { font-variant-numeric: tabular-nums; }
            `}} />
        </div>
    );
}

export default AttendanceHistory;