import { createBrowserRouter, Navigate } from "react-router-dom";
import Login from "./views/Login";
import Register from "./views/Register";
import ForgotPassword from './views/ForgotPassword'; 

// --- ADMIN COMPONENTS ---
import ServiceForm from "./views/admin/ServiceForm";
import Dashboard from "./views/admin/Dashboard";
import Bookings from "./views/admin/Bookings";
import StaffTasks from "./views/admin/StaffTasks.jsx";
import StaffTaskDetail from "./views/admin/StaffTaskDetail.jsx"; 
import VetExamDetail from "./views/admin/VetExamDetail.jsx"; 
import ReceptionTasks from "./components/ReceptionTasks.jsx"; 
import AdminServices from "./views/admin/Services";
import Reviews from "./views/admin/Reviews";
import PosSystem from "./views/admin/PosSystem"; 
import VipCustomers from "./views/admin/VipCustomers"; 
import VetSchedule from "./views/admin/VetSchedule";
import StaffRegisterSchedule from "./views/admin/StaffRegisterSchedule";
import ApproveSchedules from "./views/admin/ApproveSchedules";
import TodayStaffSchedule from "./views/admin/TodayStaffSchedule";
import AllStaffSchedules from "./views/admin/AllStaffSchedules";
import MasterCalendar from "./views/admin/MasterCalendar";
import PayrollReport from "./views/admin/PayrollReport";
import AttendanceHistory from "./views/admin/AttendanceHistory";
import TopStaffReport from "./views/admin/TopStaffReport";
import PetHealthManager from "./views/admin/PetHealthManager"; 
import AdminContacts from "./views/admin/AdminContacts"; 
import UserManagement from "./views/admin/UserManagement"; 
import EventManagement from "./views/admin/EventManagement";
import PostManager from "./views/admin/PostManager"; 

// --- CLIENT COMPONENTS ---
import Home from "./views/client/Home";
import BookingForm from "./views/client/BookingForm";
import MyHistory from "./views/client/MyHistory";
import Profile from "./views/client/Profile";
import ClientServices from "./views/client/Services";
import BookingDetail from "./views/client/BookingDetail";
import LoyaltyPoints from "./views/client/LoyaltyPoints"; 
import AllReviews from "./views/client/AllReviews"; 
import OurTeam from "./views/client/OurTeam"; 
import PetHealthPassport from "./views/client/PetHealthPassport"; 
import Contact from "./views/client/Contact"; 
import StaffDetail from "./views/client/StaffDetail"; 
import MyVouchers from "./views/client/MyVouchers"; 
import RewardStore from "./views/client/RewardStore";
import NotificationsPage from "./views/client/NotificationsPage"; 
import BlogList from "./views/client/BlogList";     
import BlogDetail from "./views/client/BlogDetail"; 

// --- LAYOUTS ---
import AdminLayout from "./components/AdminLayout";
import GuestLayout from "./components/GuestLayout";
import ClientLayout from "./components/ClientLayout";

const router = createBrowserRouter([
    // --- 1. GUEST ROUTES ---
    {
        element: <GuestLayout />,
        children: [
            { path: "login", element: <Login /> },
            { path: "register", element: <Register /> },
            { path: "forgot-password", element: <ForgotPassword /> },
        ],
    },

    // --- 2. CLIENT ROUTES ---
    {
        path: "/",
        element: <ClientLayout />,
        children: [
            { index: true, element: <Home /> },
            { path: "services", element: <ClientServices /> }, 
            { path: "our-team", element: <OurTeam /> },
            { path: "our-team/:id", element: <StaffDetail /> },
            { path: "contact", element: <Contact /> }, 
            { path: "booking", element: <BookingForm /> },
            { path: "my-history", element: <MyHistory /> },
            { path: "profile", element: <Profile /> },
            { path: "my-history/:id", element: <BookingDetail /> },
            { path: "reviews-all", element: <AllReviews /> },
            { path: "loyalty", element: <LoyaltyPoints /> },
            { path: "pets/:id/health", element: <PetHealthPassport /> }, 
            
            // 👇 Route Ví Voucher & Rewards
            { path: "my-vouchers", element: <MyVouchers /> }, 
            { path: "rewards", element: <RewardStore /> },
            
            // 👇 Route Xem tất cả thông báo
            { path: "notifications", element: <NotificationsPage /> }, 

            // 👇 [MỚI] Route Blog cho khách
            { path: "blog", element: <BlogList /> },
            { path: "blog/:id", element: <BlogDetail /> },
        ],
    },

    // --- 3. ADMIN/STAFF ROUTES ---
    {
        element: <AdminLayout />, 
        children: [
            { path: "admin", element: <Navigate to="/dashboard" /> }, 
            { path: "dashboard", element: <Dashboard /> }, 
            { path: "master-calendar", element: <MasterCalendar /> },
            { path: "all-staff-schedules", element: <AllStaffSchedules /> },
            { path: "bookings", element: <Bookings /> },
            { path: "bookings/:id", element: <BookingDetail /> }, 
            { path: "reception-tasks", element: <ReceptionTasks /> }, 
            { path: "reception/today-staff", element: <TodayStaffSchedule /> }, 
            { path: "staff-tasks", element: <StaffTasks /> },
            { path: "staff-task/:id", element: <StaffTaskDetail /> }, 
            { path: "staff/register-schedule", element: <StaffRegisterSchedule /> },
            { path: "vet-schedule", element: <VetSchedule /> },
            { path: "vet-exam/:id", element: <VetExamDetail /> }, 
            { path: "pos-system", element: <PosSystem /> },
            { path: "approve-schedules", element: <ApproveSchedules /> },
            { path: "manage-services", element: <AdminServices /> }, 
            { path: "admin/services/new", element: <ServiceForm key="service-create" /> },
            { path: "admin/services/:id", element: <ServiceForm key="service-edit" /> },            
            { path: "reviews", element: <Reviews /> },
            { path: "vip-customers", element: <VipCustomers /> },
            { path: "reports/payroll", element: <PayrollReport /> },
            { path: "reports/top-staff", element: <TopStaffReport /> },
            { path: "attendance/history", element: <AttendanceHistory /> },
            
            { path: "pet-health", element: <PetHealthManager /> },
            { path: "contacts", element: <AdminContacts /> }, 
            { path: "users", element: <UserManagement /> },
            
            //  quản lý Minigame (Sự kiện)
            { path: "marketing/events", element: <EventManagement /> },

            //  Route Quản lý Blog
            { path: "admin/posts", element: <PostManager /> },
        ],
    },
]);

export default router;