const clock=()=>performance.timeOrigin+performance.now();
self.onmessage=({data})=>{
 if(data.type==='PING')self.postMessage({type:'PONG',id:data.id});
 if(data.type==='START'){
  const start=performance.now();self.postMessage({type:'STARTED',sent:clock()});
  setTimeout(()=>self.postMessage({type:'COMPLETE',sent:clock(),drift:performance.now()-start-5000}),5000);
 }
};
self.postMessage({type:'READY'});
