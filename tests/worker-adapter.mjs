import {parentPort,workerData} from 'node:worker_threads';
globalThis.self={postMessage:message=>parentPort.postMessage(message)};
await import(workerData);
parentPort.on('message',({data,port})=>self.onmessage({data,ports:port?[port]:[]}));
