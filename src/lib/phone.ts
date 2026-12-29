export function normalizePhone(input: string) {
  const digits = input.replace(/[^0-9+]/g, "");
  const normalized = digits.startsWith("+") ? digits : `+${digits}`;
  if (!/^\+[1-9]\d{8,14}$/.test(normalized)) throw new Error("Introduza um número de telefone válido, com indicativo do país.");
  return normalized;
}
