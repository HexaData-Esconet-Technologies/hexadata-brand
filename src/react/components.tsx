import { useEffect, useId, useState } from 'react';
import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  HTMLAttributes,
  InputHTMLAttributes,
  ReactElement,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react';

/**
 * Thin wrappers over the .hd-* CSS components (import '@hexadata/brand/all.css'). They add class names, sensible
 * ARIA defaults and nothing else: no styles of their own, no storage, no network. Brand changes never touch them.
 */
export const cx = (...parts: (string | false | null | undefined)[]): string => parts.filter(Boolean).join(' ');

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';
interface ButtonLook {
  variant?: ButtonVariant;
  size?: ButtonSize;
  block?: boolean;
}
const buttonClass = ({ variant = 'primary', size = 'md', block }: ButtonLook, extra?: string): string =>
  cx('hd-btn', variant !== 'primary' && `hd-btn--${variant}`, size !== 'md' && `hd-btn--${size}`, block && 'hd-btn--block', extra);

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, ButtonLook {}
export function Button({ variant, size, block, className, type = 'button', ...rest }: ButtonProps): ReactElement {
  return <button type={type} className={buttonClass({ variant, size, block }, className)} {...rest} />;
}

export interface ButtonLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement>, ButtonLook {}
/** A link that looks like a button (navigation is a link, not a button: keep the semantics). */
export function ButtonLink({ variant, size, block, className, ...rest }: ButtonLinkProps): ReactElement {
  return <a className={buttonClass({ variant, size, block }, className)} {...rest} />;
}

export type AlertTone = 'neutral' | 'accent' | 'danger' | 'warning' | 'success';
export interface AlertProps extends HTMLAttributes<HTMLDivElement> {
  tone?: AlertTone;
}
export function Alert({ tone = 'neutral', className, role, ...rest }: AlertProps): ReactElement {
  const live = tone === 'danger' || tone === 'warning' ? 'alert' : 'status';
  return <div role={role ?? live} className={cx('hd-alert', tone !== 'neutral' && `hd-alert--${tone}`, className)} {...rest} />;
}

export type BadgeTone = 'neutral' | 'accent' | 'danger' | 'warning' | 'success';
export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
}
export function Badge({ tone = 'neutral', className, ...rest }: BadgeProps): ReactElement {
  return <span className={cx('hd-badge', tone !== 'neutral' && `hd-badge--${tone}`, className)} {...rest} />;
}

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  alt?: boolean;
  interactive?: boolean;
}
export function Card({ alt, interactive, className, ...rest }: CardProps): ReactElement {
  return <div className={cx('hd-card', alt && 'hd-card--alt', interactive && 'hd-card--interactive', className)} {...rest} />;
}

export function Container({ className, ...rest }: HTMLAttributes<HTMLDivElement>): ReactElement {
  return <div className={cx('hd-container', className)} {...rest} />;
}
export function Stack({ className, ...rest }: HTMLAttributes<HTMLDivElement>): ReactElement {
  return <div className={cx('hd-stack', className)} {...rest} />;
}
export function Cluster({ className, ...rest }: HTMLAttributes<HTMLDivElement>): ReactElement {
  return <div className={cx('hd-cluster', className)} {...rest} />;
}
export function Grid({ className, ...rest }: HTMLAttributes<HTMLDivElement>): ReactElement {
  return <div className={cx('hd-grid', className)} {...rest} />;
}

export interface SpinnerProps extends HTMLAttributes<HTMLSpanElement> {
  /** Announced to assistive tech (role="status"). Leave it out only when the spinner is decorative, e.g. inside a button whose own label carries the state. */
  label?: string;
}
/** Announces progress to assistive tech when `label` is set; without it the spinner is decorative (aria-hidden). */
export function Spinner({ label, className, ...rest }: SpinnerProps): ReactElement {
  if (!label) return <span aria-hidden="true" className={cx('hd-spinner', className)} {...rest} />;
  return (
    <span role="status" className={cx('hd-spinner', className)} {...rest}>
      <span className="hd-sr-only">{label}</span>
    </span>
  );
}

