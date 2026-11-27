import { COMPANY_CATEGORIES } from "../src/utils/constants/companyCategories.js";
import { registerCompanySchema } from "../src/schemas/companySchema.js";
import { registerClientSchema } from "../src/schemas/clientSchema.js";
import { createProductSchema } from "../src/schemas/productSchema.js";

export const seedId = "tcc5-v1";

export const photos = {
  dj: "pexels-a-darmel-7715626.jpg",
  banda: "pexels-a-darmel-7715766.jpg",
  bar: "pexels-airamdphoto-16807988.jpg",
  salao: "pexels-bertellifotografia-17206068.jpg",
  doces: "pexels-helenalopes-27176370.jpg",
  buffet: "pexels-jonathanborba-34357894.jpg",
  floral: "pexels-jonathanborba-35985206.jpg",
  tenda: "pexels-jonathanborba-37958085.jpg",
  mesa: "pexels-newman-photographs-234743505-31970815.jpg",
  jardim: "pexels-thisisjooh-31847831.jpg",
};

const profiles = {
  arco: "Perfil Ícone de Arco Floral com Cortinas-1.png",
  salao: "Perfil Ícone Floral Magenta com Arco Drapejado-2.png",
  infantil: "Perfil Arco Floral Decorativo em Rosa-3.png",
  bar: "Perfil Ícone de Utensílios em Laranja Queimado-4.png",
  buffet: "Perfil Ícone Minimalista de Garfo e Faca Laranja-5.png",
  bolo: "Perfil Bolo Rosa com Cereja e Brilhos-7.png",
  foto: "Perfil Ícone de Câmera com Flash-11.png",
  musica: "Perfil Ícone de Fones e Ondas Sonoras-13.png",
  festa: "Perfil Confetes Festivos em Tons de Âmbar-14.png",
};

export const companies = [
  {
    key: "encanto", name: "Encanto Eventos", category: "decoracao", city: "Curitiba", state: "PR",
    theme: "Decoração floral e ambientação de recepções", profile: "arco", cover: "floral", gallery: ["floral", "tenda", "jardim"],
    products: [["Arco floral de recepção", 560, "floral"], ["Cenografia para casamento", 1850, "tenda"], ["Ambientação de cerimônia no jardim", 980, "jardim"]],
    ratings: [5, 5, 5, 4, 5, 4],
  },
  {
    key: "sabor", name: "Sabor & Festa", category: "buffet", city: "Curitiba", state: "PR",
    theme: "Serviço de buffet para recepções e festas", profile: "buffet", cover: "buffet", gallery: ["buffet", "mesa", "doces"],
    products: [["Buffet de jantar para 30 pessoas", 2150, "buffet"], ["Coquetel de boas-vindas", 780, "mesa"], ["Mesa de sobremesas em miniatura", 445, "doces"]],
    ratings: [4, 3, 4, 5, 4],
  },
  {
    key: "doce", name: "Doce Celebração", category: "doces-bolos", city: "Curitiba", state: "PR",
    theme: "Confeitaria e mesas de doces para festas", profile: "bolo", cover: "doces", gallery: ["doces", "mesa"],
    products: [["Bolo cenográfico com recheio artesanal", 240, "doces"], ["Caixa com 50 doces decorados", 150, "doces"], ["Mesa temática de confeitaria", 560, "mesa"]],
    ratings: [5, 5, 4, 5],
  },
  {
    key: "flash", name: "Flash Momentos", category: "fotografia", city: "Curitiba", state: "PR",
    theme: "Fotografia de cerimônias, recepções e ensaios", profile: "foto", cover: "tenda", gallery: ["tenda", "jardim", "floral"],
    products: [["Cobertura fotográfica de três horas", 790, "tenda"], ["Ensaio fotográfico em jardim", 360, "jardim"], ["Álbum digital de recepção", 260, "floral"]],
    ratings: [3, 4, 4, 3],
  },
  {
    key: "dj", name: "DJ Vibe Eventos", category: "dj", city: "Curitiba", state: "PR",
    theme: "DJ e sonorização de pistas de dança", profile: "musica", cover: "dj", gallery: ["dj", "banda"],
    products: [["DJ para quatro horas de festa", 890, "dj"], ["Som para pista de dança", 640, "dj"], ["Trilha personalizada para recepção", 280, "banda"]],
    ratings: [5, 4, 5],
  },
  {
    key: "jardim", name: "Jardim Encantado", category: "decoracao", city: "Curitiba", state: "PR",
    theme: "Decoração infantil e festas temáticas ao ar livre", profile: "infantil", cover: "doces", gallery: ["doces", "jardim", "tenda"],
    products: [["Decoração infantil tema jardim", 720, "doces"], ["Painel e mesa de aniversário", 510, "doces"], ["Cenário para festa ao ar livre", 980, "jardim"]],
    ratings: [3, 5, 4],
  },
  {
    key: "bella", name: "Espaço Bella Festa", category: "espaco-eventos", city: "Londrina", state: "PR",
    theme: "Locação de salão e espaços externos para eventos", profile: "salao", cover: "salao", gallery: ["salao", "tenda", "jardim"],
    products: [["Locação de salão por seis horas", 2650, "salao"], ["Área externa para cerimônia", 1480, "jardim"], ["Espaço coberto para recepção", 1920, "tenda"]],
    ratings: [4, 5],
  },
  {
    key: "drinks", name: "Drinks & Cia", category: "bartender", city: "Londrina", state: "PR",
    theme: "Bartender, carta de coquetéis e bar móvel", profile: "bar", cover: "bar", gallery: ["bar", "mesa"],
    products: [["Bar móvel de coquetéis", 1250, "bar"], ["Oficina de drinques sem álcool", 480, "bar"], ["Degustação para recepção", 620, "mesa"]],
    ratings: [4, 3],
  },
  {
    key: "harmonia", name: "Harmonia Musical", category: "banda", city: "Florianópolis", state: "SC",
    theme: "Música ao vivo para cerimônias e festas", profile: "musica", cover: "banda", gallery: ["banda", "dj", "tenda"],
    products: [["Duo acústico para cerimônia", 780, "banda"], ["Banda para recepção", 2300, "banda"], ["Música ao vivo para coquetel", 1100, "tenda"]],
    ratings: [5],
  },
  {
    key: "celebre", name: "Celebre Cerimonial", category: "cerimonialista", city: "São Paulo", state: "SP",
    theme: "Cerimonial e organização de eventos sociais", profile: "festa", cover: "tenda", gallery: ["tenda", "floral", "salao"],
    products: [["Cerimonial no dia do evento", 1280, "tenda"], ["Planejamento completo de celebração", 2900, "salao"], ["Revisão de cronograma e fornecedores", 390, "floral"]],
    ratings: [],
  },
];

