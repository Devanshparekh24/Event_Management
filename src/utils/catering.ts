import type { EventTemplate, Household, SubEvent } from '@/types/models';

export interface CateringCountsResult {
  residingCount: number;
  visitingCount: number;
  baseTotal: number;
  bufferPlates: number;
  grandTotal: number;
  adultCount: number;
  childCount: number;
  vegCount: number;
  jainCount: number;
  nonVegCount: number;
  matchingSubEvents: SubEvent[];
}

export function computeCateringCounts(
  template: EventTemplate,
  households: Household[],
  dateStr: string,
  mealStr: string,
  withBuffer10: boolean,
): CateringCountsResult {
  const matchingSubEvents = template.subEvents.filter(
    (se) => se.date === dateStr && se.meals.includes(mealStr),
  );

  let residingCount = 0;
  let visitingCount = 0;
  let adultCount = 0;
  let childCount = 0;
  let vegCount = 0;
  let jainCount = 0;
  let nonVegCount = 0;

  for (const hh of households) {
    if (!hh.rsvpConfirmed) continue;

    if (hh.stayType === 'RESIDING') {
      residingCount += hh.paxCount;
      for (const m of hh.members) {
        if (m.bracket === 'Child') childCount += 1;
        else adultCount += 1;

        if (m.diet === 'Jain') jainCount += 1;
        else if (m.diet === 'Non-Veg') nonVegCount += 1;
        else vegCount += 1;
      }
    } else {
      const attendingAny = matchingSubEvents.some((se) =>
        Boolean(hh.subEventRsvps[se.id]),
      );
      if (attendingAny) {
        visitingCount += hh.paxCount;
        adultCount += 22;
        childCount += 3;
        vegCount += 20;
        jainCount += 5;
      }
    }
  }

  const baseTotal = residingCount + visitingCount;
  const bufferPlates = withBuffer10 ? Math.ceil(baseTotal * 0.1) : 0;

  return {
    residingCount,
    visitingCount,
    baseTotal,
    bufferPlates,
    grandTotal: baseTotal + bufferPlates,
    adultCount,
    childCount,
    vegCount,
    jainCount,
    nonVegCount,
    matchingSubEvents,
  };
}
