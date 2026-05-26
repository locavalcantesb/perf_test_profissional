import type { Options } from "k6/options";

/**
 * Perfis de carga reutilizáveis.
 *
 * Em vez de cada cenário inventar a sua própria configuração de VUs/duration,
 * ofereçemos perfis nomeados e bem documentados. Isso facilita comparar
 * resultados entre produtos e mantém a squad falando a mesma língua.
 */

/**
 * Smoke test: verifica que o endpoint responde corretamente sob carga mínima.
 * Use para validar que o script funciona antes de escalar.
 */
export const smokeProfile: Pick<Options, "vus" | "duration"> = {
  vus: 1,
  duration: "30s",
};

/**
 * Load test básico ("arroz com feijão"): carga moderada e constante.
 * Bom para regressões de performance no dia a dia.
 */
export const basicLoadProfile: Pick<Options, "vus" | "duration"> = {
  vus: 10,
  duration: "30s",
};

/**
 * Stress test: empurra o sistema acima da carga esperada para descobrir o limite.
 */
export const stressProfile: Pick<Options, "stages"> = {
  stages: [
    { duration: "1m", target: 50 },
    { duration: "2m", target: 100 },
    { duration: "1m", target: 0 },
  ],
};
