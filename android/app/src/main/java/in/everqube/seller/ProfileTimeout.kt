package `in`.everqube.seller

internal class ProfileTimeout {
 private var last:Long?=null
 fun start(now:Long){last=now}
 fun stop(){last=null}
 fun expired(now:Long):Boolean{
  val previous=last?:return false
  return now<previous || now-previous>=300_000L
 }
 fun touch(now:Long):Boolean{
  if(expired(now))return false
  if(last!=null)last=now
  return true
 }
}
