// Netlify serves the frontend and WebSocket backend on the same origin.
// An explicit JANUS_WS_URL can still be injected for another static host.
export const SERVER_URL = '';
export function socketURL() {
  if (SERVER_URL) return SERVER_URL;
  if ((['localhost', '127.0.0.1'].includes(location.hostname) || location.hostname.endsWith('.netlify.app'))) return `${location.protocol === 'https:' ? 'wss:' : 'ws:'}//${location.host}/ws`;
  return null;
}
