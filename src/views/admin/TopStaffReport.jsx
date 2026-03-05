import { useEffect, useState, useCallback, useMemo } from "react";
import axiosClient, { API_BASE_URL } from "../../api/axiosClient";
import { 
  Trophy, Calendar, Crown, Star, TrendingUp, TrendingDown, 
  Users, Loader2, Award, ThumbsUp, DollarSign, Activity 
} from "lucide-react";
import { Bar } from "react-chartjs-2";
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from "chart.js";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

export default function TopStaffReport() {
  const [staffs, setStaffs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [activeRole, setActiveRole] = useState("all");


  const dynamicYears = useMemo(() => {
      const currentY = new Date().getFullYear();
      return Array.from({ length: 5 }, (_, i) => currentY - 2 + i); 
  }, []);

  const fetchTopStaff = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await axiosClient.get(
        `/admin/reports/top-staff?month=${month}&year=${year}`
      );
      setStaffs(data.data || []);
    } catch (error) {
      console.error("Lỗi tải báo cáo:", error);
    } finally {
      setLoading(false);
    }
  }, [month, year]);

  useEffect(() => { fetchTopStaff(); }, [fetchTopStaff]);

  const getAvatar = (staffId) => {
    // 👇 Sử dụng biến API_BASE_URL chung
    return `${API_BASE_URL}/storage/staff/${staffId}.jpg`;
  };

  const handleImgError = (e, name) => {
    e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=random&color=fff&size=128&font-size=0.33`;
  };

  const filteredStaffs = useMemo(() => {
    let result = staffs;
    if (activeRole !== "all") {
      result = staffs.filter(s => s.role === activeRole);
    }
    return result.sort((a, b) => b.total_revenue - a.total_revenue);
  }, [staffs, activeRole]);

  const teamStats = useMemo(() => {
    const totalBookings = filteredStaffs.reduce((acc, s) => acc + (s.total_bookings || 0), 0);
    const totalReviews = filteredStaffs.reduce((acc, s) => acc + (s.total_reviews || 0), 0);
    const weightedRatingSum = filteredStaffs.reduce((acc, s) => acc + (parseFloat(s.average_rating || 0) * (s.total_reviews || 0)), 0);
    
    const avgRating = totalReviews > 0 ? (weightedRatingSum / totalReviews).toFixed(1) : "0.0";
    const satisfaction = totalReviews > 0 ? Math.round((parseFloat(avgRating) / 5) * 100) : 0;

    return { totalBookings, avgRating, satisfaction };
  }, [filteredStaffs]);

  const winners = filteredStaffs.filter(s => s.total_revenue > 0);
  const top1 = winners[0];
  const top2 = winners[1];
  const top3 = winners[2];

  const formatCurrency = (val) =>
    new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(val || 0);

  const chartData = useMemo(() => ({
    labels: filteredStaffs.slice(0, 10).map((s) => s.name),
    datasets: [{
      label: "Doanh thu (VND)",
      data: filteredStaffs.slice(0, 10).map((s) => s.total_revenue),
      backgroundColor: (context) => {
        const ctx = context.chart.ctx;
        const gradient = ctx.createLinearGradient(0, 0, 0, 400);
        if (activeRole === 'vet') {
            gradient.addColorStop(0, '#a855f7'); 
            gradient.addColorStop(1, '#6366f1');
        } else {
            gradient.addColorStop(0, '#3b82f6'); 
            gradient.addColorStop(1, '#0ea5e9');
        }
        return gradient;
      },
      borderRadius: 8,
      barThickness: 40,
    }],
  }), [filteredStaffs, activeRole]);

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#1e293b',
        padding: 12,
        titleFont: { size: 13 },
        bodyFont: { size: 13 },
        callbacks: {
            label: function(context) {
                let label = context.dataset.label || '';
                if (label) { label += ': '; }
                if (context.parsed.y !== null) {
                    label += new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(context.parsed.y);
                }
                return label;
            }
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: { color: '#f1f5f9', borderDash: [5, 5] },
        ticks: { font: { size: 11 }, color: '#64748b' }
      },
      x: {
        grid: { display: false },
        ticks: { font: { size: 11, weight: 'bold' }, color: '#64748b' }
      }
    }
  };

  return (
    <div className="p-6 bg-[#F8FAFC] min-h-screen font-sans animate-in fade-in duration-500">
      
      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-10 gap-6">
        <div>
            <h1 className="text-3xl font-black text-slate-800 flex items-center gap-3 tracking-tight">
            <div className="p-2 bg-yellow-100 rounded-2xl text-yellow-600"><Trophy size={32} strokeWidth={2.5} /></div>
            VINH DANH NHÂN VIÊN
            </h1>
            <p className="text-slate-500 font-medium mt-1 ml-16">Thống kê hiệu suất & Xếp hạng thi đua tháng {month}/{year}</p>
        </div>

        <div className="flex items-center gap-4 bg-white p-1.5 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center px-4 py-2 bg-slate-50 rounded-xl border border-slate-100">
             <Calendar size={16} className="text-slate-400 mr-2" />
             <select value={month} onChange={(e) => setMonth(Number(e.target.value))} className="bg-transparent font-bold text-slate-700 outline-none cursor-pointer text-sm">
                {Array.from({ length: 12 }, (_, i) => <option key={i+1} value={i+1}>Tháng {i+1}</option>)}
             </select>
             <span className="mx-2 text-slate-300">/</span>
             
             {/* 🔥 SỬ DỤNG DANH SÁCH NĂM ĐỘNG */}
             <select value={year} onChange={(e) => setYear(Number(e.target.value))} className="bg-transparent font-bold text-slate-700 outline-none cursor-pointer text-sm">
                {dynamicYears.map(y => (
                    <option key={y} value={y}>{y}</option>
                ))}
             </select>
          </div>
        </div>
      </div>

      {/* ROLE TABS */}
      <div className="flex justify-center mb-12">
        <div className="bg-white p-1.5 rounded-2xl flex gap-1 border border-slate-200 shadow-sm">
          {[
            { id: "all", label: "Tất cả", icon: Users },
            { id: "vet", label: "Bác sĩ", icon: Crown },
            { id: "staff", label: "Stylist", icon: Star },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveRole(tab.id)}
              className={`px-6 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 transition-all duration-300 ${
                activeRole === tab.id 
                ? "bg-slate-900 text-white shadow-lg shadow-slate-200 scale-105" 
                : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <tab.icon size={16} /> {tab.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-40">
            <Loader2 className="animate-spin text-indigo-600 mb-4" size={48}/>
            <p className="text-slate-400 font-bold text-xs uppercase tracking-widest">Đang tổng hợp số liệu...</p>
        </div>
      ) : (
        <>
          {/* 🏆 PODIUM SECTION */}
          <div className="relative mb-20 pt-10 px-4">
             {winners.length === 0 ? (
               <div className="text-center py-20 bg-white rounded-[2rem] border-2 border-dashed border-slate-200">
                   <Users size={48} className="mx-auto text-slate-300 mb-4"/>
                   <p className="text-slate-400 font-medium">Chưa có ai đạt doanh thu trong tháng này.</p>
               </div>
             ) : (
               <div className="flex flex-wrap justify-center items-end gap-4 md:gap-8 lg:gap-12">
                  {/* TOP 2 */}
                  {top2 && (
                    <div className="flex flex-col items-center order-2 md:order-1 transform hover:-translate-y-2 transition-transform duration-500">
                      <div className="relative mb-4">
                        <div className="w-24 h-24 rounded-[2rem] border-4 border-slate-200 overflow-hidden shadow-xl bg-white">
                          <img src={getAvatar(top2.id)} onError={(e) => handleImgError(e, top2.name)} className="w-full h-full object-cover" alt={top2.name} />
                        </div>
                        <div className="absolute -top-3 -right-3 bg-slate-500 text-white w-8 h-8 rounded-xl flex items-center justify-center font-black border-4 border-[#F8FAFC] shadow-sm rotate-12">2</div>
                      </div>
                      <div className="w-32 md:w-40 bg-white rounded-t-[2rem] shadow-sm border border-slate-100 p-5 flex flex-col items-center text-center relative overflow-hidden group">
                        <div className="absolute top-0 left-0 w-full h-1 bg-slate-300"></div>
                        <p className="font-bold text-xs text-slate-500 uppercase tracking-wider mb-1">Á Quân</p>
                        <p className="font-black text-slate-800 text-sm md:text-base leading-tight mb-2 line-clamp-1">{top2.name}</p>
                        <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-lg text-xs font-bold">{formatCurrency(top2.total_revenue)}</span>
                      </div>
                    </div>
                  )}

                  {/* TOP 1 */}
                  {top1 && (
                    <div className="flex flex-col items-center order-1 md:order-2 z-10 -mt-12 transform hover:-translate-y-3 transition-transform duration-500">
                      <Crown size={56} className="text-yellow-400 mb-3 drop-shadow-lg animate-bounce-slow" strokeWidth={1.5} fill="rgba(250, 204, 21, 0.2)" />
                      <div className="relative mb-6">
                        <div className="w-32 h-32 md:w-40 md:h-40 rounded-[2.5rem] border-4 border-yellow-400 overflow-hidden shadow-2xl shadow-yellow-200/50 bg-white ring-4 ring-yellow-100">
                          <img src={getAvatar(top1.id)} onError={(e) => handleImgError(e, top1.name)} className="w-full h-full object-cover" alt={top1.name} />
                        </div>
                        <div className="absolute -top-4 -right-4 bg-yellow-500 text-white w-12 h-12 rounded-2xl flex items-center justify-center font-black text-xl border-4 border-[#F8FAFC] shadow-lg rotate-12">1</div>
                      </div>
                      <div className="w-40 md:w-56 bg-gradient-to-b from-yellow-400 to-yellow-500 rounded-t-[2.5rem] shadow-2xl shadow-yellow-200 flex flex-col items-center p-6 text-white text-center relative overflow-hidden">
                        <div className="absolute top-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
                        <p className="font-bold text-xs text-yellow-100 uppercase tracking-widest mb-1">Nhà Vô Địch</p>
                        <p className="font-black text-lg md:text-xl leading-tight mb-3 drop-shadow-sm">{top1.name}</p>
                        <div className="bg-white/20 backdrop-blur-sm px-4 py-1.5 rounded-xl border border-white/30">
                            <span className="font-black text-sm">{formatCurrency(top1.total_revenue)}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* TOP 3 */}
                  {top3 && (
                    <div className="flex flex-col items-center order-3 transform hover:-translate-y-2 transition-transform duration-500">
                      <div className="relative mb-4">
                        <div className="w-24 h-24 rounded-[2rem] border-4 border-orange-300 overflow-hidden shadow-xl bg-white">
                           <img src={getAvatar(top3.id)} onError={(e) => handleImgError(e, top3.name)} className="w-full h-full object-cover" alt={top3.name} />
                        </div>
                        <div className="absolute -top-3 -right-3 bg-orange-400 text-white w-8 h-8 rounded-xl flex items-center justify-center font-black border-4 border-[#F8FAFC] shadow-sm -rotate-12">3</div>
                      </div>
                      <div className="w-32 md:w-40 bg-white rounded-t-[2rem] shadow-sm border border-slate-100 p-5 flex flex-col items-center text-center relative overflow-hidden group">
                        <div className="absolute top-0 left-0 w-full h-1 bg-orange-300"></div>
                        <p className="font-bold text-xs text-slate-500 uppercase tracking-wider mb-1">Quý Quân</p>
                        <p className="font-black text-slate-800 text-sm md:text-base leading-tight mb-2 line-clamp-1">{top3.name}</p>
                        <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-lg text-xs font-bold">{formatCurrency(top3.total_revenue)}</span>
                      </div>
                    </div>
                  )}
               </div>
             )}
          </div>

          {/* 📊 CHART & STATS */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-10">
            <div className="lg:col-span-2 bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
               <div className="flex justify-between items-center mb-6">
                   <h3 className="text-lg font-black text-slate-800 flex items-center gap-2 uppercase tracking-tight">
                      <TrendingUp className="text-indigo-500" size={20} /> Biểu đồ doanh thu Top 10
                   </h3>
                   <span className="text-xs font-bold text-slate-400 bg-slate-50 px-3 py-1 rounded-full">Đơn vị: VNĐ</span>
               </div>
               <div className="h-[300px] w-full">
                   <Bar data={chartData} options={chartOptions} />
               </div>
            </div>

            <div className="space-y-6">
              <div className="bg-gradient-to-br from-indigo-600 to-violet-700 p-8 rounded-[2.5rem] text-white shadow-xl shadow-indigo-200 relative overflow-hidden group">
                 <div className="absolute -right-12 -top-12 w-48 h-48 bg-white/10 rounded-full blur-3xl group-hover:scale-110 transition-transform duration-700"></div>
                 <div className="relative z-10">
                     <div className="flex items-center justify-between mb-4">
                        <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-sm"><DollarSign size={24} /></div>
                        <span className="text-indigo-200 text-xs font-black uppercase tracking-widest bg-indigo-800/50 px-3 py-1 rounded-lg">Tháng {month}/{year}</span>
                     </div>
                     <p className="text-sm font-medium opacity-80 uppercase tracking-wide mb-1">Tổng doanh thu (Top Staff)</p>
                     <h4 className="text-3xl md:text-4xl font-black leading-none tracking-tight">
                        {formatCurrency(filteredStaffs.reduce((a, b) => a + b.total_revenue, 0))}
                     </h4>
                 </div>
              </div>

              <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
                <h4 className="font-black text-slate-800 mb-6 uppercase text-xs tracking-widest flex items-center gap-2">
                    <Activity size={16} className="text-emerald-500"/> Hiệu suất toàn đội
                </h4>
                <div className="space-y-5">
                  <div className="flex justify-between items-center pb-4 border-b border-slate-50">
                    <span className="text-slate-500 text-sm font-bold flex items-center gap-2"><Award size={16} className="text-blue-400"/> Đơn hoàn thành</span>
                    <span className="font-black text-slate-800 text-lg">{teamStats.totalBookings}</span>
                  </div>
                  <div className="flex justify-between items-center pb-4 border-b border-slate-50">
                    <span className="text-slate-500 text-sm font-bold flex items-center gap-2"><Star size={16} className="text-yellow-400"/> Đánh giá TB</span>
                    <span className="font-black text-slate-800 text-lg">{teamStats.avgRating}/5.0</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500 text-sm font-bold flex items-center gap-2"><ThumbsUp size={16} className="text-green-500"/> Khách hài lòng</span>
                    <span className="font-black text-green-600 text-lg">{teamStats.satisfaction}%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* 📝 TABLE */}
          <div className="bg-white rounded-[2.5rem] shadow-lg shadow-slate-100 border border-slate-100 overflow-hidden mb-10">
            <div className="overflow-x-auto">
               <table className="w-full text-left border-collapse">
               <thead className="bg-slate-50/80 border-b border-slate-200">
                   <tr>
                   <th className="p-6 text-[11px] font-black text-slate-400 uppercase tracking-widest text-center w-20">#</th>
                   <th className="p-6 text-[11px] font-black text-slate-400 uppercase tracking-widest">Nhân sự</th>
                   <th className="p-6 text-[11px] font-black text-slate-400 uppercase tracking-widest text-center">Vai trò</th>
                   <th className="p-6 text-[11px] font-black text-slate-400 uppercase tracking-widest text-center">Hiệu suất</th>
                   <th className="p-6 text-[11px] font-black text-slate-400 uppercase tracking-widest text-right">Doanh thu</th>
                   </tr>
               </thead>
               <tbody className="divide-y divide-slate-100">
                   {filteredStaffs.map((s, i) => (
                   <tr key={s.id} className="hover:bg-slate-50/80 transition-colors group">
                       <td className="p-6 font-black text-slate-400 text-center text-lg">
                           {winners.includes(s) && i < 3 
                               ? <span className={`flex items-center justify-center w-8 h-8 rounded-full text-white text-xs ${i===0?'bg-yellow-400':i===1?'bg-slate-400':'bg-orange-400'}`}>{i+1}</span> 
                               : <span className="text-slate-300">#{i + 1}</span>
                           }
                       </td>
                       <td className="p-6">
                       <div className="flex items-center gap-4">
                           <div className="relative">
                               <img 
                                   src={getAvatar(s.id)} 
                                   onError={(e) => handleImgError(e, s.name)}
                                   className="w-12 h-12 rounded-2xl border-2 border-white shadow-sm object-cover group-hover:scale-110 transition-transform" 
                                   alt={s.name} 
                               />
                               {i === 0 && s.total_revenue > 0 && <Crown size={16} className="absolute -top-2 -right-2 text-yellow-500 fill-yellow-500 animate-pulse"/>}
                           </div>
                           <div>
                               <p className="font-bold text-slate-800 text-sm group-hover:text-indigo-600 transition-colors">{s.name}</p>
                               <div className="flex items-center gap-2 mt-1">
                                   <span className="text-[10px] text-slate-400 font-bold bg-slate-100 px-2 py-0.5 rounded-md">{s.total_bookings} đơn</span>
                                   <span className="text-[10px] text-yellow-500 font-bold flex items-center gap-0.5"><Star size={10} fill="currentColor"/> {s.average_rating || 5.0}</span>
                               </div>
                           </div>
                       </div>
                       </td>
                       <td className="p-6 text-center">
                           <span className={`px-3 py-1 rounded-xl text-[10px] font-black uppercase tracking-tight border ${s.role === 'vet' ? 'bg-purple-50 text-purple-600 border-purple-100' : 'bg-blue-50 text-blue-600 border-blue-100'}`}>
                           {s.role === 'vet' ? 'Bác sĩ' : 'Stylist'}
                           </span>
                       </td>
                       <td className="p-6">
                           <div className="flex items-center justify-center gap-4">
                               <div className="text-center" title="Tăng trưởng so với tháng trước">
                                   <div className={`flex items-center justify-center gap-1 font-black text-xs ${s.growth_rate >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                                       {s.growth_rate >= 0 ? <TrendingUp size={14}/> : <TrendingDown size={14}/>}
                                       {Math.abs(s.growth_rate)}%
                                   </div>
                                   <p className="text-[9px] text-slate-300 font-bold uppercase mt-0.5">Tăng trưởng</p>
                               </div>
                               <div className="w-[1px] h-6 bg-slate-100"></div>
                               <div className="text-center">
                                   <div className="flex items-center justify-center gap-1 font-black text-xs text-green-600">
                                       <ThumbsUp size={14}/> {s.count_5_star || 0}
                                   </div>
                                   <p className="text-[9px] text-slate-300 font-bold uppercase mt-0.5">Khen ngợi</p>
                               </div>
                           </div>
                       </td>
                       <td className="p-6 text-right">
                           <span className={`font-black text-base ${s.total_revenue > 0 ? 'text-slate-800' : 'text-slate-300'}`}>
                               {formatCurrency(s.total_revenue)}
                           </span>
                       </td>
                   </tr>
                   ))}
               </tbody>
               </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}