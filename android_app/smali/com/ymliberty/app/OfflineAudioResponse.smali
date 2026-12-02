.class final Lcom/ymliberty/app/OfflineAudioResponse;
.super Ljava/lang/Object;

.field private static final BYTE_RANGE:Ljava/util/regex/Pattern;

.method static constructor <clinit>()V
    .locals 1

    const-string v0, "(?i)bytes=([0-9]*)-([0-9]*)"
    invoke-static {v0}, Ljava/util/regex/Pattern;->compile(Ljava/lang/String;)Ljava/util/regex/Pattern;
    move-result-object v0
    sput-object v0, Lcom/ymliberty/app/OfflineAudioResponse;->BYTE_RANGE:Ljava/util/regex/Pattern;
    return-void
.end method

.method private static readRangeHeader(Ljava/util/Map;)Ljava/lang/String;
    .locals 4

    if-eqz p0, :missing
    invoke-interface {p0}, Ljava/util/Map;->entrySet()Ljava/util/Set;
    move-result-object v0
    invoke-interface {v0}, Ljava/util/Set;->iterator()Ljava/util/Iterator;
    move-result-object v0

    :next_header
    invoke-interface {v0}, Ljava/util/Iterator;->hasNext()Z
    move-result v1
    if-eqz v1, :missing
    invoke-interface {v0}, Ljava/util/Iterator;->next()Ljava/lang/Object;
    move-result-object v1
    check-cast v1, Ljava/util/Map$Entry;
    invoke-interface {v1}, Ljava/util/Map$Entry;->getKey()Ljava/lang/Object;
    move-result-object v2
    check-cast v2, Ljava/lang/String;
    const-string v3, "Range"
    invoke-virtual {v3, v2}, Ljava/lang/String;->equalsIgnoreCase(Ljava/lang/String;)Z
    move-result v2
    if-eqz v2, :next_header
    invoke-interface {v1}, Ljava/util/Map$Entry;->getValue()Ljava/lang/Object;
    move-result-object v1
    check-cast v1, Ljava/lang/String;
    return-object v1

    :missing
    const/4 v0, 0x0
    return-object v0
.end method

.method private static parseOffset(Ljava/lang/String;)J
    .locals 2

    :try_start
    invoke-static {p0}, Ljava/lang/Long;->parseLong(Ljava/lang/String;)J
    move-result-wide v0
    return-wide v0
    :try_end
    .catch Ljava/lang/NumberFormatException; {:try_start .. :try_end} :overflow

    :overflow
    # The caller only passes digits. A huge end or suffix can be clamped.
    const-wide v0, 0x7fffffffffffffffL
    return-wide v0
.end method