export const media = [
  ...Object.entries(profiles).map(([key, source]) => ({ id: "perfil-" + key, source, maxEdge: 480 })),
  ...Object.entries(photos).map(([key, source]) => ({ id: "foto-" + key, source, maxEdge: 1600 })),
];

const comments = [
  "O atendimento foi atencioso e o planejamento ficou claro.",
  "A proposta descreveu bem o serviço e os prazos.",
  "Tivemos algumas dúvidas sobre as opções oferecidas.",
  "A comunicação foi clara durante a preparação.",
  "Gostamos da organização e da apresentação do serviço.",
  "O retorno sobre disponibilidade poderia ter sido mais rápido.",
];

export function companyUid(key) {
  return seedId + "-empresa-" + key;
}

export function createSeedPlan(imageUrl, password = "x".repeat(12)) {
  const accounts = [];
  const documents = [];
  const add = (path, fields, timestamps = ["createdAt", "updatedAt"]) => documents.push({ path, fields, timestamps });
  const clientCount = Math.max(...companies.map(company => company.ratings.length));
  const knownCategories = new Set(COMPANY_CATEGORIES.map(category => category.value));
  const clients = Array.from({ length: clientCount }, (_, index) => seedId + "-cliente-" + (index + 1));

  for (const [index, uid] of clients.entries()) {
    const fullName = "Cliente fictício " + (index + 1);
    const email = uid + "@iparty.example.test";
    registerClientSchema.parse({ fullName, email, password, confirmPassword: password });
    accounts.push({ uid, email, displayName: fullName });
    add("users/" + uid, { uid, role: "client", fullName, email, phone: "" });
  }

  for (const [index, company] of companies.entries()) {
    const uid = companyUid(company.key);
    const email = uid + "@iparty.example.test";
    const phone = "000000000" + String(index + 1).padStart(2, "0");
    const location = { city: company.city, state: company.state };
    const address = { ...location, zipCode: "00000000", street: "Via fictícia de testes", number: String(index + 1), neighborhood: "Bairro fictício", country: "Brasil" };
    const companyName = company.name;
    const cnpj = "00000000000000";
    const categories = [company.category];
    if (!knownCategories.has(company.category)) throw new Error("Categoria desconhecida: " + company.category);
    registerCompanySchema.parse({ ...address, companyName, cnpj, categories, email, phone, password, confirmPassword: password });

    accounts.push({ uid, email, displayName: companyName });
    add("users/" + uid, { uid, role: "company", displayName: companyName, email, phone });
    add("companies/" + uid, {
      uid, ownerId: uid, catalogVersion: 1, companyName, slug: "empresa~" + uid, whatsapp: phone, categories,
      address: location, description: company.theme + ". Empresa fictícia para testes acadêmicos do IParty.",
      instagram: "", website: "", logoUrl: imageUrl("perfil-" + company.profile),
      coverImageUrl: imageUrl("foto-" + company.cover), gallery: company.gallery.map(photo => imageUrl("foto-" + photo)), isActive: true,
    });
    add("companies/" + uid + "/private/profile", { cnpj, email, phone, address }, ["updatedAt"]);

    for (const [productIndex, [title, value, photo]] of company.products.entries()) {
      const id = uid + "-produto-" + (productIndex + 1);
      const parsed = createProductSchema.parse({
        title, description: title + " com condições fictícias para validação do catálogo de " + companyName + ".",
        categories, pricing: { showPrice: true, value, label: "por serviço" }, pricingNotes: "",
        media: { images: [imageUrl("foto-" + photo)], videos: [] },
        availability: { requiresBookingDate: false, unavailableDates: [] }, isActive: true,
      });
      const { pricingNotes, availability, ...catalog } = parsed;
      add("products/" + id, { ...catalog, companyId: uid, catalogVersion: 1 });
      add("products/" + id + "/private/details", { pricingNotes, pricingLabel: parsed.pricing.label, availability }, ["updatedAt"]);
    }

    for (const [reviewIndex, rating] of company.ratings.entries()) {
      const client = clients[(reviewIndex + index) % clients.length];
      add("reviews/" + uid + "_" + client, {
        uid: client, companyId: uid, rating, comment: comments[(index + reviewIndex * 2) % comments.length],
      }, ["updatedAt"]);
    }
  }

  for (const [index, uid] of clients.entries()) {
    for (const company of [companies[index], companies[(index + 4) % companies.length]]) {
      const companyId = companyUid(company.key);
      add("favorites/" + companyId + "_" + uid, { uid, companyId }, ["createdAt"]);
    }
  }

  if (new Set(documents.map(document => document.path)).size !== documents.length) throw new Error("Caminho de documento duplicado no manifesto.");
  return { accounts, documents };
}
