/* Aventura na Rede — telas e lógica do jogo (JavaScript puro, sem bibliotecas). */
(function () {
  "use strict";

  const TOTAL = 5;

  /* ---------- Funções de apoio ---------- */

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /** Cria um elemento a partir de um texto HTML. */
  function el(html) {
    const t = document.createElement("template");
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
  }

  /** Botão do jogo. variant: primary | secondary | ghost. size: sm | md | lg | icon-sm. */
  function button(inner, { variant = "primary", size = "md", pill = false, cls = "", attrs = "" } = {}) {
    return `<button type="button" class="button ${variant} ${size} ${pill ? "pill" : ""} ${cls}" ${attrs}>${inner}</button>`;
  }

  /** Balão de fala do Paco. tone: light | good | oops. */
  function bubble(inner, tone = "light") {
    return `<div class="bubble ${tone !== "light" ? "bubble_" + tone : ""}" role="status" aria-live="polite">${inner}</div>`;
  }

  function setBubble(node, inner, tone = "light") {
    node.className = "bubble" + (tone !== "light" ? " bubble_" + tone : "");
    node.innerHTML = inner;
  }

  /** Caixa "Como jogar" de cada atividade. */
  function howTo(steps) {
    return `<aside class="howto" aria-label="Como jogar">
      <div class="howtoTitle">${icon("info", 22)} Como jogar</div>
      <ol class="howtoList">${steps.map((s) => `<li>${s}</li>`).join("")}</ol>
    </aside>`;
  }

  function screenHead(n, title, lead) {
    return `<div class="screenHead">
      <span class="kicker">Tela ${n}</span>
      <h2 class="h2">${title}</h2>
      ${lead ? `<p class="lead">${lead}</p>` : ""}
    </div>`;
  }

  const nextButton = (label = "Próximo", disabled = false) =>
    button(`${label} ${icon("arrow-right", 22)}`, { size: "lg", pill: true, attrs: `data-act="next" ${disabled ? "disabled" : ""}` });

  /* ---------- Tela 1: Início ---------- */

  function screen1(root, go) {
    root.innerHTML = `<section class="screen hero">
      <div class="heroText">
        <h1 class="title">
          <span class="titleTop">Aventura</span>
          <span class="titleAccent">na Rede</span>
        </h1>
      
        ${bubble(`Oi, eu sou o <strong>Paco</strong>! Sua missão: explorar a internet, enviar mensagens e superar desafios
          para se tornar um <strong>mestre da rede</strong>!`)}
        ${button(`Começar aventura ${icon("arrow-right", 22)}`, { size: "lg", pill: true, cls: "pulse", attrs: 'data-act="next"' })}
        <p class="tagline">Aprenda, jogue e navegue com <em>segurança</em>!</p>
      </div>
      <div class="heroArt">${pacoSVG("cheer", 260)}</div>
    </section>`;
    $('[data-act="next"]', root).addEventListener("click", go.next);
  }

  /* ---------- Tela 2: O que é a internet? ---------- */

  const DEVICES = [
    { id: "phone", label: "Celular", icon: "smartphone", x: 12, y: 20 },
    { id: "laptop", label: "Notebook", icon: "laptop", x: 88, y: 20 },
    { id: "desktop", label: "Computador", icon: "monitor", x: 12, y: 80 },
    { id: "tablet", label: "Tablet", icon: "tablet", x: 88, y: 80 },
  ];

  function screen2(root, go) {
    let on = [];

    root.innerHTML = `<section class="screen">
      ${screenHead(2, "O que é a internet?")}
      ${howTo([
        "Toque em cada aparelho para conectá-lo à internet.",
        "Conecte os 4 aparelhos.",
        "Quando todos estiverem conectados, toque em Próximo.",
      ])}
      <div class="twoCols">
        <div class="pacoCol">
          ${bubble("")}
          ${pacoSVG("happy", 170)}
        </div>
        <div class="stage">
          <div class="netMap">
            <svg class="netLines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              ${DEVICES.map(
                (d) =>
                  `<line data-line="${d.id}" x1="50" y1="50" x2="${d.x}" y2="${d.y}" vector-effect="non-scaling-stroke" class="lineOff"/>`,
              ).join("")}
            </svg>
            <div class="cloud">${icon("cloud", 64)}<span>Internet</span></div>
            ${DEVICES.map((d) =>
              button(`${icon(d.icon, 34)}<span>${d.label}</span>`, {
                variant: "ghost",
                cls: "device pulse",
                attrs: `data-device="${d.id}" aria-pressed="false" style="left:${d.x}%;top:${d.y}%"`,
              }),
            ).join("")}
          </div>
          <p class="hint"></p>
        </div>
      </div>
      <div class="actions">${nextButton("Próximo", true)}</div>
    </section>`;

    const bub = $(".bubble", root);
    const hint = $(".hint", root);
    const cloud = $(".cloud", root);
    const next = $('[data-act="next"]', root);
    let paco = $(".paco", root);

    function update() {
      const all = on.length === DEVICES.length;
      $$("[data-device]", root).forEach((b) => {
        const isOn = on.includes(b.dataset.device);
        b.classList.toggle("deviceOn", isOn);
        b.classList.toggle("pulse", on.length === 0);
        b.setAttribute("aria-pressed", String(isOn));
        if (isOn && !$(".check", b)) b.insertAdjacentHTML("beforeend", icon("check", 18, "check"));
      });
      $$("line", root).forEach((l) => l.setAttribute("class", on.includes(l.dataset.line) ? "lineOn" : "lineOff"));
      cloud.classList.toggle("cloudOn", on.length > 0);
      setBubble(
        bub,
        all
          ? "Todos conectados! A internet <strong>conecta dispositivos</strong> e permite <strong>compartilhar informações</strong>."
          : "Você sabe como seu celular consegue conversar com outro celular que está longe?",
        all ? "good" : "light",
      );
      hint.textContent = all
        ? "Agora eles podem trocar mensagens, fotos e vídeos."
        : "Toque nos aparelhos para conectá-los à internet.";
      paco = swapPaco(paco, all ? "cheer" : "happy");
      next.disabled = !all;
    }

    root.addEventListener("click", (e) => {
      const b = e.target.closest("[data-device]");
      if (!b) return;
      const id = b.dataset.device;
      if (on.includes(id)) return;
      gameSound.play(on.length + 1 === DEVICES.length ? "correct" : "connect");
      on = [...on, id];
      update();
    });
    next.addEventListener("click", go.next);
    update();
  }

  /* ---------- Tela 3: Como funciona uma rede? ---------- */

  const CHAIN = [
    { id: "pc1", label: "Computador", icon: "monitor", hint: "Tudo começa no computador que envia a mensagem." },
    { id: "router", label: "Roteador", icon: "router", hint: "O roteador vem logo depois do computador: ele liga você à internet." },
    { id: "internet", label: "Internet", icon: "cloud", hint: "A internet vem depois do roteador e leva a mensagem para longe." },
    { id: "pc2", label: "Outro computador", icon: "laptop", hint: "O outro computador é o destino, no fim do caminho." },
  ];
  const TRAY_ORDER = ["internet", "pc1", "pc2", "router"];

  function screen3(root, go) {
    const slots = [null, null, null, null];
    let picked = null;
    let msg = null;

    root.innerHTML = `<section class="screen">
      ${screenHead(3, "Como funciona uma rede?", "Descubra como os dispositivos se conectam. Arraste os elementos para montar o caminho da conexão.")}
      ${howTo([
        "Escolha um elemento da lista: arraste ou toque nele.",
        "Coloque no lugar certo do caminho, do computador que envia até o que recebe. No celular, toque no elemento e depois na posição.",
        "Se errar, o Paco dá uma dica. Complete as 4 posições para avançar.",
      ])}
      <div class="chain">
        ${CHAIN.map(
          (c, i) =>
            `<div class="slot" data-slot="${i}" role="button" tabindex="0" aria-label="Posição ${i + 1} do caminho">
              <span class="slotNum">${i + 1}</span>
            </div>` + (i < CHAIN.length - 1 ? icon("arrow-right", 28, "chainArrow") : ""),
        ).join("")}
      </div>
      <div class="tray">
        <p class="trayTitle">Escolha e arraste os elementos:</p>
        <div class="trayItems">
          ${TRAY_ORDER.map((id) => {
            const c = CHAIN.find((x) => x.id === id);
            return button(`${icon(c.icon, 34)}<span>${c.label}</span>`, {
              variant: "ghost",
              cls: "tile pulse",
              attrs: `draggable="true" data-tile="${id}" aria-pressed="false"`,
            });
          }).join("")}
          <span class="trayEmpty" hidden>Tudo no lugar!</span>
        </div>
        <p class="hint">No celular: toque no elemento e depois toque na posição.</p>
      </div>
      <div class="pacoRow">
        ${pacoSVG("happy", 120)}
        ${bubble("Organize na ordem correta dos dispositivos: do computador que envia até o que recebe.")}
      </div>
      <div class="actions">${nextButton("Próximo", true)}</div>
    </section>`;

    const bub = $(".bubble", root);
    const trayEmpty = $(".trayEmpty", root);
    const next = $('[data-act="next"]', root);
    let paco = $(".paco", root);

    function setPicked(id) {
      picked = id;
      const noneFilled = slots.every((s) => !s);
      $$("[data-tile]", root).forEach((t) => {
        t.classList.toggle("tilePicked", picked === t.dataset.tile);
        t.classList.toggle("pulse", !picked && noneFilled);
        t.setAttribute("aria-pressed", String(picked === t.dataset.tile));
      });
    }

    function updateFeedback() {
      const done = slots.every(Boolean);
      if (msg) setBubble(bub, msg.text, msg.tone);
      paco = swapPaco(paco, done ? "cheer" : msg && msg.tone === "oops" ? "oops" : "happy");
      next.disabled = !done;
    }

    function place(slot, id) {
      if (slots[slot]) return;
      const slotEl = $(`[data-slot="${slot}"]`, root);
      if (CHAIN[slot].id === id) {
        slots[slot] = id;
        const c = CHAIN[slot];
        slotEl.classList.add("slotFilled");
        slotEl.innerHTML = `${icon(c.icon, 40)}<span>${c.label}</span>`;
        const tile = $(`[data-tile="${id}"]`, root);
        if (tile) tile.remove();
        trayEmpty.hidden = $$("[data-tile]", root).length > 0;
        setPicked(null);
        const done = slots.every(Boolean);
        gameSound.play(done ? "assemble" : "correct");
        msg = done
          ? { tone: "good", text: "Muuuito bem! Você conectou tudo na ordem certa!" }
          : { tone: "good", text: "Isso! Esse aí é do lugar certo. Continue!" };
      } else {
        const item = CHAIN.find((c) => c.id === id);
        gameSound.play("wrong");
        slotEl.classList.add("shake");
        window.setTimeout(() => slotEl.classList.remove("shake"), 500);
        setPicked(null);
        msg = { tone: "oops", text: `Quase! Esse não vai aí. Dica: ${item ? item.hint : ""}` };
      }
      updateFeedback();
    }

    // Tocar nos elementos da bandeja
    root.addEventListener("click", (e) => {
      const tile = e.target.closest("[data-tile]");
      if (tile) {
        const id = tile.dataset.tile;
        setPicked(picked === id ? null : id);
        return;
      }
      const slot = e.target.closest("[data-slot]");
      if (slot && picked) place(Number(slot.dataset.slot), picked);
    });

    // Arrastar e soltar
    root.addEventListener("dragstart", (e) => {
      const tile = e.target.closest("[data-tile]");
      if (!tile) return;
      e.dataTransfer.setData("text/plain", tile.dataset.tile);
      setPicked(tile.dataset.tile);
    });
    root.addEventListener("dragover", (e) => {
      if (e.target.closest("[data-slot]")) e.preventDefault();
    });
    root.addEventListener("drop", (e) => {
      const slot = e.target.closest("[data-slot]");
      if (!slot) return;
      e.preventDefault();
      const id = e.dataTransfer.getData("text/plain");
      if (id) place(Number(slot.dataset.slot), id);
    });

    // Teclado nas posições
    root.addEventListener("keydown", (e) => {
      const slot = e.target.closest("[data-slot]");
      if (slot && (e.key === "Enter" || e.key === " ") && picked) {
        e.preventDefault();
        place(Number(slot.dataset.slot), picked);
      }
    });

    next.addEventListener("click", go.next);
    setPicked(null);
  }

  /* ---------- Tela 4: A viagem da mensagem ---------- */

  const ROUTES = [
    { y: 18, ms: 1400 },
    { y: 50, ms: 1000 },
    { y: 82, ms: 1800 },
  ];
  const PACKETS = [
    { n: 1, text: "Oi, ", route: 2 },
    { n: 2, text: "eu sou ", route: 1 },
    { n: 3, text: "o ", route: 0 },
    { n: 4, text: "Paco!", route: 1 },
  ];

  function screen4(root, go) {
    const stage = { 1: "idle", 2: "idle", 3: "idle", 4: "idle" };
    let sending = false;
    let arrived = [];
    let assembled = false;
    let timers = [];

    const emptyInbox = '<span class="trayEmpty">Nenhum pacote ainda</span>';

    root.innerHTML = `<section class="screen">
      ${screenHead(4, "A viagem da mensagem", "Acompanhe o caminho da mensagem pela rede.")}
      ${howTo([
        "Toque em Enviar mensagem.",
        "Veja os pacotes numerados viajando por caminhos diferentes.",
        "Quando todos chegarem, toque em Juntar pacotes.",
      ])}
      <div class="journey">
        <svg class="netLines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          ${ROUTES.map(
            (r) => `<polyline points="10,50 50,${r.y} 90,50" fill="none" vector-effect="non-scaling-stroke" class="lineOff"/>`,
          ).join("")}
        </svg>
        <div class="node nodeA">${icon("monitor", 38)}<span>Seu computador</span></div>
        <div class="node nodeB">${icon("laptop", 38)}<span>Computador do amigo</span></div>
        ${ROUTES.map(
          (r) => `<div class="node nodeR" style="top:${r.y}%">${icon("router", 30)}<span>Roteador</span></div>`,
        ).join("")}
        ${PACKETS.map((p) => {
          const leg = ROUTES[p.route].ms / 2;
          return `<div class="packet packetHidden" data-packet="${p.n}" aria-hidden="true"
            style="left:10%;top:50%;transition-duration:${leg}ms, ${leg}ms, 200ms">${p.n}</div>`;
        }).join("")}
      </div>
      <div class="inbox" aria-live="polite">
        <span class="inboxTitle">Pacotes que chegaram:</span>
        <div class="inboxRow">${emptyInbox}</div>
      </div>
      <div class="pacoRow">
        ${pacoSVG("happy", 120)}
        ${bubble("")}
      </div>
      <div class="actions"></div>
    </section>`;

    const inboxTitle = $(".inboxTitle", root);
    const inboxRow = $(".inboxRow", root);
    const bub = $(".bubble", root);
    const actions = $(".actions", root);
    let paco = $(".paco", root);

    const later = (fn, ms) => timers.push(window.setTimeout(fn, ms));
    const clearTimers = () => {
      timers.forEach((t) => window.clearTimeout(t));
      timers = [];
    };

    function setStage(n, s) {
      stage[n] = s;
      const p = PACKETS.find((x) => x.n === n);
      const node = $(`[data-packet="${n}"]`, root);
      let left = "10%";
      let top = "50%";
      if (s === "router") {
        left = "50%";
        top = `${ROUTES[p.route].y}%`;
      } else if (s === "dest") {
        left = "90%";
        top = "50%";
      }
      node.style.left = left;
      node.style.top = top;
      node.classList.toggle("packetHidden", s === "idle");
    }

    function update() {
      const allArrived = arrived.length === PACKETS.length;

      paco = swapPaco(paco, assembled ? "cheer" : allArrived ? "think" : "happy");

      if (assembled) {
        setBubble(bub, "Prontinho! Os pacotes se <strong>juntaram na ordem certa</strong> e a mensagem chegou inteira.", "good");
      } else if (allArrived) {
        setBubble(bub, "Os pacotes chegaram <strong>fora de ordem</strong>! Mas calma: os números dizem como juntar.");
      } else if (sending) {
        setBubble(bub, "Olha só: cada pacote escolhe um <strong>caminho diferente</strong> pela rede!");
      } else {
        setBubble(
          bub,
          "Vou enviar “Oi, eu sou o Paco!”. A mensagem é <strong>dividida em pacotes numerados</strong> antes de viajar.",
        );
      }

      if (!sending && !allArrived) {
        actions.innerHTML = button(`${icon("send", 20)} Enviar mensagem`, {
          size: "lg",
          pill: true,
          cls: "pulse",
          attrs: 'data-act="send"',
        });
      } else if (sending && !allArrived) {
        actions.innerHTML = button("Enviando...", { size: "lg", pill: true, attrs: "disabled" });
      } else if (allArrived && !assembled) {
        actions.innerHTML = button(`${icon("package", 20)} Juntar pacotes`, {
          size: "lg",
          pill: true,
          attrs: 'data-act="join"',
        });
      } else {
        actions.innerHTML =
          button(`${icon("rotate-ccw", 20)} Enviar de novo`, {
            size: "lg",
            pill: true,
            variant: "secondary",
            attrs: 'data-act="again"',
          }) + nextButton("Próximo");
      }
    }

    function showArrived(n) {
      if (!$(".chip", inboxRow)) inboxRow.innerHTML = "";
      const p = PACKETS.find((x) => x.n === n);
      inboxRow.insertAdjacentHTML("beforeend", `<span class="chip"><b>${n}</b> ${p.text.trim()}</span>`);
    }

    function send() {
      sending = true;
      update();
      PACKETS.forEach((p, i) => {
        const t0 = i * 350;
        const leg = ROUTES[p.route].ms / 2;
        later(() => {
          setStage(p.n, "origin");
          gameSound.play("send");
        }, t0);
        later(() => setStage(p.n, "router"), t0 + 120);
        later(() => setStage(p.n, "dest"), t0 + 120 + leg);
        later(() => {
          gameSound.play("arrive");
          arrived = [...arrived, p.n];
          showArrived(p.n);
          update();
        }, t0 + 120 + 2 * leg);
      });
    }

    function join() {
      gameSound.play("assemble");
      assembled = true;
      inboxTitle.textContent = "Mensagem recebida:";
      inboxRow.innerHTML = `<span class="finalMsg">${PACKETS.map((p) => p.text).join("")}</span>`;
      update();
    }

    function reset() {
      clearTimers();
      PACKETS.forEach((p) => setStage(p.n, "idle"));
      arrived = [];
      assembled = false;
      sending = false;
      inboxTitle.textContent = "Pacotes que chegaram:";
      inboxRow.innerHTML = emptyInbox;
      update();
    }

    root.addEventListener("click", (e) => {
      const b = e.target.closest("[data-act]");
      if (!b || b.disabled) return;
      const act = b.dataset.act;
      if (act === "send") send();
      else if (act === "join") join();
      else if (act === "again") reset();
      else if (act === "next") go.next();
    });

    update();
    return clearTimers; // limpa os temporizadores ao sair da tela
  }

  /* ---------- Tela 5: Desafio final ---------- */

  const QUIZ = [
    {
      q: "O que é uma rede Wi-Fi?",
      options: [
        "Um tipo de cabo de Internet",
        "Uma conexão sem fio que usa ondas",
        "Um programa de computador",
        "Um aparelho que envia mensagens",
      ],
      answer: 1,
      why: "O Wi-Fi liga seus aparelhos à rede sem cabos, usando ondas de rádio.",
      badge: "Navegador iniciante",
    },
    {
      q: "Para que serve o roteador?",
      options: [
        "Para deixar a tela mais brilhante",
        "Para guardar fotos e vídeos",
        "Para ligar os aparelhos à rede e levar as informações até o destino",
        "Para escrever mensagens",
      ],
      answer: 2,
      why: "O roteador conecta os dispositivos e direciona as informações pela rede.",
      badge: "Domador de roteadores",
    },
    {
      q: "O que são pacotes de dados?",
      options: [
        "Caixas de papelão que viajam de caminhão",
        "Programas que travam o computador",
        "Fotos guardadas na nuvem",
        "Pedacinhos em que a mensagem é dividida para viajar pela rede",
      ],
      answer: 3,
      why: "A mensagem é dividida em pacotes numerados, que viajam e se juntam no destino.",
      badge: "Caçador de pacotes",
    },
    {
      q: "O que acontece quando os pacotes chegam ao destino?",
      options: [
        "Eles se juntam e formam a mensagem de novo",
        "Eles somem para sempre",
        "Eles voltam para quem enviou",
        "Eles viram um vídeo",
      ],
      answer: 0,
      why: "Os números ajudam a colocar os pacotes na ordem e a montar a mensagem inteira.",
      badge: "Montador de mensagens",
    },
    {
      q: "Para que serve a internet?",
      options: [
        "Só para jogar",
        "Conectar dispositivos e compartilhar informações",
        "Só para assistir vídeos",
        "Apenas para guardar arquivos",
      ],
      answer: 1,
      why: "A internet conecta dispositivos do mundo todo e permite compartilhar informações.",
      badge: "Mestre da internet",
    },
  ];

  const PRAISE = ["Muuuito bem!", "Isso aí!", "Uau, você acertou!", "Mandou bem!", "Show de bola!"];
  const OOPS = ["Quase!", "Ops!", "Não foi dessa vez!", "Calma, vamos aprender!", "Tudo bem errar!"];

  const CONFETTI = Array.from({ length: 14 }, (_, i) => {
    const a = (i / 14) * Math.PI * 2;
    const r = 70 + (i % 3) * 22;
    return {
      dx: Math.round(Math.cos(a) * r),
      dy: Math.round(Math.sin(a) * r) - 30,
      color: ["#ffc83d", "#19c6d8", "#ff9a1f", "#2fc97a"][i % 4],
    };
  });

  function screen5(root, go) {
    let idx = 0;
    let choice = null;
    let won = [];

    function showFinal() {
      const hits = won.filter(Boolean).length;
      const score = hits * 50;
      root.innerHTML = `<section class="screen">
        ${screenHead(5, "Aventura concluída!")}
        <div class="pacoRow">
          ${pacoSVG(hits >= 3 ? "cheer" : "happy", 150)}
          ${bubble(
            `Você acertou <strong>${hits} de ${QUIZ.length}</strong> e fez <strong>${score} pontos</strong>! ${
              hits === QUIZ.length
                ? "Você virou mestre da rede!"
                : "Quer tentar de novo para desbloquear todas as conquistas?"
            }`,
            "good",
          )}
        </div>
        <ul class="badges">
          ${QUIZ.map(
            (item, i) => `<li class="badge ${won[i] ? "badgeOn" : ""}">
              ${won[i] ? icon("award", 30) : icon("lock", 26)}
              <span>${item.badge}</span>
            </li>`,
          ).join("")}
        </ul>
        <div class="actions">
          ${button(`${icon("rotate-ccw", 20)} Recomeçar aventura`, { size: "lg", pill: true, attrs: 'data-act="restart"' })}
        </div>
      </section>`;
      $('[data-act="restart"]', root).addEventListener("click", go.restart);
    }

    function showQuiz() {
      root.innerHTML = `<section class="screen">
        ${screenHead(5, "Desafio final", "É hora de mostrar tudo o que você aprendeu!")}
        ${howTo([
          "Leia a pergunta e toque na resposta que você acha certa.",
          "Veja se acertou e toque em Próxima pergunta.",
          "Cada acerto vale 50 pontos e libera uma conquista.",
        ])}
        <div class="quizTop"><span data-qn></span><span class="points" data-points></span></div>
        <div class="quizBar" aria-hidden="true"><div class="quizBarFill" style="width:0%"></div></div>
        <div class="quizCard">
          <h3 class="question"></h3>
          <div class="options"></div>
        </div>
        <div class="pacoRow">
          <div class="pacoWrap"></div>
          ${bubble("")}
        </div>
        <div class="actions">${nextButton("Próxima pergunta", true)}</div>
      </section>`;

      const qn = $("[data-qn]", root);
      const points = $("[data-points]", root);
      const barFill = $(".quizBarFill", root);
      const card = $(".quizCard", root);
      const question = $(".question", root);
      const options = $(".options", root);
      const pacoWrap = $(".pacoWrap", root);
      const bub = $(".bubble", root);
      const next = $('[data-act="next"]', root);

      // Preenche a parte que só muda quando a pergunta muda
      function paintQuestion() {
        const q = QUIZ[idx];
        qn.textContent = `Pergunta ${idx + 1} de ${QUIZ.length}`;
        question.textContent = q.q;
        barFill.style.width = `${(idx / QUIZ.length) * 100}%`;
        options.innerHTML = q.options
          .map((o, i) =>
            button(`<b>${"abcd"[i]}</b><span>${o}</span>`, {
              variant: "ghost",
              cls: "option",
              attrs: `data-opt="${i}"`,
            }),
          )
          .join("");
        paintAnswer();
      }

      // Preenche a parte que muda quando a criança responde
      function paintAnswer() {
        const q = QUIZ[idx];
        const answered = choice !== null;
        const correct = answered && choice === q.answer;

        points.textContent = `Pontos: ${won.filter(Boolean).length * 50}`;
        card.className = "quizCard" + (answered ? (correct ? " cardRight" : " cardWrong") : "");

        $$("[data-opt]", options).forEach((b) => {
          const i = Number(b.dataset.opt);
          b.classList.remove("optionRight", "optionWrong", "optionDim");
          if (answered) b.classList.add(i === q.answer ? "optionRight" : i === choice ? "optionWrong" : "optionDim");
          b.disabled = answered && i !== q.answer && i !== choice;
        });

        // O Paco é refeito a cada resposta para a animação recomeçar
        const confetti =
          answered && correct
            ? `<div class="confetti" aria-hidden="true">${CONFETTI.map(
                (c, i) =>
                  `<span class="piece" style="--dx:${c.dx}px;--dy:${c.dy}px;--c:${c.color};animation-delay:${i * 20}ms"></span>`,
              ).join("")}</div>`
            : "";
        pacoWrap.innerHTML = pacoSVG(!answered ? "happy" : correct ? "cheer" : "oops", 130) + confetti;

        if (!answered) {
          setBubble(bub, "Pense com calma e escolha uma resposta. Cada acerto libera uma conquista!");
        } else if (correct) {
          setBubble(
            bub,
            `${PRAISE[idx % PRAISE.length]} +50 pontos. Conquista desbloqueada: <strong>${q.badge}</strong>. ${q.why}`,
            "good",
          );
        } else {
          setBubble(bub, `${OOPS[idx % OOPS.length]} ${q.why}`, "oops");
        }

        next.disabled = !answered;
        next.innerHTML = `${idx === QUIZ.length - 1 ? "Ver resultado" : "Próxima pergunta"} ${icon("arrow-right", 22)}`;
      }

      function pick(i) {
        if (choice !== null) return;
        const q = QUIZ[idx];
        if (i === q.answer) {
          gameSound.play("correct");
          window.setTimeout(() => gameSound.play("badge"), 380);
        } else {
          gameSound.play("wrong");
        }
        choice = i;
        won = [...won, i === q.answer];
        paintAnswer();
      }

      function goNext() {
        if (idx === QUIZ.length - 1) {
          const hits = won.filter(Boolean).length;
          gameSound.play(hits >= 4 ? "finishGreat" : hits >= 2 ? "finishOk" : "finishTry");
        } else {
          gameSound.play("click");
        }
        choice = null;
        idx += 1;
        if (idx >= QUIZ.length) showFinal();
        else paintQuestion();
      }

      options.addEventListener("click", (e) => {
        const b = e.target.closest("[data-opt]");
        if (b) pick(Number(b.dataset.opt));
      });
      next.addEventListener("click", goNext);
      paintQuestion();
    }

    showQuiz();
  }

  /* ---------- Página (barra superior e troca de telas) ---------- */

  const SCREENS = { 1: screen1, 2: screen2, 3: screen3, 4: screen4, 5: screen5 };

  let screen = 1;
  let cleanup = null;
  let muted = false;

  const stepsEl = $("#steps");
  const soundBtn = $("#soundBtn");
  const backBtn = $("#backBtn");

  $("#brand").insertAdjacentHTML("afterbegin", icon("package", 24));
  backBtn.innerHTML = `${icon("arrow-left", 18)} Voltar`;
  stepsEl.innerHTML = Array.from({ length: TOTAL }, (_, i) => `<li class="step">${i + 1}</li>`).join("");

  function updateTopbar() {
    $$(".step", stepsEl).forEach((li, i) => {
      const n = i + 1;
      li.classList.toggle("stepNow", n === screen);
      li.classList.toggle("stepDone", n < screen);
      if (n === screen) li.setAttribute("aria-current", "step");
      else li.removeAttribute("aria-current");
      li.innerHTML = n < screen ? icon("check", 16) : String(n);
    });
    backBtn.hidden = screen === 1;
  }

  function updateSoundButton() {
    soundBtn.innerHTML = icon(muted ? "volume-x" : "volume-2", 20);
    soundBtn.setAttribute("aria-label", muted ? "Ligar o som" : "Desligar o som");
    soundBtn.setAttribute("aria-pressed", String(muted));
  }

  /** Mostra a tela atual (cria um <main> novo para a animação de entrada recomeçar). */
  function mount() {
    if (cleanup) cleanup();
    const fresh = el('<main class="main" id="main"></main>');
    $("#main").replaceWith(fresh);
    cleanup = SCREENS[screen](fresh, go) || null;
    updateTopbar();
  }

  const go = {
    next() {
      gameSound.play(screen === 1 ? "start" : "click");
      screen = Math.min(TOTAL, screen + 1);
      mount();
    },
    back() {
      gameSound.play("click");
      screen = Math.max(1, screen - 1);
      mount();
    },
    restart() {
      screen = 1;
      mount();
    },
  };

  backBtn.addEventListener("click", go.back);
  soundBtn.addEventListener("click", () => {
    muted = !muted;
    gameSound.setMuted(muted);
    updateSoundButton();
    if (!muted) gameSound.play("click");
  });

  updateSoundButton();
  mount();
})();
