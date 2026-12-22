import { Verify } from './Verify';
import type { OtpSize } from './OtpInput';
import { useDemoCode, messages, clockFor } from '../_demo';
import { useLang, t, num } from '../../../_shared/demo';
import '../../../_shared/demo.css';

export default function Demo({ options }: { options: Record<string, string> }) {
  const lang = useLang();
  const d = useDemoCode(options.state);
  return (
    <div className="demo-center" style={{ alignContent: 'center' }}>
      <div style={{ display: 'grid', justifyItems: 'center' }}>
        <div style={{ inlineSize: '100%', maxInlineSize: 'calc(var(--un-space-32) * 3)', padding: 'var(--un-space-8) var(--un-space-6)', background: 'var(--un-color-surface-raised)', border: 'var(--un-border-width-default) solid var(--un-color-border-subtle)', borderRadius: 'var(--un-shape-card)', boxSizing: 'border-box' }}>
          <Verify
            layout="step"
            icon="smartphone"
            title={t(lang, 'Enter the code', 'أدخل الرمز')}
            text={<>{t(lang, 'We texted a code to', 'أرسلنا رمزًا برسالة نصية إلى')} <strong dir="ltr">+1 555 •• 01 42</strong></>}
            aside={<button type="button" className="vc-link" onClick={d.reset}>{t(lang, 'Use a different number', 'استخدم رقمًا آخر')}</button>}
            size={(options.size as OtpSize) ?? 'lg'}
            separator
            value={d.value}
            onChange={d.onChange}
            onComplete={d.onComplete}
            status={d.status}
            disabled={d.disabled}
            clearOnError={d.clearOnError}
            errorMessage={t(lang, `That code didn't work. ${d.tries} tries left.`, `الرمز غير صحيح. تبقّت ${num(lang, d.tries)} محاولات.`)}
            onResend={() => undefined}
            resendIn={45}
            autoFocus={!options.state || options.state === 'live'}
            messages={messages(lang)}
            formatTime={clockFor(lang)}
            footer={<>{t(lang, 'Demo code:', 'الرمز التجريبي:')} <strong dir="ltr">482 913</strong></>}
          />
        </div>
      </div>
    </div>
  );
}
