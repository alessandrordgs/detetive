# Quickstart: Primeiro Caso Jogável

## Pré-requisitos

1. Node.js 22 LTS
2. npm 10+
3. PostgreSQL 16+
4. Credenciais Google OAuth com callback local em
   `http://localhost:3000/api/auth/callback/google`
5. Chave da Maritaca configurada em `MARITACA_API_KEY`

## Variáveis de ambiente

```text
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/detetive
BETTER_AUTH_SECRET=<segredo-com-no-minimo-32-caracteres>
BETTER_AUTH_URL=http://localhost:3000
GOOGLE_CLIENT_ID=<client-id>
GOOGLE_CLIENT_SECRET=<client-secret>
MARITACA_API_KEY=<chave>
MARITACA_MODEL=sabiazinho-4
```

Segredos não podem ser commitados.

## Execução

```bash
npm install
npm run db:migrate
npm run dev
```

Abrir `http://localhost:3000`.

## Fluxo de aceitação

1. Abrir a home em viewport de 390px.
2. Iniciar o caso como convidada.
3. Confirmar briefing sem revelar o culpado.
4. Examinar os hotspots com mouse e teclado.
5. Confirmar cinco a oito evidências no caderno.
6. Interrogar os quatro suspeitos com perguntas válidas.
7. Confirmar rejeição de pergunta vazia e falha do provedor sem duplicação.
8. Criar nota, evento de timeline e contradição.
9. Tentar salvar e autenticar com Google.
10. Recarregar e confirmar retomada do estado salvo.
11. Apresentar a teoria e confirmar resultado determinístico.
12. Repetir a avaliação e confirmar pontuação e classificação idênticas.
13. Verificar foco, labels e navegação por teclado.

## Gates

```bash
npm run lint
npm run typecheck
npm run test
npm run test:e2e
```
