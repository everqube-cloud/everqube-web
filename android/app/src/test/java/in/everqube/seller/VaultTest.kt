package `in`.everqube.seller
import org.junit.Assert.*
import org.junit.Test
class VaultTest {
 @Test fun rejectsWrongKeysAndAlteredData(){
   val salt=Vault.salt()
   val key=Vault.derive("523184",salt)
   val text="परीक्षण 84"
   val record=Vault.seal(text,key)
   assertTrue(record!=Vault.seal(text,key))
   assertEquals(text,Vault.open(record,Vault.derive("523184",salt)))
   assertTrue(runCatching{Vault.open(record,Vault.derive("000000",salt))}.isFailure)
   assertTrue(runCatching{Vault.open(record.dropLast(6),key)}.isFailure)
   assertTrue(runCatching{Vault.derive("123",salt)}.isFailure)
 }
}
