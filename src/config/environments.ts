/**
 * Configuração centralizada de ambientes.
 *
 * Permite alternar entre staging/produção via variável de ambiente do k6:
 *   k6 run -e ENV=staging script.js
 *
 * Cada produto pode estender e compor sua própria URL base (ver products/doctor/config).
 */

export type EnvName = "staging" | "production";

export interface EnvironmentConfig {
  name: EnvName;
  baseUrl: string;
}

const ENVIRONMENTS: Record<EnvName, EnvironmentConfig> = {
  staging: {
    name: "staging",
    baseUrl: "https://api.starbem.net",
  },
  production: {
    name: "production",
    baseUrl: "https://api.starbem.net",
  },
};

/**
 * Lê a variável `ENV` injetada pelo k6 (`-e ENV=...`) e devolve a config.
 * Default: staging — para evitar bater em produção sem querer.
 */
export function getEnvironment(): EnvironmentConfig {
  const env = (__ENV.ENV as EnvName) || "staging";
  const config = ENVIRONMENTS[env];

  if (!config) {
    throw new Error(
      `Ambiente inválido: "${env}". Valores aceitos: ${Object.keys(ENVIRONMENTS).join(", ")}`,
    );
  }

  return config;
}
