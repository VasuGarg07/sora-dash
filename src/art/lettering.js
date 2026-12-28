const faces = {
  'Dela Gothic One': ['ラーメン', 'コンビニ', 'カラオケ', 'すし', 'ホテル', '頭上注意', '宅配便', 'タクシー', '止まれ', '東都銀行', '桜井電機', '薬', '酒場', '営業中'],
  'Reggae One': ['居酒屋', '本屋', 'ゲーム', 'バー', '焼鳥', '麻雀', '占い', '大盛り', '港商事'],
  'Mochiy Pop One': ['カフェ', '花屋', 'たこ焼き', '喫茶', 'おすすめ', '空の旅'],
};
const byText = {};
function assign(face, words) {
  for (const word of words) {
    byText[word] = face;
    for (const char of word) byText[char] ??= face;
  }
}
for (const [face, words] of Object.entries(faces)) assign(face, words);

export const faceFor = (text) => `'${byText[text] ?? 'Bungee'}', 'Yu Gothic', Meiryo, 'Hiragino Sans', sans-serif`;
export const signFonts = Object.entries(faces).map(([face, words]) => [face, words.join('')]);

export function learnLettering(lettering = {}) {
  return Promise.all(Object.entries(lettering).map(([face, words]) => {
    assign(face, words);
    return document.fonts.load(`40px '${face}'`, words.join(''));
  }));
}

export function drawStacked(c, text, x, top, height, draw) {
  [...text].forEach((char, i) => {
    c.save();
    c.translate(x, top + (i + 0.53) * height / text.length);
    if (char === 'ー') c.rotate(Math.PI / 2);
    draw(char);
    c.restore();
  });
}
