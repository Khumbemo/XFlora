import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Scissors, ShoppingBag, Coins, Trophy, FileDown, Printer, Percent, Wallet, TrendingUp } from 'lucide-react';
import { monthName } from '../lib/recommend.js';
import { yearSummary, harvestCSV, fmtMoney, orderIncome } from '../lib/harvest.js';
import { saveFile, printPage } from '../lib/native.js';
import { useT } from '../i18n/index.jsx';
import { expensesFor } from '../lib/shop.js';

// Year report: monthly revenue, best sellers and sell-through, with CSV and print/PDF export.
export default function YearReport({ harvests, settings, expenses = [], orders = [] }) {
  const t = useT();
  const cur = settings.currency || 'USD';
  const [year, setYear] = useState(new Date().getFullYear());
  const sum = useMemo(() => yearSummary(harvests, year), [harvests, year]);
  const maxRev = Math.max(1, ...sum.months.map((m) => m.revenue));
  const maxCut = Math.max(1, ...sum.months.map((m) => m.cut));
  const useRevenue = sum.revenue > 0;
  const fromOrders = useMemo(() => orderIncome(orders, `${year}-`), [orders, year]);
  const spent = useMemo(() => expensesFor(expenses, `${year}-`).total, [expenses, year]);

  function exportCSV() {
    const header = [t('h.date'), t('plan.flower'), t('h.stemsCutShort'), t('h.stemsSoldShort'), t('report.priceEach'), t('h.revenue'), t('h.note')];
    saveFile(`xflora-harvest-${year}.csv`, 'text/csv', '\uFEFF' + harvestCSV(sum.entries, header));
  }

  return (
    <div className="stack year-report">
      <div className="card month-nav">
        <button className="icon-btn round" aria-label={t('report.prevYear')} onClick={() => setYear((y) => y - 1)}><ChevronLeft size={18} /></button>
        <strong>{t('report.title', { year })}</strong>
        <button className="icon-btn round" aria-label={t('report.nextYear')} onClick={() => setYear((y) => y + 1)}><ChevronRight size={18} /></button>
      </div>

      {sum.entries.length === 0 && !fromOrders ? (
        <div className="empty-state"><Scissors size={36} strokeWidth={1.5} /><p>{t('report.empty', { year })}</p></div>
      ) : (<>
        <div className="stat-grid">
          <div className="card stat"><Scissors size={20} /><b>{sum.cut}</b><span>{t('h.stemsCutShort')}</span></div>
          <div className="card stat"><ShoppingBag size={20} /><b>{sum.sold}</b><span>{t('h.stemsSoldShort')}</span></div>
          <div className="card stat"><Percent size={20} /><b>{sum.sellThrough}%</b><span>{t('report.sellThrough')}</span></div>
          <div className="card stat"><Coins size={20} /><b className="money">{fmtMoney(sum.revenue, cur)}</b><span>{t('h.revenue')}</span></div>
          {spent > 0 && <div className="card stat"><Wallet size={20} /><b className="money">{fmtMoney(spent, cur)}</b><span>{t('exp.spent')}</span></div>}
          {fromOrders > 0 && <div className="card stat"><Coins size={20} /><b className="money">{fmtMoney(fromOrders, cur)}</b><span>{t('orders.paidIncome')}</span></div>}
          {spent > 0 && <div className={`card stat ${sum.revenue + fromOrders - spent < 0 ? 'alert' : ''}`}><TrendingUp size={20} /><b className="money">{fmtMoney(sum.revenue + fromOrders - spent, cur)}</b><span>{t('exp.profit')}</span></div>}
        </div>

        <div className="card">
          <h3>{useRevenue ? t('report.byMonthRevenue') : t('report.byMonthCut')}</h3>
          <div className="vbars" role="img" aria-label={useRevenue ? t('report.byMonthRevenue') : t('report.byMonthCut')}>
            {sum.months.map((m, i) => {
              const v = useRevenue ? m.revenue : m.cut;
              const pct = (v / (useRevenue ? maxRev : maxCut)) * 100;
              return (
                <div key={i} className={`vbar ${i === sum.bestMonth ? 'best' : ''}`} title={`${monthName(i)}: ${useRevenue ? fmtMoney(v, cur) : v}`}>
                  <span className="vbar-fill" style={{ height: `${Math.max(pct, v ? 3 : 0)}%` }} />
                  <span className="vbar-label">{monthName(i)}</span>
                </div>
              );
            })}
          </div>
          {sum.bestMonth >= 0 && <p className="small muted"><Trophy size={14} /> {t('report.bestMonth', { month: monthName(sum.bestMonth), value: fmtMoney(sum.months[sum.bestMonth].revenue, cur) })}</p>}
        </div>

        <div className="card">
          <h3><Trophy size={18} /> {t('report.bestSellers')}</h3>
          <div className="table-wrap">
            <table className="report-table">
              <thead>
                <tr><th>{t('plan.flower')}</th><th>{t('h.stemsCutShort')}</th><th>{t('h.stemsSoldShort')}</th><th>{t('report.sellThroughShort')}</th><th>{t('report.perStem')}</th><th>{t('h.revenue')}</th></tr>
              </thead>
              <tbody>
                {sum.byFlower.map((r) => (
                  <tr key={r.flowerId}>
                    <td>{r.flower?.name || r.flowerId}</td><td>{r.cut}</td><td>{r.sold}</td>
                    <td className={r.sellThrough < 50 ? 'low' : ''}>{r.sellThrough}%</td>
                    <td>{fmtMoney(r.perStem, cur)}</td><td><b>{fmtMoney(r.revenue, cur)}</b></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {sum.byFlower.some((r) => r.cut >= 20 && r.sellThrough < 50) && <p className="small muted">{t('report.lowHint')}</p>}
        </div>

        <div className="row gap wrap no-print">
          <button className="btn ghost" onClick={exportCSV}><FileDown size={18} /> {t('report.csv')}</button>
          <button className="btn ghost" onClick={printPage}><Printer size={18} /> {t('report.print')}</button>
        </div>
      </>)}
    </div>
  );
}
