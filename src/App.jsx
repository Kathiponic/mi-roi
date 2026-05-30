import { useState, useEffect, useCallback } from "react";

const DEFAULT_PRODUCTS = [
  { id: 1, name: "Jabón de coco y chía", price: 0 },
  { id: 2, name: "Jabón de sandía", price: 0 },
  { id: 3, name: "Jabón de avena con coco", price: 0 },
  { id: 4, name: "Jabón de avena sin coco", price: 0 },
];

const EXPENSE_CATS = ["Materia prima", "Empaque", "Equipo", "Marketing", "Transporte", "Servicios", "Otro"];

const CURRENCIES = [
  { code: "MXN", symbol: "$", label: "Peso mexicano (MXN)", locale: "es-MX" },
  { code: "USD", symbol: "$", label: "Dólar (USD)", locale: "en-US" },
  { code: "EUR", symbol: "€", label: "Euro (EUR)", locale: "es-ES" },
  { code: "COP", symbol: "$", label: "Peso colombiano (COP)", locale: "es-CO" },
  { code: "ARS", symbol: "$", label: "Peso argentino (ARS)", locale: "es-AR" },
  { code: "CLP", symbol: "$", label: "Peso chileno (CLP)", locale: "es-CL" },
  { code: "PEN", symbol: "S/", label: "Sol peruano (PEN)", locale: "es-PE" },
  { code: "BRL", symbol: "R$", label: "Real brasileño (BRL)", locale: "pt-BR" },
  { code: "GTQ", symbol: "Q", label: "Quetzal guatemalteco (GTQ)", locale: "es-GT" },
];

const THEMES = {
  natural: { name: "Natural", bg: "#f7f4ef", surface: "#fff", accent: "#6b8f6b", text: "#2d2a25", muted: "#8a8478", border: "#e0dbd0", danger: "#c0624a", success: "#5a7f5a", warning: "#c49a3c", font: "'Lora', serif", fontBody: "'DM Sans', sans-serif" },
  dark: { name: "Oscuro", bg: "#0f0f13", surface: "#16161e", accent: "#a78bfa", text: "#f0ebe1", muted: "#6b6680", border: "#2a2a35", danger: "#ff6b6b", success: "#6bcb77", warning: "#f5c542", font: "'DM Mono', monospace", fontBody: "'DM Mono', monospace" },
  rosa: { name: "Rosa Pastel", bg: "#fff0f5", surface: "#fff5f8", accent: "#d4608a", text: "#3d1a2a", muted: "#b08090", border: "#f0c8d8", danger: "#b94040", success: "#4a7c5a", warning: "#c08030", font: "'Cormorant Garamond', serif", fontBody: "'DM Sans', sans-serif" },
};

const makeFmt = (currency) => (n) => {
  const cur = CURRENCIES.find(c => c.code === currency) || CURRENCIES[0];
  try {
    return new Intl.NumberFormat(cur.locale, { style: "currency", currency: cur.code }).format(n || 0);
  } catch {
    return `${cur.symbol}${(n || 0).toFixed(2)}`;
  }
};

const fmtDate = (d) => d ? new Date(d + "T12:00:00").toLocaleDateString("es-MX", { day: "2-digit", month: "short", year: "numeric" }) : "";
const today = () => new Date().toISOString().split("T")[0];
const uid = () => Date.now() + Math.random().toString(36).slice(2, 7);

const TABS = ["Dashboard", "Inversión", "Ventas", "Pedidos", "Catálogo", "Ajustes"];
const TAB_ICONS = { Dashboard: "📊", Inversión: "💸", Ventas: "✅", Pedidos: "🕐", Catálogo: "🧼", Ajustes: "⚙️" };

const emptyItem = () => ({ id: uid(), productId: "", customProduct: "", qty: 1, unitPrice: "" });

