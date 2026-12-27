const WHATSAPP = "5562992029890";
const $ = (id) => document.getElementById(id);
const linkWhats = (texto) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;
const estrelas = (n) => "★".repeat(n) + "☆".repeat(5 - n);

// Frase da abertura
const botoes = document.querySelectorAll("[data-pedido]");
function escolher(botao) {
  botoes.forEach((b) => b.setAttribute("aria-pressed", String(b === botao)));
  $("pedido").textContent = botao.dataset.pedido;
  $("enviar-pedido").href = linkWhats(`Oi, Marcos! Preciso de ${botao.dataset.pedido}`);
}
botoes.forEach((b) => b.addEventListener("click", () => escolher(b)));
escolher(botoes[0]);

// Avaliações: reais quando existirem; senão, exemplos identificados
const temReais = AVALIACOES.length > 0;
$("aviso-exemplos").hidden = temReais;
(temReais ? AVALIACOES : EXEMPLOS).forEach((a) => {
  const card = document.createElement("figure");
  card.className = temReais ? "avaliacao" : "avaliacao exemplo";
  const nota = document.createElement("p");
  nota.className = "nota-card";
  nota.setAttribute("role", "img");
  nota.setAttribute("aria-label", `Nota ${a.nota} de 5`);
  nota.textContent = estrelas(a.nota);
  const texto = document.createElement("blockquote");
  texto.textContent = a.texto;
  const autor = document.createElement("figcaption");
  const quem = document.createElement("strong");
  quem.textContent = temReais ? a.nome : "Exemplo";
  autor.append(quem, ` ${a.servico}`);
  card.append(nota, texto, autor);
  $("lista-avaliacoes").append(card);
});

// Formulário
const form = $("form-avaliacao");
for (let n = 1; n <= 5; n++) {
  const label = document.createElement("label");
  const input = document.createElement("input");
  input.type = "radio";
  input.name = "nota";
  input.value = n;
  input.setAttribute("aria-label", `${n} ${n === 1 ? "estrela" : "estrelas"}`);
  const s = document.createElement("span");
  s.textContent = "★";
  s.setAttribute("aria-hidden", "true");
  label.append(input, s);
  $("estrelas").append(label);
}

const ler = () => ({
  nota: Number(new FormData(form).get("nota") || 0),
  nome: $("nome").value.trim(),
  servico: $("servico").value,
  comentario: $("comentario").value.trim(),
  autoriza: $("autoriza").checked,
});
const montar = (d) => [
  "Oi, Marcos! Quero avaliar seu serviço.",
  "",
  `Nota: ${d.nota ? `${estrelas(d.nota)} (${d.nota} de 5)` : "…"}`,
  `Nome: ${d.nome || "…"}`,
  `Serviço: ${d.servico}`,
  `Comentário: ${d.comentario || "…"}`,
  "",
  d.autoriza ? "Pode publicar no site com meu nome." : "Prefiro que não publique no site.",
].join("\n");

let tentou = false;
function validar(d) {
  const faltas = { nota: !d.nota, nome: !d.nome, comentario: !d.comentario };
  for (const [campo, falta] of Object.entries(faltas)) {
    $(`erro-${campo}`).hidden = !falta;
    if (campo !== "nota") $(campo).setAttribute("aria-invalid", String(falta));
  }
  return Object.keys(faltas).find((c) => faltas[c]);
}
function atualizar() {
  const d = ler();
  $("balao").textContent = montar(d);
  document.querySelectorAll("#estrelas label").forEach((l, i) => l.classList.toggle("cheia", i < d.nota));
  if (tentou) validar(d);
}
form.addEventListener("input", atualizar);
form.addEventListener("submit", (e) => {
  e.preventDefault();
  tentou = true;
  const d = ler();
  const falta = validar(d);
  if (falta) {
    (falta === "nota" ? document.querySelector("#estrelas input") : $(falta)).focus();
    return;
  }
  const url = linkWhats(montar(d));
  window.open(url, "_blank", "noopener");
  const a = document.createElement("a");
  a.href = url;
  a.target = "_blank";
  a.rel = "noopener";
  a.textContent = "Abrir de novo";
  $("status").replaceChildren("Se o WhatsApp não abriu, use este link: ", a);
});
atualizar();
