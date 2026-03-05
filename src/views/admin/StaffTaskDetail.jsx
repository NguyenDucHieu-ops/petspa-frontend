import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axiosClient from "../../api/axiosClient.js";
import React from "react";
import {
    CheckCircle, Play, Wind, Scissors, ClipboardPen, Loader2, ArrowLeft,
    X, CalendarCheck, UserX, Slash, PawPrint, Stethoscope,
    MessageSquare, CreditCard, Banknote, AlertTriangle, DollarSign,
    Pill, StickyNote, Activity
} from "lucide-react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import moment from "moment";
import AddHealthRecordModal from "./components/AddHealthRecordModal";

const statusMap = { 
    pending: "Chờ chấp nhận", confirmed: "Đã Xác nhận", booked: "Đã Đặt lịch", 
    check_in: "Đã Check-in", waiting_for_vet: "Chờ chuyển Bác sĩ", examining: "Đang Bác sĩ khám", 
    vet_prescribed: "Đã Kê đơn", processing: "Đang Tắm Gội", drying: "Đang Sấy Khô", 
    finishing: "Đang Tạo Kiểu", finished: "Hoàn thành (Chờ TT)", completed: "Đã Thanh toán", 
    cancelled: "Đã Hủy", no_show: "Vắng Mặt (No-Show)" 
};

const colorClasses = { 
    blue: "bg-blue-600 hover:bg-blue-700", yellow: "bg-yellow-600 hover:bg-yellow-700", 
    indigo: "bg-indigo-600 hover:bg-indigo-700", green: "bg-green-600 hover:bg-green-700", 
    red: "bg-red-600 hover:bg-red-700", gray: "bg-gray-400", purple: "bg-purple-600 hover:bg-purple-700" 
};

const formatPrice = (value) => Number(value ?? 0).toLocaleString("vi-VN");

const getIconComponent = (name) => {
    switch(name) {
        case 'Wind': return Wind; 
        case 'Scissors': return Scissors; 
        case 'Stethoscope': return Stethoscope;
        case 'DollarSign': return DollarSign; 
        case 'CalendarCheck': return CalendarCheck; 
        case 'UserX': return UserX;
        case 'Slash': return Slash; 
        case 'ClipboardPen': return ClipboardPen; 
        case 'Play': return Play;
        case 'CheckCircle': return CheckCircle; 
        default: return Play;
    }
};

