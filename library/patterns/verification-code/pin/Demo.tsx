import { Verify } from './Verify';
import type { OtpSize } from './OtpInput';
import { useDemoCode, messages } from '../_demo';
import { useLang, t, num } from '../../../_shared/demo';
import '../../../_shared/demo.css';

const PIN = '2580';

export default function Demo({ options }: { options: Record<string, string> }) {
  const lang = useLang();
  const d = useDemoCode(options.state, PIN);
  const m = { ...messages(lang), label: t(lang, 'PIN', 'الرمز السري'), success: t(lang, 'Approved', 'تمت الموافقة') };
  return (
    <div className="demo-center" style={{ alignContent: 'center' }}>
      <div style={{ display: 'grid', justifyItems: 'center' }}>
        <Verify
          layout="card"
          icon="lock"
          title={t(lang, 'Approve with your PIN', 'وافق برمزك السري')}
          text={t(lang, 'Enter your 4-digit PIN to send “Q1 budget plan” to the customer.', 'أدخل رمزك السري المكوّن من ٤ أرقام لإرسال «خطة ميزانية الربع الأول» إلى العميل.')}
          length={4}
          mask={options.digits !== 'shown'}
          size={(options.size as OtpSize) ?? 'lg'}
          value={d.value}
          onChange={d.onChange}
          onComplete={d.onComplete}
          status={d.status}
          disabled={d.disabled}
          clearOnError={d.clearOnError}
          errorMessage={t(lang, `Wrong PIN. ${d.tries} tries left before it locks for 10 minutes.`, `رمز سري خاطئ. تبقّت ${num(lang, d.tries)} محاولات قبل القفل لعشر دقائق.`)}
          messages={m}
          footer={<>{t(lang, 'Demo PIN:', 'الرمز التجريبي:')} <strong dir="ltr">2580</strong></>}
        />
      </div>
    </div>
  );
}
