import React, { useEffect, useState, useCallback } from "react";
import axiosClient from "../../api/axiosClient";
import { Check, X, Clock, Loader2, Calendar } from "lucide-react";
import { toast } from "react-toastify";
import moment from "moment";

export default function ApproveSchedules() {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);

    // Sử dụng useCallback để hàm không bị khởi tạo lại sau mỗi lần render
    const fetchRequests = useCallback(async (showLoading = false) => {
        if (showLoading) setLoading(true);
        try {
            const { data } = await axiosClient.get("/admin/schedule-requests");
            setRequests(data);
        } catch (err) {
            console.error(err);
            toast.error("Không thể tải danh sách yêu cầu.");
        } finally {
            setLoading(false);
        }
    }, []);

    // useEffect chỉ gọi fetch lần đầu
    useEffect(() => {
        fetchRequests();
    }, [fetchRequests]);

    const handleUpdate = async (id, status) => {
        try {
            // Hiển thị trạng thái đang xử lý nhẹ
            await axiosClient.patch(`/admin/schedule-requests/${id}`, { status });
            toast.success("Đã cập nhật trạng thái thành công!");
            // Gọi fetch lại để cập nhật danh sách nhưng không cần hiện màn hình loading lớn
            fetchRequests(false);
        } catch {
            // Bỏ biến 'e' nếu không dùng để hết lỗi 'defined but never used'
            toast.error("Lỗi khi xử lý cập nhật.");
        }
    };

    if (loading) {
        return (
            <div className="text-center py-20">
                <Loader2 className="animate-spin mx-auto text-indigo-600" size={40}/>
                <p className="text-slate-500 mt-2">Đang tải dữ liệu...</p>
            </div>
        );
    }

    return (
        <div className="max-w-5xl mx-auto p-6 font-sans">
            <h1 className="text-2xl font-black mb-8 text-slate-800 flex items-center gap-3">
                <Calendar className="text-indigo-600" /> DUYỆT CA LÀM VIỆC
            </h1>
            
            <div className="grid gap-4">
                {requests.length === 0 ? (
                    <div className="text-center p-10 bg-white rounded-3xl border border-dashed border-slate-200 text-gray-500 italic">
                        Không có yêu cầu nào đang chờ xử lý.
                    </div>
                ) : (
                    requests.map(r => (
                        <div key={r.id} className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between transition-all hover:shadow-md gap-4">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 font-bold text-xl uppercase shrink-0">
                                    {r.user?.name ? r.user.name[0] : "?"}
                                </div>
                                <div>
                                    <p className="font-bold text-slate-800 text-lg">{r.user?.name || "N/A"}</p>
                                    <p className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">{r.user?.role || "Staff"}</p>
                                    <div className="text-sm text-slate-500 mt-1 flex items-center gap-1.5 font-medium">
                                        <Clock size={14} className="text-slate-400" /> 
                                        {moment(r.work_date).format("DD/MM/YYYY")} 
                                        <span className="text-slate-300">|</span> 
                                        {r.start_time.slice(0,5)} - {r.end_time.slice(0,5)}
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center gap-3 self-end md:self-center">
                                {r.status === 'pending' ? (
                                    <>
                                        <button 
                                            onClick={() => handleUpdate(r.id, 'approved')} 
                                            className="p-3 bg-green-50 text-green-600 rounded-2xl hover:bg-green-600 hover:text-white transition shadow-sm active:scale-95"
                                            title="Duyệt"
                                        >
                                            <Check size={20}/>
                                        </button>
                                        <button 
                                            onClick={() => handleUpdate(r.id, 'rejected')} 
                                            className="p-3 bg-red-50 text-red-600 rounded-2xl hover:bg-red-600 hover:text-white transition shadow-sm active:scale-95"
                                            title="Từ chối"
                                        >
                                            <X size={20}/>
                                        </button>
                                    </>
                                ) : (
                                    <span className={`text-[10px] font-black uppercase px-4 py-2 rounded-full border shadow-sm ${
                                        r.status === 'approved' 
                                        ? 'bg-green-50 text-green-600 border-green-200' 
                                        : 'bg-red-50 text-red-600 border-red-200'
                                    }`}>
                                        {r.status === 'approved' ? 'Đã Duyệt' : 'Đã Từ Chối'}
                                    </span>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}