export default function MiROI() {
  const [themeKey, setThemeKey] = useState("natural");
  const [currency, setCurrency] = useState("MXN");
  const [brandName, setBrandName] = useState("Mi Emprendimiento");
  const [brandDesc, setBrandDesc] = useState("Descripción de tu negocio");
  const [tab, setTab] = useState("Dashboard");
  const [products, setProducts] = useState(DEFAULT_PRODUCTS);
  const [expenses, setExpenses] = useState([]);
  const [sales, setSales] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);

  const T = THEMES[themeKey];
  const fmt = makeFmt(currency);

  useEffect(() => {
  try {
    const th = localStorage.getItem("miroi-theme");
    const cu = localStorage.getItem("miroi-currency");
    const br = localStorage.getItem("miroi-brand");
    const desc = localStorage.getItem("miroi-desc");
    const pr = localStorage.getItem("miroi-products");
    const ex = localStorage.getItem("miroi-expenses");
    const sa = localStorage.getItem("miroi-sales");
    const or = localStorage.getItem("miroi-orders");

    if (th) setThemeKey(th);
    if (cu) setCurrency(cu);
    if (br) setBrandName(br);
    if (desc) setBrandDesc(desc);
    if (pr) setProducts(JSON.parse(pr));
    if (ex) setExpenses(JSON.parse(ex));
    if (sa) setSales(JSON.parse(sa));
    if (or) setOrders(JSON.parse(or));
  } catch (_) {}

  setLoading(false);
}, []);

  const persist = useCallback((key, data) => {
  try {
    localStorage.setItem(
      key,
      typeof data === "string" ? data : JSON.stringify(data)
    );
    setSaved(true);
    setTimeout(() => setSaved(false), 1200);
  } catch (_) {}
}, []);

  const save = (key, setter) => (val) => { setter(val); persist(key, val); };

  const setAndSaveProducts = save("miroi-products", setProducts);
  const setAndSaveExpenses = save("miroi-expenses", setExpenses);
  const setAndSaveSales = save("miroi-sales", setSales);
  const setAndSaveOrders = save("miroi-orders", setOrders);
  const setAndSaveTheme = (k) => { setThemeKey(k); persist("miroi-theme", k); };
  const setAndSaveCurrency = (c) => { setCurrency(c); persist("miroi-currency", c); };
  const setAndSaveBrand = (v) => { setBrandName(v); persist("miroi-brand", v); };
  const setAndSaveDesc = (v) => { setBrandDesc(v); persist("miroi-desc", v); };

  const totalInvested = expenses.reduce((s, e) => s + (parseFloat(e.amount) || 0), 0);
  const totalSales = sales.reduce((s, sale) => s + (sale.items || []).reduce((a, it) => a + (parseFloat(it.unitPrice) || 0) * (parseInt(it.qty) || 1), 0), 0);
  const balance = totalSales - totalInvested;
  const unitsSold = sales.reduce((s, sale) => s + (sale.items || []).reduce((a, it) => a + (parseInt(it.qty) || 1), 0), 0);
  const avgSalePrice = unitsSold > 0 ? totalSales / unitsSold : 0;
  const salesNeeded = Math.max(0, totalInvested - totalSales);
  const unitsToBreakEven = avgSalePrice > 0 ? Math.max(0, Math.ceil(salesNeeded / avgSalePrice)) : "—";

  if (loading) return <div style={{ background: "#f7f4ef", height: "100vh", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "serif", color: "#6b8f6b", fontSize: 18 }}>Cargando Mi ROI...</div>;

  const s = makeStyles(T);

  return (
    <div style={s.app}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Lora:wght@400;600;700&family=DM+Sans:wght@400;500&family=DM+Mono:wght@400;500&family=Cormorant+Garamond:wght@400;600;700&display=swap'); * { box-sizing: border-box; margin: 0; padding: 0; } input[type=date]{color-scheme:light;} select,input{transition:border 0.15s;} select:focus,input:focus{border-color:${T.accent} !important;}`}</style>

      {/* Header */}
      <div style={s.header}>
        <div>
          <span style={s.brand}>Mi ROI</span>
          <span style={{ fontSize: 11, color: T.muted, marginLeft: 10, letterSpacing: "0.05em" }}>by {brandName}</span>
        </div>
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          {saved && <span style={{ fontSize: 11, color: T.success }}>✓ guardado</span>}
          <span style={{ fontSize: 12, color: T.muted }}>{brandDesc}</span>
        </div>
      </div>

      {/* Nav */}
      <div style={s.nav}>
        {TABS.map(t => (
          <button key={t} style={s.navBtn(tab === t)} onClick={() => setTab(t)}>
            {TAB_ICONS[t]} {t}
          </button>
        ))}
      </div>

      <div style={s.main}>
        {tab === "Dashboard" && <DashboardTab s={s} T={T} totalInvested={totalInvested} totalSales={totalSales} balance={balance} unitsSold={unitsSold} salesNeeded={salesNeeded} unitsToBreakEven={unitsToBreakEven} orders={orders} fmt={fmt} />}
        {tab === "Inversión" && <InversionTab s={s} T={T} expenses={expenses} setExpenses={setAndSaveExpenses} fmt={fmt} />}
        {tab === "Ventas" && <VentasTab s={s} T={T} sales={sales} setSales={setAndSaveSales} products={products} fmt={fmt} />}
        {tab === "Pedidos" && <PedidosTab s={s} T={T} orders={orders} setOrders={setAndSaveOrders} sales={sales} setSales={setAndSaveSales} products={products} fmt={fmt} />}
        {tab === "Catálogo" && <CatalogoTab s={s} T={T} products={products} setProducts={setAndSaveProducts} fmt={fmt} />}
        {tab === "Ajustes" && <AjustesTab s={s} T={T} themeKey={themeKey} setTheme={setAndSaveTheme} currency={currency} setCurrency={setAndSaveCurrency} brandName={brandName} setBrandName={setAndSaveBrand} brandDesc={brandDesc} setBrandDesc={setAndSaveDesc} THEMES={THEMES} CURRENCIES={CURRENCIES} />}
      </div>
    </div>
  );
}

