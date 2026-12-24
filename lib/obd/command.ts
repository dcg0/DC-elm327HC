const MAX_ECU_COMMAND_LENGTH = 64;

/** Normalize one ELM327 command and reject control characters that could start extra commands. */
export function normalizeEcuCommand(command: string): string {
  if (!command.trim()) {
    throw new Error("Escribe un comando antes de enviarlo.");
  }

  if (!/^[\x20-\x7E]+$/.test(command)) {
    throw new Error("El comando debe ser una sola línea de texto ASCII imprimible.");
  }

  const normalized = command.trim();
  if (normalized.length > MAX_ECU_COMMAND_LENGTH) {
    throw new Error(`El comando no puede superar ${MAX_ECU_COMMAND_LENGTH} caracteres.`);
  }

  return normalized;
}
