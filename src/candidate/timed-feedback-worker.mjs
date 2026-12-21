const send=self.postMessage.bind(self);
self.postMessage=message=>send(message?.type==='FRAME'?{...message,diagnosticSentAt:performance.timeOrigin+performance.now()}:message);
await import('./ready-feedback-worker.mjs');
