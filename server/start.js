import {createJanusServer} from './server.js';
const janus=createJanusServer();
const port=Number(process.env.PORT || 3030);
janus.server.listen(port,'0.0.0.0',()=>console.log(`JANUS PROTOCOL — http://localhost:${port}`));
for(const signal of ['SIGTERM','SIGINT'])process.on(signal,()=>janus.close().then(()=>process.exit(0)));
