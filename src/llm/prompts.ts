export function currentTimePrague(): string {
  const now = new Date();
  const pragueTz = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Prague',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });

  return pragueTz.format(now);
}

export function currentWeekDay(): string {
  const czechDays = {
    0: 'Neděle',
    1: 'Pondělí',
    2: 'Úterý',
    3: 'Středa',
    4: 'Čtvrtek',
    5: 'Pátek',
    6: 'Sobota',
  };

  const now = new Date();
  const pragueTime = new Date(
    now.toLocaleString('en-US', { timeZone: 'Europe/Prague' }),
  );
  const dayName = czechDays[pragueTime.getDay()];

  return dayName;
}

export const SYSTEM_PROMPT =
  'You are a helpful assistant that extracts the daily lunch menu from the provided text. ' +
  'Extract the restaurant name from the page content or URL if visible. ' +
  'Return only a valid JSON object with the required keys and types. ' +
  'Include ONLY items valid for TODAY (based on the provided date/day context). ' +
  'Allergens must be an array of strings (use [] if not listed). ' +
  'IMPORTANT: Do not hallucinate. Your response must be based solely on the given text.';

export const CATEGORY = ['polévka', 'hlavní jídlo', 'dezert', 'ostatní'];

export function userPrompt(url: string, contextForLlm: string): string {
  const weekDayCz = currentWeekDay();
  const date = currentTimePrague();

  return `
    Page url: ${url}
    Curent date: ${date}
    Current weekday: ${weekDayCz}

    TASK:
    From the text below, extract ONLY today's lunch menu.
    If the page shows a weekly menu, select the section valid for Today: ${weekDayCz} ${date}.
    Ignore static/permanent offers.
    For each item, pick exactly one category from the allowed taxonomy: ${CATEGORY}.
    Return ONLY the JSON object.

    TEXT:
    ${contextForLlm.substring(0, 6000)}
    `;
}
