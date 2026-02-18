import { useState, useEffect } from "react";
import { db, auth } from "./firebase";
import { collection, addDoc, getDocs, deleteDoc, doc, updateDoc } from "firebase/firestore";
import { signOut } from "firebase/auth";
import { useNavigate } from "react-router-dom";

export default function AdminDashboard() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({ title: "", price: "", image: "" });
  const [editingId, setEditingId] = useState(null);
  const navigate = useNavigate();

  const productsRef = collection(db, "products");

  // R: Read (ดึงข้อมูลสินค้า)
  const fetchProducts = async () => {
    const data = await getDocs(productsRef);
    setProducts(data.docs.map((doc) => ({ ...doc.data(), id: doc.id })));
  };

  useEffect(() => { fetchProducts(); }, []);

  // C & U: Create & Update (เพิ่มและแก้ไขสินค้า)
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (editingId) {
      // โหมดแก้ไข
      const productDoc = doc(db, "products", editingId);
      await updateDoc(productDoc, form);
      setEditingId(null);
    } else {
      // โหมดเพิ่มใหม่
      await addDoc(productsRef, form);
    }
    setForm({ title: "", price: "", image: "" }); // ล้างฟอร์ม
    fetchProducts(); // โหลดข้อมูลใหม่
  };

  // D: Delete (ลบสินค้า)
  const handleDelete = async (id) => {
    if (window.confirm("คุณแน่ใจหรือไม่ที่จะลบสินค้านี้?")) {
      const productDoc = doc(db, "products", id);
      await deleteDoc(productDoc);
      fetchProducts();
    }
  };

  const handleEdit = (product) => {
    setForm({ title: product.title, price: product.price, image: product.image });
    setEditingId(product.id);
  };

  const handleLogout = () => {
    signOut(auth);
    navigate("/admin");
  };

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">⚙️ Admin Dashboard</h1>
        <button onClick={handleLogout} className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600">ออกจากระบบ</button>
      </div>

      {/* ฟอร์มเพิ่ม/แก้ไขสินค้า */}
      <div className="bg-white p-6 rounded-xl shadow-sm mb-8 border">
        <h2 className="text-xl font-bold mb-4">{editingId ? "✏️ แก้ไขสินค้า" : "➕ เพิ่มสินค้าใหม่"}</h2>
        <form onSubmit={handleSubmit} className="flex gap-4 items-end">
          <div className="flex-1">
            <label className="text-sm font-bold text-gray-600">ชื่อสินค้า</label>
            <input type="text" value={form.title} onChange={(e) => setForm({...form, title: e.target.value})} required className="w-full border p-2 rounded mt-1" />
          </div>
          <div className="w-32">
            <label className="text-sm font-bold text-gray-600">ราคา ($)</label>
            <input type="number" value={form.price} onChange={(e) => setForm({...form, price: e.target.value})} required className="w-full border p-2 rounded mt-1" />
          </div>
          <div className="flex-1">
            <label className="text-sm font-bold text-gray-600">URL รูปภาพ</label>
            <input type="text" value={form.image} onChange={(e) => setForm({...form, image: e.target.value})} required className="w-full border p-2 rounded mt-1" />
          </div>
          <button type="submit" className={`px-6 py-2 rounded text-white font-bold ${editingId ? 'bg-orange-500 hover:bg-orange-600' : 'bg-green-500 hover:bg-green-600'}`}>
            {editingId ? "บันทึกการแก้ไข" : "เพิ่มสินค้า"}
          </button>
        </form>
      </div>

      {/* ตารางแสดงสินค้า */}
      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-100 text-gray-600">
            <tr>
              <th className="p-4">รูปภาพ</th>
              <th className="p-4">ชื่อสินค้า</th>
              <th className="p-4">ราคา</th>
              <th className="p-4 text-center">จัดการ</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id} className="border-b">
                <td className="p-4"><img src={product.image} className="w-12 h-12 object-contain" alt="product" /></td>
                <td className="p-4 font-medium">{product.title}</td>
                <td className="p-4 text-blue-600 font-bold">${product.price}</td>
                <td className="p-4 text-center space-x-2">
                  <button onClick={() => handleEdit(product)} className="text-orange-500 hover:underline">แก้ไข</button>
                  <span className="text-gray-300">|</span>
                  <button onClick={() => handleDelete(product.id)} className="text-red-500 hover:underline">ลบ</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}