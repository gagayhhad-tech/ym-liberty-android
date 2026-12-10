package com.ymliberty.app;

import android.app.Activity;
import android.content.*;
import android.net.Uri;
import android.webkit.*;
import org.json.*;
import java.io.*;
import java.security.MessageDigest;
import java.util.*;
import java.util.concurrent.Executors;
import java.util.zip.*;

/** SAF access to managed FckCensor resources only. No arbitrary filesystem or HTTP bridge. */
public final class FckNative {
    private static FckNative instance;
    private static final java.util.concurrent.ExecutorService WORKER=Executors.newFixedThreadPool(2);
    private final Activity activity;
    private final WebView web;
    private String action, argument;
    private volatile boolean busy;
    private File importStage;
    private Set<String> importNames=Collections.emptySet(), publishedNames=new HashSet<>();
    private String importToken;
    private static final int REQUEST = 6151;
    private static final long MAX_FILE = 512L * 1024 * 1024;
    private static final String PREFIX = "https://fck.local/assets/";
    private FckNative(Activity a, WebView w) { activity=a; web=w; }
    public static void install(Activity a, WebView w) {
        instance=new FckNative(a,w); w.addJavascriptInterface(instance,"FckNative");
    }
    private File root() { File d=new File(activity.getFilesDir(),"fck-assets"); d.mkdirs(); return d; }
    @JavascriptInterface public void clearAssets(){WORKER.execute(()->{File[] files=root().listFiles();if(files!=null)for(File file:files)if(file.isFile())file.delete();});}
    @JavascriptInterface public synchronized void request(String op, String value) {
        if(busy) { doneError("Операция с файлом уже выполняется"); return; }
        if(op.equals("lyrics")){busy=true;WORKER.execute(()->{try{done(new JSONObject().put("text",getLyricsResource(value)));}catch(Exception e){doneError("Источник текста недоступен");}});return;}
        if(!op.equals("pick")&&!op.equals("export")&&!op.equals("import")) { doneError("Неизвестная операция"); return; }
        busy=true; action=op; argument=value;
        activity.runOnUiThread(()->{try {
            Intent i=new Intent(op.equals("export")?Intent.ACTION_CREATE_DOCUMENT:Intent.ACTION_OPEN_DOCUMENT);
            i.addCategory(Intent.CATEGORY_OPENABLE);
            i.setType(op.equals("pick")?(value.equals("audio")?"audio/*":"image/*"):"application/zip");
            if(op.equals("export"))i.putExtra(Intent.EXTRA_TITLE,"YM-Liberty-FckCensor.zip");
            activity.startActivityForResult(i,REQUEST);
        }catch(Exception e){doneError("Не удалось открыть выбор файла");}});
    }
    public static boolean result(int code,int status,Intent data) {
        if(code!=REQUEST||instance==null)return false;
        FckNative self=instance;
        if(status!=Activity.RESULT_OK||data==null||data.getData()==null) { self.doneError("Выбор файла отменён"); return true; }
        Uri uri=data.getData();
        WORKER.execute(()->{try{
            JSONObject result;
            if(self.action.equals("export"))result=self.exportZip(uri,new JSONObject(self.argument));
            else if(self.action.equals("import"))result=self.importZip(uri);
            else result=self.copyAsset(uri,self.argument);
            self.done(result);
        }catch(Exception e){self.doneError("Не удалось обработать файл: "+e.getMessage());}});
        return true;
    }
    @JavascriptInterface public void resolveStream(String id,String raw){
        WORKER.execute(()->{JSONObject result=new JSONObject();try{
            java.net.URL url=new java.net.URL(raw);
            if(!url.getProtocol().equals("https")||!url.getHost().equals("api.music.yandex.net")||url.getUserInfo()!=null||(url.getPort()!=-1&&url.getPort()!=443)||!url.getPath().matches("/get-(mp3|flac)/.+"))throw new IOException("Недопустимая аудиоссылка");
            java.net.HttpURLConnection c=(java.net.HttpURLConnection)url.openConnection();c.setInstanceFollowRedirects(false);c.setConnectTimeout(10000);c.setReadTimeout(10000);c.setRequestProperty("Range","bytes=0-0");c.setRequestProperty("User-Agent","YandexMusicAndroid/24023621");
            try{int status=c.getResponseCode();if(status<300||status>=400)throw new IOException("Ожидалось перенаправление аудио");String location=c.getHeaderField("Location");java.net.URL target=new java.net.URL(url,location);String host=target.getHost();if(!target.getProtocol().equals("https")||target.getUserInfo()!=null||(target.getPort()!=-1&&target.getPort()!=443)||!(host.endsWith(".yandex.net")||host.endsWith(".yandex.ru")||host.endsWith(".yandex.com")||host.endsWith(".yandexcdn.net")))throw new IOException("Недопустимый аудиосервер");result.put("url",target.toString());}finally{c.disconnect();}
        }catch(Exception e){try{result.put("error","Не удалось разрешить аудиоссылку Яндекса");}catch(JSONException ignored){}}
        final JSONObject response=result;web.post(()->web.evaluateJavascript("window.onFckStreamResolved("+JSONObject.quote(id)+","+response.toString()+")",null));});
    }
    private static String getLyricsResource(String raw)throws Exception {
        java.net.URL url=new java.net.URL(raw);
        for(int redirects=0;redirects<4;redirects++){
            String host=url.getHost(),path=url.getPath();
            if(!url.getProtocol().equals("https")||url.getUserInfo()!=null||(url.getPort()!=-1&&url.getPort()!=443)||!(host.equals("lrclib.net")&&path.equals("/api/search")||host.equals("genius.com")&&(path.equals("/api/search/song")||path.endsWith("-lyrics"))))throw new IOException("Недопустимый источник");
            java.net.HttpURLConnection c=(java.net.HttpURLConnection)url.openConnection();c.setInstanceFollowRedirects(false);c.setConnectTimeout(10000);c.setReadTimeout(10000);c.setRequestProperty("User-Agent","YM-Liberty/2.0");
            try{int status=c.getResponseCode();if(status>=300&&status<400){url=new java.net.URL(url,c.getHeaderField("Location"));continue;}if(status!=200)throw new IOException("HTTP "+status);try(InputStream in=c.getInputStream();ByteArrayOutputStream out=new ByteArrayOutputStream()){copy(in,out,8*1024*1024);return out.toString("UTF-8");}}finally{c.disconnect();}
        }throw new IOException("Слишком много перенаправлений");
    }
    private static long copy(InputStream in,OutputStream out,long limit)throws IOException {
        byte[] b=new byte[65536];long total=0;int n;
        while((n=in.read(b))!=-1){total+=n;if(total>limit)throw new IOException("Превышен допустимый размер");out.write(b,0,n);}return total;
    }
    private JSONObject copyAsset(Uri uri,String kind)throws Exception {
        String mime=activity.getContentResolver().getType(uri);
        if(mime==null||!mime.startsWith(kind.equals("audio")?"audio/":"image/"))throw new IOException("Неподдерживаемый тип файла");
        String ext=kind.equals("audio")?(mime.contains("flac")?"flac":mime.contains("mp4")||mime.contains("m4a")?"m4a":mime.contains("ogg")?"ogg":mime.contains("wav")?"wav":"mp3"):(mime.contains("png")?"png":mime.contains("webp")?"webp":"jpg");
        String name=UUID.randomUUID()+"."+ext;File file=new File(root(),name),part=new File(root(),name+".part");
        try(InputStream in=activity.getContentResolver().openInputStream(uri);OutputStream out=new FileOutputStream(part)){copy(in,out,kind.equals("audio")?MAX_FILE:20L*1024*1024);}catch(Exception e){part.delete();throw e;}
        if(!part.renameTo(file)){part.delete();throw new IOException("Ошибка сохранения");}
        return new JSONObject().put("url",PREFIX+name).put("mime",mime).put("codec",ext).put("size",file.length());
    }
    private static String hash(File file)throws Exception {
        MessageDigest md=MessageDigest.getInstance("SHA-256");try(InputStream in=new FileInputStream(file)){byte[] b=new byte[65536];int n;while((n=in.read(b))!=-1)md.update(b,0,n);}StringBuilder s=new StringBuilder();for(byte b:md.digest())s.append(String.format(Locale.ROOT,"%02x",b&255));return s.toString();
    }
    private static Set<String> refs(Object value)throws JSONException {
        Set<String> names=new HashSet<>();
        if(value instanceof JSONObject){Iterator<String> keys=((JSONObject)value).keys();while(keys.hasNext())names.addAll(refs(((JSONObject)value).get(keys.next())));}
        else if(value instanceof JSONArray){for(int i=0;i<((JSONArray)value).length();i++)names.addAll(refs(((JSONArray)value).get(i)));}
        else if(value instanceof String&&((String)value).startsWith(PREFIX)){String n=((String)value).substring(PREFIX.length());if(!n.matches("[a-f0-9-]+\\.[a-z0-9]+"))throw new JSONException("Некорректная ссылка");names.add(n);}
        return names;
    }
    private JSONObject exportZip(Uri uri,JSONObject manifest)throws Exception {
        JSONObject assets=new JSONObject();Set<String> names=refs(manifest.getJSONObject("records"));
        for(String n:names){File f=new File(root(),n);if(!f.isFile())throw new IOException("Отсутствует связанный файл");assets.put(n,new JSONObject().put("sha256",hash(f)).put("size",f.length()));}
        manifest.put("assets",assets);
        try(ZipOutputStream zip=new ZipOutputStream(activity.getContentResolver().openOutputStream(uri,"wt"))){
            zip.putNextEntry(new ZipEntry("manifest.json"));zip.write(manifest.toString().getBytes("UTF-8"));zip.closeEntry();
            for(String n:names){zip.putNextEntry(new ZipEntry("assets/"+n));try(InputStream in=new FileInputStream(new File(root(),n))){copy(in,zip,MAX_FILE);}zip.closeEntry();}
        }
        return new JSONObject().put("success",true);
    }
    private JSONObject importZip(Uri uri)throws Exception {
        File stage=new File(activity.getCacheDir(),"fck-import-"+UUID.randomUUID());stage.mkdirs();
        Set<String> entries=new HashSet<>();JSONObject manifest=null;long total=0;boolean keepStage=false;
        try {
            try(ZipInputStream zip=new ZipInputStream(activity.getContentResolver().openInputStream(uri))){ZipEntry e;while((e=zip.getNextEntry())!=null){String n=e.getName();
                if(entries.size()>10000||!entries.add(n)||(!n.equals("manifest.json")&&!n.matches("assets/[a-f0-9-]+\\.[a-z0-9]+")))throw new IOException("Некорректная структура ZIP");
                if(n.equals("manifest.json")){ByteArrayOutputStream out=new ByteArrayOutputStream();total+=copy(zip,out,16*1024*1024);manifest=new JSONObject(out.toString("UTF-8"));}
                else {try(OutputStream out=new FileOutputStream(new File(stage,n.substring(7)))){total+=copy(zip,out,MAX_FILE);}}
                if(total>1024L*1024*1024)throw new IOException("Превышен размер архива");zip.closeEntry();
            }}
            if(manifest==null||!manifest.optString("format").equals("ym-liberty-fckcensor")||manifest.optInt("version")!=1)throw new IOException("Неизвестный формат");
            JSONObject assets=manifest.getJSONObject("assets");Set<String> names=refs(manifest.getJSONObject("records"));
            if(assets.length()!=names.size()||entries.size()!=names.size()+1)throw new IOException("Несогласованные ссылки");
            for(String n:names){File f=new File(stage,n);JSONObject meta=assets.getJSONObject(n);if(!f.isFile()||f.length()!=meta.getLong("size")||!hash(f).equals(meta.getString("sha256")))throw new IOException("Нарушена целостность файла");File existing=new File(root(),n);if(existing.exists()&&!hash(existing).equals(hash(f)))throw new IOException("Конфликт содержимого файла");}
            synchronized(this){
                if(importToken!=null)throw new IOException("Предыдущий импорт не завершён");
                importStage=stage;importNames=names;publishedNames=new HashSet<>();importToken=UUID.randomUUID().toString();keepStage=true;
                return new JSONObject().put("manifest",manifest).put("importToken",importToken);
            }
        }finally{if(!keepStage)removeStage(stage);}
    }
    private static void removeStage(File stage){if(stage==null)return;File[] files=stage.listFiles();if(files!=null)for(File f:files)f.delete();stage.delete();}
    @JavascriptInterface public synchronized boolean publishImport(String token){
        if(importToken==null||!importToken.equals(token))return false;
        try{for(String n:importNames){File src=new File(importStage,n),dst=new File(root(),n);if(dst.exists()){if(!hash(src).equals(hash(dst)))throw new IOException("Конфликт файла");}else{if(!src.renameTo(dst))throw new IOException("Ошибка публикации");publishedNames.add(n);}}return true;}
        catch(Exception e){finishImport(token,false);return false;}
    }
    @JavascriptInterface public synchronized void finishImport(String token,boolean success){
        if(importToken==null||!importToken.equals(token))return;
        if(!success)for(String n:publishedNames)new File(root(),n).delete();
        removeStage(importStage);importStage=null;importNames=Collections.emptySet();publishedNames.clear();importToken=null;
    }
    public static java.net.HttpURLConnection openDownload(Context context,String raw)throws IOException {
        if(!raw.startsWith(PREFIX))return (java.net.HttpURLConnection)new java.net.URL(raw).openConnection();
        String name=raw.substring(PREFIX.length());if(!name.matches("[a-f0-9-]+\\.[a-z0-9]+"))throw new IOException("Invalid asset");
        File file=new File(new File(context.getFilesDir(),"fck-assets"),name);if(!file.isFile())throw new IOException("Missing asset");
        return new AssetConnection(new java.net.URL(raw),file);
    }
    private static final class AssetConnection extends java.net.HttpURLConnection {
        private final File file;
        AssetConnection(java.net.URL url,File f){super(url);file=f;}
        public void connect(){connected=true;}
        public void disconnect(){connected=false;}
        public boolean usingProxy(){return false;}
        public int getResponseCode(){return 200;}
        public int getContentLength(){return (int)file.length();}
        public InputStream getInputStream()throws IOException{return new FileInputStream(file);}
    }
    public static WebResourceResponse serve(Context context,String url,String range) {
        if(url==null||!url.startsWith(PREFIX))return null;
        try{String n=url.substring(PREFIX.length());if(!n.matches("[a-f0-9-]+\\.[a-z0-9]+"))throw new IOException();File file=new File(new File(context.getFilesDir(),"fck-assets"),n);if(!file.isFile())throw new IOException();String ext=n.substring(n.lastIndexOf('.')+1);String mime=MimeTypeMap.getSingleton().getMimeTypeFromExtension(ext);return OfflineRangeResponse.create(file,mime==null?"application/octet-stream":mime,range);}
        catch(Exception e){return new WebResourceResponse("text/plain","UTF-8",404,"Not Found",Collections.emptyMap(),new ByteArrayInputStream(new byte[0]));}
    }
    private void doneError(String error){try{done(new JSONObject().put("error",error));}catch(JSONException ignored){}}
    private void done(JSONObject data){busy=false;web.post(()->web.evaluateJavascript("FckFiles.complete("+data.toString()+")",null));}
}
