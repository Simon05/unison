// Real Core components on the docs pages. lang="ar" shows the same screen in Arabic, right to left.
import { useState } from 'react';
import {
  Badge, Button, Callout, Checkbox, Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogTitle, DialogTrigger,
  DirectionProvider, Input, Select, Switch, Tabs,
} from '@unison/core';

const WORDS = {
  en: { name: 'Full name', ph: 'Jane Doe', plan: 'Plan', plans: ['Starter', 'Team', 'Company'], mail: 'Email me when it ships', dark: 'Reminders', save: 'Save', remove: 'Remove', sure: 'Remove Jane Doe?', note: 'They lose access right away. You can add them again later.', cancel: 'Cancel', close: 'Close', tip: 'Press Tab to move through the form.', tabs: ['Profile', 'Status'], active: 'Active', waiting: 'Waiting', late: 'Late' },
  ar: { name: 'الاسم الكامل', ph: 'جين دو', plan: 'الباقة', plans: ['المبتدئة', 'الفريق', 'الشركة'], mail: 'راسلني عند الشحن', dark: 'التذكيرات', save: 'حفظ', remove: 'إزالة', sure: 'إزالة جين دو؟', note: 'ستفقد الوصول فورًا. يمكنك إضافتها لاحقًا.', cancel: 'إلغاء', close: 'إغلاق', tip: 'اضغط Tab للتنقل في النموذج.', tabs: ['الملف', 'الحالة'], active: 'نشط', waiting: 'بالانتظار', late: 'متأخر' },
};

export default function Live({ lang = 'en' }: { lang?: 'en' | 'ar' }) {
  const t = WORDS[lang];
  const dir = lang === 'ar' ? 'rtl' : 'ltr';
  const [on, setOn] = useState(true);
  return (
    <DirectionProvider direction={dir}>
      <div className="live" lang={lang} dir={dir}>
        <Tabs dir={dir} aria-label={t.tabs[0]} items={[
          { value: 'form', label: t.tabs[0], content: (
            <div className="live-form">
              <Input label={t.name} placeholder={t.ph} />
              <Select label={t.plan} defaultValue="1" options={t.plans.map((label, i) => ({ value: String(i), label }))} />
              <Checkbox label={t.mail} defaultChecked />
              <Switch label={t.dark} checked={on} onCheckedChange={setOn} />
              <div className="live-do">
                <Button>{t.save}</Button>
                <Dialog>
                  <DialogTrigger render={<Button variant="secondary" />}>{t.remove}</DialogTrigger>
                  <DialogContent size="sm" closeLabel={t.close}>
                    <div dir={dir} lang={lang}>
                      <DialogTitle>{t.sure}</DialogTitle>
                      <DialogDescription>{t.note}</DialogDescription>
                      <DialogFooter>
                        <DialogClose render={<Button variant="secondary" />}>{t.cancel}</DialogClose>
                        <DialogClose render={<Button variant="danger" />}>{t.remove}</DialogClose>
                      </DialogFooter>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </div>
          ) },
          { value: 'status', label: t.tabs[1], content: (
            <div className="live-form">
              <div className="live-do"><Badge variant="success">{t.active}</Badge><Badge variant="info">{t.waiting}</Badge><Badge variant="warning">{t.late}</Badge></div>
              <Callout variant="info">{t.tip}</Callout>
            </div>
          ) },
        ]} />
      </div>
      <style>{`
        .live { max-inline-size: calc(var(--un-space-32) * 3); }
        .live-form { display: grid; gap: var(--un-space-4); padding-block-start: var(--un-space-5); }
        .live-do { display: flex; flex-wrap: wrap; gap: var(--un-space-3); }
      `}</style>
    </DirectionProvider>
  );
}
