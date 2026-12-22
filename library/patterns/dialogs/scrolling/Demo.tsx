import { Fragment, useRef, useState } from 'react';
import { Button, Dialog, DialogClose, DialogContent } from './Dialog';
import { Frame } from '../_frame';
import { useLang, t } from '../../../_shared/demo';
import '../../../_shared/demo.css';

const NOTES = [
  ['Runs on a schedule', 'Pick a day and time, or run on every new email. Each run is logged with what it read and wrote.', 'التشغيل حسب جدول', 'اختر يومًا ووقتًا، أو شغّله مع كل بريد جديد. تُسجَّل كل عملية بما قرأته وكتبته.'],
  ['Drafts, never sends', 'Agents write drafts for you to check. Nothing leaves the workspace until a person presses Send.', 'مسودات فقط', 'يكتب الوكلاء مسودات لتراجعها. لا يخرج شيء من مساحة العمل حتى يضغط شخص على إرسال.'],
  ['Who can see what', 'An agent sees only the channels and folders you connect. Remove a connection to stop its access at once.', 'من يرى ماذا', 'يرى الوكيل القنوات والمجلدات التي تربطها فقط. احذف الربط لإيقاف وصوله فورًا.'],
  ['Costs', 'A run costs what its model reads and writes. Longer runs cost a little more; the monthly cap stops them before it is passed.', 'التكلفة', 'تكلف العملية ما يقرؤه النموذج ويكتبه. العمليات الأطول أغلى قليلًا، ويوقفها الحد الشهري قبل تجاوزه.'],
  ['History', 'Every change to an agent is kept for a year, with who made it and when.', 'السجل', 'يُحفظ كل تغيير على الوكيل لمدة سنة، مع من أجراه ومتى.'],
  ['Turning it off', 'Pause an agent to skip its runs, or delete it to remove its history too.', 'الإيقاف', 'أوقف الوكيل مؤقتًا لتخطي عملياته، أو احذفه لحذف سجله أيضًا.'],
];

export default function Demo({ options }: { options: Record<string, string> }) {
  const lang = useLang();
  const frame = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(true);
  return (
    <Frame ref={frame} lang={lang} phone={options.screen === 'phone'} action={t(lang, 'About', 'حول')} onAction={() => setOpen(true)}>
      <Dialog open={open} onOpenChange={setOpen} modal="trap-focus">
        <DialogContent
          container={frame}
          size="md"
          title={t(lang, 'How agents work', 'كيف يعمل الوكلاء')}
          description={t(lang, 'Read this once before you turn one on.', 'اقرأ هذا مرة قبل أن تشغّل وكيلًا.')}
          closeLabel={t(lang, 'Close', 'إغلاق')}
          footer={<>
            <DialogClose render={<Button />}>{t(lang, 'Later', 'لاحقًا')}</DialogClose>
            <DialogClose render={<Button variant="primary" />}>{t(lang, 'Got it', 'فهمت')}</DialogClose>
          </>}
        >
          {NOTES.map(([h, p, ha, pa]) => (
            <Fragment key={h}>
              <h3>{t(lang, h, ha)}</h3>
              <p>{t(lang, p, pa)}</p>
            </Fragment>
          ))}
        </DialogContent>
      </Dialog>
    </Frame>
  );
}
