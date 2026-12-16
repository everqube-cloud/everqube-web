package `in`.everqube.seller

import java.security.SecureRandom
import java.util.Base64
import javax.crypto.Cipher
import javax.crypto.SecretKeyFactory
import javax.crypto.spec.*

object Vault {
    private fun encode(a:ByteArray)=Base64.getEncoder().encodeToString(a)
    private fun decode(a:String)=Base64.getDecoder().decode(a)
    fun salt()=encode(ByteArray(16).also{SecureRandom().nextBytes(it)})
    fun derive(pin:String,salt:String):SecretKeySpec{
        require(Regex("[0-9]{6}").matches(pin))
        val spec=PBEKeySpec(pin.toCharArray(),decode(salt),600000,256)
        return try { SecretKeySpec(SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(spec).encoded,"AES") }
        finally { spec.clearPassword() }
    }
    fun seal(plain:String,key:SecretKeySpec):String{
        val c=Cipher.getInstance("AES/GCM/NoPadding")
        c.init(Cipher.ENCRYPT_MODE,key)
        return encode(c.iv)+"."+encode(c.doFinal(plain.toByteArray()))
    }
    fun open(blob:String,key:SecretKeySpec):String{
        val c=Cipher.getInstance("AES/GCM/NoPadding")
        c.init(Cipher.DECRYPT_MODE,key,GCMParameterSpec(128,decode(blob.substringBefore('.'))))
        return String(c.doFinal(decode(blob.substringAfter('.'))),Charsets.UTF_8)
    }
}
