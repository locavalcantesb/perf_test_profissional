import type { Threshold } from "k6/options";

/**
 * Thresholds globais padrão da squad.
 *
 * Diferença entre `checks` e `thresholds`:
 *   - checks   → classificam cada requisição (vão para o relatório).
 *   - thresholds → critério de PASSA/FALHA do teste todo (exit code != 0 quebra CI).
 *
 * Use `defaultHttpThresholds()` como ponto de partida e estenda no cenário
 * com thresholds específicos do endpoint testado.
 */

export function defaultHttpThresholds(): Record<string, Threshold[]> {
  return {
    // p(95): 95% das requisições devem responder em até 1000ms.
    http_req_duration: [{ threshold: "p(95)<1000", abortOnFail: false }],
    // Falhas HTTP (status >= 400) abaixo de 1%.
    http_req_failed: [{ threshold: "rate<0.01", abortOnFail: false }],
    // Pelo menos 95% dos checks devem passar.
    checks: [{ threshold: "rate>0.95", abortOnFail: false }],
  };
}
