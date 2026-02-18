// src/App.jsx
import { useState, useEffect } from "react";
import { auth, db, googleProvider } from "./firebase";
import { signInWithPopup, signOut, onAuthStateChanged } from "firebase/auth";
import { collection, doc, setDoc, updateDoc, deleteDoc, onSnapshot, getDoc } from "firebase/firestore";
// 👇 เพิ่มบรรทัดนี้เข้าไปครับ เพื่อให้เว็บเปลี่ยนหน้าได้แบบนุ่มนวล
import { Link } from "react-router-dom";
export default function Shop() {
  const [user, setUser] = useState(null);
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // ดึงสินค้าจากฐานข้อมูล Firebase ของเราเอง (Real-time)
  useEffect(() => {
    // อ้างอิงไปที่ตาราง "products" ในฐานข้อมูล
    const productsRef = collection(db, "products");
    
    // onSnapshot จะดึงข้อมูลมาแสดง และอัปเดตอัตโนมัติเมื่อมีการเปลี่ยนแปลง
    const unsubscribe = onSnapshot(productsRef, (snapshot) => {
      const realProducts = snapshot.docs.map(doc => ({
        id: doc.id, // ใช้ ID จริงจาก Firebase
        ...doc.data()
      }));
      setProducts(realProducts); // อัปเดตสินค้าขึ้นหน้าเว็บ
    });

    return () => unsubscribe();
  }, []);
  // 2. ตรวจสอบว่าใคร Login อยู่ (ถ้า Login ให้ไปดึงตะกร้าของคนนั้นมา)
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        // อ้างอิงไปที่ตะกร้าของ user คนนี้ (ตะกร้าใครตะกร้ามัน!)
        const cartRef = collection(db, "users", currentUser.uid, "cart");
        onSnapshot(cartRef, (snapshot) => {
          setCart(snapshot.docs.map(doc => ({ id: parseInt(doc.id), ...doc.data() })));
        });
      } else {
        setCart([]); // ถ้าไม่ได้ Login ให้ตะกร้าว่าง
      }
    });
    return () => unsubscribe();
  }, []);

  // 3. ฟังก์ชันระบบต่างๆ
  const login = () => signInWithPopup(auth, googleProvider);
  const logout = () => { signOut(auth); setIsCartOpen(false); };

  const addToCart = async (product) => {
    if (!user) return alert("กรุณา Login ด้วย Google ก่อนซื้อสินค้าครับ!");
    
    const itemRef = doc(db, "users", user.uid, "cart", product.id.toString());
    const itemSnap = await getDoc(itemRef);

    if (itemSnap.exists()) {
      await updateDoc(itemRef, { quantity: itemSnap.data().quantity + 1 });
    } else {
      await setDoc(itemRef, { title: product.title, price: product.price, image: product.image, quantity: 1 });
    }
    setIsCartOpen(true);
  };

  const removeFromCart = async (id) => {
    await deleteDoc(doc(db, "users", user.uid, "cart", id.toString()));
  };

  return (
    <div className="min-h-screen text-gray-800">
      
      {/* --- แถบเมนูด้านบน (Navbar) --- */}
      <nav className="sticky top-0 z-50 bg-white shadow-md">
        <div className="container mx-auto px-4 py-3 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-blue-600">🛒 TudyaiShop</h1>
          
          <div className="flex items-center gap-4">
            {user ? (
              <div className="flex items-center gap-3">
                <img src={user.photoURL} alt="profile" className="w-8 h-8 rounded-full border border-gray-300" />
                <span className="hidden md:inline text-sm font-medium">{user.displayName}</span>
                <button onClick={logout} className="text-sm text-red-500 hover:underline">ออกจากระบบ</button>
                   {/* 👇👇 ปุ่มระบบหลังบ้าน (ตกแต่งใหม่) 👇👇 */}
            <Link 
              to="/admin" 
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-lg text-sm font-bold shadow-sm border border-slate-200 transition-all flex items-center gap-2"
            >
              ⚙️ admin
            </Link>
            {/* 👆👆 ------------------------ 👆👆 */}
              </div>
            ) : (
              <button onClick={login} className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-bold shadow hover:bg-blue-700 transition">
                Login with Google
              </button>
            )}

            <button onClick={() => setIsCartOpen(true)} className="relative bg-orange-500 text-white px-4 py-2 rounded-lg text-sm font-bold shadow hover:bg-orange-600 transition">
              ตะกร้า
              {cart.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-600 text-white text-xs w-5 h-5 flex items-center justify-center rounded-full">
                  {cart.reduce((sum, item) => sum + item.quantity, 0)}
                </span>
              )}
            </button>
          </div>
        </div>
      </nav>

      {/* --- รายการสินค้า (Grid) --- */}
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.map((p) => (
            <div key={p.id} className="bg-white p-5 rounded-2xl shadow-sm hover:shadow-lg transition flex flex-col justify-between border border-gray-100">
              <img src={p.image} alt={p.title} className="h-40 w-full object-contain mb-4" />
              <div>
                <h3 className="text-sm font-semibold text-gray-700 line-clamp-2">{p.title}</h3>
                <p className="text-lg font-bold text-blue-600 mt-2">${p.price}</p>
              </div>
              <button onClick={() => addToCart(p)} className="mt-4 w-full bg-blue-50 text-blue-600 border border-blue-200 py-2 rounded-lg font-bold hover:bg-blue-600 hover:text-white transition">
                เพิ่มลงตะกร้า
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* --- หน้าต่างตะกร้าสินค้า (Modal) --- */}
      {isCartOpen && (
        <div className="fixed inset-0 bg-black/50 z-[100] flex justify-center items-center backdrop-blur-sm p-4">
          <div className="bg-white w-full max-w-md rounded-2xl p-6 shadow-2xl relative max-h-[80vh] flex flex-col">
            <button onClick={() => setIsCartOpen(false)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-800 text-2xl">✕</button>
            <h2 className="text-xl font-bold mb-4 border-b pb-2">🛒 ตะกร้าของคุณ</h2>
            
            <div className="overflow-y-auto flex-1 pr-2">
              {cart.length === 0 ? (
                <p className="text-center text-gray-500 py-10">ยังไม่มีสินค้าในตะกร้า</p>
              ) : (
                cart.map((item) => (
                  <div key={item.id} className="flex justify-between items-center py-3 border-b border-gray-100">
                    <div className="flex items-center gap-3">
                      <img src={item.image} className="w-12 h-12 object-contain" />
                      <div>
                        <p className="text-sm font-medium w-40 truncate">{item.title}</p>
                        <p className="text-xs text-gray-500">${item.price} x <span className="font-bold text-black">{item.quantity}</span></p>
                      </div>
                    </div>
                    <button onClick={() => removeFromCart(item.id)} className="text-red-500 text-sm hover:underline">ลบ</button>
                  </div>
                ))
              )}
            </div>

            <div className="mt-4 pt-4 border-t border-gray-200">
              <div className="flex justify-between items-center text-lg font-bold">
                <span>ยอดรวม:</span>
                <span className="text-blue-600">${cart.reduce((sum, item) => sum + (item.price * item.quantity), 0).toFixed(2)}</span>
              </div>
              <button className="w-full mt-4 bg-green-500 text-white py-3 rounded-xl font-bold hover:bg-green-600 transition shadow-lg">
                ชำระเงิน
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}