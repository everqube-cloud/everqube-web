package `in`.everqube.seller

import android.app.Activity
import android.app.AlertDialog
import android.os.Bundle
import android.graphics.Color
import android.graphics.drawable.GradientDrawable
import android.view.View
import android.view.Gravity
import android.widget.*
import android.text.*
import java.util.Locale
import java.text.NumberFormat
import java.math.RoundingMode

class MainActivity : Activity() {
    private val prefs by lazy { getSharedPreferences("local", MODE_PRIVATE) }
    private var tool=0
    private var hindi=false
    private val green=Color.rgb(12,57,52)
    private val mint=Color.rgb(177,247,211)
    private val currency=NumberFormat.getCurrencyInstance(Locale("en","IN")).apply { roundingMode=RoundingMode.HALF_UP }
    private fun tr(s:String)=s.split('|')[if(hindi) 1 else 0]
    private fun dp(n:Int)=(n*resources.displayMetrics.density).toInt()
    private fun panel(color:Int)=GradientDrawable().apply { setColor(color);cornerRadius=dp(16).toFloat() }
    private fun column()=LinearLayout(this).apply{orientation=LinearLayout.VERTICAL}
    private fun label(value:String,size:Int=16,color:Int=green)=TextView(this).apply{
        text=value;textSize=size.toFloat();setTextColor(color);setPadding(0,dp(5),0,dp(5))
    }
    private fun button(value:String,onTap:()->Unit)=Button(this).apply{
        text=value;isAllCaps=false;setTextColor(green);background=panel(Color.rgb(218,243,232))
        setPadding(dp(12),dp(8),dp(12),dp(8));minHeight=dp(48);setOnClickListener{onTap()}
    }
    override fun onCreate(state:Bundle?){
        super.onCreate(state)
        hindi=prefs.getBoolean("hi",Locale.getDefault().language=="hi")
        tool=prefs.getInt("tool",0).coerceIn(0,5)
        showTool()
    }
    private fun showTool(){
        val root=column()
        root.setBackgroundColor(Color.rgb(244,249,246))
        root.setOnApplyWindowInsetsListener { v,w ->
            v.setPadding(dp(16)+w.systemWindowInsetLeft,w.systemWindowInsetTop+dp(8),dp(16)+w.systemWindowInsetRight,w.systemWindowInsetBottom);w
        }
        val scroll=ScrollView(this)
        val body=column()
        root.addView(scroll,LinearLayout.LayoutParams(-1,-1))
        scroll.addView(body)
        val header=LinearLayout(this).apply{gravity=Gravity.CENTER_VERTICAL}
        header.addView(label("EVERQUBE",19).apply{letterSpacing=.1f},LinearLayout.LayoutParams(0,-2,1f))
        header.addView(button(if(hindi)"English" else "हिन्दी"){
            hindi=!hindi;prefs.edit().putBoolean("hi",hindi).apply();showTool()
        })
        body.addView(header)
        body.addView(label(tr("Choose a calculator|कैलकुलेटर चुनें"),14))
        body.addView(button(tr(Engine.TITLES[tool])+"  ▾"){
            AlertDialog.Builder(this).setTitle(tr("Calculators|कैलकुलेटर"))
                .setItems(Engine.TITLES.map{tr(it)}.toTypedArray()){ _,index ->
                    tool=index;prefs.edit().putInt("tool",tool).apply();showTool()
                }.show()
        })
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
            prefs.edit().putString(key,x.joinToString(","){java.math.BigDecimal.valueOf(it).stripTrailingZeros().toPlainString()}).apply()
            Engine.calc(tool,x).forEachIndexed { i,n ->
                val value=when {
                    n.isNaN() -> when {
                        tool==0 -> tr("Loss before ads|विज्ञापन से पहले घाटा")
                        tool==1 -> tr("Check costs and margin|लागत और मार्जिन जाँचें")
                        tool==2 && i==0 -> tr("No ad spend|विज्ञापन खर्च शून्य")
                        else -> tr("Not feasible|संभव नहीं")
                    }
                    else -> when(Engine.FORMAT[tool][i]){
                        'r' -> currency.format(java.math.BigDecimal.valueOf(n))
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
        val saved=prefs.getString(key,null)?.split(',')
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
            override fun afterTextChanged(s:Editable?){refresh()}
        })}
        body.addView(button(tr("Reset example|उदाहरण रीसेट करें")){prefs.edit().remove(key).apply();showTool()})
        body.addView(label(tr("Breakdown|विवरण"),21))
        body.addView(rows)
        body.addView(label(tr(Engine.HELP[tool]),15))
        body.addView(label(tr("Estimates only. Figures stay on this device.|केवल अनुमान। आँकड़े इसी डिवाइस पर रहते हैं।"),14))
        refresh();setContentView(root);root.requestApplyInsets()
    }
}
