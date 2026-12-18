// 글에서 금액을 찾아 숫자로 바꾼다. "30,000원", "3만 원", "삼만 원"을 모두 30000으로 본다.
const DIGIT = "일이삼사오육칠팔구";
const UNIT: Record<string, number> = { 십: 10, 백: 100, 천: 1000 };
const NUMBER = `(?:\\d[\\d,]*(?:\\.\\d+)?|[${DIGIT}])`;

// 한글 숫자는 낱말 첫머리에서만 찾고('공예만 원하면' 제외), '원데이'·'원단'처럼 돈이 아닌 '원'은 뺀다
const AMOUNT = new RegExp(
  `(?:(?<![\\d,.])(?=\\d)|(?<![가-힣])(?=[${DIGIT}십백천만]))(?:${NUMBER}?\\s*[십백천만]\\s*)*${NUMBER}?\\s*원(?![데단하래본고형칙활목예작료])`,
  "g",
);

function toWon(text: string): number {
  let total = 0;
  let section = 0;
  let number: number | null = null;
  for (const token of text.replace(/[\s,원]/g, "").match(/\d+(?:\.\d+)?|[가-힣]/g) ?? []) {
    if (token === "만") {
      total += (section + (number ?? 0) || 1) * 10000;
      section = 0;
      number = null;
    } else if (token in UNIT) {
      section += (number ?? 1) * UNIT[token];
      number = null;
    } else {
      number = DIGIT.includes(token) ? DIGIT.indexOf(token) + 1 : Number(token);
    }
  }
  return total + section + (number ?? 0);
}

export function amountsOf(text: string): number[] {
  return (text.match(AMOUNT) ?? [])
    .filter((found) => /[\d십백천만]/.test(found)) // '이 원'처럼 숫자로 보기 어려운 것은 뺀다
    .map(toWon);
}
