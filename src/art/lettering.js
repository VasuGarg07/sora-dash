const faces = {
  Bungee: ['RAMEN', 'STREET EATS', 'KARAOKE', 'SUSHI', '24H', 'EXPRESS', 'SLOW', 'LOW BAR', 'BBQ'],
  Righteous: ['BOOKS', 'ARCADE', 'COFFEE', 'BAR', 'JAZZ', 'SKY TRAVEL', 'NOVA TECH', 'TAXI'],
  'Bebas Neue': ['GRILL', 'HOTEL', 'PUB', 'DELI', 'OPEN', 'TODAY', 'LUNCH', 'METRO BANK', 'HARBOR CO', 'MINI MART'],
  Pacifico: ['CAFE', 'FLOWERS'],
};
const byText = Object.fromEntries(Object.entries(faces).flatMap(([face, words]) => words.map((word) => [word, face])));

export const faceFor = (text) => `'${byText[text] ?? 'Bungee'}', 'Arial Black', sans-serif`;
export const spelling = (text) => (byText[text] === 'Pacifico' ? text[0] + text.slice(1).toLowerCase() : text);
