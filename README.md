# Detetive

Web app de investigação narrativa com casos determinísticos e geração procedural validada.

## Ambiente local

```bash
npm install
npm run db:migrate
npm run dev
```

## Variáveis

Copie `.env.example` para `.env` e configure:

```text
DATABASE_URL
TEST_DATABASE_URL
BETTER_AUTH_SECRET
BETTER_AUTH_URL
GOOGLE_CLIENT_ID
GOOGLE_CLIENT_SECRET
MARITACA_API_KEY
MARITACA_MODEL
MARITACA_PROCEDURAL_MODEL
CASE_GENERATION_HOURLY_LIMIT
DIALOGUE_HOURLY_LIMIT
```

`TEST_DATABASE_URL` deve apontar para um banco exclusivo de testes. A suíte recusa usar
implicitamente `DATABASE_URL` para evitar alterações acidentais em dados de desenvolvimento
ou produção.

`MARITACA_PROCEDURAL_MODEL` usa `sabia-4-thinking`. Cada solicitação faz no máximo três
chamadas, com timeout individual inferior a um minuto para respeitar o limite global de
três minutos. Cada chamada permite até 8.000 tokens de saída, incluindo o raciocínio do
modelo, para que o JSON estruturado completo não seja truncado.

## Qualidade

```bash
npm run lint
npm run typecheck
npm run test
npm run build
```