interface FieldText {
  label: ReactNode;
  help?: ReactNode;
  /** When set the field is marked invalid and the message is linked via aria-describedby. */
  error?: ReactNode;
  id?: string;
}
/** Ids and ARIA wiring shared by every field: one id for the control, its help and its error. */
function useField({ id, help, error }: FieldText): { fieldId: string; aria: { 'aria-invalid'?: true; 'aria-describedby'?: string } } {
  const auto = useId();
  const fieldId = id ?? auto;
  const describedBy = [help ? `${fieldId}-help` : '', error ? `${fieldId}-error` : ''].filter(Boolean).join(' ');
  return { fieldId, aria: { 'aria-invalid': error ? true : undefined, 'aria-describedby': describedBy || undefined } };
}
function Field({ label, help, error, fieldId, children }: FieldText & { fieldId: string; children: ReactNode }): ReactElement {
  return (
    <div className="hd-field">
      <label className="hd-label" htmlFor={fieldId}>
        {label}
      </label>
      {children}
      {help ? (
        <p id={`${fieldId}-help`} className="hd-help">
          {help}
        </p>
      ) : null}
      {error ? (
        <p id={`${fieldId}-error`} className="hd-error">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id'>, FieldText {}
/** Label + input + help + error, wired for assistive tech. Errors use a bar plus text, never colour alone. */
export function TextField({ label, help, error, id, className, ...rest }: TextFieldProps): ReactElement {
  const { fieldId, aria } = useField({ label, help, error, id });
  return (
    <Field label={label} help={help} error={error} fieldId={fieldId}>
      <input id={fieldId} className={cx('hd-input', className)} {...aria} {...rest} />
    </Field>
  );
}

export interface TextAreaFieldProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'id'>, FieldText {}
/** Label + textarea + help + error (`.hd-textarea`), wired like TextField. */
export function TextAreaField({ label, help, error, id, className, ...rest }: TextAreaFieldProps): ReactElement {
  const { fieldId, aria } = useField({ label, help, error, id });
  return (
    <Field label={label} help={help} error={error} fieldId={fieldId}>
      <textarea id={fieldId} className={cx('hd-textarea', className)} {...aria} {...rest} />
    </Field>
  );
}

export interface SelectFieldProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'id'>, FieldText {
  /** Text of a first, empty option (value ""), e.g. "Select…". Leave it out when the options already include a choice. */
  placeholder?: string;
}
/** Label + native select + help + error (`.hd-select`), wired like TextField. Pass the <option> elements as children. */
export function SelectField({ label, help, error, id, className, placeholder, children, ...rest }: SelectFieldProps): ReactElement {
  const { fieldId, aria } = useField({ label, help, error, id });
  return (
    <Field label={label} help={help} error={error} fieldId={fieldId}>
      <select id={fieldId} className={cx('hd-select', className)} {...aria} {...rest}>
        {placeholder !== undefined ? <option value="">{placeholder}</option> : null}
        {children}
      </select>
    </Field>
  );
}

export type ThemeName = 'light' | 'dark';
export interface ThemeToggleProps extends Omit<ButtonProps, 'children'> {
  /** Visible text (`appearance="text"`) or the accessible name (`appearance="icon"`). Pass a translated string. */
  label?: string;
  appearance?: 'text' | 'icon';
  /**
   * Called after this toggle switched the theme, with the new theme. The package stores nothing: persist the choice here if
   * you want to. A `hexa-theme-change` event (`detail.theme`, bubbles) is also dispatched, as <hexa-theme-toggle> does.
   */
  onThemeChange?: (theme: ThemeName) => void;
}

/** The theme the page shows now: <html data-theme> when forced, else the system preference. Browser only. */
const pageIsDark = (): boolean => {
  const forced = document.documentElement.getAttribute('data-theme');
  if (forced === 'dark' || forced === 'light') return forced === 'dark';
  return typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches;
};

/**
 * Switches <html data-theme> between light and dark. Nothing is persisted; the choice lasts for the page view.
 * `appearance="icon"` renders a minimal icon-only button (moon in light mode, sun in dark mode) named by `label`.
 * Hydration-safe: server and first client render are identical; the icon follows the theme through CSS (so it never flashes)
 * and aria-pressed follows the page after mount, including data-theme changes made elsewhere and system theme changes.
 */
export function ThemeToggle({
  label = 'Dark mode',
  appearance = 'text',
  className,
  onClick,
  onThemeChange,
  ...rest
}: ThemeToggleProps): ReactElement {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const sync = (): void => setDark(pageIsDark());
    sync();
    const observer = typeof MutationObserver === 'function' ? new MutationObserver(sync) : undefined;
    observer?.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    const media = typeof matchMedia === 'function' ? matchMedia('(prefers-color-scheme: dark)') : undefined;
    media?.addEventListener('change', sync);
    return () => {
      observer?.disconnect();
      media?.removeEventListener('change', sync);
    };
  }, []);
  const icon = appearance === 'icon';
  return (
    <Button
      variant={icon ? 'ghost' : 'secondary'}
      size={icon ? undefined : 'sm'}
      className={cx('hd-theme-toggle', icon && 'hd-btn--icon', className)}
      aria-pressed={dark}
      aria-label={icon ? label : undefined}
      {...rest}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented) return;
        const next: ThemeName = pageIsDark() ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', next);
        setDark(next === 'dark');
        onThemeChange?.(next);
        e.currentTarget.dispatchEvent(new CustomEvent('hexa-theme-change', { bubbles: true, detail: { theme: next } }));
      }}
    >
      {icon ? (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          focusable="false"
        >
          <path className="hd-theme-toggle__moon" d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
          <g className="hd-theme-toggle__sun">
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
          </g>
        </svg>
      ) : (
        label
      )}
    </Button>
  );
}
