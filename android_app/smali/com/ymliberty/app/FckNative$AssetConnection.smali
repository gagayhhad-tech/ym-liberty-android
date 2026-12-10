.class final Lcom/ymliberty/app/FckNative$AssetConnection;
.super Ljava/net/HttpURLConnection;
.source "FckNative.java"


# annotations
.annotation system Ldalvik/annotation/EnclosingClass;
    value = Lcom/ymliberty/app/FckNative;
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x1a
    name = "AssetConnection"
.end annotation


# instance fields
.field private final file:Ljava/io/File;


# direct methods
.method constructor <init>(Ljava/net/URL;Ljava/io/File;)V
    .registers 3

    .line 152
    invoke-direct {p0, p1}, Ljava/net/HttpURLConnection;-><init>(Ljava/net/URL;)V

    iput-object p2, p0, Lcom/ymliberty/app/FckNative$AssetConnection;->file:Ljava/io/File;

    return-void
.end method


# virtual methods
.method public connect()V
    .registers 2

    .line 153
    const/4 v0, 0x1

    iput-boolean v0, p0, Lcom/ymliberty/app/FckNative$AssetConnection;->connected:Z

    return-void
.end method

.method public disconnect()V
    .registers 2

    .line 154
    const/4 v0, 0x0

    iput-boolean v0, p0, Lcom/ymliberty/app/FckNative$AssetConnection;->connected:Z

    return-void
.end method

.method public getContentLength()I
    .registers 3

    .line 157
    iget-object v0, p0, Lcom/ymliberty/app/FckNative$AssetConnection;->file:Ljava/io/File;

    invoke-virtual {v0}, Ljava/io/File;->length()J

    move-result-wide v0

    long-to-int v0, v0

    return v0
.end method

.method public getInputStream()Ljava/io/InputStream;
    .registers 3
    .annotation system Ldalvik/annotation/Throws;
        value = {
            Ljava/io/IOException;
        }
    .end annotation

    .line 158
    new-instance v0, Ljava/io/FileInputStream;

    iget-object v1, p0, Lcom/ymliberty/app/FckNative$AssetConnection;->file:Ljava/io/File;

    invoke-direct {v0, v1}, Ljava/io/FileInputStream;-><init>(Ljava/io/File;)V

    return-object v0
.end method

.method public getResponseCode()I
    .registers 2

    .line 156
    const/16 v0, 0xc8

    return v0
.end method

.method public usingProxy()Z
    .registers 2

    .line 155
    const/4 v0, 0x0

    return v0
.end method
