const rotate=(value,bits)=>(value<<bits|value>>>(32-bits))>>>0;
export function streamFromDigest(bytes){
 const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);let first=view.getUint32(0,true),second=view.getUint32(4,true),third=view.getUint32(8,true),fourth=view.getUint32(12,true);
 if(!(first|second|third|fourth))fourth=1;
 return ()=>{const result=Math.imul(rotate(Math.imul(second,5),7),9)>>>0,shift=second<<9;third^=first;fourth^=second;second^=third;first^=fourth;third^=shift;fourth=rotate(fourth,11);return result;};
}
export const stateValid=state=>typeof state==='string'&&/^[a-f0-9]{32}$/.test(state);
export const stateHex=bytes=>Array.from(bytes.slice(0,16),byte=>byte.toString(16).padStart(2,'0')).join('');
export function stateStream(state){if(!stateValid(state))throw Error('Invalid random state');return streamFromDigest(Uint8Array.from(state.match(/../g),byte=>parseInt(byte,16)));}
export function random128(state){const next=stateStream(state);return ()=>next()/2**32;}
export function uniformInt(next,bound){if(!Number.isSafeInteger(bound)||bound<1||bound>2**32)throw Error('Invalid bound');const limit=2**32-(2**32%bound);let value;do{value=next();}while(value>=limit);return value%bound;}
