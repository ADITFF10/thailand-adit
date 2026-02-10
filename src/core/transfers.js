export function generateTransferOffer({ profile, clubs, players, rand }) {
  if (rand() < 0.8) return null;
  const userClubPlayers = players.filter((p) => p.clubId === profile.clubId);
  const target = userClubPlayers[Math.floor(rand() * userClubPlayers.length)];
  if (!target) return null;
  const bidders = clubs.filter((c) => c.id !== profile.clubId && c.budget > target.marketValue);
  const bidder = bidders[Math.floor(rand() * bidders.length)];
  if (!bidder) return null;

  const personalityFactor = bidder.personality === 'elite' ? 1.12 : bidder.personality === 'strict' ? 0.95 : 1;
  const offer = Math.round(target.marketValue * (0.8 + rand() * 0.45) * personalityFactor);
  return {
    id: `TO_${Date.now()}`,
    playerId: target.id,
    fromClubId: bidder.id,
    toClubId: profile.clubId,
    offer,
    wageDemand: Math.round(target.wage * (1.05 + rand() * 0.35)),
    agentDemand: Math.round(offer * 0.04),
    releaseClause: Math.round(offer * (1.2 + rand() * 0.3)),
    status: 'pending'
  };
}

export function respondToOffer({ offer, action, counter, profile, clubs }) {
  const fromClub = clubs.find((c) => c.id === offer.fromClubId);
  if (action === 'reject') return { ...offer, status: 'rejected' };
  if (action === 'accept') {
    if (offer.offer > fromClub.budget) return { ...offer, status: 'failed_budget' };
    return { ...offer, status: 'accepted' };
  }
  if (action === 'counter') {
    if (!counter || counter <= offer.offer) return { ...offer, status: 'counter_too_low' };
    const willing = counter <= Math.round(offer.offer * 1.25);
    return { ...offer, status: willing ? 'counter_accepted' : 'counter_rejected', counter };
  }
  return offer;
}
