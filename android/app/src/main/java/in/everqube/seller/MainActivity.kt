package `in`.everqube.seller

import android.app.*
import android.os.*
import android.graphics.*
import android.graphics.drawable.GradientDrawable
import android.view.*
import android.widget.*
import android.text.*
import java.util.Locale
import java.text.NumberFormat
import java.math.RoundingMode
import javax.crypto.spec.SecretKeySpec
import org.json.JSONObject

class MainActivity:Activity(){
 private val prefs by lazy {getSharedPreferences("vault3",MODE_PRIVATE)}
 private var data=JSONObject()
 private var secret:SecretKeySpec?=null
 private var hi=false
 private var page="login"
 private var tool=0
 private var ticket=0
 private var dialog:Dialog?=null
 private val green=Color.rgb(12,57,52)
 private val mint=Color.rgb(177,247,211)
 private val chalk=Color.rgb(242,247,245)
 private val ink=Color.rgb(0,109,88)
 private val currency=NumberFormat.getCurrencyInstance(Locale("en","IN")).apply{roundingMode=RoundingMode.HALF_UP}
 private fun tr(s:String)=s.split('|')[if(hi)1 else 0]
 private fun dp(n:Int)=(n*resources.displayMetrics.density).toInt()
 private fun panel(color:Int)=GradientDrawable().apply{setColor(color);cornerRadius=dp(17).toFloat()}
 private fun column()=LinearLayout(this).apply{orientation=LinearLayout.VERTICAL}
 private fun row()=LinearLayout(this).apply{gravity=Gravity.CENTER_VERTICAL}
 private fun weight()=LinearLayout.LayoutParams(0,-2,1f)
 private fun label(value:String,size:Int=16,color:Int=green)=TextView(this).apply{
  text=value;textSize=size.toFloat();setTextColor(color);setPadding(0,dp(6),0,dp(6))
  if(size>=19)setTypeface(null,Typeface.BOLD)
 }
 private fun button(value:String,bg:Int=Color.WHITE,onTap:()->Unit)=Button(this).apply{
  filterTouchesWhenObscured=true
  text=value;isAllCaps=false;textSize=15f;setTextColor(if(bg==green) Color.WHITE else green);background=panel(bg)
  setPadding(dp(8),dp(9),dp(8),dp(9));minHeight=dp(48);setOnClickListener{onTap()}
 }
 private fun LinearLayout.put(v:View,gap:Int=10){addView(v,LinearLayout.LayoutParams(-1,-2).apply{topMargin=dp(gap)})}
 private fun toast(s:String)=Toast.makeText(this,tr(s),Toast.LENGTH_SHORT).show()
 private fun save(){
  secret?.let{prefs.edit().putString("blob",Vault.seal(data.toString(),it)).apply()}
 }
 private fun name()=data.optString("name",tr("Guest|अतिथि"))
 private val avatars=listOf("🦊","🐼","🐯","🐨","🐘","🦉")
 private fun avatar()=avatars[data.optInt("avatar",0)]
 private val items=listOf("home","favorites","recent","profile")
 private val titles=listOf("Home|होम","Favorites|पसंदीदा","Recent|हाल के","Profile|प्रोफ़ाइल")
 private fun ids(key:String)=data.optString(key).split(',').mapNotNull{it.toIntOrNull()}.filter{it in 0..5}
 private fun setIds(k:String,list:List<Int>){data.put(k,list.joinToString(","));save()}
 private val timeout=ProfileTimeout()
 private val timer=Handler(Looper.getMainLooper())
 private val deadline=Runnable{
  if(timeout.expired(SystemClock.elapsedRealtime()))lock()
 }
 private fun scheduleLock(){
  timer.removeCallbacks(deadline)
  timer.postDelayed(deadline,300000L)
 }
 override fun onUserInteraction(){
  super.onUserInteraction()
  if(secret==null)return
  if(timeout.touch(SystemClock.elapsedRealtime()))scheduleLock() else lock()
 }
 override fun onResume(){
  super.onResume()
  if(timeout.expired(SystemClock.elapsedRealtime()))lock()
 }
 override fun onDestroy(){
  timer.removeCallbacks(deadline);ticket++;secret=null
  super.onDestroy()
 }
 private fun lock(){
  timer.removeCallbacks(deadline);timeout.stop()
  ticket++;dialog?.dismiss();dialog=null;secret=null;data=JSONObject();show("login")
 }
 override fun onCreate(b:Bundle?){
  super.onCreate(b)
  window.addFlags(WindowManager.LayoutParams.FLAG_SECURE)
  hi=prefs.getBoolean("hi",Locale.getDefault().language=="hi")
  show("login")
 }
 override fun onStop(){
  super.onStop()
  if(page!="login"&&secret!=null&&data.optBoolean("auto",true))lock()
  else if(page=="login"){ticket++;if(!isFinishing)show("login")}
 }
 @Deprecated("Handle system back")
 override fun onBackPressed(){when(page){"login"->finish();"home"->lock();else->show("home")}}
 private fun language(){hi=!hi;prefs.edit().putBoolean("hi",hi).apply();show(page)}
 private fun show(dest:String){
  page=dest
  if(data.optBoolean("shield",true)||page=="login")window.addFlags(WindowManager.LayoutParams.FLAG_SECURE)
  else window.clearFlags(WindowManager.LayoutParams.FLAG_SECURE)
  val root=column()
  root.importantForAutofill=View.IMPORTANT_FOR_AUTOFILL_NO_EXCLUDE_DESCENDANTS
  if(Build.VERSION.SDK_INT>=29)root.importantForContentCapture=View.IMPORTANT_FOR_CONTENT_CAPTURE_NO_EXCLUDE_DESCENDANTS
  root.setBackgroundColor(chalk)
  root.setOnApplyWindowInsetsListener{v,w->v.setPadding(w.systemWindowInsetLeft,w.systemWindowInsetTop,w.systemWindowInsetRight,w.systemWindowInsetBottom);w}
  val top=row();top.setPadding(dp(12),dp(6),dp(12),dp(6))
  if(page!="login")top.addView(button("☰",chalk){drawer()}.apply{contentDescription=tr("Menu|मेन्यू")},dp(48),dp(48))
  top.addView(label(" EVERQUBE",18).apply{letterSpacing=.07f},weight())
  top.addView(button(if(page=="login"){if(hi)"English" else "हिन्दी"}else avatar(),chalk){
   if(page=="login")language() else show("profile")
  }.apply{if(page!="login")contentDescription=tr("Profile|प्रोफ़ाइल")})
  root.addView(top)
  val body=column().apply{setPadding(dp(18),dp(6),dp(18),dp(32))}
  root.addView(ScrollView(this).apply{addView(body)},LinearLayout.LayoutParams(-1,0,1f))
  if(page!="login"){
   val tabs=row().apply{setBackgroundColor(Color.WHITE);setPadding(dp(4),dp(6),dp(4),dp(6))}
   items.forEachIndexed{i,t->
    val active=t==page||(t=="home"&&page=="tool")
    tabs.addView(button(tr(titles[i]),if(active)mint else Color.WHITE){show(t)}.apply{
     textSize=13f;isSelected=active;setPadding(0,dp(10),0,dp(10))
    },weight())
   };root.addView(tabs)
  }
  when(page){
   "login"->login(body)
   "home","favorites","recent"->dashboard(body)
   "tool"->calculator(body)
   else->more(body)
  }
  setContentView(root);root.requestApplyInsets()
 }
 private fun input(h:String,password:Boolean=false)=EditText(this).apply{
  filterTouchesWhenObscured=true
  imeOptions=imeOptions or android.view.inputmethod.EditorInfo.IME_FLAG_NO_PERSONALIZED_LEARNING
  importantForAutofill=View.IMPORTANT_FOR_AUTOFILL_NO_EXCLUDE_DESCENDANTS
  if(Build.VERSION.SDK_INT>=29)importantForContentCapture=View.IMPORTANT_FOR_CONTENT_CAPTURE_NO_EXCLUDE_DESCENDANTS
  hint=h;contentDescription=h;setSingleLine(true);setTextColor(green);setHintTextColor(Color.DKGRAY)
  background=panel(Color.WHITE);setPadding(dp(16),dp(14),dp(16),dp(14))
  if(password)inputType=InputType.TYPE_CLASS_NUMBER or InputType.TYPE_NUMBER_VARIATION_PASSWORD
  filters=arrayOf(InputFilter.LengthFilter(if(password)6 else 32));isSaveEnabled=false
 }
 private fun login(b:LinearLayout){
  val fresh=!prefs.contains("blob")
  b.put(ImageView(this).apply{setImageResource(R.drawable.cube);adjustViewBounds=true;maxHeight=dp(76)},26)
  b.put(label(if(fresh)tr("Your seller toolkit|आपके बिक्री टूल")else tr("Welcome back|फिर से स्वागत है"),28))
  b.put(label(tr("Six calculators. One offline profile on this device.|छह कैलकुलेटर। इस डिवाइस पर एक ऑफ़लाइन प्रोफ़ाइल।")))
  val n=input(tr("Display name|आपका नाम"));if(fresh)b.put(n)
  val pin=input(tr("6-digit PIN|6 अंकों का पिन"),true);b.put(pin)
  val again=input(tr("Confirm PIN|पिन दोहराएँ"),true);if(fresh)b.put(again)
  val err=label("",14,Color.rgb(152,50,26))
  val submit=button(if(fresh)tr("Create local profile|प्रोफ़ाइल बनाएँ")else tr("Sign in|लॉग इन करें"),green){}
  submit.setOnClickListener{
   val p=pin.text.toString();val who=n.text.toString().trim()
   if(!Regex("[0-9]{6}").matches(p)||fresh&&(who.isBlank()||again.text.toString()!=p)){
    err.text=tr("Check name and matching six-digit PINs.|नाम और छह अंकों का पिन जाँचें।");return@setOnClickListener
   }
   if(System.currentTimeMillis()<prefs.getLong("until",0)){err.text=tr("Please wait 30 seconds.|30 सेकंड रुकें।");return@setOnClickListener}
   val seq=++ticket;submit.isEnabled=false;err.text=tr("Opening…|खुल रहा है…")
   val salt=if(fresh)Vault.salt() else prefs.getString("salt","")!!
   val blob=prefs.getString("blob","")!!
   Thread{
    val result=runCatching{
     val key=Vault.derive(p,salt)
     key to if(fresh)JSONObject().put("name",who)else JSONObject(Vault.open(blob,key))
    }.getOrNull()
    runOnUiThread{
     if(seq!=ticket||isDestroyed||page!="login")return@runOnUiThread
     submit.isEnabled=true
     if(result==null){
      val count=prefs.getInt("miss",0)+1
      prefs.edit().putInt("miss",count%5).putLong("until",if(count%5==0)System.currentTimeMillis()+30000 else 0L).apply()
      err.text=tr("Unable to unlock. Check PIN.|पिन जाँचें।");pin.text.clear()
     }else{
      secret=result.first;data=result.second
      timeout.start(SystemClock.elapsedRealtime());scheduleLock()
      prefs.edit().putString("salt",salt).remove("miss").remove("until").apply()
      save();show("home")
     }
    }
   }.start()
  }
  b.put(submit);b.addView(err)
  b.put(button(tr("Continue as guest|अतिथि के रूप में जारी रखें")){ticket++;secret=null;data=JSONObject();show("home")})
  b.put(label(tr("No PIN recovery. Guest data lasts until sign-out or app exit.|पिन वापस नहीं मिल सकता। अतिथि डेटा साइन आउट या ऐप बंद होने तक रहता है।"),14))
 }
 private fun dashboard(b:LinearLayout){
  if(page=="home"){
   val card=column().apply{background=panel(green);clipToOutline=true}
   card.addView(ImageView(this).apply{
    setImageResource(R.drawable.studio)
    scaleType=ImageView.ScaleType.CENTER_CROP
    importantForAccessibility=View.IMPORTANT_FOR_ACCESSIBILITY_NO
   },LinearLayout.LayoutParams(-1,dp(148)))
   val banner=column().apply{setPadding(dp(18),dp(14),dp(18),dp(14))}
   banner.addView(label(tr("Hello, |नमस्ते, ")+name(),25,Color.WHITE))
   banner.addView(label(tr("Seller tools  ·  Offline|बिक्री टूल  ·  ऑफ़लाइन"),15,mint));card.addView(banner);b.put(card)
  }
  b.put(label(if(page=="home")tr("All calculators|सभी कैलकुलेटर")else tr(titles[items.indexOf(page)]),22))
  val list=if(page=="home")(0..5).toList() else ids(page)
  if(list.isEmpty())b.put(label(if(page=="recent")tr("Open a calculator to see it here.|यहाँ देखने के लिए कैलकुलेटर खोलें।")else tr("Tap the star in a calculator to save it.|कैलकुलेटर में तारा दबाएँ।")))
  val icons=listOf("📦","🏷","📈","⚖","%","📋")
  val colors=listOf("#D7F5E6","#FFE8CC","#E9E3FF","#DDEEFF","#FFE1E7","#F5EDCA")
  for(pair in list.chunked(2)){
   val strip=row().apply{isBaselineAligned=false}
   for(i in pair)strip.addView(button(icons[i]+"   "+(if(i in ids("favorites"))"★" else "")+"\n"+tr(Engine.TITLES[i]),Color.parseColor(colors[i])){
    tool=i;setIds("recent",listOf(i)+(ids("recent")-i));show("tool")
   }.apply{gravity=Gravity.START or Gravity.CENTER_VERTICAL;setPadding(dp(14),dp(16),dp(10),dp(16));minHeight=dp(110)},weight().apply{setMargins(dp(4),0,dp(4),0);height=-1})
   if(pair.size==1)strip.addView(View(this),weight())
   b.put(strip)
  }
  if(page=="recent"&&list.isNotEmpty())b.put(button(tr("Clear recent list|हाल की सूची हटाएँ")){setIds("recent", emptyList());show(page)})
 }
 private fun drawer(){
  val d=Dialog(this);dialog=d;d.requestWindowFeature(Window.FEATURE_NO_TITLE)
  val side=column().apply{setPadding(dp(16),dp(26),dp(16),dp(22))}
  side.put(label(avatar()+"  "+name(),23))
  val menu=mapOf("profile" to "Profile|प्रोफ़ाइल","settings" to "Settings|सेटिंग्स","privacy" to "Security & privacy|सुरक्षा और गोपनीयता","about" to "About us|हमारे बारे में")
  for((k,t) in menu)side.put(button(tr(t),chalk){d.dismiss();show(k)})
  side.put(button(tr("Sign out|साइन आउट"),green){d.dismiss();lock()})
  side.put(label("Everqube  ·  v0.3.4",14))
  if(data.optBoolean("shield",true))d.window?.addFlags(WindowManager.LayoutParams.FLAG_SECURE)
  d.setContentView(ScrollView(this).apply{addView(side)});d.show()
  d.window?.apply{setGravity(Gravity.START);setLayout((resources.displayMetrics.widthPixels*.82).toInt(),-1);if(data.optBoolean("shield",true))addFlags(WindowManager.LayoutParams.FLAG_SECURE)}
 }
 private fun more(b:LinearLayout){
  fun option(k:String,t:String){
   b.put(CheckBox(this).apply{text=tr(t);isChecked=data.optBoolean(k,true);setTextColor(green);minHeight=dp(52)
    setOnCheckedChangeListener{_,on->data.put(k,on);save();show(page)}
   })
  }
  when(page){
   "profile"->{
    b.put(label(tr("Profile|प्रोफ़ाइल"),26))
    b.put(label(if(secret==null)tr("Guest session|अतिथि सत्र")else tr("Local profile|स्थानीय प्रोफ़ाइल")))
    val n=input(tr("Your name|आपका नाम"));n.setText(name());b.put(n)
    b.put(label(tr("Choose an avatar|अवतार चुनें")))
    avatars.indices.chunked(3).forEach{group->
     val strip=row()
     group.forEach{i->strip.addView(button(avatars[i],if(avatar()==avatars[i])mint else Color.WHITE){
      data.put("avatar",i);if(n.text.isNotBlank())data.put("name",n.text.toString().trim());save();show(page)
     }.apply{textSize=28f},weight())};b.put(strip)
    }
    b.put(button(tr("Save name|नाम सेव करें"),green){if(n.text.isNotBlank()){data.put("name",n.text.toString().trim());save();show("home")}})
    b.put(button(tr("Settings|सेटिंग्स")){show("settings")})
    b.put(button(tr("Sign out|साइन आउट")){lock()})
   }
   "settings"->{
    b.put(label(tr("Settings|सेटिंग्स"),26))
    b.put(button(if(hi)"Language · English" else "भाषा · हिन्दी"){language()})
    option("remember","Remember calculator inputs|कैलकुलेटर के मान याद रखें")
    b.put(label(tr("Turning this off leaves previous values stored. Clear them under Security & privacy.|बंद करने पर पुराने मान सुरक्षित रहेंगे। सुरक्षा और गोपनीयता में उन्हें हटाएँ।"),14))
    b.put(button(tr("Security & privacy|सुरक्षा और गोपनीयता")){show("privacy")})
   }
   "privacy"->{
    b.put(label(tr("Security & privacy|सुरक्षा और गोपनीयता"),23))
    b.put(label(tr("No network access or tracking. Profile data is encrypted locally. Guest data stays in memory.|कोई इंटरनेट या ट्रैकिंग नहीं। प्रोफ़ाइल डेटा डिवाइस पर एन्क्रिप्ट होता है। अतिथि डेटा मेमोरी में रहता है।")))
    if(secret!=null)option("auto","Lock on background|ऐप छोड़ने पर लॉक करें")
    option("shield","Block screenshots|स्क्रीनशॉट रोकें")
    b.put(button(tr("Clear saved inputs and recents|सेव मान और हाल की सूची हटाएँ")){
     confirm("Clear inputs and recent tools?|सेव मान और हाल की सूची हटाएँ?"){Engine.KEYS.forEach{data.remove(it)};data.remove("recent");save();toast("Cleared|हटा दिया गया")}
    })
    if(secret!=null)b.put(button(tr("Delete local profile|स्थानीय प्रोफ़ाइल हटाएँ")){
     confirm("Delete this profile and its data permanently?|प्रोफ़ाइल और इसका डेटा हमेशा के लिए हटाएँ?"){prefs.edit().clear().apply();lock()}
    })
   }
   else->{
    b.put(label(tr("About us|हमारे बारे में"),26));b.put(label("EVERQUBE  ·  v0.3.4"))
    b.put(label(tr("Offline pricing, advertising and stock tools for Indian sellers. Results are estimates.|भारतीय विक्रेताओं के लिए कीमत, विज्ञापन और स्टॉक के ऑफ़लाइन टूल। परिणाम अनुमान हैं।")))
    b.put(label("everqubetech@gmail.com").apply{setTextIsSelectable(true)})
   }
  }
 }
 private fun confirm(title:String,action:()->Unit){
  dialog=AlertDialog.Builder(this).setMessage(tr(title)).setNegativeButton(tr("Cancel|रद्द करें"),null)
   .setPositiveButton(tr("Delete|हटाएँ")){_,_->action()}.show()
 }
 private fun calculator(body:LinearLayout){
  val head=row();head.addView(label(tr(Engine.TITLES[tool]),22),weight())
  val stars=ids("favorites")
  head.addView(button(if(tool in stars)"★" else "☆"){
   setIds("favorites",if(tool in stars)stars-tool else stars+tool);show(page)
  }.apply{textSize=24f;contentDescription=tr("Toggle favorite|पसंदीदा बदलें")})
  body.put(head)
        val card=column().apply{background=panel(green);setPadding(dp(16),dp(12),dp(16),dp(12))}
        card.addView(label(tr(Engine.LABELS[tool][0]),16,Color.WHITE))
        val answer=label("",28,mint)
        card.addView(answer)
        body.addView(card,LinearLayout.LayoutParams(-1,-2).apply{setMargins(0,dp(14),0,dp(8))})
        val entries=mutableListOf<EditText>()
        val rows=column()
        val types=Engine.TYPES[tool]
        val key=Engine.KEYS[tool]
        val defaults=Engine.START[tool]
        var dirty=false
        fun refresh(){
            rows.removeAllViews()
            val x=DoubleArray(entries.size)
            for((i,e) in entries.withIndex()){
                val n=e.text.toString().toDoubleOrNull()?:Double.NaN
                if(!Engine.valid(types[i],n)){
                    answer.text=tr("Check input|मान जाँचें")+" · "+tr(Engine.FIELDS[tool][i].substringAfter(':'))
                    return
                }
                x[i]=n
            }
            if(data.optBoolean("remember",true)&&dirty){data.put(key,x.joinToString(","){java.math.BigDecimal.valueOf(it).stripTrailingZeros().toPlainString()});save()}
            Engine.calc(tool,x).forEachIndexed { i,n ->
                val value=when {
                    n.isNaN() -> when {
                        tool==0 -> tr("Loss before ads|विज्ञापन से पहले घाटा")
                        tool==1 -> tr("Check costs and margin|लागत और मार्जिन जाँचें")
                        tool==2 && i==0 -> tr("No ad spend|विज्ञापन खर्च शून्य")
                        else -> tr("Not feasible|संभव नहीं")
                    }
                    else -> when(Engine.FORMAT[tool][i]){
                        'r' -> currency.format(Engine.displayedMoney(tool,i,n))
                        'a' -> if(n>0)tr("Reorder now|अभी ऑर्डर दें") else tr("Stock sufficient|पर्याप्त स्टॉक")
                        'n' -> n.toLong().toString()
                        'x' -> String.format(Locale.US,"%.2f×",n)
                        '%' -> String.format(Locale.US,"%.2f%%",n)
                        else -> String.format(Locale.US,"%.2f",n)
                    }
                }
                if(i==0)answer.text=value else rows.addView(label(tr(Engine.LABELS[tool][i])+"  ·  "+value))
            }
        }
        val saved=if(data.optBoolean("remember",true)&&data.has(key))data.getString(key).split(',') else null
        for((i,f) in Engine.FIELDS[tool].withIndex()){
            val text=tr(f.substringAfter(':'))+when(types[i]){'r'->" (₹)";'%'->" (%)";else->""}
            val edit=EditText(this).apply{
                id=View.generateViewId()
                inputType=InputType.TYPE_CLASS_NUMBER or (if(types[i]=='n')0 else InputType.TYPE_NUMBER_FLAG_DECIMAL)
                setSingleLine(true);setTextColor(green);minHeight=dp(48)
                setText(saved?.getOrNull(i)?:defaults[i].toLong().toString())
            }
            body.addView(label(text,14).apply{labelFor=edit.id})
            entries.add(edit);body.addView(edit)
        }
        entries.forEach{it.addTextChangedListener(object:TextWatcher{
            override fun beforeTextChanged(s:CharSequence?,start:Int,count:Int,after:Int){}
            override fun onTextChanged(s:CharSequence?,start:Int,before:Int,count:Int){}
            override fun afterTextChanged(s:Editable?){dirty=true;refresh()}
        })}
        body.addView(button(tr("Reset example|उदाहरण रीसेट करें")){data.remove(key);save();show(page)})
        body.addView(label(tr("Breakdown|विवरण"),21))
        body.addView(rows)
        body.addView(label(tr(Engine.HELP[tool]),15))
        body.addView(label(tr("Estimates only. Figures stay on this device.|केवल अनुमान। आँकड़े इसी डिवाइस पर रहते हैं।"),14))
        refresh()
    }
}
