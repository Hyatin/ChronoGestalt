export function exact(value, keys) {
  return value !== null && typeof value === 'object' && !Array.isArray(value) && Object.keys(value).length === keys.length && keys.every(key => Object.hasOwn(value, key));
}
export const seedValid = value => Number.isInteger(value) && value >= 0 && value <= 0xffffffff;
export const runValid = value => typeof value === 'string' && /^[a-zA-Z0-9-]{1,80}$/.test(value);
export function taskEvent(value) {
  if (!runValid(value?.runId)) return false;
  switch (value.type) {
    case 'TASK_START': case 'TASK_COMPLETE': case 'TASK_CANCELLED': return exact(value, ['type','runId']);
    case 'TASK_FAILED': return exact(value,['type','runId','errorCode']) && ['SIMULATION','WORKER'].includes(value.errorCode);
    case 'TASK_ACTIVITY': return exact(value,['type','runId','eventId','kind','payload']) && Number.isSafeInteger(value.eventId) && value.eventId > 0 && ['process','verify','load'].includes(value.kind) && exact(value.payload,['block']) && value.payload.block === value.eventId;
    default: return false;
  }
}
