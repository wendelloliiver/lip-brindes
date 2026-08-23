// ============================================================
// RENDERIZAÇÃO E INTERAÇÕES — consome dados de scripts/config.js
// ============================================================

// ---------- Produtos ----------

function buildWhatsAppLink(productTitle) {
  const phone = SITE_CONFIG.whatsappPhone;
  const base = phone ? `https://wa.me/${phone}` : "https://wa.me/";

  let message = SITE_CONFIG.whatsappMessage;
  if (productTitle) {
    message = `Olá! Tenho interesse no produto "${productTitle}". ${SITE_CONFIG.whatsappMessage}`;
  }

  return `${base}?text=${encodeURIComponent(message)}`;
}

function createProductCard(product) {
  const card = document.createElement("article");
  card.className = "product-card";
  card.setAttribute("data-reveal", "");

  const media = document.createElement("div");
  media.className = "product-card__media";

  const image = document.createElement("img");
  image.src = product.image;
  image.alt = product.title;
  image.loading = "lazy";
  media.appendChild(image);

  const title = document.createElement("h3");
  title.textContent = product.title;

  const description = document.createElement("p");
  description.textContent = product.description;

  const actions = document.createElement("div");
  actions.className = "product-card__actions";

  const button = document.createElement("a");
  button.className = "btn btn--whatsapp";
  button.href = buildWhatsAppLink(product.title);
  button.target = "_blank";
  button.rel = "noopener noreferrer";
  button.innerHTML =
    '<svg aria-hidden="true"><use href="#icon-whatsapp"></use></svg> WhatsApp';

  actions.appendChild(button);
  card.append(media, title, description, actions);

  return card;
}

function renderProducts() {
  const container = document.getElementById("products-list");
  if (!container) return;

  container.replaceChildren(...PRODUCTS.map(createProductCard));
}

function renderWhatsAppLinks() {
  document.querySelectorAll(".js-whatsapp-link").forEach((link) => {
    link.href = buildWhatsAppLink();
  });
}

// ---------- Header ----------

function initHeaderShadow() {
  const header = document.querySelector(".header");
  if (!header) return;

  const update = () => header.classList.toggle("is-scrolled", window.scrollY > 10);
  window.addEventListener("scroll", update, { passive: true });
  update();
}

// ---------- Menu mobile ----------

function initMenu() {
  const toggle = document.querySelector(".nav-toggle");
  const menu = document.getElementById("mobile-menu");
  if (!toggle || !menu) return;

  const setOpen = (open) => {
    menu.classList.toggle("is-open", open);
    toggle.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    document.body.classList.toggle("menu-open", open);
  };

  toggle.addEventListener("click", () => setOpen(!menu.classList.contains("is-open")));

  menu.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => setOpen(false)));

  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setOpen(false);
  });
}

// ---------- Scroll-reveal ----------

function initReveal() {
  const elements = Array.from(document.querySelectorAll("[data-reveal]"));
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reducedMotion || !("IntersectionObserver" in window)) {
    elements.forEach((el) => el.classList.add("is-visible", "revealed"));
    return;
  }

  // Escalonamento entre irmãos com [data-reveal] (stagger)
  elements.forEach((el) => {
    const siblings = el.parentElement.querySelectorAll(":scope > [data-reveal]");
    const index = Array.from(siblings).indexOf(el);
    if (index > 0) el.style.setProperty("--d", `${Math.min(index * 90, 360)}ms`);
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        const el = entry.target;
        el.classList.add("is-visible");

        // Libera o elemento para hover/transitions após a entrada
        const release = () => el.classList.add("revealed");
        el.addEventListener("animationend", release, { once: true });
        setTimeout(release, 1300); // segurança caso animationend não dispare

        observer.unobserve(el);
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -40px" }
  );

  elements.forEach((el) => observer.observe(el));
}

// ---------- Inicialização ----------

document.addEventListener("DOMContentLoaded", () => {
  renderProducts();
  renderWhatsAppLinks();
  initHeaderShadow();
  initMenu();
  initReveal();
});
