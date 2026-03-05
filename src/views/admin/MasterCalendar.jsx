import React, { useEffect, useState, useCallback } from "react";
import axiosClient from "../../api/axiosClient";
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Loader2, Users, Scissors, Clock, UserCheck } from "lucide-react";
import moment from "moment";
import { toast } from "react-toastify";

export default function MasterCalendar() {
    const [currentDate, setCurrentDate] = useState(moment());
    const [data, setData] = useState({ schedules: [], bookings: [] });
    const [loading, setLoading] = useState(true);
    const [viewMode, setViewMode] = useState('week');

    const fetchMasterData = useCallback(async () => {
        setLoading(true);
        const start = moment(currentDate).startOf(viewMode).format("YYYY-MM-DD");
        const end = moment(currentDate).endOf(viewMode).format("YYYY-MM-DD");
        
        try {
            // API trả về bookings kèm theo stylist/user relationship
            const { data } = await axiosClient.get(`/admin/master-calendar?start_date=${start}&end_date=${end}`);
            setData(data);
        } catch {
            toast.error("Không thể tải lịch vận hành.");
        } finally {
            setLoading(false);
        }
    }, [currentDate, viewMode]);

    useEffect(() => { fetchMasterData(); }, [fetchMasterData]);

    const days = [];
    const startDay = moment(currentDate).startOf(viewMode);
    const endDay = moment(currentDate).endOf(viewMode);
    let day = startDay.clone();
    while (day <= endDay) {
        days.push(day.clone());
        day.add(1, 'day');
    }

    return (
        <div className="max-w-full mx-auto p-6 font-sans bg-slate-50 min-h-screen">
            {/* Header điều hướng - Giữ nguyên logic cũ */}
            <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-black text-slate-800 tracking-tight flex items-center gap-3">
                        <CalendarIcon className="text-indigo-600" size={32}/> LỊCH VẬN HÀNH CHI TIẾT
                    </h1>
                    <p className="text-slate-500 font-bold uppercase text-xs tracking-widest mt-1">
                        {viewMode === 'week' ? 'Bàn điều phối tuần' : 'Tổng quan tháng'} — {currentDate.format("MMMM YYYY")}
                    </p>
                </div>

                <div className="flex items-center gap-3 bg-white p-2 rounded-2xl shadow-sm border border-slate-100">
                    <button onClick={() => setViewMode('week')} className={`px-4 py-2 rounded-xl text-xs font-black transition-all ${viewMode === 'week' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400'}`}>TUẦN</button>
                    <button onClick={() => setViewMode('month')} className={`px-4 py-2 rounded-xl text-xs font-black transition-all ${viewMode === 'month' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400'}`}>THÁNG</button>
                    <div className="w-px h-6 bg-slate-100 mx-2"></div>
                    <button onClick={() => setCurrentDate(prev => moment(prev).subtract(1, viewMode))} className="p-2 hover:bg-slate-50 rounded-lg"><ChevronLeft size={20}/></button>
                    <button onClick={() => setCurrentDate(moment())} className="px-3 py-1 text-xs font-bold text-indigo-600 hover:bg-indigo-50 rounded-lg">Hôm nay</button>
                    <button onClick={() => setCurrentDate(prev => moment(prev).add(1, viewMode))} className="p-2 hover:bg-slate-50 rounded-lg"><ChevronRight size={20}/></button>
                </div>
            </div>

            {loading ? (
                <div className="flex justify-center py-40"><Loader2 className="animate-spin text-indigo-500" size={48}/></div>
            ) : (
                <div className={`grid gap-6 ${viewMode === 'week' ? 'grid-cols-7' : 'grid-cols-1 md:grid-cols-4 lg:grid-cols-7'}`}>
                    {days.map(d => {
                        const dateStr = d.format("YYYY-MM-DD");
                        // ⭐ Chỉ lấy nhân sự đã duyệt (approved)
                        const daySchedules = data.schedules.filter(s => s.work_date === dateStr && s.status === 'approved');
                        const dayBookings = data.bookings.filter(b => moment(b.booking_time).format("YYYY-MM-DD") === dateStr);
                        const isToday = d.isSame(moment(), 'day');

                        return (
                            <div key={dateStr} className={`min-h-[400px] bg-white rounded-[2.5rem] border transition-all flex flex-col overflow-hidden ${isToday ? 'border-indigo-500 ring-4 ring-indigo-50 shadow-2xl z-10' : 'border-slate-100 shadow-sm'}`}>
                                {/* Header Ngày */}
                                <div className={`p-4 text-center border-bottom ${isToday ? 'bg-indigo-600 text-white' : 'bg-slate-50 text-slate-800'}`}>
                                    <p className="text-[10px] font-black uppercase opacity-80">Thứ {d.day() + 1 === 1 ? 'CN' : d.day() + 1}</p>
                                    <p className="text-2xl font-black">{d.format("DD")}</p>
                                </div>

                                <div className="p-4 flex-1 space-y-6 overflow-y-auto max-h-[600px] scrollbar-hide">
                                    {/* 1. Danh sách nhân sự trực ca */}
                                    <div>
                                        <p className="text-[10px] font-black text-slate-400 uppercase mb-3 flex items-center gap-1">
                                            <UserCheck size={12} className="text-green-500"/> Ca trực ({daySchedules.length})
                                        </p>
                                        <div className="space-y-2">
                                            {daySchedules.length > 0 ? daySchedules.map(s => (
                                                <div key={s.id} className="flex items-center gap-2 p-2 bg-green-50 rounded-xl border border-green-100">
                                                    <div className="w-6 h-6 rounded-lg bg-green-500 flex items-center justify-center text-[10px] font-bold text-white uppercase">
                                                        {s.user.name[0]}
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <p className="text-[10px] font-black text-slate-700 truncate">{s.user.name}</p>
                                                        <p className="text-[9px] font-bold text-green-600">{s.start_time.slice(0,5)} - {s.end_time.slice(0,5)}</p>
                                                    </div>
                                                </div>
                                            )) : <p className="text-[10px] italic text-slate-300">Không có ca trực</p>}
                                        </div>
                                    </div>

                                    {/* 2. Chi tiết lịch hẹn & Người làm */}
                                    <div>
                                        <p className="text-[10px] font-black text-slate-400 uppercase mb-3 flex items-center gap-1">
                                            <Scissors size={12} className="text-indigo-500"/> Công việc ({dayBookings.length})
                                        </p>
                                        <div className="space-y-3">
                                            {dayBookings.length > 0 ? dayBookings.map(b => (
                                                <div key={b.id} className="p-3 bg-white rounded-2xl border border-slate-100 shadow-sm hover:border-indigo-300 transition-all">
                                                    <div className="flex justify-between items-start mb-2">
                                                        <span className="flex items-center gap-1 text-[10px] font-black text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-lg">
                                                            <Clock size={10}/> {moment(b.booking_time).format("HH:mm")}
                                                        </span>
                                                        <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded-lg ${b.status === 'completed' ? 'bg-green-100 text-green-600' : 'bg-orange-100 text-orange-600'}`}>
                                                            {b.status}
                                                        </span>
                                                    </div>
                                                    
                                                    <p className="text-[11px] font-black text-slate-800 mb-1 leading-tight">
                                                        {b.pet?.name} <span className="text-slate-400 font-medium">({b.service?.name})</span>
                                                    </p>

                                                    {/* ⭐ Hiển thị Stylist đảm nhận */}
                                                    <div className="mt-2 pt-2 border-t border-dashed border-slate-100 flex items-center gap-2">
                                                        <div className="w-5 h-5 rounded-full bg-slate-200 flex items-center justify-center text-[8px] font-bold">
                                                            {b.stylist?.name ? b.stylist.name[0] : '?'}
                                                        </div>
                                                        <p className="text-[9px] font-bold text-slate-500">
                                                            Phụ trách: <span className="text-indigo-600">{b.stylist?.name || 'Chưa gán'}</span>
                                                        </p>
                                                    </div>
                                                </div>
                                            )) : <p className="text-[10px] italic text-slate-300">Trống lịch</p>}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}