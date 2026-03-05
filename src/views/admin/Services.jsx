import { useEffect, useState, useMemo } from "react";
import axiosClient, { API_BASE_URL } from "../../api/axiosClient";
import { Pencil, Trash2, Plus, Search, Clock, ImageOff } from "lucide-react";
import { toast, ToastContainer } from "react-toastify";
import 'react-toastify/dist/ReactToastify.css';
import { Link } from "react-router-dom";

// --- KHO ẢNH LOCAL (Fallback) ---
const LOCAL_IMAGES = {
  "Tắm": "/images/tam.jpg",
  "Cắt Tỉa": "/images/cattia.jpg",
  "Khách Sạn": "/images/hotel.jpg",
  "Nhuộm": "/images/nhuom.jpg",
  "Khám Bệnh": "/images/kham.jpg",
  "DEFAULT": "/images/default.jpg"
};

export default function Services() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [imageErrors, setImageErrors] = useState({});

  // Fetch dữ liệu
  const fetchServices = async () => {
    try {
      setLoading(true);
      const { data } = await axiosClient.get("/services");
      setServices(data);
    } catch {
      toast.error("Lỗi khi tải danh sách dịch vụ");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  // Xử lý Xóa
  const handleDelete = async (id) => {
    if(!window.confirm("CẢNH BÁO: Xóa dịch vụ này sẽ xóa cả các mức giá liên quan. Bạn có chắc chắn không?")) return;

    try {
      await axiosClient.delete(`/services/${id}`);
      toast.success("Đã xóa dịch vụ thành công");
      setServices(prev => prev.filter(s => s.id !== id));
    } catch (err) {
      console.error(err);
      toast.error("Lỗi xóa: " + (err.response?.data?.message || "Không thể xóa dịch vụ này!"));
    }
  };

  const filteredServices = useMemo(() => {
    return services.filter(sv =>
      sv.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [searchTerm, services]);

  // --- LOGIC HIỂN THỊ ẢNH (ĐÃ SỬA) ---
  const getImageUrl = (sv) => {
    // 1. Nếu ảnh này đã từng lỗi -> Trả về ảnh local
    if (imageErrors[sv.id]) return mapLocalImage(sv.name);

    // 2. Nếu có ảnh từ DB -> Xử lý URL
    if (sv.image && sv.image.trim() !== "") {
        const path = sv.image;
        
        // Nếu là link online
        if (path.startsWith('http')) return path;
        
        // Nếu là link storage Laravel (Sử dụng biến API_BASE_URL đã import)
        const cleanPath = path.startsWith('/') ? path.substring(1) : path;
        
        if (!cleanPath.startsWith('storage/')) {
            return `${API_BASE_URL}/storage/${cleanPath}`;
        }
        return `${API_BASE_URL}/${cleanPath}`;
    }

    // 3. Không có ảnh DB -> Map ảnh local theo tên
    return mapLocalImage(sv.name);
  };

  // Helper map ảnh local
  const mapLocalImage = (name) => {
      const n = (name || "").toLowerCase();
      if (n.includes("tắm")) return LOCAL_IMAGES["Tắm"];
      if (n.includes("cắt") || n.includes("tỉa")) return LOCAL_IMAGES["Cắt Tỉa"];
      if (n.includes("nhuộm")) return LOCAL_IMAGES["Nhuộm"];
      if (n.includes("khách sạn")) return LOCAL_IMAGES["Khách Sạn"];
      if (n.includes("khám")) return LOCAL_IMAGES["Khám Bệnh"];
      return LOCAL_IMAGES.DEFAULT;
  };

  const handleImageError = (id) => {
    setImageErrors(prev => ({ ...prev, [id]: true }));
  };

  return (
    <div className="animate-fade-in-up min-h-screen bg-gray-50 p-6">
      <ToastContainer />

      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-800 tracking-tight">Quản Lý Dịch Vụ</h1>
          <p className="text-sm text-gray-500 mt-1">Cấu hình danh mục dịch vụ và bảng giá chi tiết.</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
          <div className="relative group flex-1 md:w-72">
            <input 
              type="text" 
              placeholder="Tìm kiếm dịch vụ..." 
              className="pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none w-full transition-all text-sm shadow-sm"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
            <Search className="absolute left-3 top-3.5 text-gray-400 group-focus-within:text-indigo-500 transition-colors" size={18}/>
          </div>

         <Link to="/admin/services/new" className="bg-indigo-600 text-white px-6 py-3 rounded-xl flex items-center justify-center gap-2 hover:bg-indigo-700 font-bold shadow-lg shadow-indigo-200 transition-transform active:scale-95 text-sm whitespace-nowrap">
            <Plus size={20} /> Thêm Mới
          </Link>
        </div>
      </div>

      {/* BẢNG */}
      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50 text-gray-500 font-bold text-xs uppercase border-b border-gray-200">
              <tr>
                <th className="p-5 w-24 text-center">Hình ảnh</th>
                <th className="p-5">Thông tin dịch vụ</th>
                <th className="p-5 w-48 text-center">Thời lượng</th>
                <th className="p-5 w-80">Bảng giá (Khoảng cân)</th>
                <th className="p-5 text-center w-32">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan="5" className="p-10 text-center text-gray-500">
                    <div className="animate-spin inline-block w-8 h-8 border-4 border-indigo-500 rounded-full border-t-transparent"></div>
                    <p className="mt-2 text-xs font-semibold">Đang tải dữ liệu...</p>
                  </td>
                </tr>
              ) : filteredServices.length === 0 ? (
                <tr>
                  <td colSpan="5" className="p-16 text-center text-gray-400 italic flex flex-col items-center justify-center">
                    <ImageOff size={48} className="mb-2 opacity-50"/>
                    Chưa có dịch vụ nào phù hợp.
                  </td>
                </tr>
              ) : (
                filteredServices.map(sv => (
                  <tr key={sv.id} className="hover:bg-indigo-50/40 transition-colors group">
                    <td className="p-4 text-center">
                      <div className="w-16 h-16 rounded-xl overflow-hidden border border-gray-200 shadow-sm mx-auto relative group-hover:scale-105 transition-transform bg-gray-50">
                          <img 
                            src={getImageUrl(sv)} 
                            className="w-full h-full object-contain" 
                            alt={sv.name}
                            onError={() => handleImageError(sv.id)}
                          />
                      </div>
                    </td>
                    <td className="p-4">
                      <p className="font-bold text-gray-800 text-lg group-hover:text-indigo-700 transition-colors">{sv.name}</p>
                      <p className="text-xs text-gray-500 mt-1 line-clamp-2 leading-relaxed max-w-md" title={sv.description}>
                        {sv.description || "Không có mô tả chi tiết."}
                      </p>
                      <span className={`inline-block mt-2 text-[10px] font-bold px-2 py-0.5 rounded border ${sv.type === 'vet_exam' ? 'bg-purple-50 text-purple-600 border-purple-200' : 'bg-blue-50 text-blue-600 border-blue-200'}`}>
                          {sv.type === 'vet_exam' ? 'Khám bệnh' : 'Spa & Grooming'}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      <div className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-600 bg-gray-100 px-3 py-1.5 rounded-lg border border-gray-200">
                        <Clock size={16} className="text-indigo-500"/>
                        <span>{sv.duration_minutes} phút</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="space-y-1.5">
                        {sv.prices?.length > 0 ? sv.prices.slice(0, 3).map(p => (
                          <div key={p.id} className="text-xs flex justify-between items-center bg-white px-3 py-1.5 rounded-lg text-gray-700 border border-gray-200 shadow-sm">
                            <span className="font-medium text-gray-500">{p.min_weight} - {p.max_weight} kg</span>
                            <span className="font-bold text-green-600">{Number(p.price).toLocaleString()} đ</span>
                          </div>
                        )) : (
                            <span className="text-xs text-red-400 italic">Chưa cấu hình giá</span>
                        )}
                        {sv.prices?.length > 3 && <div className="text-[10px] text-indigo-500 font-bold pl-1 text-center cursor-help" title="Xem chi tiết trong trang chỉnh sửa">+{sv.prices.length - 3} mức giá khác...</div>}
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex justify-center gap-2">
                        <Link 
                          to={`/admin/services/${sv.id}`}
                          className="p-2.5 rounded-xl text-blue-600 bg-blue-50 hover:bg-blue-100 hover:text-blue-800 transition shadow-sm" 
                          title="Chỉnh sửa chi tiết"
                        >
                          <Pencil size={18}/>
                        </Link>
                        <button 
                          onClick={() => handleDelete(sv.id)} 
                          className="p-2.5 rounded-xl text-red-500 bg-red-50 hover:bg-red-100 hover:text-red-700 transition shadow-sm" 
                          title="Xóa dịch vụ"
                        >
                          <Trash2 size={18}/>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}