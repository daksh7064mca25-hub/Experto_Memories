/**
 * Evergreen Date Helpers for Demo & Seed Templates
 * ---------------------------------------------------------------------------
 * Guarantees wedding demo dates always auto-roll ~6 months into the future
 * and anniversary copy/milestones stay mathematically consistent with start date.
 */

const MONTH_LONG = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const WEEKDAY_LONG = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const ORDINAL_MONTHS: Record<string, number> = {
  january: 0,
  february: 1,
  march: 2,
  april: 3,
  may: 4,
  june: 5,
  july: 6,
  august: 7,
  september: 8,
  october: 9,
  november: 10,
  december: 11,
};

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function formatFullWeekdayDate(d: Date): string {
  return `${WEEKDAY_LONG[d.getDay()]}, ${MONTH_LONG[d.getMonth()]} ${pad2(d.getDate())}, ${d.getFullYear()}`;
}

function formatMonthDayYear(d: Date): string {
  return `${MONTH_LONG[d.getMonth()]} ${pad2(d.getDate())}, ${d.getFullYear()}`;
}

/**
 * Generates an evergreen future 2–3 day wedding weekend roughly `monthsAhead` months
 * (default 6 months) + `offsetDays` from today, snapped to a Saturday start.
 */
export function getEvergreenWeddingSchedule(
  offsetDays = 0,
  tzOffset = "+05:30",
  timePart = "17:30:00",
  monthsAhead = 6
) {
  const now = new Date();
  const base = new Date(
    now.getFullYear(),
    now.getMonth() + monthsAhead,
    15 + offsetDays,
    12,
    0,
    0,
    0
  );

  // Snap forward to upcoming Saturday (day === 6) for natural weekend itinerary
  const dayOfWeek = base.getDay();
  const daysUntilSaturday = (6 - dayOfWeek + 7) % 7;
  base.setDate(base.getDate() + daysUntilSaturday);

  const day1 = new Date(base.getTime());
  const day0 = new Date(base.getTime());
  day0.setDate(day1.getDate() - 1); // Friday (optional pre-wedding welcome)
  const day2 = new Date(base.getTime());
  day2.setDate(day1.getDate() + 1); // Sunday
  const day3 = new Date(base.getTime());
  day3.setDate(day1.getDate() + 2); // Monday

  // RSVP deadline ~3 weeks prior to wedding day 1
  const rsvp = new Date(day1.getTime());
  rsvp.setDate(rsvp.getDate() - 21);

  const isoDate = `${day1.getFullYear()}-${pad2(day1.getMonth() + 1)}-${pad2(day1.getDate())}`;
  const targetIso = `${isoDate}T${timePart}${tzOffset}`;

  const sameMonthTwoDays = day1.getMonth() === day2.getMonth();
  const twoDayRangeText = sameMonthTwoDays
    ? `${MONTH_LONG[day1.getMonth()]} ${pad2(day1.getDate())} – ${pad2(day2.getDate())}, ${day2.getFullYear()}`
    : `${MONTH_LONG[day1.getMonth()]} ${pad2(day1.getDate())} – ${MONTH_LONG[day2.getMonth()]} ${pad2(day2.getDate())}, ${day2.getFullYear()}`;

  const sameMonthThreeDays = day0.getMonth() === day2.getMonth();
  const threeDayRangeText = sameMonthThreeDays
    ? `${MONTH_LONG[day0.getMonth()]} ${pad2(day0.getDate())} – ${pad2(day2.getDate())}, ${day2.getFullYear()}`
    : `${MONTH_LONG[day0.getMonth()]} ${pad2(day0.getDate())} – ${MONTH_LONG[day2.getMonth()]} ${pad2(day2.getDate())}, ${day2.getFullYear()}`;

  return {
    year: String(day1.getFullYear()),
    singleDayText: formatMonthDayYear(day1),
    twoDayRangeText,
    threeDayRangeText,
    fridayText: formatFullWeekdayDate(day0),
    saturdayText: formatFullWeekdayDate(day1),
    sundayText: formatFullWeekdayDate(day2),
    mondayText: formatFullWeekdayDate(day3),
    rsvpDeadlineDateText: formatMonthDayYear(rsvp),
    targetIso,
  };
}

/**
 * Computes consistent anniversary milestone years and next upcoming anniversary date
 * from a relationship start string like "October 14, 2021".
 */
export function getAnniversaryMilestoneStats(startDateStr = "October 14, 2021") {
  const now = new Date();
  let startYear = 2021;
  let monthIdx = 9; // October
  let day = 14;

  const m = /^([a-zA-Z]+)\s+(\d{1,2})(?:st|nd|rd|th)?(?:,)?\s+(\d{4})$/.exec(
    startDateStr.trim()
  );
  if (m && ORDINAL_MONTHS[m[1].toLowerCase()] !== undefined) {
    monthIdx = ORDINAL_MONTHS[m[1].toLowerCase()];
    day = Number(m[2]);
    startYear = Number(m[3]);
  }

  let completedYears = now.getFullYear() - startYear;
  if (
    now.getMonth() < monthIdx ||
    (now.getMonth() === monthIdx && now.getDate() < day)
  ) {
    completedYears -= 1;
  }
  completedYears = Math.max(1, completedYears);

  const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let nextAnniv = new Date(now.getFullYear(), monthIdx, day);
  if (nextAnniv.getTime() < todayMidnight.getTime()) {
    nextAnniv = new Date(now.getFullYear() + 1, monthIdx, day);
  }

  const nextAnniversaryDate = `${MONTH_LONG[nextAnniv.getMonth()]} ${nextAnniv.getDate()}, ${nextAnniv.getFullYear()}`;
  const yearsLabel = `${completedYears} Beautiful ${completedYears === 1 ? "Year" : "Years"}`;

  return {
    completedYears,
    yearsLabel,
    milestoneMessage: `${yearsLabel} and counting...`,
    nextAnniversaryDate,
  };
}

export function getServerSnapshotMs(): number {
  return Date.now();
}
