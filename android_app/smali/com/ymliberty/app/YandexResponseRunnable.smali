.class public final Lcom/ymliberty/app/YandexResponseRunnable;
.super Ljava/lang/Object;
.implements Ljava/lang/Runnable;
.field private mWebView:Landroid/webkit/WebView;
.field private mId:Ljava/lang/String;
.field private mStatus:I
.field private mBody:Ljava/lang/String;
.field private mError:Ljava/lang/String;
.method public constructor <init>(Landroid/webkit/WebView;Ljava/lang/String;ILjava/lang/String;Ljava/lang/String;)V
    .registers 6
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V
    iput-object p1, p0, Lcom/ymliberty/app/YandexResponseRunnable;->mWebView:Landroid/webkit/WebView;
    iput-object p2, p0, Lcom/ymliberty/app/YandexResponseRunnable;->mId:Ljava/lang/String;
    iput p3, p0, Lcom/ymliberty/app/YandexResponseRunnable;->mStatus:I
    iput-object p4, p0, Lcom/ymliberty/app/YandexResponseRunnable;->mBody:Ljava/lang/String;
    iput-object p5, p0, Lcom/ymliberty/app/YandexResponseRunnable;->mError:Ljava/lang/String;
    return-void
.end method
.method public run()V
    .registers 5
    new-instance v0, Ljava/lang/StringBuilder;
    const-string v1, "if(window.onYandexResponse)window.onYandexResponse("
    invoke-direct {v0, v1}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V
    iget-object v1, p0, Lcom/ymliberty/app/YandexResponseRunnable;->mId:Ljava/lang/String;
    invoke-static {v1}, Lorg/json/JSONObject;->quote(Ljava/lang/String;)Ljava/lang/String;
    move-result-object v1
    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;
    const-string v2, ","
    invoke-virtual {v0, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;
    iget v1, p0, Lcom/ymliberty/app/YandexResponseRunnable;->mStatus:I
    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;
    invoke-virtual {v0, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;
    iget-object v1, p0, Lcom/ymliberty/app/YandexResponseRunnable;->mBody:Ljava/lang/String;
    invoke-static {v1}, Lorg/json/JSONObject;->quote(Ljava/lang/String;)Ljava/lang/String;
    move-result-object v1
    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;
    invoke-virtual {v0, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;
    iget-object v1, p0, Lcom/ymliberty/app/YandexResponseRunnable;->mError:Ljava/lang/String;
    invoke-static {v1}, Lorg/json/JSONObject;->quote(Ljava/lang/String;)Ljava/lang/String;
    move-result-object v1
    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;
    const-string v1, ");"
    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;
    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;
    move-result-object v0
    iget-object v1, p0, Lcom/ymliberty/app/YandexResponseRunnable;->mWebView:Landroid/webkit/WebView;
    const/4 v2, 0x0
    invoke-virtual {v1, v0, v2}, Landroid/webkit/WebView;->evaluateJavascript(Ljava/lang/String;Landroid/webkit/ValueCallback;)V
    return-void
.end method
