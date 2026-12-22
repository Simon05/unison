import { useRef, useState } from 'react';
import { AlertDialog } from './Dialog';
import { Frame } from '../_frame';
import { useLang, t } from '../../../_shared/demo';
import '../../../_shared/demo.css';

export default function Demo({ options }: { options: Record<string, string> }) {
  const lang = useLang();
  const frame = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(true);
  const danger = options.tone !== 'neutral';
  return (
    <Frame ref={frame} lang={lang} phone={options.screen === 'phone'} action={danger ? t(lang, 'Delete', 'حذف') : t(lang, 'Pause', 'إيقاف')} onAction={() => setOpen(true)}>
      <AlertDialog
        open={open}
        onOpenChange={setOpen}
        container={frame}
        danger={danger}
        title={danger ? t(lang, 'Delete “Release notes writer”?', 'حذف «كاتب ملاحظات الإصدار»؟') : t(lang, 'Pause “Release notes writer”?', 'إيقاف «كاتب ملاحظات الإصدار» مؤقتًا؟')}
        description={danger
          ? t(lang, 'Its 14 past runs and their drafts go too. You can’t undo this.', 'ستُحذف معه ١٤ عملية سابقة ومسوداتها. لا يمكن التراجع عن ذلك.')
          : t(lang, 'It skips its runs until you start it again. Nothing is deleted.', 'سيتخطّى عملياته حتى تعيد تشغيله. لن يُحذف شيء.')}
        cancelLabel={danger ? t(lang, 'Keep agent', 'الإبقاء على الوكيل') : t(lang, 'Not now', 'ليس الآن')}
        confirmLabel={danger ? t(lang, 'Delete agent', 'حذف الوكيل') : t(lang, 'Pause agent', 'إيقاف الوكيل')}
        onConfirm={() => new Promise((r) => setTimeout(r, 1200))}
      />
    </Frame>
  );
}
