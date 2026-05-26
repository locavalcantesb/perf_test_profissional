import http, { type RefinedResponse } from "k6/http";

import { DOCTOR_DEFAULT_HEADERS, DOCTOR_ENDPOINTS } from "../config/endpoints";

/**
 * Helpers de autenticação do produto Doctor.
 *
 * Concentrar a chamada de login aqui permite reaproveitar em vários cenários
 * (ex: em testes que precisam de token autenticado para chamar outros endpoints).
 */

export interface DoctorLoginPayload {
  email: string;
  password: string;
}

export const DEFAULT_LOGIN_PAYLOAD: DoctorLoginPayload = {
  email: "testeperformance@uorak.com",
  password: "Qf453515",
};

/**
 * Executa o POST de login no produto Doctor e devolve a Response crua,
 * para que o cenário decida quais checks/asserts aplicar.
 *
 * O parâmetro `tags` é opcional e útil para segmentar métricas no relatório
 * (ex: separar latência de "login" de outras chamadas no mesmo run).
 */
export function doctorLogin(
  payload: DoctorLoginPayload = DEFAULT_LOGIN_PAYLOAD,
  tags: Record<string, string> = { name: "doctor_login" },
): RefinedResponse<"text"> {
  return http.post(DOCTOR_ENDPOINTS.login, JSON.stringify(payload), {
    headers: DOCTOR_DEFAULT_HEADERS,
    tags,
  });
}
