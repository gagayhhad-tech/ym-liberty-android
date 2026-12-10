package com.ymliberty.app;

import android.webkit.WebResourceResponse;
import java.io.*;
import java.util.*;
import java.util.regex.*;

/** Bounded local audio responses, including the ranges used by Chromium seeking. */
public final class OfflineRangeResponse {
    static long[] bounds(String range, long length) {
        if (range == null || range.isEmpty()) return new long[]{0, length - 1};
        Matcher match = Pattern.compile("^bytes=(\\d*)-(\\d*)$").matcher(range.trim());
        if (!match.matches() || length <= 0) throw new IllegalArgumentException("Invalid range");
        long start, end;
        if (match.group(1).isEmpty()) {
            long suffix = Long.parseLong(match.group(2));
            if (suffix <= 0) throw new IllegalArgumentException("Invalid suffix");
            start = Math.max(0, length - suffix);
            end = length - 1;
        } else {
            start = Long.parseLong(match.group(1));
            end = match.group(2).isEmpty() ? length - 1 : Math.min(Long.parseLong(match.group(2)), length - 1);
        }
        if (start < 0 || start >= length || end < start) throw new IllegalArgumentException("Unsatisfiable range");
        return new long[]{start, end};
    }

    public static WebResourceResponse create(File file, String mime, String range) throws IOException {
        long total = file.length();
        Map<String,String> headers = new HashMap<>();
        headers.put("Access-Control-Allow-Origin", "*");
        headers.put("Access-Control-Expose-Headers", "Content-Length, Content-Range, Accept-Ranges");
        headers.put("Accept-Ranges", "bytes");
        long[] bounds;
        try { bounds = bounds(range, total); }
        catch (IllegalArgumentException error) {
            headers.put("Content-Range", "bytes */" + total);
            headers.put("Content-Length", "0");
            return new WebResourceResponse(mime, null, 416, "Range Not Satisfiable", headers, new ByteArrayInputStream(new byte[0]));
        }
        boolean partial = range != null && !range.isEmpty();
        long count = Math.max(0, bounds[1] - bounds[0] + 1);
        headers.put("Content-Length", Long.toString(count));
        if (partial) headers.put("Content-Range", "bytes " + bounds[0] + "-" + bounds[1] + "/" + total);
        // Chromium's AndroidStreamReaderURLLoader performs Seek(range) on the
        // supplied InputStream before reading our response headers. It needs
        // full availability and byte zero here; pre-seeking would skip twice.
        // https://chromium.googlesource.com/chromium/src/+/4c509b812ed32980debbc54195ad5bb07f9ff670/android_webview/browser/network_service/android_stream_reader_url_loader.cc
        FileInputStream input = new FileInputStream(file);
        return new WebResourceResponse(mime, null, partial ? 206 : 200, partial ? "Partial Content" : "OK", headers, new LimitedStream(input, bounds[1] + 1, true));
    }

    static final class LimitedStream extends FilterInputStream {
        private long remaining;
        private final boolean exposeFullSize;
        LimitedStream(InputStream input, long count) { this(input, count, false); }
        LimitedStream(InputStream input, long count, boolean exposeFullSize) {
            super(input); remaining = count; this.exposeFullSize = exposeFullSize;
        }
        @Override public int read() throws IOException {
            if (remaining <= 0) return -1;
            int value = in.read();
            if (value >= 0) remaining--; else remaining = 0;
            return value;
        }
        // Android FilterInputStream.read(byte[]) can delegate directly to its inner stream.
        @Override public int read(byte[] buffer) throws IOException { return read(buffer, 0, buffer.length); }
        @Override public int read(byte[] buffer, int offset, int length) throws IOException {
            if (length == 0) return 0;
            if (remaining <= 0) return -1;
            int count = in.read(buffer, offset, (int)Math.min(remaining, length));
            if (count > 0) remaining -= count; else if (count < 0) remaining = 0;
            return count;
        }
        @Override public long skip(long count) throws IOException {
            long skipped = in.skip(Math.min(remaining, Math.max(0, count)));
            remaining -= skipped;
            return skipped;
        }
        // WebView computes range bounds from available() before it skips the
        // requested start. Expose the complete file size for that calculation;
        // reads still stop at the requested end, including for closed ranges.
        @Override public int available() throws IOException { return exposeFullSize ? in.available() : (int)Math.min(remaining, in.available()); }
    }
}
