# Webhook Privado — Servidor Node.js

Servidor Express para receber requisições POST e GET, salvar os payloads em log e redirecionar o cliente para uma URL de sucesso.

## Instalação

```bash
npm install
```

## Uso

```bash
# Produção
npm start

# Desenvolvimento (auto-reload)
npm run dev
```

## Variáveis de ambiente

| Variável      | Padrão                         | Descrição                            |
|---------------|-------------------------------|--------------------------------------|
| `PORT`        | `3000`                         | Porta do servidor                    |
| `SUCCESS_URL` | `https://exemplo.com/sucesso` | URL para redirecionar após receber   |

Exemplo com variáveis:
```bash
PORT=4000 SUCCESS_URL=https://meusite.com/obrigado node server.js
```

## Rotas

| Método    | Rota       | Descrição                                      |
|-----------|------------|------------------------------------------------|
| GET/POST  | `/webhook` | Recebe a requisição, salva no log e redireciona |
| GET       | `/logs`    | Retorna todos os logs em JSON                  |
| GET       | `/`        | Health check                                   |

## Testando localmente

### Enviar POST com curl:
```bash
curl -X POST http://localhost:3000/webhook \
  -H "Content-Type: application/json" \
  -d '{"evento": "pagamento.aprovado", "id": 42}'
```

### Enviar GET:
```bash
curl http://localhost:3000/webhook?evento=teste&id=1
```

### Ver logs:
```bash
curl http://localhost:3000/logs
```

## Expondo para a internet (ngrok)

Para receber webhooks de serviços externos (Stripe, GitHub, etc.):

```bash
# Instale o ngrok: https://ngrok.com
ngrok http 3000
```

O ngrok vai gerar uma URL pública tipo:
```
https://abc123.ngrok-free.app/webhook
```

Use essa URL no painel do serviço que vai enviar os webhooks.

## Formato do log (webhooks.log)

Cada linha é um objeto JSON com:
```json
{
  "timestamp": "2026-03-26T14:00:00.000Z",
  "method": "POST",
  "path": "/webhook",
  "headers": { "content-type": "application/json", "..." },
  "query": {},
  "body": { "evento": "pagamento.aprovado", "id": 42 }
}
```
