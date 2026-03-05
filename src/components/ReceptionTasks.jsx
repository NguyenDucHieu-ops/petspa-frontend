import { useEffect, useState } from "react";
import axiosClient from "../api/axiosClient.js";
import React from "react";
import {
    Loader2, CalendarCheck, Search, Stethoscope, CheckCircle, Play,
    UserX, History, XCircle, Clock, LogOut, UserPlus, X, DollarSign,
    AlertTriangle, PhoneOff
} from "lucide-react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import moment from "moment";
import { useNavigate } from "react-router-dom"; 

export default function ReceptionTasks() {
    const navigate = useNavigate();
    const [tasks, setTasks] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);
    const [viewMode, setViewMode] = useState('today'); 
    
    // State Chấm công
    const [attendance, setAttendance] = useState(null); 
    const [loadingAttendance, setLoadingAttendance] = useState(false);

    // State Phân công
    const [showAssignModal, setShowAssignModal] = useState(false);
    const [selectedTask, setSelectedTask] = useState(null); 
    const [staffList, setStaffList] = useState([]); 
    const [selectedStaffId, setSelectedStaffId] = useState(""); 
    const [assigning, setAssigning] = useState(false); 

    const isToday = moment().format('DD/MM/YYYY');

    // Helper: Hiển thị trạng thái thông minh
    const getStatusLabel = (task) => {
        const status = task.status;
        const type = task.service?.type || 'grooming'; 

        if (status === 'pending') return "Chờ duyệt";
        if (status === 'confirmed') return "Đã xác nhận";
        if (status === 'booked') return "Khách đặt lịch";
        if (status === 'cancelled') return "Đã hủy";
        if (status === 'no_show') return "Vắng mặt";
        if (status === 'completed') return "Đã thanh toán";
        if (status === 'finished') return "Hoàn thành (Chờ thanh toán)";

        if (type === 'boarding') { 
            if (status === 'processing') return "Đang lưu trú";
            if (status === 'drying') return "Đang chăm sóc";
            if (status === 'finishing') return "Chờ trả phòng";
        }
        
        if (type === 'vet_exam') { 
            if (status === 'waiting_for_vet') return "Chờ bác sĩ";
            if (status === 'examining') return "Đang khám bệnh";
            if (status === 'vet_prescribed') return "Đã kê đơn";
        }

        if (status === 'check_in') return "Đã Check-in";
        if (status === 'processing') return "Đang tắm";
        if (status === 'drying') return "Đang sấy";
        if (status === 'finishing') return "Đang cắt tỉa";

        return status; 
    };

    // 1. Fetch danh sách
    const fetchTasks = async (mode = 'today', term = '') => {
        setLoading(true);
        try {
            let url = `/reception/tasks`; 
            if (mode === 'search') {
                url = `/reception/search-task?term=${term}`; 
            }
            const { data } = await axiosClient.get(url);
            setTasks(data);
            setViewMode(mode);
            if (mode === 'search' && data.length === 0) {
                toast.info(`Không tìm thấy đơn hàng nào khớp với "${term}".`);
            }
        } catch (e) {
            console.error(e);
            toast.error("Lỗi tải dữ liệu.");
        } finally {
            setLoading(false);
        }
    };
    
    const fetchAttendanceStatus = async () => {
        try {
            const { data } = await axiosClient.get('/staff/attendance/status');
            setAttendance(data);
        } catch (error) { console.error(error); }
    };

    const fetchStaffList = async () => {
        try {
            const { data } = await axiosClient.get('/stylists'); 
            setStaffList(data);
        } catch (e) { console.error(e); }
    };

    const handleAttendance = async (type) => {
        if (!window.confirm(`Bạn có chắc chắn muốn ${type === 'in' ? 'Bắt đầu ca' : 'Kết thúc ca'} làm việc?`)) return;
        setLoadingAttendance(true);
        try {
            const endpoint = type === 'in' ? '/staff/check-in' : '/staff/check-out';
            await axiosClient.post(endpoint);
            toast.success(type === 'in' ? "Check-in thành công!" : "Check-out thành công!");
            fetchAttendanceStatus(); 
        } catch (error) {
            toast.error(error.response?.data?.message || "Lỗi chấm công");
        } finally {
            setLoadingAttendance(false);
        }
    };

    // Logic Check-in & Phân công
    const handleCheckInClick = (task) => {
        if (task.stylist_id || task.stylist) {
            processCheckIn(task.id);
        } else {
            setSelectedTask(task);
            setSelectedStaffId("");
            setShowAssignModal(true);
        }
    };

    const processCheckIn = async (taskId) => {
        if (!window.confirm("Xác nhận khách đã đến và Check-in?")) return;
        try {
            await axiosClient.patch(`/reception/tasks/${taskId}/check-in`);
            toast.success("Check-in thành công!");
            fetchTasks(viewMode, searchTerm);
        } catch (error) {
            toast.error(error.response?.data?.message || "Lỗi Check-in");
        }
    };

    const handleAssignAndCheckIn = async () => {
        if (!selectedStaffId) {
            toast.warning("Vui lòng chọn nhân viên!");
            return;
        }
        setAssigning(true);
        try {
            await axiosClient.patch(`/bookings/${selectedTask.id}/assign`, { stylist_id: selectedStaffId });
            await axiosClient.patch(`/reception/tasks/${selectedTask.id}/check-in`);
            toast.success("Phân công & Check-in thành công!");
            setShowAssignModal(false);
            fetchTasks(viewMode, searchTerm);
        } catch (error) {
            console.error(error);
            toast.error("Lỗi: " + (error.response?.data?.message || "Không thể phân công"));
        } finally {
            setAssigning(false);
        }
    };

    // 👇 ĐÃ SỬA: SỬ DỤNG BIẾN ERROR ĐỂ TRÁNH LINT ERROR
    const handleCancelOverdue = async (task, reason = 'no_show') => {
        const confirmMsg = reason === 'no_show' 
            ? "Xác nhận khách Vắng Mặt (No-Show)? Đơn hàng sẽ bị hủy." 
            : "Bạn chắc chắn muốn Hủy đơn hàng này?";
            
        if (!window.confirm(confirmMsg)) return;

        try {
            await axiosClient.patch(`/bookings/${task.id}/status`, { status: reason });
            toast.success(reason === 'no_show' ? "Đã đánh dấu Vắng Mặt." : "Đã hủy đơn hàng.");
            fetchTasks(viewMode, searchTerm);
        } catch (error) {
            console.error("Lỗi hủy đơn:", error); // <--- Đã dùng biến error
            toast.error(error.response?.data?.message || "Lỗi khi cập nhật trạng thái.");
        }
    };

    useEffect(() => {
        fetchTasks('today');
        fetchAttendanceStatus();
        fetchStaffList();
    }, []);
    
    const handleSearch = () => { fetchTasks('search', searchTerm); };
    const handleReset = () => { setSearchTerm(''); fetchTasks('today'); };
    const handleAction = (task) => { navigate(`/staff-task/${task.id}`); }

    const checkOverdue = (bookingTime, status) => {
        if (!['pending', 'confirmed', 'booked'].includes(status)) return false;
        // Quá hạn 15 phút (cho thư thả hơn chút)
        return moment().isAfter(moment(bookingTime).add(15, 'minutes'));
    };
    
    // 👇 RENDER BUTTON THEO TRẠNG THÁI
    const renderActionButton = (task) => {
        const isOverdue = checkOverdue(task.booking_time, task.status);
        const status = task.status;
        const needsVetExam = task.service?.type === 'vet_exam';

        // 1. Nếu quá hạn -> Hiện nút xử lý đặc biệt
        if (isOverdue) {
            return (
                <div className="flex flex-col gap-2">
                    <button
                        onClick={() => handleCheckInClick(task)}
                        className="bg-green-600 hover:bg-green-700 text-white px-3 py-1.5 rounded-lg text-sm font-semibold flex gap-1 items-center justify-center transition shadow-sm w-full"
                    >
                        <CalendarCheck size={16} /> Vẫn Check-in
                    </button>
                    <div className="flex gap-1">
                        <button
                            onClick={() => handleCancelOverdue(task, 'no_show')}
                            className="bg-red-100 hover:bg-red-200 text-red-700 border border-red-200 px-2 py-1.5 rounded-lg text-xs font-bold flex gap-1 items-center transition flex-1 justify-center"
                            title="Khách không đến"
                        >
                            <UserX size={14} /> Vắng mặt
                        </button>
                        <button
                            onClick={() => handleCancelOverdue(task, 'cancelled')}
                            className="bg-gray-100 hover:bg-gray-200 text-gray-600 border border-gray-200 px-2 py-1.5 rounded-lg text-xs font-bold flex gap-1 items-center transition flex-1 justify-center"
                            title="Hủy vì lý do khác"
                        >
                            <PhoneOff size={14} /> Hủy
                        </button>
                    </div>
                </div>
            );
        }

        // 2. Chờ Check-in (Chưa quá hạn)
        if (['pending', 'confirmed', 'booked'].includes(status)) {
            return (
                <button
                    onClick={() => handleCheckInClick(task)}
                    className="bg-green-600 hover:bg-green-700 text-white px-3 py-1.5 rounded-lg text-sm font-semibold flex gap-1 items-center transition shadow-sm w-full justify-center"
                >
                    <CalendarCheck size={16} /> Check-in ngay
                </button>
            );
        } 
        
        // 3. Đã làm xong (Chờ thanh toán)
        if (['finished', 'vet_prescribed'].includes(status)) {
            return (
                <button
                    onClick={() => handleAction(task)}
                    className="bg-green-600 hover:bg-green-700 text-white px-3 py-1.5 rounded-lg text-sm font-semibold flex gap-1 items-center transition shadow-sm"
                >
                    <DollarSign size={16} /> Thanh toán
                </button>
            );
        }

        // 4. Đã hoàn tất / Hủy
        if (['completed', 'cancelled', 'no_show'].includes(status)) {
             return (
                <span className={`flex items-center gap-1 text-sm font-bold px-3 py-1 rounded-full 
                    ${status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                    {status === 'completed' ? <CheckCircle size={14}/> : <UserX size={14}/>} 
                    {status === 'completed' ? "Đã Thanh toán" : "Đã hủy/Vắng"}
                </span>
            );
        }
        
        // 5. Đang thực hiện
        let label = 'Xem chi tiết';
        let icon = Play;
        let color = 'bg-indigo-600 hover:bg-indigo-700';

        if (['processing', 'drying', 'finishing', 'check_in'].includes(status)) {
             label = 'Đang phục vụ';
             color = 'bg-blue-600 hover:bg-blue-700 opacity-80';
        } else if (needsVetExam && ['waiting_for_vet', 'examining'].includes(status)) {
             label = 'Đang khám';
             icon = Stethoscope;
             color = 'bg-purple-600 hover:bg-purple-700 opacity-80';
        }
        
        return (
            <button
                onClick={() => handleAction(task)}
                className={`${color} text-white px-3 py-1.5 rounded-lg text-sm font-semibold flex gap-1 items-center transition shadow-sm`}
            >
                {React.createElement(icon, { size: 16 })} {label}
            </button>
        );
    }

    return (
        <div className="p-6 max-w-5xl mx-auto min-h-screen bg-gray-50">
            <ToastContainer position="top-center" />
            
            {/* HEADER */}
            <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
                <div>
                    <h1 className="text-3xl font-extrabold text-indigo-800 flex items-center gap-3">
                        <CalendarCheck size={36} /> Bàn Làm Việc Lễ Tân
                    </h1>
                    <div className="mt-3 flex items-center gap-4">
                        {attendance && attendance.check_in_time && !attendance.check_out_time ? (
                            <div className="flex items-center gap-3 bg-green-50 px-4 py-2 rounded-xl border border-green-200 shadow-sm animate-fade-in">
                                <div className="bg-green-100 p-2 rounded-full text-green-600"><Clock size={20} className="animate-pulse"/></div>
                                <div>
                                    <p className="text-xs text-gray-500 font-semibold uppercase">Đang trong ca làm việc</p>
                                    <p className="text-sm font-bold text-green-700">Bắt đầu: {moment(attendance.check_in_time).format("HH:mm")}</p>
                                </div>
                                <button onClick={() => handleAttendance('out')} disabled={loadingAttendance} className="ml-2 bg-red-50 text-red-600 hover:bg-red-100 px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 border border-red-100"><LogOut size={14}/> Tan ca</button>
                            </div>
                        ) : (
                            <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-xl border border-gray-200 shadow-sm">
                                <div className="bg-gray-100 p-2 rounded-full text-gray-400"><Clock size={20}/></div>
                                <div>
                                    <p className="text-xs text-gray-500 font-semibold uppercase">Chưa vào ca</p>
                                    <button onClick={() => handleAttendance('in')} disabled={loadingAttendance} className="text-sm font-bold text-indigo-600 hover:underline">Bắt đầu làm việc ngay</button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
                
                <div className="flex w-full md:w-auto gap-2 bg-white p-2 rounded-xl shadow-sm border">
                    <div className="relative flex-1 md:w-64">
                        <input type="text" placeholder="Mã đơn / SĐT / Tên..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') handleSearch(); }} className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm transition" />
                        <Search className="absolute left-3 top-2.5 text-gray-400" size={16} />
                    </div>
                    <button onClick={handleSearch} className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center gap-2 text-sm font-bold transition">Tra cứu</button>
                    {viewMode === 'search' && <button onClick={handleReset} className="px-3 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 flex items-center gap-1 text-sm font-bold transition" title="Quay lại hôm nay"><XCircle size={18} /></button>}
                </div>
            </div>
            
            {/* MAIN CONTENT AREA */}
            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
                <div className={`px-6 py-4 border-b flex justify-between items-center ${viewMode === 'today' ? 'bg-indigo-50' : 'bg-gray-100'}`}>
                    <h2 className={`text-lg font-bold flex items-center gap-2 ${viewMode === 'today' ? 'text-indigo-800' : 'text-gray-700'}`}>
                        {viewMode === 'today' ? <><CalendarCheck size={20}/> Công Việc Cần Làm Hôm Nay ({isToday})</> : <><History size={20}/> Kết Quả Tìm Kiếm {searchTerm ? `"${searchTerm}"` : "(Tất cả lịch sử)"}</>}
                    </h2>
                    {viewMode === 'search' && <span className="text-xs font-semibold bg-gray-200 px-3 py-1 rounded-full text-gray-600">Đang xem chế độ lịch sử</span>}
                </div>

                <div className="p-4 bg-gray-50/50 min-h-[400px]">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center h-64 text-gray-400"><Loader2 className="animate-spin mb-2" size={40} /><p>Đang tải dữ liệu...</p></div>
                    ) : (
                        <div className="space-y-3">
                            {(tasks.length > 0) ? (
                                tasks.map(task => {
                                    return (
                                        <div key={task.id} className={`p-4 rounded-xl flex flex-col md:flex-row justify-between items-center gap-4 transition-all hover:shadow-md border border-gray-200 bg-white ${checkOverdue(task.booking_time, task.status) ? 'border-l-4 border-l-red-500 bg-red-50/30' : ''} ${['completed', 'cancelled', 'no_show'].includes(task.status) ? 'opacity-80 bg-gray-50' : ''}`}>
                                            <div className="flex-1 w-full">
                                                <div className="flex items-center gap-3 mb-1">
                                                    <span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded text-xs font-mono font-bold">#{task.code}</span>
                                                    <span className="font-bold text-gray-800 text-lg">{task.pet?.name}</span>
                                                    {checkOverdue(task.booking_time, task.status) && <span className="px-2 py-0.5 bg-red-100 text-red-600 text-[10px] font-bold rounded border border-red-200 animate-pulse flex items-center gap-1"><AlertTriangle size={10}/> QUÁ HẠN CHECK-IN</span>}
                                                </div>
                                                <div className="text-sm text-gray-600 flex flex-wrap gap-x-4 gap-y-1">
                                                    <span>👤 Khách: <b>{task.user?.name || 'Vãng lai'}</b> ({task.user?.phone})</span>
                                                    <span>✂️ Stylist: {task.stylist ? <b> {task.stylist.name}</b> : <b className="text-orange-500"> Ngẫu nhiên (Chưa gán)</b>}</span>
                                                    <span>🕒 Giờ hẹn: <b className="text-indigo-600">{moment(task.booking_time).format("HH:mm - DD/MM")}</b></span>
                                                </div>
                                                <div className="mt-2 flex items-center gap-2">
                                                    <span className="text-xs text-gray-500 uppercase font-semibold">Trạng thái:</span>
                                                    <span className={`text-xs font-bold px-2 py-1 rounded bg-blue-100 text-blue-700`}>{getStatusLabel(task)}</span>
                                                </div>
                                            </div>
                                            
                                            <div className="shrink-0 w-full md:w-auto">
                                                {renderActionButton(task)} 
                                            </div>
                                        </div>
                                    );
                                })
                            ) : (
                                <div className="flex flex-col items-center justify-center h-64 text-gray-400">
                                    <Search size={48} className="mb-3 opacity-20"/>
                                    <p className="font-medium">{viewMode === 'today' ? "Tuyệt vời! Không có việc tồn đọng hôm nay." : "Không tìm thấy đơn hàng nào."}</p>
                                    {viewMode === 'search' && <button onClick={handleReset} className="mt-3 text-indigo-600 hover:underline text-sm">Quay về danh sách hôm nay</button>}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {showAssignModal && selectedTask && (
                <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
                    <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden">
                        <div className="bg-indigo-600 p-4 flex justify-between items-center text-white">
                            <h3 className="font-bold text-lg flex items-center gap-2"><UserPlus size={20}/> Phân Công Nhân Viên</h3>
                            <button onClick={() => setShowAssignModal(false)} className="hover:bg-indigo-700 p-1 rounded"><X size={20}/></button>
                        </div>
                        <div className="p-6">
                            <div className="mb-4 bg-indigo-50 p-3 rounded-lg border border-indigo-100">
                                <p className="text-sm text-indigo-800 font-semibold">Khách đã đặt chế độ "Ngẫu nhiên".</p>
                                <p className="text-xs text-indigo-600 mt-1">Vui lòng chọn nhân viên đang rảnh để thực hiện dịch vụ cho bé <b>{selectedTask.pet?.name}</b>.</p>
                            </div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">Chọn Stylist / Bác sĩ:</label>
                            <select className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none font-medium" value={selectedStaffId} onChange={(e) => setSelectedStaffId(e.target.value)}>
                                <option value="">-- Chọn nhân viên --</option>
                                {staffList.map(staff => (<option key={staff.id} value={staff.id}>{staff.name} ({staff.role === 'vet' ? 'Bác sĩ' : 'Stylist'})</option>))}
                            </select>
                            <div className="mt-6 flex gap-3">
                                <button onClick={() => setShowAssignModal(false)} className="flex-1 py-3 bg-gray-100 text-gray-700 font-bold rounded-xl hover:bg-gray-200 transition">Hủy bỏ</button>
                                <button onClick={handleAssignAndCheckIn} disabled={assigning} className="flex-1 py-3 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition flex items-center justify-center gap-2">{assigning ? <Loader2 className="animate-spin"/> : <CheckCircle size={18}/>} Xác nhận & Check-in</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}