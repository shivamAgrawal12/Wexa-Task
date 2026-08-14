import dotenv from "dotenv";
dotenv.config();

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `Missing required environment variable: ${name}. Copy .env.example to .env and fill it in.`
    );
  }
  return value;
}

export const config = {
  cognodb: {
    uri: required("COGNODB_URI"),
    username: required("COGNODB_USERNAME"),
    password: required("COGNODB_PASSWORD"),
  },
  port: Number(process.env.PORT ?? 4000),


  // Comma-separated list so both your production Netlify URL and local dev
  // (and, optionally, Netlify deploy-preview URLs) can be allowed at once.

  
  clientOrigins: (process.env.CLIENT_ORIGIN ?? "http://localhost:5173")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean),
};