function makeStyles(T) {
  return {
    app: { minHeight: "100vh", background: T.bg, color: T.text, fontFamily: T.fontBody, fontSize: 14 },
    header: { background: T.surface, borderBottom: `1px solid ${T.border}`, padding: "0 24px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 56 },
    brand: { fontFamily: T.font, fontSize: 22, fontWeight: 700, color: T.accent, letterSpacing: "-0.02em" },
    nav: { display: "flex", gap: 2, background: T.surface, borderBottom: `1px solid ${T.border}`, padding: "0 16px", overflowX: "auto" },
    navBtn: (active) => ({ cursor: "pointer", border: "none", background: "none", fontFamily: T.fontBody, fontSize: 13, padding: "0 14px", height: 44, color: active ? T.accent : T.muted, borderBottom: active ? `2px solid ${T.accent}` : "2px solid transparent", transition: "all 0.15s", whiteSpace: "nowrap" }),
    main: { maxWidth: 820, margin: "0 auto", padding: "28px 20px 60px" },
    card: { background: T.surface, border: `1px solid ${T.border}`, borderRadius: 12, padding: 20, marginBottom: 16 },
    label: { fontSize: 11, letterSpacing: "0.12em", color: T.muted, textTransform: "uppercase", marginBottom: 6 },
    input: { width: "100%", background: T.bg, border: `1px solid ${T.border}`, borderRadius: 8, padding: "9px 12px", color: T.text, fontFamily: T.fontBody, fontSize: 13, outline: "none" },
    select: { width: "100%", background: T.bg, border: `1px solid ${T.border}`, borderRadius: 8, padding: "9px 12px", color: T.text, fontFamily: T.fontBody, fontSize: 13, outline: "none" },
    btnPrimary: { cursor: "pointer", border: "none", background: T.accent, color: "#fff", padding: "10px 20px", borderRadius: 8, fontFamily: T.fontBody, fontSize: 13, fontWeight: 500 },
    btnSecondary: { cursor: "pointer", border: `1px solid ${T.border}`, background: "none", color: T.text, padding: "8px 16px", borderRadius: 8, fontFamily: T.fontBody, fontSize: 13 },
    btnDanger: { cursor: "pointer", border: "none", background: "none", color: T.muted, fontFamily: T.fontBody, fontSize: 18, padding: "0 6px", lineHeight: 1 },
    badge: (color) => ({ display: "inline-block", fontSize: 11, padding: "3px 10px", borderRadius: 20, background: color === "success" ? T.success + "22" : color === "danger" ? T.danger + "22" : T.warning + "22", color: color === "success" ? T.success : color === "danger" ? T.danger : T.warning, fontWeight: 500 }),
    statCard: { background: T.surface, border: `1px solid ${T.border}`, borderRadius: 12, padding: "16px 18px", flex: 1 },
    statVal: { fontSize: 22, fontWeight: 600, fontFamily: T.font, letterSpacing: "-0.02em" },
    sectionTitle: { fontFamily: T.font, fontSize: 19, fontWeight: 600, color: T.text, marginBottom: 16 },
    divider: { border: "none", borderTop: `1px solid ${T.border}`, margin: "14px 0" },
    itemRow: { background: T.bg, border: `1px solid ${T.border}`, borderRadius: 8, padding: "12px", marginBottom: 8 },
  };
}

function DashboardTab({ s, T, totalInvested, totalSales, balance, unitsSold, salesNeeded, unitsToBreakEven, orders, fmt }) {
  const pct = totalInvested > 0 ? Math.min(100, (totalSales / totalInvested) * 100) : 0;
  return (
    <div>
      <h2 style={s.sectionTitle}>Resumen</h2>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
        {[
          { label: "Total invertido", val: fmt(totalInvested), color: T.danger },
          { label: "Total vendido", val: fmt(totalSales), color: T.success },
          { label: "Balance neto", val: fmt(balance), color: balance >= 0 ? T.success : T.danger },
          { label: "Unidades vendidas", val: `${unitsSold} pzas`, color: T.accent },
        ].map(c => (
          <div key={c.label} style={s.statCard}>
            <div style={s.label}>{c.label}</div>
            <div style={{ ...s.statVal, color: c.color }}>{c.val}</div>
          </div>
        ))}
      </div>

      <div style={s.card}>
        <div style={{ ...s.label, marginBottom: 12 }}>Punto de equilibrio</div>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, fontSize: 13 }}>
          <span style={{ color: T.muted }}>Progreso de recuperación de inversión</span>
          <span style={{ fontWeight: 600 }}>{pct.toFixed(1)}%</span>
        </div>
        <div style={{ background: T.border, borderRadius: 99, height: 10, marginBottom: 16 }}>
          <div style={{ background: pct >= 100 ? T.success : T.accent, height: 10, borderRadius: 99, width: `${pct}%`, transition: "width 0.6s" }} />
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div style={{ background: T.bg, borderRadius: 8, padding: "12px 14px" }}>
            <div style={s.label}>Faltan en dinero</div>
            <div style={{ fontSize: 17, fontWeight: 700, color: salesNeeded > 0 ? T.danger : T.success }}>{salesNeeded > 0 ? fmt(salesNeeded) : "¡Alcanzado! 🎉"}</div>
          </div>
          <div style={{ background: T.bg, borderRadius: 8, padding: "12px 14px" }}>
            <div style={s.label}>Faltan en unidades</div>
            <div style={{ fontSize: 17, fontWeight: 700, color: T.text }}>{typeof unitsToBreakEven === "number" ? `${unitsToBreakEven} pzas` : "—"}</div>
          </div>
        </div>
      </div>

      {orders.length > 0 && (
        <div style={{ ...s.card, borderLeft: `3px solid ${T.warning}` }}>
          <div style={s.label}>Pedidos pendientes de confirmar</div>
          <div style={{ fontSize: 28, fontWeight: 700, color: T.warning }}>{orders.length}</div>
        </div>
      )}
    </div>
  );
}

