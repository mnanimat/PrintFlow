(function () {
  "use strict";

  var STORAGE_KEY = "printflow-laser-state-v1";
  var activeView = "dashboard";
  var orderFilter = "all";
  var query = "";
  var selectedLaserIds = new Set();
  var state = loadState();

  var navItems = [
    { id: "dashboard", label: "Painel", icon: "dashboard" },
    { id: "orders", label: "Pedidos", icon: "clipboard" },
    { id: "files", label: "Arquivos", icon: "upload" },
    { id: "vector", label: "Vetor", icon: "layers" },
    { id: "laser", label: "Laser", icon: "laser" },
    { id: "reports", label: "Relatorios", icon: "chart" }
  ];

  var services = {
    sticker: "Adesivo",
    banner: "Banner",
    laser: "Logo laser",
    mixed: "Pacote misto"
  };

  var materials = {
    vinyl: "Vinil adesivo",
    canvas: "Lona banner",
    acrylic: "Acrilico",
    mdf: "MDF",
    paper: "Papel especial"
  };

  var orderStatus = [
    { id: "new", label: "Entrada" },
    { id: "art", label: "Arte" },
    { id: "vector", label: "Vetor" },
    { id: "proof", label: "Prova" },
    { id: "production", label: "Producao" },
    { id: "finish", label: "Acabamento" },
    { id: "delivered", label: "Entregue" }
  ];

  var pipelineSteps = [
    "Normalizar imagem",
    "Remover fundo e ruido",
    "Vetorizar com Trace Bitmap",
    "Simplificar nos",
    "Separar corte e gravacao",
    "Validar escala e linhas abertas"
  ];

  var icons = {
    dashboard: '<svg viewBox="0 0 24 24"><path d="M4 13h6V4H4z"></path><path d="M14 20h6V4h-6z"></path><path d="M4 20h6v-3H4z"></path></svg>',
    clipboard: '<svg viewBox="0 0 24 24"><path d="M9 5h6"></path><path d="M9 3h6v4H9z"></path><path d="M7 5H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"></path><path d="M8 12h8"></path><path d="M8 16h5"></path></svg>',
    upload: '<svg viewBox="0 0 24 24"><path d="M12 16V4"></path><path d="m7 9 5-5 5 5"></path><path d="M4 18v1a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-1"></path></svg>',
    layers: '<svg viewBox="0 0 24 24"><path d="m12 3 9 5-9 5-9-5z"></path><path d="m3 12 9 5 9-5"></path><path d="m3 16 9 5 9-5"></path></svg>',
    laser: '<svg viewBox="0 0 24 24"><path d="M4 19h16"></path><path d="M6 19V8h12v11"></path><path d="M9 8V5h6v3"></path><path d="M12 11v5"></path><path d="m10 14 2 2 2-2"></path></svg>',
    chart: '<svg viewBox="0 0 24 24"><path d="M4 19V5"></path><path d="M4 19h16"></path><path d="M8 16v-5"></path><path d="M12 16V8"></path><path d="M16 16v-3"></path></svg>',
    plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14"></path><path d="M5 12h14"></path></svg>',
    plug: '<svg viewBox="0 0 24 24"><path d="M8 6V3"></path><path d="M16 6V3"></path><path d="M6 8h12v4a6 6 0 0 1-12 0z"></path><path d="M12 18v3"></path></svg>',
    search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-4-4"></path></svg>',
    play: '<svg viewBox="0 0 24 24"><path d="m8 5 11 7-11 7z"></path></svg>',
    download: '<svg viewBox="0 0 24 24"><path d="M12 3v12"></path><path d="m7 10 5 5 5-5"></path><path d="M5 21h14"></path></svg>',
    save: '<svg viewBox="0 0 24 24"><path d="M5 3h12l2 2v16H5z"></path><path d="M8 3v6h8"></path><path d="M8 21v-7h8v7"></path></svg>',
    check: '<svg viewBox="0 0 24 24"><path d="m5 12 4 4L19 6"></path></svg>',
    clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"></circle><path d="M12 7v5l3 2"></path></svg>',
    alert: '<svg viewBox="0 0 24 24"><path d="M12 9v4"></path><path d="M12 17h.01"></path><path d="m10 3-8 18h20L14 3z"></path></svg>',
    x: '<svg viewBox="0 0 24 24"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg>',
    package: '<svg viewBox="0 0 24 24"><path d="m12 3 8 4v10l-8 4-8-4V7z"></path><path d="m4 7 8 4 8-4"></path><path d="M12 11v10"></path></svg>',
    image: '<svg viewBox="0 0 24 24"><path d="M4 5h16v14H4z"></path><circle cx="9" cy="10" r="2"></circle><path d="m4 16 4-4 3 3 2-2 7 6"></path></svg>',
    scissors: '<svg viewBox="0 0 24 24"><circle cx="6" cy="7" r="3"></circle><circle cx="6" cy="17" r="3"></circle><path d="m8.5 8.5 10 10"></path><path d="m8.5 15.5 10-10"></path></svg>',
    cpu: '<svg viewBox="0 0 24 24"><path d="M8 8h8v8H8z"></path><path d="M4 10H2"></path><path d="M4 14H2"></path><path d="M22 10h-2"></path><path d="M22 14h-2"></path><path d="M10 4V2"></path><path d="M14 4V2"></path><path d="M10 22v-2"></path><path d="M14 22v-2"></path><path d="M4 4h16v16H4z"></path></svg>',
    grid: '<svg viewBox="0 0 24 24"><path d="M4 4h7v7H4z"></path><path d="M13 4h7v7h-7z"></path><path d="M4 13h7v7H4z"></path><path d="M13 13h7v7h-7z"></path></svg>',
    filter: '<svg viewBox="0 0 24 24"><path d="M4 5h16"></path><path d="M7 12h10"></path><path d="M10 19h4"></path></svg>',
    trash: '<svg viewBox="0 0 24 24"><path d="M4 7h16"></path><path d="M10 11v6"></path><path d="M14 11v6"></path><path d="M6 7l1 14h10l1-14"></path><path d="M9 7V4h6v3"></path></svg>'
  };

  document.addEventListener("DOMContentLoaded", function () {
    document.getElementById("searchIcon").innerHTML = icon("search");
    renderChromeIcons();
    renderNav();
    render();
    bindEvents();

    if ("serviceWorker" in navigator && location.protocol.indexOf("http") === 0) {
      navigator.serviceWorker.register("service-worker.js").catch(function () {});
    }
  });

  function bindEvents() {
    document.addEventListener("click", function (event) {
      var nav = event.target.closest("[data-view]");
      if (nav) {
        event.preventDefault();
        activeView = nav.getAttribute("data-view");
        closeModal();
        renderNav();
        render();
        focusMain();
        return;
      }

      var action = event.target.closest("[data-action]");
      if (!action) return;
      var type = action.getAttribute("data-action");
      var id = action.getAttribute("data-id");

      if (type === "new-order") openOrderModal();
      if (type === "add-logo") openLogoModal();
      if (type === "close-modal") closeModal();
      if (type === "next-status") nextOrderStatus(id);
      if (type === "run-vector") runVectorJob(id);
      if (type === "approve-vector") approveVectorJob(id);
      if (type === "generate-batch") generateBatch();
      if (type === "download-manifest") downloadManifest(id);
      if (type === "open-connector") {
        activeView = "connector";
        renderNav();
        render();
      }
      if (type === "simulate-bridge") simulateBridge();
      if (type === "export-orders") exportOrders();
      if (type === "reset-demo") resetDemo();
      if (type === "save-settings") saveBridgeSettings();
      if (type === "toggle-select-ready") toggleReadySelection(action);
    });

    document.addEventListener("submit", function (event) {
      if (event.target.id === "orderForm") {
        event.preventDefault();
        handleOrderSubmit(event.target);
      }
      if (event.target.id === "logoForm") {
        event.preventDefault();
        handleLogoSubmit(event.target);
      }
    });

    document.addEventListener("input", function (event) {
      if (event.target.id === "globalSearch") {
        query = event.target.value.trim().toLowerCase();
        render();
      }

      if (event.target.name === "order-filter") {
        orderFilter = event.target.value;
        render();
      }

      if (event.target.matches("[data-laser-select]")) {
        var id = event.target.getAttribute("data-laser-select");
        if (event.target.checked) selectedLaserIds.add(id);
        else selectedLaserIds.delete(id);
        renderLaser();
      }

      if (event.target.matches("[data-batch-control]")) {
        var display = document.querySelector('[data-range-value="' + event.target.name + '"]');
        if (display) display.textContent = event.target.value;
        drawBedPreview();
      }
    });

    document.addEventListener("dragover", function (event) {
      var zone = event.target.closest(".dropzone");
      if (!zone) return;
      event.preventDefault();
      zone.classList.add("dragging");
    });

    document.addEventListener("dragleave", function (event) {
      var zone = event.target.closest(".dropzone");
      if (zone) zone.classList.remove("dragging");
    });

    document.addEventListener("drop", function (event) {
      var zone = event.target.closest(".dropzone");
      if (!zone) return;
      event.preventDefault();
      zone.classList.remove("dragging");
      createLogoJobs(Array.prototype.slice.call(event.dataTransfer.files || []));
    });

    document.addEventListener("change", function (event) {
      if (event.target.id === "quickLogoInput") {
        createLogoJobs(Array.prototype.slice.call(event.target.files || []));
        event.target.value = "";
      }
    });
  }

  function renderChromeIcons() {
    document.querySelectorAll("[data-icon]").forEach(function (node) {
      node.innerHTML = icon(node.getAttribute("data-icon"));
    });
  }

  function renderNav() {
    var counts = getCounts();
    var html = navItems.map(function (item) {
      var rawCount = counts[item.id];
      var count = rawCount === "" || rawCount == null ? "" : String(rawCount);
      var countHtml = count ? '<span class="nav-count">' + count + "</span>" : "<span></span>";
      return '<button class="nav-item ' + (activeView === item.id ? "active" : "") + '" type="button" data-view="' + item.id + '">' +
        icon(item.icon) +
        "<span>" + item.label + "</span>" +
        countHtml +
      "</button>";
    }).join("");
    document.getElementById("desktopNav").innerHTML = html;
    document.getElementById("mobileNav").innerHTML = html;
  }

  function render() {
    var main = document.getElementById("mainContent");
    if (activeView === "dashboard") main.innerHTML = renderDashboard();
    if (activeView === "orders") main.innerHTML = renderOrders();
    if (activeView === "files") main.innerHTML = renderFiles();
    if (activeView === "vector") main.innerHTML = renderVector();
    if (activeView === "laser") main.innerHTML = renderLaser();
    if (activeView === "reports") main.innerHTML = renderReports();
    if (activeView === "connector") main.innerHTML = renderConnector();
    renderChromeIcons();
    if (activeView === "laser") requestAnimationFrame(drawBedPreview);
  }

  function renderDashboard() {
    var counts = getCounts();
    var riskOrders = filteredOrders().filter(function (order) { return isRisk(order); }).slice(0, 5);
    var nextOrders = filteredOrders().slice(0, 8);

    return pageHead("Painel de producao", "Acompanhe entrada de pedidos, arquivos em vetorizacao, lote RDWorks e fila do laser.", [
      button("secondary", "export-orders", "download", "CSV pedidos"),
      button("primary", "new-order", "plus", "Novo pedido")
    ]) +
    '<section class="metric-grid">' +
      metric("Pedidos abertos", counts.orders, "ate entrega ou acabamento", "clipboard") +
      metric("Arquivos em vetor", counts.vector, "logos em limpeza ou revisao", "layers") +
      metric("Fila laser", counts.laser, "lotes aguardando maquina", "laser") +
      metric("Prazos em risco", counts.risk, "vencem hoje ou estao atrasados", "alert") +
    "</section>" +
    '<section class="layout-2">' +
      '<div class="panel">' +
        '<div class="panel-head"><div><h2>Esteira de pedidos</h2><p>Fluxo por status, do atendimento ate entrega.</p></div></div>' +
        '<div class="board">' + orderStatus.slice(0, 6).map(function (status) {
          var items = nextOrders.filter(function (order) { return order.status === status.id; }).slice(0, 4);
          return '<div class="board-column">' +
            '<h3><span>' + status.label + '</span><span>' + items.length + '</span></h3>' +
            (items.length ? items.map(renderMiniOrder).join("") : '<div class="empty">Sem pedidos</div>') +
          "</div>";
        }).join("") + "</div>" +
      "</div>" +
      '<div class="panel">' +
        '<div class="panel-head"><div><h2>Atividade recente</h2><p>Automacoes, aprovacoes e lotes.</p></div></div>' +
        '<div class="panel-body"><div class="activity-list">' + state.activity.slice(0, 7).map(renderActivity).join("") + "</div></div>" +
      "</div>" +
    "</section>" +
    '<section class="media-strip">' +
      serviceTile("assets/sticker-shop.png", "Adesivos", "Pedidos com metragem, acabamento, laminacao e entrega.") +
      serviceTile("assets/banner-printer.png", "Banners", "Controle de lona, ilhos, bastao, sangria e producao.") +
      serviceTile("assets/laser-bed.png", "Laser", "Vetorizacao, nesting, corte, gravacao e lote de ate 100 logos.") +
    "</section>" +
    (riskOrders.length ? '<section class="panel" style="margin-top:16px"><div class="panel-head"><div><h2>Prazos sensiveis</h2><p>Itens que precisam de decisao rapida.</p></div></div><div class="panel-body"><div class="job-list">' + riskOrders.map(renderOrderListItem).join("") + "</div></div></section>" : "");
  }

  function renderOrders() {
    var orders = filteredOrders().filter(function (order) {
      if (orderFilter === "all") return true;
      if (orderFilter === "risk") return isRisk(order);
      return order.status === orderFilter;
    });

    return pageHead("Pedidos", "Cadastre, priorize e avance cada trabalho pela esteira da grafica.", [
      button("secondary", "export-orders", "download", "CSV"),
      button("primary", "new-order", "plus", "Novo pedido")
    ]) +
    '<section class="panel">' +
      '<div class="panel-head">' +
        '<div><h2>Carteira ativa</h2><p>' + orders.length + ' pedidos encontrados.</p></div>' +
        renderOrderFilters() +
      "</div>" +
      '<div class="table-wrap">' +
        "<table>" +
          "<thead><tr><th>Pedido</th><th>Servico</th><th>Prazo</th><th>Status</th><th>Valor</th><th>Prioridade</th><th></th></tr></thead>" +
          "<tbody>" + (orders.length ? orders.map(renderOrderRow).join("") : '<tr><td colspan="7"><div class="empty">Nenhum pedido nesse filtro</div></td></tr>') + "</tbody>" +
        "</table>" +
      "</div>" +
    "</section>";
  }

  function renderFiles() {
    var jobs = filteredVectorJobs();
    return pageHead("Arquivos e entrada", "Receba logos, PDFs e imagens, gere tarefas de vetorizacao e conecte cada arquivo ao pedido.", [
      button("primary", "add-logo", "upload", "Adicionar logo")
    ]) +
    '<section class="layout-2">' +
      '<div class="dropzone">' +
        '<div>' +
          icon("upload") +
          "<h2>Solte arquivos aqui</h2>" +
          "<p>PNG, JPG, SVG, PDF ou DXF entram na fila de limpeza e vetorizacao.</p>" +
          '<label class="button primary" for="quickLogoInput">' + icon("upload") + "<span>Selecionar arquivos</span></label>" +
          '<input id="quickLogoInput" type="file" multiple accept=".png,.jpg,.jpeg,.svg,.pdf,.dxf,.ai">' +
          '<div class="file-badge-grid">' +
            '<span class="file-badge">' + icon("image") + " imagem raster</span>" +
            '<span class="file-badge">' + icon("layers") + " SVG/PDF/DXF</span>" +
            '<span class="file-badge">' + icon("cpu") + " IA/Inkscape</span>" +
          "</div>" +
        "</div>" +
      "</div>" +
      '<div class="panel">' +
        '<div class="panel-head"><div><h2>Entrada recente</h2><p>Arquivos recebidos no navegador.</p></div></div>' +
        '<div class="panel-body"><div class="asset-list">' + (jobs.length ? jobs.slice(0, 8).map(renderAssetItem).join("") : '<div class="empty">Sem arquivos adicionados</div>') + "</div></div>" +
      "</div>" +
    "</section>";
  }

  function renderVector() {
    var jobs = filteredVectorJobs();
    var selected = jobs[0] || state.vectorJobs[0];
    return pageHead("Vetorizacao", "Organize a etapa de IA, limpeza no Inkscape, camadas de corte e conferencia antes do laser.", [
      button("primary", "add-logo", "upload", "Adicionar logo")
    ]) +
    '<section class="layout-2">' +
      '<div class="panel">' +
        '<div class="panel-head"><div><h2>Fila de vetores</h2><p>' + jobs.length + ' arquivos na visao atual.</p></div></div>' +
        '<div class="panel-body"><div class="job-list">' + (jobs.length ? jobs.map(renderVectorJob).join("") : '<div class="empty">Nenhum arquivo encontrado</div>') + "</div></div>" +
      "</div>" +
      '<div class="panel">' +
        '<div class="panel-head"><div><h2>Pipeline IA + Inkscape</h2><p>Perfil atual: logos com corte externo e gravacao interna.</p></div></div>' +
        '<div class="panel-body">' + renderPipeline(selected) + "</div>" +
      "</div>" +
    "</section>";
  }

  function renderLaser() {
    var ready = filteredVectorJobs().filter(function (job) {
      return job.status === "ready" || job.status === "queued";
    });
    var selectedCount = Array.from(selectedLaserIds).filter(function (id) {
      return ready.some(function (job) { return job.id === id; });
    }).length;

    var html = pageHead("Laser e RDWorks", "Monte lotes de ate 100 logos, confira o aproveitamento da mesa e gere manifesto para a ponte local.", [
      button("secondary", "download-manifest", "download", "Manifesto"),
      button("primary", "generate-batch", "package", "Gerar lote")
    ]) +
    '<section class="bed-grid">' +
      '<div class="panel">' +
        '<div class="panel-head"><div><h2>Mesa e nesting</h2><p>' + selectedCount + ' de 100 logos selecionados.</p></div><button class="button subtle" type="button" data-action="toggle-select-ready">' + icon("check") + '<span>Selecionar prontos</span></button></div>' +
        '<div class="panel-body">' +
          '<canvas id="bedCanvas" class="bed-preview" width="1120" height="700" aria-label="Previa da mesa de corte"></canvas>' +
          '<div class="file-badge-grid">' +
            '<span class="file-badge">' + icon("scissors") + ' corte: vermelho</span>' +
            '<span class="file-badge">' + icon("layers") + ' gravacao: azul</span>' +
            '<span class="file-badge">' + icon("grid") + ' margem automatica</span>' +
          "</div>" +
        "</div>" +
      "</div>" +
      '<div class="panel">' +
        '<div class="panel-head"><div><h2>Parametros</h2><p>Salvos dentro do manifesto do lote.</p></div></div>' +
        '<div class="panel-body"><div class="form-grid">' +
          field("bedW", "Mesa W mm", '<input data-batch-control name="bedW" type="number" min="100" value="' + state.batchDraft.bedW + '">') +
          field("bedH", "Mesa H mm", '<input data-batch-control name="bedH" type="number" min="100" value="' + state.batchDraft.bedH + '">') +
          field("spacing", "Espaco mm", '<input data-batch-control name="spacing" type="number" min="1" value="' + state.batchDraft.spacing + '">') +
          field("passes", "Passadas", '<input data-batch-control name="passes" type="number" min="1" max="10" value="' + state.batchDraft.passes + '">') +
          '<div class="range field full"><div class="range-head"><span>Potencia</span><strong data-range-value="power">' + state.batchDraft.power + '</strong></div><input data-batch-control name="power" type="range" min="5" max="100" value="' + state.batchDraft.power + '"></div>' +
          '<div class="range field full"><div class="range-head"><span>Velocidade</span><strong data-range-value="speed">' + state.batchDraft.speed + '</strong></div><input data-batch-control name="speed" type="range" min="1" max="500" value="' + state.batchDraft.speed + '"></div>' +
          field("laserMaterial", "Material", '<select data-batch-control name="material">' + options(materials, state.batchDraft.material) + '</select>') +
          field("operation", "Operacao", '<select data-batch-control name="operation"><option value="cut+engrave">Corte + gravacao</option><option value="cut">Somente corte</option><option value="engrave">Somente gravacao</option></select>') +
        "</div></div>" +
      "</div>" +
    "</section>" +
    '<section class="layout-2" style="margin-top:16px">' +
      '<div class="panel">' +
        '<div class="panel-head"><div><h2>Logos prontos</h2><p>Selecao maxima protegida em 100 itens.</p></div></div>' +
        '<div class="panel-body"><div class="job-list">' + (ready.length ? ready.map(renderLaserSelectable).join("") : '<div class="empty">Aprove vetores para liberar a fila do laser</div>') + "</div></div>" +
      "</div>" +
      '<div class="panel">' +
        '<div class="panel-head"><div><h2>Lotes RDWorks</h2><p>Manifestos gerados para importacao local.</p></div></div>' +
        '<div class="panel-body"><div class="batch-list">' + (state.batches.length ? state.batches.slice(0, 8).map(renderBatch).join("") : '<div class="empty">Nenhum lote gerado ainda</div>') + "</div></div>" +
      "</div>" +
    "</section>";

    document.getElementById("mainContent").innerHTML = html;
    renderChromeIcons();
    requestAnimationFrame(drawBedPreview);
    return html;
  }

  function renderReports() {
    var totals = {
      sticker: state.orders.filter(function (o) { return o.service === "sticker"; }).length,
      banner: state.orders.filter(function (o) { return o.service === "banner"; }).length,
      laser: state.orders.filter(function (o) { return o.service === "laser"; }).length,
      mixed: state.orders.filter(function (o) { return o.service === "mixed"; }).length
    };
    var max = Math.max(totals.sticker, totals.banner, totals.laser, totals.mixed, 1);

    return pageHead("Relatorios", "Resumo de carga por servico, aproveitamento e gargalos da operacao.", [
      button("secondary", "export-orders", "download", "CSV pedidos")
    ]) +
    '<section class="report-grid layout-3">' +
      '<div class="panel"><div class="panel-head"><div><h2>Mix de servicos</h2><p>Pedidos cadastrados por tipo.</p></div></div><div class="panel-body">' +
        reportBar("Adesivo", totals.sticker, max) +
        reportBar("Banner", totals.banner, max) +
        reportBar("Laser", totals.laser, max) +
        reportBar("Misto", totals.mixed, max) +
      "</div></div>" +
      '<div class="panel"><div class="panel-head"><div><h2>Qualidade do vetor</h2><p>Media dos arquivos em fila.</p></div></div><div class="panel-body">' +
        metric("Score medio", averageScore() + "%", "limpeza, nos e camadas", "check") +
      "</div></div>" +
      '<div class="panel"><div class="panel-head"><div><h2>Capacidade laser</h2><p>Baseada nos lotes abertos.</p></div></div><div class="panel-body">' +
        metric("Itens no laser", state.batches.reduce(function (sum, b) { return sum + b.items.length; }, 0), "aguardando ou finalizados", "laser") +
      "</div></div>" +
    "</section>" +
    '<section class="panel" style="margin-top:16px"><div class="panel-head"><div><h2>Recomendacoes de producao</h2><p>Prioridades calculadas pela carteira atual.</p></div></div><div class="panel-body"><div class="activity-list">' +
      renderRecommendation("Vetores com score abaixo de 85 devem passar por revisao humana antes do RDWorks.", "alert") +
      renderRecommendation("Agrupe MDF e acrilico em lotes separados para evitar troca constante de foco e potencia.", "package") +
      renderRecommendation("Pedidos mistos com banner + adesivo devem travar prova de arte antes da impressao.", "clipboard") +
    "</div></div></section>";
  }

  function renderConnector() {
    var settings = state.settings;
    return pageHead("Conector local", "Configuracao da ponte que recebe o manifesto, chama Inkscape em lote e prepara a pasta de importacao do RDWorks.", [
      button("secondary", "simulate-bridge", "plug", "Testar"),
      button("primary", "save-settings", "save", "Salvar")
    ]) +
    '<section class="layout-2">' +
      '<div class="panel">' +
        '<div class="panel-head"><div><h2>Ferramentas</h2><p>Caminhos usados pelo agente local no Windows.</p></div></div>' +
        '<div class="panel-body"><div class="form-grid" id="settingsForm">' +
          field("inkscapePath", "Inkscape CLI", '<input id="inkscapePath" value="' + escapeHtml(settings.inkscapePath) + '">') +
          field("rdworksPath", "RDWorks", '<input id="rdworksPath" value="' + escapeHtml(settings.rdworksPath) + '">') +
          field("exportFolder", "Pasta de saida", '<input id="exportFolder" value="' + escapeHtml(settings.exportFolder) + '">') +
          field("aiMode", "IA", '<select id="aiMode"><option value="local"' + selected(settings.aiMode, "local") + '>Local/open source</option><option value="cloud"' + selected(settings.aiMode, "cloud") + '>API externa</option><option value="manual"' + selected(settings.aiMode, "manual") + '>Manual</option></select>') +
          switchField("autoTrace", "Trace automatico", settings.autoTrace) +
          switchField("autoLayers", "Camadas corte/gravacao", settings.autoLayers) +
          switchField("humanReview", "Revisao humana obrigatoria", settings.humanReview) +
          switchField("watchFolder", "Monitorar pasta de entrada", settings.watchFolder) +
        "</div></div>" +
      "</div>" +
      '<div class="panel">' +
        '<div class="panel-head"><div><h2>Manifesto do lote</h2><p>Formato que este app exporta para a automacao local.</p></div></div>' +
        '<div class="panel-body">' +
          '<div class="pipeline">' +
            pipelineItem(1, "Receber arquivos", "PNG/JPG/PDF/SVG entram com cliente, prazo e material.", true, false) +
            pipelineItem(2, "Gerar SVG limpo", "Inkscape CLI aplica trace, simplificacao e dimensoes.", true, false) +
            pipelineItem(3, "Separar camadas", "Corte em vermelho, gravacao em azul e marcas removidas.", true, false) +
            pipelineItem(4, "Criar lote", "Ate 100 logos com nesting, margem e parametros de maquina.", true, false) +
            pipelineItem(5, "Enviar para RDWorks", "Manifesto aponta a pasta pronta para importacao e fila.", false, true) +
          "</div>" +
        "</div>" +
      "</div>" +
    "</section>";
  }

  function pageHead(title, subtitle, actions) {
    return '<div class="page-head">' +
      '<div class="page-title"><h1>' + title + '</h1><p>' + subtitle + '</p></div>' +
      '<div class="top-actions">' + (actions || []).join("") + "</div>" +
    "</div>";
  }

  function metric(label, value, caption, iconName) {
    return '<div class="metric">' +
      '<div class="metric-top"><span>' + label + '</span><span class="metric-icon">' + icon(iconName) + '</span></div>' +
      '<div><div class="metric-value">' + value + '</div><div class="metric-caption">' + caption + '</div></div>' +
    "</div>";
  }

  function serviceTile(src, title, caption) {
    return '<article class="service-tile"><img src="' + src + '" alt=""><div><h3>' + title + '</h3><p>' + caption + '</p></div></article>';
  }

  function renderMiniOrder(order) {
    return '<article class="work-card"><strong>' + escapeHtml(order.client) + '</strong><span>' + services[order.service] + ' - ' + order.quantity + ' un.</span><span>Prazo ' + formatDate(order.deadline) + '</span></article>';
  }

  function renderActivity(item) {
    return '<div class="activity-item"><span class="timeline-icon">' + icon(item.icon || "check") + '</span><div><strong>' + escapeHtml(item.title) + '</strong><span>' + escapeHtml(item.meta) + '</span></div></div>';
  }

  function renderOrderFilters() {
    var opts = [
      ["all", "Todos"],
      ["risk", "Risco"],
      ["new", "Entrada"],
      ["vector", "Vetor"],
      ["production", "Producao"],
      ["finish", "Acab."]
    ];
    return '<div class="segmented" role="radiogroup" aria-label="Filtro de pedidos">' + opts.map(function (opt) {
      return '<label><input class="sr-only" type="radio" name="order-filter" value="' + opt[0] + '"' + (orderFilter === opt[0] ? " checked" : "") + '><button class="' + (orderFilter === opt[0] ? "active" : "") + '" type="button" onclick="this.previousElementSibling.click()">' + opt[1] + "</button></label>";
    }).join("") + "</div>";
  }

  function renderOrderRow(order) {
    return "<tr>" +
      '<td><div class="row-title"><strong>' + escapeHtml(order.client) + '</strong><span>' + escapeHtml(order.id) + ' - ' + escapeHtml(order.fileName || "sem arquivo") + '</span></div></td>' +
      "<td>" + services[order.service] + "<br><span class=\"job-meta\">" + materials[order.material] + "</span></td>" +
      '<td>' + formatDate(order.deadline) + (isRisk(order) ? '<br><span class="status-pill status-risk">' + icon("alert") + "risco</span>" : "") + "</td>" +
      '<td>' + statusPill(order.status, statusLabel(order.status)) + "</td>" +
      '<td>R$ ' + order.value.toLocaleString("pt-BR") + "</td>" +
      '<td><span class="priority ' + order.priority + '"></span> ' + priorityLabel(order.priority) + "</td>" +
      '<td><button class="icon-button" type="button" data-action="next-status" data-id="' + order.id + '" data-tooltip="Avancar status" aria-label="Avancar status">' + icon("play") + "</button></td>" +
    "</tr>";
  }

  function renderOrderListItem(order) {
    return '<div class="job-item">' +
      '<span class="thumb">' + initials(order.client) + '</span>' +
      '<div class="job-main"><strong>' + escapeHtml(order.client) + '</strong><div class="job-meta"><span>' + services[order.service] + '</span><span>' + formatDate(order.deadline) + '</span><span>R$ ' + order.value.toLocaleString("pt-BR") + '</span></div></div>' +
      '<button class="button subtle" type="button" data-action="next-status" data-id="' + order.id + '">' + icon("play") + "<span>Avancar</span></button>" +
    "</div>";
  }

  function renderAssetItem(job) {
    return '<div class="asset-item">' +
      renderThumb(job) +
      '<div class="job-main"><strong>' + escapeHtml(job.client) + '</strong><div class="job-meta"><span>' + escapeHtml(job.fileName) + '</span><span>' + materials[job.material] + '</span></div></div>' +
      statusPill(job.status, vectorStatusLabel(job.status)) +
    "</div>";
  }

  function renderVectorJob(job) {
    var action = job.status === "ready"
      ? '<button class="button secondary" type="button" data-action="approve-vector" data-id="' + job.id + '">' + icon("check") + "<span>Aprovado</span></button>"
      : '<button class="button primary" type="button" data-action="run-vector" data-id="' + job.id + '"' + (job.status === "running" ? " disabled" : "") + '>' + icon("play") + "<span>Rodar</span></button>";

    return '<div class="job-item">' +
      renderThumb(job) +
      '<div class="job-main"><strong>' + escapeHtml(job.client) + '</strong><div class="job-meta"><span>' + escapeHtml(job.fileName) + '</span><span>' + job.width + 'x' + job.height + ' mm</span><span>' + materials[job.material] + '</span></div><div class="job-meta"><span class="score"><span style="width:' + job.score + '%"></span></span><span>score ' + job.score + '%</span></div></div>' +
      '<div style="display:grid; gap:8px; justify-items:end">' + statusPill(job.status, vectorStatusLabel(job.status)) + action + "</div>" +
    "</div>";
  }

  function renderPipeline(job) {
    if (!job) return '<div class="empty">Selecione ou adicione um logo para ver o pipeline</div>';
    var current = job.pipelineStep || 0;
    return '<div class="pipeline">' + pipelineSteps.map(function (step, index) {
      return pipelineItem(index + 1, step, pipelineCaption(index), index < current || job.status === "ready" || job.status === "queued", index === current && job.status === "running");
    }).join("") + "</div>";
  }

  function pipelineItem(number, title, caption, done, active) {
    return '<div class="pipeline-step ' + (done ? "done" : "") + " " + (active ? "active" : "") + '">' +
      '<span class="step-dot">' + (done ? icon("check") : number) + '</span>' +
      '<div><strong>' + title + '</strong><div class="job-meta">' + caption + '</div></div>' +
      (active ? statusPill("running", "rodando") : "") +
    "</div>";
  }

  function pipelineCaption(index) {
    return [
      "DPI, contraste, tamanho real e orientacao.",
      "Mascara limpa para trace mais preciso.",
      "Potrace/Inkscape gera caminho vetorial.",
      "Reduz excesso de pontos e suaviza curvas.",
      "Layers nomeados: CUT_RED e ENGRAVE_BLUE.",
      "Confere escala, linhas abertas e sobreposicao."
    ][index];
  }

  function renderLaserSelectable(job) {
    var checked = selectedLaserIds.has(job.id) ? " checked" : "";
    var disabled = !selectedLaserIds.has(job.id) && selectedLaserIds.size >= 100 ? " disabled" : "";
    return '<label class="check-row">' +
      '<input type="checkbox" data-laser-select="' + job.id + '"' + checked + disabled + '>' +
      renderThumb(job) +
      '<span class="job-main"><strong>' + escapeHtml(job.client) + '</strong><span class="job-meta">' + escapeHtml(job.fileName) + ' - ' + job.width + 'x' + job.height + ' mm</span></span>' +
      statusPill(job.status, vectorStatusLabel(job.status)) +
    "</label>";
  }

  function renderBatch(batch) {
    return '<div class="batch-item">' +
      '<span class="thumb">' + icon("package") + '</span>' +
      '<div class="batch-main"><strong>' + escapeHtml(batch.name) + '</strong><div class="batch-meta"><span>' + batch.items.length + ' logos</span><span>' + materials[batch.material] + '</span><span>' + batch.power + '% / ' + batch.speed + 'mm/s</span></div></div>' +
      '<button class="icon-button" type="button" data-action="download-manifest" data-id="' + batch.id + '" data-tooltip="Baixar manifesto" aria-label="Baixar manifesto">' + icon("download") + "</button>" +
    "</div>";
  }

  function renderThumb(job) {
    if (job.preview) return '<span class="thumb"><img src="' + job.preview + '" alt=""></span>';
    return '<span class="thumb">' + initials(job.client || job.fileName) + '</span>';
  }

  function statusPill(status, label) {
    var iconName = status === "risk" || status === "review" ? "alert" : status === "ready" || status === "delivered" || status === "done" ? "check" : status === "running" ? "cpu" : "clock";
    return '<span class="status-pill status-' + status + '">' + icon(iconName) + label + "</span>";
  }

  function reportBar(label, value, max) {
    var pct = Math.round((value / max) * 100);
    return '<div class="report-bar"><span>' + label + '</span><span class="bar-track"><span class="bar-fill" style="width:' + pct + '%"></span></span><strong>' + value + "</strong></div>";
  }

  function renderRecommendation(text, iconName) {
    return '<div class="activity-item"><span class="timeline-icon">' + icon(iconName) + '</span><div><strong>' + text + '</strong><span>Atualizado pela carteira local</span></div></div>';
  }

  function openOrderModal() {
    var today = new Date();
    today.setDate(today.getDate() + 3);
    openModal("Novo pedido", '<form id="orderForm">' +
      '<div class="form-grid">' +
        field("client", "Cliente", '<input name="client" required placeholder="Ex: Padaria Aurora">') +
        field("service", "Servico", '<select name="service">' + options(services, "laser") + '</select>') +
        field("fileName", "Arquivo", '<input name="fileName" placeholder="logo-cliente.png">') +
        field("material", "Material", '<select name="material">' + options(materials, "acrylic") + '</select>') +
        field("width", "Largura mm", '<input name="width" type="number" min="1" value="80">') +
        field("height", "Altura mm", '<input name="height" type="number" min="1" value="45">') +
        field("quantity", "Quantidade", '<input name="quantity" type="number" min="1" value="20">') +
        field("deadline", "Prazo", '<input name="deadline" type="date" value="' + isoDate(today) + '">') +
        field("priority", "Prioridade", '<select name="priority"><option value="normal">Normal</option><option value="medium">Media</option><option value="high">Alta</option></select>') +
        field("value", "Valor R$", '<input name="value" type="number" min="0" value="680">') +
        field("notes", "Observacoes", '<textarea name="notes" placeholder="Acabamento, cor, entrega, revisao de arte"></textarea>', "full") +
      "</div>" +
      '<div class="modal-actions"><button class="button secondary" type="button" data-action="close-modal">Cancelar</button><button class="button primary" type="submit">' + icon("save") + "<span>Salvar</span></button></div>" +
    "</form>");
  }

  function openLogoModal() {
    openModal("Adicionar logo para vetor", '<form id="logoForm">' +
      '<div class="form-grid">' +
        field("client", "Cliente", '<input name="client" required placeholder="Ex: Studio Lima">') +
        field("file", "Arquivo", '<input name="file" type="file" accept=".png,.jpg,.jpeg,.svg,.pdf,.dxf,.ai">') +
        field("material", "Material", '<select name="material">' + options(materials, "mdf") + '</select>') +
        field("quantity", "Copias", '<input name="quantity" type="number" min="1" value="12">') +
        field("width", "Largura mm", '<input name="width" type="number" min="1" value="70">') +
        field("height", "Altura mm", '<input name="height" type="number" min="1" value="50">') +
      "</div>" +
      '<div class="modal-actions"><button class="button secondary" type="button" data-action="close-modal">Cancelar</button><button class="button primary" type="submit">' + icon("upload") + "<span>Adicionar</span></button></div>" +
    "</form>");
  }

  function openModal(title, body) {
    document.getElementById("modalRoot").innerHTML = '<div class="modal-backdrop" role="dialog" aria-modal="true">' +
      '<div class="modal">' +
        '<div class="modal-head"><h2>' + title + '</h2><button class="icon-button" type="button" data-action="close-modal" aria-label="Fechar">' + icon("x") + '</button></div>' +
        '<div class="modal-body">' + body + "</div>" +
      "</div>" +
    "</div>";
  }

  function closeModal() {
    document.getElementById("modalRoot").innerHTML = "";
  }

  function handleOrderSubmit(form) {
    var data = new FormData(form);
    var order = {
      id: uid("PED"),
      client: clean(data.get("client")),
      service: data.get("service"),
      fileName: clean(data.get("fileName")) || "arquivo-a-receber",
      material: data.get("material"),
      width: Number(data.get("width") || 0),
      height: Number(data.get("height") || 0),
      quantity: Number(data.get("quantity") || 1),
      deadline: data.get("deadline") || isoDate(new Date()),
      priority: data.get("priority"),
      value: Number(data.get("value") || 0),
      notes: clean(data.get("notes")),
      status: data.get("service") === "laser" ? "vector" : "art",
      createdAt: new Date().toISOString()
    };
    state.orders.unshift(order);

    if (order.service === "laser" || order.service === "mixed") {
      state.vectorJobs.unshift(vectorFromOrder(order));
    }

    pushActivity("Pedido criado", order.client + " entrou como " + services[order.service], "clipboard");
    saveState();
    closeModal();
    renderNav();
    render();
    toast("Pedido salvo", order.client + " foi adicionado a carteira.");
  }

  function handleLogoSubmit(form) {
    var file = form.elements.file.files[0];
    var data = new FormData(form);
    var job = {
      id: uid("VET"),
      client: clean(data.get("client")),
      fileName: file ? file.name : "logo-sem-arquivo.png",
      material: data.get("material"),
      quantity: Number(data.get("quantity") || 1),
      width: Number(data.get("width") || 70),
      height: Number(data.get("height") || 50),
      status: "pending",
      score: 42,
      pipelineStep: 0,
      createdAt: new Date().toISOString(),
      preview: ""
    };

    readPreview(file).then(function (preview) {
      job.preview = preview;
      state.vectorJobs.unshift(job);
      pushActivity("Logo recebido", job.client + " entrou na vetorizacao", "upload");
      saveState();
      closeModal();
      activeView = "vector";
      renderNav();
      render();
      toast("Arquivo adicionado", "Logo pronto para IA + Inkscape.");
    });
  }

  function createLogoJobs(files) {
    if (!files.length) return;
    Promise.all(files.map(function (file) {
      return readPreview(file).then(function (preview) {
        return {
          id: uid("VET"),
          client: filenameClient(file.name),
          fileName: file.name,
          material: "mdf",
          quantity: 1,
          width: 70,
          height: 50,
          status: "pending",
          score: 38,
          pipelineStep: 0,
          createdAt: new Date().toISOString(),
          preview: preview
        };
      });
    })).then(function (jobs) {
      state.vectorJobs = jobs.concat(state.vectorJobs);
      pushActivity("Arquivos recebidos", jobs.length + " item(ns) entraram na fila", "upload");
      saveState();
      activeView = "vector";
      renderNav();
      render();
      toast("Entrada concluida", jobs.length + " arquivo(s) adicionados.");
    });
  }

  function nextOrderStatus(id) {
    var order = state.orders.find(function (item) { return item.id === id; });
    if (!order) return;
    var index = orderStatus.findIndex(function (status) { return status.id === order.status; });
    var next = orderStatus[Math.min(index + 1, orderStatus.length - 1)];
    order.status = next.id;
    pushActivity("Status atualizado", order.client + " agora esta em " + next.label, "play");
    saveState();
    renderNav();
    render();
  }

  function runVectorJob(id) {
    var job = state.vectorJobs.find(function (item) { return item.id === id; });
    if (!job || job.status === "running") return;
    job.status = "running";
    job.pipelineStep = 0;
    saveState();
    render();

    var step = 0;
    var timer = setInterval(function () {
      step += 1;
      job.pipelineStep = step;
      job.score = Math.min(96, job.score + 8 + Math.round(Math.random() * 5));
      if (step >= pipelineSteps.length) {
        clearInterval(timer);
        job.status = job.score >= 86 ? "ready" : "review";
        job.pipelineStep = pipelineSteps.length;
        job.vectorFile = job.fileName.replace(/\.[^.]+$/, "") + "-laser.svg";
        pushActivity("Vetor processado", job.client + " gerou " + job.vectorFile, "layers");
      }
      saveState();
      renderNav();
      render();
    }, 520);
  }

  function approveVectorJob(id) {
    var job = state.vectorJobs.find(function (item) { return item.id === id; });
    if (!job) return;
    job.status = "queued";
    selectedLaserIds.add(job.id);
    pushActivity("Logo liberado", job.client + " entrou na selecao do laser", "check");
    saveState();
    activeView = "laser";
    renderNav();
    render();
  }

  function toggleReadySelection() {
    var ready = state.vectorJobs.filter(function (job) { return job.status === "ready" || job.status === "queued"; }).slice(0, 100);
    var allSelected = ready.every(function (job) { return selectedLaserIds.has(job.id); });
    if (allSelected) ready.forEach(function (job) { selectedLaserIds.delete(job.id); });
    else ready.forEach(function (job) { selectedLaserIds.add(job.id); });
    renderLaser();
  }

  function generateBatch() {
    syncBatchDraftFromDom();
    var items = Array.from(selectedLaserIds).map(function (id) {
      return state.vectorJobs.find(function (job) { return job.id === id; });
    }).filter(Boolean).slice(0, 100);

    if (!items.length) {
      toast("Selecione logos", "A fila precisa de pelo menos um logo pronto.");
      return;
    }

    var batch = {
      id: uid("LOT"),
      name: "Lote " + new Date().toLocaleDateString("pt-BR") + " " + String(state.batches.length + 1).padStart(2, "0"),
      createdAt: new Date().toISOString(),
      material: state.batchDraft.material,
      operation: state.batchDraft.operation,
      bedW: Number(state.batchDraft.bedW),
      bedH: Number(state.batchDraft.bedH),
      spacing: Number(state.batchDraft.spacing),
      passes: Number(state.batchDraft.passes),
      power: Number(state.batchDraft.power),
      speed: Number(state.batchDraft.speed),
      status: "waiting",
      items: items.map(function (job, index) {
        job.status = "queued";
        return {
          index: index + 1,
          id: job.id,
          client: job.client,
          sourceFile: job.fileName,
          vectorFile: job.vectorFile || job.fileName.replace(/\.[^.]+$/, "") + "-laser.svg",
          width: job.width,
          height: job.height,
          quantity: job.quantity,
          material: job.material,
          layers: { cut: "CUT_RED", engrave: "ENGRAVE_BLUE" }
        };
      })
    };

    state.batches.unshift(batch);
    pushActivity("Lote gerado", batch.items.length + " logos preparados para RDWorks", "package");
    saveState();
    renderNav();
    renderLaser();
    toast("Lote criado", "Manifesto pronto para baixar.");
  }

  function downloadManifest(id) {
    syncBatchDraftFromDom();
    var batch = id ? state.batches.find(function (item) { return item.id === id; }) : state.batches[0];
    if (!batch) {
      toast("Sem lote", "Gere um lote antes de baixar o manifesto.");
      return;
    }

    var manifest = {
      schema: "printflow.rdworks.batch.v1",
      generatedAt: new Date().toISOString(),
      batch: batch,
      bridge: state.settings,
      automationPlan: [
        "Validar arquivos de entrada e nomes de cliente",
        "Executar Inkscape CLI em modo lote para normalizar SVG/DXF",
        "Aplicar camadas CUT_RED e ENGRAVE_BLUE",
        "Montar pasta de importacao com manifest.json e arquivos vetoriais",
        "Abrir/importar lote no RDWorks pelo agente local do Windows"
      ]
    };

    downloadJson(batch.id.toLowerCase() + "-manifesto-rdworks.json", manifest);
    toast("Manifesto baixado", batch.name + " salvo em JSON.");
  }

  function exportOrders() {
    var header = ["id", "cliente", "servico", "material", "status", "quantidade", "prazo", "valor"];
    var rows = state.orders.map(function (order) {
      return [order.id, order.client, services[order.service], materials[order.material], statusLabel(order.status), order.quantity, order.deadline, order.value];
    });
    var csv = [header].concat(rows).map(function (row) {
      return row.map(function (cell) { return '"' + String(cell).replace(/"/g, '""') + '"'; }).join(",");
    }).join("\n");
    downloadBlob("pedidos-printflow.csv", csv, "text/csv;charset=utf-8");
  }

  function simulateBridge() {
    pushActivity("Conector testado", "Manifesto aceito pela ponte local", "plug");
    saveState();
    renderNav();
    render();
    toast("Conector OK", "Configuracao pronta para receber manifesto.");
  }

  function saveBridgeSettings() {
    var form = document.getElementById("settingsForm");
    if (!form) return;
    state.settings = {
      inkscapePath: document.getElementById("inkscapePath").value,
      rdworksPath: document.getElementById("rdworksPath").value,
      exportFolder: document.getElementById("exportFolder").value,
      aiMode: document.getElementById("aiMode").value,
      autoTrace: document.getElementById("autoTrace").checked,
      autoLayers: document.getElementById("autoLayers").checked,
      humanReview: document.getElementById("humanReview").checked,
      watchFolder: document.getElementById("watchFolder").checked
    };
    pushActivity("Configuracao salva", "Ponte local atualizada", "save");
    saveState();
    toast("Configuracao salva", "Caminhos e perfis foram atualizados.");
  }

  function drawBedPreview() {
    var canvas = document.getElementById("bedCanvas");
    if (!canvas) return;
    syncBatchDraftFromDom();
    var ctx = canvas.getContext("2d");
    var w = canvas.width;
    var h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#f7f9fb";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#cbd3dd";
    ctx.lineWidth = 2;
    roundRect(ctx, 28, 28, w - 56, h - 56, 14);
    ctx.stroke();

    var jobs = Array.from(selectedLaserIds).map(function (id) {
      return state.vectorJobs.find(function (job) { return job.id === id; });
    }).filter(Boolean).slice(0, 100);

    var padding = 48;
    var x = padding;
    var y = padding;
    var rowH = 0;
    var scale = Math.min((w - padding * 2) / Number(state.batchDraft.bedW || 900), (h - padding * 2) / Number(state.batchDraft.bedH || 600));
    var spacing = Number(state.batchDraft.spacing || 6) * scale;

    jobs.forEach(function (job) {
      var itemW = Math.max(28, job.width * scale);
      var itemH = Math.max(20, job.height * scale);
      if (x + itemW > w - padding) {
        x = padding;
        y += rowH + spacing;
        rowH = 0;
      }
      if (y + itemH > h - padding) return;
      var hue = hash(job.id) % 360;
      ctx.fillStyle = "hsla(" + hue + ", 58%, 54%, 0.12)";
      ctx.strokeStyle = "#cf4b3d";
      ctx.lineWidth = 2;
      roundRect(ctx, x, y, itemW, itemH, 7);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "#3f5fd7";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x + itemW * 0.22, y + itemH * 0.62);
      ctx.bezierCurveTo(x + itemW * 0.32, y + itemH * 0.16, x + itemW * 0.7, y + itemH * 0.16, x + itemW * 0.78, y + itemH * 0.62);
      ctx.stroke();
      ctx.fillStyle = "#202329";
      ctx.font = "12px system-ui";
      ctx.fillText(job.client.slice(0, 12), x + 7, y + itemH - 7);
      x += itemW + spacing;
      rowH = Math.max(rowH, itemH);
    });

    if (!jobs.length) {
      ctx.fillStyle = "#68707d";
      ctx.font = "600 22px system-ui";
      ctx.textAlign = "center";
      ctx.fillText("Selecione logos prontos para visualizar o lote", w / 2, h / 2);
      ctx.textAlign = "left";
    }
  }

  function syncBatchDraftFromDom() {
    var controls = document.querySelectorAll("[data-batch-control]");
    controls.forEach(function (control) {
      state.batchDraft[control.name] = control.value;
    });
    saveState();
  }

  function resetDemo() {
    localStorage.removeItem(STORAGE_KEY);
    state = seedState();
    selectedLaserIds = new Set();
    saveState();
    renderNav();
    render();
    toast("Dados restaurados", "A carteira voltou para o exemplo inicial.");
  }

  function filteredOrders() {
    var orders = state.orders.slice();
    if (!query) return orders;
    return orders.filter(function (order) {
      return [order.client, order.id, order.fileName, services[order.service], materials[order.material]].join(" ").toLowerCase().indexOf(query) >= 0;
    });
  }

  function filteredVectorJobs() {
    var jobs = state.vectorJobs.slice();
    if (!query) return jobs;
    return jobs.filter(function (job) {
      return [job.client, job.fileName, job.id, materials[job.material]].join(" ").toLowerCase().indexOf(query) >= 0;
    });
  }

  function getCounts() {
    return {
      dashboard: "",
      orders: state.orders.filter(function (o) { return o.status !== "delivered"; }).length,
      files: state.vectorJobs.length,
      vector: state.vectorJobs.filter(function (j) { return j.status !== "queued"; }).length,
      laser: state.batches.filter(function (b) { return b.status !== "done"; }).length,
      reports: "",
      risk: state.orders.filter(isRisk).length
    };
  }

  function vectorFromOrder(order) {
    return {
      id: uid("VET"),
      client: order.client,
      fileName: order.fileName,
      material: order.material,
      quantity: order.quantity,
      width: order.width,
      height: order.height,
      status: "pending",
      score: 44,
      pipelineStep: 0,
      createdAt: new Date().toISOString(),
      orderId: order.id,
      preview: ""
    };
  }

  function field(id, label, control, extraClass) {
    return '<div class="field ' + (extraClass || "") + '"><label for="' + id + '">' + label + '</label>' + control + "</div>";
  }

  function switchField(id, label, checked) {
    return '<div class="switch"><label for="' + id + '">' + label + '</label><input id="' + id + '" type="checkbox"' + (checked ? " checked" : "") + "></div>";
  }

  function button(kind, action, iconName, label) {
    return '<button class="button ' + kind + '" type="button" data-action="' + action + '">' + icon(iconName) + "<span>" + label + "</span></button>";
  }

  function options(map, current) {
    return Object.keys(map).map(function (key) {
      return '<option value="' + key + '"' + selected(current, key) + ">" + map[key] + "</option>";
    }).join("");
  }

  function selected(current, key) {
    return current === key ? " selected" : "";
  }

  function icon(name) {
    return icons[name] || icons.check;
  }

  function statusLabel(status) {
    var found = orderStatus.find(function (item) { return item.id === status; });
    return found ? found.label : status;
  }

  function vectorStatusLabel(status) {
    return {
      pending: "pendente",
      running: "rodando",
      review: "revisao",
      ready: "pronto",
      queued: "na fila"
    }[status] || status;
  }

  function priorityLabel(priority) {
    return { high: "Alta", medium: "Media", normal: "Normal" }[priority] || "Normal";
  }

  function isRisk(order) {
    if (order.status === "delivered") return false;
    var today = new Date();
    today.setHours(0, 0, 0, 0);
    var due = new Date(order.deadline + "T00:00:00");
    var diff = Math.ceil((due - today) / 86400000);
    return diff <= 1 || order.priority === "high";
  }

  function averageScore() {
    if (!state.vectorJobs.length) return 0;
    return Math.round(state.vectorJobs.reduce(function (sum, job) { return sum + Number(job.score || 0); }, 0) / state.vectorJobs.length);
  }

  function pushActivity(title, meta, iconName) {
    state.activity.unshift({ title: title, meta: meta + " - " + new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }), icon: iconName });
    state.activity = state.activity.slice(0, 30);
  }

  function readPreview(file) {
    return new Promise(function (resolve) {
      if (!file || !/^image\//.test(file.type) || file.size > 750000) {
        resolve("");
        return;
      }
      var reader = new FileReader();
      reader.onload = function () { resolve(reader.result); };
      reader.onerror = function () { resolve(""); };
      reader.readAsDataURL(file);
    });
  }

  function downloadJson(filename, data) {
    downloadBlob(filename, JSON.stringify(data, null, 2), "application/json");
  }

  function downloadBlob(filename, content, type) {
    var blob = new Blob([content], { type: type });
    var url = URL.createObjectURL(blob);
    var link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  function toast(title, message) {
    var root = document.getElementById("toastRoot");
    var node = document.createElement("div");
    node.className = "toast";
    node.innerHTML = "<strong>" + title + "</strong><span>" + message + "</span>";
    root.appendChild(node);
    setTimeout(function () { node.remove(); }, 3600);
  }

  function focusMain() {
    document.getElementById("mainContent").focus({ preventScroll: true });
  }

  function formatDate(iso) {
    return new Date(iso + "T00:00:00").toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
  }

  function isoDate(date) {
    return date.toISOString().slice(0, 10);
  }

  function uid(prefix) {
    return prefix + "-" + Math.random().toString(36).slice(2, 6).toUpperCase();
  }

  function initials(text) {
    return clean(text).split(/\s+/).filter(Boolean).slice(0, 2).map(function (part) { return part[0]; }).join("").toUpperCase() || "PF";
  }

  function filenameClient(name) {
    return clean(name).replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").replace(/\b\w/g, function (char) { return char.toUpperCase(); });
  }

  function clean(value) {
    return String(value || "").trim();
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (char) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[char];
    });
  }

  function hash(value) {
    var h = 0;
    for (var i = 0; i < value.length; i += 1) h = ((h << 5) - h) + value.charCodeAt(i);
    return Math.abs(h);
  }

  function roundRect(ctx, x, y, width, height, radius) {
    var r = Math.min(radius, width / 2, height / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + width, y, x + width, y + height, r);
    ctx.arcTo(x + width, y + height, x, y + height, r);
    ctx.arcTo(x, y + height, x, y, r);
    ctx.arcTo(x, y, x + width, y, r);
    ctx.closePath();
  }

  function loadState() {
    try {
      var saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved && saved.orders && saved.vectorJobs) return saved;
    } catch (error) {}
    var seeded = seedState();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
    return seeded;
  }

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function seedState() {
    var today = new Date();
    var d1 = new Date(today); d1.setDate(today.getDate() + 1);
    var d2 = new Date(today); d2.setDate(today.getDate() + 3);
    var d3 = new Date(today); d3.setDate(today.getDate() + 5);
    var d4 = new Date(today); d4.setDate(today.getDate() + 7);
    var d5 = new Date(today); d5.setDate(today.getDate() + 2);

    return {
      orders: [
        { id: "PED-2048", client: "Padaria Aurora", service: "sticker", fileName: "etiqueta-pao-mel.pdf", material: "vinyl", width: 60, height: 40, quantity: 500, deadline: isoDate(d2), priority: "medium", value: 420, status: "production", notes: "", createdAt: today.toISOString() },
        { id: "PED-2049", client: "Studio Lima", service: "laser", fileName: "studio-lima-logo.png", material: "mdf", width: 80, height: 55, quantity: 40, deadline: isoDate(d1), priority: "high", value: 920, status: "vector", notes: "", createdAt: today.toISOString() },
        { id: "PED-2050", client: "Construtora Norte", service: "banner", fileName: "fachada-feira.ai", material: "canvas", width: 2000, height: 900, quantity: 2, deadline: isoDate(d3), priority: "normal", value: 680, status: "art", notes: "", createdAt: today.toISOString() },
        { id: "PED-2051", client: "Cafe Arco", service: "mixed", fileName: "cafe-arco-pack.zip", material: "acrylic", width: 95, height: 60, quantity: 25, deadline: isoDate(d4), priority: "normal", value: 1380, status: "proof", notes: "", createdAt: today.toISOString() },
        { id: "PED-2052", client: "Clinica Sorrir", service: "laser", fileName: "sorrir-marca.jpg", material: "acrylic", width: 120, height: 75, quantity: 18, deadline: isoDate(d5), priority: "medium", value: 760, status: "vector", notes: "", createdAt: today.toISOString() }
      ],
      vectorJobs: [
        { id: "VET-A91F", client: "Studio Lima", fileName: "studio-lima-logo.png", material: "mdf", quantity: 40, width: 80, height: 55, status: "ready", score: 94, pipelineStep: 6, vectorFile: "studio-lima-logo-laser.svg", createdAt: today.toISOString(), orderId: "PED-2049", preview: "" },
        { id: "VET-B77C", client: "Cafe Arco", fileName: "cafe-arco-pack.zip", material: "acrylic", quantity: 25, width: 95, height: 60, status: "review", score: 78, pipelineStep: 5, vectorFile: "cafe-arco-logo-laser.svg", createdAt: today.toISOString(), orderId: "PED-2051", preview: "" },
        { id: "VET-C31D", client: "Clinica Sorrir", fileName: "sorrir-marca.jpg", material: "acrylic", quantity: 18, width: 120, height: 75, status: "pending", score: 46, pipelineStep: 0, vectorFile: "", createdAt: today.toISOString(), orderId: "PED-2052", preview: "" },
        { id: "VET-D04E", client: "Academia Forma", fileName: "forma-logo.png", material: "mdf", quantity: 12, width: 70, height: 50, status: "ready", score: 91, pipelineStep: 6, vectorFile: "forma-logo-laser.svg", createdAt: today.toISOString(), preview: "" }
      ],
      batches: [],
      batchDraft: { bedW: 900, bedH: 600, spacing: 8, passes: 1, power: 62, speed: 140, material: "mdf", operation: "cut+engrave" },
      settings: {
        inkscapePath: "C:\\Program Files\\Inkscape\\bin\\inkscape.com",
        rdworksPath: "C:\\RDWorksV8\\RDWorks.exe",
        exportFolder: "C:\\PrintFlow\\RDWorksQueue",
        aiMode: "local",
        autoTrace: true,
        autoLayers: true,
        humanReview: true,
        watchFolder: true
      },
      activity: [
        { title: "Fila inicial carregada", meta: "Pedidos de exemplo criados", icon: "dashboard" },
        { title: "Studio Lima aprovado", meta: "Vetor pronto para lote", icon: "check" },
        { title: "Cafe Arco em revisao", meta: "Score abaixo de 85", icon: "alert" }
      ]
    };
  }
})();
