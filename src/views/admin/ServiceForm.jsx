import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axiosClient, { API_BASE_URL } from "../../api/axiosClient";
import { Save, ArrowLeft, Plus, Trash2, Upload } from "lucide-react";
import { toast, ToastContainer } from "react-toastify";
import 'react-toastify/dist/ReactToastify.css';

// Hàm xử lý URL ảnh (Sử dụng biến API_BASE_URL đã import)
const getImageUrl = (path) => {
    if (!path) return null;
    if (path.startsWith('blob:')) return path;
    if (path.startsWith('http')) return path;
    
    const cleanPath = path.startsWith('/') ? path.substring(1) : path;
    if (!cleanPath.startsWith('storage/')) return `${API_BASE_URL}/storage/${cleanPath}`;
    return `${API_BASE_URL}/${cleanPath}`;
};

export default function ServiceForm() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    
    // 👇 STATE MỚI: Dùng để lưu lỗi từ Server trả về (Validation)
    const [errors, setErrors] = useState({}); 

    const [service, setService] = useState({
        name: "",
        description: "",
        duration_minutes: 60,
        type: "grooming",
        image_file: null,
        image_url: null 
    });

    const [prices, setPrices] = useState([{ min_weight: 0, max_weight: 5, price: 0 }]);

    useEffect(() => {
        if (!id) return;
        const fetchServiceDetail = async () => {
            setLoading(true);
            try {
                const { data } = await axiosClient.get(`/services/${id}`);
                setService({
                    name: data.name,
                    description: data.description,
                    duration_minutes: data.duration_minutes,
                    type: data.type || "grooming",
                    image_url: data.image,
                    image_file: null
                });
                if (data.prices && data.prices.length > 0) setPrices(data.prices);
            } catch (error) {
                console.error(error);
                toast.error("Không tìm thấy dịch vụ");
            } finally {
                setLoading(false);
            }
        };
        fetchServiceDetail();
    }, [id]);

    const handleChange = (e) => {
        setService({ ...service, [e.target.name]: e.target.value });
        
        // 👇 Khi người dùng bắt đầu gõ lại, xóa lỗi của trường đó đi cho đỡ ngứa mắt
        if (errors[e.target.name]) {
            setErrors({ ...errors, [e.target.name]: null });
        }
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setService({ ...service, image_file: file, image_url: URL.createObjectURL(file) });
        }
    };

    const handlePriceChange = (index, field, value) => {
        if (parseFloat(value) < 0) return;
        const newPrices = [...prices];
        newPrices[index][field] = value;
        setPrices(newPrices);
    };

    const addPriceRow = () => setPrices([...prices, { min_weight: 0, max_weight: 0, price: 0 }]);

    const removePriceRow = (index) => {
        if (prices.length === 1) return toast.warn("Phải có ít nhất 1 mức giá!");
        setPrices(prices.filter((_, i) => i !== index));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setErrors({}); // Reset lỗi trước khi gửi

        const formData = new FormData();
        formData.append("name", service.name);
        formData.append("description", service.description || "");
        formData.append("duration_minutes", service.duration_minutes);
        formData.append("type", service.type);
        if (service.image_file) formData.append("image", service.image_file);
        formData.append("prices", JSON.stringify(prices));
        if (id) formData.append("_method", "PUT");

        try {
            if (id) {
                await axiosClient.post(`/services/${id}`, formData, { headers: { "Content-Type": "multipart/form-data" } });
                toast.success("🎉 Cập nhật thành công!");
            } else {
                await axiosClient.post("/services", formData, { headers: { "Content-Type": "multipart/form-data" } });
                toast.success("🎉 Thêm mới thành công!");
            }
            setTimeout(() => navigate("/manage-services"), 1500);

        } catch (err) {
            console.error("Lỗi:", err);
            
            // 👇 XỬ LÝ LỖI VALIDATION 422
            if (err.response && err.response.status === 422) {
                const responseErrors = err.response.data.errors;
                if (responseErrors) {
                    setErrors(responseErrors); // Lưu lỗi vào state để hiển thị đỏ lòe
                    toast.error("Vui lòng kiểm tra lại thông tin!"); // Toast chung
                } else if (err.response.data.message) {
                    // Lỗi logic giá âm từ controller
                    toast.error(`❌ ${err.response.data.message}`);
                }
            } else {
                toast.error("🚨 " + (err.response?.data?.message || "Lỗi hệ thống"));
            }
            setLoading(false);
        } 
    };

    return (
        <div className="p-6 max-w-4xl mx-auto animate-fade-in-up">
            <ToastContainer autoClose={2000} />
            
            <div className="flex items-center gap-4 mb-6">
                <button onClick={() => navigate("/manage-services")} className="p-2 hover:bg-gray-200 rounded-full transition">
                    <ArrowLeft size={24} />
                </button>
                <h1 className="text-2xl font-bold text-gray-800">
                    {id ? "Chỉnh Sửa Dịch Vụ" : "Thêm Dịch Vụ Mới"}
                </h1>
            </div>

            {/* Thêm noValidate để trình duyệt không chặn, cho phép Backend trả lỗi */}
            <form onSubmit={handleSubmit} className="space-y-6" noValidate>
                
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
                    <h2 className="font-bold text-lg mb-4 text-indigo-700 border-b pb-2">1. Thông tin chung</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-4">
                            
                            {/* --- Ô NHẬP TÊN DỊCH VỤ --- */}
                            <div>
                                <label className="block text-sm font-semibold mb-1">
                                    Tên dịch vụ <span className="text-red-500">*</span>
                                </label>
                                <input 
                                    name="name" 
                                    value={service.name} 
                                    onChange={handleChange} 
                                    // Nếu có lỗi thì viền đỏ, không thì viền xám
                                    className={`w-full border p-2.5 rounded-lg outline-none focus:ring-2 ${errors.name ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-indigo-500'}`}
                                    placeholder="VD: Tắm Gội Thơm Tho" 
                                />
                                {/* 👇 HIỂN THỊ LỖI NAME NGAY TẠI ĐÂY */}
                                {errors.name && (
                                    <p className="text-red-500 text-xs mt-1 italic">{errors.name[0]}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-semibold mb-1">Loại dịch vụ</label>
                                <select name="type" value={service.type} onChange={handleChange} className="w-full border p-2.5 rounded-lg outline-none bg-gray-50 border-gray-300">
                                    <option value="grooming">Spa & Grooming (Tắm/Cắt/Nhuộm)</option>
                                    <option value="vet_exam">Khám Bệnh (Bác sĩ)</option>
                                </select>
                            </div>

                            {/* --- Ô THỜI GIAN --- */}
                            <div>
                                <label className="block text-sm font-semibold mb-1">
                                    Thời gian thực hiện (phút) <span className="text-red-500">*</span>
                                </label>
                                <input 
                                    type="number" 
                                    name="duration_minutes" 
                                    value={service.duration_minutes} 
                                    onChange={(e) => { if(e.target.value >= 0) handleChange(e) }} 
                                    className={`w-full border p-2.5 rounded-lg outline-none focus:ring-2 ${errors.duration_minutes ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-indigo-500'}`}
                                />
                                {/* 👇 HIỂN THỊ LỖI THỜI GIAN */}
                                {errors.duration_minutes && (
                                    <p className="text-red-500 text-xs mt-1 italic">{errors.duration_minutes[0]}</p>
                                )}
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-semibold mb-1">Hình ảnh mô tả</label>
                            {/* Hiển thị lỗi ảnh nếu có */}
                            <div className={`border-2 border-dashed rounded-xl p-4 flex flex-col items-center justify-center h-48 hover:bg-gray-50 transition cursor-pointer relative bg-gray-50 ${errors.image ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}>
                                {service.image_url ? (
                                    <img src={getImageUrl(service.image_url)} alt="Preview" className="h-full object-contain rounded-lg shadow-sm" />
                                ) : (
                                    <div className="text-center text-gray-400">
                                        <Upload size={32} className="mx-auto mb-2"/>
                                        <p className="text-xs">Click để tải ảnh lên</p>
                                    </div>
                                )}
                                <input type="file" onChange={handleImageChange} className="absolute inset-0 opacity-0 cursor-pointer" accept="image/*" />
                            </div>
                            {errors.image && <p className="text-red-500 text-xs mt-1 italic text-center">{errors.image[0]}</p>}
                        </div>

                        <div className="md:col-span-2">
                            <label className="block text-sm font-semibold mb-1">Mô tả chi tiết</label>
                            <textarea name="description" value={service.description} onChange={handleChange} rows={3} className="w-full border p-2.5 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none border-gray-300" placeholder="Mô tả quy trình, lợi ích..." />
                        </div>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
                    <div className="flex justify-between items-center mb-4 border-b pb-2">
                        <h2 className="font-bold text-lg text-indigo-700">2. Cấu hình Bảng giá</h2>
                        <button type="button" onClick={addPriceRow} className="text-sm bg-indigo-100 text-indigo-700 px-3 py-1.5 rounded-lg font-bold hover:bg-indigo-200 transition flex items-center gap-1">
                            <Plus size={16}/> Thêm mức giá
                        </button>
                    </div>
                    <div className="space-y-3">
                        {prices.map((p, index) => (
                            <div key={index} className="flex items-center gap-3 bg-gray-50 p-3 rounded-lg border border-gray-200 animate-fade-in">
                                <div className="flex-1">
                                    <span className="text-xs text-gray-500 block mb-1">Từ (kg)</span>
                                    <input type="number" step="0.1" value={p.min_weight} onChange={(e) => handlePriceChange(index, 'min_weight', e.target.value)} className="w-full border p-2 rounded focus:ring-1 focus:ring-indigo-500 outline-none border-gray-300" />
                                </div>
                                <div className="flex-1">
                                    <span className="text-xs text-gray-500 block mb-1">Đến (kg)</span>
                                    <input type="number" step="0.1" value={p.max_weight} onChange={(e) => handlePriceChange(index, 'max_weight', e.target.value)} className="w-full border p-2 rounded focus:ring-1 focus:ring-indigo-500 outline-none border-gray-300" />
                                </div>
                                <div className="flex-1">
                                    <span className="text-xs text-gray-500 block mb-1">Giá tiền (VNĐ)</span>
                                    <input
                                        type="number"
                                        data-testid={`price-${index}`}   // 👈 ĐÃ THÊM: ID để test tự động
                                        value={p.price}
                                        onChange={(e) => handlePriceChange(index, 'price', e.target.value)}
                                        className="w-full border p-2 rounded focus:ring-1 focus:ring-green-500 outline-none font-bold text-green-700 border-gray-300"
                                    />
                                </div>
                                <button type="button" onClick={() => removePriceRow(index)} className="mt-5 p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition">
                                    <Trash2 size={18}/>
                                </button>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="flex justify-end pt-4">
                    <button type="submit" disabled={loading} className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold text-lg shadow-lg hover:bg-indigo-700 transition flex items-center gap-2 disabled:opacity-70">
                        <Save size={20}/> {loading ? "Đang lưu..." : "Lưu Dịch Vụ"}
                    </button>
                </div>

            </form>
        </div>
    );
}