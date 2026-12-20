// Endings depend on explicit rules, never on interpretation of free writing.
export function concentrated(policies) {
  const e = policies.emergency;
  return (e.delayElection && !e.expirationClause) ||
    (policies.publication === 'C' && [e.suspendAssembly, e.restrictGatherings, e.surveillance].filter(Boolean).length >= 2);
}
export function resolveAllegiance(decisions, policies) {
  if (decisions.some(v => !v)) return null;
  if (decisions[0] !== decisions[1]) return 'DISCONNECTION';
  if (decisions[0] === 'obey') return concentrated(policies) ? 'LOOP' : 'STATE';
  return null;
}
export function resolveConstitution(safeguards) {
  return Object.values(safeguards).every(Boolean) ? 'AMENDMENT' : 'LOOP';
}
export function indicators(ownership) {
  return {
    serviceCoverage: Math.round(35 + ownership * .5),
    wealthConcentration: Math.round(80 - ownership * .45),
    economicCoordination: Math.round(48 + ownership * .3),
    institutionalConcentration: Math.round(25 + ownership * .6),
    marketActivity: Math.round(90 - ownership * .65)
  };
}
