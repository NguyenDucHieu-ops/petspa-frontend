import React, { useEffect, useState } from "react";
import axiosClient from "../../api/axiosClient";
import { Users, Clock, ShieldCheck, Loader2, CalendarDays, PawPrint } from "lucide-react";
import moment from "moment";

export default function TodayStaffSchedule() {
    const [schedules, setSchedules] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        axiosClient.get("/staff/today-schedules")
            .then(({ data }) => setSchedules(data))
            .finally(() => setLoading(false));
    }, []);

    if (loading) return <div className="flex justify-center p-20"><Loader2 className="animate-spin text-indigo-500" size={40}/></div>;

    return (
        <div className="max-w-6xl mx-auto p-6 font-sans">
            <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h1 className="text-4xl font-black text-slate-900 tracking-tight flex items-center gap-3">
                        <Users className="text-indigo-600" size={36} /> NHÂN SỰ ĐANG TRỰC
                    </h1>
                    <p className="text-slate-500 mt-2 font-bold text-lg">
                        Ngày {moment().format("DD/MM/YYYY")} — {moment().format("dddd")}
                    </p>
                </div>
                <div className="bg-green-50 text-green-700 px-6 py-3 rounded-2xl border border-green-100 font-bold flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-green-500 animate-ping"></div>
                    {schedules.length} Nhân viên đang sẵn sàng
                </div>
            </div>

            <div className="grid lg:grid-cols-2 gap-8">
                {schedules.length === 0 ? (
                    <div className="col-span-2 p-20 text-center bg-white rounded-[3rem] border-2 border-dashed border-slate-200">
                        <Users className="mx-auto mb-4 opacity-20" size={64} />
                        <p className="text-slate-400 font-black text-xl uppercase italic">Chưa có lịch trực được duyệt cho hôm nay.</p>
                    </div>
                ) : (
                    schedules.map(s => (
                        <div key={s.id} className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 flex flex-col gap-6 hover:shadow-xl transition-all duration-500">
                            {/* Header: Staff Info */}
                            <div className="flex items-center gap-5">
                                <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-black text-3xl shadow-lg">
                                    {s.user.name[0].toUpperCase()}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h3 className="font-black text-slate-800 text-2xl truncate">{s.user.name}</h3>
                                    <div className="flex items-center gap-3 mt-1">
                                        <span className="text-[10px] font-black text-indigo-500 bg-indigo-50 px-2 py-0.5 rounded-md uppercase tracking-[0.1em]">{s.user.role}</span>
                                        <div className="flex items-center gap-1.5 text-sm text-slate-500 font-bold">
                                            <Clock size={16} className="text-slate-400" /> {s.start_time.slice(0, 5)} - {s.end_time.slice(0, 5)}
                                        </div>
                                    </div>
                                </div>
                                <ShieldCheck className="text-green-500 shrink-0" size={32} />
                            </div>

                            {/* Body: Assigned Bookings (Lịch khách đặt) */}
                            <div className="space-y-3">
                                <p className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                    <CalendarDays size={14}/> Lịch hẹn của nhân viên ({s.user.bookings?.length || 0})
                                </p>
                                
                                {s.user.bookings && s.user.bookings.length > 0 ? (
                                    <div className="grid gap-3">
                                        {s.user.bookings.map(b => (
                                            <div key={b.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 group/item hover:bg-indigo-50 hover:border-indigo-200 transition-colors">
                                                <div className="flex items-center gap-4">
                                                    <div className="font-black text-indigo-600 text-sm bg-white px-3 py-1.5 rounded-xl shadow-sm border border-indigo-50">
                                                        {moment(b.booking_time).format("HH:mm")}
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-black text-slate-800 flex items-center gap-1">
                                                            <PawPrint size={12} className="text-indigo-400"/> {b.pet?.name}
                                                        </p>
                                                        <p className="text-[11px] font-bold text-slate-500 uppercase">{b.service?.name}</p>
                                                    </div>
                                                </div>
                                                <span className="text-[10px] font-black uppercase text-indigo-400 group-hover/item:text-indigo-600">{b.status}</span>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="p-10 text-center bg-slate-50 rounded-3xl border border-dashed border-slate-200">
                                        <p className="text-xs text-slate-400 font-bold uppercase italic">Thợ đang rảnh - Có thể nhận khách mới</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}