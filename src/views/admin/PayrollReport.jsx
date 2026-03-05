import React, { useState, useEffect } from 'react';
import axiosClient, { API_BASE_URL } from '../../api/axiosClient';
import { 
    FileText, Loader2, Download, Users, Wallet, TrendingUp, 
    Search, Info, Star, AlertCircle, Clock, HelpCircle, X 
} from 'lucide-react'; 

function PayrollReport() {
    const [reportData, setReportData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [exporting, setExporting] = useState(false);
    const [showFormula, setShowFormula] = useState(false); // State để hiện công thức bí mật

    const today = new Date();
    const defaultStartDate = new Date(today.getFullYear(), today.getMonth(), 1).toISOString().split('T')[0];
    const defaultEndDate = new Date().toISOString().split('T')[0];

    const [startDate, setStartDate] = useState(defaultStartDate);
    const [endDate, setEndDate] = useState(defaultEndDate);

    const fetchReport = async () => {
        setLoading(true);
        try {
            const response = await axiosClient.get('/admin/reports/payroll', {
                params: { start_date: startDate, end_date: endDate }
            });
            setReportData(response.data);
        } catch (error) {
            console.error("Lỗi:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchReport(); }, []); 

    const handleExport = async () => {
        setExporting(true);
        try {
            const response = await axiosClient.get('/admin/reports/payroll/export', {
                params: { start_date: startDate, end_date: endDate },
                responseType: 'blob', 
            });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `Payroll_${startDate}_${endDate}.xlsx`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) {
            console.error("Lỗi export:", error);
        } finally {
            setExporting(false);
        }
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(Number(amount || 0)); 
    };

    const totalPayroll = reportData.reduce((acc, item) => acc + Number(item.total_salary), 0);
    const totalRevenue = reportData.reduce((acc, item) => acc + Number(item.total_revenue), 0);
    const totalBonus = reportData.reduce((acc, item) => acc + Number(item.bonus), 0);

    const getAvatar = (staffId) => `${API_BASE_URL}/storage/staff/${staffId}.jpg`;
    const handleImgError = (e, name) => {
        e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=random&color=fff&size=128`;
    };

    return (
        <div className="font-sans animate-fade-in pb-10 relative min-h-screen">
            
            {/* HEADER */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <div>
                    <h1 className="text-2xl font-black text-slate-800 flex items-center gap-2">
                        <FileText className="text-indigo-600" /> Bảng Lương & Hiệu Suất
                    </h1>
                    <p className="text-slate-500 text-sm mt-1">Quản lý chi tiết lương, tăng ca và thưởng phạt.</p>
                </div>
                <button 
                    onClick={handleExport} 
                    disabled={exporting || reportData.length === 0}
                    className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-xl font-bold text-sm shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition disabled:opacity-50"
                >
                    {exporting ? <Loader2 size={18} className="animate-spin" /> : <Download size={18} />}
                    Xuất Excel
                </button>
            </div>

            {/* CARDS */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-6 rounded-2xl shadow-lg shadow-indigo-200 text-white relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-10"><Wallet size={100} /></div>
                    <p className="text-indigo-100 text-xs font-bold uppercase tracking-wider mb-1">Tổng Thực Lĩnh</p>
                    <p className="text-3xl font-black">{formatCurrency(totalPayroll)}</p>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
                    <div>
                        <p className="text-xs font-bold text-slate-400 uppercase mb-1">Doanh Thu Team</p>
                        <p className="text-2xl font-black text-emerald-600">{formatCurrency(totalRevenue)}</p>
                    </div>
                    <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center"><TrendingUp size={24}/></div>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
                    <div>
                        <p className="text-xs font-bold text-slate-400 uppercase mb-1">Tổng Thưởng</p>
                        <p className="text-2xl font-black text-yellow-500">{formatCurrency(totalBonus)}</p>
                    </div>
                    <div className="w-12 h-12 bg-yellow-50 text-yellow-600 rounded-xl flex items-center justify-center"><Star size={24}/></div>
                </div>
            </div>

            {/* FILTER */}
            <div className="bg-white p-2 rounded-2xl border border-slate-200 shadow-sm mb-6 flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-2 px-4 py-2 bg-slate-50 rounded-xl border border-slate-100 flex-1 min-w-[200px]">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Từ</span>
                    <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="bg-transparent text-sm font-bold text-slate-700 outline-none w-full"/>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 bg-slate-50 rounded-xl border border-slate-100 flex-1 min-w-[200px]">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Đến</span>
                    <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="bg-transparent text-sm font-bold text-slate-700 outline-none w-full"/>
                </div>
                <button onClick={fetchReport} disabled={loading} className="px-6 py-3 bg-slate-900 text-white rounded-xl font-bold text-sm hover:bg-slate-800 transition shadow-md">
                    {loading ? 'Đang tính...' : 'Xem báo cáo'}
                </button>
            </div>

            {/* TABLE */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-lg shadow-slate-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-slate-50/80 border-b border-slate-200">
                            <tr>
                                <th className="px-6 py-4 text-[11px] font-black text-slate-500 uppercase tracking-wider sticky left-0 bg-slate-50 z-10">Nhân viên</th>
                                <th className="px-4 py-4 text-[11px] font-bold text-slate-400 uppercase text-right">Tổng Giờ</th>
                                <th className="px-4 py-4 text-[11px] font-bold text-orange-500 uppercase text-right">Tăng ca (OT)</th>
                                <th className="px-4 py-4 text-[11px] font-bold text-slate-400 uppercase text-right">Lương Cơ Bản</th>
                                <th className="px-4 py-4 text-[11px] font-bold text-slate-400 uppercase text-right">Hoa hồng</th>
                                <th className="px-4 py-4 text-[11px] font-bold text-green-600 uppercase text-right">Thưởng</th>
                                <th className="px-4 py-4 text-[11px] font-bold text-red-500 uppercase text-right">Phạt</th>
                                <th className="px-6 py-4 text-[11px] font-black text-indigo-700 uppercase text-right sticky right-0 bg-slate-50 z-10">THỰC LĨNH</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-sm">
                            {loading ? (
                                <tr><td colSpan="8" className="p-20 text-center"><Loader2 className="animate-spin inline text-indigo-600 w-8 h-8"/></td></tr>
                            ) : reportData.length > 0 ? (
                                reportData.map((item) => (
                                    <tr key={item.staff_id} className="hover:bg-indigo-50/40 transition-colors group">
                                        <td className="px-6 py-4 sticky left-0 bg-white group-hover:bg-indigo-50/40 border-r border-transparent group-hover:border-indigo-100 transition-all">
                                            <div className="flex items-center gap-3">
                                                <div className="relative">
                                                    <img src={getAvatar(item.staff_id)} onError={(e) => handleImgError(e, item.staff_name)} className="w-10 h-10 rounded-full object-cover border-2 border-white shadow-sm" alt={item.staff_name}/>
                                                </div>
                                                <div>
                                                    <p className="font-bold text-slate-800">{item.staff_name}</p>
                                                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 font-bold uppercase tracking-wide border border-slate-200">{item.role}</span>
                                                </div>
                                            </div>
                                        </td>
                                        
                                        {/* Cột Tổng Giờ */}
                                        <td className="px-4 py-4 text-right font-medium text-slate-500">
                                            {item.total_hours}h
                                            {item.is_fulltime && <p className="text-[10px] text-slate-400">Định mức: 208h</p>}
                                        </td>
                                        
                                        {/* Cột OT */}
                                        <td className="px-4 py-4 text-right text-orange-600">
                                            {item.ot_hours > 0 ? (
                                                <div><span className="font-bold">+{item.ot_hours}h</span><p className="text-[10px] opacity-80">{formatCurrency(item.ot_pay)}</p></div>
                                            ) : <span className="text-slate-300">-</span>}
                                        </td>

                                        <td className="px-4 py-4 text-right font-bold text-slate-600">{formatCurrency(item.fixed_salary)}</td>
                                        
                                        <td className="px-4 py-4 text-right">
                                            <span className="font-bold text-indigo-600">{formatCurrency(item.commission)}</span>
                                            <p className="text-[10px] text-slate-400">15% D.Thu</p>
                                        </td>
                                        
                                        <td className="px-4 py-4 text-right text-green-600">
                                            {item.bonus > 0 ? (
                                                <div className="flex flex-col items-end">
                                                    <span className="font-bold bg-green-50 px-2 py-0.5 rounded text-green-700">+{formatCurrency(item.bonus)}</span>
                                                    <span className="text-[10px] opacity-70 mt-0.5"><Star size={10} className="inline"/> {item.count_5_star} tốt</span>
                                                </div>
                                            ) : <span className="text-slate-300">-</span>}
                                        </td>
                                        
                                        <td className="px-4 py-4 text-right text-red-500">
                                            {item.fine > 0 ? (
                                                <div className="flex flex-col items-end">
                                                    <span className="font-bold bg-red-50 px-2 py-0.5 rounded text-red-700">-{formatCurrency(item.fine)}</span>
                                                    <span className="text-[10px] opacity-70 mt-0.5"><AlertCircle size={10} className="inline"/> {item.count_1_star} xấu</span>
                                                </div>
                                            ) : <span className="text-slate-300">-</span>}
                                        </td>

                                        <td className="px-6 py-4 text-right sticky right-0 bg-white group-hover:bg-indigo-50/40 border-l border-transparent group-hover:border-indigo-100">
                                            <span className="px-3 py-1.5 rounded-lg bg-slate-900 text-white font-bold shadow-md shadow-slate-300">
                                                {formatCurrency(item.total_salary)}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr><td colSpan="8" className="p-20 text-center text-slate-400"><Search size={40} className="mx-auto mb-2 opacity-50"/>Chưa có dữ liệu lương.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* 👇 CÔNG THỨC BÍ MẬT (Chỉ hiện khi bấm vào dấu hỏi nhỏ ở góc dưới) */}
            <div className="fixed bottom-4 left-4 z-50">
                {!showFormula ? (
                    <button 
                        onClick={() => setShowFormula(true)} 
                        className="p-2 bg-slate-100 text-slate-400 rounded-full hover:bg-slate-200 hover:text-slate-600 transition shadow-sm"
                        title="Xem công thức tính lương"
                    >
                        <HelpCircle size={16} />
                    </button>
                ) : (
                    <div className="bg-white p-4 rounded-2xl shadow-2xl border border-slate-200 w-80 animate-in slide-in-from-bottom-5">
                        <div className="flex justify-between items-center mb-3 border-b pb-2">
                            <h3 className="font-bold text-sm text-indigo-700 flex items-center gap-2"><Info size={16}/> Công thức tính lương</h3>
                            <button onClick={() => setShowFormula(false)} className="text-slate-400 hover:text-slate-600"><X size={16}/></button>
                        </div>
                        <div className="space-y-2 text-xs text-slate-600">
                            <p><strong>1. Lương Cơ Bản:</strong> Lương cứng (nếu Full-time) hoặc Tổng giờ * Lương giờ (nếu Part-time).</p>
                            <p><strong>2. Tăng ca (OT):</strong> Dành cho Full-time làm trên <span className="text-orange-600 font-bold">208h</span>.</p>
                            <div className="bg-orange-50 p-2 rounded border border-orange-100">
                                <code>Tiền OT = (Giờ làm - 208) x Lương giờ x 1.5</code>
                            </div>
                            <p><strong>3. Hoa hồng:</strong> <span className="text-indigo-600 font-bold">15%</span> Doanh thu cá nhân.</p>
                            <p><strong>4. Thưởng/Phạt:</strong></p>
                            <ul className="list-disc pl-4 space-y-1">
                                <li>Review 5 sao: <span className="text-green-600 font-bold">+20.000đ</span></li>
                                <li>Review 1 sao: <span className="text-red-500 font-bold">-50.000đ</span></li>
                            </ul>
                            <div className="mt-3 pt-2 border-t font-bold text-slate-800 text-center">
                                TỔNG = Cơ bản + OT + Hoa hồng + Thưởng - Phạt
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default PayrollReport;