function InversionTab({ s, T, expenses, setExpenses, fmt }) {
  const [form, setForm] = useState({ description: "", amount: "", category: "Materia prima", date: today() });
  const [open, setOpen] = useState(false);
  const add = () => {
    if (!form.description || !form.amount) return;
    setExpenses([{ ...form, id: uid() }, ...expenses]);
    setForm({ description: "", amount: "", category: "Materia prima", date: today() });
    setOpen(false);
  };
  const del = (id) => setExpenses(expenses.filter(e => e.id !== id));
  const total = expenses.reduce((s, e) => s + (parseFloat(e.amount) || 0), 0);

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <h2 style={{ ...s.sectionTitle, marginBottom: 0 }}>Inversión / Gastos</h2>
        <button style={s.btnPrimary} onClick={() => setOpen(!open)}>{open ? "✕ Cerrar" : "+ Agregar"}</button>
      </div>
      <div style={{ ...s.card, background: T.danger + "14", border: `1px solid ${T.danger}44` }}>
        <div style={s.label}>Total invertido</div>
        <div style={{ ...s.statVal, color: T.danger }}>{fmt(total)}</div>
      </div>

      {open && (
        <div style={s.card}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 10 }}>
            <div><div style={s.label}>Descripción</div><input style={s.input} placeholder="¿En qué gastaste?" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} /></div>
            <div><div style={s.label}>Cantidad</div><input style={s.input} type="number" placeholder="0.00" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} /></div>
            <div><div style={s.label}>Categoría</div><select style={s.select} value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>{EXPENSE_CATS.map(c => <option key={c}>{c}</option>)}</select></div>
            <div><div style={s.label}>Fecha</div><input style={s.input} type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} /></div>
          </div>
          <button style={s.btnPrimary} onClick={add}>Guardar gasto</button>
        </div>
      )}

      {expenses.length === 0
        ? <div style={{ color: T.muted, textAlign: "center", padding: "40px 0" }}>No hay gastos registrados aún.</div>
        : expenses.map(e => (
          <div key={e.id} style={{ ...s.card, display: "flex", alignItems: "center", gap: 14, marginBottom: 10 }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 500, marginBottom: 3 }}>{e.description}</div>
              <div style={{ fontSize: 12, color: T.muted }}>{e.category} · {fmtDate(e.date)}</div>
            </div>
            <div style={{ fontSize: 16, fontWeight: 600, color: T.danger }}>{fmt(e.amount)}</div>
            <button style={s.btnDanger} onClick={() => del(e.id)}>✕</button>
          </div>
        ))}
    </div>
  );
}

