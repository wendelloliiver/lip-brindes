// Número de telefone do WhatsApp para onde os cliques direcionarão (ex: "5511999999999")
const WHATSAPP_PHONE = ""; 

// Fallback estático caso ocorra erro ao carregar o arquivo JSON (por exemplo, ao abrir localmente via protocolo file://)
const MOCK_INSTAGRAM_POSTS = [
  {
    id: "post_1",
    media_url: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?q=80&w=600&auto=format&fit=crop",
    title: "Canecas Premium Lip Brindes ☕",
    description: "Personalização de alta definição com cores vivas e durabilidade incomparável. O brinde perfeito para sua equipe! Solicite orçamento via WhatsApp.",
    permalink: "https://www.instagram.com/p/C-example1/"
  },
  {
    id: "post_2",
    media_url: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=600&auto=format&fit=crop",
    title: "Camisas Personalizadas 100% Algodão Premium 👕",
    description: "Estamparia de alta qualidade com tecnologia de ponta. Vista sua marca com conforto e estilo. Ideal para eventos corporativos e equipes!",
    permalink: "https://www.instagram.com/p/C-example2/"
  },
  {
    id: "post_3",
    media_url: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?q=80&w=600&auto=format&fit=crop",
    title: "Copos Térmicos Personalizados 🥤",
    description: "Mantêm sua bebida gelada por até 12 horas ou quente por até 6 horas. Gravação a laser de alta precisão que não desbota. Leve sua marca para todos os lugares!",
    permalink: "https://www.instagram.com/p/C-example3/"
  }
];

document.addEventListener("DOMContentLoaded", () => {
  initInstagramFeed();
});

/**
 * Inicializa a exibição das postagens do Instagram puxando os dados do arquivo JSON local.
 */
async function initInstagramFeed() {
  const container = document.getElementById("instagram-products");
  if (!container) return;

  try {
    // Faz a requisição para obter os posts do arquivo JSON criado na raiz do projeto
    const response = await fetch("instagram-posts.json");
    
    if (!response.ok) {
      throw new Error(`Erro HTTP! Status: ${response.status}`);
    }
    
    const posts = await response.json();
    renderPosts(posts, container);
  } catch (error) {
    console.warn("Aviso: Carregando feed fallback devido a restrições de ambiente local (ex: CORS de file://):", error);
    // Em caso de erro (ex: se rodar abrindo o index.html direto sem servidor local), usa o mock fallback
    renderPosts(MOCK_INSTAGRAM_POSTS, container);
  }
}

/**
 * Renderiza as postagens no container de produtos do site.
 */
function renderPosts(posts, container) {
  container.innerHTML = "";

  posts.forEach(post => {
    // Processa os dados suportando tanto legendas completas (captions) quanto títulos/descrições já estruturados
    let title = "Produto Personalizado";
    let description = "";

    if (post.title) {
      title = post.title;
      description = post.description || "";
    } else if (post.caption) {
      const cleanCaption = post.caption.replace(/#\w+/g, "").trim();
      const lines = cleanCaption.split("\n").map(l => l.trim()).filter(l => l.length > 0);
      title = lines[0] || "Produto Personalizado";
      description = lines.slice(1).join(" ") || cleanCaption;
    }

    const card = document.createElement("article");
    card.className = "product-card";

    // Constrói o link do WhatsApp personalizado
    const whatsappBase = WHATSAPP_PHONE ? `https://wa.me/${WHATSAPP_PHONE}` : "https://wa.me/";
    const whatsappText = `Olá! Vi esse produto no Instagram (${post.permalink}) e gostaria de saber mais informações sobre orçamento.`;
    const whatsappUrl = `${whatsappBase}?text=${encodeURIComponent(whatsappText)}`;

    card.innerHTML = `
      <img src="${post.media_url}" alt="${title}" loading="lazy" />
      <h3>${title}</h3>
      <p>${description.length > 130 ? description.substring(0, 127) + "..." : description}</p>
      <div class="product-card__actions">
        <a class="btn btn--primary" href="${post.permalink}" target="_blank" rel="noopener noreferrer">Ver produto</a>
        <a class="btn btn--whatsapp" href="${whatsappUrl}" target="_blank" rel="noopener noreferrer">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><path d="M13.601 2.326A7.85 7.85 0 0 0 7.994 0C3.627 0 .068 3.558.064 7.926c0 1.399.366 2.76 1.057 3.965L0 16l4.204-1.102a7.9 7.9 0 0 0 3.79.949h.004c4.368 0 7.927-3.561 7.928-7.93a7.9 7.9 0 0 0-2.325-5.593zM7.994 14.521a6.6 6.6 0 0 1-3.356-.92l-.24-.144-2.494.654.666-2.433-.156-.251a6.56 6.56 0 0 1-1.007-3.505c0-3.626 2.957-6.584 6.591-6.584a6.56 6.56 0 0 1 4.66 1.931 6.56 6.56 0 0 1 1.928 4.66c-.004 3.639-2.961 6.592-6.592 6.592m3.69-4.98c-.202-.101-1.202-.593-1.387-.66-.185-.069-.32-.101-.453.101-.133.2-.516.653-.632.78-.117.131-.232.148-.434.05-.201-.101-.849-.313-1.616-.997-.597-.533-1.002-1.192-1.119-1.392-.117-.2-.013-.31.088-.41.09-.09.202-.235.302-.35.101-.117.135-.198.202-.33.067-.133.033-.25-.017-.35-.05-.101-.453-1.09-.62-1.49-.162-.392-.325-.339-.453-.346-.118-.006-.253-.008-.389-.008-.135 0-.354.05-.54.254-.185.202-.708.692-.708 1.688s.723 1.948.825 2.08c.101.133 1.422 2.17 3.447 3.045.482.209.859.335 1.151.428.484.154.924.133 1.272.08.388-.058 1.202-.493 1.372-.947.17-.453.17-.842.12-.92-.05-.077-.185-.12-.387-.221"/></svg>
          WhatsApp
        </a>
      </div>
    `;

    container.appendChild(card);
  });
}
