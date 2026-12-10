// Saving files and printing: the browser way, or Android's own screens inside the Android app
// (its WebView ignores download links and window.print).
import { Capacitor, registerPlugin } from '@capacitor/core';

const onAndroid = Capacitor.getPlatform() === 'android';
const Native = onAndroid ? registerPlugin('XFloraNative') : null;

export async function saveFile(name, type, text) {
  if (Native) {
    try { await Native.saveFile({ name, type, text }); } catch (e) { window.alert(e.message); }
    return;
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: `${type};charset=utf-8` }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

// Resolves when the print dialog is closed.
export async function printPage() {
  if (!Native) { window.print(); return; }
  try { await Native.print({ name: 'XFlora' }); } catch (e) { window.alert(e.message); }
}
