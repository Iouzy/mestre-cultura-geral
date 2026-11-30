// Cria um código de recuperação novo para uma conta (quando a pessoa perdeu a palavra-passe e o código).
// Uso: node ferramentas/novo-codigo.mjs NomeDaConta
// Mostra o código (para dar à pessoa) e o comando SQL a correr na consola da D1.
// Usa o mesmo cálculo que functions/api/[[path]].js (PBKDF2-SHA256, 100 000 iterações).

const nome = process.argv[2];
if (!nome) { console.error("Uso: node ferramentas/novo-codigo.mjs NomeDaConta"); process.exit(1); }

const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
const aleatorio = n => b64(crypto.getRandomValues(new Uint8Array(n)).buffer).replace(/[+/=]/g, c => ({ "+": "-", "/": "_", "=": "" }[c]));
const abc = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const c = Array.from(crypto.getRandomValues(new Uint8Array(12)), b => abc[b % abc.length]).join("");
const salt = aleatorio(16);
const chave = await crypto.subtle.importKey("raw", new TextEncoder().encode(c), "PBKDF2", false, ["deriveBits"]);
const bits = await crypto.subtle.deriveBits(
  { name: "PBKDF2", hash: "SHA-256", salt: new TextEncoder().encode(salt), iterations: 100_000 }, chave, 256);

console.log(`Código para dar à pessoa: ${c.slice(0, 4)}-${c.slice(4, 8)}-${c.slice(8)}\n`);
console.log("Comando para a consola da D1:");
console.log(`UPDATE users SET recup_hash = '${b64(bits)}', recup_salt = '${salt}' WHERE nome = '${nome.replace(/'/g, "''")}';`);
