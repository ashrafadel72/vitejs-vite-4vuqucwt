import React, { useState } from 'react';

// الأصناف الأولية مع السعر/كجم
const initialItems = [
  { name: 'إندونيسي وسط فاتح', price: 325, stock: 30 },
  { name: 'إندونيسي وسط وسط', price: 325, stock: 10 },
  { name: 'فيتنامي فاتح', price: 390, stock: 15 },
  { name: 'أكس لارج فاتح', price: 335, stock: 5 },
  { name: 'هندي روبستا فاتح', price: 385, stock: 10 },
  { name: 'هندي روبستا وسط', price: 385, stock: 5 },
  { name: 'هندي أرابيكا وسط', price: 595, stock: 5 },
  { name: 'كولومبي وسط', price: 700, stock: 5 },
  { name: 'حبشي وسط', price: 360, stock: 5 },
  { name: 'برازيلي وسط', price: 385, stock: 5 },
  { name: 'إندونيسي غامق', price: 340, stock: 5 },
  { name: 'هندي روبستا غامق', price: 400, stock: 5 },
  { name: 'حبشي غامق', price: 400, stock: 5 },
  { name: 'برازيلي غامق', price: 375, stock: 5 },
];

// مكوّن رئيسي
export default function App() {
  const [items, setItems] = useState(initialItems);
  const [orders, setOrders] = useState([]);
  const [blend, setBlend] = useState([]);
  const [blendName, setBlendName] = useState('');
  const [blendKg, setBlendKg] = useState(0);

  // إضافة صنف جديد
  const addItem = () => {
    const name = prompt('اسم الصنف:');
    const price = Number(prompt('سعر الكيلو:'));
    if (name && price > 0) {
      setItems([...items, { name, price, stock: 0 }]);
    }
  };

  // إضافة طلب (كجم × صنف)
  const addOrder = (item, qty) => {
    if (!qty || qty <= 0) return;
    setOrders([...orders, { ...item, qty }]);
  };

  // حساب الإجمالي
  const total = orders.reduce((sum, o) => sum + o.price * o.qty, 0);

  // حفظ توليفة
  const saveBlend = () => {
    if (!blendName || blend.length === 0)
      return alert('ادخل اسم ونسب التوليفة');
    const sumPercent = blend.reduce((s, b) => s + b.percent, 0);
    if (sumPercent !== 100) return alert('مجموع النسب لازم = 100%');
    alert('تم حفظ التوليفة: ' + blendName);
  };

  // حساب مكونات التوليفة
  const calcBlend = () => {
    if (!blendKg || blendKg <= 0) return [];
    return blend.map((b) => {
      const kg = (blendKg * b.percent) / 100;
      return { ...b, kg, cost: kg * b.item.price };
    });
  };

  const blendResult = calcBlend();
  const blendTotal = blendResult.reduce((s, b) => s + b.cost, 0);

  // تصدير PDF
  const exportPDF = () => {
    const element = document.getElementById('invoice');
    if (window.html2pdf) {
      window.html2pdf().from(element).save('invoice.pdf');
    } else {
      window.print();
    }
  };

  return (
    <div style={{ padding: 20, direction: 'rtl', fontFamily: 'Tahoma' }}>
      <header style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <img src="/logo.png" alt="شعار" style={{ height: 50 }} />
        <h1 style={{ color: '#b8860b' }}>توليفات القهوة</h1>
      </header>

      <section style={{ marginTop: 20 }}>
        <h2>الأصناف</h2>
        <button onClick={addItem}>➕ إضافة صنف</button>
        <ul>
          {items.map((it, i) => (
            <li key={i}>
              {it.name} – {it.price} ج/كجم (مخزون {it.stock} كجم)
              <button
                onClick={() => {
                  const qty = Number(prompt('كم كجم؟'));
                  addOrder(it, qty);
                }}
              >
                إضافة طلب
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section
        id="invoice"
        style={{ marginTop: 20, padding: 10, border: '1px solid #ddd' }}
      >
        <h2>الفاتورة</h2>
        <ul>
          {orders.map((o, i) => (
            <li key={i}>
              {o.name}: {o.qty} كجم × {o.price} = {o.qty * o.price} ج
            </li>
          ))}
        </ul>
        <h3>الإجمالي: {total} ج</h3>
      </section>
      <button onClick={exportPDF}>💾 تصدير PDF</button>

      <section style={{ marginTop: 30 }}>
        <h2>توليفة جديدة</h2>
        <input
          placeholder="اسم التوليفة"
          value={blendName}
          onChange={(e) => setBlendName(e.target.value)}
        />
        <input
          type="number"
          placeholder="كم كجم تنتج؟"
          value={blendKg}
          onChange={(e) => setBlendKg(Number(e.target.value))}
        />
        <button
          onClick={() => {
            const itemName = prompt('اختر صنف (انسخ الاسم بالضبط):');
            const item = items.find((i) => i.name === itemName);
            if (!item) return alert('الصنف غير موجود');
            const percent = Number(prompt('النسبة %'));
            setBlend([...blend, { item, percent }]);
          }}
        >
          ➕ إضافة مكون
        </button>
        <ul>
          {blend.map((b, i) => (
            <li key={i}>
              {b.item.name}: {b.percent}%
            </li>
          ))}
        </ul>
        <button onClick={saveBlend}>💾 حفظ التوليفة</button>

        {blendResult.length > 0 && (
          <div style={{ marginTop: 10 }}>
            <h3>نتيجة {blendKg} كجم</h3>
            <ul>
              {blendResult.map((b, i) => (
                <li key={i}>
                  {b.item.name}: {b.kg.toFixed(2)} كجم (تكلفة{' '}
                  {b.cost.toFixed(2)} ج)
                </li>
              ))}
            </ul>
            <strong>إجمالي تكلفة التوليفة: {blendTotal.toFixed(2)} ج</strong>
          </div>
        )}
      </section>
    </div>
  );
}
