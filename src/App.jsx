import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "./firebase";

// นำเข้าหน้าต่างๆ ที่เราสร้างไว้
import Shop1 from "./Shop1"; 
import AdminLogin from "./AdminLogin";
import AdminDashboard from "./AdminDashboard";

// 🛡️ คอมโพเนนต์ป้องกันเส้นทาง (Route Guard)
const ProtectedRoute = ({ children }) => {
  const [user, setUser] = useState("loading"); // สถานะกำลังโหลดเช็คข้อมูล

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  if (user === "loading") return <div className="p-10 text-center">กำลังตรวจสอบสิทธิ์...</div>;
  if (!user) return <Navigate to="/admin" />; // ถ้าไม่ได้ล็อกอิน ดีดกลับไปหน้า Login
  
  return children; // ถ้าล็อกอินแล้ว อนุญาตให้เข้าได้
};

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* เส้นทางหน้าร้านค้าปกติ (ใครก็เข้าได้) */}
        <Route path="/" element={<Shop1 />} />

        {/* เส้นทางหน้า Login Admin */}
        <Route path="/admin" element={<AdminLogin />} />

        {/* 🛡️ เส้นทาง Dashboard (ต้อง Login เท่านั้น) */}
        <Route 
          path="/admin/dashboard" 
          element={
            <ProtectedRoute>
              <AdminDashboard />
            </ProtectedRoute>
          } 
        />
      </Routes>
    </BrowserRouter>
  );
}