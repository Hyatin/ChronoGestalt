import {feedback,feedbackInitValid,SETTINGS} from './feedback.mjs';
let active=false;
self.onmessage=({data,ports})=>{
  if(active||!feedbackInitValid(data)||ports.length!==1){self.postMessage({type:'REJECT',reason:'invalid-init'});return;}
  active=true;const port=ports[0];
  const reject=reason=>self.postMessage({type:'REJECT',reason});
  const engine=feedback(data,()=>performance.now(),frame=>self.postMessage(frame),reject);
  const timer=setInterval(()=>engine.tick(),SETTINGS.tickMs);
  const activityTimer=setInterval(()=>engine.activityTick(),10);
  port.onmessage=({data:event})=>{engine.onEvent(event);if(['completed','failed','cancelled'].includes(engine.snapshot().state)){clearInterval(timer);clearInterval(activityTimer);port.close();}};
  port.start();
};
