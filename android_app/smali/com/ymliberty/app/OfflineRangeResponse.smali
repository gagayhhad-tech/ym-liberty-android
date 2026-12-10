.class public final Lcom/ymliberty/app/OfflineRangeResponse;
.super Ljava/lang/Object;
.source "OfflineRangeResponse.java"


# annotations
.annotation system Ldalvik/annotation/MemberClasses;
    value = {
        Lcom/ymliberty/app/OfflineRangeResponse$LimitedStream;
    }
.end annotation


# direct methods
.method public constructor <init>()V
    .registers 1

    .line 9
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method

.method static bounds(Ljava/lang/String;J)[J
    .registers 14

    .line 11
    const/4 v0, 0x0

    const-wide/16 v1, 0x1

    const/4 v3, 0x1

    const-wide/16 v4, 0x0

    const/4 v6, 0x2

    if-eqz p0, :cond_96

    invoke-virtual {p0}, Ljava/lang/String;->isEmpty()Z

    move-result v7

    if-eqz v7, :cond_11

    goto/16 :goto_96

    .line 12
    :cond_11
    const-string v7, "^bytes=(\\d*)-(\\d*)$"

    invoke-static {v7}, Ljava/util/regex/Pattern;->compile(Ljava/lang/String;)Ljava/util/regex/Pattern;

    move-result-object v7

    invoke-virtual {p0}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object p0

    invoke-virtual {v7, p0}, Ljava/util/regex/Pattern;->matcher(Ljava/lang/CharSequence;)Ljava/util/regex/Matcher;

    move-result-object p0

    .line 13
    invoke-virtual {p0}, Ljava/util/regex/Matcher;->matches()Z

    move-result v7

    if-eqz v7, :cond_8e

    cmp-long v7, p1, v4

    if-lez v7, :cond_8e

    .line 15
    invoke-virtual {p0, v3}, Ljava/util/regex/Matcher;->group(I)Ljava/lang/String;

    move-result-object v7

    invoke-virtual {v7}, Ljava/lang/String;->isEmpty()Z

    move-result v7

    if-eqz v7, :cond_50

    .line 16
    invoke-virtual {p0, v6}, Ljava/util/regex/Matcher;->group(I)Ljava/lang/String;

    move-result-object p0

    invoke-static {p0}, Ljava/lang/Long;->parseLong(Ljava/lang/String;)J

    move-result-wide v7

    .line 17
    cmp-long p0, v7, v4

    if-lez p0, :cond_48

    .line 18
    sub-long v7, p1, v7

    invoke-static {v4, v5, v7, v8}, Ljava/lang/Math;->max(JJ)J

    move-result-wide v7

    .line 19
    sub-long v1, p1, v1

    .line 20
    goto :goto_73

    .line 17
    :cond_48
    new-instance p0, Ljava/lang/IllegalArgumentException;

    const-string p1, "Invalid suffix"

    invoke-direct {p0, p1}, Ljava/lang/IllegalArgumentException;-><init>(Ljava/lang/String;)V

    throw p0

    .line 21
    :cond_50
    invoke-virtual {p0, v3}, Ljava/util/regex/Matcher;->group(I)Ljava/lang/String;

    move-result-object v7

    invoke-static {v7}, Ljava/lang/Long;->parseLong(Ljava/lang/String;)J

    move-result-wide v7

    .line 22
    invoke-virtual {p0, v6}, Ljava/util/regex/Matcher;->group(I)Ljava/lang/String;

    move-result-object v9

    invoke-virtual {v9}, Ljava/lang/String;->isEmpty()Z

    move-result v9

    if-eqz v9, :cond_65

    sub-long v1, p1, v1

    goto :goto_73

    :cond_65
    invoke-virtual {p0, v6}, Ljava/util/regex/Matcher;->group(I)Ljava/lang/String;

    move-result-object p0

    invoke-static {p0}, Ljava/lang/Long;->parseLong(Ljava/lang/String;)J

    move-result-wide v9

    sub-long v1, p1, v1

    invoke-static {v9, v10, v1, v2}, Ljava/lang/Math;->min(JJ)J

    move-result-wide v1

    .line 24
    :goto_73
    cmp-long p0, v7, v4

    if-ltz p0, :cond_86

    cmp-long p0, v7, p1

    if-gez p0, :cond_86

    cmp-long p0, v1, v7

    if-ltz p0, :cond_86

    .line 25
    new-array p0, v6, [J

    aput-wide v7, p0, v0

    aput-wide v1, p0, v3

    return-object p0

    .line 24
    :cond_86
    new-instance p0, Ljava/lang/IllegalArgumentException;

    const-string p1, "Unsatisfiable range"

    invoke-direct {p0, p1}, Ljava/lang/IllegalArgumentException;-><init>(Ljava/lang/String;)V

    throw p0

    .line 13
    :cond_8e
    new-instance p0, Ljava/lang/IllegalArgumentException;

    const-string p1, "Invalid range"

    invoke-direct {p0, p1}, Ljava/lang/IllegalArgumentException;-><init>(Ljava/lang/String;)V

    throw p0

    .line 11
    :cond_96
    :goto_96
    new-array p0, v6, [J

    aput-wide v4, p0, v0

    sub-long/2addr p1, v1

    aput-wide p1, p0, v3

    return-object p0
.end method

.method public static create(Ljava/io/File;Ljava/lang/String;Ljava/lang/String;)Landroid/webkit/WebResourceResponse;
    .registers 18
    .annotation system Ldalvik/annotation/Throws;
        value = {
            Ljava/io/IOException;
        }
    .end annotation

    .line 29
    move-object/from16 v0, p2

    const-string v1, "Content-Length"

    const-string v2, "Content-Range"

    invoke-virtual {p0}, Ljava/io/File;->length()J

    move-result-wide v3

    .line 30
    new-instance v10, Ljava/util/HashMap;

    invoke-direct {v10}, Ljava/util/HashMap;-><init>()V

    .line 31
    const-string v5, "Access-Control-Allow-Origin"

    const-string v6, "*"

    invoke-interface {v10, v5, v6}, Ljava/util/Map;->put(Ljava/lang/Object;Ljava/lang/Object;)Ljava/lang/Object;

    .line 32
    const-string v5, "Access-Control-Expose-Headers"

    const-string v6, "Content-Length, Content-Range, Accept-Ranges"

    invoke-interface {v10, v5, v6}, Ljava/util/Map;->put(Ljava/lang/Object;Ljava/lang/Object;)Ljava/lang/Object;

    .line 33
    const-string v5, "Accept-Ranges"

    const-string v6, "bytes"

    invoke-interface {v10, v5, v6}, Ljava/util/Map;->put(Ljava/lang/Object;Ljava/lang/Object;)Ljava/lang/Object;

    .line 35
    const/4 v5, 0x0

    :try_start_25
    invoke-static {v0, v3, v4}, Lcom/ymliberty/app/OfflineRangeResponse;->bounds(Ljava/lang/String;J)[J

    move-result-object v6
    :try_end_29
    .catch Ljava/lang/IllegalArgumentException; {:try_start_25 .. :try_end_29} :catch_a5

    .line 40
    nop

    .line 41
    const/4 v7, 0x1

    if-eqz v0, :cond_35

    invoke-virtual/range {p2 .. p2}, Ljava/lang/String;->isEmpty()Z

    move-result v0

    if-nez v0, :cond_35

    move v0, v7

    goto :goto_36

    :cond_35
    move v0, v5

    .line 42
    :goto_36
    aget-wide v8, v6, v7

    aget-wide v11, v6, v5

    sub-long/2addr v8, v11

    const-wide/16 v11, 0x1

    add-long/2addr v8, v11

    const-wide/16 v13, 0x0

    invoke-static {v13, v14, v8, v9}, Ljava/lang/Math;->max(JJ)J

    move-result-wide v8

    .line 43
    invoke-static {v8, v9}, Ljava/lang/Long;->toString(J)Ljava/lang/String;

    move-result-object v8

    invoke-interface {v10, v1, v8}, Ljava/util/Map;->put(Ljava/lang/Object;Ljava/lang/Object;)Ljava/lang/Object;

    .line 44
    if-eqz v0, :cond_7b

    new-instance v1, Ljava/lang/StringBuilder;

    invoke-direct {v1}, Ljava/lang/StringBuilder;-><init>()V

    const-string v8, "bytes "

    invoke-virtual {v1, v8}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v1

    aget-wide v8, v6, v5

    invoke-virtual {v1, v8, v9}, Ljava/lang/StringBuilder;->append(J)Ljava/lang/StringBuilder;

    move-result-object v1

    const-string v5, "-"

    invoke-virtual {v1, v5}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v1

    aget-wide v8, v6, v7

    invoke-virtual {v1, v8, v9}, Ljava/lang/StringBuilder;->append(J)Ljava/lang/StringBuilder;

    move-result-object v1

    const-string v5, "/"

    invoke-virtual {v1, v5}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v1

    invoke-virtual {v1, v3, v4}, Ljava/lang/StringBuilder;->append(J)Ljava/lang/StringBuilder;

    move-result-object v1

    invoke-virtual {v1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v1

    invoke-interface {v10, v2, v1}, Ljava/util/Map;->put(Ljava/lang/Object;Ljava/lang/Object;)Ljava/lang/Object;

    .line 49
    :cond_7b
    new-instance v1, Ljava/io/FileInputStream;

    move-object v2, p0

    invoke-direct {v1, p0}, Ljava/io/FileInputStream;-><init>(Ljava/io/File;)V

    .line 50
    new-instance v2, Landroid/webkit/WebResourceResponse;

    const/4 v3, 0x0

    if-eqz v0, :cond_89

    const/16 v4, 0xce

    goto :goto_8b

    :cond_89
    const/16 v4, 0xc8

    :goto_8b
    move v8, v4

    if-eqz v0, :cond_91

    const-string v0, "Partial Content"

    goto :goto_93

    :cond_91
    const-string v0, "OK"

    :goto_93
    move-object v9, v0

    new-instance v0, Lcom/ymliberty/app/OfflineRangeResponse$LimitedStream;

    aget-wide v4, v6, v7

    add-long/2addr v4, v11

    invoke-direct {v0, v1, v4, v5, v7}, Lcom/ymliberty/app/OfflineRangeResponse$LimitedStream;-><init>(Ljava/io/InputStream;JZ)V

    move-object v5, v2

    move-object/from16 v6, p1

    move-object v7, v3

    move-object v11, v0

    invoke-direct/range {v5 .. v11}, Landroid/webkit/WebResourceResponse;-><init>(Ljava/lang/String;Ljava/lang/String;ILjava/lang/String;Ljava/util/Map;Ljava/io/InputStream;)V

    return-object v2

    .line 36
    :catch_a5
    move-exception v0

    .line 37
    new-instance v0, Ljava/lang/StringBuilder;

    invoke-direct {v0}, Ljava/lang/StringBuilder;-><init>()V

    const-string v6, "bytes */"

    invoke-virtual {v0, v6}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0, v3, v4}, Ljava/lang/StringBuilder;->append(J)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    invoke-interface {v10, v2, v0}, Ljava/util/Map;->put(Ljava/lang/Object;Ljava/lang/Object;)Ljava/lang/Object;

    .line 38
    const-string v0, "0"

    invoke-interface {v10, v1, v0}, Ljava/util/Map;->put(Ljava/lang/Object;Ljava/lang/Object;)Ljava/lang/Object;

    .line 39
    new-instance v0, Landroid/webkit/WebResourceResponse;

    const/4 v7, 0x0

    const/16 v8, 0x1a0

    const-string v9, "Range Not Satisfiable"

    new-instance v11, Ljava/io/ByteArrayInputStream;

    new-array v1, v5, [B

    invoke-direct {v11, v1}, Ljava/io/ByteArrayInputStream;-><init>([B)V

    move-object v5, v0

    move-object/from16 v6, p1

    invoke-direct/range {v5 .. v11}, Landroid/webkit/WebResourceResponse;-><init>(Ljava/lang/String;Ljava/lang/String;ILjava/lang/String;Ljava/util/Map;Ljava/io/InputStream;)V

    return-object v0
.end method
