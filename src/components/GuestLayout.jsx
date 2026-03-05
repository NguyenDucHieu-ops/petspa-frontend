import { Navigate, Outlet } from "react-router-dom";
import { useStateContext } from "../context/ContextProvider";

export default function GuestLayout() {
  const { token, user } = useStateContext();


  if (token) {
    // Nếu là Admin/Nhân viên -> Vào Dashboard
    if (user?.role === "admin" || user?.role === "staff" || user?.role === "receptionist" || user?.role === "vet") {
      return <Navigate to="/dashboard" />;
    }
 
    return <Navigate to="/booking" />;
  }


  return (

    <div className="guest-layout-wrapper"> 
       <Outlet />
    </div>
  );
}