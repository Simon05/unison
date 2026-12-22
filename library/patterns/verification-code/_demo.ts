// Demo helpers shared by the variants' Demo.tsx files. Not part of the piece.
import { useEffect, useRef, useState } from 'react';
import type { OtpMessages, OtpStatus } from './email/OtpInput';
import { num, type Lang } from '../../_shared/demo';

export const CODE = '482913';

export function messages(lang: Lang): Partial<OtpMessages> | undefined {
  if (lang !== 'ar') return undefined;
  return {
    label: 'رمز التحقق', count: (n) => `${num(lang, n)} أرقام`, verifying: 'جارٍ التحقق من الرمز', success: 'تم التحقق',
    error: 'الرمز غير صحيح. حاول مجددًا.', resendQuestion: 'لم يصلك الرمز؟', resendIn: (x) => `إعادة الإرسال بعد ${x}`,
    resend: 'أعد إرسال الرمز', resent: 'رمز جديد في الطريق', canResend: 'يمكنك طلب رمز جديد الآن',
  };
}
export const clockFor = (lang: Lang) => (s: number) => `${num(lang, Math.floor(s / 60))}:${num(lang, s % 60, { minimumIntegerDigits: 2 })}`;

/** The picked state, frozen; "live" checks for real: the demo code succeeds, anything else shakes. */
export function useDemoCode(state: string | undefined, code = CODE) {
  const live = !state || state === 'live';
  const [value, setValue] = useState('');
  const [status, setStatus] = useState<OtpStatus>('idle');
  const [tries, setTries] = useState(3);
  const timer = useRef(0);
  useEffect(() => {
    clearTimeout(timer.current);
    setTries(3);
    if (live) { setValue(''); setStatus('idle'); return; }
    const frozen: Record<string, [string, OtpStatus]> = {
      partial: [code.slice(0, 3), 'idle'], verifying: [code, 'verifying'], error: ['481' + code.slice(3), 'error'], success: [code, 'success'], disabled: ['', 'idle'],
    };
    const [v, s] = frozen[state!] ?? ['', 'idle'];
    setValue(v);
    setStatus(s);
  }, [state, live, code]);
  useEffect(() => () => clearTimeout(timer.current), []);
  return {
    value,
    status,
    tries,
    disabled: state === 'disabled',
    clearOnError: live,
    onChange: (next: string) => { setValue(next); if (status === 'error' && next) setStatus('idle'); },
    onComplete: (next: string) => {
      if (!live) return;
      setStatus('verifying');
      timer.current = window.setTimeout(() => {
        if (next === code) setStatus('success');
        else { setTries((n) => Math.max(0, n - 1)); setStatus('error'); }
      }, 1100);
    },
    reset: () => { setValue(''); setStatus('idle'); setTries(3); },
  };
}

