import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axiosClient from '../../api/axiosClient';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Syringe, Weight, Calendar, FileText, ArrowLeft, Activity, Clock, AlertCircle } from 'lucide-react'; // <--- Thêm Clock, AlertCircle

export default function PetHealthPassport() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        axiosClient.get(`/pets/${id}/health-records`)
            .then(({ data }) => {
                setData(data);
                setLoading(false);
            })
            .catch(err => console.error(err));
    }, [id]);

    if (loading) return <div className="p-8 text-center text-gray-500">Đang tải hồ sơ...</div>;

    const weightData = data.records.filter(r => r.weight > 0);

    return (
        <div className="min-h-screen bg-slate-50 py-8 px-4 font-sans">
            <div className="max-w-4xl mx-auto space-y-6">
                
                {/* Header */}
                <div className="flex items-center gap-4">
                    <button onClick={() => navigate(-1)} className="p-2 bg-white rounded-full shadow hover:bg-gray-50"><ArrowLeft size={20}/></button>
                    <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                        <Activity className="text-red-500"/> Hồ Sơ Sức Khỏe: {data.pet_info.name}
                    </h1>
                </div>

                {/* 1. BIỂU ĐỒ CÂN NẶNG */}
                <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
                    <h3 className="font-bold text-slate-700 mb-6 flex items-center gap-2">
                        <Weight className="text-indigo-500"/> Biểu Đồ Cân Nặng (kg)
                    </h3>
                    <div className="h-64 w-full">
                        {weightData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={weightData}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0"/>
                                    <XAxis dataKey="date" tick={{fontSize: 12}} stroke="#64748b"/>
                                    <YAxis domain={['dataMin - 1', 'dataMax + 1']} tick={{fontSize: 12}} stroke="#64748b"/>
                                    <Tooltip 
                                        contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
                                        formatter={(value) => [`${value} kg`, 'Cân nặng']}
                                    />
                                    <Line type="monotone" dataKey="weight" stroke="#6366f1" strokeWidth={3} dot={{r: 4, fill: '#6366f1', strokeWidth: 2, stroke: '#fff'}} activeDot={{r: 6}}/>
                                </LineChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="h-full flex items-center justify-center text-slate-400 italic">Chưa có dữ liệu cân nặng</div>
                        )}
                    </div>
                </div>

                {/* 2. TIMELINE TIÊM CHỦNG & KHÁM BỆNH */}
                <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
                    <h3 className="font-bold text-slate-700 mb-6 flex items-center gap-2">
                        <Calendar className="text-green-500"/> Lịch Sử Y Tế
                    </h3>
                    
                    <div className="space-y-8 pl-2">
                        {/* Đảo ngược mảng để hiện mới nhất lên đầu */}
                        {[...data.records].reverse().map((record, index) => (
                            <div key={index} className="relative pl-8 border-l-2 border-slate-200 last:border-0 pb-2">
                                {/* Dấu chấm tròn */}
                                <div className={`absolute -left-[9px] top-0 w-4 h-4 rounded-full border-2 border-white shadow-sm
                                    ${record.vaccine ? 'bg-green-500' : 'bg-blue-400'}`}>
                                </div>

                                <div className="flex flex-col gap-2">
                                    {/* Ngày tháng & Tiêu đề */}
                                    <div>
                                        <p className="text-xs font-bold text-slate-400 mb-1">{record.date}</p>
                                        <h4 className={`font-bold text-base ${record.vaccine ? 'text-green-700' : 'text-slate-800'}`}>
                                            {record.vaccine ? `💉 Tiêm: ${record.vaccine}` : '🩺 Kiểm tra sức khỏe'}
                                        </h4>
                                    </div>

                                    {/* Thông số chi tiết */}
                                    <div className="flex flex-wrap gap-2">
                                        {record.weight > 0 && (
                                            <span className="inline-flex items-center gap-1 text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded-md font-medium border border-slate-200">
                                                <Weight size={12}/> {record.weight} kg
                                            </span>
                                        )}
                                        {record.condition && (
                                            <span className="inline-flex items-center gap-1 text-xs bg-blue-50 text-blue-600 px-2 py-1 rounded-md font-medium border border-blue-100">
                                                <Activity size={12}/> {record.condition}
                                            </span>
                                        )}
                                    </div>

                                    {/* Lịch hẹn mũi sau (NỔI BẬT) */}
                                    {record.next_vaccine_date && (
                                        <div className="mt-1 flex items-start gap-2 bg-orange-50 p-3 rounded-xl border border-orange-200 text-orange-800 animate-in fade-in zoom-in-95 duration-500">
                                            <AlertCircle size={18} className="shrink-0 mt-0.5 text-orange-600"/>
                                            <div>
                                                <p className="text-xs font-bold text-orange-600 uppercase mb-0.5">Lịch hẹn tiếp theo</p>
                                                <p className="text-sm font-bold flex items-center gap-1">
                                                    <Clock size={14}/> {record.next_vaccine_date}
                                                </p>
                                                <p className="text-xs opacity-80 mt-0.5">(Vui lòng đưa bé đến đúng lịch)</p>
                                            </div>
                                        </div>
                                    )}

                                    {/* Ghi chú */}
                                    {record.note && (
                                        <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-sm text-slate-600 flex gap-2">
                                            <FileText size={16} className="shrink-0 mt-0.5 text-slate-400"/>
                                            <p>{record.note}</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                        
                        {data.records.length === 0 && (
                            <p className="text-center text-slate-400 py-4 italic">Chưa có lịch sử khám bệnh.</p>
                        )}
                    </div>
                </div>

            </div>
        </div>
    );
}