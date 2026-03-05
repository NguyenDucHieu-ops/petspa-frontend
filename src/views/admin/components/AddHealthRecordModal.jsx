import { useState } from "react";
import axiosClient from "../../../api/axiosClient";
import { X, Save, Syringe, Weight, FileText, Activity } from "lucide-react";
import { toast } from "react-toastify";

export default function AddHealthRecordModal({ petId, onClose, onSuccess }) {
    const [loading, setLoading] = useState(false);
    const [form, setForm] = useState({
        weight: "",
        condition: "", 
        vaccine_name: "",
        vaccine_date: "",
        next_vaccine_date: "",
        notes: ""
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await axiosClient.post('/health-records', {
                pet_id: petId,
                ...form
            });
            toast.success("Đã cập nhật hồ sơ sức khỏe!");
            if (onSuccess) onSuccess(); 
            onClose();
        } catch (err) {
            toast.error("Lỗi: " + (err.response?.data?.message || "Không thể lưu"));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in">
            <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
                <div className="p-4 border-b flex justify-between items-center bg-teal-50">
                    <h3 className="font-bold text-teal-800 flex items-center gap-2">
                        <Activity size={18}/> Cập nhật sức khỏe
                    </h3>
                    <button onClick={onClose} className="p-1 hover:bg-teal-100 rounded-full text-teal-700"><X size={20}/></button>
                </div>
                
                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    {/* Cân nặng & Tình trạng (Sửa phần Tình trạng) */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-xs font-bold text-gray-500 uppercase">Cân nặng (kg) *</label>
                            <div className="relative mt-1">
                                <Weight size={16} className="absolute left-3 top-3 text-gray-400"/>
                                <input required type="number" step="0.1" className="w-full pl-9 p-2.5 border rounded-xl outline-none focus:ring-2 focus:ring-teal-500"
                                    value={form.weight} onChange={e => setForm({...form, weight: e.target.value})} 
                                    placeholder="0.0"
                                />
                            </div>
                        </div>
                        <div>
                            <label className="text-xs font-bold text-gray-500 uppercase">Tình trạng *</label>
                            {/* 👇 DÙNG DATALIST ĐỂ VỪA CHỌN VỪA NHẬP */}
                            <input 
                                list="condition-options" 
                                required
                                className="w-full mt-1 p-2.5 border rounded-xl outline-none focus:ring-2 focus:ring-teal-500"
                                value={form.condition} 
                                onChange={e => setForm({...form, condition: e.target.value})} 
                                placeholder="Chọn hoặc nhập..."
                            />
                            <datalist id="condition-options">
                                <option value="Bình thường" />
                                <option value="Khỏe mạnh" />
                                <option value="Ổn định" />
                                <option value="Cần theo dõi" />
                                <option value="Đang điều trị" />
                                <option value="Hơi gầy / Suy dinh dưỡng" />
                                <option value="Thừa cân / Béo phì" />
                                <option value="Sốt nhẹ" />
                                <option value="Bỏ ăn" />
                                <option value="Viêm da / Nấm" />
                                <option value="Rối loạn tiêu hóa" />
                                <option value="Chấn thương phần mềm" />
                            </datalist>
                        </div>
                    </div>

                    {/* Vắc xin */}
                    <div className="p-3 bg-green-50 rounded-xl border border-green-100">
                        <label className="text-xs font-bold text-green-700 uppercase flex items-center gap-1 mb-2">
                            <Syringe size={14}/> Tiêm chủng (Nếu có)
                        </label>
                        <input 
                            list="vaccine-options"
                            placeholder="Tên vắc xin (VD: Dại, 5 bệnh...)" 
                            className="w-full p-2 mb-2 border rounded-lg text-sm focus:ring-2 focus:ring-green-500 outline-none"
                            value={form.vaccine_name} onChange={e => setForm({...form, vaccine_name: e.target.value})} 
                        />
                        {/* Gợi ý luôn tên vắc xin cho tiện */}
                        <datalist id="vaccine-options">
                            <option value="Dại (Rabies)" />
                            <option value="Vắc xin 5 bệnh (Care, Parvo...)" />
                            <option value="Vắc xin 7 bệnh" />
                            <option value="Tẩy giun định kỳ" />
                            <option value="Nhỏ gáy trị ve rận" />
                        </datalist>
                        
                        <div className="grid grid-cols-2 gap-2">
                            <div>
                                <span className="text-[10px] text-gray-500 font-bold">Ngày tiêm</span>
                                <input type="date" className="w-full p-2 border rounded-lg text-sm text-gray-600"
                                    value={form.vaccine_date} onChange={e => setForm({...form, vaccine_date: e.target.value})} />
                            </div>
                            <div>
                                <span className="text-[10px] text-gray-500 font-bold">Hẹn mũi sau</span>
                                <input type="date" className="w-full p-2 border rounded-lg text-sm text-gray-600"
                                    value={form.next_vaccine_date} onChange={e => setForm({...form, next_vaccine_date: e.target.value})} />
                            </div>
                        </div>
                    </div>

                    {/* Ghi chú */}
                    <div>
                        <label className="text-xs font-bold text-gray-500 uppercase">Ghi chú bác sĩ</label>
                        <div className="relative mt-1">
                            <FileText size={16} className="absolute left-3 top-3 text-gray-400"/>
                            <textarea className="w-full pl-9 p-2.5 border rounded-xl outline-none focus:ring-2 focus:ring-teal-500" rows="2"
                                placeholder="Lời dặn dò, lưu ý đặc biệt..."
                                value={form.notes} onChange={e => setForm({...form, notes: e.target.value})}></textarea>
                        </div>
                    </div>

                    <button disabled={loading} className="w-full py-3 bg-teal-600 text-white font-bold rounded-xl hover:bg-teal-700 transition flex justify-center gap-2 shadow-lg shadow-teal-100">
                        {loading ? "Đang lưu..." : <><Save size={18}/> Lưu Hồ Sơ</>}
                    </button>
                </form>
            </div>
        </div>
    );
}