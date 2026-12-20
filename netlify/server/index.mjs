// Netlify Server keeps the existing Express + ws application intact.
// Exactly one instance keeps both room participants in the same authoritative state.
import { createJanusServer } from '../../server/server.js';

const janus = createJanusServer({
  allowedOrigins: 'https://the-revolution-never-ends.netlify.app'
});
export default janus.server;
export const config = {
  path: ['/ws', '/health'],
  region: 'cmh',
  size: 'small',
  scale: { max: 1 }
};
