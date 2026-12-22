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
        <Verify
          layout="card"
          icon="mail"
          title={t(lang, 'Check your email', 'تحقّق من بريدك')}
          text={<>{t(lang, 'We sent a 6-digit code to', 'أرسلنا رمزًا من ٦ أرقام إلى')} <strong dir="ltr">nora@example.com</strong></>}
          size={(options.size as OtpSize) ?? 'md'}
          separator
          value={d.value}
          onChange={d.onChange}
          onComplete={d.onComplete}
          status={d.status}
          disabled={d.disabled}
          clearOnError={d.clearOnError}
          errorMessage={t(lang, `That code didn't work. ${d.tries} tries left.`, `الرمز غير صحيح. تبقّت ${num(lang, d.tries)} محاولات.`)}
          onResend={() => undefined}
          resendIn={30}
          messages={messages(lang)}
          formatTime={clockFor(lang)}
          footer={<>{t(lang, 'Demo code:', 'الرمز التجريبي:')} <strong dir="ltr">482 913</strong></>}
        />
      </div>
    </div>
  );
}
