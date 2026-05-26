import { sleep } from "k6";
import type { Options } from "k6/options";

import { checkResponseTime, checkStatus } from "@lib/checks";
import { basicLoadProfile } from "@lib/loadProfiles";
import { defaultHttpThresholds } from "@lib/thresholds";

import { doctorLogin } from "../lib/auth";

/**
 * ============================================================================
 *  Cenário: POST /doctors/v1/users/login
 * ----------------------------------------------------------------------------
 *  Objetivo: medir o tempo de resposta do endpoint de login do produto Doctor
 *  sob carga básica e classificar a latência em três faixas (excelente,
 *  tolerável, não aceitável).
 *
 *  Estrutura geral de um cenário neste repositório:
 *
 *    1. `options`    → parâmetros do k6 (VUs, duração, thresholds, tags)
 *    2. `default()`  → função executada por cada VU em loop
 *
 *  Padrão a ser replicado para outros produtos:
 *    src/products/<produto>/scenarios/<cenario>.test.ts
 * ============================================================================
 */

export const options: Options = {
  // Carga básica: 10 VUs por 30 segundos.
  ...basicLoadProfile,

  // Thresholds globais da squad. Adicione thresholds específicos abaixo
  // se este endpoint tiver SLA diferenciado.
  thresholds: {
    ...defaultHttpThresholds(),
    // Exemplo de threshold dedicado a este endpoint, usando a tag `name`:
    "http_req_duration{name:doctor_login}": ["p(95)<1000", "p(99)<3000"],
  },

  // Tags aplicadas a TODAS as métricas deste run, úteis para filtrar
  // resultados quando múltiplos produtos rodam no mesmo dashboard.
  tags: {
    product: "doctor",
    scenario: "login",
  },
};

/**
 * Função executada por cada VU em loop até a `duration` acabar.
 *
 * Mantemos o cenário enxuto: só dispara a requisição, valida e dorme.
 * Toda lógica de montagem da request mora em `products/doctor/lib/auth.ts`.
 */
export default function (): void {
  const res = doctorLogin();

  checkStatus(res, 200);
  checkResponseTime(res);

  // Pequena pausa para emular comportamento humano e evitar saturar
  // a conexão de forma artificial. Ajuste conforme o perfil de uso real.
  sleep(1);
}
