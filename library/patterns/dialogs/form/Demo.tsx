import { useRef, useState } from 'react';
import { Button, Dialog, DialogClose, DialogContent, Field } from './Dialog';
import { Frame } from '../_frame';
import { useLang, t } from '../../../_shared/demo';
import '../../../_shared/demo.css';

export default function Demo({ options }: { options: Record<string, string> }) {
  const lang = useLang();
  const frame = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(true);
  return (
    <Frame ref={frame} lang={lang} phone={options.screen === 'phone'} action={t(lang, 'Edit', 'تعديل')} onAction={() => setOpen(true)}>
      <Dialog open={open} onOpenChange={setOpen} modal="trap-focus" disablePointerDismissal>
        <DialogContent
          container={frame}
          title={t(lang, 'Edit agent', 'تعديل الوكيل')}
          description={t(lang, 'Changes apply from its next run.', 'تسري التغييرات من تشغيله التالي.')}
          closeLabel={t(lang, 'Close', 'إغلاق')}
          footer={<>
            <DialogClose render={<Button />}>{t(lang, 'Cancel', 'إلغاء')}</DialogClose>
            <DialogClose render={<Button variant="primary" />}>{t(lang, 'Save', 'حفظ')}</DialogClose>
          </>}
        >
          <div className="dl-stack">
            <Field label={t(lang, 'Name', 'الاسم')} defaultValue={t(lang, 'Release notes writer', 'كاتب ملاحظات الإصدار')} />
            <Field label={t(lang, 'Posts to', 'ينشر في')} defaultValue="#team-updates" dir="ltr" hint={t(lang, 'A channel or a person.', 'قناة أو شخص.')} />
          </div>
        </DialogContent>
      </Dialog>
    </Frame>
  );
}
