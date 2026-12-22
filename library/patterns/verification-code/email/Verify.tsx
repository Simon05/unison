import { useId, type ReactNode } from 'react';
import { Icon } from './icons';
import { OtpInput, type OtpInputProps } from './OtpInput';
import './styles.css';

export interface VerifyProps extends OtpInputProps {
  /** card: centred, framed, for a page of its own. step: start-aligned, inside a sign-in flow. */
  layout?: 'card' | 'step';
  /** What the code was sent to: mail, smartphone, or lock for a PIN. */
  icon?: 'mail' | 'smartphone' | 'lock';
  title: ReactNode;
  /** Where the code went, with the address or number in <strong>. */
  text: ReactNode;
  /** A quiet action under the title, e.g. "Use a different number". */
  aside?: ReactNode;
  /** A line under everything, e.g. a help link. */
  footer?: ReactNode;
}

/** The code step: what was sent where, the boxes, and the resend line. */
export function Verify({ layout = 'card', icon = 'mail', title, text, aside, footer, align, ...otp }: VerifyProps) {
  const centred = layout === 'card';
  const id = useId();
  return (
    <section className="vc" data-layout={layout} aria-labelledby={id}>
      <span className="vc-icon"><Icon name={icon === 'lock' ? 'lock' : icon === 'smartphone' ? 'smartphone' : 'mail'} /></span>
      <div className="vc-head">
        <h2 id={id} className="vc-title">{title}</h2>
        <p className="vc-text">{text}</p>
        {aside}
      </div>
      <OtpInput {...otp} align={align ?? (centred ? 'center' : 'start')} />
      {footer ? <div className="vc-foot">{footer}</div> : null}
    </section>
  );
}
