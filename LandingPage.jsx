import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Phone,
  MapPin,
  CheckCircle,
  Star,
  ChevronRight,
  MessageCircle,
  ShoppingCart,
  Minus,
  Plus,
  Trash2,
} from "lucide-react";

// ======== CONFIGURA TU SITIO AQUÍ =========
const site = {
  nombre: "Perfumes Aguascalientes",
  eslogan: "Fragancias originales a precio justo",
  descripcion:
    "Catálogo amplio de perfumes con entrega local y atención personalizada por WhatsApp.",
  telefono: "+52 449 476 0001",
  whatsapp: "+524494760001", // en formato internacional, sin espacios
  email: "contacto@tunegocio.com",
  direccion: "Calle Ejemplo 123, Col. Centro, CDMX",
  horarios: "Lun–Vie 9:00–18:00",
  cta: "Ver catálogo",
  moneda: "MXN",

  // Esta lista se llena cuando subes tu CSV
  productos: [],

  ventajas: [
    "Atención el mismo día",
    "Garantía escrita",
    "Precios transparentes",
    "Equipo certificado",
  ],
  testimonios: [
    {
      nombre: "María G.",
      texto: "Excelente servicio, muy puntuales y profesionales.",
    },
    {
      nombre: "Luis R.",
      texto: "Me dieron solución en una visita. Súper recomendado.",
    },
    {
      nombre: "Sara M.",
      texto: "Trato amable y precio justo. Volveré a contratarlos.",
    },
  ],
  redes: {
    facebook: "https://facebook.com/tu-negocio",
    instagram: "https://instagram.com/tu.negocio",
    tiktok: "https://tiktok.com/@tu.negocio",
    maps: "https://maps.google.com/?q=Tu+Negocio",
  },
};
// ==========================================

