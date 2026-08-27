export interface FocusState {
  active: boolean;
  nativeAvailable: boolean;
  message: string;
}

export interface FocusController {
  enable(reason: string): Promise<FocusState>;
  disable(): Promise<FocusState>;
  status(): Promise<FocusState>;
}

export class WindowsFocusController implements FocusController {
  private active = false;
  private readonly nativeAvailable = false;

  async enable(_reason: string): Promise<FocusState> {
    this.active = true;
    return this.status();
  }

  async disable(): Promise<FocusState> {
    this.active = false;
    return this.status();
  }

  async status(): Promise<FocusState> {
    return {
      active: this.active,
      nativeAvailable: this.nativeAvailable,
      message: this.nativeAvailable
        ? 'Windows focus controls are active.'
        : 'Local focus mode is active. Windows DND and app blocking are not configured.',
    };
  }
}
