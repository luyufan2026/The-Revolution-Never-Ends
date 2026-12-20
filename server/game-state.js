import { randomBytes } from 'node:crypto';
import { indicators } from './outcomes.js';
export const operator = i => `operator0${i + 1}`;
export const token = () => randomBytes(32).toString('hex');
export function createState(roomId) {
  return {
    roomId, chapter: 0, createdAt: Date.now(), updatedAt: Date.now(), identityRevealed: false,
    players: [null, null], revision: 0,
    declaration: { fields: Array.from({length:3},()=>({text:'',choice:null,version:0,by:null})), version: 0, approvals: {} },
    foundingDeclaration: null,
    policies: {publication: null, publicOwnership: 50, ownershipChoice: null, emergency: {suspendAssembly:false, restrictGatherings:false, surveillance:false, delayElection:false, expirationClause:true}},
    messages: [], reports: [], history: [], chapterApprovals: {}, allegianceDecisions: {},
    constitution: {articles:Array.from({length:6},()=>({text:'',choice:null,version:0,by:null})), version:0, approvals:{}, rejections:{}, signatures:{}, safeguards:{opposition:false, amendment:false, oversight:false, transfer:false, revolution:false}},
    ending: null, endingReason: null
  };
}
export function record(s, kind, by, detail = {}) {
  s.history.push({id:s.history.length + 1, at:new Date().toISOString(), chapter:s.chapter, by:operator(by), kind, ...structuredClone(detail)});
}
export function archive(s) {
  return {format:'JANUS/1', roomId:s.roomId, createdAt:new Date(s.createdAt).toISOString(), declaration:s.foundingDeclaration,
    policies:s.policies, messages:s.messages, reports:s.reports, history:s.history, constitution:s.constitution,
    allegianceDecisions:s.allegianceDecisions, ending:s.ending, endingReason:s.endingReason,
    simulationNotice:'Fictional political narrative; indicators are authored game rules, not real economic data.'};
}
// Build an allowlist projection. Never send the internal state wholesale.
export function visibleState(s, me) {
  const c = s.chapter;
  const result = {
    roomId:s.roomId, revision:s.revision, chapter:c, identityRevealed:s.identityRevealed,
    self:{id:operator(me), index:me, year:me === 0 ? 1970 : 2020, role:me === 0 ? 'founder' : 'dissident'},
    players:s.players.map((p,i) => ({id:operator(i), connected:!!p?.socket, ready:!!p?.ready})),
    chapterApprovals:s.chapterApprovals, messages:s.messages, reports:s.reports
  };
  if (c >= 1) result.declaration = s.declaration;
  if (c >= 2) result.policies = s.policies;
  if (c >= 3) result.indicators = indicators(s.policies.publicOwnership);
  if (c === 5 && (me === 1 || s.identityRevealed)) result.original = s.foundingDeclaration;
  if (s.identityRevealed) {
    result.identities = [{id:'operator01',year:1970,role:'founder'},{id:'operator02',year:2020,role:'dissident'}];
    result.history = s.history;
  }
  if (c >= 6) {
    result.allegiance = {own:s.allegianceDecisions[me] || null, submitted:s.players.map((_,i) => !!s.allegianceDecisions[i])};
    if (Object.keys(s.allegianceDecisions).length === 2) result.allegiance.decisions = s.allegianceDecisions;
  }
  if (c >= 7) result.constitution = s.constitution;
  if (s.ending) {result.ending = s.ending; result.endingReason = s.endingReason; result.archive = archive(s);}
  return result;
}
