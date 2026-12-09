// Uso: npm run senha -- "sua senha"
// Mostra o valor para colar em ADMIN_SENHA_HASH (na Vercel e no .env.local).
import { gerarHash } from "../api/_lib/senha.js";

const senha = process.argv[2];
if (!senha) {
  console.error('Uso: npm run senha -- "sua senha"');
  process.exit(1);
}
console.log(gerarHash(senha));
