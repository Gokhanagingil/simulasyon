declare namespace Cloudflare {
  interface Env {
    DB: D1Database;
    ADMIN_PASSWORD: string;
    ADMIN_NAME?: string;
    TRAINER_EMAIL?: string;
    ANTHROPIC_API_KEY?: string;
    FACILITATOR_MODEL?: string;
    FACILITATOR_MAX_CALLS?: string;
    FACILITATOR_NAME?: string;
    BUCKET?: R2Bucket;
  }
}
