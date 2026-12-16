package `in`.everqube.seller
import org.junit.Test
import org.junit.Assert.*
class EngineTest {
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
}
