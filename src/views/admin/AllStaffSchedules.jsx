import React, { useEffect, useState, useCallback } from "react";
import axiosClient from "../../api/axiosClient";
import { Search, Filter, Clock, Calendar, User, Loader2, CheckCircle, XCircle, AlertCircle, PawPrint, ChevronDown, ChevronUp } from "lucide-react";
import { toast } from "react-toastify";
import moment from "moment";

export default function AllStaffSchedules() {
    const [schedules, setSchedules] = useState([]);
    const [staffs, setStaffs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({ user_id: "", status: "" });
    const [expandedRow, setExpandedRow] = useState(null); // Để xem chi tiết đơn hàng từng ngày

    const fetchAllData = useCallback(async () => {
        setLoading(true);
        try {
            const [schedRes, staffRes] = await Promise.all([
                axiosClient.get(`/admin/all-schedules?user_id=${filters.user_id}&status=${filters.status}`),
                axiosClient.get("/stylists") 
            ]);
            setSchedules(schedRes.data);
            setStaffs(staffRes.data);
        } catch {
            toast.error("Lỗi tải dữ liệu lịch làm việc.");
        } finally {
            setLoading(false);
        }
    }, [filters]);

    useEffect(() => { fetchAllData(); }, [fetchAllData]);

    return (
        <div className="max-w-6xl mx-auto p-6 font-sans">
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-black text-slate-800 tracking-tight">TẤT CẢ LỊCH LÀM VIỆC</h1>
                    <p className="text-slate-500 font-medium italic">Theo dõi lịch sử ca làm và hiệu suất công việc</p>
                </div>

                <div className="flex flex-wrap gap-3 bg-white p-3 rounded-2xl shadow-sm border border-slate-100">
                    <div className="flex items-center gap-2 border-r pr-3">
                        <User size={16} className="text-slate-400" />
                        <select className="outline-none text-sm font-bold text-slate-600 bg-transparent" value={filters.user_id} onChange={(e) => setFilters({...filters, user_id: e.target.value})}>
                            <option value="">Tất cả nhân viên</option>
                            {staffs.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                        </select>
                    </div>
                    <div className="flex items-center gap-2">
                        <Filter size={16} className="text-slate-400" />
                        <select className="outline-none text-sm font-bold text-slate-600 bg-transparent" value={filters.status} onChange={(e) => setFilters({...filters, status: e.target.value})}>
                            <option value="">Trạng thái ca làm</option>
                            <option value="approved">Đã duyệt</option>
                            <option value="pending">Chờ duyệt</option>
                            <option value="rejected">Từ chối</option>
                        </select>
                    </div>
                </div>
            </div>

            {loading ? (
                <div className="flex justify-center py-20"><Loader2 className="animate-spin text-indigo-500" size={40}/></div>
            ) : (
                <div className="bg-white rounded-[2rem] border shadow-sm overflow-hidden">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-100 font-black text-slate-400 text-[11px] uppercase tracking-widest">
                                <th className="p-5">Nhân viên</th>
                                <th className="p-5">Ngày làm việc</th>
                                <th className="p-5">Khung giờ & Công việc</th>
                                <th className="p-5 text-center">Trạng thái</th>
                                <th className="p-5"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {schedules.length === 0 ? (
                                <tr><td colSpan="5" className="p-10 text-center text-slate-400 italic font-medium">Không tìm thấy dữ liệu.</td></tr>
                            ) : (
                                schedules.map(s => (
                                    <React.Fragment key={s.id}>
                                        <tr className={`hover:bg-slate-50 transition-colors ${expandedRow === s.id ? 'bg-indigo-50/30' : ''}`}>
                                            <td className="p-5">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-2xl bg-indigo-100 flex items-center justify-center text-indigo-600 font-black text-lg shadow-inner">{s.user?.name?.[0].toUpperCase()}</div>
                                                    <div><p className="font-black text-slate-800 leading-tight">{s.user?.name || 'N/A'}</p><p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">{s.user?.role}</p></div>
                                                </div>
                                            </td>
                                            <td className="p-5">
                                                <div className="flex items-center gap-2 text-slate-700 font-black">
                                                    <Calendar size={14} className="text-slate-400"/> {moment(s.work_date).format("DD/MM/YYYY")}
                                                    <span className="text-[10px] text-indigo-400 font-bold bg-indigo-50 px-2 py-0.5 rounded-full uppercase tracking-widest ml-1">Thứ {moment(s.work_date).day() + 1 === 1 ? 'CN' : moment(s.work_date).day() + 1}</span>
                                                </div>
                                            </td>
                                            <td className="p-5">
                                                <div className="flex flex-col gap-1">
                                                    <div className="flex items-center gap-2 text-slate-600 font-bold text-sm"><Clock size={14} className="text-slate-400"/> {s.start_time.slice(0,5)} - {s.end_time.slice(0,5)}</div>
                                                    <p className="text-[10px] font-black text-indigo-600 uppercase tracking-tighter">Tasks: {s.booking_count || 0} lịch hẹn</p>
                                                </div>
                                            </td>
                                            <td className="p-5 text-center">
                                                <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border shadow-sm ${
                                                    s.status === 'approved' ? 'bg-green-50 text-green-600 border-green-100' :
                                                    s.status === 'pending' ? 'bg-yellow-50 text-yellow-600 border-yellow-100' : 'bg-red-50 text-red-600 border-red-100'
                                                }`}>{s.status === 'approved' ? 'Đã duyệt' : s.status === 'pending' ? 'Chờ duyệt' : 'Từ chối'}</span>
                                            </td>
                                            <td className="p-5 text-right">
                                                {s.tasks?.length > 0 && (
                                                    <button onClick={() => setExpandedRow(expandedRow === s.id ? null : s.id)} className="p-2 hover:bg-white rounded-xl transition-all border border-transparent hover:border-slate-200">
                                                        {expandedRow === s.id ? <ChevronUp size={18}/> : <ChevronDown size={18}/>}
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                        {/* HIỂN THỊ CHI TIẾT ĐƠN HÀNG KHI CLICK CHI TIẾT */}
                                        {expandedRow === s.id && (
                                            <tr className="bg-slate-50/50">
                                                <td colSpan="5" className="p-6">
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 animate-in fade-in slide-in-from-top-2 duration-300">
                                                        {s.tasks.map(task => (
                                                            <div key={task.id} className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between group">
                                                                <div className="flex items-center gap-4">
                                                                    <div className="text-xs font-black text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-xl border border-indigo-100 shadow-sm">{moment(task.booking_time).format("HH:mm")}</div>
                                                                    <div>
                                                                        <p className="text-sm font-black text-slate-800 flex items-center gap-1.5"><PawPrint size={14} className="text-indigo-400"/> {task.pet?.name}</p>
                                                                        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">{task.service?.name}</p>
                                                                    </div>
                                                                </div>
                                                                <span className="text-[9px] font-black uppercase text-slate-300 group-hover:text-indigo-400 transition-colors">{task.status}</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                    </React.Fragment>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}