// Translations for the "My photo" (custom wallpaper) theme. Overrides older theme text.
// Machine-quality: have native speakers review before launch.
const K = ['settings.themeSub', 'theme.custom', 'settings.customUpload', 'settings.customChange', 'settings.customRemove',
  'settings.customSaved', 'settings.customFail', 'help.appearance.steps'];

const V = {
  hi: ['मौसमी वॉलपेपर और रंग, या अपनी फ़ोटो अपलोड करें।', 'मेरी फ़ोटो', 'फ़ोटो अपलोड करें', 'फ़ोटो बदलें', 'फ़ोटो हटाएँ',
    'आपकी फ़ोटो अब वॉलपेपर है। रंग उसी से मेल खाते चुने गए।', 'यह फ़ोटो इस्तेमाल नहीं हो सकी। छोटी JPG या PNG आज़माएँ।',
    'सेटिंग्स › रूप-रंग में वॉलपेपर, रंग और लोगो बदलते हैं।\nकोई मौसम चुनें, या अपनी तस्वीर लगाने के लिए फ़ोटो अपलोड करें टैप करें; रंग उसी से मिलाए जाते हैं।\n10 भाषाओं में से चुनें; पूरा ऐप एक साथ बदल जाता है।'],
  zh: ['季节壁纸与配色，或上传你自己的照片。', '我的照片', '上传照片', '更换照片', '移除照片',
    '你的照片已设为壁纸，配色已自动匹配。', '无法使用这张照片，请换一张较小的 JPG 或 PNG。',
    '设置 › 外观 可更换壁纸、配色和标志。\n选择一个季节，或点按“上传照片”使用自己的图片；配色会自动匹配。\n可选 10 种语言，整个应用会同时切换。'],
  ja: ['季節の壁紙と配色、または自分の写真をアップロード。', 'マイフォト', '写真をアップロード', '写真を変更', '写真を削除',
    'あなたの写真が壁紙になりました。色も写真に合わせました。', 'この写真は使えませんでした。小さめの JPG か PNG をお試しください。',
    '設定 › 外観 で壁紙、色、ロゴが変わります。\n季節を選ぶか、「写真をアップロード」で自分の写真を使えます。色は写真に合わせて選ばれます。\n10 言語から選べ、アプリ全体が一度に切り替わります。'],
  ko: ['계절 배경과 색상, 또는 내 사진을 올리세요.', '내 사진', '사진 올리기', '사진 바꾸기', '사진 삭제',
    '내 사진이 배경이 되었습니다. 색상도 사진에 맞췄습니다.', '이 사진은 사용할 수 없습니다. 더 작은 JPG나 PNG를 써 보세요.',
    '설정 › 화면 스타일에서 배경, 색상, 로고가 바뀝니다.\n계절을 고르거나 사진 올리기를 눌러 내 사진을 쓰세요. 색상은 사진에 맞춰집니다.\n10개 언어 중에서 고르면 앱 전체가 한 번에 바뀝니다.'],
  fr: ['Fonds et couleurs de saison, ou votre propre photo.', 'Ma photo', 'Ajouter une photo', 'Changer la photo', 'Retirer la photo',
    'Votre photo est maintenant le fond d’écran. Les couleurs ont été assorties.', 'Impossible d’utiliser cette photo. Essayez un JPG ou PNG plus léger.',
    'Réglages › Apparence change le fond, les couleurs et le logo.\nChoisissez une saison, ou touchez Ajouter une photo pour utiliser la vôtre ; les couleurs s’y accordent.\nChoisissez parmi 10 langues ; toute l’app change d’un coup.'],
  de: ['Jahreszeiten-Hintergründe und Farben – oder Ihr eigenes Foto.', 'Mein Foto', 'Foto hochladen', 'Foto ändern', 'Foto entfernen',
    'Ihr Foto ist jetzt der Hintergrund. Die Farben wurden passend gewählt.', 'Dieses Foto ließ sich nicht verwenden. Versuchen Sie ein kleineres JPG oder PNG.',
    'Einstellungen › Darstellung ändert Hintergrund, Farben und Logo.\nWählen Sie eine Jahreszeit oder tippen Sie auf Foto hochladen für Ihr eigenes Bild; die Farben passen sich an.\nWählen Sie aus 10 Sprachen; die ganze App wechselt sofort.'],
  it: ['Sfondi e colori stagionali, o una tua foto.', 'La mia foto', 'Carica foto', 'Cambia foto', 'Rimuovi foto',
    'La tua foto ora è lo sfondo. I colori sono stati abbinati.', 'Impossibile usare questa foto. Prova un JPG o PNG più leggero.',
    'Impostazioni › Aspetto cambia sfondo, colori e logo.\nScegli una stagione o tocca Carica foto per usare la tua immagine; i colori si adattano.\nScegli tra 10 lingue; l’intera app cambia subito.'],
  es: ['Fondos y colores de temporada, o tu propia foto.', 'Mi foto', 'Subir foto', 'Cambiar foto', 'Quitar foto',
    'Tu foto ya es el fondo. Los colores se eligieron a juego.', 'No se pudo usar esa foto. Prueba con un JPG o PNG más pequeño.',
    'Ajustes › Apariencia cambia el fondo, los colores y el logo.\nElige una estación o toca Subir foto para usar tu imagen; los colores combinan con ella.\nElige entre 10 idiomas; toda la app cambia a la vez.'],
  pt: ['Papéis de parede e cores das estações, ou sua própria foto.', 'Minha foto', 'Enviar foto', 'Trocar foto', 'Remover foto',
    'Sua foto agora é o papel de parede. As cores foram combinadas.', 'Não foi possível usar essa foto. Tente um JPG ou PNG menor.',
    'Configurações › Aparência muda o fundo, as cores e o logo.\nEscolha uma estação ou toque em Enviar foto para usar sua imagem; as cores combinam com ela.\nEscolha entre 10 idiomas; o app inteiro muda de uma vez.'],
};

export const CUSTOM_STRINGS = Object.fromEntries(
  Object.entries(V).map(([lang, vals]) => {
    if (vals.length !== K.length) throw new Error(`translations-custom: ${lang} has ${vals.length} strings, expected ${K.length}`);
    return [lang, Object.fromEntries(K.map((k, i) => [k, vals[i]]))];
  })
);
