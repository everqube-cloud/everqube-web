package `in`.everqube.seller
import kotlin.math.*
import java.math.BigDecimal
import java.math.RoundingMode.CEILING

object Engine {
    val KEYS = arrayOf("cod-profit", "selling-price", "roas", "break-even", "discount", "reorder")
    val TITLES = arrayOf("COD profit|सीओडी मुनाफ़ा", "Selling price|बिक्री मूल्य", "Return on ad spend|विज्ञापन खर्च पर बिक्री", "Break-even units|लागत वसूली", "Discount impact|छूट का असर", "Reorder point|दोबारा ऑर्डर")
    val HELP = arrayOf("RTO means returned before delivery. Customer return rate is a share of deliveries. Returned stock is assumed resellable. Include damage in extra costs.|आरटीओ यानी डिलीवरी से पहले लौटा पार्सल। ग्राहक वापसी की दर केवल डिलीवर हुए ऑर्डर पर लागू होती है। खराब माल का नुकसान अतिरिक्त खर्च में जोड़ें।", "Fees and target margin are percentages of selling price. Enter costs for one completed sale.|शुल्क और लक्ष्य मार्जिन बिक्री मूल्य के प्रतिशत हैं। एक सफल बिक्री की लागत भरें।", "Use sales after refunds and variable costs for the same orders and period. ROAS measures revenue per rupee of ad spend.|एक ही अवधि के ऑर्डर की रिफंड के बाद की बिक्री और परिवर्ती खर्च भरें। ROAS विज्ञापन पर खर्च किए हर रुपये की बिक्री बताता है।", "Fixed costs divided by contribution per unit, rounded up. Use the same period for costs and expected sales.|स्थायी खर्च को प्रति इकाई बचत से भाग देकर अगली पूरी संख्या लेते हैं। खर्च और बिक्री एक ही अवधि के भरें।", "Assumes no change in unit costs or fees when the price changes. Required units preserve total contribution before fixed costs.|मान लिया है कि छूट देने पर प्रति इकाई खर्च और शुल्क नहीं बदलते। ज़रूरी बिक्री पहले जितनी कुल बचत बनाए रखने के लिए है।", "Reorder when available stock reaches expected sales during delivery time plus safety stock. Exclude reserved stock. Assumes no orders in transit.|डिलीवरी के दौरान अनुमानित बिक्री और सुरक्षा स्टॉक के योग तक स्टॉक घटने पर नया ऑर्डर दें। पहले से बुक माल हटाएँ। रास्ते में कोई ऑर्डर नहीं माना गया है।")
    val FIELDS = arrayOf(arrayOf("sale:Net sale value|बिक्री मूल्य", "product:Product cost|माल की लागत", "ship:Shipping + packing|शिपिंग और पैकिंग", "fee:Fee per delivery|प्रति डिलीवरी शुल्क", "rto:RTO rate|आरटीओ दर", "returns:Returns after delivery|डिलीवरी के बाद वापसी", "back:Extra per RTO|प्रति आरटीओ खर्च", "refund:Extra per return|प्रति वापसी खर्च", "ad:Ad cost per order|प्रति ऑर्डर विज्ञापन खर्च", "alt:Alternative RTO|दूसरी आरटीओ दर"), arrayOf("product:Product cost|माल की लागत", "ship:Shipping + packing|शिपिंग और पैकिंग", "other:Other costs|अन्य खर्च", "fee:Platform fee|प्लैटफ़ॉर्म शुल्क", "margin:Target margin|लक्ष्य मार्जिन"), arrayOf("revenue:Net sales|शुद्ध बिक्री", "cost:Costs excluding ads|विज्ञापन के बिना खर्च", "spend:Ad spend|विज्ञापन खर्च"), arrayOf("fixed:Fixed costs|स्थायी खर्च", "price:Price per unit|प्रति इकाई मूल्य", "cost:Cost per unit|प्रति इकाई खर्च", "qty:Expected units sold|अनुमानित बिक्री (इकाई)"), arrayOf("price:Original price|मूल कीमत", "rate:Discount|छूट", "cost:Cost per unit|प्रति इकाई खर्च", "qty:Original units sold|पहले बिकी इकाइयाँ"), arrayOf("daily:Units sold per day|रोज़ की औसत बिक्री", "lead:Delivery days|डिलीवरी के दिन", "buffer:Safety stock|सुरक्षा स्टॉक", "stock:Available units|उपलब्ध स्टॉक"))
    val TYPES = arrayOf("rrrr%%rrr%", "rrr%%", "rrr", "rrrn", "r%rn", "dnnn")
    val START = arrayOf(doubleArrayOf(999.0, 450.0, 80.0, 30.0, 25.0, 10.0, 60.0, 90.0, 150.0, 15.0), doubleArrayOf(400.0, 60.0, 20.0, 15.0, 25.0), doubleArrayOf(50000.0, 35000.0, 10000.0), doubleArrayOf(30000.0, 500.0, 300.0, 200.0), doubleArrayOf(1000.0, 15.0, 600.0, 100.0), doubleArrayOf(12.0, 7.0, 20.0, 90.0))
    val LABELS = arrayOf(arrayOf("Break-even ads per order|प्रति ऑर्डर विज्ञापन की सीमा", "Kept per 100 orders|100 में अंतिम बिक्री", "After ads per order|विज्ञापन के बाद प्रति ऑर्डर बचत", "After ads per 100|100 पर कुल बचत", "At alternative RTO per 100|दूसरी दर पर 100 की बचत", "Change per 100|100 पर अंतर"), arrayOf("Target price|लक्ष्य बिक्री मूल्य", "Cost per sale|प्रति बिक्री लागत", "Platform fee|प्लैटफ़ॉर्म शुल्क", "Contribution per sale|प्रति बिक्री बचत", "Break-even price|लागत वसूली मूल्य"), arrayOf("ROAS|विज्ञापन खर्च का गुणक", "Break-even ROAS|लागत वसूली का गुणक", "Ad budget ceiling|विज्ञापन खर्च की सीमा", "After ads|विज्ञापन के बाद बचत", "Margin after ads|विज्ञापन के बाद मार्जिन"), arrayOf("Minimum units to sell|न्यूनतम बिक्री (इकाई)", "Contribution per unit|प्रति इकाई बचत", "Expected profit or loss|अनुमानित लाभ या हानि"), arrayOf("Price after discount|छूट के बाद मूल्य", "Saving for buyer|ग्राहक की बचत", "Contribution per unit|प्रति इकाई बचत", "Units for same earnings|समान कमाई के लिए बिक्री (इकाई)"), arrayOf("Reorder at this stock|इस स्टॉक पर ऑर्डर दें", "Demand during lead time|डिलीवरी तक की माँग", "Units above threshold|सीमा से अधिक इकाइयाँ", "Action|अगला कदम"))
    val FORMAT = arrayOf("rdrrrr", "rrrrr", "xxrr%", "nrr", "rrrn", "ndna")
    fun valid(type: Char, n: Double): Boolean =
        n in 0.0..(if (type == '%') 100.0 else 100000000.0) && (type != 'n' || floor(n) == n)

