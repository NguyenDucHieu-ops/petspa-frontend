import React, { useState } from 'react';
import { X, User, Phone, Mail, MapPin } from "lucide-react";
import axiosClient from '../api/axiosClient';
import { toast } from "react-toastify";

export default function NewCustomerModal({ show, onClose, onCustomerCreated }) {
    const [formData, setFormData] = useState({ 
        name: '', 
        phone: '', 
        email: '', 
        address: '' 
    });
    const [loading, setLoading] = useState(false);

    if (!show) return null;

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.name || !formData.phone || !formData.email) {
            return toast.error("Vui lòng điền đủ Tên, Số điện thoại và Email.");
        }
        
        setLoading(true);
        try {
            const { data } = await axiosClient.post('/staff/customers/create-detailed-pos', formData);
            
            toast.success("Tạo khách hàng thành công!");
            
            onCustomerCreated(data.customer); 

            // Reset form và đóng modal
            setFormData({ name: '', phone: '', email: '', address: '' });
            onClose();
            
        } catch (err) {
            // Bắt lỗi validation từ Laravel
            const message = err.response?.data?.errors?.phone?.[0] || err.response?.data?.errors?.email?.[0] || err.response?.data?.message || "Lỗi tạo khách hàng.";
            toast.error(message);
        } finally {
            setLoading(false);
        }
    };
    
    // UI Modal (dùng Tailwind CSS như các component khác của bạn)
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-center border-b pb-3 mb-4">
                    <h2 className="text-2xl font-bold text-indigo-700 flex items-center gap-2">
                        <User size={24} /> Form Tạo Khách hàng Chi tiết
                    </h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-800">
                        <X size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="name" className="text-sm font-medium text-gray-700 flex items-center mb-1"><User size={14} className="mr-1"/> Họ và tên *</label>
                        <input id="name" type="text" name="name" value={formData.name} onChange={handleChange} placeholder="Tên Khách hàng" className="w-full p-3 border rounded-lg" required />
                    </div>
                    
                    <div>
                        <label htmlFor="phone" className="text-sm font-medium text-gray-700 flex items-center mb-1"><Phone size={14} className="mr-1"/> Số điện thoại *</label>
                        <input id="phone" type="text" name="phone" value={formData.phone} onChange={handleChange} placeholder="Số điện thoại" className="w-full p-3 border rounded-lg" required />
                    </div>

                    <div>
                        <label htmlFor="email" className="text-sm font-medium text-gray-700 flex items-center mb-1"><Mail size={14} className="mr-1"/> Email *</label>
                        <input id="email" type="email" name="email" value={formData.email} onChange={handleChange} placeholder="Email (Bắt buộc)" className="w-full p-3 border rounded-lg" required />
                    </div>

                    <div>
                        <label htmlFor="address" className="text-sm font-medium text-gray-700 flex items-center mb-1"><MapPin size={14} className="mr-1"/> Địa chỉ (Tùy chọn)</label>
                        <input id="address" type="text" name="address" value={formData.address} onChange={handleChange} placeholder="Địa chỉ chi tiết" className="w-full p-3 border rounded-lg" />
                    </div>
                    
                    <p className='text-sm text-red-500'>Lưu ý: Email và SĐT phải là duy nhất.</p>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full mt-6 py-3 bg-indigo-600 text-white rounded-lg font-bold hover:bg-indigo-700 transition disabled:opacity-50"
                    >
                        {loading ? 'Đang tạo...' : 'Tạo & Gán Khách hàng'}
                    </button>
                </form>
            </div>
        </div>
    );
}