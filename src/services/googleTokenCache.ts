// Lightweight dependency-free in-memory store for Google Classroom access token
// Prevents shell components (e.g. Navbar) from eagerly bundling Firebase Auth SDK
let cachedAccessToken: string | null = null;

export const getCachedAccessToken = (): string | null => cachedAccessToken;

export const setCachedAccessToken = (token: string | null): void => {
  cachedAccessToken = token;
};

export const clearCachedAccessToken = (): void => {
  cachedAccessToken = null;
};
