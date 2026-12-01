import type { JourneyState } from './journeyState';

/**
 * The results summary line (S4.9, decision 47): one sentence that
 * repeats the search back — items, goal, what matters most, place,
 * distance — so a wrong-looking list explains itself at once. Every
 * part is real, from the journey; a part with no answer is left out
 * rather than guessed. The wording is provisional: the redesign's
 * example is "Jacket — broken zipper. Repair. Free first. Near 02131.
 * Up to 5 miles." — this composer builds the same shape from the
 * stored answers.
 */
export function resultSummaryLine(journey: JourneyState): string {
  const parts: string[] = [];
  const items = journey.items.map((item) => item.type).join(', ');
  if (items) parts.push(items);
  const goalWord =
    journey.goal === 'reuse'
      ? 'Reuse'
      : journey.goal === 'recycle'
        ? 'Recycle'
        : journey.goal === 'circular'
          ? 'Circular'
          : 'Repair';
  parts.push(goalWord);
  if (journey.priority === 'money') parts.push('Free first');
  if (journey.priority === 'time') parts.push('Soonest first');
  const place = journey.locationInput.trim();
  if (place) parts.push(`Near ${place}`);
  if (journey.willingDistance !== undefined) {
    parts.push(
      `Up to ${journey.willingDistance} ${journey.willingDistance === 1 ? 'mile' : 'miles'}`,
    );
  }
  return parts.join('. ') + '.';
}
