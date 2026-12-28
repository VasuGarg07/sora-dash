import tokyo from './tokyo/index.js';
import okinawa from './okinawa/index.js';

const previewing = new URLSearchParams(location.search).get('stage') === 'okinawa';
export const stages = previewing ? [okinawa] : [tokyo];
