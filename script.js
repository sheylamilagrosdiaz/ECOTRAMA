/* =========================================================
   ECOTRAMA | script compartido por todas las páginas
   ========================================================= */

/* ===== CONFIGURACIÓN =====
   Escribe el número de WhatsApp del proyecto (con código de país,
   sin "+" ni espacios). Ejemplo: "51987654321".
   Si lo dejas vacío, el pedido se muestra en pantalla. */
const NUMERO_WHATSAPP = "51961254986";

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => [...document.querySelectorAll(sel)];

const anio = $("#anio");
if (anio) anio.textContent = new Date().getFullYear();

// Menú en celulares
const encabezado = $("#encabezado");
const botonMenu = $("#botonMenu");
const cerrarMenu = () => {
    encabezado.classList.remove("abierto");
    botonMenu.setAttribute("aria-expanded", "false");
};
botonMenu.addEventListener("click", () => {
    const abierto = encabezado.classList.toggle("abierto");
    botonMenu.setAttribute("aria-expanded", abierto);
});
$$("#menu a").forEach(a => a.addEventListener("click", cerrarMenu));
document.addEventListener("click", e => { if (!encabezado.contains(e.target)) cerrarMenu(); });
document.addEventListener("keydown", e => { if (e.key === "Escape") cerrarMenu(); });

// El menú cambia de estilo al bajar
const revisarScroll = () => encabezado.classList.toggle("solido", window.scrollY > 40);
window.addEventListener("scroll", revisarScroll, { passive: true });
revisarScroll();

// Aparición suave de los elementos
const observador = new IntersectionObserver((entradas) => {
    entradas.forEach(entrada => {
        if (entrada.isIntersecting) {
            entrada.target.classList.add("visible");
            observador.unobserve(entrada.target);
        }
    });
}, { threshold: 0.15 });
$$(".animar").forEach(el => {
    const hermanos = [...el.parentElement.querySelectorAll(":scope > .animar")];
    el.style.setProperty("--retraso", hermanos.indexOf(el) * 90 + "ms");
    observador.observe(el);
});


/* ============ MAGIA ============ */
const sinMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const punteroFino = window.matchMedia("(pointer: fine)").matches;
const azar = (min, max) => Math.random() * (max - min) + min;

// 1. Estrellitas que titilan en las secciones oscuras
$$("[data-estrellas]").forEach(seccion => {
    const capa = document.createElement("div");
    capa.className = "cielo";
    capa.setAttribute("aria-hidden", "true");
    for (let i = 0; i < Number(seccion.dataset.estrellas); i++) {
        const e = document.createElement("i");
        const t = azar(2, 5);
        e.style.cssText = `left:${azar(0, 100)}%;top:${azar(0, 100)}%;width:${t}px;height:${t}px;` +
                          `animation-delay:${azar(0, 4)}s;animation-duration:${azar(2.5, 5)}s`;
        if (Math.random() < .25) e.classList.add("lima");
        capa.appendChild(e);
    }
    seccion.prepend(capa);
});

// 2. Chispas que siguen al mouse en las portadas oscuras
let ultimaChispa = 0;
if (!sinMovimiento && punteroFino) {
    $$(".portada, .pagina-hero").forEach(zona => {
        zona.addEventListener("pointermove", e => {
            const ahora = performance.now();
            if (ahora - ultimaChispa < 40) return;
            ultimaChispa = ahora;
            const c = document.createElement("span");
            c.className = "rastro";
            c.textContent = Math.random() < .5 ? "✦" : "✧";
            c.style.left = e.clientX + "px";
            c.style.top = e.clientY + "px";
            c.style.setProperty("--dx", azar(-30, 30) + "px");
            c.style.color = Math.random() < .5 ? "#d8f36a" : "#c9a7ef";
            document.body.appendChild(c);
            setTimeout(() => c.remove(), 900);
        });
    });
}

// 3. Las tarjetas de producto se inclinan y brillan siguiendo el mouse
if (!sinMovimiento && punteroFino) {
    $$(".producto").forEach(tarjeta => {
        tarjeta.addEventListener("pointermove", e => {
            const r = tarjeta.getBoundingClientRect();
            const x = (e.clientX - r.left) / r.width;
            const y = (e.clientY - r.top) / r.height;
            tarjeta.style.setProperty("--mx", x * 100 + "%");
            tarjeta.style.setProperty("--my", y * 100 + "%");
            tarjeta.style.transform =
                `perspective(900px) rotateX(${(.5 - y) * 8}deg) rotateY(${(x - .5) * 8}deg) translateY(-8px)`;
        });
        tarjeta.addEventListener("pointerleave", () => tarjeta.style.transform = "");
    });
}

// 4. Lluvia de confeti
function lanzarConfeti() {
    const capa = $("#confeti");
    if (sinMovimiento || !capa) return;
    const colores = ["#d8f36a", "#c9a7ef", "#7c3fd0", "#ffffff", "#5b21a6"];
    for (let i = 0; i < 90; i++) {
        const c = document.createElement("i");
        c.style.cssText = `left:${azar(0, 100)}vw;background:${colores[i % colores.length]};` +
            `width:${azar(6, 11)}px;height:${azar(8, 16)}px;` +
            `animation-duration:${azar(1.8, 3.2)}s;animation-delay:${azar(0, .4)}s;` +
            `--giro:${azar(-720, 720)}deg;--lado:${azar(-120, 120)}px;` +
            `border-radius:${Math.random() < .4 ? "50%" : "2px"}`;
        capa.appendChild(c);
        setTimeout(() => c.remove(), 3800);
    }
}

// 5. Formulario de pedido (solo en contacto.html)
const formulario = $("#formulario");
if (formulario) {
    // "Me interesa" en el catálogo llega como contacto.html?producto=...
    const elegido = new URLSearchParams(location.search).get("producto");
    const selectProducto = $("#selectProducto");
    if (elegido && [...selectProducto.options].some(o => o.value === elegido)) {
        selectProducto.value = elegido;
    }

    const estado = $("#estadoFormulario");
    formulario.addEventListener("submit", e => {
        e.preventDefault();
        const d = new FormData(formulario);
        let texto = `¡Hola ECOTRAMA! Soy ${d.get("nombre")}. Me interesa: ${d.get("cantidad")} x ${d.get("producto")}.`;
        if (d.get("mensaje").trim()) texto += " " + d.get("mensaje").trim();

        if (NUMERO_WHATSAPP) {
            window.open(`https://wa.me/${NUMERO_WHATSAPP}?text=${encodeURIComponent(texto)}`, "_blank");
            estado.textContent = "¡Gracias! Te llevamos a WhatsApp para terminar tu pedido.";
        } else {
            estado.textContent = "¡Gracias por tu interés! Tu pedido: " + texto;
        }
        estado.classList.add("mostrar");
        lanzarConfeti();
    });
}
