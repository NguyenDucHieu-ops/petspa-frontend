import React, { useState, useEffect } from 'react';
import axiosClient from '../../api/axiosClient';
import { 
    Calendar, Gift, Plus, Trash2, Save, ToggleLeft, ToggleRight, 
    X, Package 
} from 'lucide-react';
import { toast } from 'react-toastify';

export default function EventManagement() {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(false);
    const [showForm, setShowForm] = useState(false);

    // State cho Form tạo mới
    const [newEvent, setNewEvent] = useState({
        name: '',
        start_date: '',
        end_date: '',
        theme_color: 'from-red-900 to-red-600',
        is_active: false,
        rewards: [
            { name: 'Voucher 10%', type: 'voucher', value: 10, probability: 20, stock: 100 },
            { name: '100 Điểm', type: 'point', value: 100, probability: 50, stock: -1 },
            { name: 'Chúc may mắn', type: 'lucky', value: 0, probability: 30, stock: -1 },
        ]
    });

    useEffect(() => {
        fetchEvents();
    }, []);

    const fetchEvents = async () => {
        try {
            const { data } = await axiosClient.get('/admin/events');
            setEvents(data);
        } catch (error) {
            console.error("Lỗi tải sự kiện:", error); // Đã sử dụng biến error
        }
    };

    const handleToggleStatus = async (id) => {
        try {
            await axiosClient.post(`/admin/events/${id}/toggle`);
            fetchEvents();
            toast.success("Đã cập nhật trạng thái sự kiện");
        } catch (error) {
            console.error(error); // Đã sử dụng biến error
            toast.error("Lỗi cập nhật");
        }
    };

    const handleAddRewardRow = () => {
        setNewEvent({
            ...newEvent,
            rewards: [...newEvent.rewards, { name: '', type: 'item', value: 0, probability: 0, stock: 1 }]
        });
    };

    const handleRemoveRewardRow = (index) => {
        const updatedRewards = newEvent.rewards.filter((_, i) => i !== index);
        setNewEvent({ ...newEvent, rewards: updatedRewards });
    };

    const handleRewardChange = (index, field, value) => {
        const updatedRewards = [...newEvent.rewards];
        updatedRewards[index][field] = value;
        setNewEvent({ ...newEvent, rewards: updatedRewards });
    };

    const handleCreateEvent = async () => {
        // Validate tổng tỷ lệ %
        const totalProb = newEvent.rewards.reduce((sum, r) => sum + Number(r.probability), 0);
        if (totalProb !== 100) {
            return toast.warn(`Tổng tỷ lệ trúng thưởng phải bằng 100%. Hiện tại: ${totalProb}%`);
        }

        setLoading(true);
        try {
            await axiosClient.post('/admin/events', newEvent);
            toast.success("Tạo sự kiện thành công! 🎉");
            setShowForm(false);
            fetchEvents();
        } catch (error) {
            console.error(error); // Đã sử dụng biến error
            toast.error("Lỗi khi tạo sự kiện. Vui lòng kiểm tra lại.");
        } finally {
            setLoading(false);
        }
    };

    // Tính tổng tỷ lệ hiện tại để cảnh báo
    const currentTotalProb = newEvent.rewards.reduce((sum, r) => sum + Number(r.probability || 0), 0);

    return (
        <div className="p-6 bg-[#F8FAFC] min-h-screen font-sans">
            
            {/* Header */}
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-2xl font-black text-slate-800 flex items-center gap-2">
                        <Gift className="text-indigo-600" /> Quản Lý Minigame & Sự Kiện
                    </h1>
                    <p className="text-slate-500 text-sm mt-1">Cấu hình vòng quay, bao lì xì và tỷ lệ trúng thưởng.</p>
                </div>
                <button 
                    onClick={() => setShowForm(!showForm)}
                    className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition shadow-lg"
                >
                    {showForm ? <X size={18}/> : <Plus size={18}/>} {showForm ? "Đóng" : "Tạo Sự Kiện Mới"}
                </button>
            </div>

            {/* FORM TẠO MỚI (Hiện ra khi bấm nút) */}
            {showForm && (
                <div className="bg-white p-8 rounded-[2rem] shadow-xl border border-indigo-100 mb-10 animate-in slide-in-from-top-4">
                    <h3 className="text-lg font-black text-slate-800 mb-6 border-b border-slate-100 pb-4">Thiết lập thông số</h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                        <div>
                            <label className="text-xs font-bold text-slate-500 uppercase">Tên sự kiện</label>
                            <input 
                                className="w-full mt-2 p-3 bg-slate-50 rounded-xl border-none outline-none focus:ring-2 focus:ring-indigo-200 font-bold text-slate-700"
                                value={newEvent.name}
                                onChange={e => setNewEvent({...newEvent, name: e.target.value})}
                                placeholder="VD: Lì Xì Tết 2025"
                            />
                        </div>
                        <div>
                            <label className="text-xs font-bold text-slate-500 uppercase">Màu chủ đạo (Gradient CSS)</label>
                            <input 
                                className="w-full mt-2 p-3 bg-slate-50 rounded-xl border-none outline-none focus:ring-2 focus:ring-indigo-200 text-sm"
                                value={newEvent.theme_color}
                                onChange={e => setNewEvent({...newEvent, theme_color: e.target.value})}
                                placeholder="VD: from-red-900 to-red-600"
                            />
                        </div>
                        <div>
                            <label className="text-xs font-bold text-slate-500 uppercase">Ngày bắt đầu</label>
                            <input type="datetime-local" className="w-full mt-2 p-3 bg-slate-50 rounded-xl outline-none font-medium" 
                                value={newEvent.start_date} onChange={e => setNewEvent({...newEvent, start_date: e.target.value})}
                            />
                        </div>
                        <div>
                            <label className="text-xs font-bold text-slate-500 uppercase">Ngày kết thúc</label>
                            <input type="datetime-local" className="w-full mt-2 p-3 bg-slate-50 rounded-xl outline-none font-medium"
                                value={newEvent.end_date} onChange={e => setNewEvent({...newEvent, end_date: e.target.value})}
                            />
                        </div>
                    </div>

                    {/* CẤU HÌNH QUÀ TẶNG */}
                    <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
                        <div className="flex justify-between items-center mb-4">
                            <h4 className="font-bold text-slate-700 flex items-center gap-2"><Package size={18}/> Danh sách giải thưởng</h4>
                            <div className={`text-sm font-bold px-3 py-1 rounded-full ${currentTotalProb === 100 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                                Tổng tỷ lệ: {currentTotalProb}% {currentTotalProb !== 100 && "(Phải = 100%)"}
                            </div>
                        </div>

                        <div className="space-y-3">
                            {newEvent.rewards.map((reward, index) => (
                                <div key={index} className="flex flex-col md:flex-row gap-3 items-start md:items-center bg-white p-3 rounded-xl shadow-sm border border-slate-100">
                                    <div className="flex-1">
                                        <input className="w-full p-2 bg-transparent outline-none font-bold text-sm" placeholder="Tên quà" value={reward.name} onChange={e => handleRewardChange(index, 'name', e.target.value)} />
                                    </div>
                                    <select className="p-2 bg-slate-100 rounded-lg text-xs font-bold outline-none" value={reward.type} onChange={e => handleRewardChange(index, 'type', e.target.value)}>
                                        <option value="voucher">Voucher</option>
                                        <option value="point">Điểm</option>
                                        <option value="item">Hiện vật</option>
                                        <option value="lucky">May mắn (Xịt)</option>
                                    </select>
                                    <input type="number" className="w-20 p-2 bg-slate-100 rounded-lg text-xs font-bold outline-none text-center" placeholder="Giá trị" value={reward.value} onChange={e => handleRewardChange(index, 'value', e.target.value)} />
                                    
                                    <div className="flex items-center gap-1 bg-yellow-50 px-2 rounded-lg border border-yellow-100">
                                        <span className="text-[10px] font-bold text-yellow-600">%</span>
                                        <input type="number" className="w-12 p-2 bg-transparent outline-none text-xs font-bold text-center" placeholder="Tỷ lệ" value={reward.probability} onChange={e => handleRewardChange(index, 'probability', e.target.value)} />
                                    </div>

                                    <input type="number" className="w-16 p-2 bg-slate-100 rounded-lg text-xs font-bold outline-none text-center" placeholder="Kho" value={reward.stock} onChange={e => handleRewardChange(index, 'stock', e.target.value)} title="-1 là vô hạn" />

                                    <button onClick={() => handleRemoveRewardRow(index)} className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg"><Trash2 size={16}/></button>
                                </div>
                            ))}
                        </div>
                        
                        <button onClick={handleAddRewardRow} className="mt-4 flex items-center gap-2 text-xs font-bold text-indigo-600 hover:text-indigo-700 bg-indigo-50 px-4 py-2 rounded-lg transition-colors">
                            <Plus size={14}/> Thêm quà
                        </button>
                    </div>

                    <div className="flex justify-end mt-8 pt-6 border-t border-slate-100">
                        <button 
                            onClick={handleCreateEvent}
                            disabled={loading || currentTotalProb !== 100}
                            className="flex items-center gap-2 px-8 py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-indigo-600 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? "Đang lưu..." : <><Save size={18}/> Lưu & Kích Hoạt</>}
                        </button>
                    </div>
                </div>
            )}

            {/* DANH SÁCH SỰ KIỆN */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {events.map((event) => (
                    <div key={event.id} className={`p-6 rounded-[2rem] border-2 shadow-sm transition-all ${event.is_active ? 'bg-white border-green-400 shadow-green-100' : 'bg-slate-50 border-slate-100 opacity-80'}`}>
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <h3 className="text-xl font-black text-slate-800">{event.name}</h3>
                                <p className="text-xs font-bold text-slate-400 mt-1 flex items-center gap-1">
                                    <Calendar size={12}/> {new Date(event.start_date).toLocaleDateString('vi-VN')} - {new Date(event.end_date).toLocaleDateString('vi-VN')}
                                </p>
                            </div>
                            <button 
                                onClick={() => handleToggleStatus(event.id)}
                                className={`text-2xl transition-colors ${event.is_active ? 'text-green-500 hover:text-green-600' : 'text-slate-300 hover:text-slate-400'}`}
                                title={event.is_active ? "Đang chạy (Bấm để tắt)" : "Đang tắt (Bấm để bật)"}
                            >
                                {event.is_active ? <ToggleRight size={40}/> : <ToggleLeft size={40}/>}
                            </button>
                        </div>

                        <div className="space-y-2">
                            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Cơ cấu giải thưởng</p>
                            {event.rewards.map((reward, i) => (
                                <div key={i} className="flex justify-between items-center text-sm p-2 bg-slate-100/50 rounded-lg">
                                    <span className="font-semibold text-slate-700">{reward.name}</span>
                                    <span className="font-bold text-slate-400 text-xs bg-white px-2 py-0.5 rounded border border-slate-200">{reward.probability}%</span>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}