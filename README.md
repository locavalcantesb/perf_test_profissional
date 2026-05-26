# Starbem — Performance Tests (k6 + TypeScript)

Repositório base de testes de carga da squad. A estrutura suporta múltiplos produtos lado a lado e padroniza as réguas de avaliação (checks, thresholds, perfis de carga).

---

## Estrutura de pastas

```
.
├── package.json
├── tsconfig.json
├── webpack.config.js          # Bundle dos cenários TS para JS compatível com Goja (k6)
├── babel.config.js
├── src/
│   ├── config/
│   │   └── environments.ts    # Mapeamento staging / production (-e ENV=...)
│   ├── lib/                   # Reutilizável por TODOS os produtos
│   │   ├── checks.ts          # checkStatus, checkResponseTime (faixas padrão)
│   │   ├── thresholds.ts      # defaultHttpThresholds (p95, error rate, checks)
│   │   └── loadProfiles.ts    # smoke, basicLoad, stress
│   └── products/
│       └── doctor/            # Tudo do produto Doctor mora aqui
│           ├── config/
│           │   └── endpoints.ts
│           ├── lib/
│           │   └── auth.ts    # doctorLogin() — reutilizável em outros cenários
│           └── scenarios/
│               └── login.test.ts   # PONTO DE ENTRADA do k6
└── dist/                      # Saída do webpack (gerado, não versionar)
```

### Por que essa separação?

- `src/lib/` e `src/config/` → **infra de teste** compartilhada pela squad.
- `src/products/<produto>/` → **domínio de cada produto**, isolado.
- `scenarios/*.test.ts` → cada arquivo vira um run independente do k6.

Para adicionar um novo produto (ex: `patient`), basta replicar a pasta:

```
src/products/patient/
  ├── config/endpoints.ts
  ├── lib/<helpers>.ts
  └── scenarios/<cenario>.test.ts
```

O webpack detecta automaticamente novos cenários — nenhum ajuste manual.

---

## Pré-requisitos

- **Node.js 18+** (para o build do TypeScript)
- **k6 0.50+** instalado localmente — é um binário do SO, não dependência npm.

### Instalando o k6

| SO       | Comando                                       |
| -------- | --------------------------------------------- |
| Windows  | `choco install k6` ou `winget install k6`     |
| macOS    | `brew install k6`                             |
| Linux    | Ver <https://k6.io/docs/getting-started/installation/> |

Após instalar, **abra um terminal novo** e valide:

```bash
k6 version
```

---

## Instalação

```bash
npm install
```

---

## Como rodar

### Login do Doctor (carga básica padrão)

```bash
npm run test:doctor:login
```

Isso é equivalente a:

```bash
npm run build
k6 run dist/products/doctor/scenarios/login.test.js
```

### Forçar ambiente

```bash
k6 run -e ENV=staging dist/products/doctor/scenarios/login.test.js
```

### Sobrescrever Basic Auth via variável de ambiente (recomendado)

```bash
k6 run -e DOCTOR_BASIC_AUTH="Basic xxxxx" dist/products/doctor/scenarios/login.test.js
```

---

## Validações configuradas no cenário de Login

### Checks (classificadores de cada requisição)

| Check                                             | Critério                                  |
| ------------------------------------------------- | ----------------------------------------- |
| `status is 200`                                   | `res.status === 200`                      |
| Response time — **EXCELENTE** (abaixo de 700ms)   | `duration < 700`                          |
| Response time — **TOLERÁVEL** (700ms a 1000ms)    | `700 <= duration <= 1000`                 |
| Response time — **NÃO ACEITÁVEL** (acima de 3000ms) | `duration > 3000`                       |

> As três faixas de tempo NÃO se excluem como passa/falha — funcionam como classificadores estatísticos. Olhe o `% passing` de cada uma no relatório do k6.

### Thresholds (passa/falha do teste)

- `http_req_duration p(95) < 1000ms`
- `http_req_failed rate < 1%`
- `checks rate > 95%`
- `http_req_duration{name:doctor_login} p(95) < 1000ms`, `p(99) < 3000ms`

Se qualquer threshold falhar, o k6 sai com **exit code != 0** — pronto para uso em CI.

---

## Padrão para novos cenários

1. Crie `src/products/<produto>/scenarios/<nome>.test.ts`.
2. Importe o helper de carga: `basicLoadProfile`, `smokeProfile` ou `stressProfile`.
3. Importe os checks padronizados de `@lib/checks`.
4. Mantenha a chamada HTTP em `src/products/<produto>/lib/...` (reutilizável).
5. Rode `npm run build && k6 run dist/products/<produto>/scenarios/<nome>.test.js`.

---

## Roadmap sugerido

- [ ] Adicionar relatório HTML (`k6-reporter` ou `k6-html-reporter`)
- [ ] Integração com Grafana/InfluxDB para histórico de runs
- [ ] Pipeline CI (GitHub Actions) rodando smoke a cada PR
- [ ] Dataset de usuários de teste (CSV) para evitar cache de credenciais
