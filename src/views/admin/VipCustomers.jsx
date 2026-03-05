import React, { useState, useEffect } from 'react';
import axiosClient from '../../api/axiosClient';
import { 
    Trophy, DollarSign, Calendar, TrendingUp, Crown, Medal, 
    Gift, Eye, Filter, ArrowUpRight 
} from 'lucide-react';
import { toast } from 'react-toastify'; 

export default function VipCustomers() {
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    
 
    const [filter, setFilter] = useState({
        sortBy: 'revenue', // 'revenue' | 'bookings'
        timeRange: 'month' // 'month' | 'year' | 'all'
    });

    const fetchTopCustomers = async () => {
        setLoading(true);
        try {
            // Gửi tham số lọc lên server
            const query = new URLSearchParams(filter).toString();
            const { data } = await axiosClient.get(`/admin/top-customers?${query}`);
            setCustomers(data);
        } catch (error) {
            console.error("Lỗi tải top khách hàng:", error);
            toast.error("Không thể tải danh sách khách hàng.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTopCustomers();
    }, [filter]); // Chạy lại khi bộ lọc thay đổi

    const formatCurrency = (val) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val || 0);

    const handleSendGift = async (customer) => {
        // Xác nhận trước khi gửi
        if (!window.confirm(`Bạn có chắc muốn gửi Voucher tri ân 50k cho khách ${customer.name}?`)) return;
    
        try {
            // Gọi API thật
            const { data } = await axiosClient.post('/admin/send-reward', { 
                user_id: customer.id 
            });
            
            toast.success(data.message); 
        } catch (error) {
            console.error(error);
            toast.error("Có lỗi khi gửi quà.");
        }
    }

    const renderRankIcon = (index) => {
        if (index === 0) return <Crown size={32} className="text-yellow-500 fill-yellow-500 animate-bounce" />;
        if (index === 1) return <Medal size={28} className="text-gray-400 fill-gray-400" />;
        if (index === 2) return <Medal size={28} className="text-orange-400 fill-orange-400" />;
        return <span className="text-lg font-bold text-gray-400 w-8 text-center">#{index + 1}</span>;
    };

    return (
        <div className="p-6 bg-gray-50 min-h-screen">
            <div className="max-w-6xl mx-auto">
                {/* HEADER & FILTER */}
                <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8 gap-6">
                    <div>
                        <h1 className="text-3xl font-extrabold text-indigo-900 flex items-center gap-3">
                            <Trophy size={36} className="text-yellow-500" /> Bảng Vàng Khách Hàng
                        </h1>
                        <p className="text-gray-500 mt-1">
                            {filter.timeRange === 'month' ? 'Vinh danh tháng này' : filter.timeRange === 'year' ? 'Vinh danh năm nay' : 'Huyền thoại trọn đời'}
                        </p>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3">
                        {/* Bộ lọc Thời gian */}
                        <div className="bg-white p-1 rounded-xl shadow-sm border flex">
                            {['month', 'year', 'all'].map((range) => (
                                <button
                                    key={range}
                                    onClick={() => setFilter({ ...filter, timeRange: range })}
                                    className={`px-4 py-2 rounded-lg text-sm font-bold capitalize transition-all ${
                                        filter.timeRange === range ? 'bg-indigo-100 text-indigo-700' : 'text-gray-500 hover:text-gray-700'
                                    }`}
                                >
                                    {range === 'all' ? 'Tất cả' : range === 'month' ? 'Tháng này' : 'Năm nay'}
                                </button>
                            ))}
                        </div>

                        {/* Bộ lọc Tiêu chí */}
                        <select 
                            className="bg-white border border-gray-200 text-gray-700 text-sm rounded-xl focus:ring-indigo-500 focus:border-indigo-500 block p-2.5 font-bold"
                            value={filter.sortBy}
                            onChange={(e) => setFilter({...filter, sortBy: e.target.value})}
                        >
                            <option value="revenue">💰 Xếp theo Doanh Thu</option>
                            <option value="bookings">📅 Xếp theo Lượt Đến</option>
                        </select>
                    </div>
                </div>

                {/* DANH SÁCH */}
                <div className="bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden">
                    <div className="grid grid-cols-12 gap-4 p-4 bg-gray-100 text-gray-500 text-xs font-bold uppercase tracking-wider">
                        <div className="col-span-1 text-center">Hạng</div>
                        <div className="col-span-4">Khách hàng</div>
                        <div className="col-span-2 text-right">Tổng chi</div>
                        <div className="col-span-2 text-right">TB/Lần (AOV)</div>
                        <div className="col-span-1 text-center">Lượt</div>
                        <div className="col-span-2 text-center">Hành động</div>
                    </div>

                    <div className="divide-y divide-gray-100">
                        {loading ? (
                            <div className="p-10 text-center text-gray-400 flex justify-center"><div className="animate-spin w-6 h-6 border-2 border-indigo-500 rounded-full border-t-transparent"></div></div>
                        ) : customers.length > 0 ? (
                            customers.map((cust, index) => (
                                <div key={cust.id} className={`grid grid-cols-12 gap-4 p-4 items-center transition-all hover:bg-indigo-50/50 ${index < 3 ? 'bg-gradient-to-r from-white to-gray-50' : ''}`}>
                                    
                                    {/* Hạng */}
                                    <div className="col-span-1 flex justify-center">{renderRankIcon(index)}</div>

                                    {/* Info */}
                                    <div className="col-span-4 flex items-center gap-3">
                                        <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white text-sm shadow-sm ${index === 0 ? 'bg-yellow-500' : 'bg-indigo-400'}`}>
                                            {cust.name?.charAt(0)}
                                        </div>
                                        <div>
                                            <div className="font-bold text-gray-800 flex items-center gap-2">
                                                {cust.name}
                                                {cust.customer_level && cust.customer_level !== 'Standard' && (
                                                    <span className="text-[9px] px-1.5 py-0.5 bg-purple-100 text-purple-700 rounded border border-purple-200 uppercase">{cust.customer_level}</span>
                                                )}
                                            </div>
                                            <div className="text-xs text-gray-500">{cust.phone}</div>
                                        </div>
                                    </div>

                                    {/* Tổng chi */}
                                    <div className="col-span-2 text-right">
                                        <div className="font-mono font-bold text-indigo-600">{formatCurrency(cust.total_spent)}</div>
                                    </div>

                                    {/* 👇 [NÂNG CẤP] AOV - Trung bình chi tiêu */}
                                    <div className="col-span-2 text-right">
                                        <div className="text-xs font-bold text-gray-600">{formatCurrency(cust.avg_spent)}</div>
                                        <div className="text-[10px] text-gray-400">trên mỗi đơn</div>
                                    </div>

                                    {/* Lượt đến */}
                                    <div className="col-span-1 text-center font-bold text-gray-700">
                                        {cust.total_bookings}
                                    </div>

                                    {/* 👇 [NÂNG CẤP] Hành động */}
                                    <div className="col-span-2 flex justify-center gap-2">
                                        <button onClick={() => handleSendGift(cust)} title="Tặng quà" className="p-2 text-pink-500 hover:bg-pink-50 rounded-lg transition-colors">
                                            <Gift size={18} />
                                        </button>
                                        <button title="Xem hồ sơ" className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors">
                                            <ArrowUpRight size={18} />
                                        </button>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="p-10 text-center text-gray-400 italic">Chưa có dữ liệu cho giai đoạn này.</div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}