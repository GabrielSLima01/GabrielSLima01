import { scryptSync, randomBytes, timingSafeEqual } from "node:crypto";

// Hash no formato "salt:hash" (hex), com scrypt. A senha em texto nunca fica no código.
export function gerarHash(senha) {
  const salt = randomBytes(16);
  return `${salt.toString("hex")}:${scryptSync(senha, salt, 32).toString("hex")}`;
}

export function senhaConfere(senha, hashSalvo) {
  if (typeof senha !== "string" || !senha || typeof hashSalvo !== "string") return false;
  const [saltHex, hashHex] = hashSalvo.split(":");
  if (!saltHex || !hashHex) return false;
  const esperado = Buffer.from(hashHex, "hex");
  const recebido = scryptSync(senha, Buffer.from(saltHex, "hex"), esperado.length);
  return timingSafeEqual(recebido, esperado);
}
