import {run} from '../../server/preprod.mjs';
export const onRequest=ctx=>run(ctx,'disabled');
