import { useEffect, useState, useMemo } from "react";
import axiosClient from "../../api/axiosClient.js";
import {
    Play,
    Loader2,
    ArrowLeft,
    ArrowRight,
    CheckCircle,
    Stethoscope,
    CalendarCheck,
    Scissors,
    Clock, 
    UserCheck
} from "lucide-react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import StaffAttendance from "../../components/StaffAttendance.jsx";
import moment from "moment";
import { useNavigate } from "react-router-dom";

// ---------- Giờ cho timeline ----------
const getTimelineHours = () => {
    const arr = [];
    for (let i = 8; i <= 21; i++) {
        arr.push(i.toString().padStart(2, "0") + ":00");
    }
    return arr;
};

// ---------- Tên thứ ----------
const VN_DAYS = ["Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];

// Map tên hiển thị
const STATUS_DISPLAY_MAP = {
    pending: "Chờ chấp nhận",
    confirmed: "Đã Xác nhận",
    booked: "Đã Đặt lịch",
    check_in: "Đã Check-in",
    waiting_for_vet: "Chờ Bác sĩ",
    vet_prescribed: "Đã Kê đơn",
    examining: "Đang Khám",
    processing: "Đang Tắm Gội",
    drying: "Đang Sấy Khô",
    finishing: "Đang Tạo Kiểu",
    cancelled: "Đã Hủy",
    no_show: "Vắng Mặt",
    finished: "Hoàn thành",
    completed: "Đã Thanh toán",
};

export default function StaffTasks() {
    const navigate = useNavigate();

    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);

    const [weekStart, setWeekStart] = useState(moment().startOf("week").add(1, "day"));
    const [weekEnd, setWeekEnd] = useState(moment().startOf("week").add(7, "day"));

    const weekDays = useMemo(() => {
        const arr = [];
        for (let i = 0; i < 7; i++) {
            arr.push(moment(weekStart).clone().add(i, "day"));
        }
        return arr;
    }, [weekStart]);

    const groupedTasks = useMemo(() => {
        const map = {};
        if (!Array.isArray(tasks)) return map;

        tasks.forEach((t) => {
            const d = moment(t.booking_time).format("YYYY-MM-DD");
            const h = moment(t.booking_time).format("HH:00");

            if (!map[d]) map[d] = {};
            if (!map[d][h]) map[d][h] = [];

            map[d][h].push(t);
        });
        return map;
    }, [tasks]);

    const fetchTasks = async () => {
        setLoading(true);
        try {
            const start = weekStart.format("YYYY-MM-DD");
            const end = weekEnd.format("YYYY-MM-DD");
            const { data } = await axiosClient.get(`/staff/tasks?start=${start}&end=${end}`);
            setTasks(data || []);
        } catch (e) {
            console.error(e);
            toast.error("Không thể tải lịch tuần!");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTasks();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [weekStart]);

    const changeWeek = (n) => {
        const newStart = moment(weekStart).add(7 * n, "day");
        const newEnd = moment(newStart).add(6, "day");
        setWeekStart(newStart);
        setWeekEnd(newEnd);
    };

    const handlePickDate = (d) => {
        const start = moment(d).startOf("week").add(1, "day");
        const end = moment(start).add(6, "day");
        setWeekStart(start);
        setWeekEnd(end);
    };

    const renderActionButton = (task) => {
        const status = task.status;
        const needsVetExam = task.service?.type === 'vet_exam';

        // 1. Nhóm chưa đến: Hiện "Sắp tới" (Màu xám)
        if (['pending', 'confirmed', 'booked'].includes(status)) {
            const targetRoute = needsVetExam ? `/vet-exam/${task.id}` : `/staff-task/${task.id}`;
            return (
                <button
                    onClick={() => navigate(targetRoute)}
                    className="bg-gray-100 text-gray-500 border border-gray-200 hover:bg-gray-200 w-full px-3 py-1 rounded-lg text-sm font-bold flex gap-1 items-center justify-center transition"
                >
                    <Clock size={14} /> Sắp tới
                </button>
            );
        }

        // 2. Nhóm Đang làm hoặc Cần làm ngay -> Nút màu nổi
        let targetRoute = `/staff-task/${task.id}`;
        let buttonLabel = 'Xem & Cập nhật';
        let buttonIcon = Play;
        let buttonColor = 'bg-indigo-600 hover:bg-indigo-700';

        if (needsVetExam) {
            targetRoute = `/vet-exam/${task.id}`;
            if (status === 'waiting_for_vet' || status === 'check_in') {
                buttonIcon = Stethoscope;
                buttonLabel = 'KHÁM NGAY';
                buttonColor = 'bg-purple-600 hover:bg-purple-700 animate-pulse';
            } else if (status === 'examining') {
                buttonIcon = Stethoscope;
                buttonLabel = 'Đang Khám';
                buttonColor = 'bg-orange-500 hover:bg-orange-600';
            } else if (status === 'vet_prescribed') {
                buttonIcon = CheckCircle;
                buttonLabel = 'Đã Kê đơn';
                buttonColor = 'bg-green-600 hover:bg-green-700';
            }
        } else {
            // Dành cho Staff (Spa)
            if (status === 'check_in') {
                buttonIcon = Play;
                buttonLabel = 'Bắt đầu làm';
                buttonColor = 'bg-blue-600 hover:bg-blue-700 animate-pulse';
            } else if (['processing', 'drying', 'finishing'].includes(status)) {
                let label = "Đang làm";
                if (status === 'drying') label = "Đang Sấy";
                if (status === 'finishing') label = "Đang Cắt Tỉa";
                buttonLabel = label;
                buttonIcon = Loader2;
                buttonColor = 'bg-blue-500 hover:bg-blue-600';
            }
        }

        // 3. Nhóm Đã xong / Hủy -> Chỉ hiện text
        if (['finished', 'completed', 'cancelled', 'no_show'].includes(status)) {
            const statusName = STATUS_DISPLAY_MAP[status] || 'Đã xong';
            return (
                <div className="text-sm text-gray-500 italic flex gap-1 items-center justify-center pt-1 mt-1">
                    <CheckCircle size={14} /> {statusName}
                </div>
            );
        }

        return (
            <button
                onClick={() => navigate(targetRoute)}
                className={`${buttonColor} text-white px-3 py-1 rounded-lg text-sm font-semibold flex gap-1 items-center transition w-full justify-center shadow-sm`}
            >
                {buttonIcon === Stethoscope && <Stethoscope size={14} />}
                {buttonIcon === Play && <Play size={14} />}
                {buttonIcon === CheckCircle && <CheckCircle size={14} />}
                {buttonIcon === CalendarCheck && <CalendarCheck size={14} />}
                {buttonIcon === Loader2 && <Loader2 size={14} className="animate-spin"/>}
                {buttonLabel}
            </button>
        );
    };

    return (
        <div className="p-5">
            <ToastContainer />
            <StaffAttendance />

            {/* TIÊU ĐỀ CHO LỊCH CÁ NHÂN */}
            <div className="flex items-center justify-between mt-5 mb-4">
                <h1 className="text-2xl font-bold text-indigo-600">Lịch làm việc Cá nhân</h1>
                <div className="flex items-center gap-2">
                    <button onClick={() => changeWeek(-1)} className="p-2 bg-gray-200 rounded-lg hover:bg-gray-300">
                        <ArrowLeft />
                    </button>
                    <div className="font-semibold">
                        {weekStart.format("DD/MM")} - {weekEnd.format("DD/MM")}
                    </div>
                    <button onClick={() => changeWeek(1)} className="p-2 bg-gray-200 rounded-lg hover:bg-gray-300">
                        <ArrowRight />
                    </button>
                    <input type="date" className="border rounded-lg px-3 py-1 ml-3" onChange={(e) => handlePickDate(e.target.value)} />
                </div>
            </div>

            {loading ? (
                <div className="text-center py-10">
                    <Loader2 className="animate-spin mx-auto text-gray-500" size={32} />
                </div>
            ) : (
                <div className="overflow-auto border rounded-xl bg-white shadow-sm">
                    {/* Header ngày */}
                    <div className="grid grid-cols-8 border-b bg-gray-50 sticky top-0 z-10">
                        <div className="p-3 font-bold border-r">Giờ</div>
                        {weekDays.map((d, idx) => (
                            <div key={idx} className="p-3 text-center font-semibold text-gray-700 border-r last:border-r-0">
                                {VN_DAYS[d.day()]}
                                <div className="text-indigo-600 text-sm">{d.format("DD/MM")}</div>
                            </div>
                        ))}
                    </div>

                    {/* Nội dung */}
                    {getTimelineHours().map((hour) => (
                        <div key={hour} className="grid grid-cols-8 border-b min-h-[120px]">
                            {/* Cột giờ */}
                            <div className="p-3 font-bold text-gray-700 border-r bg-gray-50/50 flex items-center justify-center">
                                {hour}
                            </div>

                            {/* 7 cột ngày */}
                            {weekDays.map((dayObj, idx) => {
                                const dateStr = dayObj.format("YYYY-MM-DD");
                                const list = groupedTasks[dateStr]?.[hour] || [];

                                return (
                                    <div key={idx} className="p-2 border-r last:border-r-0 relative">
                                        {list.length === 0 ? (
                                            <div className="absolute inset-2 border-2 border-dashed border-gray-100 rounded-lg flex items-center justify-center">
                                                <span className="text-xs text-gray-300">Trống</span>
                                            </div>
                                        ) : (
                                            <div className="space-y-2 relative z-0">
                                                {list.map((task) => {
                                                    const isFinished = ['finished', 'completed', 'cancelled', 'no_show'].includes(task.status);
                                                    const isVetProcessing = ['waiting_for_vet', 'examining', 'vet_prescribed'].includes(task.status);

                                                    let bgClass = "bg-indigo-50 border-indigo-200";
                                                    if (isVetProcessing) bgClass = "bg-purple-50 border-purple-200";
                                                    if (isFinished) bgClass = "bg-gray-100 border-gray-200 opacity-60 hover:opacity-100 transition-opacity";
                                                    if (['pending', 'confirmed', 'booked'].includes(task.status)) bgClass = "bg-yellow-50 border-yellow-200"; // Màu vàng cho chưa đến

                                                    let textClass = "text-indigo-700";
                                                    if (isVetProcessing) textClass = "text-purple-700";
                                                    if (isFinished) textClass = "text-gray-600";
                                                    if (['pending', 'confirmed', 'booked'].includes(task.status)) textClass = "text-yellow-700";

                                                    return (
                                                        <div
                                                            key={task.id}
                                                            className={`p-2 rounded-lg border shadow-sm ${bgClass}`}
                                                        >
                                                            <div className={`font-bold text-sm ${textClass}`}>
                                                                {task.pet?.name} <span className="text-xs font-normal text-gray-500">({task.pet?.weight}kg)</span>
                                                            </div>

                                                            <div className="text-xs text-gray-500 truncate mb-2" title={task.service?.name}>
                                                                {task.service?.name}
                                                            </div>

                                                            {/* Nút hành động */}
                                                            <div>
                                                                {renderActionButton(task)}
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}