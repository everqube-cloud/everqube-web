import {confirmation} from './confirmation.mjs';

export async function sendConfirmation(env, {recipient,order,payment,token}, demo=false) {
  const apiKey=env.RESEND_API_KEY?.trim();
  if(!apiKey?.startsWith('re_')) throw Error('Missing sender configuration');
  if(demo){
    recipient='delivered@resend.dev';
    order='DEMO-001';
    payment='sandbox-20261219-first';
  }else if(env.ENABLE_ORDER_EMAILS!=='yes'||!/^order_[a-zA-Z0-9]+$/.test(order)||
       !/^pay_[a-zA-Z0-9]+$/.test(payment)||typeof token!=='string'||
       !token.startsWith(order+'.'+payment+'.')||!/^order_[a-zA-Z0-9]+\.pay_[a-zA-Z0-9]+\.\d{10}\.[0-9a-f]{64}$/.test(token)||
       typeof recipient!=='string'||!/^[a-zA-Z0-9_+.-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(recipient)){
    throw Error('Delivery disabled or invalid confirmation');
  }
  const link=demo?'https://razorpay-test.everqube-web.pages.dev/checkout-test/':'https://everqube.com/purchase/#'+token;
  const message=confirmation(order,link,demo);
  const response=await fetch('https://api.resend.com/emails',{
    method:'POST', redirect:'error',
    headers:{Authorization:'Bearer '+apiKey,'Content-Type':'application/json','Idempotency-Key':'eq-margin/'+payment},
    body:JSON.stringify({...message,to:[recipient],from:'Everqube <orders@everqube.com>',reply_to:'everqubetech@gmail.com'})
  });
  if(!response.ok)throw Error('Mail rejected HTTP '+response.status);
  const data=await response.json();
  if(!data.id)throw Error('Missing provider receipt');
  return true;
}
