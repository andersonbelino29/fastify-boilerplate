// Add common expiration durations
export const SESSION_EXPIRATION_DURATION_DAYS = 7; // 7 days
export const CREATE_TOKEN_EXPIRATION_DURATION_HOURS = 1; // 1 hour

// Email Templates ids
export const EMAIL_VERIFICATION_TEMPLATE_ID = "";
export const PASSWORD_RESET_TEMPLATE_ID = "";

// Rate limit requests
export const RATE_LIMIT_REQUESTS = 100;
export const RATE_LIMIT_TIME_WINDOW = "1 minute";

// AWS S3 Config
export const MAX_FILE_SIZE_MB = 5; // 5MB
export const MAX_FILE_SIZE = MAX_FILE_SIZE_MB * 1024 * 1024; // MB to Bytes
export const ASSET_ACCESS_EXPIRATION_TIME_IN_SECONDS = 180; // 3 minutes in seconds
export const FILE_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/gif", "image/webp"];
