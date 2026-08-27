// IMPORTANT: The client requested embedded credentials as a specific requirement for the MVP.
// This is NOT a secure pattern for real production usage.
// Anyone with the executable can extract these strings.

export const EMBEDDED_CREDENTIALS = Object.freeze({
  username: "client_admin",
  password: "CHANGE_ME"
});

// A simple in-memory session store for the single user
let sessionActive = false;

export function validateCredentials(username: string, password: string): boolean {
  if (username === EMBEDDED_CREDENTIALS.username && password === EMBEDDED_CREDENTIALS.password) {
    sessionActive = true;
    return true;
  }
  return false;
}

export function isSessionActive(): boolean {
  return sessionActive;
}

export function logout(): void {
  sessionActive = false;
}