const calculateActions = (task, isOverdue, currentUser) => {
    if (!task || !currentUser) return { action: null, secondaryActions: [] };
    
    const status = task.status;
    const serviceType = task.service?.type || 'grooming'; 
    const needsVetExam = serviceType === 'vet_exam';
    
    const isReceptionist = currentUser.role === 'receptionist' || currentUser.role === 'admin';
    const isWorker = task.stylist_id == currentUser.id;
    
    let action = null;
    let secondaryActions = [];
    
    if (isReceptionist) {
        if (['pending', 'confirmed', 'booked'].includes(status)) {
            action = { nextStatus: "check_in", label: "Check-in Khách hàng", icon: CalendarCheck, color: "green", group: 'reception' };
            secondaryActions.push({ status: "no_show", label: "Vắng Mặt (No-Show)", icon: UserX, color: "red", group: 'reception' });
            secondaryActions.push({ status: "cancelled", label: "Hủy Lịch", icon: Slash, color: "gray", group: 'reception' });
        } 
        else if (status === 'finished' || status === 'vet_prescribed' || status === 'completed') {
            const isAlreadyPaid = task.payment_method === 'vnpay' || status === 'completed';
            if (!isAlreadyPaid || status !== 'completed') {
                 action = { 
                    isNote: true, 
                    label: isAlreadyPaid ? "Xác nhận & Hoàn tất" : "Thanh toán & Kết thúc", 
                    icon: isAlreadyPaid ? CheckCircle : DollarSign, 
                    color: "green", 
                    group: 'reception', 
                    isAlreadyPaid: isAlreadyPaid
                };
            }
        }
    }

    if (isWorker || currentUser?.role === 'admin') {
        let staffAction = null;
        if (needsVetExam) {
            if (status === "waiting_for_vet") staffAction = { nextStatus: "examining", label: "Bắt đầu Khám", icon: Stethoscope, color: "purple", group: 'vet' };
            else if (status === "examining") staffAction = { nextStatus: "vet_prescribed", label: "Kê đơn xong", icon: ClipboardPen, color: "green", group: 'vet' };
            else if (status === "vet_prescribed" && serviceType !== 'vet_exam') staffAction = { nextStatus: "processing", label: "Bắt đầu Spa", icon: Play, color: "blue", group: 'staff' };
        } 
        else if (['check_in', 'processing', 'drying', 'finishing'].includes(status)) {
            if (status === "check_in") staffAction = { nextStatus: "processing", label: "Bắt đầu Tắm Gội", icon: Play, color: "blue", group: 'staff' };
            else if (status === "processing" && serviceType === 'grooming') staffAction = { nextStatus: "drying", label: "Sấy Khô", icon: Wind, color: "yellow", group: 'staff' };
            else if (status === "drying") staffAction = { nextStatus: "finishing", label: "Tỉa & Tạo kiểu", icon: Scissors, color: "indigo", group: 'staff' };
            
            else if (status === "finishing" || (status === "processing" && serviceType !== 'grooming')) {
                staffAction = { 
                    isNote: true, 
                    label: "Hoàn thành công việc", 
                    icon: ClipboardPen, 
                    color: "green", 
                    group: 'staff'
                };
            }
        }
        if (staffAction && !['finished', 'vet_prescribed', 'completed'].includes(status)) {
            action = staffAction;
        }
    }
    
    if (!['pending', 'confirmed', 'booked'].includes(status)) secondaryActions = [];
    if (!isReceptionist) secondaryActions = [];

    return { action, secondaryActions };
};

