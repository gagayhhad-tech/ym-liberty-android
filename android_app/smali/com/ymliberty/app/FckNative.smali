.class public final Lcom/ymliberty/app/FckNative;
.super Ljava/lang/Object;
.source "FckNative.java"


# annotations
.annotation system Ldalvik/annotation/MemberClasses;
    value = {
        Lcom/ymliberty/app/FckNative$AssetConnection;
    }
.end annotation


# static fields
.field private static final MAX_FILE:J = 0x20000000L

.field private static final PREFIX:Ljava/lang/String; = "https://fck.local/assets/"

.field private static final REQUEST:I = 0x1807

.field private static final WORKER:Ljava/util/concurrent/ExecutorService;

.field private static instance:Lcom/ymliberty/app/FckNative;


# instance fields
.field private action:Ljava/lang/String;

.field private final activity:Landroid/app/Activity;

.field private argument:Ljava/lang/String;

.field private volatile busy:Z

.field private importNames:Ljava/util/Set;
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "Ljava/util/Set<",
            "Ljava/lang/String;",
            ">;"
        }
    .end annotation
.end field

.field private importStage:Ljava/io/File;

.field private importToken:Ljava/lang/String;

.field private publishedNames:Ljava/util/Set;
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "Ljava/util/Set<",
            "Ljava/lang/String;",
            ">;"
        }
    .end annotation
.end field

.field private final web:Landroid/webkit/WebView;


# direct methods
.method static constructor <clinit>()V
    .registers 1

    .line 17
    const/4 v0, 0x2

    invoke-static {v0}, Ljava/util/concurrent/Executors;->newFixedThreadPool(I)Ljava/util/concurrent/ExecutorService;

    move-result-object v0

    sput-object v0, Lcom/ymliberty/app/FckNative;->WORKER:Ljava/util/concurrent/ExecutorService;

    return-void
.end method

.method private constructor <init>(Landroid/app/Activity;Landroid/webkit/WebView;)V
    .registers 4

    .line 28
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    .line 23
    invoke-static {}, Ljava/util/Collections;->emptySet()Ljava/util/Set;

    move-result-object v0

    iput-object v0, p0, Lcom/ymliberty/app/FckNative;->importNames:Ljava/util/Set;

    new-instance v0, Ljava/util/HashSet;

    invoke-direct {v0}, Ljava/util/HashSet;-><init>()V

    iput-object v0, p0, Lcom/ymliberty/app/FckNative;->publishedNames:Ljava/util/Set;

    .line 28
    iput-object p1, p0, Lcom/ymliberty/app/FckNative;->activity:Landroid/app/Activity;

    iput-object p2, p0, Lcom/ymliberty/app/FckNative;->web:Landroid/webkit/WebView;

    return-void
.end method

