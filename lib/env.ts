const alwaysRequired = [
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_ANON_KEY",
  "SUPABASE_SERVICE_ROLE_KEY",
] as const;

export function checkEnv() {
  const missing = (alwaysRequired as readonly string[]).filter(
    (key) => !process.env[key]
  );

  // Require the key for whichever AI provider is active
  if (process.env.AI_PROVIDER === "gemini") {
    if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
      missing.push("GOOGLE_GENERATIVE_AI_API_KEY");
    }
  } else {
    if (!process.env.ANTHROPIC_API_KEY) {
      missing.push("ANTHROPIC_API_KEY");
    }
  }

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(", ")}\n` +
        `Copy .env.local.example to .env.local and fill in the values.`
    );
  }
}
