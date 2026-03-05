import { useEffect, useState, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { 
    DollarSign, Calendar, Users, TrendingUp, MoreVertical, FileText, 
    ChevronRight, CalendarDays, Loader2, Sparkles 
} from "lucide-react";
import axiosClient from "../../api/axiosClient";
import { ComposedChart, Bar, Line, XAxis, Tooltip, ResponsiveContainer, CartesianGrid, Area } from 'recharts';

// --- 1. Custom Tooltip ---
const CustomTooltip = ({ active, payload, label, formatCurrency }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-4 border border-gray-100 shadow-xl rounded-2xl text-sm space-y-2">
        <p className="font-black text-slate-800 border-b pb-2 mb-2">{label}</p>
        <p className="text-indigo-600 font-bold flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-indigo-600"></div>
          Doanh thu: {formatCurrency(payload.find(p => p.dataKey === 'revenue')?.value || 0)}
        </p>
        <p className="text-orange-500 font-bold flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-orange-500"></div>
          Lượt khách: {payload.find(p => p.dataKey === 'bookings')?.value || 0}
        </p>
      </div>
    );
  }
  return null;
};

// --- 2. Filter Button ---
const FilterButton = ({ value, label, currentPeriod, onClick }) => (
  <button
    onClick={() => onClick(value)}
    className={`px-4 py-2 text-[11px] font-black uppercase tracking-widest rounded-xl transition-all ${
      currentPeriod === value 
        ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' 
        : 'bg-white text-slate-400 hover:bg-slate-50 border border-slate-100'
    }`}
  >
    {label}
  </button>
);

