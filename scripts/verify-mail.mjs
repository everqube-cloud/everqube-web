// Build-only smoke test. No HTTP route or customer data.
import {sendConfirmation} from '../server/send-confirmation.mjs';
const e=process.env;
if(e.CF_PAGES==='1' && e.CF_PAGES_BRANCH==='main' &&
   /^[a-f0-9]{40}$/.test(e.CF_PAGES_COMMIT_SHA||'') &&
   process.argv[2]===e.CF_PAGES_COMMIT_SHA && Date.now()<Date.parse('2026-12-20T00:00:00Z')){
  try{
    await sendConfirmation(e,{},true);
    console.log('Resend accepted the Everqube sandbox confirmation.');
  }catch(error){
    console.log(/^Mail rejected HTTP \d+$|^Missing sender configuration$/.test(error.message)?error.message:'Unable to confirm sandbox acceptance.');
    process.exitCode=1;
  }
}
