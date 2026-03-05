import { useEffect, useState, useCallback } from "react";
import axiosClient from "../../api/axiosClient";
import { 
    ConciergeBell, 
    CheckCircle, 
    Loader2,
    LogIn,
    DollarSign,
    Users, 
    Send,
    Hourglass,
    Search,
    Calendar
} from "lucide-react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import moment from "moment";
import { useNavigate } from "react-router-dom";

// --- COMPONENT CON: PHÂN CÔNG NHÂN VIÊN ---
const AssignStaffComponent = ({ taskId, currentStaffId, staffs, onAssignSuccess }) => {
    const [selectedStylistId, setSelectedStylistId] = useState(currentStaffId || "");
    const [assignLoading, setAssignLoading] = useState(false);
    
    // Lọc danh sách nhân viên: Bác sĩ hoặc Stylist (loại bỏ tài khoản Lễ tân nếu có trong danh sách)
    const assignableStaffs = staffs.filter(st => 
        (st.role === 'staff' && !st.name.includes('Lễ Tân')) || st.role === 'vet'
    );

    const handleAssign = async () => {
        if (!selectedStylistId) {
            toast.warn("Vui lòng chọn nhân viên để phân công.");
            return;
        }
        setAssignLoading(true);
        try {
            // Khớp với Route::patch('/bookings/{id}/assign') trong api.php
            await axiosClient.patch(`/bookings/${taskId}/assign`, {
                stylist_id: selectedStylistId,
            });
            toast.success("Phân công thành công!");
            onAssignSuccess();
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.message || "Lỗi phân công");
        } finally {
            setAssignLoading(false);
        }
    };

    return (
        <div className="flex items-center gap-2 mt-2 pt-2 border-t border-gray-200">
            <select
                value={selectedStylistId}
                onChange={(e) => setSelectedStylistId(e.target.value)}
                className="p-2 border rounded-lg text-sm w-full bg-white outline-none focus:ring-2 focus:ring-indigo-500"
            >
                <option value="">Chọn NV...</option>
                {assignableStaffs.map(st => (
                    <option key={st.id} value={st.id}>
                        {st.name} ({st.role === 'vet' ? 'BS' : 'Stylist'})
                    </option>
                ))}
            </select>
            <button
                onClick={handleAssign}
                disabled={!selectedStylistId || assignLoading}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-2 rounded-lg font-bold shadow-sm flex items-center gap-1 disabled:bg-gray-400 transition-all"
            >
                {assignLoading ? <Loader2 size={16} className="animate-spin"/> : <Send size={16}/>}
            </button>
        </div>
    );
};

