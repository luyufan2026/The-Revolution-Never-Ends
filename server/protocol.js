export class ProtocolError extends Error {
  constructor(code) {super(code); this.code = code;}
}
export function requireThat(condition, code = 'INVALID_EVENT') {if (!condition) throw new ProtocolError(code);}
export function string(value, max = 2000, allowEmpty = false) {
  requireThat(typeof value === 'string' && value.length <= max && (allowEmpty || value.trim().length > 0));
  return value; // Preserve every character; escaping happens only at the rendering boundary.
}
export function integer(value, min, max) {requireThat(Number.isInteger(value) && value >= min && value <= max); return value;}
export function boolean(value) {requireThat(typeof value === 'boolean'); return value;}
export const both = approvals => approvals.operator01 !== undefined && approvals.operator02 !== undefined;
export function online(s) {requireThat(s.players.every(p => p?.socket), 'PARTNER_OFFLINE');}
export function chapter(s, value) {requireThat(s.chapter === value && !s.ending, 'WRONG_CHAPTER');}
export function founder(me) {requireThat(me === 0, 'PERMISSION_DENIED');}
