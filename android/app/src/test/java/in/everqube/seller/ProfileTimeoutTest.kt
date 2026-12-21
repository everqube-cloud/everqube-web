package `in`.everqube.seller
import org.junit.Assert.*
import org.junit.Test

class ProfileTimeoutTest {
 @Test fun idleBoundaryAndResume(){
  val t=ProfileTimeout()
  assertTrue(t.touch(1))
  assertFalse(t.expired(600000))
  t.start(10)
  assertTrue(t.touch(300009))
  assertFalse(t.expired(600008))
  assertFalse(t.touch(600009))
  assertTrue(t.expired(600010))
  t.stop()
  assertFalse(t.expired(900000))
  t.start(800000)
  assertTrue(t.expired(799999))
 }
}
