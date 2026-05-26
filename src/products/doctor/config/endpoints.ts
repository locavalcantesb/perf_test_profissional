import { getEnvironment } from "@config/environments";

/**
 * Mapa centralizado dos endpoints do produto Doctor.
 *
 * Concentrar URLs aqui evita "magic strings" espalhadas pelos cenários
 * e facilita manutenção quando o backend mudar de path/versão.
 */

const env = getEnvironment();

export const DOCTOR_ENDPOINTS = {
  login: `${env.baseUrl}/doctors/v1/users/login`,
} as const;

/**
 * Headers padrão das requisições do Doctor.
 *
 * Atenção: o `Authorization: Basic ...` aqui é o Basic do CLIENTE/APP
 * (autenticação do app contra a API), não do usuário final.
 *
 * Em produção real, mova esse segredo para variável de ambiente:
 *   k6 run -e DOCTOR_BASIC_AUTH=... script.js
 */
export const DOCTOR_DEFAULT_HEADERS: Record<string, string> = {
  Authorization:
    __ENV.DOCTOR_BASIC_AUTH ||
    "Basic c3RhcmJlbS1zdGFnaW5nOmQ4MDBiM2RhZWE5YTBlMjZjYmFl",
  "X-App": "doctor_portal",
  "content-type": "application/json",
};