function ItemsForm({ s, T, items, setItems, products, fmt }) {
  const updateItem = (id, field, val) => setItems(items.map(it => it.id === id ? { ...it, [field]: val } : it));
  const removeItem = (id) => setItems(items.filter(it => it.id !== id));
  const subtotal = (it) => (parseFloat(it.unitPrice) || 0) * (parseInt(it.qty) || 1);
  const total = items.reduce((s, it) => s + subtotal(it), 0);

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
        <div style={s.label}>Productos vendidos</div>
        <button style={{ ...s.btnSecondary, fontSize: 12, padding: "5px 12px" }} onClick={() => setItems([...items, emptyItem()])}>+ Añadir producto</button>
      </div>
      {items.map((it, idx) => (
        <div key={it.id} style={s.itemRow}>
          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr auto", gap: 8, alignItems: "end" }}>
            <div>
              {idx === 0 && <div style={{ ...s.label, marginBottom: 4 }}>Producto</div>}
              <select style={s.select} value={it.productId} onChange={e => updateItem(it.id, "productId", e.target.value)}>
                <option value="">Seleccionar...</option>
                {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                <option value="custom">Otro</option>
              </select>
              {it.productId === "custom" && (
                <input style={{ ...s.input, marginTop: 6 }} placeholder="Nombre del producto" value={it.customProduct} onChange={e => updateItem(it.id, "customProduct", e.target.value)} />
              )}
            </div>
            <div>
              {idx === 0 && <div style={{ ...s.label, marginBottom: 4 }}>Cantidad</div>}
              <input style={s.input} type="number" min="1" placeholder="1" value={it.qty} onChange={e => updateItem(it.id, "qty", e.target.value)} />
            </div>
            <div>
              {idx === 0 && <div style={{ ...s.label, marginBottom: 4 }}>Precio c/u</div>}
              <input style={s.input} type="number" placeholder="0.00" value={it.unitPrice} onChange={e => updateItem(it.id, "unitPrice", e.target.value)} />
            </div>
            <div style={{ paddingTop: idx === 0 ? 20 : 0 }}>
              <button style={s.btnDanger} onClick={() => removeItem(it.id)}>✕</button>
            </div>
          </div>
          {it.unitPrice && <div style={{ fontSize: 12, color: T.muted, marginTop: 6, textAlign: "right" }}>Subtotal: {fmt(subtotal(it))}</div>}
        </div>
      ))}
      <div style={{ textAlign: "right", fontWeight: 600, fontSize: 15, color: T.success, marginTop: 4 }}>Total: {fmt(total)}</div>
    </div>
  );
}

