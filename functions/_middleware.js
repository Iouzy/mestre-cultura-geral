// Pré-visualização dos links de desafio (WhatsApp, Messenger, etc.).
// Quem partilha um link "?d=ID" vê "Rita desafia-te: 10 perguntas de Geografia" em vez do texto geral.
// Só mexe em páginas HTML com ?d=; tudo o resto passa sem alterações.

const AREAS = {
  geografia: "Geografia", historia: "História", ciencias: "Ciências", corpo: "Corpo Humano", animais: "Animais",
  pessoas: "Pessoas Famosas", arte: "Arte & Literatura", entretenimento: "Entretenimento", desporto: "Desporto",
  psicologia: "Psicologia", psiquiatria: "Psiquiatria", portugal: "Portugal", mitologia: "Mitologia & Religião",
  linguas: "Línguas & Palavras", economia: "Economia & Política",
};

class Conteudo {
  constructor(valor) { this.valor = valor; }
  element(el) { el.setAttribute("content", this.valor); }
}
class Titulo {
  constructor(valor) { this.valor = valor; }
  element(el) { el.setInnerContent(this.valor); }
}

export async function onRequest(context) {
  const { request, env, next } = context;
  const url = new URL(request.url);
  const id = url.searchParams.get("d");
  if (request.method !== "GET" || !id || url.pathname.startsWith("/api/") || !/^[A-Za-z0-9]{4,16}$/.test(id) || !env.DB) return next();

  const resposta = await next();
  if (!(resposta.headers.get("content-type") || "").includes("text/html")) return resposta;
  try {
    const d = await env.DB.prepare("SELECT criador, cat, perguntas FROM desafios WHERE id = ?").bind(id).first();
    if (!d) return resposta;
    const n = (() => { try { return JSON.parse(d.perguntas).length; } catch (_) { return 10; } })();
    const tema = d.cat && AREAS[d.cat] ? `de ${AREAS[d.cat]}` : "de cultura geral";
    const titulo = /^D\d{8}$/.test(id) ? `Desafio do dia: ${n} perguntas ${tema}` : `${d.criador} desafia-te: ${n} perguntas ${tema}`;
    const descricao = "Responde às mesmas perguntas e vê quem sabe mais. Ganha quem acertar mais; em caso de empate, quem for mais rápido.";
    return new HTMLRewriter()
      .on("title", new Titulo(`${titulo} | Mestre da Cultura Geral`))
      .on('meta[property="og:title"]', new Conteudo(titulo))
      .on('meta[property="og:description"]', new Conteudo(descricao))
      .on('meta[name="description"]', new Conteudo(descricao))
      .transform(resposta);
  } catch (_) {
    return resposta;
  }
}
