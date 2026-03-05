import { useState, useEffect, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axiosClient from "../../api/axiosClient.js";
import {
    CheckCircle,
    ClipboardPen,
    Loader2,
    ArrowLeft,
    X,
    PawPrint,
    Stethoscope, 
    MessageSquare,
    Clock,
    AlertCircle,
    Activity 
} from "lucide-react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import moment from "moment"; 
import AddHealthRecordModal from "./components/AddHealthRecordModal"; 

const statusMap = {
    pending: "Chờ chấp nhận",
    confirmed: "Đã Xác nhận", 
    booked: "Đã Đặt lịch", 
    check_in: "Đã Check-in", 
    waiting_for_vet: "Chờ chuyển Bác sĩ", 
    examining: "Đang Bác sĩ khám", 
    vet_prescribed: "Đã Kê đơn", 
    processing: "Đang Dịch vụ Spa",
    drying: "Đang Sấy Khô",
    finishing: "Đang Tạo Kiểu",
    finished: "Hoàn thành (Chờ TT)",
    completed: "Đã Thanh toán",
    cancelled: "Đã Hủy",
    no_show: "Vắng Mặt (No-Show)", 
};

const colorClasses = {
    green: "bg-green-600 hover:bg-green-700",
    purple: "bg-purple-600 hover:bg-purple-700",
    indigo: "bg-indigo-600 hover:bg-indigo-700",
};

const BASE_API_URL = '/staff/tasks'; 

const calculateVetAction = (task) => {
    if (!task || task.service?.type !== 'vet_exam') return null;

    const status = task.status;
    let action = null;

    if (status === "waiting_for_vet" || status === "check_in") {
        action = { nextStatus: "examining", label: "Bắt đầu Khám", icon: Stethoscope, color: "indigo" };
    } 
    else if (status === "examining") {
        action = { isPrescription: true, label: "Kê đơn & Hoàn tất Khám", icon: ClipboardPen, color: "purple" };
    } 
    
    return action;
};

export default function VetExamDetail() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [task, setTask] = useState(null);
    const [loading, setLoading] = useState(true);
    const [confirmAction, setConfirmAction] = useState(null);
    const [healthNotesText, setHealthNotesText] = useState("");
    const [medicineUsedText, setMedicineUsedText] = useState(""); 
    const [savingNote, setSavingNote] = useState(false);
    const [showNoteModal, setShowNoteModal] = useState(false);
    
    // ⭐ STATE CHO MODAL SỨC KHỎE
    const [showHealthModal, setShowHealthModal] = useState(false);

    const [currentAction, setCurrentAction] = useState(null);

    const fetchTaskDetail = async () => {
        setLoading(true);
        try {
            const { data } = await axiosClient.get(`${BASE_API_URL}/${id}`); 
            setTask(data);

            if (data.note) {
                setHealthNotesText(data.note.note || ""); 
                setMedicineUsedText(data.note.medicine || ""); 
            } else {
                setHealthNotesText("");
                setMedicineUsedText("");
            }
            setCurrentAction(calculateVetAction(data));
        } catch (err) {
            console.error(err);
            toast.error("Không thể tải chi tiết công việc khám!");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTaskDetail();
    }, [id]);

    const updateStatus = async (taskId, status) => {
        try {
            await axiosClient.patch(`/staff/tasks/${taskId}/status`, { status }); 
            toast.success(`Chuyển trạng thái thành ${statusMap[status]}!`);
            setConfirmAction(null);
            fetchTaskDetail();
        } catch (err) {
            console.error(err);
            toast.error(err.response?.data?.message || "Không thể cập nhật trạng thái!");
        }
    };

    const handlePrescription = async (diagnosisNotes, prescriptionText) => {
        if (!task || !prescriptionText) {
            toast.error("Vui lòng điền Đơn thuốc!");
            return;
        }
        setSavingNote(true);
        try {
            await axiosClient.post(`/vet/tasks/${task.id}/prescription`, {
                diagnosis_notes: diagnosisNotes,
                prescription_text: prescriptionText,
            });

            toast.success("Đơn thuốc đã được lưu thành công!");
            setShowNoteModal(false);
            fetchTaskDetail(); 
        } catch (err) {
            console.error(err);
            toast.error(err.response?.data?.message || "Không thể lưu đơn thuốc!");
        } finally {
            setSavingNote(false);
        }
    };

    const renderActionButtons = useMemo(() => {
        if (!task) return null;
        const status = task.status;
        const needsVetExam = task.service?.type === 'vet_exam';
        const action = currentAction;

        if (!needsVetExam) {
            return <div className="text-center p-3 bg-gray-100 rounded-lg text-gray-500">Công việc này không yêu cầu dịch vụ Khám Bệnh.</div>;
        }
        
        if (['finished', 'completed', 'cancelled', 'no_show', 'vet_prescribed', 'processing', 'drying', 'finishing'].includes(status)) {
            if (status === 'vet_prescribed') {
                return <div className="text-center p-3 bg-green-100 rounded-lg text-green-700 font-bold border border-green-200">✅ Đã Kê đơn. Chờ Lễ tân/Spa xử lý tiếp.</div>;
            }
            return (
                <div className="text-lg font-bold text-center text-gray-500 italic p-3 bg-gray-50 rounded-lg border border-gray-200">
                    <CheckCircle size={20} className="inline mr-2"/> {statusMap[status]}
                </div>
            );
        }
        
        if (["pending", "confirmed", "booked"].includes(status)) {
             return (
                <div className="flex flex-col items-center justify-center p-6 bg-yellow-50 border-2 border-dashed border-yellow-200 rounded-xl text-yellow-700">
                    <Clock size={32} className="mb-2 opacity-50"/>
                    <p className="font-bold text-lg">KHÁCH CHƯA CHECK-IN</p>
                    <p className="text-sm">Vui lòng đợi Lễ tân check-in khi khách đến.</p>
                </div>
             );
        }

        const actionColorClass = colorClasses[action?.color || 'indigo'];
        const buttonBase = "w-full text-white px-5 py-4 rounded-xl text-lg font-bold flex gap-2 items-center justify-center transition hover:scale-[1.02] shadow-lg shadow-indigo-200";

        return (
            <div className="flex flex-col gap-4 p-4 border-t border-gray-100 mt-4 bg-gray-50/50 rounded-xl">
                <p className="font-bold text-gray-500 text-center text-xs uppercase tracking-widest flex items-center justify-center">
                    <span className="mr-2">Hành động Bác sĩ</span>
                </p>

                {/* ⭐ NÚT CẬP NHẬT SỨC KHỎE (HIỆN KHI ĐANG KHÁM HOẶC KÊ ĐƠN) */}
                {(status === 'examining' || status === 'waiting_for_vet') && (
                    <button
                        onClick={() => setShowHealthModal(true)}
                        className="w-full bg-teal-600 hover:bg-teal-700 text-white px-5 py-3 rounded-xl font-bold flex items-center justify-center gap-2 shadow-sm transition"
                    >
                        <Activity size={20} /> Cập nhật Sổ Sức Khỏe
                    </button>
                )}

                {action && (
                    <button
                        onClick={() => {
                            if (action.isPrescription) {
                                setShowNoteModal(true); 
                            } else {
                                setConfirmAction({ task, status: action.nextStatus }); 
                            }
                        }}
                        className={`${actionColorClass} ${buttonBase}`}
                    >
                        <action.icon size={24} /> {action.label}
                    </button>
                )}
            </div>
        );
    }, [task, currentAction]); 

    if (loading) return <div className="text-center py-20"><Loader2 className="animate-spin mx-auto text-indigo-500" size={40} /></div>;
    if (!task) return <div className="text-center py-20 text-red-500">Không tìm thấy công việc!</div>;
    
    if (task.service.type !== 'vet_exam' && !['finished', 'completed', 'cancelled', 'no_show'].includes(task.status)) {
        return (
            <div className="p-10 text-center">
                <div className="inline-block p-4 bg-red-100 rounded-full mb-4"><AlertCircle size={40} className="text-red-500"/></div>
                <h2 className="text-xl font-bold text-gray-800">Sai khu vực làm việc</h2>
                <p className="text-gray-500 mb-6">Đây không phải là hồ sơ khám bệnh.</p>
                <button onClick={() => navigate(-1)} className="px-4 py-2 bg-gray-200 rounded-lg font-bold text-gray-600">Quay lại</button>
            </div>
        );
    }

    return (
        <div className="p-5 max-w-2xl mx-auto min-h-screen bg-gray-50">
            <ToastContainer />
            
            <div className="flex items-center mb-6">
                <button onClick={() => navigate(-1)} className="mr-3 p-2 rounded-full bg-white shadow-sm hover:bg-gray-100 border border-gray-200 text-gray-600 transition" title="Quay lại">
                    <ArrowLeft size={20} />
                </button>
                <h1 className="text-2xl font-extrabold text-gray-800">Hồ Sơ Khám Bệnh</h1>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-xl border border-gray-100">
                
                <div className="flex justify-between items-start mb-6 pb-6 border-b border-gray-100">
                    <div>
                        <h2 className="text-3xl font-black text-gray-800 flex items-center gap-2">
                            {task.pet?.name}
                            <span className="text-lg font-bold text-gray-400 bg-gray-100 px-2 py-1 rounded-lg">{task.pet?.weight}kg</span>
                        </h2>
                        <p className="text-sm text-gray-500 font-bold mt-1 flex items-center gap-1">
                            <PawPrint size={14}/> {task.pet?.species || 'Thú cưng'} • #{task.code}
                        </p>
                    </div>
                    <div className="text-right">
                        <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide 
                            ${['finished', 'completed'].includes(task.status) ? 'bg-green-100 text-green-700' : 'bg-indigo-100 text-indigo-700'}`}>
                            {statusMap[task.status] || "Không rõ"}
                        </span>
                        <p className="text-xs text-gray-400 mt-2 font-mono">{moment(task.booking_time).format("HH:mm - DD/MM/YYYY")}</p>
                    </div>
                </div>

                <div className="space-y-4 mb-8">
                    <div className="bg-purple-50 p-4 rounded-xl border border-purple-100 flex items-center gap-3">
                        <div className="p-2 bg-white rounded-lg text-purple-600 shadow-sm"><Stethoscope size={24}/></div>
                        <div>
                            <p className="text-xs font-bold text-purple-400 uppercase">Dịch vụ đăng ký</p>
                            <p className="text-lg font-bold text-purple-900">{task.service?.name}</p>
                        </div>
                    </div>

                    {task?.customer_note && (
                        <div className="p-4 border border-blue-100 bg-blue-50/50 rounded-xl">
                            <h4 className="font-bold text-blue-600 text-xs uppercase flex items-center mb-1">
                                <MessageSquare size={14} className="mr-1"/> Lời nhắn từ khách
                            </h4>
                            <p className="text-blue-900 font-medium">{task.customer_note}</p>
                        </div>
                    )}
                    
                    {(task?.note?.medicine || task?.note?.note) && (
                        <div className="mt-6 space-y-3">
                            <h3 className="font-black text-gray-800 text-lg">Kết quả chẩn đoán</h3>
                            
                            {task?.note?.note && (
                                <div className="p-4 bg-gray-50 rounded-xl border border-gray-200">
                                    <p className="text-xs font-bold text-gray-400 uppercase mb-1">Chẩn đoán lâm sàng</p>
                                    <p className="text-gray-800">{task.note.note}</p>
                                </div>
                            )}

                            {task?.note?.medicine && (
                                <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-100">
                                    <p className="text-xs font-bold text-emerald-600 uppercase mb-1 flex items-center gap-1">
                                        <ClipboardPen size={14}/> Đơn thuốc / Điều trị
                                    </p>
                                    <p className="text-emerald-900 font-medium whitespace-pre-wrap">{task.note.medicine}</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {renderActionButtons}
            </div>

            {/* MODAL KÊ ĐƠN */}
            {showNoteModal && currentAction && currentAction.isPrescription && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
                    <div className="bg-white w-full max-w-lg p-6 rounded-2xl shadow-2xl">
                        <div className="flex justify-between items-center mb-5">
                            <h2 className="text-xl font-black text-gray-800 flex items-center gap-2">
                                <ClipboardPen className="text-purple-600"/> Kê Đơn & Chẩn Đoán
                            </h2>
                            <button onClick={() => setShowNoteModal(false)} className="p-2 hover:bg-gray-100 rounded-full"><X size={20}/></button>
                        </div>

                        <div className="mb-4">
                            <label className="text-sm font-bold text-gray-600 mb-1 block">Ghi chú Chẩn đoán (Lưu vào hồ sơ)</label>
                            <textarea
                                className="w-full border p-3 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none text-gray-700 bg-gray-50" rows={3}
                                value={healthNotesText}
                                onChange={(e) => setHealthNotesText(e.target.value)}
                                placeholder="Ghi nhận tình trạng sức khỏe, triệu chứng..."
                            ></textarea>
                        </div>

                        <div className="mb-6">
                            <label className="text-sm font-bold text-purple-700 mb-1 block flex items-center gap-1">
                                <Stethoscope size={14}/> Đơn thuốc / Phác đồ điều trị (Bắt buộc)
                            </label>
                            <textarea
                                className="w-full border p-3 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none text-gray-700 bg-purple-50 border-purple-100" rows={4}
                                value={medicineUsedText}
                                onChange={(e) => setMedicineUsedText(e.target.value)}
                                placeholder="Ví dụ: Cefalexin 250mg (1v/ngày x 5 ngày)..."
                            ></textarea>
                        </div>
                        
                        <div className="flex gap-3">
                            <button onClick={() => setShowNoteModal(false)} className="flex-1 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-bold transition">Hủy</button>
                            <button
                                onClick={() => handlePrescription(healthNotesText, medicineUsedText)}
                                disabled={savingNote || !medicineUsedText}
                                className={`flex-[2] py-3 text-white rounded-xl font-bold shadow-lg flex items-center justify-center gap-2 transition ${savingNote || !medicineUsedText ? 'bg-gray-400 cursor-not-allowed' : 'bg-purple-600 hover:bg-purple-700 hover:scale-[1.02]'}`}
                            >
                                {savingNote ? <Loader2 className="animate-spin"/> : <CheckCircle size={20}/>}
                                {savingNote ? "Đang lưu..." : "Hoàn tất Khám"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
            
            {confirmAction && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
                    <div className="bg-white w-[380px] p-6 rounded-2xl shadow-2xl text-center">
                        <div className="w-16 h-16 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Stethoscope size={32}/>
                        </div>
                        <h2 className="text-xl font-black text-gray-800 mb-2">Bắt đầu ca khám?</h2>
                        <p className="text-gray-500 mb-6 text-sm">Trạng thái sẽ chuyển sang <b className="text-indigo-600">Đang Khám</b>. Hãy đảm bảo khách hàng và thú cưng đã sẵn sàng.</p>
                        <div className="grid grid-cols-2 gap-3">
                            <button className="bg-gray-100 rounded-xl py-3 font-bold text-gray-600 hover:bg-gray-200 transition" onClick={() => setConfirmAction(null)}>Để sau</button>
                            <button className="bg-indigo-600 text-white rounded-xl py-3 font-bold hover:bg-indigo-700 transition shadow-lg" onClick={() => updateStatus(confirmAction.task.id, confirmAction.status)}>Bắt đầu ngay</button>
                        </div>
                    </div>
                </div>
            )}

            {/* ⭐ MODAL SỔ SỨC KHỎE (MỚI THÊM) */}
            {showHealthModal && (
                <AddHealthRecordModal 
                    petId={task.pet_id}
                    onClose={() => setShowHealthModal(false)}
                    onSuccess={() => {
                        // Không cần làm gì nhiều, chỉ cần đóng modal là được
                    }}
                />
            )}
        </div>
    );
}