# Returns [start, endExclusive], an empty array for an unsatisfiable range,
# or null when the header is absent or not a supported single byte range.
.method private static resolveRange(Ljava/lang/String;J)[J
    .locals 9

    if-eqz p0, :ignored
    invoke-virtual {p0}, Ljava/lang/String;->trim()Ljava/lang/String;
    move-result-object v0
    sget-object v1, Lcom/ymliberty/app/OfflineAudioResponse;->BYTE_RANGE:Ljava/util/regex/Pattern;
    invoke-virtual {v1, v0}, Ljava/util/regex/Pattern;->matcher(Ljava/lang/CharSequence;)Ljava/util/regex/Matcher;
    move-result-object v1
    invoke-virtual {v1}, Ljava/util/regex/Matcher;->matches()Z
    move-result v0
    if-eqz v0, :ignored

    const-wide/16 v4, 0x0
    cmp-long v8, p1, v4
    if-lez v8, :unsatisfiable
    const/4 v0, 0x1
    invoke-virtual {v1, v0}, Ljava/util/regex/Matcher;->group(I)Ljava/lang/String;
    move-result-object v2
    const/4 v0, 0x2
    invoke-virtual {v1, v0}, Ljava/util/regex/Matcher;->group(I)Ljava/lang/String;
    move-result-object v3
    invoke-virtual {v2}, Ljava/lang/String;->isEmpty()Z
    move-result v0
    if-nez v0, :suffix

    invoke-static {v2}, Lcom/ymliberty/app/OfflineAudioResponse;->parseOffset(Ljava/lang/String;)J
    move-result-wide v4
    cmp-long v8, v4, p1
    if-gez v8, :unsatisfiable
    move-wide v6, p1
    invoke-virtual {v3}, Ljava/lang/String;->isEmpty()Z
    move-result v0
    if-nez v0, :resolved
    invoke-static {v3}, Lcom/ymliberty/app/OfflineAudioResponse;->parseOffset(Ljava/lang/String;)J
    move-result-wide v0
    cmp-long v8, v0, v4
    if-ltz v8, :unsatisfiable
    cmp-long v8, v0, p1
    if-gez v8, :resolved
    const-wide/16 v6, 0x1
    add-long/2addr v6, v0
    goto :resolved

    :suffix
    invoke-virtual {v3}, Ljava/lang/String;->isEmpty()Z
    move-result v0
    if-nez v0, :unsatisfiable
    invoke-static {v3}, Lcom/ymliberty/app/OfflineAudioResponse;->parseOffset(Ljava/lang/String;)J
    move-result-wide v0
    cmp-long v8, v0, v4
    if-lez v8, :unsatisfiable
    invoke-static {v0, v1, p1, p2}, Ljava/lang/Math;->min(JJ)J
    move-result-wide v0
    sub-long v4, p1, v0
    move-wide v6, p1

    :resolved
    # Older Android AssetFileDescriptor streams store the length as an int.
    # Serve a smaller, accurately reported range for larger requests.
    const-wide/32 v0, 0x7fffffff
    sub-long v2, v6, v4
    cmp-long v8, v2, v0
    if-lez v8, :range_ready
    add-long v6, v4, v0

    :range_ready
    const/4 v0, 0x2
    new-array v0, v0, [J
    const/4 v1, 0x0
    aput-wide v4, v0, v1
    const/4 v1, 0x1
    aput-wide v6, v0, v1
    return-object v0

    :unsatisfiable
    const/4 v0, 0x0
    new-array v0, v0, [J
    return-object v0

    :ignored
    const/4 v0, 0x0
    return-object v0
.end method

.method private static contentRange(JJJ)Ljava/lang/String;
    .locals 4

    # Arguments are file length, start, endExclusive.
    new-instance v0, Ljava/lang/StringBuilder;
    const-string v1, "bytes "
    invoke-direct {v0, v1}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V
    invoke-virtual {v0, p2, p3}, Ljava/lang/StringBuilder;->append(J)Ljava/lang/StringBuilder;
    const/16 v1, 0x2d
    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(C)Ljava/lang/StringBuilder;
    const-wide/16 v2, 0x1
    sub-long v2, p4, v2
    invoke-virtual {v0, v2, v3}, Ljava/lang/StringBuilder;->append(J)Ljava/lang/StringBuilder;
    const/16 v1, 0x2f
    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(C)Ljava/lang/StringBuilder;
    invoke-virtual {v0, p0, p1}, Ljava/lang/StringBuilder;->append(J)Ljava/lang/StringBuilder;
    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;
    move-result-object v0
    return-object v0
.end method

.method private static openPrefix(Ljava/io/File;J)Ljava/io/InputStream;
    .locals 6

    const v0, 0x10000000    # ParcelFileDescriptor.MODE_READ_ONLY
    invoke-static {p0, v0}, Landroid/os/ParcelFileDescriptor;->open(Ljava/io/File;I)Landroid/os/ParcelFileDescriptor;
    move-result-object v1
    :try_start
    new-instance v0, Landroid/content/res/AssetFileDescriptor;
    const-wide/16 v2, 0x0
    move-wide v4, p1
    invoke-direct/range {v0 .. v5}, Landroid/content/res/AssetFileDescriptor;-><init>(Landroid/os/ParcelFileDescriptor;JJ)V
    invoke-virtual {v0}, Landroid/content/res/AssetFileDescriptor;->createInputStream()Ljava/io/FileInputStream;
    move-result-object v0
    return-object v0
    :try_end
    .catch Ljava/lang/Exception; {:try_start .. :try_end} :open_failed

    :open_failed
    move-exception v0
    :try_start_close
    invoke-virtual {v1}, Landroid/os/ParcelFileDescriptor;->close()V
    :try_end_close
    .catch Ljava/io/IOException; {:try_start_close .. :try_end_close} :rethrow

    :rethrow
    throw v0
.end method

.method static create(Ljava/io/File;Ljava/lang/String;Ljava/util/Map;)Landroid/webkit/WebResourceResponse;
    .locals 15

    # v0..v6 are the response constructor arguments.
    move-object v7, p0
    move-object/from16 v1, p1
    move-object/from16 v8, p2
    new-instance v5, Ljava/util/HashMap;
    invoke-direct {v5}, Ljava/util/HashMap;-><init>()V
    const-string v0, "Access-Control-Allow-Origin"
    const-string v2, "*"
    invoke-interface {v5, v0, v2}, Ljava/util/Map;->put(Ljava/lang/Object;Ljava/lang/Object;)Ljava/lang/Object;
    const-string v0, "Accept-Ranges"
    const-string v2, "bytes"
    invoke-interface {v5, v0, v2}, Ljava/util/Map;->put(Ljava/lang/Object;Ljava/lang/Object;)Ljava/lang/Object;
    invoke-virtual {v7}, Ljava/io/File;->length()J
    move-result-wide v9
    invoke-static {v8}, Lcom/ymliberty/app/OfflineAudioResponse;->readRangeHeader(Ljava/util/Map;)Ljava/lang/String;
    move-result-object v8
    invoke-static {v8, v9, v10}, Lcom/ymliberty/app/OfflineAudioResponse;->resolveRange(Ljava/lang/String;J)[J
    move-result-object v8
    if-eqz v8, :full
    array-length v0, v8
    if-eqz v0, :unsatisfiable

    const/4 v0, 0x0
    aget-wide v11, v8, v0
    const/4 v0, 0x1
    aget-wide v13, v8, v0
    invoke-static/range {v9 .. v14}, Lcom/ymliberty/app/OfflineAudioResponse;->contentRange(JJJ)Ljava/lang/String;
    move-result-object v2
    const-string v0, "Content-Range"
    invoke-interface {v5, v0, v2}, Ljava/util/Map;->put(Ljava/lang/Object;Ljava/lang/Object;)Ljava/lang/Object;
    # WebView seeks to the start in the supplied stream itself. Only cap its
    # end so that it reads the requested number of bytes after that seek.
    invoke-static {v7, v13, v14}, Lcom/ymliberty/app/OfflineAudioResponse;->openPrefix(Ljava/io/File;J)Ljava/io/InputStream;
    move-result-object v6
    sub-long/2addr v13, v11
    const/16 v3, 0xce
    const-string v4, "Partial Content"
    goto :response

    :full
    move-wide v13, v9
    new-instance v6, Ljava/io/FileInputStream;
    invoke-direct {v6, v7}, Ljava/io/FileInputStream;-><init>(Ljava/io/File;)V
    const/16 v3, 0xc8
    const-string v4, "OK"
    goto :response

    :unsatisfiable
    invoke-static {v9, v10}, Ljava/lang/Long;->toString(J)Ljava/lang/String;
    move-result-object v2
    const-string v0, "bytes */"
    invoke-virtual {v0, v2}, Ljava/lang/String;->concat(Ljava/lang/String;)Ljava/lang/String;
    move-result-object v2
    const-string v0, "Content-Range"
    invoke-interface {v5, v0, v2}, Ljava/util/Map;->put(Ljava/lang/Object;Ljava/lang/Object;)Ljava/lang/Object;
    const-wide/16 v13, 0x0
    const/4 v0, 0x0
    new-array v0, v0, [B
    new-instance v6, Ljava/io/ByteArrayInputStream;
    invoke-direct {v6, v0}, Ljava/io/ByteArrayInputStream;-><init>([B)V
    const/16 v3, 0x1a0
    const-string v4, "Range Not Satisfiable"

    :response
    invoke-static {v13, v14}, Ljava/lang/Long;->toString(J)Ljava/lang/String;
    move-result-object v2
    const-string v0, "Content-Length"
    invoke-interface {v5, v0, v2}, Ljava/util/Map;->put(Ljava/lang/Object;Ljava/lang/Object;)Ljava/lang/Object;
    const/4 v2, 0x0
    new-instance v0, Landroid/webkit/WebResourceResponse;
    invoke-direct/range {v0 .. v6}, Landroid/webkit/WebResourceResponse;-><init>(Ljava/lang/String;Ljava/lang/String;ILjava/lang/String;Ljava/util/Map;Ljava/io/InputStream;)V
    return-object v0
.end method
