import "server-only";

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set. See frontend/.env.example.`);
  return value;
}

/** Server-side settings. Read lazily so that `next build` does not need them. */
export const env = {
  get backendUrl() {
    return required("BACKEND_URL");
  },
  get backendApiKey() {
    return required("BACKEND_API_KEY");
  },
};