function VentasTab({ s, T, sales, setSales, products, fmt }) {
  const [form, setForm] = useState({ client: "", date: today(), delivered: false, notes: "" });
  const [items, setItems] = useState([emptyItem()]);
  const [open, setOpen] = useState(false);

  const add = () => {
    if (!form.client || items.every(it => !it.unitPrice)) return;
    setSales([{ ...form, id: uid(), items }, ...sales]);
    setForm({ client: "", date: today(), delivered: false, notes: "" });
    setItems([emptyItem()]);
    setOpen(false);
  };

  const del = (id) => setSales(sales.filter(s => s.id !== id));
  const toggleDelivered = (id) => setSales(sales.map(s => s.id === id ? { ...s, delivered: !s.delivered } : s));
  const saleTotal = (sale) => (sale.items || []).reduce((a, it) => a + (parseFloat(it.unitPrice) || 0) * (parseInt(it.qty) || 1), 0);

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <h2 style={{ ...s.sectionTitle, marginBottom: 0 }}>Ventas concluidas</h2>
        <button style={s.btnPrimary} onClick={() => setOpen(!open)}>{open ? "✕ Cerrar" : "+ Agregar"}</button>
      </div>

      {open && (
        <div style={s.card}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 16 }}>
            <div><div style={s.label}>Cliente</div><input style={s.input} placeholder="Nombre del cliente" value={form.client} onChange={e => setForm(f => ({ ...f, client: e.target.value }))} /></div>
            <div><div style={s.label}>Fecha</div><input style={s.input} type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} /></div>
            <div style={{ gridColumn: "1/-1" }}><div style={s.label}>Notas</div><input style={s.input} placeholder="Opcional..." value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} /></div>
            <div style={{ gridColumn: "1/-1", display: "flex", alignItems: "center", gap: 10 }}>
              <input type="checkbox" id="del" checked={form.delivered} onChange={e => setForm(f => ({ ...f, delivered: e.target.checked }))} />
              <label htmlFor="del" style={{ fontSize: 13, cursor: "pointer" }}>Entrega realizada</label>
            </div>
          </div>
          <hr style={s.divider} />
          <ItemsForm s={s} T={T} items={items} setItems={setItems} products={products} fmt={fmt} />
          <hr style={s.divider} />
          <button style={s.btnPrimary} onClick={add}>Registrar venta</button>
        </div>
      )}

      {sales.length === 0
        ? <div style={{ color: T.muted, textAlign: "center", padding: "40px 0" }}>No hay ventas registradas aún.</div>
        : sales.map(sale => {
          const total = saleTotal(sale);
          const totalQty = (sale.items || []).reduce((a, it) => a + (parseInt(it.qty) || 1), 0);
          return (
            <div key={sale.id} style={{ ...s.card, marginBottom: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                <div>
                  <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 4 }}>
                    <span style={{ fontWeight: 600 }}>{sale.client}</span>
                    <span style={s.badge(sale.delivered ? "success" : "warning")}>{sale.delivered ? "Entregado" : "Pendiente entrega"}</span>
                  </div>
                  <div style={{ fontSize: 12, color: T.muted }}>{fmtDate(sale.date)} · {totalQty} pieza{totalQty !== 1 ? "s" : ""}</div>
                  {sale.notes && <div style={{ fontSize: 12, color: T.muted, marginTop: 2 }}>{sale.notes}</div>}
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ fontSize: 17, fontWeight: 700, color: T.success }}>{fmt(total)}</span>
                  <button style={s.btnDanger} onClick={() => del(sale.id)}>✕</button>
                </div>
              </div>
              {(sale.items || []).map(it => {
                const prod = it.productId === "custom" ? it.customProduct : (products.find(p => p.id === parseInt(it.productId))?.name || it.customProduct || "Producto");
                return (
                  <div key={it.id} style={{ fontSize: 12, color: T.muted, padding: "3px 0", borderTop: `1px solid ${T.border}` }}>
                    {it.qty} × {prod} — {fmt(it.unitPrice)} c/u
                  </div>
                );
              })}
              <hr style={s.divider} />
              <button style={{ ...s.btnSecondary, fontSize: 12 }} onClick={() => toggleDelivered(sale.id)}>
                {sale.delivered ? "Marcar como pendiente" : "Marcar como entregado"}
              </button>
            </div>
          );
        })}
    </div>
  );
}

