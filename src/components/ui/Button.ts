export interface ButtonOptions {
  text: string;
  onClick: () => void;
  disabled?: boolean;
  className?: string;
}

/**
 * Simple Button component
 */
export class Button {
  private text: string;
  private onClick: () => void;
  private disabled: boolean;
  private className: string;

  constructor(options: ButtonOptions) {
    this.text = options.text;
    this.onClick = options.onClick;
    this.disabled = options.disabled || false;
    this.className = options.className || "default-button";
  }

  render(): string {
    const disabledAttr = this.disabled ? " disabled" : "";
    return `<button class="${this.className}"${disabledAttr}>${this.text}</button>`;
  }

  setDisabled(disabled: boolean): void {
    this.disabled = disabled;
  }

  setText(text: string): void {
    this.text = text;
  }
}

export default Button;