export default function StaffTaskDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [task, setTask] = useState(null);
    const [loading, setLoading] = useState(true); 
    const [confirmAction, setConfirmAction] = useState(null);
    const [healthNotesText, setHealthNotesText] = useState("");
    const [medicineUsedText, setMedicineUsedText] = useState(""); 
    
    const [finalCheckoutPrice, setFinalCheckoutPrice] = useState(0);
    const [paymentMethod, setPaymentMethod] = useState('cash'); 
    const [savingNote, setSavingNote] = useState(false);
    const [showNoteModal, setShowNoteModal] = useState(false);
    const [showHealthModal, setShowHealthModal] = useState(false);

    const [isOverdue, setIsOverdue] = useState(false); 
    const [currentAction, setCurrentAction] = useState(null); 
    const [secondaryActions, setSecondaryActions] = useState([]);
    const [currentUser, setCurrentUser] = useState(null); 

    useEffect(() => {
        axiosClient.get('/me').then(({ data }) => setCurrentUser(data))
            .catch(() => setCurrentUser({ role: 'guest', id: 0 })); 
    }, []);

    const fetchTaskDetail = async () => {
        setLoading(true);
        try {
            const { data } = await axiosClient.get(`/staff/tasks/${id}`); 
            setTask(data || null);
            setHealthNotesText(data?.note?.note || "");
            setMedicineUsedText(data?.note?.medicine || data?.note?.medicine_used || ""); 
            
            const overdue = (['pending', 'confirmed', 'booked'].includes(data?.status)) && moment().diff(moment(data?.booking_time).add(10, 'minutes'), 'minutes') > 0;
            setIsOverdue(Boolean(overdue));
        } catch (err) { 
            console.error(err);
            toast.error("Lỗi tải dữ liệu công việc!"); 
        } finally { setLoading(false); }
    };

    useEffect(() => { if (currentUser) fetchTaskDetail(); }, [id, currentUser]); 

    useEffect(() => {
        if (task && currentUser) {
            const { action, secondaryActions: secActions } = calculateActions(task, isOverdue, currentUser); 
            setCurrentAction(action); 
            setSecondaryActions(secActions || []); 
            setFinalCheckoutPrice(task.final_price || 0);
        } 
    }, [task, isOverdue, currentUser]); 

    const updateStatusReception = async (taskId, status) => {
        try {
            await axiosClient.patch(`/bookings/${taskId}/status`, { status }); 
            toast.success(`Đã chuyển sang: ${statusMap[status]}`);
            setConfirmAction(null);
            if (['cancelled', 'no_show', 'completed'].includes(status)) navigate('/reception-tasks'); 
            else fetchTaskDetail();
        } catch (err) { 
            console.error(err);
            toast.error("Lỗi cập nhật!"); 
        }
    };

    const handleCheckIn = async () => {
        try {
            await axiosClient.patch(`/reception/tasks/${task.id}/check-in`); 
            toast.success("Đã Check-in thành công!");
            fetchTaskDetail();
        } catch (err) { 
            console.error(err);
            toast.error(err.response?.data?.message || "Lỗi Check-in!"); 
        }
    };
    
    const handleStaffNextStep = async (taskId, status) => {
        try {
            await axiosClient.patch(`/staff/tasks/${taskId}/status`, { status });
            toast.success(`Đã chuyển: ${statusMap[status]}`);
            setConfirmAction(null);
            fetchTaskDetail();
        } catch (err) { 
            console.error(err);
            toast.error("Lỗi cập nhật tiến độ!"); 
        }
    };

    const handleMainActionClick = (action) => {
        if (!action) return;
        if (action.isNote) {
            setShowNoteModal(true);
            return;
        }
        if (action.group === 'reception' && action.nextStatus === 'check_in') {
            handleCheckIn(); 
        } else if (['staff', 'vet'].includes(action.group)) {
            setConfirmAction({ task, status: action.nextStatus, handler: handleStaffNextStep }); 
        }
    };

    const handlePriceChange = (e) => {
        const rawValue = e.target.value.replace(/[^0-9]/g, "");
        if (!isNaN(rawValue)) {
            setFinalCheckoutPrice(rawValue);
        }
    };

    const handleModalSubmit = async () => {
        if (!task || !currentAction) return;
        setSavingNote(true);
        
        const isPaymentAction = currentAction.group === 'reception';

        try {
            // === TRƯỜNG HỢP 1: STAFF LƯU GHI CHÚ ===
            if (!isPaymentAction) {
                await axiosClient.post(`/staff/tasks/${task.id}/notes`, { 
                    health_notes: healthNotesText, 
                    medicine_used: medicineUsedText,
                });
                toast.success("Đã lưu ghi chú & hoàn thành công việc!");
                fetchTaskDetail(); 
                setShowNoteModal(false);
            } 
            // === TRƯỜNG HỢP 2: LỄ TÂN THANH TOÁN ===
            else {
                const finalPriceToPay = Math.round(Number(finalCheckoutPrice) || 0);

                if (currentAction.isAlreadyPaid) {
                    await axiosClient.patch(`/bookings/${task.id}/status`, { status: 'completed' });
                    toast.success("Đơn hàng đã hoàn tất!");
                    setShowNoteModal(false);
                    navigate('/reception-tasks');
                    return;
                }

                if (finalPriceToPay <= 0) {
                    setSavingNote(false);
                    return toast.error("Giá tiền thanh toán không hợp lệ.");
                }

                // 🔥 [FIX LỖI 405]: Không dùng PUT nữa vì server không có route PUT
                // Thay vào đó dùng PATCH vào route status (đã có) để update giá trước
                try {
                    // Gọi API update status nhưng giữ nguyên status cũ, chỉ để update giá
                    await axiosClient.patch(`/bookings/${task.id}/status`, { 
                        status: task.status, // Giữ nguyên trạng thái hiện tại
                        final_price: finalPriceToPay // Update giá mới
                    });
                } catch (updateErr) {
                    console.error("Lỗi update giá:", updateErr);
                    toast.error("Lỗi cập nhật giá tiền vào hệ thống! Vui lòng thử lại.");
                    setSavingNote(false);
                    return; 
                }

                // 🔥 BƯỚC 2: TIẾN HÀNH THANH TOÁN
                if (paymentMethod === "vnpay") {
                    const { data } = await axiosClient.post("/vnpay/create", { amount: finalPriceToPay, order_id: task.code });
                    if (data?.url) window.location.href = data.url;
                } else {
                    // Tiền mặt: Gửi kèm final_price LẦN NỮA vào status update để chốt đơn
                    await axiosClient.patch(`/bookings/${task.id}/status`, { 
                        status: 'completed',
                        final_price: finalPriceToPay 
                    });
                    
                    toast.success(`Đã thu ${formatPrice(finalPriceToPay)} VNĐ & Hoàn tất đơn!`);
                    setShowNoteModal(false);
                    navigate('/reception-tasks');
                }
            }
        } catch (err) { 
            console.error(err);
            toast.error(err.response?.data?.message || err.message || "Lỗi xử lý!"); 
        } finally { setSavingNote(false); }
    };

    if (loading || !currentUser) return <div className="text-center py-20"><Loader2 className="animate-spin mx-auto text-indigo-500" size={48} /></div>;
    if (!task) return <div className="text-center py-20 text-gray-500">Không có dữ liệu.</div>;

    return (
        <div className="p-5 max-w-2xl mx-auto">
            <ToastContainer position="top-center" />
            <div className="flex items-center mb-6">
                <button onClick={() => navigate(-1)} className="mr-3 p-2 hover:bg-gray-100 rounded-full"><ArrowLeft size={24}/></button>
                <h1 className="text-3xl font-extrabold text-indigo-700">Chi tiết Công việc</h1>
            </div>

            {isOverdue && (
                <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded-xl flex items-center gap-3 animate-pulse">
                    <AlertTriangle size={32} />
                    <div>
                        <h3 className="font-bold text-lg">ĐÃ QUÁ HẠN CHECK-IN!</h3>
                        <p className="text-sm">Đã quá 10 phút. Vui lòng liên hệ khách hoặc đánh dấu Vắng Mặt.</p>
                    </div>
                </div>
            )}

            <div className="bg-white p-6 rounded-2xl shadow-xl border border-gray-100">
                <div className="flex justify-between items-start mb-4">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800 flex items-center">
                            <PawPrint className="mr-2 text-indigo-500"/> {task.pet?.name}
                        </h2>
                        <p className="text-sm text-gray-500">Mã: <b>{task.code}</b></p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${isOverdue ? 'bg-red-100 text-red-700' : 'bg-indigo-100 text-indigo-700'}`}>
                        {statusMap[task.status]}
                    </span>
                </div>

                <div className="space-y-4 py-4 border-y border-gray-50">
                    <p className="text-gray-600"><b>Dịch vụ:</b> {task.service?.name}</p>
                    <p className="text-gray-600"><b>Nhân viên:</b> {task.stylist?.name}</p>
                    <p className="text-gray-600"><b>Giờ hẹn:</b> {moment(task.booking_time).format("HH:mm DD/MM")}</p>
                    <p className="text-indigo-600 font-bold"><b>Tổng tiền:</b> {formatPrice(task.final_price)} VNĐ</p>
                    
                    {task.customer_note && <div className="p-3 bg-blue-50 text-blue-800 text-sm rounded-lg"><MessageSquare size={14} className="inline mr-1"/> Note Khách: {task.customer_note}</div>}

                    {task.note && task.note.medicine && (
                        <div className="p-4 bg-purple-50 border-l-4 border-purple-500 rounded-r-lg">
                            <h4 className="font-bold text-purple-700 flex items-center mb-2">
                                <Pill size={18} className="mr-2"/> ĐƠN THUỐC ĐÃ KÊ:
                            </h4>
                            <div className="bg-white p-3 rounded border border-purple-100 text-gray-800 whitespace-pre-wrap font-medium text-sm">
                                {task.note.medicine}
                            </div>
                        </div>
                    )}

                    {task.note && task.note.note && (
                        <div className="p-4 bg-green-50 border-l-4 border-green-500 rounded-r-lg">
                            <h4 className="font-bold text-green-700 flex items-center mb-2">
                                <StickyNote size={18} className="mr-2"/> GHI CHÚ NHÂN VIÊN:
                            </h4>
                            <p className="text-gray-700 whitespace-pre-wrap text-sm">{task.note.note}</p>
                        </div>
                    )}
                </div>

                {!['completed', 'cancelled', 'no_show'].includes(task.status) && (
                    <div className="mt-6 space-y-3">
                        {['processing', 'drying', 'finishing', 'check_in'].includes(task.status) && (
                            <div className="mb-4 mt-6 pt-4 border-t border-gray-100">
                                <p className="text-xs font-bold text-gray-400 uppercase mb-2 ml-1">Tiện ích bổ sung (Không bắt buộc):</p>
                                <button
                                    onClick={() => setShowHealthModal(true)}
                                    className="w-full bg-white border-2 border-teal-500 text-teal-600 hover:bg-teal-50 px-5 py-3 rounded-xl font-bold flex items-center justify-center gap-2 shadow-sm transition"
                                >
                                    <Activity size={20} /> Ghi nhận tình trạng sức khỏe (Nếu có vấn đề)
                                </button>
                            </div>
                        )}

                        {currentAction ? (
                            <button onClick={() => handleMainActionClick(currentAction)} className={`w-full py-4 rounded-xl text-white font-bold text-lg flex items-center justify-center gap-2 shadow-lg transition active:scale-95 ${colorClasses[currentAction.color]}`}>
                                {typeof currentAction.icon === 'string' ? React.createElement(getIconComponent(currentAction.icon), { size: 22 }) : React.createElement(currentAction.icon, { size: 22 })}
                                {currentAction.label}
                            </button>
                        ) : (
                            <div className="text-center p-3 bg-gray-100 rounded-lg text-gray-500 italic">
                                {task.stylist_id == currentUser.id ? "Vui lòng chờ bước tiếp theo..." : "Đang được xử lý bởi nhân viên khác hoặc đã hoàn tất."}
                            </div>
                        )}

                        {secondaryActions.length > 0 && (
                            <div className="grid grid-cols-2 gap-3 mt-4">
                                {secondaryActions.map((sec) => (
                                    <button 
                                        key={sec.status} 
                                        onClick={() => setConfirmAction({ task, status: sec.status, handler: updateStatusReception })} 
                                        className={`flex items-center justify-center gap-1 py-3 rounded-lg font-bold text-sm border-2 transition 
                                            ${sec.status === 'no_show' && isOverdue ? 'bg-red-600 text-white border-red-600' : 'border-gray-100 text-gray-500'}
                                        `}
                                    >
                                        <sec.icon size={16}/> {sec.label}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>

            {showNoteModal && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white w-full max-w-md p-6 rounded-2xl shadow-2xl">
                        <div className="flex justify-between items-center mb-5">
                            <h2 className="text-xl font-bold text-indigo-700 flex items-center">
                                <CheckCircle className="mr-2"/> 
                                {currentAction?.isAlreadyPaid ? 'Xác nhận hoàn tất' : (currentAction?.group === 'reception' ? 'Thanh toán & Kết thúc' : 'Ghi chú & Hoàn thành')}
                            </h2>
                            <button onClick={() => setShowNoteModal(false)} className="p-1 hover:bg-gray-100 rounded-full"><X/></button>
                        </div>

                        <div className="space-y-4">
                            {currentAction?.group !== 'reception' && (
                                <>
                                    <div>
                                        <label className="text-xs font-bold text-gray-400 uppercase ml-1">Ghi chú dịch vụ</label>
                                        <textarea value={healthNotesText} onChange={e => setHealthNotesText(e.target.value)} className="w-full border p-3 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none mt-1" rows={3} placeholder="Tình trạng bé sau khi làm..." />
                                    </div>
                                    <div>
                                        <label className="text-xs font-bold text-gray-400 uppercase ml-1">Thuốc đã dùng / Kê đơn</label>
                                        <textarea value={medicineUsedText} onChange={e => setMedicineUsedText(e.target.value)} className="w-full border p-3 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none mt-1" rows={2} placeholder="Tên thuốc và liều lượng..." />
                                    </div>
                                    <p className="text-xs text-gray-400 italic mt-2">
                                        *Sau khi xác nhận, trạng thái sẽ chuyển sang "Hoàn thành". Khách sẽ thanh toán tại quầy Lễ tân.
                                    </p>
                                </>
                            )}

                            {currentAction?.group === 'reception' && (
                                <div className="p-4 bg-gray-50 rounded-xl border-2 border-dashed border-gray-200">
                                    <p className="text-center text-gray-500 text-xs font-bold uppercase mb-1">Tổng thu hóa đơn</p>
                                    
                                    {currentAction.isAlreadyPaid ? (
                                        <>
                                            <p className="text-center font-black text-2xl text-green-600">{formatPrice(task.final_price)} VNĐ</p>
                                            <div className="mt-3 p-2 bg-green-100 text-green-700 text-xs font-bold rounded text-center">
                                                ✨ ĐÃ THANH TOÁN QUA VNPAY
                                            </div>
                                        </>
                                    ) : (
                                        <>
                                            <div className="flex items-center justify-center">
                                                <input 
                                                    type="text"
                                                    value={finalCheckoutPrice ? Number(finalCheckoutPrice).toLocaleString("vi-VN") : ""}
                                                    onChange={handlePriceChange}
                                                    className="text-center font-black text-3xl text-green-600 bg-white border border-green-200 rounded-lg py-2 w-48 focus:ring-2 focus:ring-green-500 outline-none"
                                                    placeholder="0"
                                                />
                                                <span className="ml-2 font-bold text-gray-500">VNĐ</span>
                                            </div>
                                            <p className="text-center text-xs text-gray-400 italic mt-2">
                                                *Lễ tân có thể chỉnh sửa số tiền thực thu tại đây.
                                            </p>

                                            <div className="grid grid-cols-2 gap-3 mt-4">
                                                <button onClick={() => setPaymentMethod('cash')} className={`flex items-center justify-center gap-2 py-3 rounded-xl font-bold border-2 transition ${paymentMethod === 'cash' ? 'border-green-600 bg-green-50 text-green-700' : 'bg-white border-gray-100'}`}><Banknote size={18}/> Tiền mặt</button>
                                                <button onClick={() => setPaymentMethod('vnpay')} className={`flex items-center justify-center gap-2 py-3 rounded-xl font-bold border-2 transition ${paymentMethod === 'vnpay' ? 'border-blue-600 bg-blue-50 text-blue-700' : 'bg-white border-gray-100'}`}><CreditCard size={18}/> VNPay</button>
                                            </div>
                                        </>
                                    )}
                                </div>
                            )}

                            <button onClick={handleModalSubmit} disabled={savingNote} className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-lg transition disabled:opacity-50">
                                {savingNote ? <Loader2 className="animate-spin mx-auto"/> : "XÁC NHẬN"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {confirmAction && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white w-full max-w-sm p-6 rounded-2xl text-center shadow-2xl">
                        <AlertTriangle className="mx-auto text-red-500 mb-4" size={32}/>
                        <h2 className="text-xl font-bold">Xác nhận thay đổi?</h2>
                        <p className="text-gray-500 mt-2 mb-6">Chuyển trạng thái sang <b className="text-red-500">{statusMap[confirmAction.status]}</b>?</p>
                        <div className="grid grid-cols-2 gap-3">
                            <button onClick={() => setConfirmAction(null)} className="py-2 bg-gray-100 rounded-xl font-bold">Hủy</button>
                            <button onClick={() => confirmAction.handler(confirmAction.task.id, confirmAction.status)} className="py-2 bg-red-600 text-white rounded-xl font-bold">Đồng ý</button>
                        </div>
                    </div>
                </div>
            )}

            {showHealthModal && (
                <AddHealthRecordModal 
                    petId={task.pet_id}
                    onClose={() => setShowHealthModal(false)}
                    onSuccess={() => {}}
                />
            )}
        </div>
    );
}