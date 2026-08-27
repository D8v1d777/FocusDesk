export interface FocusDeskAPI {
  auth: {
    login: (credentials: any) => Promise<boolean>;
  };
  // Add other IPC methods here as needed
}

declare global {
  interface Window {
    focusDesk: FocusDeskAPI;
  }
}
