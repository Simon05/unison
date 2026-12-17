import { useState } from 'react';
import { AdvancedTable } from './Table';
import { CLIENTS, MORE_CLIENTS, L, money } from '../_demo-data';
import { PEOPLE, seeded, useDemoState, useLang, t, num } from '../../../_shared/demo';
import { Icon } from '../../../_shared/icons';
import '../../../_shared/demo.css';

type Account = { id: string; name: { en: string; ar: string }; owner: { en: string; ar: string }; plan: string; status: 'active' | 'trial' | 'risk' | 'churned'; mrr: number; updated: number; mine: boolean };
const r = seeded(3);
const STATUSES: Account['status'][] = ['active', 'active', 'active', 'trial', 'risk', 'churned'];
const SEED: Account[] = Array.from({ length: 24 }, (_, i) => ({
  id: `a${i}`, name: [...CLIENTS, ...MORE_CLIENTS][i],
  owner: PEOPLE[i % PEOPLE.length], plan: ['Starter', 'Team', 'Enterprise'][i % 3],
  status: STATUSES[Math.floor(r() * STATUSES.length)], mrr: Math.round(200 + r() * 12000), updated: Math.round(1 + r() * 40), mine: i % 3 === 0,
}));

export default function Demo({ options }: { options: Record<string, string> }) {
  const lang = useLang();
  const [rows, setRows] = useState(SEED);
  const [state, retry] = useDemoState(options.state);
  const count = (n: number) => t(lang, n === 1 ? '1 account' : `${n} accounts`, n === 1 ? 'حساب واحد' : n === 2 ? 'حسابان' : `${num(lang, n)} ${n <= 10 ? 'حسابات' : 'حسابًا'}`);
  const st = { active: t(lang, 'Active', 'نشط'), trial: t(lang, 'Trial', 'تجريبي'), risk: t(lang, 'At risk', 'معرّض للخطر'), churned: t(lang, 'Churned', 'منسحب') };
  const plans: Record<string, string> = { Starter: t(lang, 'Starter', 'المبتدئة'), Team: t(lang, 'Team', 'الفريق'), Enterprise: t(lang, 'Enterprise', 'المؤسسات') };
  return (
    <div className="demo-center">
      <AdvancedTable<Account>
        label={t(lang, 'Accounts', 'الحسابات')} rows={rows} rowKey={(x) => x.id} state={state} onRetry={retry}
        search={(x) => `${x.name.en} ${x.name.ar} ${x.owner.en} ${x.owner.ar} ${x.plan}`}
        views={[
          { id: 'all', label: t(lang, 'All accounts', 'كل الحسابات'), filter: () => true },
          { id: 'mine', label: t(lang, 'Mine', 'حساباتي'), filter: (x) => x.mine },
          { id: 'risk', label: t(lang, 'At risk', 'معرّضة للخطر'), filter: (x) => x.status === 'risk' },
        ]}
        filter={{ id: 'status', label: t(lang, 'Status', 'الحالة'), get: (x) => x.status, options: (Object.keys(st) as Account['status'][]).map((k) => ({ value: k, label: st[k] })) }}
        bulkActions={[
          { id: 'export', label: t(lang, 'Export', 'تصدير'), icon: <Icon name="download" /> },
          { id: 'archive', label: t(lang, 'Archive', 'أرشفة'), icon: <Icon name="trash" />, tone: 'danger' },
        ]}
        onBulk={(a, keys) => {
          if (a === 'export') return { message: t(lang, `${count(keys.length)} exported`, `تم تصدير ${count(keys.length)}`) };
          const before = rows;
          setRows((rs) => rs.filter((x) => !keys.includes(x.id)));
          return { message: t(lang, `${count(keys.length)} archived`, `تمت أرشفة ${count(keys.length)}`), undo: () => setRows(before) };
        }}
        onEdit={(k, _c, v) => v.trim() && setRows((rs) => rs.map((x) => (x.id === k ? { ...x, name: { en: v, ar: v } } : x)))}
        labels={{ number: (n) => num(lang, n), search: t(lang, 'Search accounts', 'ابحث في الحسابات'), columns: t(lang, 'Columns', 'الأعمدة'), selected: t(lang, 'selected', 'محدد'), clear: t(lang, 'Clear', 'إلغاء'), selectAll: t(lang, 'Select all', 'تحديد الكل'), selectRow: t(lang, 'Select', 'تحديد'), noMatch: t(lang, 'No accounts match.', 'لا توجد حسابات مطابقة.'), clearFilters: t(lang, 'Clear filters', 'مسح عوامل التصفية'), empty: t(lang, 'No accounts yet. They appear here when someone signs up.', 'لا توجد حسابات بعد.'), error: t(lang, "Accounts couldn't load. Check your connection.", 'تعذّر تحميل الحسابات.'), loading: t(lang, 'Loading accounts', 'جارٍ التحميل'), retry: t(lang, 'Try again', 'حاول مجددًا'), undo: t(lang, 'Undo', 'تراجع'), count: (n, all) => (n === all ? count(all) : t(lang, `${n} of ${count(all)}`, `${num(lang, n)} من ${count(all)}`)) }}
        columns={[
          { id: 'name', width: '32%', header: t(lang, 'Account', 'الحساب'), sortValue: (x) => L(lang, x.name), cell: (x) => L(lang, x.name), editable: { get: (x) => L(lang, x.name), label: t(lang, 'Account name', 'اسم الحساب') } },
          { id: 'status', width: '13%', header: t(lang, 'Status', 'الحالة'), sortValue: (x) => x.status, cell: (x) => <span className={`at-demo-badge b-${x.status}`}>{st[x.status]}</span> },
          { id: 'plan', width: '11%', header: t(lang, 'Plan', 'الباقة'), hideable: true, cell: (x) => plans[x.plan] },
          { id: 'owner', width: '20%', header: t(lang, 'Owner', 'المسؤول'), hideable: true, hideBelow: 'lg', cell: (x) => <span className="at-demo-owner">{L(lang, x.owner)}</span> },
          { id: 'mrr', width: '14%', header: t(lang, 'Monthly revenue', 'الإيراد الشهري'), align: 'end', hideable: true, sortValue: (x) => x.mrr, cell: (x) => money(lang, x.mrr) },
          { id: 'updated', width: '10%', header: t(lang, 'Updated', 'آخر تحديث'), align: 'end', hideable: true, hideBelow: 'lg', sortValue: (x) => x.updated, cell: (x) => t(lang, `${x.updated}d ago`, `قبل ${num(lang, x.updated)} يوم`) },
        ]} />
      <style>{`
        .at-demo-badge{display:inline-flex;padding:0 var(--un-space-2);border-radius:var(--un-radius-full);font-size:var(--un-font-size-xs);font-weight:var(--un-font-weight-medium);background:var(--un-color-status-success-bg);color:var(--un-color-status-success-content)}
        .at-demo-owner{display:block;max-inline-size:calc(var(--un-space-32)*1.25);overflow:hidden;text-overflow:ellipsis}
        .b-trial{background:var(--un-color-status-info-bg);color:var(--un-color-status-info-content)}
        .b-risk{background:var(--un-color-status-warning-bg);color:var(--un-color-status-warning-content)}
        .b-churned{background:color-mix(in oklab,var(--un-color-content-primary) 8%,transparent);color:var(--un-color-content-secondary)}
      `}</style>
    </div>
  );
}
