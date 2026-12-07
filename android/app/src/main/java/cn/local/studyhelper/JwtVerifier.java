package cn.local.studyhelper;

import org.json.*;
import java.nio.charset.StandardCharsets;
import java.math.BigInteger;
import java.security.*;
import java.security.spec.*;
import java.util.*;
import java.io.ByteArrayOutputStream;

public final class JwtVerifier {
    static byte[] decode(String value){return Base64.getUrlDecoder().decode(value);}
    public static JSONObject verify(String token,JSONObject jwks,String client,String nonce,String subject,long now) throws Exception {
        try{
            String[] parts=token.split("\\.",-1);if(parts.length!=3)throw new Exception();
            JSONObject header=new JSONObject(new String(decode(parts[0]),StandardCharsets.UTF_8));
            JSONObject claims=new JSONObject(new String(decode(parts[1]),StandardCharsets.UTF_8));
            String alg=header.getString("alg"),kid=header.getString("kid");if(header.has("crit")||kid.isEmpty())throw new Exception();
            JSONObject selected=null;JSONArray keys=jwks.getJSONArray("keys");
            for(int i=0;i<keys.length();i++){JSONObject k=keys.getJSONObject(i);if(kid.equals(k.optString("kid"))&&alg.equals(k.optString("alg",alg))&&"sig".equals(k.optString("use","sig"))){if(selected!=null)throw new Exception();selected=k;}}
            if(selected==null)throw new Exception();PublicKey key;Signature verifier;byte[] signature=decode(parts[2]);
            switch(alg){
                case "RS256":
                    if(!"RSA".equals(selected.getString("kty")))throw new Exception();
                    BigInteger n=new BigInteger(1,decode(selected.getString("n")));if(n.bitLength()<2048)throw new Exception();
                    key=KeyFactory.getInstance("RSA").generatePublic(new RSAPublicKeySpec(n,new BigInteger(1,decode(selected.getString("e")))));verifier=Signature.getInstance("SHA256withRSA");break;
                case "ES256":
                    if(!"EC".equals(selected.getString("kty"))||!"P-256".equals(selected.getString("crv")))throw new Exception();
                    byte[] x=decode(selected.getString("x")),y=decode(selected.getString("y"));if(x.length!=32||y.length!=32||signature.length!=64)throw new Exception();
                    AlgorithmParameters params=AlgorithmParameters.getInstance("EC");params.init(new ECGenParameterSpec("secp256r1"));
                    key=KeyFactory.getInstance("EC").generatePublic(new ECPublicKeySpec(new ECPoint(new BigInteger(1,x),new BigInteger(1,y)),params.getParameterSpec(ECParameterSpec.class)));
                    signature=der(signature);verifier=Signature.getInstance("SHA256withECDSA");break;
                case "EdDSA":
                    if(!"OKP".equals(selected.getString("kty"))||!"Ed25519".equals(selected.getString("crv")))throw new Exception();
                    byte[] publicBytes=decode(selected.getString("x"));if(publicBytes.length!=32||signature.length!=64)throw new Exception();
                    byte[] encoded=new byte[44],prefix={0x30,0x2a,0x30,0x05,0x06,0x03,0x2b,0x65,0x70,0x03,0x21,0x00};System.arraycopy(prefix,0,encoded,0,12);System.arraycopy(publicBytes,0,encoded,12,32);
                    key=KeyFactory.getInstance("Ed25519").generatePublic(new X509EncodedKeySpec(encoded));verifier=Signature.getInstance("Ed25519");break;
                default:throw new Exception();
            }
            verifier.initVerify(key);verifier.update((parts[0]+"."+parts[1]).getBytes(StandardCharsets.US_ASCII));if(!verifier.verify(signature))throw new Exception();
            if(!"https://auth.openai.com".equals(claims.getString("iss")))throw new Exception();
            Object audiences=claims.get("aud");JSONArray aud=audiences instanceof JSONArray?(JSONArray)audiences:new JSONArray().put(audiences);boolean found=false;for(int i=0;i<aud.length();i++)if(client.equals(aud.getString(i)))found=true;
            if(!found||(claims.has("azp")&&!client.equals(claims.getString("azp")))||(aud.length()>1&&!client.equals(claims.optString("azp"))))throw new Exception();
            if(!(claims.get("exp") instanceof Number)||claims.getLong("exp")*1000<=now||(claims.has("nbf")&&claims.getLong("nbf")*1000>now+60000))throw new Exception();
            if(nonce!=null&&!nonce.equals(claims.optString("nonce")))throw new Exception();
            if(claims.getString("sub").isEmpty()||(subject!=null&&!subject.equals(claims.getString("sub"))))throw new Exception();
            return claims;
        }catch(Exception e){throw new Exception("OpenAI 登录身份校验失败，原有账号未被替换。");}
    }
    private static byte[] der(byte[] raw) throws Exception {
        byte[] r=new BigInteger(1,Arrays.copyOfRange(raw,0,32)).toByteArray(),s=new BigInteger(1,Arrays.copyOfRange(raw,32,64)).toByteArray();
        ByteArrayOutputStream out=new ByteArrayOutputStream();out.write(0x30);out.write(r.length+s.length+4);out.write(2);out.write(r.length);out.write(r);out.write(2);out.write(s.length);out.write(s);return out.toByteArray();
    }
    private JwtVerifier(){}
}
