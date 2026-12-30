import {account} from '../../server/account.mjs';
import {release} from '../../server/planner-release.mjs';
export const onRequest=ctx=>account(ctx,release);