function PedidosTab({ s, T, orders, setOrders, sales, setSales, products, fmt }) {
  const [form, setForm] = useState({ client: "", advance: "", dateOrder: today(), dateEstimated: "", notes: "" });
  const [items, setItems] = useState([emptyItem()]);
  const [open, setOpen] = useState(false);

  const add = () => {
    if (!form.client) return;
    setOrders([{ ...form, id: uid(), items }, ...orders]);
    setForm({ client: "", advance: "", dateOrder: today(), dateEstimated: "", notes: "" });
    setItems([emptyItem()]);
    setOpen(false);
  };

  const del = (id) => setOrders(orders.filter(o => o.id !== id));
  const confirm = (order) => {
    setSales([{ ...order, id: uid(), date: today(), delivered: false }, ...sales]);
    setOrders(orders.filter(o => o.id !== order.id));
  };
  const orderTotal = (o) => (o.items || []).reduce((a, it) => a + (parseFloat(it.unitPrice) || 0) * (parseInt(it.qty) || 1), 0);

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <h2 style={{ ...s.sectionTitle, marginBottom: 0 }}>Pedidos no confirmados</h2>
        <button style={s.btnPrimary} onClick={() => setOpen(!open)}>{open ? "✕ Cerrar" : "+ Agregar"}</button>
      </div>

      {open && (
        <div style={s.card}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 16 }}>
            <div><div style={s.label}>Cliente</div><input style={s.input} placeholder="Nombre" value={form.client} onChange={e => setForm(f => ({ ...f, client: e.target.value }))} /></div>
            <div><div style={s.label}>Anticipo</div><input style={s.input} type="number" placeholder="0.00" value={form.advance} onChange={e => setForm(f => ({ ...f, advance: e.target.value }))} /></div>
            <div><div style={s.label}>Fecha del pedido</div><input style={s.input} type="date" value={form.dateOrder} onChange={e => setForm(f => ({ ...f, dateOrder: e.target.value }))} /></div>
            <div><div style={s.label}>Entrega estimada</div><input style={s.input} type="date" value={form.dateEstimated} onChange={e => setForm(f => ({ ...f, dateEstimated: e.target.value }))} /></div>
            <div style={{ gridColumn: "1/-1" }}><div style={s.label}>Notas</div><input style={s.input} placeholder="Opcional..." value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} /></div>
          </div>
          <hr style={s.divider} />
          <ItemsForm s={s} T={T} items={items} setItems={setItems} products={products} fmt={fmt} />
          <hr style={s.divider} />
          <button style={s.btnPrimary} onClick={add}>Guardar pedido</button>
        </div>
      )}

      {orders.length === 0
        ? <div style={{ color: T.muted, textAlign: "center", padding: "40px 0" }}>No hay pedidos pendientes.</div>
        : orders.map(order => {
          const total = orderTotal(order);
          const totalQty = (order.items || []).reduce((a, it) => a + (parseInt(it.qty) || 1), 0);
          return (
            <div key={order.id} style={{ ...s.card, marginBottom: 10, borderLeft: `3px solid ${T.warning}` }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                <div>
                  <div style={{ fontWeight: 600, marginBottom: 3 }}>{order.client}</div>
                  <div style={{ fontSize: 12, color: T.muted }}>Pedido: {fmtDate(order.dateOrder)} · {totalQty} pieza{totalQty !== 1 ? "s" : ""}</div>
                  {order.dateEstimated && <div style={{ fontSize: 12, color: T.muted }}>Entrega est.: {fmtDate(order.dateEstimated)}</div>}
                  {order.notes && <div style={{ fontSize: 12, color: T.muted, marginTop: 2 }}>{order.notes}</div>}
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: 17, fontWeight: 700 }}>{fmt(total)}</div>
                  {order.advance > 0 && <div style={{ fontSize: 12, color: T.success }}>Anticipo: {fmt(order.advance)}</div>}
                </div>
              </div>
              {(order.items || []).map(it => {
                const prod = it.productId === "custom" ? it.customProduct : (products.find(p => p.id === parseInt(it.productId))?.name || it.customProduct || "Producto");
                return (
                  <div key={it.id} style={{ fontSize: 12, color: T.muted, padding: "3px 0", borderTop: `1px solid ${T.border}` }}>
                    {it.qty} × {prod} — {fmt(it.unitPrice)} c/u
                  </div>
                );
              })}
              <hr style={s.divider} />
              <div style={{ display: "flex", gap: 8 }}>
                <button style={{ ...s.btnPrimary, fontSize: 12, padding: "8px 14px", background: T.success }} onClick={() => confirm(order)}>✓ Confirmar pago → pasar a ventas</button>
                <button style={{ ...s.btnSecondary, fontSize: 12 }} onClick={() => del(order.id)}>Eliminar</button>
              </div>
            </div>
          );
        })}
    </div>
  );
}

