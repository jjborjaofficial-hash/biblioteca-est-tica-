export function normalizePhone(input: string) {
  const compact = input.trim().replace(/[^0-9+]/g, "");
  const digits = compact.replace(/\D/g, "");
  let normalized: string;

  if (compact.startsWith("+")) {
    normalized = `+${digits}`;
  } else if (digits.startsWith("00")) {
    normalized = `+${digits.slice(2)}`;
  } else if (digits.startsWith("258")) {
    normalized = `+${digits}`;
  } else if (/^8\d{8}$/.test(digits)) {
    // Números móveis moçambicanos escritos sem indicativo.
    normalized = `+258${digits}`;
  } else {
    throw new Error("Introduza um número válido com indicativo do país.");
  }

  if (!/^\+[1-9]\d{8,14}$/.test(normalized)) {
    throw new Error("Introduza um número de telefone válido.");
  }
  return normalized;
}
