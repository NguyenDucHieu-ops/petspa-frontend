/* src/views/admin/UserManagement.jsx */
import { useEffect, useState, useCallback, useRef } from "react";
import axiosClient, { API_BASE_URL } from "../../api/axiosClient";
import { Loader2, Users, Plus, Pencil, Trash2, Search, X, Camera, UploadCloud } from "lucide-react";
import { toast } from "react-toastify";

export default function UserManagement() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    
    const [showModal, setShowModal] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    
    const [formData, setFormData] = useState({
        name: "", email: "", phone: "", password: "", role: "customer"
    });
    
    const [avatarFile, setAvatarFile] = useState(null);
    const [avatarPreview, setAvatarPreview] = useState(null);
    const fileInputRef = useRef(null);

    // --- HÀM XỬ LÝ URL ẢNH THÔNG MINH ---
    const getDisplaySource = (user) => {
        // 1. Ưu tiên: Nếu có avatar trong DB và KHÁC "0"
        if (user.avatar && user.avatar !== '0' && user.avatar !== 0) {
            if (user.avatar.startsWith('http')) return user.avatar;
            const cleanPath = user.avatar.startsWith('/') ? user.avatar.substring(1) : user.avatar;
            return cleanPath.startsWith('storage/') 
                ? `${API_BASE_URL}/${cleanPath}` 
                : `${API_BASE_URL}/storage/${cleanPath}`;
        }

        // 2. Dự phòng: Nếu là nhân viên/bác sĩ, thử lấy theo ID (folder cũ)
        if (['staff', 'vet', 'admin', 'receptionist'].includes(user.role)) {
            return `${API_BASE_URL}/storage/staff/${user.id}.jpg`;
        }

        // 3. Cuối cùng: Trả về UI Avatar
        return `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=random&size=128`;
    };

    // Hàm xử lý khi ảnh bị lỗi (404) -> Chuyển về UI Avatar
    const handleImageError = (e, userName) => {
        e.target.onerror = null; // Tránh loop vô hạn
        e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(userName)}&background=random&size=128`;
    };

    const fetchUsers = useCallback(() => {
        axiosClient.get("/admin/users")
            .then(({ data }) => setUsers(data))
            .catch(() => toast.error("Lỗi tải danh sách người dùng"))
            .finally(() => setLoading(false));
    }, []);

    useEffect(() => {
        fetchUsers();
    }, [fetchUsers]);

    const handleDelete = (id) => {
        if (!window.confirm("Bạn có chắc chắn muốn xóa tài khoản này?")) return;
        axiosClient.delete(`/admin/users/${id}`)
            .then(() => {
                toast.success("Đã xóa thành công!");
                setUsers(prev => prev.filter(u => u.id !== id));
            })
            .catch(() => toast.error("Lỗi xóa user"));
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setAvatarFile(file);
            setAvatarPreview(URL.createObjectURL(file)); 
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setIsSaving(true); 
        
        const data = new FormData();
        data.append('name', formData.name);
        data.append('email', formData.email);
        data.append('phone', formData.phone);
        data.append('role', formData.role);
        
        if (formData.password) data.append('password', formData.password);
        if (avatarFile) data.append('avatar', avatarFile);
        if (editingUser) data.append('_method', 'PUT');

        const url = editingUser ? `/admin/users/${editingUser.id}` : "/admin/users";

        axiosClient.post(url, data, { headers: { 'Content-Type': 'multipart/form-data' } })
            .then(() => {
                toast.success(editingUser ? "Cập nhật thành công!" : "Tạo mới thành công!");
                setShowModal(false);
                setLoading(true); 
                fetchUsers(); 
            })
            .catch((err) => {
                console.error(err);
                toast.error(err.response?.data?.message || "Lỗi lưu dữ liệu");
            })
            .finally(() => setIsSaving(false)); 
    };

    const openModal = (user = null) => {
        setEditingUser(user);
        setAvatarFile(null); 
        setAvatarPreview(null); 

        if (user) {
            setFormData({ 
                name: user.name, 
                email: user.email, 
                phone: user.phone || "", 
                role: user.role, 
                password: "" 
            });
            // Hiển thị preview ảnh hiện tại khi mở modal
            setAvatarPreview(getDisplaySource(user));
        } else {
            setFormData({ name: "", email: "", phone: "", password: "", role: "customer" });
        }
        setShowModal(true);
    };

    const filteredUsers = users.filter(u => 
        u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (u.phone && u.phone.includes(searchTerm))
    );

    const roleColors = {
        admin: "bg-red-100 text-red-700 border-red-200",
        vet: "bg-purple-100 text-purple-700 border-purple-200",
        staff: "bg-blue-100 text-blue-700 border-blue-200",
        receptionist: "bg-orange-100 text-orange-700 border-orange-200",
        customer: "bg-green-100 text-green-700 border-green-200"
    };

    if (loading) return <div className="p-10 text-center"><Loader2 className="animate-spin inline text-indigo-600"/></div>;

    return (
        <div className="p-6 font-sans">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-black text-slate-800 flex items-center gap-3">
                        <div className="p-2 bg-indigo-100 rounded-lg text-indigo-600"><Users size={28}/></div>
                        Quản Lý Tài Khoản
                    </h1>
                    <p className="text-slate-500 text-sm mt-1 ml-14">Quản lý toàn bộ hồ sơ nhân viên và khách hàng.</p>
                </div>
                <button onClick={() => openModal()} className="bg-indigo-600 text-white px-5 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-indigo-700 transition shadow-lg shadow-indigo-200 active:scale-95">
                    <Plus size={20}/> Thêm Mới
                </button>
            </div>

            <div className="mb-6 relative group">
                <Search className="absolute left-4 top-3.5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" size={20}/>
                <input 
                    className="w-full pl-12 pr-4 py-3.5 rounded-2xl border border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition outline-none shadow-sm font-medium text-slate-700"
                    placeholder="Tìm kiếm theo tên, email, số điện thoại..."
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                />
            </div>

            <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 text-xs uppercase font-bold tracking-wider">
                            <tr>
                                <th className="p-5 pl-6">Thông tin cá nhân</th>
                                <th className="p-5">Liên Lạc</th>
                                <th className="p-5">Vai Trò</th>
                                <th className="p-5 text-right pr-6">Hành Động</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-sm">
                            {filteredUsers.map(user => (
                                <tr key={user.id} className="hover:bg-slate-50/80 transition duration-150">
                                    <td className="p-5 pl-6">
                                        <div className="flex items-center gap-4">
                                            <div className="relative flex-shrink-0">
                                                <img 
                                                    src={getDisplaySource(user)} 
                                                    alt={user.name} 
                                                    className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-md bg-slate-100"
                                                    onError={(e) => handleImageError(e, user.name)}
                                                />
                                                <span className={`absolute bottom-0 right-0 w-3.5 h-3.5 border-2 border-white rounded-full ${user.email_verified_at ? 'bg-green-500' : 'bg-slate-300'}`}></span>
                                            </div>
                                            <div className="min-w-0">
                                                <p className="font-bold text-slate-800 text-base truncate">{user.name}</p>
                                                <p className="text-xs text-slate-400 font-medium">ID: #{user.id}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-5">
                                        <div className="flex flex-col gap-1">
                                            <span className="font-medium text-slate-700">{user.email}</span>
                                            <span className="text-slate-400 text-xs font-medium">{user.phone || "---"}</span>
                                        </div>
                                    </td>
                                    <td className="p-5">
                                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wide border ${roleColors[user.role] || "bg-gray-100"}`}>
                                            {user.role}
                                        </span>
                                    </td>
                                    <td className="p-5 text-right pr-6">
                                        <div className="flex justify-end gap-2">
                                            <button onClick={() => openModal(user)} className="p-2.5 text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-xl transition" title="Sửa">
                                                <Pencil size={18}/>
                                            </button>
                                            <button onClick={() => handleDelete(user.id)} className="p-2.5 text-red-600 bg-red-50 hover:bg-red-100 rounded-xl transition" title="Xóa">
                                                <Trash2 size={18}/>
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {filteredUsers.length === 0 && (
                    <div className="p-12 text-center text-slate-400 flex flex-col items-center">
                        <div className="bg-slate-50 p-4 rounded-full mb-3"><Search size={32}/></div>
                        <p>Không tìm thấy tài khoản nào phù hợp.</p>
                    </div>
                )}
            </div>

            {showModal && (
                <div className="fixed inset-0 bg-slate-900/60 flex items-center justify-center z-50 p-4 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-white rounded-[2rem] w-full max-w-lg shadow-2xl animate-in zoom-in-95 duration-200 overflow-hidden flex flex-col max-h-[90vh]">
                        <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-white sticky top-0 z-10">
                            <h3 className="text-xl font-black text-slate-800">
                                {editingUser ? "Cập Nhật Hồ Sơ" : "Tạo Tài Khoản Mới"}
                            </h3>
                            <button onClick={() => setShowModal(false)} className="bg-slate-50 p-2 rounded-full hover:bg-slate-100 text-slate-500 transition">
                                <X size={20}/>
                            </button>
                        </div>
                        
                        <div className="p-8 overflow-y-auto custom-scrollbar">
                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div className="flex flex-col items-center justify-center mb-2">
                                    <div 
                                        className="relative group cursor-pointer"
                                        onClick={() => fileInputRef.current.click()}
                                    >
                                        <div className="w-28 h-28 rounded-full overflow-hidden border-4 border-slate-100 shadow-inner bg-slate-50 group-hover:border-indigo-100 transition-all">
                                            {avatarPreview ? (
                                                <img src={avatarPreview} alt="Preview" className="w-full h-full object-cover" 
                                                    onError={(e) => handleImageError(e, formData.name)}
                                                />
                                            ) : (
                                                <div className="w-full h-full flex flex-col items-center justify-center text-slate-300">
                                                    <UploadCloud size={32}/>
                                                    <span className="text-[10px] font-bold mt-1">Upload</span>
                                                </div>
                                            )}
                                        </div>
                                        <div className="absolute bottom-1 right-1 bg-indigo-600 text-white p-2 rounded-full shadow-lg border-2 border-white group-hover:scale-110 transition-transform">
                                            <Camera size={16}/>
                                        </div>
                                    </div>
                                    <input 
                                        type="file" 
                                        ref={fileInputRef} 
                                        onChange={handleFileChange} 
                                        hidden 
                                        accept="image/*"
                                    />
                                    <p className="text-xs text-slate-400 mt-3 font-medium">Nhấn vào ảnh để thay đổi avatar</p>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                    <div className="md:col-span-2">
                                        <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Họ Tên <span className="text-red-500">*</span></label>
                                        <input required className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition outline-none font-medium" 
                                            value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="Nhập họ tên..." />
                                    </div>
                                    
                                    <div>
                                        <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Email <span className="text-red-500">*</span></label>
                                        <input required type="email" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition outline-none font-medium" 
                                            value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} placeholder="example@mail.com" />
                                    </div>
                                    
                                    <div>
                                        <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Số điện thoại</label>
                                        <input className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition outline-none font-medium" 
                                            value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} placeholder="090..." />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Vai Trò</label>
                                        <div className="relative">
                                            <select className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition outline-none appearance-none font-medium text-slate-700" 
                                                value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})}>
                                                <option value="customer">Khách hàng (Customer)</option>
                                                <option value="staff">Nhân viên (Staff)</option>
                                                <option value="vet">Bác sĩ (Vet)</option>
                                                <option value="receptionist">Lễ tân (Receptionist)</option>
                                                <option value="admin">Quản trị viên (Admin)</option>
                                            </select>
                                            <div className="absolute right-4 top-3.5 pointer-events-none text-slate-400">
                                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
                                            </div>
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Mật khẩu</label>
                                        <input type="password" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition outline-none font-medium" 
                                            value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} placeholder={editingUser ? "Giữ nguyên nếu không đổi" : "******"} />
                                    </div>
                                </div>
                                
                                <div className="pt-4">
                                    <button 
                                        type="submit" 
                                        disabled={isSaving}
                                        className={`w-full bg-indigo-600 text-white font-bold py-4 rounded-xl hover:bg-indigo-700 transition shadow-xl shadow-indigo-200 flex justify-center items-center gap-2 ${isSaving ? 'opacity-70 cursor-not-allowed' : 'active:scale-[0.98]'}`}
                                    >
                                        {isSaving ? (
                                            <>
                                                <Loader2 className="animate-spin" size={20}/> Đang lưu...
                                            </>
                                        ) : (
                                            editingUser ? "Cập Nhật Hồ Sơ" : "Tạo Tài Khoản Mới"
                                        )}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}