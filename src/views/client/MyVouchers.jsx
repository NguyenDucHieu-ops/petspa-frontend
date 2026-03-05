import React, { useEffect, useState } from 'react';
import axiosClient from '../../api/axiosClient';
import { Ticket, Clock, Copy, CheckCircle } from 'lucide-react';
import { toast } from 'react-toastify';
import moment from 'moment';

export default function MyVouchers() {
    const [vouchers, setVouchers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        axiosClient.get('/my-vouchers')
            .then(({ data }) => setVouchers(data))
            .catch(() => toast.error("Không thể tải ví voucher"))
            .finally(() => setLoading(false));
    }, []);

    const copyCode = (code) => {
        navigator.clipboard.writeText(code);
        toast.success(`Đã copy mã: ${code}`);
    };

    return (
        <div className="min-h-[60vh]">
            <h1 className="text-2xl font-black text-slate-800 mb-6 flex items-center gap-2">
                <Ticket className="text-indigo-600"/> Ví Voucher Của Tôi
            </h1>

            {loading ? (
                <p>Đang tải...</p>
            ) : vouchers.length === 0 ? (
                <div className="text-center py-10 bg-slate-50 rounded-2xl border border-dashed border-slate-300">
                    <p className="text-slate-500">Bạn chưa có voucher nào. Hãy tham gia Minigame nhé!</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {vouchers.map(v => (
                        <div key={v.id} className="relative bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex">
                            {/* Phần bên trái (Trang trí) */}
                            <div className="w-24 bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white border-r-2 border-dashed border-white">
                                <div className="text-center">
                                    <span className="block text-xl font-black">{v.discount_value}{v.discount_type === 'percent' ? '%' : 'k'}</span>
                                    <span className="text-[10px] uppercase font-bold">OFF</span>
                                </div>
                            </div>

                            {/* Phần nội dung */}
                            <div className="flex-1 p-4">
                                <h3 className="font-bold text-slate-800">{v.name}</h3>
                                <div className="flex items-center gap-2 mt-1 bg-slate-100 px-2 py-1 rounded w-fit">
                                    <code className="text-indigo-600 font-mono font-bold tracking-widest">{v.code}</code>
                                    <button onClick={() => copyCode(v.code)} className="text-slate-400 hover:text-indigo-600"><Copy size={14}/></button>
                                </div>
                                <p className="text-xs text-slate-400 mt-2 flex items-center gap-1">
                                    <Clock size={12}/> Hết hạn: {moment(v.expires_at).format('DD/MM/YYYY')}
                                </p>
                            </div>

                            {/* Dấu tròn trang trí */}
                            <div className="absolute -left-2 top-1/2 -translate-y-1/2 w-4 h-4 bg-[#FDFDFF] rounded-full"></div>
                            <div className="absolute -right-2 top-1/2 -translate-y-1/2 w-4 h-4 bg-[#FDFDFF] rounded-full"></div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}