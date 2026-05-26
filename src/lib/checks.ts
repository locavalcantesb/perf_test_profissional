import { check } from "k6";
import type { RefinedResponse, ResponseType } from "k6/http";

/**
 * Helpers de checks reutilizáveis para todos os produtos.
 *
 * Centralizar os checks aqui garante:
 *   - Padronização das mensagens (que aparecem no relatório do k6)
 *   - Faixas de tempo de resposta consistentes em toda a squad
 *   - Facilidade de manutenção (mudou a régua? mexe num lugar só)
 */

export const RESPONSE_TIME_THRESHOLDS = {
  EXCELLENT_MAX_MS: 700,
  ACCEPTABLE_MAX_MS: 1000,
  UNACCEPTABLE_MIN_MS: 3000,
} as const;

/**
 * Check de status HTTP esperado (default: 200).
 */
export function checkStatus<RT extends ResponseType | undefined>(
  res: RefinedResponse<RT>,
  expectedStatus = 200,
): boolean {
  return check(res, {
    [`status is ${expectedStatus}`]: (r) => r.status === expectedStatus,
  });
}

/**
 * Check das faixas de tempo de resposta padronizadas pela squad.
 *
 * As três faixas NÃO são mutuamente exclusivas em termos de "passa/falha":
 * elas funcionam como classificadores estatísticos no relatório do k6 —
 * o "% de checks passando" em cada faixa indica a saúde da latência.
 *
 * - EXCELENTE:       < 700ms          → meta de qualidade
 * - TOLERÁVEL:       700ms a 1000ms   → aceitável, mas merece atenção
 * - NÃO ACEITÁVEL:   > 3000ms         → DEVE ser zero (ou perto disso)
 */
export function checkResponseTime<RT extends ResponseType | undefined>(
  res: RefinedResponse<RT>,
): boolean {
  return check(res, {
    "Response time - EXCELENTE (abaixo de 700ms)": (r) =>
      r.timings.duration < RESPONSE_TIME_THRESHOLDS.EXCELLENT_MAX_MS,
    "Response time - TOLERÁVEL (entre 700ms e 1000ms)": (r) =>
      r.timings.duration >= RESPONSE_TIME_THRESHOLDS.EXCELLENT_MAX_MS &&
      r.timings.duration <= RESPONSE_TIME_THRESHOLDS.ACCEPTABLE_MAX_MS,
    "Response time - NÃO ACEITÁVEL (acima de 3000ms)": (r) =>
      r.timings.duration > RESPONSE_TIME_THRESHOLDS.UNACCEPTABLE_MIN_MS,
  });
}
