import './feedback-worker-v4.mjs';
import {feedbackStateInitValid} from './feedback.mjs';
const initialize=self.onmessage;
let acknowledged=false;
self.onmessage=event=>{initialize(event);if(!acknowledged&&feedbackStateInitValid(event.data)&&event.ports.length===1){acknowledged=true;self.postMessage({type:'INITIALIZED',runId:event.data.runId});}};
self.postMessage({type:'READY'});
