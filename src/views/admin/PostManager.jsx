import { useEffect, useState } from "react";
import axiosClient, { API_BASE_URL } from "../../api/axiosClient";
import { Plus, Pencil, Trash2, Search, Image as ImageIcon, X, Save, Loader2 } from "lucide-react";
import { toast, ToastContainer } from "react-toastify";
import 'react-toastify/dist/ReactToastify.css';

export default function PostManager() {
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [keyword, setKeyword] = useState("");
    const [imageLoadErrors, setImageLoadErrors] = useState({}); 

    const [showModal, setShowModal] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [processing, setProcessing] = useState(false);
    
    const [formData, setFormData] = useState({
        id: null,
        title: "",
        summary: "",
        content: "",
        image_file: null,
        image_preview: null,
        is_published: 1
    });

    // --- HELPER: TẠO URL ẢNH CHUẨN ---
    const getImageUrl = (path) => {
        if (!path) return null;
        if (path.startsWith('http')) return path; 
        
        // Xóa dấu / ở đầu nếu có để tránh lỗi //uploads
        const cleanPath = path.startsWith('/') ? path.substring(1) : path;
        return `${API_BASE_URL}/${cleanPath}`;
    };

    // --- 1. LẤY DỮ LIỆU ---
    const fetchPosts = async () => {
        setLoading(true);
        try {
            const { data } = await axiosClient.get(`/posts?keyword=${keyword}`);
            setPosts(data);
        } catch (error) {
            console.error("Lỗi tải bài viết:", error);
            toast.error("Không tải được danh sách bài viết");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const timer = setTimeout(() => fetchPosts(), 500);
        return () => clearTimeout(timer);
    }, [keyword]);

    // --- 2. RESET FORM ---
    const resetForm = () => {
        setFormData({ id: null, title: "", summary: "", content: "", image_file: null, image_preview: null, is_published: 1 });
        setIsEditing(false);
        setShowModal(false);
        setImageLoadErrors({});
        const fileInput = document.getElementById('fileInput');
        if(fileInput) fileInput.value = "";
    };

    // --- 3. MỞ FORM SỬA ---
    const handleEdit = (post) => {
        setIsEditing(true);
        
        // Tạo link ảnh preview
        let previewUrl = null;
        if (post.thumbnail) {
            previewUrl = getImageUrl(post.thumbnail);
            // Thêm timestamp để ép trình duyệt load ảnh mới
            previewUrl += `?t=${new Date(post.updated_at).getTime()}`;
        }

        setFormData({
            id: post.id,
            title: post.title,
            summary: post.summary || "",
            content: post.content || "",
            image_preview: previewUrl, 
            image_file: null,
            is_published: post.is_published
        });
        setShowModal(true);
    };

    // --- 4. LƯU DỮ LIỆU (ADD / UPDATE) ---
    const handleSave = async (e) => {
        e.preventDefault();
        setProcessing(true);

        const data = new FormData();
        data.append('title', formData.title);
        data.append('summary', formData.summary || "");
        data.append('content', formData.content);
        // Ép kiểu sang 1 hoặc 0 để backend dễ xử lý
        data.append('is_published', formData.is_published ? '1' : '0');
        
        // Chỉ gửi file ảnh nếu người dùng chọn ảnh mới
        if (formData.image_file instanceof File) {
            if (formData.image_file.size > 5 * 1024 * 1024) {
                toast.error("Ảnh quá lớn (tối đa 5MB)");
                setProcessing(false);
                return;
            }
            data.append('image', formData.image_file);
        }

        try {
            if (isEditing) {
                // QUAN TRỌNG: Dùng POST thay vì PUT để upload file
                // Route backend đã được sửa thành Route::post('/admin/posts/{id}'...)
                await axiosClient.post(`/admin/posts/${formData.id}`, data, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                toast.success("Cập nhật bài viết thành công!");
            } else {
                await axiosClient.post(`/admin/posts`, data, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                toast.success("Đăng bài viết mới thành công!");
            }
            
            await fetchPosts(); 
            resetForm();
        } catch (error) {
            console.error("Lỗi save:", error);
            if (error.response) {
                if (error.response.status === 422) {
                    const errors = error.response.data.errors || {};
                    const errorMessages = Object.values(errors).flat().join('\n');
                    toast.error("Lỗi dữ liệu:\n" + (errorMessages || "Dữ liệu không hợp lệ"));
                } else if (error.response.status === 413) {
                    toast.error("Lỗi: Ảnh quá lớn. Server từ chối nhận.");
                } else {
                    toast.error("Lỗi hệ thống: " + (error.response.data?.message || error.message));
                }
            } else {
                toast.error("Lỗi kết nối: " + error.message);
            }
        } finally {
            setProcessing(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Bạn chắc chắn muốn xóa bài viết này?")) return;
        try {
            await axiosClient.delete(`/admin/posts/${id}`);
            setPosts(posts.filter(p => p.id !== id));
            toast.success("Đã xóa bài viết.");
        } catch (error) {
            console.error(error);
            toast.error("Lỗi khi xóa.");
        }
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setFormData({
                ...formData,
                image_file: file,
                image_preview: URL.createObjectURL(file) // Preview ảnh mới ngay lập tức
            });
        }
    };

    // Helper hiển thị ảnh trong danh sách
    const renderListImage = (post) => {
        if (!post.thumbnail || imageLoadErrors[post.id]) {
            return (
                <div className="text-slate-300 flex flex-col items-center select-none">
                    <ImageIcon size={40}/>
                    {post.thumbnail && <span className="text-[10px] mt-2 text-red-300 font-bold">Lỗi ảnh</span>}
                </div>
            );
        }

        const src = `${getImageUrl(post.thumbnail)}?t=${new Date(post.updated_at).getTime()}`;

        return (
            <img 
                src={src} 
                className="w-full h-full object-cover transition-transform group-hover:scale-105" 
                alt={post.title}
                onError={() => setImageLoadErrors(prev => ({ ...prev, [post.id]: true }))}
            />
        );
    };

    return (
        <div className="p-6">
            <ToastContainer />
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-black text-slate-800">Quản Lý Blog & Tin Tức</h1>
                <button onClick={() => { resetForm(); setShowModal(true); }} className="bg-indigo-600 text-white px-4 py-2 rounded-xl font-bold flex items-center gap-2 hover:bg-indigo-700 shadow-lg">
                    <Plus size={18}/> Viết bài mới
                </button>
            </div>

            {/* THANH TÌM KIẾM */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 mb-6">
                <div className="relative">
                    <Search className="absolute left-3 top-3 text-slate-400" size={20}/>
                    <input 
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500"
                        placeholder="Tìm kiếm bài viết..."
                        value={keyword}
                        onChange={e => setKeyword(e.target.value)}
                    />
                </div>
            </div>

            {/* DANH SÁCH BÀI VIẾT */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {loading ? <div className="col-span-3 text-center py-20"><Loader2 className="animate-spin inline text-indigo-600"/></div> : 
                 posts.map(post => (
                    <div key={post.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden group hover:shadow-md transition-all">
                        <div className="relative h-48 bg-slate-100 flex items-center justify-center overflow-hidden">
                            {renderListImage(post)}
                            <div className={`absolute top-3 right-3 px-2 py-1 rounded-md text-[10px] font-bold uppercase ${post.is_published ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                {post.is_published ? 'Hiển thị' : 'Ẩn'}
                            </div>
                        </div>
                        <div className="p-5">
                            <h3 className="font-bold text-slate-800 text-lg mb-2 line-clamp-2">{post.title}</h3>
                            <p className="text-slate-500 text-sm line-clamp-3 mb-4">{post.summary || "Không có tóm tắt"}</p>
                            <div className="flex justify-between items-center pt-4 border-t border-slate-100">
                                <span className="text-xs text-slate-400">{new Date(post.created_at).toLocaleDateString('vi-VN')}</span>
                                <div className="flex gap-2">
                                    <button onClick={() => handleEdit(post)} className="p-2 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100"><Pencil size={16}/></button>
                                    <button onClick={() => handleDelete(post.id)} className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100"><Trash2 size={16}/></button>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* MODAL FORM */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
                    <div className="bg-white w-full max-w-3xl max-h-[90vh] rounded-2xl shadow-2xl flex flex-col">
                        <div className="p-5 border-b border-slate-100 flex justify-between items-center">
                            <h3 className="font-bold text-lg">{isEditing ? "Chỉnh sửa bài viết" : "Viết bài mới"}</h3>
                            <button onClick={resetForm}><X className="text-slate-400 hover:text-slate-600"/></button>
                        </div>
                        
                        <div className="p-6 overflow-y-auto custom-scrollbar flex-1 space-y-5">
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-1">Tiêu đề bài viết <span className="text-red-500">*</span></label>
                                <input className="w-full p-3 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 font-bold" 
                                    value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} placeholder="Nhập tiêu đề hấp dẫn..."/>
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-1">Ảnh bìa</label>
                                <div className="flex items-center gap-4">
                                    <div className="w-32 h-20 bg-slate-100 rounded-lg border border-dashed border-slate-300 flex items-center justify-center overflow-hidden relative">
                                        {formData.image_preview ? (
                                            <img src={formData.image_preview} className="w-full h-full object-cover"/>
                                        ) : <ImageIcon className="text-slate-300"/>}
                                    </div>
                                    <input 
                                        id="fileInput"
                                        type="file" 
                                        accept="image/*"
                                        onChange={handleImageChange} 
                                        className="text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                                    />
                                </div>
                                <p className="text-[11px] text-slate-400 mt-1 italic">* Hỗ trợ: JPG, PNG, JPEG. (Max 5MB)</p>
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-1">Tóm tắt ngắn (Hiện ở trang chủ)</label>
                                <textarea rows="2" className="w-full p-3 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 text-sm" 
                                    value={formData.summary} onChange={e => setFormData({...formData, summary: e.target.value})} placeholder="Mô tả ngắn gọn nội dung..."></textarea>
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-1">Nội dung chi tiết <span className="text-red-500">*</span></label>
                                <textarea rows="10" className="w-full p-3 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500" 
                                    value={formData.content} onChange={e => setFormData({...formData, content: e.target.value})} placeholder="Viết nội dung tại đây..."></textarea>
                            </div>

                            <div className="flex items-center gap-2">
                                <input type="checkbox" id="pub" checked={formData.is_published} onChange={e => setFormData({...formData, is_published: e.target.checked})} className="w-5 h-5 text-indigo-600 rounded"/>
                                <label htmlFor="pub" className="text-sm font-bold text-slate-700">Công khai bài viết này ngay</label>
                            </div>
                        </div>

                        <div className="p-5 border-t border-slate-100 flex justify-end gap-3">
                            <button onClick={resetForm} className="px-5 py-2.5 rounded-xl font-bold text-slate-500 hover:bg-slate-50">Hủy</button>
                            <button onClick={handleSave} disabled={processing} className="px-6 py-2.5 rounded-xl font-bold bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-200 flex items-center gap-2">
                                {processing ? <Loader2 className="animate-spin" size={18}/> : <Save size={18}/>} Lưu bài viết
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}