function CatalogoTab({ s, T, products, setProducts, fmt }) {
  const [form, setForm] = useState({ name: "", price: "" });
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const add = () => {
    if (!form.name) return;
    setProducts([...products, { id: Date.now(), name: form.name, price: parseFloat(form.price) || 0 }]);
    setForm({ name: "", price: "" });
    setOpen(false);
  };
  const del = (id) => setProducts(products.filter(p => p.id !== id));
  const saveEdit = (id) => { setProducts(products.map(p => p.id === id ? { ...p, ...editing } : p)); setEditing(null); };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <h2 style={{ ...s.sectionTitle, marginBottom: 0 }}>Catálogo de productos</h2>
        <button style={s.btnPrimary} onClick={() => setOpen(!open)}>{open ? "✕ Cerrar" : "+ Producto"}</button>
      </div>

      {open && (
        <div style={{ ...s.card, marginBottom: 16 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 10 }}>
            <div><div style={s.label}>Nombre</div><input style={s.input} placeholder="Nombre del producto" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></div>
            <div><div style={s.label}>Precio base</div><input style={s.input} type="number" placeholder="0.00" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} /></div>
          </div>
          <button style={s.btnPrimary} onClick={add}>Agregar producto</button>
        </div>
      )}

      {products.map(p => (
        <div key={p.id} style={{ ...s.card, marginBottom: 10 }}>
          {editing?.id === p.id ? (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <div><div style={s.label}>Nombre</div><input style={s.input} value={editing.name} onChange={e => setEditing(f => ({ ...f, name: e.target.value }))} /></div>
              <div><div style={s.label}>Precio</div><input style={s.input} type="number" value={editing.price} onChange={e => setEditing(f => ({ ...f, price: parseFloat(e.target.value) || 0 }))} /></div>
              <div style={{ display: "flex", gap: 8, gridColumn: "1/-1" }}>
                <button style={s.btnPrimary} onClick={() => saveEdit(p.id)}>Guardar</button>
                <button style={s.btnSecondary} onClick={() => setEditing(null)}>Cancelar</button>
              </div>
            </div>
          ) : (
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontWeight: 500 }}>🧼 {p.name}</div>
                <div style={{ fontSize: 13, color: T.muted, marginTop: 2 }}>{p.price > 0 ? fmt(p.price) : "Sin precio definido"}</div>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button style={{ ...s.btnSecondary, fontSize: 12 }} onClick={() => setEditing({ ...p })}>Editar</button>
                <button style={s.btnDanger} onClick={() => del(p.id)}>✕</button>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function AjustesTab({ s, T, themeKey, setTheme, currency, setCurrency, brandName, setBrandName, brandDesc, setBrandDesc, THEMES, CURRENCIES }) {
  const [editingBrand, setEditingBrand] = useState(false);
  const [tmpName, setTmpName] = useState(brandName);
  const [tmpDesc, setTmpDesc] = useState(brandDesc);

  const saveBrand = () => { setBrandName(tmpName); setBrandDesc(tmpDesc); setEditingBrand(false); };

  return (
    <div>
      <h2 style={s.sectionTitle}>Ajustes</h2>

      {/* Marca */}
      <div style={s.card}>
        <div style={{ ...s.label, marginBottom: 12 }}>Nombre del emprendimiento</div>
        {editingBrand ? (
          <div>
            <div style={{ marginBottom: 10 }}><div style={s.label}>Nombre</div><input style={s.input} value={tmpName} onChange={e => setTmpName(e.target.value)} /></div>
            <div style={{ marginBottom: 12 }}><div style={s.label}>Descripción corta</div><input style={s.input} value={tmpDesc} onChange={e => setTmpDesc(e.target.value)} placeholder="Ej: Jabones artesanales" /></div>
            <div style={{ display: "flex", gap: 8 }}>
              <button style={s.btnPrimary} onClick={saveBrand}>Guardar</button>
              <button style={s.btnSecondary} onClick={() => setEditingBrand(false)}>Cancelar</button>
            </div>
          </div>
        ) : (
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div style={{ fontWeight: 600, fontSize: 16 }}>{brandName}</div>
              <div style={{ fontSize: 13, color: T.muted, marginTop: 3 }}>{brandDesc}</div>
            </div>
            <button style={{ ...s.btnSecondary, fontSize: 12 }} onClick={() => { setTmpName(brandName); setTmpDesc(brandDesc); setEditingBrand(true); }}>Editar</button>
          </div>
        )}
      </div>

      {/* Moneda */}
      <div style={s.card}>
        <div style={{ ...s.label, marginBottom: 10 }}>Moneda</div>
        <select style={s.select} value={currency} onChange={e => setCurrency(e.target.value)}>
          {CURRENCIES.map(c => <option key={c.code} value={c.code}>{c.label}</option>)}
        </select>
      </div>

      {/* Tema */}
      <div style={s.card}>
        <div style={{ ...s.label, marginBottom: 14 }}>Tema visual</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
          {Object.entries(THEMES).map(([key, theme]) => (
            <div key={key} onClick={() => setTheme(key)} style={{ background: theme.bg, border: `2px solid ${themeKey === key ? theme.accent : theme.border}`, borderRadius: 10, padding: 14, cursor: "pointer", transition: "border 0.15s" }}>
              <div style={{ fontFamily: theme.font, fontWeight: 700, color: theme.accent, marginBottom: 4, fontSize: 15 }}>{theme.name}</div>
              <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
                {[theme.accent, theme.success, theme.danger].map((c, i) => <div key={i} style={{ width: 16, height: 16, borderRadius: "50%", background: c }} />)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
