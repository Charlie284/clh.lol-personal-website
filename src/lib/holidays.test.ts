import { expect, it } from "vitest";
import { getHoliday } from "./holidays";

it("covers each holiday from local midnight to midnight and nothing around it", () => {
  const found: string[] = [];
  for (let day = 0; day < 365; day += 1) {
    const start = getHoliday(new Date(2027, 0, 1 + day), "")?.id;
    const end = getHoliday(new Date(2027, 0, 1 + day, 23, 59, 59), "")?.id;
    expect(end).toBe(start);
    const date = new Date(2027, 0, 1 + day);
    if (start) found.push(`${date.getMonth() + 1}/${date.getDate()} ${start}`);
  }
  expect(found).toEqual([
    "1/1 new-year", "2/14 valentines", "3/14 pi-day", "3/28 easter", "4/1 april-fools", "4/17 birthday",
    "5/4 may-4", "7/4 july-4", "9/13 programmers-day", "9/19 pirate-day",
    "10/31 halloween", "11/25 thanksgiving", "12/23 christmas", "12/24 christmas", "12/25 christmas", "12/26 christmas",
    "12/31 new-year",
  ]);
});

it("finds the holidays that move each year", () => {
  const on = (year: number, month: number, day: number) => getHoliday(new Date(year, month - 1, day), "")?.id;
  for (const [year, month, day] of [[2028, 4, 16], [2029, 4, 1], [2030, 4, 21], [2035, 3, 25], [2038, 4, 25]]) {
    expect(on(year, month, day)).toBe("easter");
  }
  for (const [year, day] of [[2026, 26], [2028, 23], [2029, 22], [2030, 28]]) {
    expect(on(year, 11, day)).toBe("thanksgiving");
  }
  expect(on(2028, 2, 29)).toBe("leap-day");
  expect(on(2027, 3, 1)).toBeUndefined();
  expect(on(2028, 9, 12)).toBe("programmers-day");
  expect(on(2028, 9, 13)).toBeUndefined();
  expect(on(2033, 4, 17)).toBe("birthday");
});

it("previews a holiday on any date, over the real one, and ignores unknown names", () => {
  expect(getHoliday(new Date(2027, 6, 1), "?holiday=pi-day")?.id).toBe("pi-day");
  expect(getHoliday(new Date(2027, 11, 25), "?holiday=birthday")?.id).toBe("birthday");
  expect(getHoliday(new Date(2027, 6, 1), "?holiday=nope")).toBeUndefined();
});
