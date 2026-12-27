package tr.pandalingo.ikiders.deneme;

import android.app.Activity;
import android.os.Bundle;
import android.webkit.*;
import android.view.*;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.graphics.Color;
import java.io.*;
import java.util.Collections;

public final class MainActivity extends Activity {
  static final String HOST="appassets.androidplatform.net", BASE="https://"+HOST+"/pandalingo2/";
  WebView web;
  android.widget.FrameLayout frame;
  PermissionRequest pending;
  ValueCallback<Uri[]> file;
  String backupText;
  boolean foreground;
  static boolean local(Uri u) {
    return "https".equals(u.getScheme()) && HOST.equals(u.getAuthority()) && u.getPath()!=null && u.getPath().startsWith("/pandalingo2/")&&!u.getPath().contains("..");
  }
  static String mime(String p){
    if(p.endsWith(".js"))return "application/javascript";
    if(p.endsWith(".json")||p.endsWith(".webmanifest"))return "application/json";
    if(p.endsWith(".css"))return "text/css";
    if(p.endsWith(".woff2"))return "font/woff2";
    if(p.endsWith(".png"))return "image/png";
    if(p.endsWith(".webp"))return "image/webp";
    if(p.endsWith(".html"))return "text/html";
    return "application/octet-stream";
  }
  public class NativeTools {
    @JavascriptInterface public void touch(String event) {
      final int kind="ok".equals(event)||"win".equals(event)?(android.os.Build.VERSION.SDK_INT>=30?16:1):
        "bad".equals(event)?(android.os.Build.VERSION.SDK_INT>=30?17:1):"tick".equals(event)?4:1;
      runOnUiThread(new Runnable(){public void run(){if(foreground)web.performHapticFeedback(kind);}});
    }
    @JavascriptInterface public void backup(final String body) {
      if(body==null||body.length()>6000000)return;
      runOnUiThread(new Runnable(){public void run(){
        if(backupText!=null||!foreground)return;
        backupText=body;
        Intent out=new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
          .setType("application/json").putExtra(Intent.EXTRA_TITLE,"PandaLingo-yedek.json");
        try{startActivityForResult(out,3);}catch(Exception e){backupText=null;notice("Dosya yöneticisi bulunamadı.");}
      }});
    }
  }
  private void notice(String text){android.widget.Toast.makeText(this,text,android.widget.Toast.LENGTH_SHORT).show();}
  @Override public void onCreate(Bundle b){
    super.onCreate(b);web=new WebView(this);
    web.setBackgroundColor(Color.rgb(91,66,196));
    // Android 15'ten beri uygulama sistem çubuklarının altına kadar uzar. WebView'e verilen iç boşluk sayfayı kaydırmaz,
    // bu yüzden boşluk sayfayı taşıyan kutuya verilir: düğmeler gezinme çubuğunun ve klavyenin üstünde kalır.
    frame=new android.widget.FrameLayout(this);
    frame.setBackgroundColor(Color.rgb(91,66,196));
    frame.addView(web,new android.widget.FrameLayout.LayoutParams(-1,-1));
    if(android.os.Build.VERSION.SDK_INT>=35)frame.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener(){
      @Override public WindowInsets onApplyWindowInsets(View v,WindowInsets insets){
        android.graphics.Insets a=insets.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout()|WindowInsets.Type.ime());
        v.setPadding(a.left,a.top,a.right,a.bottom);
        return WindowInsets.CONSUMED;
      }
    });
    setContentView(frame);
    WebSettings s=web.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);
    s.setAllowFileAccess(false);s.setAllowContentAccess(false);s.setBlockNetworkLoads(true);
    s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
    s.setMediaPlaybackRequiresUserGesture(false);
    web.addJavascriptInterface(new NativeTools(),"NativePanda");
    web.setWebViewClient(new WebViewClient(){
      @Override public boolean shouldOverrideUrlLoading(WebView w,WebResourceRequest r){return true;}
      @Override public WebResourceResponse shouldInterceptRequest(WebView w,WebResourceRequest request){
        Uri u=request.getUrl();
        if(local(u)){
          String p=u.getPath().substring(1);if(p.endsWith("/"))p+="index.html";
          try {return new WebResourceResponse(mime(p),null,getAssets().open(p));}
          catch(IOException e){}
        }
        return new WebResourceResponse("text/plain","UTF-8",404,"Not found",Collections.emptyMap(),new ByteArrayInputStream(new byte[0]));
      }
    });
    web.setWebChromeClient(new WebChromeClient(){
      @Override public void onPermissionRequest(PermissionRequest req){
        String[] r=req.getResources();
        if(!foreground||!req.getOrigin().toString().equals("https://"+HOST+"/")||pending!=null||r.length!=1||!PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(r[0])){req.deny();return;}
        if(checkSelfPermission(android.Manifest.permission.RECORD_AUDIO)==PackageManager.PERMISSION_GRANTED)req.grant(r);
        else{pending=req;requestPermissions(new String[]{android.Manifest.permission.RECORD_AUDIO},1);}
      }
      @Override public void onPermissionRequestCanceled(PermissionRequest r){if(pending==r)pending=null;}
      @Override public boolean onShowFileChooser(WebView v,ValueCallback<Uri[]> cb,FileChooserParams params){
        if(file!=null)file.onReceiveValue(null);file=cb;
        try{startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/json"),2);}
        catch(Exception e){cb.onReceiveValue(null);file=null;}
        return true;
      }
    });
    web.loadUrl(BASE);
  }
  @Override public void onRequestPermissionsResult(int id,String[] names,int[] result){
    super.onRequestPermissionsResult(id,names,result);
    if(id==1&&pending!=null){
      PermissionRequest req=pending;pending=null;
      if(result.length==1&&result[0]==PackageManager.PERMISSION_GRANTED)req.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
      else req.deny();
    }
  }
  @Override protected void onActivityResult(int id,int result,Intent data){
    super.onActivityResult(id,result,data);
    Uri u=result==RESULT_OK&&data!=null?data.getData():null;
    if(u!=null&&!"content".equals(u.getScheme()))u=null;
    if(id==2&&file!=null){file.onReceiveValue(u==null?null:new Uri[]{u});file=null;}
    if(id==3&&backupText!=null){
      String text=backupText;backupText=null;
      if(u!=null)try(OutputStream stream=getContentResolver().openOutputStream(u)){
        stream.write(text.getBytes("UTF-8"));notice("Yedek kaydedildi.");
      }catch(Exception e){notice("Yedek kaydedilemedi.");}
    }
  }
  @Override protected void onResume(){super.onResume();foreground=true;web.onResume();}
  // İzin penceresi de uygulamayı duraklatır. O sırada dinleme iptal edilirse çocuk izin verince ikinci kez dokunmak zorunda kalır.
  @Override protected void onPause(){foreground=false;if(pending==null){web.evaluateJavascript("Sound.stop();Mic.stop(true);",null);web.onPause();}super.onPause();}
  // İzin penceresi açıkken uygulamadan çıkılırsa dinleme ve ses yine kapanır.
  @Override protected void onStop(){if(pending!=null){web.evaluateJavascript("Sound.stop();Mic.stop(true);",null);web.onPause();}super.onStop();}
  @Override public void onBackPressed(){
    web.evaluateJavascript("(function(){const e=document.querySelector('.sheet .link:last-child,.vp [data-x],.lesson [data-x],[data-exit],[data-map],[data-subject-switch]');if(e){e.click();return true}return false})()",new ValueCallback<String>(){
      @Override public void onReceiveValue(String v){if(!"true".equals(v))moveTaskToBack(true);}
    });
  }
  @Override protected void onDestroy(){if(pending!=null)pending.deny();frame.removeView(web);web.destroy();super.onDestroy();}
}
