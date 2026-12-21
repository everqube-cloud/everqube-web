import {release} from '../../server/planner-release.mjs';
import {handlePlanner} from '../../server/planner-handler.mjs';
export const onRequest=ctx=>handlePlanner(ctx,release);