.method private static copy(Ljava/io/InputStream;Ljava/io/OutputStream;J)J
    .registers 10
    .annotation system Ldalvik/annotation/Throws;
        value = {
            Ljava/io/IOException;
        }
    .end annotation

    .line 80
    const/high16 v0, 0x10000

    new-array v0, v0, [B

    const-wide/16 v1, 0x0

    .line 81
    :goto_6
    invoke-virtual {p0, v0}, Ljava/io/InputStream;->read([B)I

    move-result v3

    const/4 v4, -0x1

    if-eq v3, v4, :cond_20

    int-to-long v4, v3

    add-long/2addr v1, v4

    cmp-long v4, v1, p2

    if-gtz v4, :cond_18

    const/4 v4, 0x0

    invoke-virtual {p1, v0, v4, v3}, Ljava/io/OutputStream;->write([BII)V

    goto :goto_6

    :cond_18
    new-instance p0, Ljava/io/IOException;

    const-string p1, "\u041f\u0440\u0435\u0432\u044b\u0448\u0435\u043d \u0434\u043e\u043f\u0443\u0441\u0442\u0438\u043c\u044b\u0439 \u0440\u0430\u0437\u043c\u0435\u0440"

    invoke-direct {p0, p1}, Ljava/io/IOException;-><init>(Ljava/lang/String;)V

    throw p0

    :cond_20
    return-wide v1
.end method

.method private copyAsset(Landroid/net/Uri;Ljava/lang/String;)Lorg/json/JSONObject;
    .registers 12
    .annotation system Ldalvik/annotation/Throws;
        value = {
            Ljava/lang/Exception;
        }
    .end annotation

    .line 84
    iget-object v0, p0, Lcom/ymliberty/app/FckNative;->activity:Landroid/app/Activity;

    invoke-virtual {v0}, Landroid/app/Activity;->getContentResolver()Landroid/content/ContentResolver;

    move-result-object v0

    invoke-virtual {v0, p1}, Landroid/content/ContentResolver;->getType(Landroid/net/Uri;)Ljava/lang/String;

    move-result-object v0

    .line 85
    if-eqz v0, :cond_132

    const-string v1, "audio"

    invoke-virtual {p2, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v2

    if-eqz v2, :cond_17

    const-string v2, "audio/"

    goto :goto_19

    :cond_17
    const-string v2, "image/"

    :goto_19
    invoke-virtual {v0, v2}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v2

    if-eqz v2, :cond_132

    .line 86
    invoke-virtual {p2, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v2

    if-eqz v2, :cond_56

    const-string v2, "flac"

    invoke-virtual {v0, v2}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v3

    if-eqz v3, :cond_2e

    goto :goto_5e

    :cond_2e
    const-string v2, "mp4"

    invoke-virtual {v0, v2}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v2

    const-string v3, "m4a"

    if-nez v2, :cond_54

    invoke-virtual {v0, v3}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v2

    if-eqz v2, :cond_3f

    goto :goto_54

    :cond_3f
    const-string v2, "ogg"

    invoke-virtual {v0, v2}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v3

    if-eqz v3, :cond_48

    goto :goto_5e

    :cond_48
    const-string v2, "wav"

    invoke-virtual {v0, v2}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v3

    if-eqz v3, :cond_51

    goto :goto_5e

    :cond_51
    const-string v2, "mp3"

    goto :goto_6a

    :cond_54
    :goto_54
    move-object v2, v3

    goto :goto_6a

    :cond_56
    const-string v2, "png"

    invoke-virtual {v0, v2}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v3

    if-eqz v3, :cond_5f

    :goto_5e
    goto :goto_6a

    :cond_5f
    const-string v2, "webp"

    invoke-virtual {v0, v2}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v3

    if-eqz v3, :cond_68

    goto :goto_5e

    :cond_68
    const-string v2, "jpg"

    .line 87
    :goto_6a
    new-instance v3, Ljava/lang/StringBuilder;

    invoke-direct {v3}, Ljava/lang/StringBuilder;-><init>()V

    invoke-static {}, Ljava/util/UUID;->randomUUID()Ljava/util/UUID;

    move-result-object v4

    invoke-virtual {v3, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/Object;)Ljava/lang/StringBuilder;

    move-result-object v3

    const-string v4, "."

    invoke-virtual {v3, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v3

    invoke-virtual {v3, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v3

    invoke-virtual {v3}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v3

    new-instance v4, Ljava/io/File;

    invoke-direct {p0}, Lcom/ymliberty/app/FckNative;->root()Ljava/io/File;

    move-result-object v5

    invoke-direct {v4, v5, v3}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    new-instance v5, Ljava/io/File;

    invoke-direct {p0}, Lcom/ymliberty/app/FckNative;->root()Ljava/io/File;

    move-result-object v6

    new-instance v7, Ljava/lang/StringBuilder;

    invoke-direct {v7}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v7, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v7

    const-string v8, ".part"

    invoke-virtual {v7, v8}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v7

    invoke-virtual {v7}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v7

    invoke-direct {v5, v6, v7}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    .line 88
    :try_start_aa
    iget-object v6, p0, Lcom/ymliberty/app/FckNative;->activity:Landroid/app/Activity;

    invoke-virtual {v6}, Landroid/app/Activity;->getContentResolver()Landroid/content/ContentResolver;

    move-result-object v6

    invoke-virtual {v6, p1}, Landroid/content/ContentResolver;->openInputStream(Landroid/net/Uri;)Ljava/io/InputStream;

    move-result-object p1
    :try_end_b4
    .catch Ljava/lang/Exception; {:try_start_aa .. :try_end_b4} :catch_12d

    :try_start_b4
    new-instance v6, Ljava/io/FileOutputStream;

    invoke-direct {v6, v5}, Ljava/io/FileOutputStream;-><init>(Ljava/io/File;)V
    :try_end_b9
    .catchall {:try_start_b4 .. :try_end_b9} :catchall_121

    :try_start_b9
    invoke-virtual {p2, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p2

    if-eqz p2, :cond_c3

    const-wide/32 v7, 0x20000000

    goto :goto_c6

    :cond_c3
    const-wide/32 v7, 0x1400000

    :goto_c6
    invoke-static {p1, v6, v7, v8}, Lcom/ymliberty/app/FckNative;->copy(Ljava/io/InputStream;Ljava/io/OutputStream;J)J
    :try_end_c9
    .catchall {:try_start_b9 .. :try_end_c9} :catchall_117

    :try_start_c9
    invoke-virtual {v6}, Ljava/io/OutputStream;->close()V
    :try_end_cc
    .catchall {:try_start_c9 .. :try_end_cc} :catchall_121

    if-eqz p1, :cond_d1

    :try_start_ce
    invoke-virtual {p1}, Ljava/io/InputStream;->close()V
    :try_end_d1
    .catch Ljava/lang/Exception; {:try_start_ce .. :try_end_d1} :catch_12d

    .line 89
    :cond_d1
    invoke-virtual {v5, v4}, Ljava/io/File;->renameTo(Ljava/io/File;)Z

    move-result p1

    if-eqz p1, :cond_10c

    .line 90
    new-instance p1, Lorg/json/JSONObject;

    invoke-direct {p1}, Lorg/json/JSONObject;-><init>()V

    new-instance p2, Ljava/lang/StringBuilder;

    invoke-direct {p2}, Ljava/lang/StringBuilder;-><init>()V

    const-string v1, "https://fck.local/assets/"

    invoke-virtual {p2, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p2

    invoke-virtual {p2, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p2

    invoke-virtual {p2}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p2

    const-string v1, "url"

    invoke-virtual {p1, v1, p2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    move-result-object p1

    const-string p2, "mime"

    invoke-virtual {p1, p2, v0}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    move-result-object p1

    const-string p2, "codec"

    invoke-virtual {p1, p2, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    move-result-object p1

    const-string p2, "size"

    invoke-virtual {v4}, Ljava/io/File;->length()J

    move-result-wide v0

    invoke-virtual {p1, p2, v0, v1}, Lorg/json/JSONObject;->put(Ljava/lang/String;J)Lorg/json/JSONObject;

    move-result-object p1

    return-object p1

    .line 89
    :cond_10c
    invoke-virtual {v5}, Ljava/io/File;->delete()Z

    new-instance p1, Ljava/io/IOException;

    const-string p2, "\u041e\u0448\u0438\u0431\u043a\u0430 \u0441\u043e\u0445\u0440\u0430\u043d\u0435\u043d\u0438\u044f"

    invoke-direct {p1, p2}, Ljava/io/IOException;-><init>(Ljava/lang/String;)V

    throw p1

    .line 88
    :catchall_117
    move-exception p2

    :try_start_118
    invoke-virtual {v6}, Ljava/io/OutputStream;->close()V
    :try_end_11b
    .catchall {:try_start_118 .. :try_end_11b} :catchall_11c

    goto :goto_120

    :catchall_11c
    move-exception v0

    :try_start_11d
    invoke-virtual {p2, v0}, Ljava/lang/Throwable;->addSuppressed(Ljava/lang/Throwable;)V

    :goto_120
    throw p2
    :try_end_121
    .catchall {:try_start_11d .. :try_end_121} :catchall_121

    :catchall_121
    move-exception p2

    if-eqz p1, :cond_12c

    :try_start_124
    invoke-virtual {p1}, Ljava/io/InputStream;->close()V
    :try_end_127
    .catchall {:try_start_124 .. :try_end_127} :catchall_128

    goto :goto_12c

    :catchall_128
    move-exception p1

    :try_start_129
    invoke-virtual {p2, p1}, Ljava/lang/Throwable;->addSuppressed(Ljava/lang/Throwable;)V

    :cond_12c
    :goto_12c
    throw p2
    :try_end_12d
    .catch Ljava/lang/Exception; {:try_start_129 .. :try_end_12d} :catch_12d

    :catch_12d
    move-exception p1

    invoke-virtual {v5}, Ljava/io/File;->delete()Z

    throw p1

    .line 85
    :cond_132
    new-instance p1, Ljava/io/IOException;

    const-string p2, "\u041d\u0435\u043f\u043e\u0434\u0434\u0435\u0440\u0436\u0438\u0432\u0430\u0435\u043c\u044b\u0439 \u0442\u0438\u043f \u0444\u0430\u0439\u043b\u0430"

    invoke-direct {p1, p2}, Ljava/io/IOException;-><init>(Ljava/lang/String;)V

    throw p1
.end method

.method private done(Lorg/json/JSONObject;)V
    .registers 4

    .line 166
    const/4 v0, 0x0

    iput-boolean v0, p0, Lcom/ymliberty/app/FckNative;->busy:Z

    iget-object v0, p0, Lcom/ymliberty/app/FckNative;->web:Landroid/webkit/WebView;

    new-instance v1, Lcom/ymliberty/app/FckNative$$ExternalSyntheticLambda1;

    invoke-direct {v1, p0, p1}, Lcom/ymliberty/app/FckNative$$ExternalSyntheticLambda1;-><init>(Lcom/ymliberty/app/FckNative;Lorg/json/JSONObject;)V

    invoke-virtual {v0, v1}, Landroid/webkit/WebView;->post(Ljava/lang/Runnable;)Z

    return-void
.end method

.method private doneError(Ljava/lang/String;)V
    .registers 4

    .line 165
    :try_start_0
    new-instance v0, Lorg/json/JSONObject;

    invoke-direct {v0}, Lorg/json/JSONObject;-><init>()V

    const-string v1, "error"

    invoke-virtual {v0, v1, p1}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    move-result-object p1

    invoke-direct {p0, p1}, Lcom/ymliberty/app/FckNative;->done(Lorg/json/JSONObject;)V
    :try_end_e
    .catch Lorg/json/JSONException; {:try_start_0 .. :try_end_e} :catch_f

    goto :goto_10

    :catch_f
    move-exception p1

    :goto_10
    return-void
.end method

.method private exportZip(Landroid/net/Uri;Lorg/json/JSONObject;)Lorg/json/JSONObject;
    .registers 12
    .annotation system Ldalvik/annotation/Throws;
        value = {
            Ljava/lang/Exception;
        }
    .end annotation

    .line 103
    new-instance v0, Lorg/json/JSONObject;

    invoke-direct {v0}, Lorg/json/JSONObject;-><init>()V

    const-string v1, "records"

    invoke-virtual {p2, v1}, Lorg/json/JSONObject;->getJSONObject(Ljava/lang/String;)Lorg/json/JSONObject;

    move-result-object v1

    invoke-static {v1}, Lcom/ymliberty/app/FckNative;->refs(Ljava/lang/Object;)Ljava/util/Set;

    move-result-object v1

    .line 104
    invoke-interface {v1}, Ljava/util/Set;->iterator()Ljava/util/Iterator;

    move-result-object v2

    :goto_13
    invoke-interface {v2}, Ljava/util/Iterator;->hasNext()Z

    move-result v3

    if-eqz v3, :cond_53

    invoke-interface {v2}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v3

    check-cast v3, Ljava/lang/String;

    new-instance v4, Ljava/io/File;

    invoke-direct {p0}, Lcom/ymliberty/app/FckNative;->root()Ljava/io/File;

    move-result-object v5

    invoke-direct {v4, v5, v3}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    invoke-virtual {v4}, Ljava/io/File;->isFile()Z

    move-result v5

    if-eqz v5, :cond_4b

    new-instance v5, Lorg/json/JSONObject;

    invoke-direct {v5}, Lorg/json/JSONObject;-><init>()V

    const-string v6, "sha256"

    invoke-static {v4}, Lcom/ymliberty/app/FckNative;->hash(Ljava/io/File;)Ljava/lang/String;

    move-result-object v7

    invoke-virtual {v5, v6, v7}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    move-result-object v5

    const-string v6, "size"

    invoke-virtual {v4}, Ljava/io/File;->length()J

    move-result-wide v7

    invoke-virtual {v5, v6, v7, v8}, Lorg/json/JSONObject;->put(Ljava/lang/String;J)Lorg/json/JSONObject;

    move-result-object v4

    invoke-virtual {v0, v3, v4}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    goto :goto_13

    :cond_4b
    new-instance p1, Ljava/io/IOException;

    const-string p2, "\u041e\u0442\u0441\u0443\u0442\u0441\u0442\u0432\u0443\u0435\u0442 \u0441\u0432\u044f\u0437\u0430\u043d\u043d\u044b\u0439 \u0444\u0430\u0439\u043b"

    invoke-direct {p1, p2}, Ljava/io/IOException;-><init>(Ljava/lang/String;)V

    throw p1

    .line 105
    :cond_53
    const-string v2, "assets"

    invoke-virtual {p2, v2, v0}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 106
    new-instance v0, Ljava/util/zip/ZipOutputStream;

    iget-object v2, p0, Lcom/ymliberty/app/FckNative;->activity:Landroid/app/Activity;

    invoke-virtual {v2}, Landroid/app/Activity;->getContentResolver()Landroid/content/ContentResolver;

    move-result-object v2

    const-string v3, "wt"

    invoke-virtual {v2, p1, v3}, Landroid/content/ContentResolver;->openOutputStream(Landroid/net/Uri;Ljava/lang/String;)Ljava/io/OutputStream;

    move-result-object p1

    invoke-direct {v0, p1}, Ljava/util/zip/ZipOutputStream;-><init>(Ljava/io/OutputStream;)V

    .line 107
    :try_start_69
    new-instance p1, Ljava/util/zip/ZipEntry;

    const-string v2, "manifest.json"

    invoke-direct {p1, v2}, Ljava/util/zip/ZipEntry;-><init>(Ljava/lang/String;)V

    invoke-virtual {v0, p1}, Ljava/util/zip/ZipOutputStream;->putNextEntry(Ljava/util/zip/ZipEntry;)V

    invoke-virtual {p2}, Lorg/json/JSONObject;->toString()Ljava/lang/String;

    move-result-object p1

    const-string p2, "UTF-8"

    invoke-virtual {p1, p2}, Ljava/lang/String;->getBytes(Ljava/lang/String;)[B

    move-result-object p1

    invoke-virtual {v0, p1}, Ljava/util/zip/ZipOutputStream;->write([B)V

    invoke-virtual {v0}, Ljava/util/zip/ZipOutputStream;->closeEntry()V

    .line 108
    invoke-interface {v1}, Ljava/util/Set;->iterator()Ljava/util/Iterator;

    move-result-object p1

    :goto_87
    invoke-interface {p1}, Ljava/util/Iterator;->hasNext()Z

    move-result p2

    if-eqz p2, :cond_d3

    invoke-interface {p1}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object p2

    check-cast p2, Ljava/lang/String;

    new-instance v1, Ljava/util/zip/ZipEntry;

    new-instance v2, Ljava/lang/StringBuilder;

    invoke-direct {v2}, Ljava/lang/StringBuilder;-><init>()V

    const-string v3, "assets/"

    invoke-virtual {v2, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v2

    invoke-virtual {v2, p2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v2

    invoke-virtual {v2}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v2

    invoke-direct {v1, v2}, Ljava/util/zip/ZipEntry;-><init>(Ljava/lang/String;)V

    invoke-virtual {v0, v1}, Ljava/util/zip/ZipOutputStream;->putNextEntry(Ljava/util/zip/ZipEntry;)V

    new-instance v1, Ljava/io/FileInputStream;

    new-instance v2, Ljava/io/File;

    invoke-direct {p0}, Lcom/ymliberty/app/FckNative;->root()Ljava/io/File;

    move-result-object v3

    invoke-direct {v2, v3, p2}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    invoke-direct {v1, v2}, Ljava/io/FileInputStream;-><init>(Ljava/io/File;)V
    :try_end_bc
    .catchall {:try_start_69 .. :try_end_bc} :catchall_e3

    const-wide/32 v2, 0x20000000

    :try_start_bf
    invoke-static {v1, v0, v2, v3}, Lcom/ymliberty/app/FckNative;->copy(Ljava/io/InputStream;Ljava/io/OutputStream;J)J
    :try_end_c2
    .catchall {:try_start_bf .. :try_end_c2} :catchall_c9

    :try_start_c2
    invoke-virtual {v1}, Ljava/io/InputStream;->close()V

    invoke-virtual {v0}, Ljava/util/zip/ZipOutputStream;->closeEntry()V
    :try_end_c8
    .catchall {:try_start_c2 .. :try_end_c8} :catchall_e3

    goto :goto_87

    :catchall_c9
    move-exception p1

    :try_start_ca
    invoke-virtual {v1}, Ljava/io/InputStream;->close()V
    :try_end_cd
    .catchall {:try_start_ca .. :try_end_cd} :catchall_ce

    goto :goto_d2

    :catchall_ce
    move-exception p2

    :try_start_cf
    invoke-virtual {p1, p2}, Ljava/lang/Throwable;->addSuppressed(Ljava/lang/Throwable;)V

    :goto_d2
    throw p1
    :try_end_d3
    .catchall {:try_start_cf .. :try_end_d3} :catchall_e3

    .line 109
    :cond_d3
    invoke-virtual {v0}, Ljava/util/zip/ZipOutputStream;->close()V

    .line 110
    new-instance p1, Lorg/json/JSONObject;

    invoke-direct {p1}, Lorg/json/JSONObject;-><init>()V

    const-string p2, "success"

    const/4 v0, 0x1

    invoke-virtual {p1, p2, v0}, Lorg/json/JSONObject;->put(Ljava/lang/String;Z)Lorg/json/JSONObject;

    move-result-object p1

    return-object p1

    .line 106
    :catchall_e3
    move-exception p1

    :try_start_e4
    invoke-virtual {v0}, Ljava/util/zip/ZipOutputStream;->close()V
    :try_end_e7
    .catchall {:try_start_e4 .. :try_end_e7} :catchall_e8

    goto :goto_ec

    :catchall_e8
    move-exception p2

    invoke-virtual {p1, p2}, Ljava/lang/Throwable;->addSuppressed(Ljava/lang/Throwable;)V

    :goto_ec
    throw p1
.end method

.method private static getLyricsResource(Ljava/lang/String;)Ljava/lang/String;
    .registers 7
    .annotation system Ldalvik/annotation/Throws;
        value = {
            Ljava/lang/Exception;
        }
    .end annotation

    .line 71
    new-instance v0, Ljava/net/URL;

    invoke-direct {v0, p0}, Ljava/net/URL;-><init>(Ljava/lang/String;)V

    .line 72
    const/4 p0, 0x0

    move v1, p0

    :goto_7
    const/4 v2, 0x4

    if-ge v1, v2, :cond_f3

    .line 73
    invoke-virtual {v0}, Ljava/net/URL;->getHost()Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v0}, Ljava/net/URL;->getPath()Ljava/lang/String;

    move-result-object v3

    .line 74
    invoke-virtual {v0}, Ljava/net/URL;->getProtocol()Ljava/lang/String;

    move-result-object v4

    const-string v5, "https"

    invoke-virtual {v4, v5}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v4

    if-eqz v4, :cond_eb

    invoke-virtual {v0}, Ljava/net/URL;->getUserInfo()Ljava/lang/String;

    move-result-object v4

    if-nez v4, :cond_eb

    invoke-virtual {v0}, Ljava/net/URL;->getPort()I

    move-result v4

    const/4 v5, -0x1

    if-eq v4, v5, :cond_33

    invoke-virtual {v0}, Ljava/net/URL;->getPort()I

    move-result v4

    const/16 v5, 0x1bb

    if-ne v4, v5, :cond_eb

    :cond_33
    const-string v4, "lrclib.net"

    invoke-virtual {v2, v4}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v4

    if-eqz v4, :cond_43

    const-string v4, "/api/search"

    invoke-virtual {v3, v4}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v4

    if-nez v4, :cond_5b

    :cond_43
    const-string v4, "genius.com"

    invoke-virtual {v2, v4}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v2

    if-eqz v2, :cond_eb

    const-string v2, "/api/search/song"

    invoke-virtual {v3, v2}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v2

    if-nez v2, :cond_5b

    const-string v2, "-lyrics"

    invoke-virtual {v3, v2}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z

    move-result v2

    if-eqz v2, :cond_eb

    .line 75
    :cond_5b
    invoke-virtual {v0}, Ljava/net/URL;->openConnection()Ljava/net/URLConnection;

    move-result-object v2

    check-cast v2, Ljava/net/HttpURLConnection;

    invoke-virtual {v2, p0}, Ljava/net/HttpURLConnection;->setInstanceFollowRedirects(Z)V

    const/16 v3, 0x2710

    invoke-virtual {v2, v3}, Ljava/net/HttpURLConnection;->setConnectTimeout(I)V

    invoke-virtual {v2, v3}, Ljava/net/HttpURLConnection;->setReadTimeout(I)V

    const-string v3, "User-Agent"

    const-string v4, "YM-Liberty/2.0"

    invoke-virtual {v2, v3, v4}, Ljava/net/HttpURLConnection;->setRequestProperty(Ljava/lang/String;Ljava/lang/String;)V

    .line 76
    :try_start_73
    invoke-virtual {v2}, Ljava/net/HttpURLConnection;->getResponseCode()I

    move-result v3

    const/16 v4, 0x12c

    if-lt v3, v4, :cond_92

    const/16 v4, 0x190

    if-ge v3, v4, :cond_92

    new-instance v3, Ljava/net/URL;

    const-string v4, "Location"

    invoke-virtual {v2, v4}, Ljava/net/HttpURLConnection;->getHeaderField(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v4

    invoke-direct {v3, v0, v4}, Ljava/net/URL;-><init>(Ljava/net/URL;Ljava/lang/String;)V
    :try_end_8a
    .catchall {:try_start_73 .. :try_end_8a} :catchall_e6

    invoke-virtual {v2}, Ljava/net/HttpURLConnection;->disconnect()V

    .line 72
    add-int/lit8 v1, v1, 0x1

    move-object v0, v3

    goto/16 :goto_7

    .line 76
    :cond_92
    const/16 p0, 0xc8

    if-ne v3, p0, :cond_cd

    :try_start_96
    invoke-virtual {v2}, Ljava/net/HttpURLConnection;->getInputStream()Ljava/io/InputStream;

    move-result-object p0
    :try_end_9a
    .catchall {:try_start_96 .. :try_end_9a} :catchall_e6

    :try_start_9a
    new-instance v0, Ljava/io/ByteArrayOutputStream;

    invoke-direct {v0}, Ljava/io/ByteArrayOutputStream;-><init>()V
    :try_end_9f
    .catchall {:try_start_9a .. :try_end_9f} :catchall_c1

    const-wide/32 v3, 0x800000

    :try_start_a2
    invoke-static {p0, v0, v3, v4}, Lcom/ymliberty/app/FckNative;->copy(Ljava/io/InputStream;Ljava/io/OutputStream;J)J

    const-string v1, "UTF-8"

    invoke-virtual {v0, v1}, Ljava/io/ByteArrayOutputStream;->toString(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1
    :try_end_ab
    .catchall {:try_start_a2 .. :try_end_ab} :catchall_b7

    :try_start_ab
    invoke-virtual {v0}, Ljava/io/ByteArrayOutputStream;->close()V
    :try_end_ae
    .catchall {:try_start_ab .. :try_end_ae} :catchall_c1

    if-eqz p0, :cond_b3

    :try_start_b0
    invoke-virtual {p0}, Ljava/io/InputStream;->close()V
    :try_end_b3
    .catchall {:try_start_b0 .. :try_end_b3} :catchall_e6

    :cond_b3
    invoke-virtual {v2}, Ljava/net/HttpURLConnection;->disconnect()V

    return-object v1

    :catchall_b7
    move-exception v1

    :try_start_b8
    invoke-virtual {v0}, Ljava/io/ByteArrayOutputStream;->close()V
    :try_end_bb
    .catchall {:try_start_b8 .. :try_end_bb} :catchall_bc

    goto :goto_c0

    :catchall_bc
    move-exception v0

    :try_start_bd
    invoke-virtual {v1, v0}, Ljava/lang/Throwable;->addSuppressed(Ljava/lang/Throwable;)V

    :goto_c0
    throw v1
    :try_end_c1
    .catchall {:try_start_bd .. :try_end_c1} :catchall_c1

    :catchall_c1
    move-exception v0

    if-eqz p0, :cond_cc

    :try_start_c4
    invoke-virtual {p0}, Ljava/io/InputStream;->close()V
    :try_end_c7
    .catchall {:try_start_c4 .. :try_end_c7} :catchall_c8

    goto :goto_cc

    :catchall_c8
    move-exception p0

    :try_start_c9
    invoke-virtual {v0, p0}, Ljava/lang/Throwable;->addSuppressed(Ljava/lang/Throwable;)V

    :cond_cc
    :goto_cc
    throw v0

    :cond_cd
    new-instance p0, Ljava/io/IOException;

    new-instance v0, Ljava/lang/StringBuilder;

    invoke-direct {v0}, Ljava/lang/StringBuilder;-><init>()V

    const-string v1, "HTTP "

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0, v3}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    invoke-direct {p0, v0}, Ljava/io/IOException;-><init>(Ljava/lang/String;)V

    throw p0
    :try_end_e6
    .catchall {:try_start_c9 .. :try_end_e6} :catchall_e6

    :catchall_e6
    move-exception p0

    invoke-virtual {v2}, Ljava/net/HttpURLConnection;->disconnect()V

    throw p0

    .line 74
    :cond_eb
    new-instance p0, Ljava/io/IOException;

    const-string v0, "\u041d\u0435\u0434\u043e\u043f\u0443\u0441\u0442\u0438\u043c\u044b\u0439 \u0438\u0441\u0442\u043e\u0447\u043d\u0438\u043a"

    invoke-direct {p0, v0}, Ljava/io/IOException;-><init>(Ljava/lang/String;)V

    throw p0

    .line 77
    :cond_f3
    new-instance p0, Ljava/io/IOException;

    const-string v0, "\u0421\u043b\u0438\u0448\u043a\u043e\u043c \u043c\u043d\u043e\u0433\u043e \u043f\u0435\u0440\u0435\u043d\u0430\u043f\u0440\u0430\u0432\u043b\u0435\u043d\u0438\u0439"

    invoke-direct {p0, v0}, Ljava/io/IOException;-><init>(Ljava/lang/String;)V

    throw p0
.end method

.method private static hash(Ljava/io/File;)Ljava/lang/String;
    .registers 7
    .annotation system Ldalvik/annotation/Throws;
        value = {
            Ljava/lang/Exception;
        }
    .end annotation

    .line 93
    const-string v0, "SHA-256"

    invoke-static {v0}, Ljava/security/MessageDigest;->getInstance(Ljava/lang/String;)Ljava/security/MessageDigest;

    move-result-object v0

    new-instance v1, Ljava/io/FileInputStream;

    invoke-direct {v1, p0}, Ljava/io/FileInputStream;-><init>(Ljava/io/File;)V

    const/high16 p0, 0x10000

    :try_start_d
    new-array p0, p0, [B

    :goto_f
    invoke-virtual {v1, p0}, Ljava/io/InputStream;->read([B)I

    move-result v2

    const/4 v3, -0x1

    const/4 v4, 0x0

    if-eq v2, v3, :cond_1b

    invoke-virtual {v0, p0, v4, v2}, Ljava/security/MessageDigest;->update([BII)V
    :try_end_1a
    .catchall {:try_start_d .. :try_end_1a} :catchall_49

    goto :goto_f

    :cond_1b
    invoke-virtual {v1}, Ljava/io/InputStream;->close()V

    new-instance p0, Ljava/lang/StringBuilder;

    invoke-direct {p0}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v0}, Ljava/security/MessageDigest;->digest()[B

    move-result-object v0

    array-length v1, v0

    :goto_28
    if-ge v4, v1, :cond_44

    aget-byte v2, v0, v4

    sget-object v3, Ljava/util/Locale;->ROOT:Ljava/util/Locale;

    and-int/lit16 v2, v2, 0xff

    invoke-static {v2}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object v2

    filled-new-array {v2}, [Ljava/lang/Object;

    move-result-object v2

    const-string v5, "%02x"

    invoke-static {v3, v5, v2}, Ljava/lang/String;->format(Ljava/util/Locale;Ljava/lang/String;[Ljava/lang/Object;)Ljava/lang/String;

    move-result-object v2

    invoke-virtual {p0, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    add-int/lit8 v4, v4, 0x1

    goto :goto_28

    :cond_44
    invoke-virtual {p0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p0

    return-object p0

    :catchall_49
    move-exception p0

    :try_start_4a
    invoke-virtual {v1}, Ljava/io/InputStream;->close()V
    :try_end_4d
    .catchall {:try_start_4a .. :try_end_4d} :catchall_4e

    goto :goto_52

    :catchall_4e
    move-exception v0

    invoke-virtual {p0, v0}, Ljava/lang/Throwable;->addSuppressed(Ljava/lang/Throwable;)V

    :goto_52
    throw p0
.end method

.method private importZip(Landroid/net/Uri;)Lorg/json/JSONObject;
    .registers 15
    .annotation system Ldalvik/annotation/Throws;
        value = {
            Ljava/lang/Exception;
        }
    .end annotation

    .line 113
    new-instance v0, Ljava/io/File;

    iget-object v1, p0, Lcom/ymliberty/app/FckNative;->activity:Landroid/app/Activity;

    invoke-virtual {v1}, Landroid/app/Activity;->getCacheDir()Ljava/io/File;

    move-result-object v1

    new-instance v2, Ljava/lang/StringBuilder;

    invoke-direct {v2}, Ljava/lang/StringBuilder;-><init>()V

    const-string v3, "fck-import-"

    invoke-virtual {v2, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v2

    invoke-static {}, Ljava/util/UUID;->randomUUID()Ljava/util/UUID;

    move-result-object v3

    invoke-virtual {v2, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/Object;)Ljava/lang/StringBuilder;

    move-result-object v2

    invoke-virtual {v2}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v2

    invoke-direct {v0, v1, v2}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    invoke-virtual {v0}, Ljava/io/File;->mkdirs()Z

    .line 114
    new-instance v1, Ljava/util/HashSet;

    invoke-direct {v1}, Ljava/util/HashSet;-><init>()V

    .line 116
    const/4 v2, 0x0

    :try_start_2b
    new-instance v3, Ljava/util/zip/ZipInputStream;

    iget-object v4, p0, Lcom/ymliberty/app/FckNative;->activity:Landroid/app/Activity;

    invoke-virtual {v4}, Landroid/app/Activity;->getContentResolver()Landroid/content/ContentResolver;

    move-result-object v4

    invoke-virtual {v4, p1}, Landroid/content/ContentResolver;->openInputStream(Landroid/net/Uri;)Ljava/io/InputStream;

    move-result-object p1

    invoke-direct {v3, p1}, Ljava/util/zip/ZipInputStream;-><init>(Ljava/io/InputStream;)V
    :try_end_3a
    .catchall {:try_start_2b .. :try_end_3a} :catchall_1ca

    const/4 p1, 0x0

    const-wide/16 v4, 0x0

    :goto_3d
    :try_start_3d
    invoke-virtual {v3}, Ljava/util/zip/ZipInputStream;->getNextEntry()Ljava/util/zip/ZipEntry;

    move-result-object v6

    if-eqz v6, :cond_c6

    invoke-virtual {v6}, Ljava/util/zip/ZipEntry;->getName()Ljava/lang/String;

    move-result-object v6

    .line 117
    invoke-interface {v1}, Ljava/util/Set;->size()I

    move-result v7

    const/16 v8, 0x2710

    if-gt v7, v8, :cond_be

    invoke-interface {v1, v6}, Ljava/util/Set;->add(Ljava/lang/Object;)Z

    move-result v7

    if-eqz v7, :cond_be

    const-string v7, "manifest.json"

    invoke-virtual {v6, v7}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v7

    if-nez v7, :cond_65

    const-string v7, "assets/[a-f0-9-]+\\.[a-z0-9]+"

    invoke-virtual {v6, v7}, Ljava/lang/String;->matches(Ljava/lang/String;)Z

    move-result v7

    if-eqz v7, :cond_be

    .line 118
    :cond_65
    const-string v7, "manifest.json"

    invoke-virtual {v6, v7}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v7

    if-eqz v7, :cond_87

    new-instance p1, Ljava/io/ByteArrayOutputStream;

    invoke-direct {p1}, Ljava/io/ByteArrayOutputStream;-><init>()V

    const-wide/32 v6, 0x1000000

    invoke-static {v3, p1, v6, v7}, Lcom/ymliberty/app/FckNative;->copy(Ljava/io/InputStream;Ljava/io/OutputStream;J)J

    move-result-wide v6

    add-long/2addr v4, v6

    new-instance v6, Lorg/json/JSONObject;

    const-string v7, "UTF-8"

    invoke-virtual {p1, v7}, Ljava/io/ByteArrayOutputStream;->toString(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p1

    invoke-direct {v6, p1}, Lorg/json/JSONObject;-><init>(Ljava/lang/String;)V

    move-object p1, v6

    goto :goto_a1

    .line 119
    :cond_87
    new-instance v7, Ljava/io/FileOutputStream;

    new-instance v8, Ljava/io/File;

    const/4 v9, 0x7

    invoke-virtual {v6, v9}, Ljava/lang/String;->substring(I)Ljava/lang/String;

    move-result-object v6

    invoke-direct {v8, v0, v6}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    invoke-direct {v7, v8}, Ljava/io/FileOutputStream;-><init>(Ljava/io/File;)V
    :try_end_96
    .catchall {:try_start_3d .. :try_end_96} :catchall_1c0

    const-wide/32 v8, 0x20000000

    :try_start_99
    invoke-static {v3, v7, v8, v9}, Lcom/ymliberty/app/FckNative;->copy(Ljava/io/InputStream;Ljava/io/OutputStream;J)J

    move-result-wide v8
    :try_end_9d
    .catchall {:try_start_99 .. :try_end_9d} :catchall_b4

    add-long/2addr v4, v8

    :try_start_9e
    invoke-virtual {v7}, Ljava/io/OutputStream;->close()V

    .line 120
    :goto_a1
    const-wide/32 v6, 0x40000000

    cmp-long v6, v4, v6

    if-gtz v6, :cond_ac

    invoke-virtual {v3}, Ljava/util/zip/ZipInputStream;->closeEntry()V

    .line 121
    goto :goto_3d

    .line 120
    :cond_ac
    new-instance p1, Ljava/io/IOException;

    const-string v1, "\u041f\u0440\u0435\u0432\u044b\u0448\u0435\u043d \u0440\u0430\u0437\u043c\u0435\u0440 \u0430\u0440\u0445\u0438\u0432\u0430"

    invoke-direct {p1, v1}, Ljava/io/IOException;-><init>(Ljava/lang/String;)V

    throw p1
    :try_end_b4
    .catchall {:try_start_9e .. :try_end_b4} :catchall_1c0

    .line 119
    :catchall_b4
    move-exception p1

    :try_start_b5
    invoke-virtual {v7}, Ljava/io/OutputStream;->close()V
    :try_end_b8
    .catchall {:try_start_b5 .. :try_end_b8} :catchall_b9

    goto :goto_bd

    :catchall_b9
    move-exception v1

    :try_start_ba
    invoke-virtual {p1, v1}, Ljava/lang/Throwable;->addSuppressed(Ljava/lang/Throwable;)V

    :goto_bd
    throw p1

    .line 117
    :cond_be
    new-instance p1, Ljava/io/IOException;

    const-string v1, "\u041d\u0435\u043a\u043e\u0440\u0440\u0435\u043a\u0442\u043d\u0430\u044f \u0441\u0442\u0440\u0443\u043a\u0442\u0443\u0440\u0430 ZIP"

    invoke-direct {p1, v1}, Ljava/io/IOException;-><init>(Ljava/lang/String;)V

    throw p1
    :try_end_c6
    .catchall {:try_start_ba .. :try_end_c6} :catchall_1c0

    .line 121
    :cond_c6
    :try_start_c6
    invoke-virtual {v3}, Ljava/util/zip/ZipInputStream;->close()V

    .line 122
    if-eqz p1, :cond_1b8

    const-string v3, "format"

    invoke-virtual {p1, v3}, Lorg/json/JSONObject;->optString(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v3

    const-string v4, "ym-liberty-fckcensor"

    invoke-virtual {v3, v4}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v3

    if-eqz v3, :cond_1b8

    const-string v3, "version"

    invoke-virtual {p1, v3}, Lorg/json/JSONObject;->optInt(Ljava/lang/String;)I

    move-result v3

    const/4 v4, 0x1

    if-ne v3, v4, :cond_1b8

    .line 123
    const-string v3, "assets"

    invoke-virtual {p1, v3}, Lorg/json/JSONObject;->getJSONObject(Ljava/lang/String;)Lorg/json/JSONObject;

    move-result-object v3

    const-string v5, "records"

    invoke-virtual {p1, v5}, Lorg/json/JSONObject;->getJSONObject(Ljava/lang/String;)Lorg/json/JSONObject;

    move-result-object v5

    invoke-static {v5}, Lcom/ymliberty/app/FckNative;->refs(Ljava/lang/Object;)Ljava/util/Set;

    move-result-object v5

    .line 124
    invoke-virtual {v3}, Lorg/json/JSONObject;->length()I

    move-result v6

    invoke-interface {v5}, Ljava/util/Set;->size()I

    move-result v7

    if-ne v6, v7, :cond_1b0

    invoke-interface {v1}, Ljava/util/Set;->size()I

    move-result v1

    invoke-interface {v5}, Ljava/util/Set;->size()I

    move-result v6

    add-int/2addr v6, v4

    if-ne v1, v6, :cond_1b0

    .line 125
    invoke-interface {v5}, Ljava/util/Set;->iterator()Ljava/util/Iterator;

    move-result-object v1

    :cond_10b
    :goto_10b
    invoke-interface {v1}, Ljava/util/Iterator;->hasNext()Z

    move-result v6

    if-eqz v6, :cond_172

    invoke-interface {v1}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v6

    check-cast v6, Ljava/lang/String;

    new-instance v7, Ljava/io/File;

    invoke-direct {v7, v0, v6}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    invoke-virtual {v3, v6}, Lorg/json/JSONObject;->getJSONObject(Ljava/lang/String;)Lorg/json/JSONObject;

    move-result-object v8

    invoke-virtual {v7}, Ljava/io/File;->isFile()Z

    move-result v9

    if-eqz v9, :cond_16a

    invoke-virtual {v7}, Ljava/io/File;->length()J

    move-result-wide v9

    const-string v11, "size"

    invoke-virtual {v8, v11}, Lorg/json/JSONObject;->getLong(Ljava/lang/String;)J

    move-result-wide v11

    cmp-long v9, v9, v11

    if-nez v9, :cond_16a

    invoke-static {v7}, Lcom/ymliberty/app/FckNative;->hash(Ljava/io/File;)Ljava/lang/String;

    move-result-object v9

    const-string v10, "sha256"

    invoke-virtual {v8, v10}, Lorg/json/JSONObject;->getString(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v8

    invoke-virtual {v9, v8}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v8

    if-eqz v8, :cond_16a

    new-instance v8, Ljava/io/File;

    invoke-direct {p0}, Lcom/ymliberty/app/FckNative;->root()Ljava/io/File;

    move-result-object v9

    invoke-direct {v8, v9, v6}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    invoke-virtual {v8}, Ljava/io/File;->exists()Z

    move-result v6

    if-eqz v6, :cond_10b

    invoke-static {v8}, Lcom/ymliberty/app/FckNative;->hash(Ljava/io/File;)Ljava/lang/String;

    move-result-object v6

    invoke-static {v7}, Lcom/ymliberty/app/FckNative;->hash(Ljava/io/File;)Ljava/lang/String;

    move-result-object v7

    invoke-virtual {v6, v7}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v6

    if-eqz v6, :cond_162

    goto :goto_10b

    :cond_162
    new-instance p1, Ljava/io/IOException;

    const-string v1, "\u041a\u043e\u043d\u0444\u043b\u0438\u043a\u0442 \u0441\u043e\u0434\u0435\u0440\u0436\u0438\u043c\u043e\u0433\u043e \u0444\u0430\u0439\u043b\u0430"

    invoke-direct {p1, v1}, Ljava/io/IOException;-><init>(Ljava/lang/String;)V

    :goto_169
    throw p1

    :cond_16a
    new-instance p1, Ljava/io/IOException;

    const-string v1, "\u041d\u0430\u0440\u0443\u0448\u0435\u043d\u0430 \u0446\u0435\u043b\u043e\u0441\u0442\u043d\u043e\u0441\u0442\u044c \u0444\u0430\u0439\u043b\u0430"

    invoke-direct {p1, v1}, Ljava/io/IOException;-><init>(Ljava/lang/String;)V

    goto :goto_169

    .line 126
    :cond_172
    monitor-enter p0
    :try_end_173
    .catchall {:try_start_c6 .. :try_end_173} :catchall_1ca

    .line 127
    :try_start_173
    iget-object v1, p0, Lcom/ymliberty/app/FckNative;->importToken:Ljava/lang/String;

    if-nez v1, :cond_1a5

    .line 128
    iput-object v0, p0, Lcom/ymliberty/app/FckNative;->importStage:Ljava/io/File;

    iput-object v5, p0, Lcom/ymliberty/app/FckNative;->importNames:Ljava/util/Set;

    new-instance v1, Ljava/util/HashSet;

    invoke-direct {v1}, Ljava/util/HashSet;-><init>()V

    iput-object v1, p0, Lcom/ymliberty/app/FckNative;->publishedNames:Ljava/util/Set;

    invoke-static {}, Ljava/util/UUID;->randomUUID()Ljava/util/UUID;

    move-result-object v1

    invoke-virtual {v1}, Ljava/util/UUID;->toString()Ljava/lang/String;

    move-result-object v1

    iput-object v1, p0, Lcom/ymliberty/app/FckNative;->importToken:Ljava/lang/String;
    :try_end_18c
    .catchall {:try_start_173 .. :try_end_18c} :catchall_1ad

    .line 129
    :try_start_18c
    new-instance v1, Lorg/json/JSONObject;

    invoke-direct {v1}, Lorg/json/JSONObject;-><init>()V

    const-string v2, "manifest"

    invoke-virtual {v1, v2, p1}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    move-result-object p1

    const-string v1, "importToken"

    iget-object v2, p0, Lcom/ymliberty/app/FckNative;->importToken:Ljava/lang/String;

    invoke-virtual {p1, v1, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    move-result-object p1

    monitor-exit p0
    :try_end_1a0
    .catchall {:try_start_18c .. :try_end_1a0} :catchall_1a2

    .line 131
    nop

    .line 129
    return-object p1

    .line 130
    :catchall_1a2
    move-exception p1

    move v2, v4

    goto :goto_1ae

    .line 127
    :cond_1a5
    :try_start_1a5
    new-instance p1, Ljava/io/IOException;

    const-string v1, "\u041f\u0440\u0435\u0434\u044b\u0434\u0443\u0449\u0438\u0439 \u0438\u043c\u043f\u043e\u0440\u0442 \u043d\u0435 \u0437\u0430\u0432\u0435\u0440\u0448\u0451\u043d"

    invoke-direct {p1, v1}, Ljava/io/IOException;-><init>(Ljava/lang/String;)V

    throw p1

    .line 130
    :catchall_1ad
    move-exception p1

    :goto_1ae
    monitor-exit p0
    :try_end_1af
    .catchall {:try_start_1a5 .. :try_end_1af} :catchall_1ad

    :try_start_1af
    throw p1

    .line 124
    :cond_1b0
    new-instance p1, Ljava/io/IOException;

    const-string v1, "\u041d\u0435\u0441\u043e\u0433\u043b\u0430\u0441\u043e\u0432\u0430\u043d\u043d\u044b\u0435 \u0441\u0441\u044b\u043b\u043a\u0438"

    invoke-direct {p1, v1}, Ljava/io/IOException;-><init>(Ljava/lang/String;)V

    throw p1

    .line 122
    :cond_1b8
    new-instance p1, Ljava/io/IOException;

    const-string v1, "\u041d\u0435\u0438\u0437\u0432\u0435\u0441\u0442\u043d\u044b\u0439 \u0444\u043e\u0440\u043c\u0430\u0442"

    invoke-direct {p1, v1}, Ljava/io/IOException;-><init>(Ljava/lang/String;)V

    throw p1
    :try_end_1c0
    .catchall {:try_start_1af .. :try_end_1c0} :catchall_1ca

    .line 116
    :catchall_1c0
    move-exception p1

    :try_start_1c1
    invoke-virtual {v3}, Ljava/util/zip/ZipInputStream;->close()V
    :try_end_1c4
    .catchall {:try_start_1c1 .. :try_end_1c4} :catchall_1c5

    goto :goto_1c9

    :catchall_1c5
    move-exception v1

    :try_start_1c6
    invoke-virtual {p1, v1}, Ljava/lang/Throwable;->addSuppressed(Ljava/lang/Throwable;)V

    :goto_1c9
    throw p1
    :try_end_1ca
    .catchall {:try_start_1c6 .. :try_end_1ca} :catchall_1ca

    .line 131
    :catchall_1ca
    move-exception p1

    if-nez v2, :cond_1d0

    invoke-static {v0}, Lcom/ymliberty/app/FckNative;->removeStage(Ljava/io/File;)V

    :cond_1d0
    throw p1
.end method

.method public static install(Landroid/app/Activity;Landroid/webkit/WebView;)V
    .registers 3

    .line 30
    new-instance v0, Lcom/ymliberty/app/FckNative;

    invoke-direct {v0, p0, p1}, Lcom/ymliberty/app/FckNative;-><init>(Landroid/app/Activity;Landroid/webkit/WebView;)V

    sput-object v0, Lcom/ymliberty/app/FckNative;->instance:Lcom/ymliberty/app/FckNative;

    const-string p0, "FckNative"

    invoke-virtual {p1, v0, p0}, Landroid/webkit/WebView;->addJavascriptInterface(Ljava/lang/Object;Ljava/lang/String;)V

    .line 31
    return-void
.end method

.method static synthetic lambda$result$3(Lcom/ymliberty/app/FckNative;Landroid/net/Uri;)V
    .registers 4

    .line 54
    :try_start_0
    iget-object v0, p0, Lcom/ymliberty/app/FckNative;->action:Ljava/lang/String;

    const-string v1, "export"

    invoke-virtual {v0, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-eqz v0, :cond_16

    new-instance v0, Lorg/json/JSONObject;

    iget-object v1, p0, Lcom/ymliberty/app/FckNative;->argument:Ljava/lang/String;

    invoke-direct {v0, v1}, Lorg/json/JSONObject;-><init>(Ljava/lang/String;)V

    invoke-direct {p0, p1, v0}, Lcom/ymliberty/app/FckNative;->exportZip(Landroid/net/Uri;Lorg/json/JSONObject;)Lorg/json/JSONObject;

    move-result-object p1

    goto :goto_2b

    .line 55
    :cond_16
    iget-object v0, p0, Lcom/ymliberty/app/FckNative;->action:Ljava/lang/String;

    const-string v1, "import"

    invoke-virtual {v0, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-eqz v0, :cond_25

    invoke-direct {p0, p1}, Lcom/ymliberty/app/FckNative;->importZip(Landroid/net/Uri;)Lorg/json/JSONObject;

    move-result-object p1

    goto :goto_2b

    .line 56
    :cond_25
    iget-object v0, p0, Lcom/ymliberty/app/FckNative;->argument:Ljava/lang/String;

    invoke-direct {p0, p1, v0}, Lcom/ymliberty/app/FckNative;->copyAsset(Landroid/net/Uri;Ljava/lang/String;)Lorg/json/JSONObject;

    move-result-object p1

    .line 57
    :goto_2b
    invoke-direct {p0, p1}, Lcom/ymliberty/app/FckNative;->done(Lorg/json/JSONObject;)V
    :try_end_2e
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_2e} :catch_2f

    .line 58
    goto :goto_4a

    :catch_2f
    move-exception p1

    new-instance v0, Ljava/lang/StringBuilder;

    invoke-direct {v0}, Ljava/lang/StringBuilder;-><init>()V

    const-string v1, "\u041d\u0435 \u0443\u0434\u0430\u043b\u043e\u0441\u044c \u043e\u0431\u0440\u0430\u0431\u043e\u0442\u0430\u0442\u044c \u0444\u0430\u0439\u043b: "

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {p1}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object p1

    invoke-virtual {v0, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p1

    invoke-virtual {p1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p1

    invoke-direct {p0, p1}, Lcom/ymliberty/app/FckNative;->doneError(Ljava/lang/String;)V

    :goto_4a
    return-void
.end method

.method public static openDownload(Landroid/content/Context;Ljava/lang/String;)Ljava/net/HttpURLConnection;
    .registers 6
    .annotation system Ldalvik/annotation/Throws;
        value = {
            Ljava/io/IOException;
        }
    .end annotation

    .line 145
    const-string v0, "https://fck.local/assets/"

    invoke-virtual {p1, v0}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v1

    if-nez v1, :cond_14

    new-instance p0, Ljava/net/URL;

    invoke-direct {p0, p1}, Ljava/net/URL;-><init>(Ljava/lang/String;)V

    invoke-virtual {p0}, Ljava/net/URL;->openConnection()Ljava/net/URLConnection;

    move-result-object p0

    check-cast p0, Ljava/net/HttpURLConnection;

    return-object p0

    .line 146
    :cond_14
    invoke-virtual {v0}, Ljava/lang/String;->length()I

    move-result v0

    invoke-virtual {p1, v0}, Ljava/lang/String;->substring(I)Ljava/lang/String;

    move-result-object v0

    const-string v1, "[a-f0-9-]+\\.[a-z0-9]+"

    invoke-virtual {v0, v1}, Ljava/lang/String;->matches(Ljava/lang/String;)Z

    move-result v1

    if-eqz v1, :cond_4d

    .line 147
    new-instance v1, Ljava/io/File;

    new-instance v2, Ljava/io/File;

    invoke-virtual {p0}, Landroid/content/Context;->getFilesDir()Ljava/io/File;

    move-result-object p0

    const-string v3, "fck-assets"

    invoke-direct {v2, p0, v3}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    invoke-direct {v1, v2, v0}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    invoke-virtual {v1}, Ljava/io/File;->isFile()Z

    move-result p0

    if-eqz p0, :cond_45

    .line 148
    new-instance p0, Lcom/ymliberty/app/FckNative$AssetConnection;

    new-instance v0, Ljava/net/URL;

    invoke-direct {v0, p1}, Ljava/net/URL;-><init>(Ljava/lang/String;)V

    invoke-direct {p0, v0, v1}, Lcom/ymliberty/app/FckNative$AssetConnection;-><init>(Ljava/net/URL;Ljava/io/File;)V

    return-object p0

    .line 147
    :cond_45
    new-instance p0, Ljava/io/IOException;

    const-string p1, "Missing asset"

    invoke-direct {p0, p1}, Ljava/io/IOException;-><init>(Ljava/lang/String;)V

    throw p0

    .line 146
    :cond_4d
    new-instance p0, Ljava/io/IOException;

    const-string p1, "Invalid asset"

    invoke-direct {p0, p1}, Ljava/io/IOException;-><init>(Ljava/lang/String;)V

    throw p0
.end method

.method private static refs(Ljava/lang/Object;)Ljava/util/Set;
    .registers 5
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "(",
            "Ljava/lang/Object;",
            ")",
            "Ljava/util/Set<",
            "Ljava/lang/String;",
            ">;"
        }
    .end annotation

    .annotation system Ldalvik/annotation/Throws;
        value = {
            Lorg/json/JSONException;
        }
    .end annotation

    .line 96
    new-instance v0, Ljava/util/HashSet;

    invoke-direct {v0}, Ljava/util/HashSet;-><init>()V

    .line 97
    instance-of v1, p0, Lorg/json/JSONObject;

    if-eqz v1, :cond_27

    check-cast p0, Lorg/json/JSONObject;

    invoke-virtual {p0}, Lorg/json/JSONObject;->keys()Ljava/util/Iterator;

    move-result-object v1

    :goto_f
    invoke-interface {v1}, Ljava/util/Iterator;->hasNext()Z

    move-result v2

    if-eqz v2, :cond_6d

    invoke-interface {v1}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v2

    check-cast v2, Ljava/lang/String;

    invoke-virtual {p0, v2}, Lorg/json/JSONObject;->get(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object v2

    invoke-static {v2}, Lcom/ymliberty/app/FckNative;->refs(Ljava/lang/Object;)Ljava/util/Set;

    move-result-object v2

    invoke-interface {v0, v2}, Ljava/util/Set;->addAll(Ljava/util/Collection;)Z

    goto :goto_f

    .line 98
    :cond_27
    instance-of v1, p0, Lorg/json/JSONArray;

    if-eqz v1, :cond_43

    const/4 v1, 0x0

    :goto_2c
    move-object v2, p0

    check-cast v2, Lorg/json/JSONArray;

    invoke-virtual {v2}, Lorg/json/JSONArray;->length()I

    move-result v3

    if-ge v1, v3, :cond_6d

    invoke-virtual {v2, v1}, Lorg/json/JSONArray;->get(I)Ljava/lang/Object;

    move-result-object v2

    invoke-static {v2}, Lcom/ymliberty/app/FckNative;->refs(Ljava/lang/Object;)Ljava/util/Set;

    move-result-object v2

    invoke-interface {v0, v2}, Ljava/util/Set;->addAll(Ljava/util/Collection;)Z

    add-int/lit8 v1, v1, 0x1

    goto :goto_2c

    .line 99
    :cond_43
    instance-of v1, p0, Ljava/lang/String;

    if-eqz v1, :cond_6d

    check-cast p0, Ljava/lang/String;

    const-string v1, "https://fck.local/assets/"

    invoke-virtual {p0, v1}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v2

    if-eqz v2, :cond_6d

    invoke-virtual {v1}, Ljava/lang/String;->length()I

    move-result v1

    invoke-virtual {p0, v1}, Ljava/lang/String;->substring(I)Ljava/lang/String;

    move-result-object p0

    const-string v1, "[a-f0-9-]+\\.[a-z0-9]+"

    invoke-virtual {p0, v1}, Ljava/lang/String;->matches(Ljava/lang/String;)Z

    move-result v1

    if-eqz v1, :cond_65

    invoke-interface {v0, p0}, Ljava/util/Set;->add(Ljava/lang/Object;)Z

    goto :goto_6d

    :cond_65
    new-instance p0, Lorg/json/JSONException;

    const-string v0, "\u041d\u0435\u043a\u043e\u0440\u0440\u0435\u043a\u0442\u043d\u0430\u044f \u0441\u0441\u044b\u043b\u043a\u0430"

    invoke-direct {p0, v0}, Lorg/json/JSONException;-><init>(Ljava/lang/String;)V

    throw p0

    .line 100
    :cond_6d
    :goto_6d
    return-object v0
.end method

.method private static removeStage(Ljava/io/File;)V
    .registers 5

    .line 133
    if-nez p0, :cond_3

    return-void

    :cond_3
    invoke-virtual {p0}, Ljava/io/File;->listFiles()[Ljava/io/File;

    move-result-object v0

    if-eqz v0, :cond_15

    array-length v1, v0

    const/4 v2, 0x0

    :goto_b
    if-ge v2, v1, :cond_15

    aget-object v3, v0, v2

    invoke-virtual {v3}, Ljava/io/File;->delete()Z

    add-int/lit8 v2, v2, 0x1

    goto :goto_b

    :cond_15
    invoke-virtual {p0}, Ljava/io/File;->delete()Z

    return-void
.end method

.method public static result(IILandroid/content/Intent;)Z
    .registers 5

    .line 48
    const/16 v0, 0x1807

    if-ne p0, v0, :cond_2c

    sget-object p0, Lcom/ymliberty/app/FckNative;->instance:Lcom/ymliberty/app/FckNative;

    if-nez p0, :cond_9

    goto :goto_2c

    .line 49
    :cond_9
    nop

    .line 50
    const/4 v0, -0x1

    const/4 v1, 0x1

    if-ne p1, v0, :cond_26

    if-eqz p2, :cond_26

    invoke-virtual {p2}, Landroid/content/Intent;->getData()Landroid/net/Uri;

    move-result-object p1

    if-nez p1, :cond_17

    goto :goto_26

    .line 51
    :cond_17
    invoke-virtual {p2}, Landroid/content/Intent;->getData()Landroid/net/Uri;

    move-result-object p1

    .line 52
    sget-object p2, Lcom/ymliberty/app/FckNative;->WORKER:Ljava/util/concurrent/ExecutorService;

    new-instance v0, Lcom/ymliberty/app/FckNative$$ExternalSyntheticLambda2;

    invoke-direct {v0, p0, p1}, Lcom/ymliberty/app/FckNative$$ExternalSyntheticLambda2;-><init>(Lcom/ymliberty/app/FckNative;Landroid/net/Uri;)V

    invoke-interface {p2, v0}, Ljava/util/concurrent/ExecutorService;->execute(Ljava/lang/Runnable;)V

    .line 59
    return v1

    .line 50
    :cond_26
    :goto_26
    const-string p1, "\u0412\u044b\u0431\u043e\u0440 \u0444\u0430\u0439\u043b\u0430 \u043e\u0442\u043c\u0435\u043d\u0451\u043d"

    invoke-direct {p0, p1}, Lcom/ymliberty/app/FckNative;->doneError(Ljava/lang/String;)V

    return v1

    .line 48
    :cond_2c
    :goto_2c
    const/4 p0, 0x0

    return p0
.end method

.method private root()Ljava/io/File;
    .registers 4

    .line 32
    new-instance v0, Ljava/io/File;

    iget-object v1, p0, Lcom/ymliberty/app/FckNative;->activity:Landroid/app/Activity;

    invoke-virtual {v1}, Landroid/app/Activity;->getFilesDir()Ljava/io/File;

    move-result-object v1

    const-string v2, "fck-assets"

    invoke-direct {v0, v1, v2}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    invoke-virtual {v0}, Ljava/io/File;->mkdirs()Z

    return-object v0
.end method

.method public static serve(Landroid/content/Context;Ljava/lang/String;Ljava/lang/String;)Landroid/webkit/WebResourceResponse;
    .registers 10

    .line 161
    if-eqz p1, :cond_76

    const-string v0, "https://fck.local/assets/"

    invoke-virtual {p1, v0}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v1

    if-nez v1, :cond_b

    goto :goto_76

    .line 162
    :cond_b
    :try_start_b
    invoke-virtual {v0}, Ljava/lang/String;->length()I

    move-result v0

    invoke-virtual {p1, v0}, Ljava/lang/String;->substring(I)Ljava/lang/String;

    move-result-object p1

    const-string v0, "[a-f0-9-]+\\.[a-z0-9]+"

    invoke-virtual {p1, v0}, Ljava/lang/String;->matches(Ljava/lang/String;)Z

    move-result v0

    if-eqz v0, :cond_54

    new-instance v0, Ljava/io/File;

    new-instance v1, Ljava/io/File;

    invoke-virtual {p0}, Landroid/content/Context;->getFilesDir()Ljava/io/File;

    move-result-object p0

    const-string v2, "fck-assets"

    invoke-direct {v1, p0, v2}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    invoke-direct {v0, v1, p1}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    invoke-virtual {v0}, Ljava/io/File;->isFile()Z

    move-result p0

    if-eqz p0, :cond_4e

    const/16 p0, 0x2e

    invoke-virtual {p1, p0}, Ljava/lang/String;->lastIndexOf(I)I

    move-result p0

    add-int/lit8 p0, p0, 0x1

    invoke-virtual {p1, p0}, Ljava/lang/String;->substring(I)Ljava/lang/String;

    move-result-object p0

    invoke-static {}, Landroid/webkit/MimeTypeMap;->getSingleton()Landroid/webkit/MimeTypeMap;

    move-result-object p1

    invoke-virtual {p1, p0}, Landroid/webkit/MimeTypeMap;->getMimeTypeFromExtension(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p0

    if-nez p0, :cond_49

    const-string p0, "application/octet-stream"

    :cond_49
    invoke-static {v0, p0, p2}, Lcom/ymliberty/app/OfflineRangeResponse;->create(Ljava/io/File;Ljava/lang/String;Ljava/lang/String;)Landroid/webkit/WebResourceResponse;

    move-result-object p0

    return-object p0

    :cond_4e
    new-instance p0, Ljava/io/IOException;

    invoke-direct {p0}, Ljava/io/IOException;-><init>()V

    :goto_53
    throw p0

    :cond_54
    new-instance p0, Ljava/io/IOException;

    invoke-direct {p0}, Ljava/io/IOException;-><init>()V
    :try_end_59
    .catch Ljava/lang/Exception; {:try_start_b .. :try_end_59} :catch_5a

    goto :goto_53

    .line 163
    :catch_5a
    move-exception p0

    new-instance p0, Landroid/webkit/WebResourceResponse;

    const-string v1, "text/plain"

    const-string v2, "UTF-8"

    const/16 v3, 0x194

    const-string v4, "Not Found"

    invoke-static {}, Ljava/util/Collections;->emptyMap()Ljava/util/Map;

    move-result-object v5

    new-instance v6, Ljava/io/ByteArrayInputStream;

    const/4 p1, 0x0

    new-array p1, p1, [B

    invoke-direct {v6, p1}, Ljava/io/ByteArrayInputStream;-><init>([B)V

    move-object v0, p0

    invoke-direct/range {v0 .. v6}, Landroid/webkit/WebResourceResponse;-><init>(Ljava/lang/String;Ljava/lang/String;ILjava/lang/String;Ljava/util/Map;Ljava/io/InputStream;)V

    return-object p0

    .line 161
    :cond_76
    :goto_76
    const/4 p0, 0x0

    return-object p0
.end method


# virtual methods
.method public clearAssets()V
    .registers 3
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .line 33
    sget-object v0, Lcom/ymliberty/app/FckNative;->WORKER:Ljava/util/concurrent/ExecutorService;

    new-instance v1, Lcom/ymliberty/app/FckNative$$ExternalSyntheticLambda6;

    invoke-direct {v1, p0}, Lcom/ymliberty/app/FckNative$$ExternalSyntheticLambda6;-><init>(Lcom/ymliberty/app/FckNative;)V

    invoke-interface {v0, v1}, Ljava/util/concurrent/ExecutorService;->execute(Ljava/lang/Runnable;)V

    return-void
.end method

.method public declared-synchronized finishImport(Ljava/lang/String;Z)V
    .registers 5
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    monitor-enter p0

    .line 140
    :try_start_1
    iget-object v0, p0, Lcom/ymliberty/app/FckNative;->importToken:Ljava/lang/String;

    if-eqz v0, :cond_44

    invoke-virtual {v0, p1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p1

    if-nez p1, :cond_c

    goto :goto_44

    .line 141
    :cond_c
    if-nez p2, :cond_2d

    iget-object p1, p0, Lcom/ymliberty/app/FckNative;->publishedNames:Ljava/util/Set;

    invoke-interface {p1}, Ljava/util/Set;->iterator()Ljava/util/Iterator;

    move-result-object p1

    :goto_14
    invoke-interface {p1}, Ljava/util/Iterator;->hasNext()Z

    move-result p2

    if-eqz p2, :cond_2d

    invoke-interface {p1}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object p2

    check-cast p2, Ljava/lang/String;

    new-instance v0, Ljava/io/File;

    invoke-direct {p0}, Lcom/ymliberty/app/FckNative;->root()Ljava/io/File;

    move-result-object v1

    invoke-direct {v0, v1, p2}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    invoke-virtual {v0}, Ljava/io/File;->delete()Z

    goto :goto_14

    .line 142
    :cond_2d
    iget-object p1, p0, Lcom/ymliberty/app/FckNative;->importStage:Ljava/io/File;

    invoke-static {p1}, Lcom/ymliberty/app/FckNative;->removeStage(Ljava/io/File;)V

    const/4 p1, 0x0

    iput-object p1, p0, Lcom/ymliberty/app/FckNative;->importStage:Ljava/io/File;

    invoke-static {}, Ljava/util/Collections;->emptySet()Ljava/util/Set;

    move-result-object p2

    iput-object p2, p0, Lcom/ymliberty/app/FckNative;->importNames:Ljava/util/Set;

    iget-object p2, p0, Lcom/ymliberty/app/FckNative;->publishedNames:Ljava/util/Set;

    invoke-interface {p2}, Ljava/util/Set;->clear()V

    iput-object p1, p0, Lcom/ymliberty/app/FckNative;->importToken:Ljava/lang/String;
    :try_end_42
    .catchall {:try_start_1 .. :try_end_42} :catchall_46

    .line 143
    monitor-exit p0

    return-void

    .line 140
    :cond_44
    :goto_44
    monitor-exit p0

    return-void

    .line 139
    :catchall_46
    move-exception p1

    monitor-exit p0

    throw p1
.end method

.method synthetic lambda$clearAssets$0$com-ymliberty-app-FckNative()V
    .registers 6

    .line 33
    invoke-direct {p0}, Lcom/ymliberty/app/FckNative;->root()Ljava/io/File;

    move-result-object v0

    invoke-virtual {v0}, Ljava/io/File;->listFiles()[Ljava/io/File;

    move-result-object v0

    if-eqz v0, :cond_1c

    array-length v1, v0

    const/4 v2, 0x0

    :goto_c
    if-ge v2, v1, :cond_1c

    aget-object v3, v0, v2

    invoke-virtual {v3}, Ljava/io/File;->isFile()Z

    move-result v4

    if-eqz v4, :cond_19

    invoke-virtual {v3}, Ljava/io/File;->delete()Z

    :cond_19
    add-int/lit8 v2, v2, 0x1

    goto :goto_c

    :cond_1c
    return-void
.end method

.method synthetic lambda$done$6$com-ymliberty-app-FckNative(Lorg/json/JSONObject;)V
    .registers 5

    .line 166
    iget-object v0, p0, Lcom/ymliberty/app/FckNative;->web:Landroid/webkit/WebView;

    new-instance v1, Ljava/lang/StringBuilder;

    invoke-direct {v1}, Ljava/lang/StringBuilder;-><init>()V

    const-string v2, "FckFiles.complete("

    invoke-virtual {v1, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v1

    invoke-virtual {p1}, Lorg/json/JSONObject;->toString()Ljava/lang/String;

    move-result-object p1

    invoke-virtual {v1, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p1

    const-string v1, ")"

    invoke-virtual {p1, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p1

    invoke-virtual {p1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p1

    const/4 v1, 0x0

    invoke-virtual {v0, p1, v1}, Landroid/webkit/WebView;->evaluateJavascript(Ljava/lang/String;Landroid/webkit/ValueCallback;)V

    return-void
.end method

.method synthetic lambda$request$1$com-ymliberty-app-FckNative(Ljava/lang/String;)V
    .registers 4

    .line 36
    :try_start_0
    new-instance v0, Lorg/json/JSONObject;

    invoke-direct {v0}, Lorg/json/JSONObject;-><init>()V

    const-string v1, "text"

    invoke-static {p1}, Lcom/ymliberty/app/FckNative;->getLyricsResource(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p1

    invoke-virtual {v0, v1, p1}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    move-result-object p1

    invoke-direct {p0, p1}, Lcom/ymliberty/app/FckNative;->done(Lorg/json/JSONObject;)V
    :try_end_12
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_12} :catch_13

    goto :goto_19

    :catch_13
    move-exception p1

    const-string p1, "\u0418\u0441\u0442\u043e\u0447\u043d\u0438\u043a \u0442\u0435\u043a\u0441\u0442\u0430 \u043d\u0435\u0434\u043e\u0441\u0442\u0443\u043f\u0435\u043d"

    invoke-direct {p0, p1}, Lcom/ymliberty/app/FckNative;->doneError(Ljava/lang/String;)V

    :goto_19
    return-void
.end method

.method synthetic lambda$request$2$com-ymliberty-app-FckNative(Ljava/lang/String;Ljava/lang/String;)V
    .registers 6

    .line 40
    const-string v0, "export"

    :try_start_2
    new-instance v1, Landroid/content/Intent;

    invoke-virtual {p1, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v2

    if-eqz v2, :cond_d

    const-string v2, "android.intent.action.CREATE_DOCUMENT"

    goto :goto_f

    :cond_d
    const-string v2, "android.intent.action.OPEN_DOCUMENT"

    :goto_f
    invoke-direct {v1, v2}, Landroid/content/Intent;-><init>(Ljava/lang/String;)V

    .line 41
    const-string v2, "android.intent.category.OPENABLE"

    invoke-virtual {v1, v2}, Landroid/content/Intent;->addCategory(Ljava/lang/String;)Landroid/content/Intent;

    .line 42
    const-string v2, "pick"

    invoke-virtual {p1, v2}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v2

    if-eqz v2, :cond_2d

    const-string v2, "audio"

    invoke-virtual {p2, v2}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p2

    if-eqz p2, :cond_2a

    const-string p2, "audio/*"

    goto :goto_2f

    :cond_2a
    const-string p2, "image/*"

    goto :goto_2f

    :cond_2d
    const-string p2, "application/zip"

    :goto_2f
    invoke-virtual {v1, p2}, Landroid/content/Intent;->setType(Ljava/lang/String;)Landroid/content/Intent;

    .line 43
    invoke-virtual {p1, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p1

    if-eqz p1, :cond_3f

    const-string p1, "android.intent.extra.TITLE"

    const-string p2, "YM-Liberty-FckCensor.zip"

    invoke-virtual {v1, p1, p2}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    .line 44
    :cond_3f
    iget-object p1, p0, Lcom/ymliberty/app/FckNative;->activity:Landroid/app/Activity;

    const/16 p2, 0x1807

    invoke-virtual {p1, v1, p2}, Landroid/app/Activity;->startActivityForResult(Landroid/content/Intent;I)V
    :try_end_46
    .catch Ljava/lang/Exception; {:try_start_2 .. :try_end_46} :catch_47

    .line 45
    goto :goto_4d

    :catch_47
    move-exception p1

    const-string p1, "\u041d\u0435 \u0443\u0434\u0430\u043b\u043e\u0441\u044c \u043e\u0442\u043a\u0440\u044b\u0442\u044c \u0432\u044b\u0431\u043e\u0440 \u0444\u0430\u0439\u043b\u0430"

    invoke-direct {p0, p1}, Lcom/ymliberty/app/FckNative;->doneError(Ljava/lang/String;)V

    :goto_4d
    return-void
.end method

.method synthetic lambda$resolveStream$4$com-ymliberty-app-FckNative(Ljava/lang/String;Lorg/json/JSONObject;)V
    .registers 6

    .line 68
    iget-object v0, p0, Lcom/ymliberty/app/FckNative;->web:Landroid/webkit/WebView;

    new-instance v1, Ljava/lang/StringBuilder;

    invoke-direct {v1}, Ljava/lang/StringBuilder;-><init>()V

    const-string v2, "window.onFckStreamResolved("

    invoke-virtual {v1, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v1

    invoke-static {p1}, Lorg/json/JSONObject;->quote(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p1

    invoke-virtual {v1, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p1

    const-string v1, ","

    invoke-virtual {p1, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p1

    invoke-virtual {p2}, Lorg/json/JSONObject;->toString()Ljava/lang/String;

    move-result-object p2

    invoke-virtual {p1, p2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p1

    const-string p2, ")"

    invoke-virtual {p1, p2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p1

    invoke-virtual {p1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p1

    const/4 p2, 0x0

    invoke-virtual {v0, p1, p2}, Landroid/webkit/WebView;->evaluateJavascript(Ljava/lang/String;Landroid/webkit/ValueCallback;)V

    return-void
.end method

.method synthetic lambda$resolveStream$5$com-ymliberty-app-FckNative(Ljava/lang/String;Ljava/lang/String;)V
    .registers 10

    .line 62
    const-string v0, "https"

    new-instance v1, Lorg/json/JSONObject;

    invoke-direct {v1}, Lorg/json/JSONObject;-><init>()V

    .line 63
    :try_start_7
    new-instance v2, Ljava/net/URL;

    invoke-direct {v2, p1}, Ljava/net/URL;-><init>(Ljava/lang/String;)V

    .line 64
    invoke-virtual {v2}, Ljava/net/URL;->getProtocol()Ljava/lang/String;

    move-result-object p1

    invoke-virtual {p1, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p1

    if-eqz p1, :cond_dc

    invoke-virtual {v2}, Ljava/net/URL;->getHost()Ljava/lang/String;

    move-result-object p1

    const-string v3, "api.music.yandex.net"

    invoke-virtual {p1, v3}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p1

    if-eqz p1, :cond_dc

    invoke-virtual {v2}, Ljava/net/URL;->getUserInfo()Ljava/lang/String;

    move-result-object p1

    if-nez p1, :cond_dc

    invoke-virtual {v2}, Ljava/net/URL;->getPort()I

    move-result p1

    const/16 v3, 0x1bb

    const/4 v4, -0x1

    if-eq p1, v4, :cond_37

    invoke-virtual {v2}, Ljava/net/URL;->getPort()I

    move-result p1

    if-ne p1, v3, :cond_dc

    :cond_37
    invoke-virtual {v2}, Ljava/net/URL;->getPath()Ljava/lang/String;

    move-result-object p1

    const-string v5, "/get-(mp3|flac)/.+"

    invoke-virtual {p1, v5}, Ljava/lang/String;->matches(Ljava/lang/String;)Z

    move-result p1

    if-eqz p1, :cond_dc

    .line 65
    invoke-virtual {v2}, Ljava/net/URL;->openConnection()Ljava/net/URLConnection;

    move-result-object p1

    check-cast p1, Ljava/net/HttpURLConnection;

    const/4 v5, 0x0

    invoke-virtual {p1, v5}, Ljava/net/HttpURLConnection;->setInstanceFollowRedirects(Z)V

    const/16 v5, 0x2710

    invoke-virtual {p1, v5}, Ljava/net/HttpURLConnection;->setConnectTimeout(I)V

    invoke-virtual {p1, v5}, Ljava/net/HttpURLConnection;->setReadTimeout(I)V

    const-string v5, "Range"

    const-string v6, "bytes=0-0"

    invoke-virtual {p1, v5, v6}, Ljava/net/HttpURLConnection;->setRequestProperty(Ljava/lang/String;Ljava/lang/String;)V

    const-string v5, "User-Agent"

    const-string v6, "YandexMusicAndroid/24023621"

    invoke-virtual {p1, v5, v6}, Ljava/net/HttpURLConnection;->setRequestProperty(Ljava/lang/String;Ljava/lang/String;)V
    :try_end_63
    .catch Ljava/lang/Exception; {:try_start_7 .. :try_end_63} :catch_e4

    .line 66
    :try_start_63
    invoke-virtual {p1}, Ljava/net/HttpURLConnection;->getResponseCode()I

    move-result v5

    const/16 v6, 0x12c

    if-lt v5, v6, :cond_cf

    const/16 v6, 0x190

    if-ge v5, v6, :cond_cf

    const-string v5, "Location"

    invoke-virtual {p1, v5}, Ljava/net/HttpURLConnection;->getHeaderField(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v5

    new-instance v6, Ljava/net/URL;

    invoke-direct {v6, v2, v5}, Ljava/net/URL;-><init>(Ljava/net/URL;Ljava/lang/String;)V

    invoke-virtual {v6}, Ljava/net/URL;->getHost()Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v6}, Ljava/net/URL;->getProtocol()Ljava/lang/String;

    move-result-object v5

    invoke-virtual {v5, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-eqz v0, :cond_c7

    invoke-virtual {v6}, Ljava/net/URL;->getUserInfo()Ljava/lang/String;

    move-result-object v0

    if-nez v0, :cond_c7

    invoke-virtual {v6}, Ljava/net/URL;->getPort()I

    move-result v0

    if-eq v0, v4, :cond_9a

    invoke-virtual {v6}, Ljava/net/URL;->getPort()I

    move-result v0

    if-ne v0, v3, :cond_c7

    :cond_9a
    const-string v0, ".yandex.net"

    invoke-virtual {v2, v0}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z

    move-result v0

    if-nez v0, :cond_ba

    const-string v0, ".yandex.ru"

    invoke-virtual {v2, v0}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z

    move-result v0

    if-nez v0, :cond_ba

    const-string v0, ".yandex.com"

    invoke-virtual {v2, v0}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z

    move-result v0

    if-nez v0, :cond_ba

    const-string v0, ".yandexcdn.net"

    invoke-virtual {v2, v0}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z

    move-result v0

    if-eqz v0, :cond_c7

    :cond_ba
    const-string v0, "url"

    invoke-virtual {v6}, Ljava/net/URL;->toString()Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v1, v0, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;
    :try_end_c3
    .catchall {:try_start_63 .. :try_end_c3} :catchall_d7

    :try_start_c3
    invoke-virtual {p1}, Ljava/net/HttpURLConnection;->disconnect()V
    :try_end_c6
    .catch Ljava/lang/Exception; {:try_start_c3 .. :try_end_c6} :catch_e4

    goto :goto_ee

    :cond_c7
    :try_start_c7
    new-instance v0, Ljava/io/IOException;

    const-string v2, "\u041d\u0435\u0434\u043e\u043f\u0443\u0441\u0442\u0438\u043c\u044b\u0439 \u0430\u0443\u0434\u0438\u043e\u0441\u0435\u0440\u0432\u0435\u0440"

    invoke-direct {v0, v2}, Ljava/io/IOException;-><init>(Ljava/lang/String;)V

    :goto_ce
    throw v0

    :cond_cf
    new-instance v0, Ljava/io/IOException;

    const-string v2, "\u041e\u0436\u0438\u0434\u0430\u043b\u043e\u0441\u044c \u043f\u0435\u0440\u0435\u043d\u0430\u043f\u0440\u0430\u0432\u043b\u0435\u043d\u0438\u0435 \u0430\u0443\u0434\u0438\u043e"

    invoke-direct {v0, v2}, Ljava/io/IOException;-><init>(Ljava/lang/String;)V
    :try_end_d6
    .catchall {:try_start_c7 .. :try_end_d6} :catchall_d7

    goto :goto_ce

    :catchall_d7
    move-exception v0

    :try_start_d8
    invoke-virtual {p1}, Ljava/net/HttpURLConnection;->disconnect()V

    throw v0

    .line 64
    :cond_dc
    new-instance p1, Ljava/io/IOException;

    const-string v0, "\u041d\u0435\u0434\u043e\u043f\u0443\u0441\u0442\u0438\u043c\u0430\u044f \u0430\u0443\u0434\u0438\u043e\u0441\u0441\u044b\u043b\u043a\u0430"

    invoke-direct {p1, v0}, Ljava/io/IOException;-><init>(Ljava/lang/String;)V

    throw p1
    :try_end_e4
    .catch Ljava/lang/Exception; {:try_start_d8 .. :try_end_e4} :catch_e4

    .line 67
    :catch_e4
    move-exception p1

    :try_start_e5
    const-string p1, "error"

    const-string v0, "\u041d\u0435 \u0443\u0434\u0430\u043b\u043e\u0441\u044c \u0440\u0430\u0437\u0440\u0435\u0448\u0438\u0442\u044c \u0430\u0443\u0434\u0438\u043e\u0441\u0441\u044b\u043b\u043a\u0443 \u042f\u043d\u0434\u0435\u043a\u0441\u0430"

    invoke-virtual {v1, p1, v0}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;
    :try_end_ec
    .catch Lorg/json/JSONException; {:try_start_e5 .. :try_end_ec} :catch_ed

    goto :goto_ee

    :catch_ed
    move-exception p1

    :goto_ee
    nop

    .line 68
    iget-object p1, p0, Lcom/ymliberty/app/FckNative;->web:Landroid/webkit/WebView;

    new-instance v0, Lcom/ymliberty/app/FckNative$$ExternalSyntheticLambda0;

    invoke-direct {v0, p0, p2, v1}, Lcom/ymliberty/app/FckNative$$ExternalSyntheticLambda0;-><init>(Lcom/ymliberty/app/FckNative;Ljava/lang/String;Lorg/json/JSONObject;)V

    invoke-virtual {p1, v0}, Landroid/webkit/WebView;->post(Ljava/lang/Runnable;)Z

    return-void
.end method

.method public declared-synchronized publishImport(Ljava/lang/String;)Z
    .registers 8
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    monitor-enter p0

    .line 135
    :try_start_1
    iget-object v0, p0, Lcom/ymliberty/app/FckNative;->importToken:Ljava/lang/String;

    const/4 v1, 0x0

    if-eqz v0, :cond_69

    invoke-virtual {v0, p1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0
    :try_end_a
    .catchall {:try_start_1 .. :try_end_a} :catchall_6b

    if-nez v0, :cond_d

    goto :goto_69

    .line 136
    :cond_d
    :try_start_d
    iget-object v0, p0, Lcom/ymliberty/app/FckNative;->importNames:Ljava/util/Set;

    invoke-interface {v0}, Ljava/util/Set;->iterator()Ljava/util/Iterator;

    move-result-object v0

    :goto_13
    invoke-interface {v0}, Ljava/util/Iterator;->hasNext()Z

    move-result v2

    if-eqz v2, :cond_60

    invoke-interface {v0}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v2

    check-cast v2, Ljava/lang/String;

    new-instance v3, Ljava/io/File;

    iget-object v4, p0, Lcom/ymliberty/app/FckNative;->importStage:Ljava/io/File;

    invoke-direct {v3, v4, v2}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    new-instance v4, Ljava/io/File;

    invoke-direct {p0}, Lcom/ymliberty/app/FckNative;->root()Ljava/io/File;

    move-result-object v5

    invoke-direct {v4, v5, v2}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    invoke-virtual {v4}, Ljava/io/File;->exists()Z

    move-result v5

    if-eqz v5, :cond_4c

    invoke-static {v3}, Lcom/ymliberty/app/FckNative;->hash(Ljava/io/File;)Ljava/lang/String;

    move-result-object v2

    invoke-static {v4}, Lcom/ymliberty/app/FckNative;->hash(Ljava/io/File;)Ljava/lang/String;

    move-result-object v3

    invoke-virtual {v2, v3}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v2

    if-eqz v2, :cond_44

    :goto_43
    goto :goto_13

    :cond_44
    new-instance v0, Ljava/io/IOException;

    const-string v2, "\u041a\u043e\u043d\u0444\u043b\u0438\u043a\u0442 \u0444\u0430\u0439\u043b\u0430"

    invoke-direct {v0, v2}, Ljava/io/IOException;-><init>(Ljava/lang/String;)V

    :goto_4b
    throw v0

    :cond_4c
    invoke-virtual {v3, v4}, Ljava/io/File;->renameTo(Ljava/io/File;)Z

    move-result v3

    if-eqz v3, :cond_58

    iget-object v3, p0, Lcom/ymliberty/app/FckNative;->publishedNames:Ljava/util/Set;

    invoke-interface {v3, v2}, Ljava/util/Set;->add(Ljava/lang/Object;)Z

    goto :goto_43

    :cond_58
    new-instance v0, Ljava/io/IOException;

    const-string v2, "\u041e\u0448\u0438\u0431\u043a\u0430 \u043f\u0443\u0431\u043b\u0438\u043a\u0430\u0446\u0438\u0438"

    invoke-direct {v0, v2}, Ljava/io/IOException;-><init>(Ljava/lang/String;)V
    :try_end_5f
    .catch Ljava/lang/Exception; {:try_start_d .. :try_end_5f} :catch_63
    .catchall {:try_start_d .. :try_end_5f} :catchall_6b

    goto :goto_4b

    :cond_60
    monitor-exit p0

    const/4 p1, 0x1

    return p1

    .line 137
    :catch_63
    move-exception v0

    :try_start_64
    invoke-virtual {p0, p1, v1}, Lcom/ymliberty/app/FckNative;->finishImport(Ljava/lang/String;Z)V
    :try_end_67
    .catchall {:try_start_64 .. :try_end_67} :catchall_6b

    monitor-exit p0

    return v1

    .line 135
    :cond_69
    :goto_69
    monitor-exit p0

    return v1

    .line 134
    :catchall_6b
    move-exception p1

    monitor-exit p0

    throw p1
.end method

.method public declared-synchronized request(Ljava/lang/String;Ljava/lang/String;)V
    .registers 5
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    monitor-enter p0

    .line 35
    :try_start_1
    iget-boolean v0, p0, Lcom/ymliberty/app/FckNative;->busy:Z

    if-eqz v0, :cond_c

    const-string p1, "\u041e\u043f\u0435\u0440\u0430\u0446\u0438\u044f \u0441 \u0444\u0430\u0439\u043b\u043e\u043c \u0443\u0436\u0435 \u0432\u044b\u043f\u043e\u043b\u043d\u044f\u0435\u0442\u0441\u044f"

    invoke-direct {p0, p1}, Lcom/ymliberty/app/FckNative;->doneError(Ljava/lang/String;)V
    :try_end_a
    .catchall {:try_start_1 .. :try_end_a} :catchall_54

    monitor-exit p0

    return-void

    .line 36
    :cond_c
    :try_start_c
    const-string v0, "lyrics"

    invoke-virtual {p1, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    const/4 v1, 0x1

    if-eqz v0, :cond_23

    iput-boolean v1, p0, Lcom/ymliberty/app/FckNative;->busy:Z

    sget-object p1, Lcom/ymliberty/app/FckNative;->WORKER:Ljava/util/concurrent/ExecutorService;

    new-instance v0, Lcom/ymliberty/app/FckNative$$ExternalSyntheticLambda3;

    invoke-direct {v0, p0, p2}, Lcom/ymliberty/app/FckNative$$ExternalSyntheticLambda3;-><init>(Lcom/ymliberty/app/FckNative;Ljava/lang/String;)V

    invoke-interface {p1, v0}, Ljava/util/concurrent/ExecutorService;->execute(Ljava/lang/Runnable;)V
    :try_end_21
    .catchall {:try_start_c .. :try_end_21} :catchall_54

    monitor-exit p0

    return-void

    .line 37
    :cond_23
    :try_start_23
    const-string v0, "pick"

    invoke-virtual {p1, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-nez v0, :cond_42

    const-string v0, "export"

    invoke-virtual {p1, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-nez v0, :cond_42

    const-string v0, "import"

    invoke-virtual {p1, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-nez v0, :cond_42

    const-string p1, "\u041d\u0435\u0438\u0437\u0432\u0435\u0441\u0442\u043d\u0430\u044f \u043e\u043f\u0435\u0440\u0430\u0446\u0438\u044f"

    invoke-direct {p0, p1}, Lcom/ymliberty/app/FckNative;->doneError(Ljava/lang/String;)V
    :try_end_40
    .catchall {:try_start_23 .. :try_end_40} :catchall_54

    monitor-exit p0

    return-void

    .line 38
    :cond_42
    :try_start_42
    iput-boolean v1, p0, Lcom/ymliberty/app/FckNative;->busy:Z

    iput-object p1, p0, Lcom/ymliberty/app/FckNative;->action:Ljava/lang/String;

    iput-object p2, p0, Lcom/ymliberty/app/FckNative;->argument:Ljava/lang/String;

    .line 39
    iget-object v0, p0, Lcom/ymliberty/app/FckNative;->activity:Landroid/app/Activity;

    new-instance v1, Lcom/ymliberty/app/FckNative$$ExternalSyntheticLambda4;

    invoke-direct {v1, p0, p1, p2}, Lcom/ymliberty/app/FckNative$$ExternalSyntheticLambda4;-><init>(Lcom/ymliberty/app/FckNative;Ljava/lang/String;Ljava/lang/String;)V

    invoke-virtual {v0, v1}, Landroid/app/Activity;->runOnUiThread(Ljava/lang/Runnable;)V
    :try_end_52
    .catchall {:try_start_42 .. :try_end_52} :catchall_54

    .line 46
    monitor-exit p0

    return-void

    .line 34
    :catchall_54
    move-exception p1

    monitor-exit p0

    throw p1
.end method

.method public resolveStream(Ljava/lang/String;Ljava/lang/String;)V
    .registers 5
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .line 62
    sget-object v0, Lcom/ymliberty/app/FckNative;->WORKER:Ljava/util/concurrent/ExecutorService;

    new-instance v1, Lcom/ymliberty/app/FckNative$$ExternalSyntheticLambda5;

    invoke-direct {v1, p0, p2, p1}, Lcom/ymliberty/app/FckNative$$ExternalSyntheticLambda5;-><init>(Lcom/ymliberty/app/FckNative;Ljava/lang/String;Ljava/lang/String;)V

    invoke-interface {v0, v1}, Ljava/util/concurrent/ExecutorService;->execute(Ljava/lang/Runnable;)V

    .line 69
    return-void
.end method
