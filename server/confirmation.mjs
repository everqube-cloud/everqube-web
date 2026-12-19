export function confirmation(order,url,preview=false){
 const title=preview?'Sample confirmation · No payment taken':'Your Margin Audit download is ready';
 const help='everqubetech@gmail.com';
 const details='Margin Audit 1.0 · ₹499 INR · One-time purchase';
 const instructions='Extract the ZIP and open Everqube-Margin-Audit.html in your browser. Try sample.csv before importing your own products.';
 const expiry='Your private link expires 48 hours after the payment was created. Keep it private. For help, reply with your order reference.';
 return {subject:'Everqube | '+title,
 text:['EVERQUBE',title,details,'Order '+order,url,instructions,expiry,help].join('\n\n'),
 html:`<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width,initial-scale=1"><meta charset="utf-8"><title>${title}</title></head>
 <body style="margin:0;background:#edf5f3;color:#12342e;font:16px/1.6 Arial,sans-serif;padding:28px 12px"><div style="max-width:530px;margin:auto;background:white;border-radius:16px;border:1px solid #d6e5df;padding:30px">
 <b style="letter-spacing:3px;color:#007664">EVERQUBE</b><h1 style="font-size:28px;line-height:1.2">${title}</h1>
 <p>${details}<br>Order <strong>${order}</strong></p><p style="margin:28px 0"><a style="background:#006b59;border-radius:8px;padding:14px 20px;color:white;text-decoration:none;font-weight:bold" href="${url}">${preview?'Try test checkout':'Get Margin Audit'} &rarr;</a></p>
 <p>${instructions}</p><p style="color:#45635c;font-size:14px">${expiry}</p><hr style="border:none;border-top:1px solid #d6e5df"><a style="color:#006b59" href="mailto:${help}">${help}</a></div></body></html>`};
}
