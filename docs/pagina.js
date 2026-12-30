// Monta a página a partir de window.ENTREGAS (arquivo entregas.js de cada cliente).
(() => {
  const D = window.ENTREGAS;
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const itens = D.aprovacao.flatMap(g => g.itens);

  // ---- onde as respostas ficam ----
  // O rascunho fica no navegador; o botão "Enviar resposta" manda para a planilha (Apps Script), que avisa por e-mail.
  const ENDPOINT = "https://script.google.com/macros/s/AKfycbyAB1iEeMlwL1ZDLtW7fJCHCfVWZxt1UO3IjjT9UQUFNTUkqf1uhgzBY_ZRZezanUxEtA/exec"; // endereço do Apps Script, termina em /exec
  const CHAVE = "76a6d52b1fda5142"; // igual à do apps-script/Codigo.gs
  const chave = i => `entregas:${D.id}:${i.id}:v${i.versao}`;
  const ler = i => { try { return JSON.parse(localStorage.getItem(chave(i))) || {}; } catch { return {}; } };
  const gravar = (i, r) => { try { localStorage.setItem(chave(i), JSON.stringify(r)); return true; } catch { return false; } };

  const imagem = e => `<a class="imagem" href="${esc(e.link)}" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true"><img src="${esc(e.imagem)}" alt=""></a>`;
  const abrir = e => `<a class="abrir" href="${esc(e.link)}" target="_blank" rel="noopener">${esc(e.botao)}</a>`;

  const info = e => `<article class="info">${imagem(e)}<div><h3>${esc(e.titulo)}</h3><p>${esc(e.texto)}</p>${abrir(e)}</div></article>`;

  const item = i => `<article class="item" data-id="${esc(i.id)}">${imagem(i)}
    <div class="corpo">
      <div class="nome"><h4>${esc(i.titulo)}</h4><span class="estado"></span></div>
      ${abrir(i)}
      <fieldset><legend>Sua resposta</legend>
        <label class="caixa"><input type="checkbox" value="aprovado">Aprovado</label>
        <label class="caixa"><input type="checkbox" value="ajustes">Não aprovado, quero ajustes</label>
      </fieldset>
      <div class="obs"><label for="obs-${esc(i.id)}">Observações (opcional)</label>
        <textarea id="obs-${esc(i.id)}" placeholder="O que você gostaria de melhorar?"></textarea>
        <button type="button" class="enviar">Enviar resposta</button>
        <p class="salvo" role="status"></p></div>
    </div></article>`;

  document.getElementById("pagina").innerHTML = `
    <header class="topo"><div class="miolo"><img src="${esc(D.foto)}" alt="">
      <div><h1>${esc(D.cliente)}, aqui estão as suas entregas</h1>
      <p>Tudo o que fica pronto no projeto aparece nesta página.</p></div></div></header>
    <main>
      <section><div class="miolo"><h2>Entregas informativas</h2>
        <p class="sub">Para você ler e consultar quando quiser. Não precisa responder.</p>
        ${D.informativas.map(info).join("")}</div></section>
      <section><div class="miolo"><div class="cab"><div><h2>Entregas para aprovação</h2>
        <p class="sub">Abra cada uma, marque se está aprovada e escreva o que quiser mudar.</p></div>
        <p class="conta" role="status"></p></div>
        ${D.aprovacao.map(g => `<div class="grupo"><h3>${esc(g.titulo)}</h3><p class="sub">${esc(g.texto)}</p>
          <div class="itens">${g.itens.map(item).join("")}</div></div>`).join("")}</div></section>
    </main>
    <footer class="rodape"><div class="miolo">Karina Tânia</div></footer>`;

  const contar = () => {
    const n = itens.filter(i => ler(i).enviado).length;
    document.querySelector(".conta").textContent = `${n} de ${itens.length} respondidas`;
  };

  itens.forEach(i => {
    const el = document.querySelector(`.item[data-id="${i.id}"]`);
    const caixas = [...el.querySelectorAll("input")], obs = el.querySelector("textarea"), salvo = el.querySelector(".salvo");
    let r = ler(i);
    const botao = el.querySelector(".enviar");
    const mostrar = () => {
      el.dataset.estado = r.estado || "";
      caixas.forEach(c => c.checked = c.value === r.estado);
      const dia = r.enviado ? " em " + new Date(r.enviado).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }) : "";
      const nome = { aprovado: "Aprovado", ajustes: "Ajustes pedidos" }[r.estado] || "Observação enviada";
      el.querySelector(".estado").textContent = r.enviado ? nome + dia : r.estado || r.obs ? "Falta enviar" : "Aguardando sua resposta";
      botao.textContent = r.enviado ? "Resposta enviada" : "Enviar resposta";
      botao.disabled = !!r.enviado;
    };
    // qualquer mudança reabre o envio, para ela poder corrigir a resposta
    const mudou = () => { r.enviado = ""; gravar(i, r); mostrar(); contar(); };
    obs.value = r.obs || "";
    mostrar();
    caixas.forEach(c => c.addEventListener("change", () => {
      r.estado = c.checked ? c.value : ""; salvo.textContent = ""; mudou();
      if (r.estado === "ajustes" && !obs.value.trim()) { salvo.textContent = "Escreva acima o que você quer mudar."; obs.focus(); }
    }));
    obs.addEventListener("input", () => { r.obs = obs.value; salvo.textContent = ""; mudou(); });
    botao.addEventListener("click", async () => {
      if (!r.estado) { salvo.textContent = "Marque se está aprovado ou se você quer ajustes."; caixas[0].focus(); return; }
      if (!ENDPOINT) { salvo.textContent = "O envio ainda não está ligado. Sua resposta ficou guardada neste aparelho."; return; }
      const trava = on => [...caixas, obs, botao].forEach(x => x.disabled = on);
      trava(true); botao.textContent = "Enviando...";
      let ok = false;
      try {
        const res = await fetch(ENDPOINT, { method: "POST", body: JSON.stringify({ chave: CHAVE, cliente: D.id, entrega: i.id, versao: i.versao, resposta: r.estado, obs: (r.obs || "").trim() }) });
        ok = (await res.json()).ok === true;
      } catch {}
      trava(false);
      if (ok) { r.enviado = new Date().toISOString(); gravar(i, r); }
      mostrar(); contar();
      salvo.textContent = ok ? "Recebido, obrigada! Se mudar de ideia, é só alterar e enviar de novo." : "Não consegui enviar. Confira a internet e tente de novo.";
    });
  });
  contar();
})();
