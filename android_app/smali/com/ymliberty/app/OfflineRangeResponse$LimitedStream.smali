.class final Lcom/ymliberty/app/OfflineRangeResponse$LimitedStream;
.super Ljava/io/FilterInputStream;
.source "OfflineRangeResponse.java"


# annotations
.annotation system Ldalvik/annotation/EnclosingClass;
    value = Lcom/ymliberty/app/OfflineRangeResponse;
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x18
    name = "LimitedStream"
.end annotation


# instance fields
.field private final exposeFullSize:Z

.field private remaining:J


# direct methods
.method constructor <init>(Ljava/io/InputStream;J)V
    .registers 5

    .line 56
    const/4 v0, 0x0

    invoke-direct {p0, p1, p2, p3, v0}, Lcom/ymliberty/app/OfflineRangeResponse$LimitedStream;-><init>(Ljava/io/InputStream;JZ)V

    return-void
.end method

.method constructor <init>(Ljava/io/InputStream;JZ)V
    .registers 5

    .line 58
    invoke-direct {p0, p1}, Ljava/io/FilterInputStream;-><init>(Ljava/io/InputStream;)V

    iput-wide p2, p0, Lcom/ymliberty/app/OfflineRangeResponse$LimitedStream;->remaining:J

    iput-boolean p4, p0, Lcom/ymliberty/app/OfflineRangeResponse$LimitedStream;->exposeFullSize:Z

    .line 59
    return-void
.end method


# virtual methods
.method public available()I
    .registers 5
    .annotation system Ldalvik/annotation/Throws;
        value = {
            Ljava/io/IOException;
        }
    .end annotation

    .line 83
    iget-boolean v0, p0, Lcom/ymliberty/app/OfflineRangeResponse$LimitedStream;->exposeFullSize:Z

    if-eqz v0, :cond_b

    iget-object v0, p0, Lcom/ymliberty/app/OfflineRangeResponse$LimitedStream;->in:Ljava/io/InputStream;

    invoke-virtual {v0}, Ljava/io/InputStream;->available()I

    move-result v0

    goto :goto_19

    :cond_b
    iget-wide v0, p0, Lcom/ymliberty/app/OfflineRangeResponse$LimitedStream;->remaining:J

    iget-object v2, p0, Lcom/ymliberty/app/OfflineRangeResponse$LimitedStream;->in:Ljava/io/InputStream;

    invoke-virtual {v2}, Ljava/io/InputStream;->available()I

    move-result v2

    int-to-long v2, v2

    invoke-static {v0, v1, v2, v3}, Ljava/lang/Math;->min(JJ)J

    move-result-wide v0

    long-to-int v0, v0

    :goto_19
    return v0
.end method

.method public read()I
    .registers 6
    .annotation system Ldalvik/annotation/Throws;
        value = {
            Ljava/io/IOException;
        }
    .end annotation

    .line 61
    iget-wide v0, p0, Lcom/ymliberty/app/OfflineRangeResponse$LimitedStream;->remaining:J

    const-wide/16 v2, 0x0

    cmp-long v0, v0, v2

    if-gtz v0, :cond_a

    const/4 v0, -0x1

    return v0

    .line 62
    :cond_a
    iget-object v0, p0, Lcom/ymliberty/app/OfflineRangeResponse$LimitedStream;->in:Ljava/io/InputStream;

    invoke-virtual {v0}, Ljava/io/InputStream;->read()I

    move-result v0

    .line 63
    if-ltz v0, :cond_1a

    iget-wide v1, p0, Lcom/ymliberty/app/OfflineRangeResponse$LimitedStream;->remaining:J

    const-wide/16 v3, 0x1

    sub-long/2addr v1, v3

    iput-wide v1, p0, Lcom/ymliberty/app/OfflineRangeResponse$LimitedStream;->remaining:J

    goto :goto_1c

    :cond_1a
    iput-wide v2, p0, Lcom/ymliberty/app/OfflineRangeResponse$LimitedStream;->remaining:J

    .line 64
    :goto_1c
    return v0
.end method

.method public read([B)I
    .registers 4
    .annotation system Ldalvik/annotation/Throws;
        value = {
            Ljava/io/IOException;
        }
    .end annotation

    .line 67
    const/4 v0, 0x0

    array-length v1, p1

    invoke-virtual {p0, p1, v0, v1}, Lcom/ymliberty/app/OfflineRangeResponse$LimitedStream;->read([BII)I

    move-result p1

    return p1
.end method

.method public read([BII)I
    .registers 12
    .annotation system Ldalvik/annotation/Throws;
        value = {
            Ljava/io/IOException;
        }
    .end annotation

    .line 69
    if-nez p3, :cond_4

    const/4 p1, 0x0

    return p1

    .line 70
    :cond_4
    iget-wide v0, p0, Lcom/ymliberty/app/OfflineRangeResponse$LimitedStream;->remaining:J

    const-wide/16 v2, 0x0

    cmp-long v0, v0, v2

    if-gtz v0, :cond_e

    const/4 p1, -0x1

    return p1

    .line 71
    :cond_e
    iget-object v0, p0, Lcom/ymliberty/app/OfflineRangeResponse$LimitedStream;->in:Ljava/io/InputStream;

    iget-wide v4, p0, Lcom/ymliberty/app/OfflineRangeResponse$LimitedStream;->remaining:J

    int-to-long v6, p3

    invoke-static {v4, v5, v6, v7}, Ljava/lang/Math;->min(JJ)J

    move-result-wide v4

    long-to-int p3, v4

    invoke-virtual {v0, p1, p2, p3}, Ljava/io/InputStream;->read([BII)I

    move-result p1

    .line 72
    if-lez p1, :cond_25

    iget-wide p2, p0, Lcom/ymliberty/app/OfflineRangeResponse$LimitedStream;->remaining:J

    int-to-long v0, p1

    sub-long/2addr p2, v0

    iput-wide p2, p0, Lcom/ymliberty/app/OfflineRangeResponse$LimitedStream;->remaining:J

    goto :goto_29

    :cond_25
    if-gez p1, :cond_29

    iput-wide v2, p0, Lcom/ymliberty/app/OfflineRangeResponse$LimitedStream;->remaining:J

    .line 73
    :cond_29
    :goto_29
    return p1
.end method

.method public skip(J)J
    .registers 8
    .annotation system Ldalvik/annotation/Throws;
        value = {
            Ljava/io/IOException;
        }
    .end annotation

    .line 76
    iget-object v0, p0, Lcom/ymliberty/app/OfflineRangeResponse$LimitedStream;->in:Ljava/io/InputStream;

    iget-wide v1, p0, Lcom/ymliberty/app/OfflineRangeResponse$LimitedStream;->remaining:J

    const-wide/16 v3, 0x0

    invoke-static {v3, v4, p1, p2}, Ljava/lang/Math;->max(JJ)J

    move-result-wide p1

    invoke-static {v1, v2, p1, p2}, Ljava/lang/Math;->min(JJ)J

    move-result-wide p1

    invoke-virtual {v0, p1, p2}, Ljava/io/InputStream;->skip(J)J

    move-result-wide p1

    .line 77
    iget-wide v0, p0, Lcom/ymliberty/app/OfflineRangeResponse$LimitedStream;->remaining:J

    sub-long/2addr v0, p1

    iput-wide v0, p0, Lcom/ymliberty/app/OfflineRangeResponse$LimitedStream;->remaining:J

    .line 78
    return-wide p1
.end method