export default function LandingPage() {
  // ---------------------------
  // LINKS / UTILIDADES
  // ---------------------------
  const whatsappLink = useMemo(
    () =>
      `https://wa.me/${site.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(
        "Hola, me gustaría más información."
      )}`,
    []
  );

  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // ---------------------------
  // CATÁLOGO / BÚSQUEDA / CSV
  // ---------------------------
  const [products, setProducts] = useState(site.productos);
  const [query, setQuery] = useState("");

  const filtered = products.filter(
    (p) =>
      p.titulo.toLowerCase().includes(query.toLowerCase()) ||
      (p.desc || "").toLowerCase().includes(query.toLowerCase())
  );

  const [page, setPage] = useState(1);
  const perPage = 12;
  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const pageItems = filtered.slice((page - 1) * perPage, page * perPage);

  // Lector CSV sencillo: columnas id,titulo,precio,desc,img
  const parseCSV = (text) => {
    // Quita BOM si viene de Excel, recorta espacios, separa por saltos de línea (Windows \r\n o Unix \n)
    const rows = text.replace(/^﻿/, "").trim().split(/\r?\n/);
    if (rows.length === 0) return [];

    // primera fila = cabeceras
    const header = rows.shift();
    const cols = header.split(",").map((s) => s.trim().toLowerCase());

    const idx = {
      id: cols.indexOf("id"),
      titulo: cols.indexOf("titulo"),
      precio: cols.indexOf("precio"),
      desc: cols.indexOf("desc"),
      img: cols.indexOf("img"),
    };

    const parsed = rows
      .filter(Boolean)
      .map((r) => {
        const c = r.split(",");

        // limpiar precio: "$1,234.50" -> "1234.50"
        const precioLimpio = (c[idx.precio] || "0")
          .replace(/[^0-9.,]/g, "") // deja dígitos/coma/punto
          .replace(/,(?=\d{3}(\D|$))/g, ""); // quita comas de miles

        const precioNum = parseFloat(precioLimpio.replace(",", "."));

        return {
          id: (c[idx.id] || "p" + Math.random().toString(36).slice(2)).trim(),
          titulo: (c[idx.titulo] || "").trim(),
          precio: isNaN(precioNum) ? 0 : precioNum,
          desc: (c[idx.desc] || "").trim(),
          img: (c[idx.img] || "").trim(),
        };
      })
      .filter((x) => x.titulo);

    return parsed;
  };

  // cargar CSV que el usuario sube
  const handleCSV = async (file) => {
    const text = await file.text();
    const parsed = parseCSV(text);
    setProducts(parsed);
    setPage(1);
  };

  // ---------------------------
  // CARRITO
  // ---------------------------
  const [cart, setCart] = useState([]); // [{id,titulo,precio,qty}]
  const total = cart.reduce(
    (acc, it) => acc + (Number(it.precio) || 0) * it.qty,
    0
  );
  const totalItems = cart.reduce((acc, it) => acc + it.qty, 0);

  const addToCart = (p) =>
    setCart((prev) => {
      const i = prev.findIndex((x) => x.id === p.id);
      if (i >= 0) {
        const copy = [...prev];
        copy[i] = { ...copy[i], qty: copy[i].qty + 1 };
        return copy;
      }
      return [
        ...prev,
        { id: p.id, titulo: p.titulo, precio: p.precio, qty: 1 },
      ];
    });

  const incQty = (id) =>
    setCart((prev) =>
      prev.map((it) =>
        it.id === id ? { ...it, qty: it.qty + 1 } : it
      )
    );

  const decQty = (id) =>
    setCart((prev) =>
      prev.map((it) =>
        it.id === id ? { ...it, qty: Math.max(1, it.qty - 1) } : it
      )
    );

  const removeItem = (id) =>
    setCart((prev) => prev.filter((it) => it.id !== id));

  const clearCart = () => setCart([]);

  // ---------------------------
  // PRUEBAS RÁPIDAS (solo en navegador)
  // ---------------------------
  if (typeof window !== "undefined" && !window.__CSV_TESTED__) {
    window.__CSV_TESTED__ = true;

    // Windows-style (\r\n) CSV
    const sampleWin = `id,titulo,precio,desc,img
p1,Test 1,199,Desc 1,https://img/1.jpg
p2,Test 2,299,Desc 2,https://img/2.jpg`;

    // Unix-style (\n) CSV
    const sampleUnix = `id,titulo,precio,desc,img
px,Linea A,123,Algo,https://x
py,Linea B,456,Algo,https://y`;

    // precio con símbolo y miles
    const sampleMX = `id,titulo,precio,desc,img
q1,Precio MX,"$1,234.50",OK,https://z`;

    // archivo vacío
    const sampleEmpty = `id,titulo,precio,desc,img

`;

    try {
      const a = parseCSV(sampleWin);
      const b = parseCSV(sampleUnix);
      const c = parseCSV(sampleMX);
      const d = parseCSV(sampleEmpty);

      console.assert(
        a.length === 2 &&
          a[0].titulo === "Test 1" &&
          a[1].precio === 299,
        "CSV CRLF fallo"
      );

      console.assert(
        b.length === 2 &&
          b[0].id === "px" &&
          b[1].precio === 456,
        "CSV LF fallo"
      );

      console.assert(
        c.length === 1 &&
          Math.abs(c[0].precio - 1234.5) < 1e-6,
        "Precio con símbolos/miles fallo"
      );

      console.assert(d.length === 0, "Filas vacías no filtradas");
    } catch (e) {
      console.warn("Pruebas CSV:", e);
    }
  }

  // ---------------------------
  // RENDER
  // ---------------------------
  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-slate-50 text-slate-800">
      {/* Nav */}
      <header className="sticky top-0 z-40 backdrop-blur border-b border-slate-200 bg-white/70">
        <nav className="container mx-auto flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-2xl bg-slate-900 text-white grid place-items-center font-bold">
              {site.nombre[0]}
            </div>
            <div>
              <p className="font-semibold leading-tight">{site.nombre}</p>
              <p className="text-xs text-slate-500">{site.eslogan}</p>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-6 text-sm">
            <button
              onClick={() => scrollTo("productos")}
              className="hover:text-slate-900/80"
            >
              Productos
            </button>
            <button
              onClick={() => scrollTo("por-que")}
              className="hover:text-slate-900/80"
            >
              Por qué elegirnos
            </button>
            <button
              onClick={() => scrollTo("testimonios")}
              className="hover:text-slate-900/80"
            >
              Reseñas
            </button>
            <button
              onClick={() => scrollTo("contacto")}
              className="hover:text-slate-900/80"
            >
              Contacto
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => scrollTo("carrito")}
              className="relative rounded-2xl border border-slate-300 px-4 py-2 hover:bg-white inline-flex items-center gap-2"
            >
              <ShoppingCart className="h-4 w-4" />
              Carrito
              {totalItems > 0 && (
                <span className="ml-1 rounded-full bg-slate-900 text-white text-xs px-2 py-0.5">
                  {totalItems}
                </span>
              )}
            </button>
            <a
              href={whatsappLink}
              className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-4 py-2 text-white shadow hover:shadow-md transition"
            >
              <MessageCircle className="h-4 w-4" /> WhatsApp
            </a>
          </div>
        </nav>
      </header>

      {/* Hero */}
      <section className="container mx-auto grid md:grid-cols-2 gap-8 px-4 py-16">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-4xl md:text-5xl font-extrabold leading-tight text-slate-900">
            {site.nombre}
          </h1>
          <p className="mt-3 text-lg text-slate-600">{site.descripcion}</p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a
              href={whatsappLink}
              className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-5 py-3 text-white shadow hover:shadow-lg transition"
            >
              {site.cta} <ChevronRight className="h-4 w-4" />
            </a>
            <button
              onClick={() => scrollTo("productos")}
              className="inline-flex items-center gap-2 rounded-2xl border border-slate-300 px-5 py-3 hover:bg-white"
            >
              Ver catálogo
            </button>
          </div>

          <div className="mt-8 grid sm:grid-cols-3 gap-4">
            <InfoPill icon={<Phone className="h-4 w-4" />} label={site.telefono} />
            <InfoPill icon={<MapPin className="h-4 w-4" />} label={site.direccion} />
            <InfoPill icon={<Star className="h-4 w-4" />} label="5★ en reseñas" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="md:pl-8"
        >
          <div className="relative">
            <img
              src="https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=1200&auto=format&fit=crop"
              alt="Imagen de tu negocio"
              className="aspect-video w-full rounded-3xl object-cover shadow-xl"
            />
            <div className="absolute -bottom-4 -right-4 bg-white/90 backdrop-blur rounded-2xl shadow px-4 py-3 border border-slate-200">
              <p className="text-sm text-slate-500">Horarios</p>
              <p className="font-semibold">{site.horarios}</p>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Productos */}
      <section id="productos" className="bg-white border-y border-slate-200">
        <div className="container mx-auto px-4 py-14">
          <h2 className="text-2xl md:text-3xl font-bold text-slate-900">
            Catálogo de perfumes
          </h2>
          <p className="mt-2 text-slate-600">
            Busca, filtra y añade al carrito. Puedes cargar un CSV si tienes muchos
            productos.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <input
              type="text"
              placeholder="Buscar por nombre o descripción..."
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              className="rounded-2xl border border-slate-300 px-3 py-2 min-w-[260px]"
            />
            <label className="rounded-2xl border border-slate-300 px-4 py-2 cursor-pointer hover:bg-slate-100">
              Cargar catálogo (CSV)
              <input
                type="file"
                accept=".csv"
                hidden
                onChange={(e) => e.target.files?.[0] && handleCSV(e.target.files[0])}
              />
            </label>
          </div>

          <div className="mt-8 grid md:grid-cols-3 gap-6">
            {pageItems.map((p) => (
              <ProductCard key={p.id} p={p} onAdd={() => addToCart(p)} />
            ))}
          </div>

          <div className="mt-8 flex items-center justify-center gap-2">
            <button
              disabled={page === 1}
              onClick={() => setPage((pg) => Math.max(1, pg - 1))}
              className="rounded-2xl border border-slate-300 px-3 py-1 disabled:opacity-50"
            >
              Anterior
            </button>
            <span className="text-sm text-slate-600">
              Página {page} de {totalPages}
            </span>
            <button
              disabled={page === totalPages}
              onClick={() => setPage((pg) => Math.min(totalPages, pg + 1))}
              className="rounded-2xl border border-slate-300 px-3 py-1 disabled:opacity-50"
            >
              Siguiente
            </button>
          </div>
        </div>
      </section>

      {/* Por qué elegirnos */}
      <section id="por-que" className="container mx-auto px-4 py-14">
        <div className="grid md:grid-cols-2 gap-8 items-center">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-slate-900">
              ¿Por qué elegirnos?
            </h2>
            <p className="mt-2 text-slate-600">Beneficios claros para tus clientes.</p>
            <ul className="mt-6 grid gap-3">
              {site.ventajas.map((v, i) => (
                <li key={i} className="flex items-center gap-3">
                  <div className="h-6 w-6 rounded-lg bg-slate-900 text-white grid place-items-center">
                    <CheckCircle className="h-4 w-4" />
                  </div>
                  <span className="text-slate-700">{v}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow">
            <h3 className="font-semibold">Incluye</h3>
            <ul className="mt-3 text-slate-600 list-disc list-inside space-y-1">
              <li>Diseño responsive (móvil y desktop)</li>
              <li>Botón de WhatsApp y contacto</li>
              <li>Texto e imágenes editables</li>
              <li>Base para SEO (títulos y descripciones)</li>
              <li>Mapa y datos de negocio</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Testimonios */}
      <section id="testimonios" className="bg-white border-y border-slate-200">
        <div className="container mx-auto px-4 py-14">
          <h2 className="text-2xl md:text-3xl font-bold text-slate-900">
            Reseñas de clientes
          </h2>
          <div className="mt-8 grid md:grid-cols-3 gap-6">
            {site.testimonios.map((t, i) => (
              <motion.blockquote
                key={i}
                initial={{ opacity: 0, y: 8 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: i * 0.05 }}
                className="rounded-3xl border border-slate-200 bg-slate-50 p-6 shadow-sm"
              >
                <div className="flex items-center gap-1 text-amber-500" aria-hidden>
                  {Array.from({ length: 5 }).map((_, j) => (
                    <Star key={j} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <p className="mt-3 text-slate-700">“{t.texto}”</p>
                <footer className="mt-3 text-sm text-slate-500">
                  — {t.nombre}
                </footer>
              </motion.blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* Contacto */}
      <section id="contacto" className="container mx-auto px-4 py-14">
        <div className="grid md:grid-cols-2 gap-8">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-slate-900">
              Pedidos por WhatsApp
            </h2>
            <p className="mt-2 text-slate-600">
              Aceptamos pedidos exclusivamente por WhatsApp. Agrega tus productos al
              carrito y finaliza tu pedido con un mensaje automático.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={whatsappLink}
                className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-5 py-3 text-white shadow hover:shadow-lg"
              >
                <MessageCircle className="h-4 w-4" /> Enviar mensaje
              </a>
              <button
                onClick={() => scrollTo("productos")}
                className="rounded-2xl border border-slate-300 px-5 py-3 hover:bg-white"
              >
                Ver catálogo
              </button>
              <button
                onClick={() => scrollTo("carrito")}
                className="rounded-2xl border border-slate-300 px-5 py-3 hover:bg-white"
              >
                Ir al carrito
              </button>
            </div>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow">
            <h3 className="font-semibold">Datos de contacto</h3>
            <ul className="mt-3 space-y-2 text-slate-700">
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4" /> {site.telefono}
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="h-4 w-4" /> {site.direccion}
              </li>
            </ul>
            <iframe
              title="Mapa"
              className="mt-4 w-full aspect-video rounded-2xl border"
              src={`https://www.google.com/maps?q=${encodeURIComponent(
                site.direccion
              )}&output=embed`}
              loading="lazy"
            />
            <div className="mt-4 flex gap-3 text-sm">
              <a href={site.redes.facebook} className="underline">
                Facebook
              </a>
              <a href={site.redes.instagram} className="underline">
                Instagram
              </a>
              <a href={site.redes.tiktok} className="underline">
                TikTok
              </a>
              <a href={site.redes.maps} className="underline">
                Google Maps
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Carrito */}
      <section id="carrito" className="container mx-auto px-4 pb-16">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow">
          <h2 className="text-2xl font-bold text-slate-900">Tu carrito</h2>

          {cart.length === 0 ? (
            <p className="mt-2 text-slate-600">Aún no has agregado productos.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {cart.map((it) => (
                <div
                  key={it.id}
                  className="flex items-center justify-between gap-3 border-b pb-3"
                >
                  <div>
                    <p className="font-medium">{it.titulo}</p>
                    <p className="text-sm text-slate-500">
                      {site.moneda} ${Number(it.precio).toFixed(2)} / unidad
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => decQty(it.id)}
                      className="rounded-xl border px-2 py-1"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="min-w-6 text-center">{it.qty}</span>
                    <button
                      onClick={() => incQty(it.id)}
                      className="rounded-xl border px-2 py-1"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => removeItem(it.id)}
                      className="ml-3 text-red-600 hover:underline flex items-center gap-1"
                    >
                      <Trash2 className="h-4 w-4" />
                      Quitar
                    </button>
                  </div>
                </div>
              ))}

              <div className="flex items-center justify-between pt-3">
                <p className="text-lg font-semibold">
                  Total: {site.moneda} ${total.toFixed(2)}
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={clearCart}
                    className="rounded-2xl border border-slate-300 px-4 py-2"
                  >
                    Vaciar
                  </button>

                  <a
                    href={(() => {
                      const resumen = cart
                        .map(
                          (it) =>
                            `• ${it.titulo} x${it.qty} — ${site.moneda} $${(
                              Number(it.precio) * it.qty
                            ).toFixed(2)}`
                        )
                        .join("%0A");

                      const texto = `Hola, quiero comprar:%0A${resumen}%0A%0ATotal: ${site.moneda} $${total.toFixed(
                        2
                      )}%0A%0AMi nombre:%0AMi dirección:`;

                      return `https://wa.me/${site.whatsapp.replace(
                        /\D/g,
                        ""
                      )}?text=${texto}`;
                    })()}
                    className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-5 py-3 text-white shadow hover:shadow-lg"
                  >
                    <ShoppingCart className="h-4 w-4" />
                    Finalizar por WhatsApp
                  </a>
                </div>
              </div>
            </div>
          )}

          <p className="mt-4 text-xs text-slate-500">
            Pedidos por WhatsApp. Entregas locales. Términos pueden aplicar.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="container mx-auto px-4 py-8 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-slate-600">
          <p>
            © {new Date().getFullYear()} {site.nombre}. Todos los derechos
            reservados.
          </p>
          <div className="flex items-center gap-4">
            <a className="underline" href="#">
              Aviso de privacidad
            </a>
            <a className="underline" href="#">
              Términos
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

// Componente pequeño reutilizable
function InfoPill({ icon, label }) {
  return (
    <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-2 shadow-sm">
      {icon}
      <span className="text-sm text-slate-700">{label}</span>
    </div>
  );
}

// Tarjeta de producto individual
function ProductCard({ p, onAdd }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.3 }}
      className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm"
    >
      <div className="aspect-video w-full overflow-hidden rounded-2xl">
        <img
          src={p.img}
          alt={p.titulo}
          className="h-full w-full object-cover"
        />
      </div>
      <div className="mt-3 flex items-start justify-between gap-2">
        <div>
          <h3 className="font-semibold">{p.titulo}</h3>
          <p className="text-sm text-slate-600">{p.desc}</p>
        </div>
        <div className="text-right">
          <p className="font-semibold">
            {site.moneda} $
            {p.precio && p.precio.toFixed ? p.precio.toFixed(2) : p.precio}
          </p>
          <button
            onClick={onAdd}
            className="mt-2 rounded-2xl bg-slate-900 px-3 py-2 text-white text-sm"
          >
            Agregar
          </button>
        </div>
      </div>
    </motion.div>
  );
}