export default function Dashboard() {
  const navigate = useNavigate();
  const [period, setPeriod] = useState('today'); 
  const [customDates, setCustomDates] = useState({
      start: new Date().toISOString().split('T')[0],
      end: new Date().toISOString().split('T')[0]
  });

  const [stats, setStats] = useState({
    revenue: 0,
    growth_percent: 0,
    pending_count: 0,
    staff_busy: 0,
    staff_total: 1,
    revenue_chart: [],
    top_customers: [],
    top_services: [], // <-- Dữ liệu mới
    period_label: 'Hôm nay'
  });
  
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  const fetchStats = useCallback(async () => {
    setLoading(true);
    try {
        let url = `/admin/dashboard-stats?period=${period}`;
        if (period === 'custom') {
            url += `&start_date=${customDates.start}&end_date=${customDates.end}`;
        }
        const { data } = await axiosClient.get(url);
        setStats(data);
    } catch (error) {
        console.error("Lỗi tải dashboard:", error);
    } finally {
        setLoading(false);
    }
  }, [period, customDates]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const handleExport = async () => {
    setExporting(true);
    try {
        let url = `/admin/dashboard-export?period=${period}`;
        if (period === 'custom') {
            url += `&start_date=${customDates.start}&end_date=${customDates.end}`;
        }
        const response = await axiosClient.get(url, { responseType: 'blob' });
        const link = document.createElement('a');
        link.href = window.URL.createObjectURL(new Blob([response.data]));
        link.setAttribute('download', `BaoCao_PetSpa_${period}.xlsx`);
        document.body.appendChild(link);
        link.click();
        link.remove();
    } catch (error) {
        console.error("Lỗi xuất báo cáo:", error);
        alert("Không thể xuất báo cáo lúc này.");
    } finally {
        setExporting(false);
    }
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value);
  };

  const todayStr = new Date().toLocaleDateString('vi-VN', { weekday: 'long', year: 'numeric', month: 'numeric', day: 'numeric' });

  return (
    <div className="space-y-8 pb-10 font-sans bg-slate-50/50 min-h-screen">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tighter">Bảng điều khiển</h1>
          <p className="text-slate-400 font-bold text-sm mt-1 uppercase tracking-widest">{todayStr}</p>
          
          <div className="flex flex-wrap items-center gap-4 mt-6">
             <div className="flex gap-2 bg-white p-2 rounded-2xl shadow-sm border border-slate-100">
                <FilterButton value="today" label="Hôm nay" currentPeriod={period} onClick={setPeriod} />
                <FilterButton value="week" label="Tuần" currentPeriod={period} onClick={setPeriod} />
                <FilterButton value="month" label="Tháng" currentPeriod={period} onClick={setPeriod} />
                <FilterButton value="year" label="Năm" currentPeriod={period} onClick={setPeriod} />
                <FilterButton value="custom" label="Tùy chỉnh" currentPeriod={period} onClick={setPeriod} />
             </div>

             {period === 'custom' && (
                <div className="flex items-center gap-3 bg-white p-2 rounded-2xl shadow-sm border border-slate-100 animate-in fade-in slide-in-from-left-2">
                    <CalendarDays size={16} className="text-indigo-500 ml-2" />
                    <input 
                        type="date" 
                        value={customDates.start}
                        onChange={(e) => setCustomDates({...customDates, start: e.target.value})}
                        className="text-xs font-black text-slate-600 outline-none"
                    />
                    <div className="w-4 h-[2px] bg-slate-200"></div>
                    <input 
                        type="date" 
                        value={customDates.end}
                        onChange={(e) => setCustomDates({...customDates, end: e.target.value})}
                        className="text-xs font-black text-slate-600 outline-none"
                    />
                </div>
             )}
          </div>
        </div>

        <button 
            onClick={handleExport}
            disabled={exporting}
            className="bg-white border border-slate-200 text-slate-600 px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-indigo-600 hover:text-white hover:border-indigo-600 shadow-sm transition-all flex items-center gap-2 group disabled:opacity-70 disabled:cursor-wait"
        >
          {exporting ? <Loader2 size={18} className="animate-spin" /> : <FileText size={18} className="group-hover:scale-110 transition-transform"/>}
          {exporting ? "Đang tạo..." : "Xuất báo cáo"}
        </button>
      </div>

      {/* STATS CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Doanh thu */}
        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 hover:shadow-xl transition-all relative overflow-hidden group">
          <div className="absolute -right-10 -top-10 bg-emerald-50 w-40 h-40 rounded-full opacity-50 group-hover:scale-110 transition-transform"></div>
          <div className="relative z-10">
            <div className="flex items-center gap-4 mb-6">
              <div className="p-4 bg-emerald-100 text-emerald-600 rounded-2xl shadow-inner"><DollarSign size={28}/></div>
              <span className="text-slate-400 font-black text-xs uppercase tracking-[0.2em]">Doanh thu {stats.period_label}</span>
            </div>
            <div className="text-4xl font-black text-slate-900 mb-3 tracking-tighter">
              {loading ? "..." : formatCurrency(stats.revenue)}
            </div>
            <div className={`flex items-center gap-1.5 text-[10px] font-black w-fit px-4 py-1.5 rounded-full uppercase tracking-widest ${
              stats.growth_percent >= 0 ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-red-50 text-red-600 border border-red-100'
            }`}>
              <TrendingUp size={14}/> {stats.growth_percent > 0 ? '+' : ''}{Math.abs(stats.growth_percent)}% so với trước
            </div>
          </div>
        </div>

        {/* Lịch hẹn */}
        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 hover:shadow-xl transition-all relative overflow-hidden group">
          <div className="absolute -right-10 -top-10 bg-indigo-50 w-40 h-40 rounded-full opacity-50 group-hover:scale-110 transition-transform"></div>
          <div className="relative z-10">
            <div className="flex items-center gap-4 mb-6">
              <div className="p-4 bg-indigo-100 text-indigo-600 rounded-2xl shadow-inner"><Calendar size={28}/></div>
              <span className="text-slate-400 font-black text-xs uppercase tracking-[0.2em]">Chờ duyệt</span>
            </div>
            <div className="text-5xl font-black text-slate-900 mb-3 tracking-tighter">
              {loading ? "..." : stats.pending_count}
            </div>
            <Link to="/bookings" className="inline-flex items-center gap-2 text-indigo-600 text-[10px] font-black uppercase tracking-[0.2em] mt-2 hover:translate-x-1 transition-transform">
              Xem danh sách <ChevronRight size={16}/>
            </Link>
          </div>
        </div>

        {/* Nhân viên */}
        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 hover:shadow-xl transition-all relative overflow-hidden group">
          <div className="absolute -right-10 -top-10 bg-orange-50 w-40 h-40 rounded-full opacity-50 group-hover:scale-110 transition-transform"></div>
          <div className="relative z-10">
            <div className="flex items-center gap-4 mb-6">
              <div className="p-4 bg-orange-100 text-orange-600 rounded-2xl shadow-inner"><Users size={28}/></div>
              <span className="text-slate-400 font-black text-xs uppercase tracking-[0.2em]">Nhân sự đang trực</span>
            </div>
            <div className="text-5xl font-black text-slate-900 mb-3 tracking-tighter">
              {loading ? "..." : stats.staff_busy} 
              <span className="text-2xl text-slate-300 font-bold ml-2">/ {stats.staff_total}</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-3 mt-6 overflow-hidden">
              <div className="bg-gradient-to-r from-orange-400 to-orange-600 h-3 rounded-full transition-all duration-1000 ease-out shadow-lg" style={{ width: `${stats.staff_total > 0 ? (stats.staff_busy / stats.staff_total) * 100 : 0}%` }}></div>
            </div>
          </div>
        </div>
      </div>

      {/* KHU VỰC BIỂU ĐỒ & TOP LIST */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        
        {/* CỘT TRÁI: BIỂU ĐỒ (Chiếm 2 phần) */}
        <div className="lg:col-span-2 bg-white p-10 rounded-[3rem] shadow-sm border border-slate-100 min-h-[500px] flex flex-col group">
             <div className="flex justify-between items-center mb-10">
                <div>
                <h3 className="text-slate-800 font-black text-2xl tracking-tighter uppercase">Biểu đồ tăng trưởng</h3>
                <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-1">Thống kê doanh thu & lượt khách ({stats.period_label})</p>
                </div>
            </div>
            <div className="flex-1 w-full min-h-[350px]">
                {loading ? (
                    <div className="h-full flex items-center justify-center text-slate-400 font-bold animate-pulse uppercase tracking-widest">Đang đồng bộ dữ liệu...</div>
                ) : (
                    <ResponsiveContainer width="100%" height="100%">
                        <ComposedChart data={stats.revenue_chart} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                        <defs>
                            <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#6366f1" stopOpacity={0.1}/>
                            <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 800}} dy={20} />
                        <Tooltip content={(props) => <CustomTooltip {...props} formatCurrency={formatCurrency} />} cursor={{fill: '#f8fafc'}} />
                        <Area type="monotone" dataKey="revenue" stroke="none" fill="url(#colorRevenue)" />
                        <Bar dataKey="revenue" fill="#6366f1" radius={[6,6,0,0]} barSize={20} />
                        <Line type="monotone" dataKey="bookings" stroke="#f97316" strokeWidth={4} dot={{ r: 5, fill: '#fff', stroke: '#f97316', strokeWidth: 3 }} activeDot={{ r: 8 }}/>
                        </ComposedChart>
                    </ResponsiveContainer>
                )}
            </div>
        </div>

        {/* CỘT PHẢI: TOP DỊCH VỤ & KHÁCH VIP (Chiếm 1 phần) */}
        <div className="lg:col-span-1 flex flex-col gap-8">
            
            {/* 🔥🔥🔥 CARD MỚI: TOP 3 DỊCH VỤ 🔥🔥🔥 */}
            <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 relative overflow-hidden">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h3 className="text-slate-800 font-black text-lg tracking-tight flex items-center gap-2">
                            <Sparkles size={18} className="text-yellow-500 fill-yellow-500" /> Dịch vụ Hot
                        </h3>
                        <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mt-1">Được book nhiều nhất</p>
                    </div>
                </div>

                <div className="space-y-5">
                    {stats.top_services?.length > 0 ? (
                        stats.top_services.map((service, idx) => (
                            <div key={idx} className="group">
                                <div className="flex justify-between items-end mb-1">
                                    <span className="text-sm font-bold text-slate-700 flex items-center gap-2">
                                        <div className={`w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-black text-white ${
                                            idx === 0 ? 'bg-orange-500' : idx === 1 ? 'bg-slate-400' : 'bg-slate-300'
                                        }`}>
                                            #{idx + 1}
                                        </div>
                                        {service.name}
                                    </span>
                                    <span className="text-xs font-black text-indigo-600">{service.count} lượt</span>
                                </div>
                                {/* Thanh Progress Bar */}
                                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                                    <div 
                                        className={`h-full rounded-full ${idx === 0 ? 'bg-gradient-to-r from-orange-400 to-red-500' : 'bg-indigo-400'}`} 
                                        style={{ width: `${(service.count / stats.top_services[0].count) * 100}%` }}
                                    ></div>
                                </div>
                                <p className="text-[10px] text-slate-400 font-bold mt-1 text-right">
                                    Doanh thu: {formatCurrency(service.revenue)}
                                </p>
                            </div>
                        ))
                    ) : (
                        <div className="text-center text-slate-300 text-xs py-4">Chưa có dữ liệu dịch vụ</div>
                    )}
                </div>
            </div>

            {/* CARD CŨ: KHÁCH VIP (Đẩy xuống dưới) */}
            <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 flex-1">
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h3 className="text-slate-800 font-black text-lg tracking-tight uppercase">Khách VIP</h3>
                        <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mt-1">Top chi tiêu</p>
                    </div>
                    <button onClick={() => navigate('/admin/vip-customers')} className="text-slate-300 hover:text-indigo-600"><MoreVertical size={20}/></button>
                </div>

                <div className="space-y-4">
                    {loading ? (
                        <div className="text-center text-slate-300 mt-10 text-xs">Đang tải...</div>
                    ) : stats.top_customers.map((customer, index) => (
                        <div key={customer.id} className="flex items-center justify-between p-3 hover:bg-slate-50 rounded-2xl transition-all cursor-pointer group">
                            <div className="flex items-center gap-3">
                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-white shadow-md text-sm ${
                                    index === 0 ? 'bg-gradient-to-br from-yellow-400 to-orange-500' : 'bg-indigo-500'
                                }`}>
                                    {customer.name.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                    <h4 className="font-bold text-slate-800 text-xs uppercase line-clamp-1">{customer.name}</h4>
                                    <p className="text-[9px] font-bold text-slate-400 uppercase mt-0.5">{customer.bookings} lần đi</p>
                                </div>
                            </div>
                            <span className="font-black text-slate-800 text-xs">{formatCurrency(customer.total_spent)}</span>
                        </div>
                    ))}
                    <div className="pt-2 text-center">
                        <Link to="/admin/vip-customers" className="text-[10px] font-black text-indigo-600 uppercase tracking-widest hover:underline">Xem tất cả</Link>
                    </div>
                </div>
            </div>
        
        </div>
      </div>
    </div>
  );
}