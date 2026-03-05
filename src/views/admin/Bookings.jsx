import { useEffect, useState, useMemo } from "react";
import axiosClient from "../../api/axiosClient";
import { Calendar, Clock, Search, ExternalLink } from "lucide-react";
import { Link } from "react-router-dom";

// Component hiển thị trạng thái với màu sắc Tailwind
const StatusBadge = ({ status }) => {
  const colors = {
    pending: "bg-gray-100 text-gray-600 border-gray-200",
    confirmed: "bg-blue-50 text-blue-600 border-blue-200",
    check_in: "bg-indigo-50 text-indigo-600 border-indigo-200",
    processing: "bg-purple-50 text-purple-600 border-purple-200",
    drying: "bg-orange-50 text-orange-600 border-orange-200",
    finished: "bg-green-50 text-green-600 border-green-200",
    cancelled: "bg-red-50 text-red-600 border-red-200",
  };

  const labels = {
    pending: "Chờ duyệt",
    confirmed: "Đã nhận",
    check_in: "Khách đã đến",
    processing: "Đang làm",
    drying: "Đang sấy",
    finished: "Hoàn thành",
    cancelled: "Đã hủy",
  };

  return (
    <span
      className={`px-3 py-1 rounded-full text-xs font-bold border ${
        colors[status] || "bg-gray-100"
      }`}
    >
      {labels[status] || status}
    </span>
  );
};

export default function Bookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  // Fetch bookings
  const fetchAllBookings = async () => {
    try {
      setLoading(true);
      // ✅ SỬA QUAN TRỌNG: API lấy dữ liệu PHẢI LÀ /admin/bookings
      // (Dù đường dẫn web ní đã đổi, nhưng địa chỉ kho hàng Backend không đổi)
      const response = await axiosClient.get("/admin/bookings");
      setBookings(response.data.data || response.data);
    } catch (error) {
      console.error("Error fetching admin bookings:", error);
      setBookings([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllBookings();
  }, []);

  // Lọc dữ liệu
  const filteredBookings = useMemo(() => {
    if (!Array.isArray(bookings)) return [];
    const text = searchTerm.toLowerCase();

    return bookings.filter(
      (bk) =>
        bk.code?.toLowerCase().includes(text) ||
        bk.user?.name?.toLowerCase().includes(text) ||
        bk.pet?.name?.toLowerCase().includes(text)
    );
  }, [searchTerm, bookings]);

  // Format tiền
  const formatCurrency = (amount) => {
    return Number(amount || 0).toLocaleString("vi-VN") + "đ";
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header + Search */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Quản lý Lịch hẹn</h1>
          <p className="text-gray-500 text-sm">Theo dõi toàn bộ đơn đặt chỗ</p>
        </div>

        <div className="relative w-full md:w-64">
          <input
            type="text"
            placeholder="Tìm theo mã đơn, tên khách..."
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead className="bg-gray-50 border-b border-gray-200 text-gray-500 uppercase tracking-wider text-xs font-semibold">
              <tr>
                <th className="p-4">Mã Đơn</th>
                <th className="p-4">Thông tin Khách</th>
                <th className="p-4">Dịch vụ</th>
                <th className="p-4">Lịch hẹn</th>
                <th className="p-4">Stylist</th>
                <th className="p-4">Trạng thái</th>
                <th className="p-4 text-right">Thanh toán</th>
                <th className="p-4 text-center">Chi tiết</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan="8" className="p-8 text-center text-gray-500">
                    <div className="animate-spin inline-block w-6 h-6 border-2 border-indigo-500 rounded-full border-t-transparent"></div>{" "}
                    Đang tải dữ liệu...
                  </td>
                </tr>
              ) : filteredBookings.length === 0 ? (
                <tr>
                  <td
                    colSpan="8"
                    className="p-8 text-center text-gray-500 italic"
                  >
                    Không tìm thấy lịch hẹn nào phù hợp.
                  </td>
                </tr>
              ) : (
                filteredBookings.map((bk) => (
                  <tr key={bk.id} className="hover:bg-gray-50 transition-colors">
                    <td className="p-4 font-bold text-indigo-600">
                      #{bk.code}
                    </td>

                    <td className="p-4">
                      <div className="font-bold text-gray-900">
                        {bk.user?.name || "Khách vãng lai"}
                      </div>
                      <div className="text-gray-500 text-xs flex items-center gap-1">
                        🐶 {bk.pet?.name}{" "}
                        <span className="bg-gray-100 px-1 rounded">
                          {bk.pet?.weight}kg
                        </span>
                      </div>
                    </td>

                    <td className="p-4 text-gray-700 font-medium">
                      {bk.service?.name}
                    </td>

                    <td className="p-4">
                      <div className="flex items-center gap-2 text-gray-900 font-medium">
                        <Calendar size={14} className="text-gray-400" />
                        {new Date(bk.booking_time).toLocaleDateString("vi-VN")}
                      </div>

                      <div className="flex items-center gap-2 text-indigo-600 text-xs mt-1 font-bold">
                        <Clock size={14} />
                        {new Date(bk.booking_time).toLocaleTimeString("vi-VN", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </div>
                    </td>

                    <td className="p-4">
                      {bk.stylist ? (
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-indigo-100 flex items-center justify-center text-xs font-bold text-indigo-600">
                            {bk.stylist.name[0]}
                          </div>
                          <span className="text-gray-600">
                            {bk.stylist.name}
                          </span>
                        </div>
                      ) : (
                        <span className="text-gray-400 text-xs italic">
                          Ngẫu nhiên
                        </span>
                      )}
                    </td>

                    <td className="p-4">
                      <StatusBadge status={bk.status} />
                    </td>

                    <td className="p-4 text-right font-bold text-gray-800">
                      {formatCurrency(bk.final_price || bk.estimated_price)}
                    </td>

                    <td className="p-4 text-center">
                      <Link
                        // ✅ GIỮ NGUYÊN: Không có /admin vì router đã bỏ
                        to={`/bookings/${bk.id}`}
                        className="text-indigo-600 hover:text-indigo-800"
                      >
                        <ExternalLink size={18} className="mx-auto" />
                      </Link>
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