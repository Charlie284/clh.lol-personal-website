const key = (date: Date) => `${date.getMonth() + 1}-${date.getDate()}`;

/** Western Easter Sunday, by the anonymous Gregorian algorithm. */
function easter(year: number) {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const g = Math.floor((8 * b + 13) / 25);
  const h = (19 * a + b - Math.floor(b / 4) - g + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  return new Date(year, 2, 22 + h + l - 7 * m);
}

/** The fourth Thursday in November. */
const thanksgiving = (year: number) => new Date(year, 10, 22 + (11 - new Date(year, 10, 1).getDay()) % 7);

// The first match wins: Easter sometimes lands on April 17.
// New characters in a greeting also need adding to the kicker subset in scripts/optimize-fonts.py.
const holidays = [
  { id: "new-year", days: () => ["12-31", "1-1"], greeting: "Happy New Year, I’m" },
  { id: "valentines", days: () => ["2-14"], greeting: "Happy Valentine’s Day, I’m" },
  { id: "pi-day", days: () => ["3-14"], greeting: "Happy Pi Day, I’m" },
  { id: "birthday", days: () => ["4-17"], greeting: "It’s my birthday! I’m" },
  { id: "easter", days: (year: number) => [key(easter(year))], greeting: "Happy Easter, I’m" },
  { id: "july-4", days: () => ["7-4"], greeting: "Happy 4th of July, I’m" },
  // The 256th day of the year.
  { id: "programmers-day", days: (year: number) => [key(new Date(year, 0, 256))], greeting: "Happy Programmer’s Day, I’m" },
  { id: "halloween", days: () => ["10-31"], greeting: "Happy Halloween, I’m" },
  { id: "thanksgiving", days: (year: number) => [key(thanksgiving(year))], greeting: "Happy Thanksgiving, I’m" },
  { id: "christmas", days: () => ["12-23", "12-24", "12-25", "12-26"], greeting: "Happy holidays, I’m" },
] as const;

export type Holiday = (typeof holidays)[number];

/** Uses the visitor's local date. `/?holiday=<id>` previews one on any day. */
export function getHoliday(date = new Date(), search = window.location.search): Holiday | undefined {
  const preview = new URLSearchParams(search).get("holiday");
  return holidays.find(({ id }) => id === preview) ??
    holidays.find(({ days }) => days(date.getFullYear()).includes(key(date)));
}
