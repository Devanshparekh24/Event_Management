import type { DashboardMetrics, Household, RoomItem } from '@/types/models';

export function getDashboardMetrics(
  households: Household[],
  rooms: RoomItem[],
): DashboardMetrics {
  let totalPax = 0;
  let residingPax = 0;
  let visitingPax = 0;
  let ticketsLinked = 0;
  let returnPendingGroups = 0;
  let idsVerifiedPax = 0;
  let idsPendingPax = 0;

  for (const hh of households) {
    totalPax += hh.paxCount;
    if (hh.stayType === 'RESIDING') {
      residingPax += hh.paxCount;
      if (hh.outboundTicket) ticketsLinked += hh.paxCount;
      if (!hh.returnTicket) returnPendingGroups += 1;
      for (const m of hh.members) {
        if (m.idMasked) idsVerifiedPax += 1;
        else idsPendingPax += 1;
      }
    } else {
      visitingPax += hh.paxCount;
    }
  }

  const allottedRooms = rooms.filter((r) => Boolean(r.assignedHouseholdId)).length;

  return {
    totalPax,
    residingPax,
    visitingPax,
    ticketsLinked,
    returnPendingGroups,
    idsVerifiedPax,
    idsPendingPax,
    allottedRooms,
    totalRooms: rooms.length,
  };
}
