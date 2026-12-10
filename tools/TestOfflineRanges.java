package com.ymliberty.app;
import java.io.*;
import java.util.Arrays;
public final class TestOfflineRanges {
    static void bounds(String text,long length,long a,long b){if(!Arrays.equals(OfflineRangeResponse.bounds(text,length),new long[]{a,b}))throw new AssertionError(text);}
    static void invalid(String text,long length){try{OfflineRangeResponse.bounds(text,length);throw new AssertionError(text);}catch(IllegalArgumentException expected){}}
    public static void main(String[] args) throws Exception {
        bounds(null,100,0,99);bounds("bytes=0-0",100,0,0);bounds("bytes=5-9",100,5,9);
        bounds("bytes=95-",100,95,99);bounds("bytes=-10",100,90,99);bounds("bytes=-999",100,0,99);bounds("bytes=5-999",100,5,99);
        invalid("bytes=100-",100);invalid("bytes=9-5",100);invalid("bytes=-0",100);invalid("bytes=0-1,3-4",100);invalid("bytes=",100);invalid("bytes=0-",0);invalid("bytes=999999999999999999999999-",100);
        OfflineRangeResponse.LimitedStream stream=new OfflineRangeResponse.LimitedStream(new ByteArrayInputStream(new byte[]{1,2,3,4,5,6}),4);
        if(stream.read()!=1 || stream.skip(1)!=1 || stream.available()!=2)throw new AssertionError("position");
        byte[] data=new byte[10];if(stream.read(data,2,8)!=2 || data[2]!=3 || data[3]!=4 || stream.read()!=-1 || stream.read(data,0,0)!=0)throw new AssertionError("bounded read");
        stream.close();
        OfflineRangeResponse.LimitedStream webView=new OfflineRangeResponse.LimitedStream(new ByteArrayInputStream(new byte[]{1,2,3,4,5,6}),4,true);
        if(webView.available()!=6 || webView.skip(2)!=2 || webView.read(data)!=2 || webView.read()!=-1)throw new AssertionError("WebView range bound");
        webView.close();System.out.println("PASS: full/open/closed/suffix ranges, clamping, invalid/unsatisfiable ranges and bounded stream reads/skips/EOF.");
    }
}
