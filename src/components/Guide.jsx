import { useState } from 'react';
import { Flower2, ShieldAlert, Layers } from 'lucide-react';
import Care from './Care.jsx';
import Threats from './Threats.jsx';
import Soil from './Soil.jsx';
import { useT } from '../i18n/index.jsx';

// The Guide tab: flower care, or weeds, pests and diseases.
export default function Guide({ initialView, ...props }) {
  const t = useT();
  // initialView: 'care', 'threats', 'soil', or 'threats:<id>' / 'care:<id>' to open one card.
  const [startView, startId] = String(initialView || 'care').split(':');
  const [view, setView] = useState(['threats', 'soil'].includes(startView) ? startView : 'care');
  const [focus, setFocus] = useState({ care: startView === 'care' ? startId : null, threats: startView === 'threats' ? startId : null });
  const openThreat = (id) => { setFocus({ care: null, threats: id }); setView('threats'); };
  const openFlower = (id) => { setFocus({ care: id, threats: null }); setView('care'); };
  const switcher = (
    <div className="seg scroll">
      <button className={view === 'care' ? 'on' : ''} onClick={() => setView('care')}><Flower2 size={17} /> {t('care.tab')}</button>
      <button className={view === 'threats' ? 'on' : ''} onClick={() => setView('threats')}><ShieldAlert size={17} /> {t('care.tabThreats')}</button>
      <button className={view === 'soil' ? 'on' : ''} onClick={() => setView('soil')}><Layers size={17} /> {t('soil.tab')}</button>
    </div>
  );
  if (view === 'soil') return <Soil switcher={switcher} settings={props.settings} setSettings={props.setSettings} onFlower={openFlower} />;
  return view === 'care'
    ? <Care switcher={switcher} settings={props.settings} focusId={focus.care} onProblem={openThreat} />
    : <Threats {...props} switcher={switcher} focusId={focus.threats} onFlower={openFlower} />;
}
