import { useState } from "react";
import { auth } from "./firebase";
import { signInWithEmailAndPassword } from "firebase/auth";
import { useNavigate } from "react-router-dom";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      await signInWithEmailAndPassword(auth, email, password);
      navigate("/admin/dashboard"); // ล็อกอินผ่าน ให้ไปหน้า Dashboard
    } catch (error) {
      alert("รหัสผ่านไม่ถูกต้อง! หรือไม่มีสิทธิ์เข้าถึง");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded-xl shadow-lg w-96">
        <h2 className="text-2xl font-bold text-center mb-6 text-blue-600">Admin Login</h2>
        <form onSubmit={handleLogin} className="flex flex-col gap-4">
          <input 
            type="email" placeholder="Email" required
            className="border p-2 rounded focus:outline-blue-500"
            onChange={(e) => setEmail(e.target.value)}
          />
          <input 
            type="password" placeholder="Password" required
            className="border p-2 rounded focus:outline-blue-500"
            onChange={(e) => setPassword(e.target.value)}
          />
          <button type="submit" className="bg-blue-600 text-white font-bold py-2 rounded hover:bg-blue-700">
            เข้าสู่ระบบ
          </button>
        </form>
      </div>
    </div>
  );
}