// --- COMPONENT CHÍNH: BÀN LÀM VIỆC LỄ TÂN ---
export default function ReceptionBoard() {
    const navigate = useNavigate(); 
    
    const [tasks, setTasks] = useState([]); // Các lịch đã gán người làm
    const [unassignedTasks, setUnassignedTasks] = useState([]); // Lịch chờ gán người (Ngẫu nhiên)
    const [staffs, setStaffs] = useState([]); 
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");

    const fetchTasks = useCallback(async () => {
        // Không set loading = true ở đây để tránh nháy màn hình khi auto-refresh
        try {
            // 1. Tải các tasks hôm nay (API khớp với api.php)
            const { data: assignedData } = await axiosClient.get('/reception/tasks');
            setTasks(assignedData);
            
            // 2. Tải các tasks chưa được gán (Ngẫu nhiên)
            const { data: unassignedData } = await axiosClient.get('/bookings/unassigned');
            setUnassignedTasks(unassignedData.data || unassignedData); 
            
            // 3. Tải danh sách Staffs/Stylists
            const { data: staffData } = await axiosClient.get('/stylists');
            setStaffs(staffData);

        } catch (error) {
            console.error("Lỗi đồng bộ dữ liệu:", error);
        } finally {
            setLoading(false);
        }
    }, []);

    // Tìm kiếm nhanh lịch hẹn
    const handleSearch = async (e) => {
        e.preventDefault();
        if (!searchQuery) { fetchTasks(); return; }
        try {
            const { data } = await axiosClient.get(`/reception/search-task?query=${searchQuery}`);
            setTasks(data);
        } catch {
            toast.error("Không tìm thấy lịch hẹn phù hợp");
        }
    };

    useEffect(() => {
        fetchTasks();
        const interval = setInterval(fetchTasks, 30000); // Tự động làm mới mỗi 30 giây
        return () => clearInterval(interval);
    }, [fetchTasks]);

    const handleCheckIn = async (id) => {
        if(!window.confirm("Xác nhận khách đã đến cửa hàng?")) return;
        try {
            // Patch trạng thái sang Check-in (Khớp api.php)
            await axiosClient.patch(`/reception/tasks/${id}/check-in`); 
            toast.success("Check-in thành công! Đã chuyển thông tin tới bác sĩ/nhân viên.");
            fetchTasks(); 
        } catch (error) {
            toast.error(error.response?.data?.message || "Lỗi check-in");
        }
    };
    
    // --- LOGIC PHÂN LOẠI TRẠNG THÁI ---
    const waitingGuests = tasks.filter(t => ['pending', 'confirmed', 'booked'].includes(t.status));
    const processingTasks = tasks.filter(t => 
        ['check_in', 'waiting_for_vet', 'examining', 'processing', 'drying', 'finishing'].includes(t.status)
    );
    const paymentGuests = tasks.filter(t => ['vet_prescribed', 'finished'].includes(t.status));

    if (loading) return (
        <div className="flex flex-col items-center justify-center min-h-screen gap-4">
            <Loader2 className="animate-spin text-indigo-600" size={48}/>
            <p className="text-slate-500 font-medium">Đang chuẩn bị bàn làm việc...</p>
        </div>
    );

    return (
        <div className="p-6 bg-slate-50 min-h-screen font-sans">
            <ToastContainer />
            
            {/* Header và Thanh tìm kiếm */}
            <div className="flex flex-col lg:flex-row justify-between items-center mb-8 gap-6">
                <div>
                    <h1 className="text-3xl font-black text-slate-800 flex items-center gap-3">
                        <ConciergeBell size={36} className="text-indigo-600"/> QUẦY LỄ TÂN
                    </h1>
                    <p className="text-slate-500 font-bold uppercase text-xs tracking-widest mt-1">
                        Điều phối vận hành hôm nay — {moment().format("DD/MM/YYYY")}
                    </p>
                </div>

                <div className="flex items-center gap-3 w-full lg:w-auto">
                    <form onSubmit={handleSearch} className="relative flex-1 lg:w-80">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18}/>
                        <input 
                            type="text" 
                            placeholder="Tìm SĐT, tên khách, tên thú cưng..." 
                            className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm transition-all"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </form>
                    <button 
                        onClick={() => navigate('/admin-bookings')} 
                        className="p-3 bg-white border border-slate-200 rounded-2xl hover:bg-slate-50 text-slate-600 shadow-sm"
                        title="Xem tất cả lịch hẹn"
                    >
                        <Calendar size={24}/>
                    </button>
                </div>
            </div>

            {/* BẢNG ĐIỀU PHỐI 4 CỘT */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                
                {/* CỘT 1: CẦN PHÂN CÔNG (NGẪU NHIÊN) */}
                <div className="bg-white p-5 rounded-[2rem] shadow-sm border-t-4 border-indigo-500">
                    <h2 className="text-lg font-black mb-6 flex items-center text-indigo-700 uppercase tracking-tighter">
                        <Users className="mr-2" size={20}/> Cần Phân Công ({unassignedTasks.length})
                    </h2>
                    <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-2 scrollbar-hide">
                        {unassignedTasks.length === 0 && <p className="text-slate-400 italic text-center py-10">Không có đơn chờ gán.</p>}
                        {unassignedTasks.map(task => (
                            <div key={task.id} className="p-4 border border-indigo-100 rounded-2xl bg-indigo-50/30 hover:shadow-md transition-all">
                                <div className="font-black text-slate-800 text-lg leading-tight">
                                    {task.pet?.name || "Thú cưng"} 
                                    <span className="text-xs font-bold text-indigo-600 block mt-1">
                                        Giờ hẹn: {moment(task.booking_time).format("HH:mm")}
                                    </span>
                                </div>
                                <div className="text-xs text-slate-500 mt-1 font-medium italic">{task.service?.name}</div>
                                <AssignStaffComponent 
                                    taskId={task.id} 
                                    staffs={staffs} 
                                    onAssignSuccess={fetchTasks} 
                                />
                            </div>
                        ))}
                    </div>
                </div>

                {/* CỘT 2: KHÁCH ĐÃ ĐẶT - CHỜ CHECK-IN */}
                <div className="bg-white p-5 rounded-[2rem] shadow-sm border-t-4 border-orange-500">
                    <h2 className="text-lg font-black mb-6 flex items-center text-orange-700 uppercase tracking-tighter">
                        <LogIn className="mr-2" size={20}/> Chờ Check-in ({waitingGuests.length})
                    </h2>
                    <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-2 scrollbar-hide">
                        {waitingGuests.length === 0 && <p className="text-slate-400 italic text-center py-10">Chưa có khách đến...</p>}
                        {waitingGuests.map(task => (
                            <div key={task.id} className="p-4 border border-orange-100 rounded-2xl bg-white hover:shadow-md transition-all">
                                <div className="flex justify-between items-start mb-2">
                                    <div className="font-black text-slate-800 text-lg">{task.pet?.name}</div>
                                    <span className="bg-slate-100 text-slate-500 text-[10px] font-black px-2 py-0.5 rounded-lg">
                                        {moment(task.booking_time).format("HH:mm")}
                                    </span>
                                </div>
                                <div className="text-xs text-slate-500 font-medium">{task.service?.name}</div>
                                <div className="mt-3 pt-3 border-t border-dashed border-orange-100 flex flex-col gap-3">
                                    <div className="text-[11px] font-bold text-slate-600">
                                        Phụ trách: <span className="text-indigo-600">{task.stylist?.name || "Chưa gán"}</span>
                                    </div>
                                    <button 
                                        onClick={() => handleCheckIn(task.id)}
                                        className="w-full bg-orange-600 hover:bg-orange-700 text-white py-2.5 rounded-xl font-black text-xs shadow-md shadow-orange-100 flex items-center justify-center gap-2 transition-all"
                                    >
                                        <CheckCircle size={14}/> XÁC NHẬN ĐẾN
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* CỘT 3: ĐANG THỰC HIỆN DỊCH VỤ */}
                <div className="bg-white p-5 rounded-[2rem] shadow-sm border-t-4 border-blue-500">
                    <h2 className="text-lg font-black mb-6 flex items-center text-blue-700 uppercase tracking-tighter">
                        <Hourglass className="mr-2" size={20}/> Đang Xử Lý ({processingTasks.length})
                    </h2>
                    <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-2 scrollbar-hide">
                        {processingTasks.length === 0 && <p className="text-slate-400 italic text-center py-10">Chưa có ca đang làm.</p>}
                        {processingTasks.map(task => (
                            <div key={task.id} className="p-4 border-l-4 border-l-blue-500 rounded-2xl bg-white shadow-sm border border-slate-100">
                                <div className="font-black text-slate-800 text-lg mb-1">{task.pet?.name}</div>
                                <div className="flex items-center gap-2 mb-2">
                                    <span className="animate-pulse w-2 h-2 rounded-full bg-blue-500"></span>
                                    <span className="text-[10px] font-black text-blue-600 uppercase">
                                        {task.status.split('_').join(' ')}
                                    </span>
                                </div>
                                <div className="text-[11px] font-bold text-slate-500">
                                    Nhân viên: <span className="text-slate-800">{task.stylist?.name || "N/A"}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* CỘT 4: HOÀN THÀNH - CHỜ THANH TOÁN */}
                <div className="bg-white p-5 rounded-[2rem] shadow-sm border-t-4 border-green-500">
                    <h2 className="text-lg font-black mb-6 flex items-center text-green-700 uppercase tracking-tighter">
                        <DollarSign className="mr-2" size={20}/> Thanh Toán ({paymentGuests.length})
                    </h2>
                    <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-2 scrollbar-hide">
                        {paymentGuests.length === 0 && <p className="text-slate-400 italic text-center py-10">Chưa có ca hoàn thành.</p>}
                        {paymentGuests.map(task => (
                            <div key={task.id} className="p-4 border border-green-100 rounded-2xl bg-green-50/30">
                                <div className="font-black text-green-900 text-lg mb-1">{task.pet?.name}</div>
                                <div className="text-[11px] font-bold text-green-700 mb-3 uppercase tracking-tighter">
                                    {task.status === 'vet_prescribed' ? 'Đã có đơn thuốc' : 'Đã xong dịch vụ'}
                                </div>
                                <button 
                                    onClick={() => navigate(`/staff-task/${task.id}`)}
                                    className="w-full bg-green-600 hover:bg-green-700 text-white py-2.5 rounded-xl font-black text-xs shadow-md shadow-green-100 transition-all uppercase"
                                >
                                    Tính tiền ngay
                                </button>
                            </div>
                        ))}
                    </div>
                </div>

            </div>
        </div>
    );
}