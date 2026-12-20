package `in`.everqube.seller
import org.junit.Test
import org.junit.Assert.*
class EngineTest {
 @Test fun decimalThresholds(){
  assertEquals(20.64,Engine.calc(1,doubleArrayOf(13.0,0.0,0.0,12.0,25.0))[0],0.0)
  assertEquals(7.0,Engine.calc(3,doubleArrayOf(0.07,0.03,0.02,7.0))[0],0.0)
  assertEquals(14.0,Engine.calc(5,doubleArrayOf(0.14,100.0,0.0,14.0))[0],0.0)
  assertEquals(15.0,Engine.calc(5,doubleArrayOf(0.14001,100.0,0.0,14.0))[0],0.0)
 }
 @Test fun exactBreakEven(){
  for(r in 0..100){
   val x=doubleArrayOf(100.0,0.0,100.0-r,0.0,r.toDouble(),0.0,0.0,0.0,0.0,0.0)
   assertEquals(0.0,Engine.calc(0,x)[0],0.0)
  }
  assertEquals(0.0,Engine.calc(3,doubleArrayOf(0.07,0.03,0.02,7.0))[2],0.0)
 }
 @Test fun adLimits(){
  assertEquals("0.00",Engine.displayedMoney(0,0,0.006).toPlainString())
  assertEquals("0.00",Engine.displayedMoney(2,2,0.006).toPlainString())
  assertEquals("246.32",Engine.displayedMoney(0,0,246.325).toPlainString())
 }
 @Test fun examples(){
  listOf(246.325,800.0,5.0,150.0,850.0,104.0).forEachIndexed { i,n ->
   val y=Engine.calc(i,Engine.START[i])
   assertEquals(n,y[0],0.000001)
   assertEquals(Engine.LABELS[i].size,y.size)
   assertEquals(Engine.FORMAT[i].length,y.size)
  }
  assertEquals(160.0,Engine.calc(4,Engine.START[4])[3],0.0)
 }
 @Test fun boundaries(){
  assertFalse(Engine.valid('%',101.0))
  assertFalse(Engine.valid('n',1.5))
  assertTrue(Engine.calc(1,doubleArrayOf(1.0,0.0,0.0,40.0,60.0))[0].isNaN())
  assertTrue(Engine.calc(2,doubleArrayOf(100.0,40.0,0.0))[0].isNaN())
  assertTrue(Engine.calc(3,doubleArrayOf(1.0,3.0,3.0,5.0))[0].isNaN())
  assertEquals(1.0,Engine.calc(5,doubleArrayOf(2.0,3.0,1.0,7.0))[3],0.0)
 }
 @Test fun everyInputAndResultHasBothLanguages(){
  for(i in Engine.KEYS.indices){
   val strings=Engine.FIELDS[i].toList()+Engine.LABELS[i].toList()+listOf(Engine.TITLES[i],Engine.HELP[i])
   strings.forEach{assertTrue(it.split('|').size==2 && it.substringAfter('|').isNotBlank())}
  }
 }
 @Test fun completeReturnsAndLossMakingDiscounts(){
  val x=Engine.START[0].copyOf()
  x[4]=100.0
  assertTrue(Engine.calc(0,x)[0].isNaN())
  assertEquals(-290.0,Engine.calc(0,x)[2],0.000001)
  assertTrue(Engine.calc(4,doubleArrayOf(100.0,50.0,60.0,10.0))[3].isNaN())
 }
}
