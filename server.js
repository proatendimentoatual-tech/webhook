const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const LOG_FILE = path.join(__dirname, 'webhooks.log');
const SUCCESS_URL = process.env.SUCCESS_URL || 'https://exemplo.com/sucesso';

// Parseia body JSON e urlencoded
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Função para salvar log em arquivo
function salvarLog(entry) {
  const linha = JSON.stringify(entry) + '\n';
  fs.appendFile(LOG_FILE, linha, (err) => {
    if (err) console.error('[ERRO] Falha ao salvar log:', err.message);
  });
}

// Middleware para logar todas as requisições que chegam
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// ─── Rota de webhook: aceita POST e GET ───────────────────────────────────────
app.all('/webhook', (req, res) => {
  const entrada = {
    timestamp: new Date().toISOString(),
    method: req.method,
    path: req.path,
    headers: req.headers,
    query: req.query,
    body: req.body,
  };

  console.log('[WEBHOOK RECEBIDO]', JSON.stringify(entrada, null, 2));
  salvarLog(entrada);

  // Redireciona para URL de sucesso
  res.redirect(302, SUCCESS_URL);
});

// ─── Rota para visualizar os logs (bônus) ────────────────────────────────────
app.get('/logs', (req, res) => {
  if (!fs.existsSync(LOG_FILE)) {
    return res.json({ mensagem: 'Nenhum log registrado ainda.', logs: [] });
  }

  const conteudo = fs.readFileSync(LOG_FILE, 'utf-8');
  const logs = conteudo
    .trim()
    .split('\n')
    .filter(Boolean)
    .map((linha) => {
      try { return JSON.parse(linha); }
      catch { return { raw: linha }; }
    });

  res.json({ total: logs.length, logs });
});

// ─── Rota de health check ─────────────────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({ status: 'online', webhook: `http://localhost:${PORT}/webhook` });
});

// ─── Inicia o servidor ────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n✔  Servidor rodando em http://localhost:${PORT}`);
  console.log(`   Endpoint webhook : POST/GET http://localhost:${PORT}/webhook`);
  console.log(`   Visualizar logs  : GET  http://localhost:${PORT}/logs`);
  console.log(`   Redirecionando para: ${SUCCESS_URL}`);
  console.log(`   Logs salvos em   : ${LOG_FILE}\n`);
});
