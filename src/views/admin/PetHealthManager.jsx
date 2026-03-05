import { useState, useEffect } from "react";
import axiosClient, { API_BASE_URL } from "../../api/axiosClient";
import { Search, PawPrint, User, Phone, Activity, FileText, Weight, Printer, Trash2, AlertTriangle } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import AddHealthRecordModal from "./components/AddHealthRecordModal"; 
import { toast, ToastContainer } from "react-toastify";

export default function PetHealthManager() {
    const [keyword, setKeyword] = useState("");
    const [pets, setPets] = useState([]);
    const [loading, setLoading] = useState(false);
    
    const [selectedPetId, setSelectedPetId] = useState(null);
    const [healthData, setHealthData] = useState(null);
    const [loadingHistory, setLoadingHistory] = useState(false);
    
    const [showAddModal, setShowAddModal] = useState(false);

    const fetchPets = async (search = "") => {
        setLoading(true);
        try {
            const { data } = await axiosClient.get(`/admin/pets?keyword=${search}`);
            setPets(data.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            fetchPets(keyword);
        }, 500); 
        return () => clearTimeout(delayDebounceFn);
    }, [keyword]);

    const handleViewHistory = async (petId) => {
        setSelectedPetId(petId);
        setLoadingHistory(true);
        try {
            const { data } = await axiosClient.get(`/pets/${petId}/health-records`);
            setHealthData(data);
        } catch (err) {
            console.error(err);
            toast.error("Lỗi tải lịch sử");
        } finally {
            setLoadingHistory(false);
        }
    };

    // 🗑️ HÀM XÓA BẢN GHI
    const handleDeleteRecord = async (recordId) => {
        if (!window.confirm("Bạn có chắc chắn muốn xóa bản ghi này? Hành động này không thể hoàn tác.")) return;
        
        try {
            await axiosClient.delete(`/health-records/${recordId}`);
            toast.success("Đã xóa bản ghi.");
            handleViewHistory(selectedPetId); // Load lại dữ liệu
        } catch (err) {
            toast.error("Không thể xóa: " + (err.response?.data?.message || "Lỗi server"));
        }
    }

    // 🖨️ HÀM XUẤT PDF
    const handleExportPDF = async () => {
        if (!selectedPetId) return;
        try {
            // 👇 SỬ DỤNG BIẾN API_BASE_URL ĐỂ TẠO URL ĐỘNG
            const url = `${API_BASE_URL}/api/pets/${selectedPetId}/health-records/export`;
            
            // Cách tải file an toàn có Auth header
            const response = await axiosClient.get(url, { responseType: 'blob' });
            const blob = new Blob([response.data], { type: 'application/pdf' });
            const link = document.createElement('a');
            link.href = window.URL.createObjectURL(blob);
            link.download = `HoSoSucKhoe_${healthData?.pet_info?.name}.pdf`;
            link.click();
            toast.success("Đang tải xuống PDF...");
        } catch (err) {
            console.error(err);
            toast.error("Lỗi xuất file PDF");
        }
    }

    return (
        <div className="p-6 max-w-7xl mx-auto">
            <ToastContainer />
            <h1 className="text-2xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                <Activity className="text-teal-600"/> Quản Lý Hồ Sơ Sức Khỏe
            </h1>

            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 mb-6 sticky top-0 z-10">
                <div className="relative">
                    <Search className="absolute left-3 top-3.5 text-gray-400" size={20}/>
                    <input 
                        className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-teal-500 outline-none"
                        placeholder="Tìm theo tên bé, tên chủ, hoặc số điện thoại..."
                        value={keyword}
                        onChange={e => setKeyword(e.target.value)}
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {loading ? <p className="text-center col-span-3 text-gray-500">Đang tìm...</p> : 
                 pets.map(pet => (
                    <div key={pet.id} onClick={() => handleViewHistory(pet.id)} 
                        className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md hover:border-teal-200 cursor-pointer transition flex items-center gap-4 group">
                        <img src={pet.image || `https://ui-avatars.com/api/?name=${pet.name}&background=random`} className="w-16 h-16 rounded-full object-cover"/>
                        <div>
                            <h3 className="font-bold text-lg text-slate-800 group-hover:text-teal-600">{pet.name}</h3>
                            <p className="text-xs text-gray-500 flex items-center gap-1"><PawPrint size={12}/> {pet.species} • {pet.weight}kg</p>
                            <p className="text-xs text-gray-500 flex items-center gap-1 mt-1"><User size={12}/> {pet.user?.name}</p>
                            <p className="text-xs text-gray-500 flex items-center gap-1"><Phone size={12}/> {pet.user?.phone}</p>
                        </div>
                    </div>
                ))}
            </div>

            {selectedPetId && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white w-full max-w-4xl h-[90vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95">
                        
                        <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                            <div>
                                <h2 className="text-2xl font-black text-slate-800">Hồ sơ: {healthData?.pet_info?.name}</h2>
                                <p className="text-sm text-gray-500">Chủ nuôi: {healthData?.pet_info?.user?.name}</p>
                            </div>
                            <div className="flex gap-3">
                                {/* NÚT IN PDF */}
                                <button onClick={handleExportPDF} className="px-4 py-2 bg-indigo-500 text-white rounded-lg font-bold hover:bg-indigo-600 shadow-lg flex items-center gap-2">
                                    <Printer size={18}/> Xuất PDF
                                </button>
                                <button onClick={() => setShowAddModal(true)} className="px-4 py-2 bg-teal-600 text-white rounded-lg font-bold hover:bg-teal-700 shadow-lg flex items-center gap-2">
                                    <Activity size={18}/> + Nhập mới
                                </button>
                                <button onClick={() => setSelectedPetId(null)} className="p-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-100 text-gray-500 font-bold">Đóng</button>
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto p-6 bg-slate-50/50 custom-scrollbar">
                            {loadingHistory ? (
                                <div className="text-center py-20 text-gray-400">Đang tải dữ liệu...</div>
                            ) : (
                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                    
                                    <div className="lg:col-span-2 space-y-6">
                                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                                            <h3 className="font-bold text-gray-700 mb-4 flex items-center gap-2"><Weight className="text-indigo-500"/> Biểu đồ cân nặng</h3>
                                            <div className="h-64">
                                                {healthData?.records?.filter(r => r.weight > 0).length > 0 ? (
                                                    <ResponsiveContainer width="100%" height="100%">
                                                        <LineChart data={healthData.records.filter(r => r.weight > 0)}>
                                                            <CartesianGrid strokeDasharray="3 3" vertical={false}/>
                                                            <XAxis dataKey="date" tick={{fontSize: 10}}/>
                                                            <YAxis domain={['dataMin - 1', 'dataMax + 1']}/>
                                                            <Tooltip contentStyle={{borderRadius: '12px'}}/>
                                                            <Line type="monotone" dataKey="weight" stroke="#0d9488" strokeWidth={3} dot={{r:4}}/>
                                                        </LineChart>
                                                    </ResponsiveContainer>
                                                ) : <div className="h-full flex items-center justify-center text-gray-400 italic">Chưa có dữ liệu cân nặng</div>}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 h-fit">
                                            <h3 className="font-bold text-gray-700 mb-4 flex items-center gap-2"><FileText className="text-orange-500"/> Lịch sử khám</h3>
                                            <div className="space-y-6 relative pl-4 border-l-2 border-gray-100">
                                                {[...(healthData?.records || [])].reverse().map((rec, idx) => (
                                                    <div key={idx} className="relative pl-6 group">
                                                        {/* Nút xóa (chỉ hiện khi hover) */}
                                                        <button 
                                                            onClick={(e) => { e.stopPropagation(); handleDeleteRecord(rec.id); }}
                                                            className="absolute right-0 top-0 p-1.5 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition opacity-0 group-hover:opacity-100"
                                                            title="Xóa bản ghi này"
                                                        >
                                                            <Trash2 size={14}/>
                                                        </button>

                                                        <div className={`absolute -left-[21px] top-1 w-3 h-3 rounded-full border-2 border-white shadow-sm ${rec.vaccine ? 'bg-green-500' : 'bg-blue-400'}`}></div>
                                                        <span className="text-xs font-bold text-gray-400">{rec.date}</span>
                                                        <p className="font-bold text-slate-800 text-sm">{rec.vaccine ? `💉 ${rec.vaccine}` : 'Khám định kỳ'}</p>
                                                        {rec.weight > 0 && <span className="text-xs bg-gray-100 px-2 py-0.5 rounded text-gray-600 mt-1 inline-block">{rec.weight} kg</span>}
                                                        {rec.condition && <p className="text-xs text-blue-600 mt-1">🩺 {rec.condition}</p>}
                                                        {rec.note && <p className="text-xs text-gray-500 mt-1 bg-yellow-50 p-2 rounded border border-yellow-100">{rec.note}</p>}
                                                        
                                                        {rec.next_vaccine_date && (
                                                            <div className="mt-1 flex items-center gap-1 text-xs text-orange-600 font-bold bg-orange-50 p-1.5 rounded border border-orange-100">
                                                                <AlertTriangle size={12}/> Hẹn: {rec.next_vaccine_date}
                                                            </div>
                                                        )}
                                                    </div>
                                                ))}
                                                {healthData?.records?.length === 0 && <p className="text-sm text-gray-400 italic text-center">Chưa có bản ghi nào.</p>}
                                            </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {showAddModal && selectedPetId && (
                <AddHealthRecordModal 
                    petId={selectedPetId}
                    onClose={() => setShowAddModal(false)}
                    onSuccess={() => {
                        handleViewHistory(selectedPetId); 
                    }}
                />
            )}
        </div>
    );
}