import { useState } from 'react';
import { Flower2, ShieldAlert } from 'lucide-react';
import Care from './Care.jsx';
import Threats from './Threats.jsx';
import { useT } from '../i18n/index.jsx';

// The Guide tab: flower care, or weeds, pests and diseases.
export default function Guide({ initialView, ...props }) {
  const t = useT();
  const [view, setView] = useState(initialView === 'threats' ? 'threats' : 'care');
  const switcher = (
    <div className="seg">
      <button className={view === 'care' ? 'on' : ''} onClick={() => setView('care')}><Flower2 size={17} /> {t('care.tab')}</button>
      <button className={view === 'threats' ? 'on' : ''} onClick={() => setView('threats')}><ShieldAlert size={17} /> {t('care.tabThreats')}</button>
    </div>
  );
  return view === 'care' ? <Care switcher={switcher} settings={props.settings} /> : <Threats {...props} switcher={switcher} />;
}
