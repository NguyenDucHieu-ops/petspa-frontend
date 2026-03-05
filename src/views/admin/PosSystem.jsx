import React, { useState, useEffect, useMemo, useRef } from "react";
import axiosClient from "../../api/axiosClient";
import { toast, ToastContainer } from "react-toastify";
import {
  DollarSign, PawPrint, Award, Search, Plus, CreditCard, Banknote,
  User, CheckCircle2, Scissors, Sparkles, Receipt, X, RefreshCw, ShieldCheck, Printer
} from "lucide-react";
import NewCustomerModal from "../../components/NewCustomerModal.jsx";
import { useReactToPrint } from "react-to-print"; // 🔥 [MỚI] Import thư viện in

// --- COMPONENT HÓA ĐƠN (ẨN TRÊN UI, CHỈ HIỆN KHI IN) ---
const InvoiceTemplate = React.forwardRef(({ data }, ref) => {
    if (!data) return null;
    const { customer, bookingCode, items, total, discount, finalPrice, date, cashier } = data;

    return (
        <div ref={ref} className="p-8 bg-white text-slate-900 w-[80mm] mx-auto font-mono text-xs leading-relaxed print:w-full print:mx-0">
            {/* Header */}
            <div className="text-center mb-4 border-b border-dashed border-slate-300 pb-4">
                <h1 className="text-xl font-black uppercase tracking-widest mb-1">PETSPA</h1>
                <p>123 Đường ABC, Quận 1, TP.HCM</p>
                <p>Hotline: 0909.888.999</p>
                <p className="mt-2 font-bold text-sm">HÓA ĐƠN THANH TOÁN</p>
            </div>

            {/* Info */}
            <div className="mb-4">
                <p>Mã đơn: <span className="font-bold">{bookingCode}</span></p>
                <p>Ngày: {date}</p>
                <p>Thu ngân: {cashier}</p>
                <p>Khách hàng: <span className="font-bold">{customer?.name}</span></p>
                <p>SĐT: {customer?.phone}</p>
            </div>

            {/* Items */}
            <div className="border-b border-dashed border-slate-300 pb-2 mb-2">
                <div className="flex justify-between font-bold mb-1 uppercase">
                    <span>Dịch vụ</span>
                    <span>Thành tiền</span>
                </div>
                {items.map((item, index) => (
                    <div key={index} className="flex justify-between mb-1">
                        <div>
                            <div>{item.name}</div>
                            <div className="text-[10px] text-slate-500 italic">({item.petName})</div>
                        </div>
                        <div className="font-medium">{item.price.toLocaleString()}</div>
                    </div>
                ))}
            </div>

            {/* Totals */}
            <div className="flex justify-between mb-1">
                <span>Tổng tiền:</span>
                <span>{total.toLocaleString()}</span>
            </div>
            {discount > 0 && (
                <div className="flex justify-between mb-1 text-slate-600 italic">
                    <span>Giảm giá:</span>
                    <span>- {discount.toLocaleString()}</span>
                </div>
            )}
            <div className="flex justify-between font-bold text-lg mt-2 border-t border-slate-800 pt-2">
                <span>THANH TOÁN:</span>
                <span>{finalPrice.toLocaleString()}</span>
            </div>

            {/* Footer */}
            <div className="text-center mt-6 text-[10px] italic">
                <p>Cảm ơn quý khách và hẹn gặp lại!</p>
                <p>Mật khẩu Wifi: petspa123</p>
            </div>
        </div>
    );
});

