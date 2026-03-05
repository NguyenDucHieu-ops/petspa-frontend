import { useState } from "react";
import axiosClient from "../../api/axiosClient";
import { MapPin, Phone, Mail, Send, Loader2, CheckCircle2, Image as ImageIcon, X, AlertCircle } from "lucide-react";

export default function Contact() {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phone: "",
        topic: "",
        message: ""
    });
    const [image, setImage] = useState(null); 
    const [preview, setPreview] = useState(null); 
    
    // State chứa lỗi
    const [errors, setErrors] = useState({});
    
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    // Hàm validate phía Frontend (Client-side)
    const validateForm = () => {
        let newErrors = {};
        
        // Validate Tên
        if (!formData.name.trim()) newErrors.name = "Vui lòng nhập họ tên.";
        else if (formData.name.length < 2) newErrors.name = "Tên quá ngắn.";

        // Validate Email (Regex chuẩn)
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!formData.email) newErrors.email = "Vui lòng nhập email.";
        else if (!emailRegex.test(formData.email)) newErrors.email = "Email không hợp lệ.";

        // Validate Phone (VN: 03,05,07,08,09 + 8 số)
        const phoneRegex = /(03|05|07|08|09|01[2|6|8|9])+([0-9]{8})\b/;
        if (!formData.phone) newErrors.phone = "Vui lòng nhập số điện thoại.";
        else if (!phoneRegex.test(formData.phone)) newErrors.phone = "SĐT không đúng định dạng (VD: 0912345678).";

        // Validate Topic
        if (!formData.topic) newErrors.topic = "Vui lòng chọn chủ đề.";

        // Validate Message
        if (!formData.message.trim()) newErrors.message = "Vui lòng nhập nội dung.";
        else if (formData.message.length < 10) newErrors.message = "Nội dung cần ít nhất 10 ký tự.";

        setErrors(newErrors);
        // Trả về true nếu không có lỗi nào
        return Object.keys(newErrors).length === 0;
    };

    // Xử lý chọn ảnh & Validate ảnh ngay khi chọn
    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            // Validate dung lượng > 5MB
            if (file.size > 5 * 1024 * 1024) {
                setErrors(prev => ({...prev, image: "Dung lượng ảnh tối đa là 5MB."}));
                return;
            }
            // Validate loại file
            if (!['image/jpeg', 'image/png', 'image/jpg'].includes(file.type)) {
                setErrors(prev => ({...prev, image: "Chỉ chấp nhận file ảnh (JPG, PNG)."}));
                return;
            }

            // Xóa lỗi ảnh cũ nếu có
            setErrors(prev => {
                const newErr = {...prev};
                delete newErr.image;
                return newErr;
            });

            setImage(file);
            setPreview(URL.createObjectURL(file));
        }
    };

    const removeImage = () => {
        setImage(null);
        setPreview(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // 1. Chạy validate Frontend trước
        if (!validateForm()) return;

        setLoading(true);
        setErrors({}); // Reset lỗi server cũ

        const payload = new FormData();
        payload.append("name", formData.name);
        payload.append("email", formData.email);
        payload.append("phone", formData.phone);
        payload.append("topic", formData.topic);
        payload.append("message", formData.message);
        if (image) {
            payload.append("image", image);
        }

        try {
            await axiosClient.post("/contacts", payload, {
                headers: { "Content-Type": "multipart/form-data" }
            });
            setSuccess(true);
            setFormData({ name: "", email: "", phone: "", topic: "", message: "" });
            removeImage();
        } catch (error) {
            console.error("Lỗi:", error);
            // 2. Hứng lỗi validation từ Laravel (Status 422)
            if (error.response && error.response.status === 422) {
                setErrors(error.response.data.errors); 
            } else {
                alert("Có lỗi hệ thống, vui lòng thử lại sau.");
            }
        } finally {
            setLoading(false);
        }
    };

    // Component hiển thị thông báo lỗi nhỏ dưới input
    const ErrorMsg = ({ error }) => (
        error ? <p className="text-red-500 text-xs mt-1 flex items-center gap-1 font-medium animate-pulse"><AlertCircle size={12}/> {Array.isArray(error) ? error[0] : error}</p> : null
    );

    return (
        <div className="bg-[#FCFDFF] min-h-screen py-20 font-sans animate-in fade-in duration-700">
            <div className="max-w-7xl mx-auto px-6">
                <div className="text-center max-w-2xl mx-auto mb-16">
                    <span className="text-[13px] font-bold text-indigo-600 uppercase tracking-[0.2em]">Liên hệ & Hỗ trợ</span>
                    <h1 className="text-4xl md:text-5xl font-black text-slate-900 mt-4 tracking-tight">Chúng tôi luôn lắng nghe bạn.</h1>
                    <p className="text-slate-500 mt-6 font-medium leading-relaxed">
                        Gửi thắc mắc, khiếu nại hoặc góp ý. Đội ngũ PetSpa sẽ phản hồi sớm nhất có thể.
                    </p>
                </div>

                <div className="grid lg:grid-cols-2 gap-12 items-start">
                    {/* Cột Form */}
                    <div className="bg-white p-8 md:p-10 rounded-[2.5rem] shadow-[0_20px_50px_-12px_rgba(0,0,0,0.05)] border border-slate-100">
                        {success ? (
                            <div className="text-center py-20">
                                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                                    <CheckCircle2 size={40} className="text-green-600" />
                                </div>
                                <h3 className="text-2xl font-black text-slate-900 mb-2">Đã gửi thành công!</h3>
                                <p className="text-slate-500">Cảm ơn bạn đã liên hệ. Chúng tôi sẽ trả lời qua email sớm nhất.</p>
                                <button onClick={() => setSuccess(false)} className="mt-8 text-indigo-600 font-bold hover:underline">Gửi tin nhắn khác</button>
                            </div>
                        ) : (
                            <form onSubmit={handleSubmit} className="space-y-5">
                                <div className="grid md:grid-cols-2 gap-5">
                                    <div className="space-y-2">
                                        <label className="text-sm font-bold text-slate-700">Họ tên <span className="text-red-500">*</span></label>
                                        <input 
                                            type="text" 
                                            value={formData.name} 
                                            onChange={e => setFormData({...formData, name: e.target.value})} 
                                            className={`w-full px-5 py-3 rounded-xl bg-slate-50 border focus:outline-none font-medium text-slate-900 transition-colors ${errors.name ? 'border-red-400 bg-red-50' : 'border-slate-200 focus:border-indigo-500'}`} 
                                            placeholder="Tên của bạn" 
                                        />
                                        <ErrorMsg error={errors.name} />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-bold text-slate-700">Số điện thoại <span className="text-red-500">*</span></label>
                                        <input 
                                            type="text" 
                                            value={formData.phone} 
                                            onChange={e => setFormData({...formData, phone: e.target.value})} 
                                            className={`w-full px-5 py-3 rounded-xl bg-slate-50 border focus:outline-none font-medium text-slate-900 transition-colors ${errors.phone ? 'border-red-400 bg-red-50' : 'border-slate-200 focus:border-indigo-500'}`} 
                                            placeholder="0909..." 
                                        />
                                        <ErrorMsg error={errors.phone} />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-slate-700">Email nhận phản hồi <span className="text-red-500">*</span></label>
                                    <input 
                                        type="email" 
                                        value={formData.email} 
                                        onChange={e => setFormData({...formData, email: e.target.value})} 
                                        className={`w-full px-5 py-3 rounded-xl bg-slate-50 border focus:outline-none font-medium text-slate-900 transition-colors ${errors.email ? 'border-red-400 bg-red-50' : 'border-slate-200 focus:border-indigo-500'}`} 
                                        placeholder="email@example.com" 
                                    />
                                    <ErrorMsg error={errors.email} />
                                </div>

                                {/* Select Topic */}
                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-slate-700">Bạn cần hỗ trợ vấn đề gì? <span className="text-red-500">*</span></label>
                                    <div className="relative">
                                        <select 
                                            value={formData.topic} 
                                            onChange={e => setFormData({...formData, topic: e.target.value})} 
                                            className={`w-full px-5 py-3 rounded-xl bg-slate-50 border focus:outline-none font-medium text-slate-900 appearance-none cursor-pointer transition-colors ${errors.topic ? 'border-red-400 bg-red-50' : 'border-slate-200 focus:border-indigo-500'}`}
                                        >
                                            <option value="" disabled>-- Chọn chủ đề --</option>
                                            <option value="Tuvan">Tư vấn dịch vụ & Giá</option>
                                            <option value="DatLich">Hỗ trợ Đặt lịch / Hủy lịch</option>
                                            <option value="KhieuNai">Khiếu nại về dịch vụ</option>
                                            <option value="TuyenDung">Tuyển dụng & Hợp tác</option>
                                            <option value="Khac">Vấn đề khác</option>
                                        </select>
                                        <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">▼</div>
                                    </div>
                                    <ErrorMsg error={errors.topic} />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-slate-700">Nội dung chi tiết <span className="text-red-500">*</span></label>
                                    <textarea 
                                        rows={4} 
                                        value={formData.message} 
                                        onChange={e => setFormData({...formData, message: e.target.value})} 
                                        className={`w-full px-5 py-3 rounded-xl bg-slate-50 border focus:outline-none font-medium text-slate-900 transition-colors ${errors.message ? 'border-red-400 bg-red-50' : 'border-slate-200 focus:border-indigo-500'}`} 
                                        placeholder="Mô tả vấn đề của bạn..."
                                    ></textarea>
                                    <ErrorMsg error={errors.message} />
                                </div>

                                {/* Upload Ảnh */}
                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-slate-700">Hình ảnh đính kèm (nếu có)</label>
                                    {!preview ? (
                                        <label className={`flex items-center gap-3 px-5 py-3 rounded-xl bg-slate-50 border border-dashed cursor-pointer hover:bg-slate-100 transition-colors ${errors.image ? 'border-red-400 bg-red-50' : 'border-slate-300'}`}>
                                            <ImageIcon size={20} className="text-slate-400"/>
                                            <span className="text-sm text-slate-500 font-medium">Chọn ảnh minh họa...</span>
                                            <input type="file" accept="image/png, image/jpeg, image/jpg" onChange={handleImageChange} className="hidden" />
                                        </label>
                                    ) : (
                                        <div className="relative w-full h-48 rounded-xl overflow-hidden border border-slate-200 group">
                                            <img src={preview} alt="Preview" className="w-full h-full object-cover" />
                                            <button type="button" onClick={removeImage} className="absolute top-2 right-2 bg-black/50 text-white p-1 rounded-full hover:bg-red-500 transition-colors">
                                                <X size={16} />
                                            </button>
                                        </div>
                                    )}
                                    <ErrorMsg error={errors.image} />
                                </div>

                                <button disabled={loading} className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold transition-all shadow-lg shadow-indigo-200 flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed">
                                    {loading ? <Loader2 className="animate-spin" /> : <><Send size={18} /> Gửi yêu cầu</>}
                                </button>
                            </form>
                        )}
                    </div>

                    {/* Cột Thông tin & Map */}
                    <div className="space-y-8">
                        <div className="grid sm:grid-cols-2 gap-6">
                            <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col items-center text-center gap-3">
                                <div className="w-12 h-12 bg-indigo-50 rounded-full flex items-center justify-center text-indigo-600"><Phone size={24}/></div>
                                <div>
                                    <p className="text-xs font-bold text-slate-400 uppercase">Hotline</p>
                                    <p className="text-lg font-black text-slate-900">1900 888 888</p>
                                </div>
                            </div>
                            <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col items-center text-center gap-3">
                                <div className="w-12 h-12 bg-purple-50 rounded-full flex items-center justify-center text-purple-600"><Mail size={24}/></div>
                                <div>
                                    <p className="text-xs font-bold text-slate-400 uppercase">Email</p>
                                    <p className="text-lg font-black text-slate-900">help@petspa.vn</p>
                                </div>
                            </div>
                        </div>

                        <div className="h-[450px] w-full rounded-[2.5rem] overflow-hidden shadow-lg border-4 border-white relative ring-1 ring-slate-100">
                            <iframe 
                                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3918.4206639968345!2d106.77653231474966!3d10.855574792268093!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x317527c3debb5aad%3A0x5db8839e8d8905ad!2zVHLGsOG7nW5nIENhbyDEkOG6s25nIEPDtG5nIHRoxrDGoW5nIFRQLkhDTQ!5e0!3m2!1svi!2s!4v1699999999999" 
                                width="100%" 
                                height="100%" 
                                style={{border:0}} 
                                allowFullScreen="" 
                                loading="lazy" 
                                referrerPolicy="no-referrer-when-downgrade"
                            ></iframe>
                            <div className="absolute bottom-6 left-6 bg-white/95 backdrop-blur px-5 py-3 rounded-2xl text-xs font-bold text-slate-800 shadow-lg flex items-center gap-3 max-w-[250px]">
                                <div className="w-8 h-8 rounded-full bg-red-50 flex items-center justify-center flex-shrink-0"><MapPin size={16} className="text-red-500"/></div>
                                20 Tăng Nhơn Phú, Phước Long B, TP. Thủ Đức, TP.HCM
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}