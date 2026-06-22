// script.js — Lógica do Dashboard (Sincronizado estritamente com o main.py)
// ─────────────────────────────────────────────────────────────────────────────

// ── 1. Configurações de Conexão ──────────────────────────────────────────────
const BROKER = "ws://10.132.112.4:9001";
const TOPICO = "senai/grupo2/prevencao-acidentes";
const CLIENT_ID = "dashboard_" + Math.random().toString(16).slice(2, 8);

// ── 2. Elementos do HTML / Mapeamento do Layout ──────────────────────────────
// AJUSTADO: usando querySelector com classes/estrutura, já que o HTML atual
// não tem todos os IDs que o script original esperava.
const statusTexto = document.getElementById("statusRede");

// "Aguardando Conexão IoT..." -> <h2 class="hero-title">
const painelStatusGeral = document.querySelector(".hero-title");

const picoStatusText = document.getElementById("picoStatusText");

// <p class="ultrason-value">---</p>
const picoDistanciaTexto = document.querySelector(".ultrason-value");

const logContainer = document.getElementById("logContainer");

// Elementos de Controle Visual do Card (CSS Dinâmico)
// <article class="glass-panel sensor-card border-yellow"> -> o único .sensor-card do layout
const picoCard = document.querySelector(".sensor-card");

// label dentro do card do sensor (o primeiro .card-tag-label que está dentro do .sensor-card)
const picoCardLabel = picoCard
  ? picoCard.querySelector(".card-tag-label")
  : null;

// ícone dentro do header do card do sensor
const picoIcon = picoCard
  ? picoCard.querySelector(".sensor-card-header .material-symbols-outlined")
  : null;

// Variável global de estado para agrupar as duas transmissões consecutivas do Pico
let ultimoTipoDetectado = "";

// ── 3. Funções de Atualização da Interface ───────────────────────────────────

function atualizarStatus(conectado) {
  if (statusTexto) {
    statusTexto.textContent = conectado ? "ONLINE" : "DESCONECTADO";
    statusTexto.style.color = conectado
      ? "var(--primary-fixed-dim)"
      : "var(--error-bg)";
  }
  if (painelStatusGeral) {
    painelStatusGeral.textContent = conectado
      ? "SISTEMA OPERACIONAL"
      : "Aguardando Conexão...";
  }
}

function adicionarLogDoPico(tipo, velocidade, corHora) {
  const hora = new Date().toLocaleTimeString("pt-BR");

  // AJUSTADO: classe do placeholder no HTML atual é "animation-placeholder"
  const placeholder = logContainer.querySelector(".animation-placeholder");
  if (placeholder) placeholder.remove();

  const novoLog = document.createElement("div");
  novoLog.className = "log-entry";
  novoLog.innerHTML = `
        <p class="log-time ${corHora}">[${hora}]</p>
        <p class="log-msg">${tipo} Detectado</p>
        <p class="log-sub">Módulo: Pico 2W • Radar: ${velocidade}</p>
    `;

  logContainer.insertBefore(novoLog, logContainer.firstChild);

  if (logContainer.children.length > 4) {
    logContainer.removeChild(logContainer.lastChild);
  }
}

// ── 4. Tratamento de Dados (Casamento estrito com as strings do Python) ──────
// AJUSTADO: o Pico envia TIPO e VEL em DUAS mensagens MQTT separadas
// (confirmado pelo log [MQTT RAW]: cada payload só tem um dos dois campos).
// Por isso guardamos o tipo recebido e só renderizamos quando a VEL chegar.
function exibirMensagem(topico, mensagem) {
  const payload = mensagem.trim();

  // Mensagem 1: contém apenas o TIPO
  if (payload.includes("TIPO:")) {
    ultimoTipoDetectado = payload
      .replace("[PUB]", "")
      .replace("TIPO:", "")
      .replace(".", "")
      .trim();
    return; // espera a próxima mensagem (VEL) antes de atualizar a tela
  }

  // Mensagem 2: contém apenas a VEL — aqui finalmente atualizamos a interface
  if (payload.includes("VEL:")) {
    const velocidadeTexto = payload.replace("VEL:", "").trim();

    // Se por algum motivo a VEL chegou sem um TIPO antes, não quebra a tela
    const tipo = ultimoTipoDetectado || "DESCONHECIDO";

    if (tipo === "ANIMAL SILVESTRE") {
      if (picoStatusText) picoStatusText.textContent = "ANIMAL NA PISTA";
      if (picoDistanciaTexto) {
        picoDistanciaTexto.textContent = velocidadeTexto;
        picoDistanciaTexto.style.color = "var(--accent-yellow)";
      }

      if (picoCard)
        picoCard.className = "glass-panel sensor-card border-yellow";
      if (picoCardLabel) picoCardLabel.className = "card-tag-label text-yellow";
      if (picoIcon)
        picoIcon.className = "material-symbols-outlined text-yellow";

      adicionarLogDoPico(tipo, velocidadeTexto, "text-yellow");
    } else {
      if (picoStatusText) picoStatusText.textContent = tipo;
      if (picoDistanciaTexto) {
        picoDistanciaTexto.textContent = velocidadeTexto;
        picoDistanciaTexto.style.color = "var(--primary-fixed-dim)";
      }

      if (picoCard)
        picoCard.className = "glass-panel sensor-card border-primary";
      if (picoCardLabel) picoCardLabel.className = "card-tag-label text-muted";
      if (picoIcon)
        picoIcon.className = "material-symbols-outlined text-primary";

      adicionarLogDoPico(tipo, velocidadeTexto, "text-primary");
    }

    ultimoTipoDetectado = "";
  }
}

// ── 5. Orquestração de Eventos MQTT.js ───────────────────────────────────────
console.log(`Estabelecendo canal WebSocket com o Broker: ${BROKER}`);
const cliente = mqtt.connect(BROKER, {
  clientId: CLIENT_ID,
  clean: true,
});

cliente.on("connect", () => {
  atualizarStatus(true);
  console.log("Conectado com sucesso ao ecossistema MQTT.");

  cliente.subscribe(TOPICO, (err) => {
    if (!err) {
      console.log(`Escuta ativa estabelecida no tópico: "${TOPICO}"`);
    }
  });
});

cliente.on("message", (topico, payload) => {
  const mensagem = payload.toString();
  exibirMensagem(topico, mensagem);
});

cliente.on("error", (err) => {
  atualizarStatus(false);
  console.error(`[FALHA MQTT]: ${err.message}`);
});

cliente.on("close", () => {
  atualizarStatus(false);
});
