// Comprueba que la URL y la clave pública de Supabase en .env.local son válidas.
// Uso: npm run db:check
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (!url || !key) {
  console.error(
    "Faltan NEXT_PUBLIC_SUPABASE_URL o NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY en .env.local",
  );
  process.exit(1);
}

try {
  const res = await fetch(new URL("/auth/v1/health", url), { headers: { apikey: key } });
  if (!res.ok) {
    console.error(`Supabase respondió HTTP ${res.status}. Revisa la URL y la clave.`);
    process.exit(1);
  }
  console.log(`OK: conexión con ${new URL(url).host} correcta (HTTP ${res.status}).`);
} catch (error) {
  console.error(
    "No se pudo conectar con Supabase:",
    error instanceof Error ? error.message : error,
  );
  process.exit(1);
}