    private fun cod(x: DoubleArray, r: Double): BigDecimal {
        fun n(i:Int)=BigDecimal.valueOf(x[i])
        val returned=BigDecimal.valueOf(r).movePointLeft(2)
        val after=n(5).movePointLeft(2)
        return (BigDecimal.ONE-returned)*((BigDecimal.ONE-after)*(n(0)-n(1))-n(3)-after*n(7))-n(2)-returned*n(6)
    }
    fun displayedMoney(id:Int,index:Int,n:Double): BigDecimal {
        val amount=BigDecimal.valueOf(n)
        return if ((id==0 && index==0)||(id==2 && index==2)) amount.setScale(2,java.math.RoundingMode.DOWN) else amount
    }

    private fun units(total: BigDecimal, per: BigDecimal) = total.divide(per,0,CEILING).toDouble()

    fun calc(id: Int, x: DoubleArray): DoubleArray {
        require(x.size == TYPES[id].length && x.indices.all { valid(TYPES[id][it],x[it]) })
        val a=x[0]; val b=x[1]; val c=x[2]; val na=Double.NaN
        val hundred=BigDecimal.valueOf(100L)
        fun n(i:Int)=BigDecimal.valueOf(x[i])
        return when(id) {
            0 -> {
                val m=cod(x,x[4]); val z=cod(x,x[9])
                doubleArrayOf(if(m.signum()<0) na else m.toDouble(),(100-x[4])*(1-x[5]/100),(m-n(8)).toDouble(),100*(m-n(8)).toDouble(),100*(z-n(8)).toDouble(),100*(z-m).toDouble())
            }
            1 -> {
                val k=a+b+c; val share=hundred-n(3)-n(4)
                if(share.signum()<=0 || k==0.0) return doubleArrayOf(na)
                fun quote(s:BigDecimal)=((n(0)+n(1)+n(2))*hundred).divide(s,2,CEILING).toDouble()
                val p=quote(share)
                doubleArrayOf(p,k,p*x[3]/100,p*(1-x[3]/100)-k,quote(hundred-n(3)))
            }
            2 -> {
                val m=(n(0)-n(1)).toDouble()
                doubleArrayOf(if(c>0) a/c else na,if(m>0) a/m else na,if(m>=0) m else na,(n(0)-n(1)-n(2)).toDouble(),if(a>0) (m-c)*100/a else na)
            }
            3 -> doubleArrayOf(if(a==0.0) 0.0 else if(b>c) units(n(0),n(1)-n(2)) else na,b-c,((n(1)-n(2))*n(3)-n(0)).toDouble())
            4 -> {
                val per=n(0)*(hundred-n(1))-n(2)*hundred
                val v=a*(100-b)/100
                doubleArrayOf(v,a-v,v-c,if(x[3]==0.0) 0.0 else if(per.signum()>0) units(n(3)*(n(0)-n(2))*hundred,per) else na)
            }
            else -> {
                val point=(n(0)*n(1)+n(2)).setScale(0,CEILING).toDouble()
                doubleArrayOf(point,a*b,x[3]-point,if(x[3]<=point) 1.0 else 0.0)
            }
        }
    }
}