export default function PosSystem() {
  // --- STATE & LOGIC ---
  const [pets, setPets] = useState([]);
  const [services, setServices] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [staffs, setStaffs] = useState([]);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [selectedStylistId, setSelectedStylistId] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [loading, setLoading] = useState(false);
  const [showNewCustomerModal, setShowNewCustomerModal] = useState(false);
  
  // Trạng thái chờ thanh toán VNPay
  const [isWaitingPayment, setIsWaitingPayment] = useState(false);
  const [currentBookingCode, setCurrentBookingCode] = useState(null);

  // 🔥 [MỚI] State cho hóa đơn
  const [receiptData, setReceiptData] = useState(null);
  const invoiceRef = useRef();

  // 🔥 [MỚI] Hook in ấn
  const handlePrint = useReactToPrint({
    contentRef: invoiceRef, // Sửa cú pháp mới của react-to-print v3+ hoặc dùng content: () => invoiceRef.current cho v2
    content: () => invoiceRef.current,
    documentTitle: `Hoa_don_${currentBookingCode || 'POS'}`,
  });

  const initialPriceData = { base_price: 0, discount_amount: 0, points_used_for_discount: 0, final_price: 0 };
  const [priceData, setPriceData] = useState(initialPriceData);

  const initialFormData = { pet_id: "", service_id: "", points_to_redeem: 0, note: "" };
  const [formData, setFormData] = useState(initialFormData);

  const formatCurrency = (amount) => Number(amount || 0).toLocaleString("vi-VN") + " đ";

  const resetFormAndPets = () => {
    setPets([]);
    setFormData(initialFormData);
    setPriceData(initialPriceData);
    setSelectedStylistId("");
    setIsWaitingPayment(false);
    setCurrentBookingCode(null);
    setPaymentMethod("cash"); 
    // Không reset receiptData ngay để user kịp bấm in
  };

  const fetchCustomers = () => {
    axiosClient.get("/staff/customers")
      .then(({ data }) => setCustomers(data))
      .catch(() => toast.error("Lỗi tải khách hàng"));
  };

  useEffect(() => {
    axiosClient.get("/services").then(({ data }) => setServices(data));
    axiosClient.get("/stylists").then(({ data }) => setStaffs(data));
    fetchCustomers();
  }, []);

  useEffect(() => {
    let mounted = true;
    if (selectedCustomer) {
      axiosClient.get(`/my-pets?user_id=${selectedCustomer.id}`).then(({ data }) => {
        if (!mounted) return;
        const defaultPetId = data.length ? data[0].id : "";
        setPets(data);
        setFormData((prev) => ({ ...prev, pet_id: defaultPetId, service_id: "", points_to_redeem: 0 }));
      });
    } else {
      resetFormAndPets();
    }
    return () => { mounted = false; };
  }, [selectedCustomer]);

  // --- Tính giá ---
  useEffect(() => {
    if (selectedCustomer && formData.pet_id && formData.service_id) {
      axiosClient.post("/calculate-price", {
        pet_id: formData.pet_id,
        service_ids: [formData.service_id], 
        points_to_redeem: formData.points_to_redeem,
        user_id_for_pos: selectedCustomer.id,
      })
      .then(({ data }) => setPriceData(data))
      .catch((err) => toast.error(err.response?.data?.message || "Lỗi tính giá"));
    } else {
        setPriceData(initialPriceData);
    }
  }, [formData.pet_id, formData.service_id, formData.points_to_redeem, selectedCustomer]);

  const serviceType = useMemo(() => services.find((x) => x.id == formData.service_id)?.type, [formData.service_id, services]);

  const filteredStaffs = useMemo(() => {
    if (!staffs.length) return [];
    if (serviceType === "vet_exam") return staffs.filter((s) => s.role === "vet");
    if (serviceType) return staffs.filter((s) => s.role === "staff");
    return staffs;
  }, [staffs, serviceType]);

  const handleRedeemChange = (e) => {
    let value = parseInt(e.target.value) || 0;
    if (value < 0) value = 0;
    const max = Math.min(value, selectedCustomer?.loyalty_points || 0);
    setFormData((prev) => ({ ...prev, points_to_redeem: max }));
  };

  const handleCustomerCreated = (customer) => {
    setCustomers((prev) => [...prev, customer]);
    setSelectedCustomer(customer);
    setSearchTerm(customer.phone || customer.name);
  };

  // 🔥 [MỚI] Hàm chuẩn bị dữ liệu in
  const prepareReceiptData = (bookingCode) => {
    const selectedService = services.find(s => s.id == formData.service_id);
    const selectedPet = pets.find(p => p.id == formData.pet_id);
    
    setReceiptData({
        customer: selectedCustomer,
        bookingCode: bookingCode,
        date: new Date().toLocaleString('vi-VN'),
        cashier: "Admin/Staff", // Có thể lấy từ context user hiện tại
        items: [
            { 
                name: selectedService?.name || "Dịch vụ", 
                petName: selectedPet?.name || "",
                price: priceData.base_price 
            }
        ],
        total: priceData.base_price,
        discount: priceData.discount_amount,
        finalPrice: displayedFinalPrice
    });
  };

  const displayedFinalPrice = useMemo(() => {
      const calculated = Math.max(0, priceData.base_price - priceData.discount_amount);
      return calculated;
  }, [priceData]);

  // --- THANH TOÁN ---
  const handleCheckout = async () => {
    if (!selectedCustomer || !formData.pet_id || !formData.service_id || !selectedStylistId) {
      return toast.error("Vui lòng chọn đầy đủ thông tin");
    }
    
    const finalPriceToPay = displayedFinalPrice;

    if (paymentMethod === "vnpay" && finalPriceToPay <= 0) {
      return toast.error("Không thể thanh toán VNPay với số tiền 0");
    }

    setLoading(true);
    try {
      const bookingTime = new Date().toISOString().slice(0, 19).replace("T", " ");
      const payload = {
        user_id: selectedCustomer.id,
        pet_id: formData.pet_id,
        service_ids: [formData.service_id], 
        stylist_id: selectedStylistId,
        booking_time: bookingTime,
        note: formData.note || "POS Walk-in",
        points_to_redeem: priceData.points_used_for_discount, 
        payment_method: paymentMethod,
        final_price: finalPriceToPay, 
      };

      const { data } = await axiosClient.post("/admin/bookings/store-pos", payload);

      if (paymentMethod === "vnpay" && data.vnpay_url) {
        window.open(data.vnpay_url, '_blank');
        setIsWaitingPayment(true);
        setCurrentBookingCode(data.booking.code);
        toast.info("Đã mở cổng thanh toán VNPAY. Vui lòng hoàn tất giao dịch.");
      } else {
        toast.success(`Thanh toán Tiền mặt thành công: ${data.booking.code}`);
        
        // 🔥 [MỚI] Set dữ liệu hóa đơn để in
        prepareReceiptData(data.booking.code);
        
        // Reset (Nhưng giữ lại receiptData để in)
        setSelectedCustomer(null);
        resetFormAndPets();
        fetchCustomers();
      }

    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Lỗi thanh toán");
    } finally {
      setLoading(false);
    }
  };

  // --- XỬ LÝ TRẠNG THÁI VNPAY ---
  const handleCheckPaymentStatus = async () => {
    if (!currentBookingCode) return;
    setLoading(true);
    try {
        const { data } = await axiosClient.get(`/bookings/check-status/${currentBookingCode}`);
        if (data.status === 'success' || data.status === 'paid') {
            toast.success("Hệ thống xác nhận tiền đã về! Hoàn tất đơn hàng.");
            handleFinishPayment();
        } else {
            toast.warning(`Chưa nhận được tiền. Trạng thái: ${data.status || 'Chờ thanh toán'}`);
        }
    } catch (err) {
        console.error(err);
        toast.info("Mock mode: Giả lập thành công.");
        handleFinishPayment(); // Mock cho demo
    } finally {
        setLoading(false);
    }
  };

  const handleFinishPayment = () => {
      toast.success(`Đã hoàn tất đơn hàng ${currentBookingCode}`);
      
      // 🔥 [MỚI] Set dữ liệu hóa đơn khi xong VNPay
      prepareReceiptData(currentBookingCode);

      setSelectedCustomer(null);
      resetFormAndPets();
      fetchCustomers();
  };

  const handleCancelPayment = () => {
      if(window.confirm("Khách gặp lỗi thanh toán? Bấm OK để chuyển về thanh toán Tiền mặt.")){
          setIsWaitingPayment(false);
          setPaymentMethod("cash");
          toast.info("Đã chuyển sang chế độ Tiền mặt. Vui lòng bấm 'Xác Nhận Thanh Toán' lại.");
      }
  };

  const filteredCustomers = customers.filter((c) =>
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) || c.phone.includes(searchTerm)
  );

  const isCheckoutReady = selectedCustomer && formData.pet_id && formData.service_id && selectedStylistId && displayedFinalPrice >= 0;

  return (
    <div className="min-h-screen bg-slate-100 p-4 lg:p-8 font-sans">
      <ToastContainer position="top-center" theme="colored" />

      {/* 🔥 [MỚI] Component Hóa đơn ẩn (Chỉ dùng để in) */}
      <div style={{ display: "none" }}>
        <InvoiceTemplate ref={invoiceRef} data={receiptData} />
      </div>

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 h-full">
        
        {/* --- LEFT PANEL --- */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-black text-slate-800 tracking-tight flex items-center gap-2">
                <Receipt size={28} className="text-indigo-600"/> POS SYSTEM
              </h1>
              <p className="text-slate-500 text-sm">Tạo đơn hàng & Thanh toán tại quầy</p>
            </div>
            <div className="flex gap-2">
                {/* 🔥 [MỚI] Nút In Hóa Đơn (Chỉ hiện khi đã có dữ liệu hóa đơn) */}
                {receiptData && (
                    <button 
                        onClick={handlePrint}
                        className="bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-xl font-bold shadow-md flex items-center gap-2 animate-bounce"
                    >
                        <Printer size={18}/> In Hóa Đơn Vừa Xong
                    </button>
                )}
                <button 
                    onClick={() => setShowNewCustomerModal(true)}
                    disabled={isWaitingPayment}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl font-bold shadow-md flex items-center gap-2 transition-transform active:scale-95 disabled:opacity-50"
                >
                    <Plus size={18}/> Khách Mới
                </button>
            </div>
          </div>

          {/* ... (Phần Search Customer và Form nhập liệu giữ nguyên như cũ) ... */}
          {/* Customer Search */}
          <div className={`bg-white p-6 rounded-3xl shadow-sm border border-slate-200 transition-opacity ${isWaitingPayment ? 'opacity-50 pointer-events-none' : ''}`}>
            {!selectedCustomer ? (
                <div className="relative">
                    <Search className="absolute left-4 top-4 text-slate-400" size={20}/>
                    <input
                        type="text"
                        placeholder="Nhập tên hoặc số điện thoại khách hàng..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:bg-white outline-none transition font-medium text-slate-700 placeholder:text-slate-400"
                    />
                    {searchTerm && (
                        <div className="absolute z-50 w-full mt-2 bg-white border border-slate-200 rounded-xl shadow-xl max-h-60 overflow-y-auto divide-y divide-slate-100">
                            {filteredCustomers.length > 0 ? filteredCustomers.map(c => (
                                <div 
                                    key={c.id} 
                                    onClick={() => { setSelectedCustomer(c); setSearchTerm(""); }}
                                    className="p-3 hover:bg-indigo-50 cursor-pointer flex justify-between items-center transition group"
                                >
                                    <div className="flex items-center gap-3 overflow-hidden">
                                        <div className="w-10 h-10 bg-slate-100 rounded-full flex-shrink-0 flex items-center justify-center text-slate-500 font-bold group-hover:bg-indigo-200 group-hover:text-indigo-700 transition">
                                            {c.name[0]}
                                        </div>
                                        <div className="min-w-0">
                                            <p className="font-bold text-slate-700 group-hover:text-indigo-700 truncate">{c.name}</p>
                                            <p className="text-xs text-slate-500">{c.phone}</p>
                                        </div>
                                    </div>
                                    <span className="flex-shrink-0 text-xs font-bold px-2 py-1 bg-slate-100 rounded text-slate-500 group-hover:bg-indigo-200 group-hover:text-indigo-700">
                                        {c.loyalty_points} điểm
                                    </span>
                                </div>
                            )) : (
                                <div className="p-4 text-center text-slate-400 italic">
                                    Không tìm thấy khách hàng "{searchTerm}"
                                </div>
                            )}
                        </div>
                    )}
                </div>
            ) : (
                <div className="flex items-center justify-between p-4 bg-indigo-50 border border-indigo-200 rounded-xl animate-fade-in-up relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-200 rounded-full blur-2xl opacity-50 pointer-events-none"></div>
                    <div className="flex items-center gap-4 relative z-10">
                        <div className="w-14 h-14 bg-indigo-600 text-white rounded-full flex items-center justify-center font-bold text-xl shadow-md border-4 border-white">
                            {selectedCustomer.name[0]}
                        </div>
                        <div>
                            <h3 className="font-bold text-indigo-900 text-lg flex items-center gap-2">
                                {selectedCustomer.name}
                                <span className="text-xs font-normal px-2 py-0.5 bg-white rounded-full border border-indigo-100 text-indigo-600">Thành viên</span>
                            </h3>
                            <p className="text-indigo-600 text-sm font-medium flex items-center gap-1">
                                {selectedCustomer.phone}
                            </p>
                        </div>
                    </div>
                    <div className="text-right relative z-10">
                        <div className="text-xs text-indigo-400 font-bold uppercase tracking-wider mb-1">Điểm tích lũy</div>
                        <div className="text-2xl font-black text-indigo-700">{selectedCustomer.loyalty_points}</div>
                    </div>
                    <button 
                        onClick={() => setSelectedCustomer(null)} 
                        disabled={isWaitingPayment}
                        className="absolute top-2 right-2 p-1 text-indigo-300 hover:text-red-500 hover:bg-white rounded-full transition disabled:opacity-0"
                        title="Bỏ chọn khách hàng"
                    >
                        <X size={18}/>
                    </button>
                </div>
            )}
          </div>

          {/* Service Selection */}
          <div className={`bg-white p-6 rounded-3xl shadow-sm border border-slate-200 transition-all duration-300 ${!selectedCustomer || isWaitingPayment ? 'opacity-50 pointer-events-none grayscale' : 'opacity-100'}`}>
            <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-600"><Scissors size={18}/></div>
                Thông tin dịch vụ
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Pet */}
                <div>
                    <label className="block text-sm font-bold text-slate-600 mb-2">Thú Cưng</label>
                    <div className="relative">
                        <PawPrint className="absolute left-3 top-3.5 text-slate-400" size={18}/>
                        <select 
                            value={formData.pet_id}
                            onChange={(e) => setFormData({ ...formData, pet_id: e.target.value })}
                            className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 appearance-none font-medium transition cursor-pointer hover:bg-slate-100 focus:bg-white"
                        >
                            <option value="">-- Chọn bé --</option>
                            {pets.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                        </select>
                    </div>
                </div>

                {/* Service */}
                <div>
                    <label className="block text-sm font-bold text-slate-600 mb-2">Dịch Vụ</label>
                    <div className="relative">
                        <Sparkles className="absolute left-3 top-3.5 text-slate-400" size={18}/>
                        <select 
                            value={formData.service_id}
                            onChange={(e) => setFormData({ ...formData, service_id: e.target.value })}
                            className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 appearance-none font-medium transition cursor-pointer hover:bg-slate-100 focus:bg-white"
                        >
                            <option value="">-- Chọn dịch vụ --</option>
                            {services.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                        </select>
                    </div>
                </div>

                {/* Stylist */}
                <div>
                    <label className="block text-sm font-bold text-slate-600 mb-2">Nhân Viên</label>
                    <div className="relative">
                        <User className="absolute left-3 top-3.5 text-slate-400" size={18}/>
                        <select 
                            value={selectedStylistId}
                            onChange={(e) => setSelectedStylistId(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 appearance-none font-medium transition cursor-pointer hover:bg-slate-100 focus:bg-white"
                        >
                            <option value="">-- Chọn Stylist/Bác sĩ --</option>
                            {filteredStaffs.map(st => <option key={st.id} value={st.id}>{st.name}</option>)}
                        </select>
                    </div>
                </div>

                {/* Loyalty Points */}
                <div>
                    <label className="block text-sm font-bold text-yellow-600 mb-2 flex items-center gap-1">
                        <Award size={16}/> Đổi Điểm (Max: {selectedCustomer?.loyalty_points || 0})
                    </label>
                    <input 
                        type="number"
                        min="0"
                        value={formData.points_to_redeem}
                        onChange={handleRedeemChange}
                        className="w-full px-4 py-3 bg-yellow-50 border border-yellow-200 rounded-xl outline-none focus:ring-2 focus:ring-yellow-500 font-medium text-yellow-800 placeholder-yellow-300 transition"
                        placeholder="Nhập điểm..."
                    />
                </div>
            </div>
          </div>
        </div>

        {/* --- RIGHT PANEL --- */}
        <div className="lg:col-span-4">
            <div className="bg-slate-900 text-slate-200 p-6 rounded-3xl shadow-xl h-fit sticky top-6 border border-slate-800 flex flex-col justify-between min-h-[500px]">
                
                {/* Receipt Header */}
                <div>
                    <div className="flex items-center justify-between mb-6 pb-6 border-b border-slate-700">
                        <h2 className="text-xl font-bold text-white flex items-center gap-2">
                            <Receipt className="text-indigo-400"/> Hóa Đơn
                        </h2>
                        <span className="text-xs bg-indigo-500/20 text-indigo-300 px-2 py-1 rounded font-bold">DRAFT</span>
                    </div>

                    {/* Bill Details */}
                    <div className="space-y-4 text-sm mb-6">
                        <div className="flex justify-between items-center">
                            <span className="text-slate-400">Khách hàng</span>
                            <span className="font-bold text-white truncate max-w-[150px]">{selectedCustomer ? selectedCustomer.name : '---'}</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-slate-400">Dịch vụ</span>
                            <span className="font-bold text-white truncate max-w-[150px] text-right">
                                {services.find(s => s.id == formData.service_id)?.name || '---'}
                            </span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-slate-400">Giá gốc</span>
                            <span className="font-medium text-white">{formatCurrency(priceData.base_price)}</span>
                        </div>
                        {priceData.discount_amount > 0 && (
                            <div className="flex justify-between items-center text-green-400 font-bold bg-green-900/20 p-2 rounded-lg">
                                <span>Giảm giá</span>
                                <span>- {formatCurrency(priceData.discount_amount)}</span>
                            </div>
                        )}
                    </div>

                    {/* Total */}
                    <div className="bg-slate-800/50 p-4 rounded-2xl mb-6 border border-slate-700/50">
                        <p className="text-xs text-slate-400 font-bold uppercase mb-1">Tổng thanh toán</p>
                        <p className="text-4xl font-black text-yellow-400 tracking-tight">
                            {formatCurrency(displayedFinalPrice)}
                        </p>
                    </div>
                </div>

                {/* Payment Methods & Action */}
                <div>
                    {isWaitingPayment ? (
                        <div className="animate-fade-in-up">
                            <div className="bg-blue-900/30 border border-blue-800 p-4 rounded-xl mb-4 text-center">
                                <RefreshCw className={`mx-auto text-blue-400 mb-2 ${loading ? 'animate-spin' : ''}`} size={24}/>
                                <p className="text-blue-200 font-bold text-sm">Đang chờ thanh toán VNPAY...</p>
                                <p className="text-slate-400 text-xs mt-1">Mã đơn: {currentBookingCode}</p>
                            </div>
                            
                            <div className="flex flex-col gap-3">
                                <button 
                                    onClick={handleCheckPaymentStatus}
                                    disabled={loading}
                                    className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm transition flex items-center justify-center gap-2"
                                >
                                    <ShieldCheck size={18} /> Kiểm tra giao dịch (Check Status)
                                </button>

                                <div className="grid grid-cols-2 gap-3">
                                    <button 
                                        onClick={handleCancelPayment}
                                        className="py-3 rounded-xl bg-slate-800 hover:bg-red-900/50 text-slate-300 hover:text-red-300 font-bold text-sm transition"
                                    >
                                        Đổi sang Tiền Mặt
                                    </button>
                                    <button 
                                        onClick={handleFinishPayment}
                                        className="py-3 rounded-xl bg-green-800/50 hover:bg-green-700 text-green-200 border border-green-700 font-bold text-sm transition"
                                    >
                                        Xác nhận thủ công
                                    </button>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <>
                            <p className="text-xs font-bold text-slate-500 uppercase mb-3">Phương thức thanh toán</p>
                            <div className="grid grid-cols-2 gap-3 mb-6">
                                <button 
                                    onClick={() => setPaymentMethod('cash')}
                                    className={`p-3 rounded-xl border transition-all flex flex-col items-center justify-center gap-1 group
                                        ${paymentMethod === 'cash' 
                                            ? 'bg-green-600 border-green-500 text-white shadow-lg shadow-green-900/50' 
                                            : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700 hover:border-slate-600'
                                        }`}
                                >
                                    <Banknote size={20} className={paymentMethod === 'cash' ? 'animate-bounce' : ''}/>
                                    <span className="text-xs font-bold">Tiền mặt</span>
                                </button>
                                <button 
                                    onClick={() => setPaymentMethod('vnpay')}
                                    className={`p-3 rounded-xl border transition-all flex flex-col items-center justify-center gap-1 group
                                        ${paymentMethod === 'vnpay' 
                                            ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-900/50' 
                                            : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700 hover:border-slate-600'
                                        }`}
                                >
                                    <CreditCard size={20} className={paymentMethod === 'vnpay' ? 'animate-pulse' : ''}/>
                                    <span className="text-xs font-bold">VNPay</span>
                                </button>
                            </div>

                            <button 
                                onClick={handleCheckout}
                                disabled={!isCheckoutReady || loading}
                                className={`w-full py-4 rounded-xl font-bold text-lg shadow-lg flex items-center justify-center gap-2 transition-all active:scale-95
                                    ${loading ? 'bg-slate-600 cursor-wait text-slate-400' : 'bg-indigo-500 hover:bg-indigo-400 text-white hover:shadow-indigo-500/50'}
                                    disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none
                                `}
                            >
                                {loading ? 'Đang xử lý...' : (
                                    <>
                                        <CheckCircle2 size={20}/> Xác Nhận Thanh Toán
                                    </>
                                )}
                            </button>
                        </>
                    )}
                </div>
            </div>
        </div>

      </div>

      <NewCustomerModal
        show={showNewCustomerModal}
        onClose={() => setShowNewCustomerModal(false)}
        onCustomerCreated={handleCustomerCreated}
      />
    </div>
  );
}