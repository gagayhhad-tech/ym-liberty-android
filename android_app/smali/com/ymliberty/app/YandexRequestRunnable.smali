.class public final Lcom/ymliberty/app/YandexRequestRunnable;
.super Ljava/lang/Object;
.implements Ljava/lang/Runnable;
.field private mWebView:Landroid/webkit/WebView;
.field private mId:Ljava/lang/String;
.field private mRequest:Ljava/lang/String;
.field private mConnection:Ljava/net/HttpURLConnection;
.method public constructor <init>(Landroid/webkit/WebView;Ljava/lang/String;Ljava/lang/String;)V
    .registers 4
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V
    iput-object p1, p0, Lcom/ymliberty/app/YandexRequestRunnable;->mWebView:Landroid/webkit/WebView;
    iput-object p2, p0, Lcom/ymliberty/app/YandexRequestRunnable;->mId:Ljava/lang/String;
    iput-object p3, p0, Lcom/ymliberty/app/YandexRequestRunnable;->mRequest:Ljava/lang/String;
    return-void
.end method
.method public run()V
    .registers 16
    :try_start_request
    new-instance v0, Lorg/json/JSONObject;
    iget-object v1, p0, Lcom/ymliberty/app/YandexRequestRunnable;->mRequest:Ljava/lang/String;
    invoke-direct {v0, v1}, Lorg/json/JSONObject;-><init>(Ljava/lang/String;)V
    const-string v1, "url"
    invoke-virtual {v0, v1}, Lorg/json/JSONObject;->getString(Ljava/lang/String;)Ljava/lang/String;
    move-result-object v1
    const-string v2, "https://api.music.yandex.net/"
    invoke-virtual {v1, v2}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z
    move-result v2
    if-eqz v2, :invalid_request
    new-instance v2, Ljava/net/URL;
    invoke-direct {v2, v1}, Ljava/net/URL;-><init>(Ljava/lang/String;)V
    invoke-virtual {v2}, Ljava/net/URL;->openConnection()Ljava/net/URLConnection;
    move-result-object v1
    check-cast v1, Ljava/net/HttpURLConnection;
    iput-object v1, p0, Lcom/ymliberty/app/YandexRequestRunnable;->mConnection:Ljava/net/HttpURLConnection;
    const/16 v2, 0x4e20
    invoke-virtual {v1, v2}, Ljava/net/HttpURLConnection;->setConnectTimeout(I)V
    invoke-virtual {v1, v2}, Ljava/net/HttpURLConnection;->setReadTimeout(I)V
    const/4 v2, 0x0
    invoke-virtual {v1, v2}, Ljava/net/HttpURLConnection;->setInstanceFollowRedirects(Z)V
    const-string v2, "method"
    invoke-virtual {v0, v2}, Lorg/json/JSONObject;->getString(Ljava/lang/String;)Ljava/lang/String;
    move-result-object v2
    const-string v3, "GET"
    invoke-virtual {v2, v3}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z
    move-result v3
    if-nez v3, :request_method_ok
    const-string v3, "POST"
    invoke-virtual {v2, v3}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z
    move-result v3
    if-eqz v3, :invalid_request
    :request_method_ok
    invoke-virtual {v1, v2}, Ljava/net/HttpURLConnection;->setRequestMethod(Ljava/lang/String;)V
    const-string v3, "headers"
    invoke-virtual {v0, v3}, Lorg/json/JSONObject;->optJSONObject(Ljava/lang/String;)Lorg/json/JSONObject;
    move-result-object v3
    if-eqz v3, :request_headers_done
    invoke-virtual {v3}, Lorg/json/JSONObject;->keys()Ljava/util/Iterator;
    move-result-object v4
    :request_headers_loop
    invoke-interface {v4}, Ljava/util/Iterator;->hasNext()Z
    move-result v5
    if-eqz v5, :request_headers_done
    invoke-interface {v4}, Ljava/util/Iterator;->next()Ljava/lang/Object;
    move-result-object v5
    check-cast v5, Ljava/lang/String;
    const-string v6, "Origin"
    invoke-virtual {v5, v6}, Ljava/lang/String;->equalsIgnoreCase(Ljava/lang/String;)Z
    move-result v6
    if-nez v6, :request_headers_loop
    invoke-virtual {v3, v5}, Lorg/json/JSONObject;->getString(Ljava/lang/String;)Ljava/lang/String;
    move-result-object v6
    invoke-virtual {v1, v5, v6}, Ljava/net/HttpURLConnection;->setRequestProperty(Ljava/lang/String;Ljava/lang/String;)V
    goto :request_headers_loop
    :request_headers_done
    const-string v3, "POST"
    invoke-virtual {v2, v3}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z
    move-result v3
    if-eqz v3, :request_read
    const/4 v3, 0x1
    invoke-virtual {v1, v3}, Ljava/net/HttpURLConnection;->setDoOutput(Z)V
    const-string v3, "body"
    invoke-virtual {v0, v3}, Lorg/json/JSONObject;->optString(Ljava/lang/String;)Ljava/lang/String;
    move-result-object v3
    const-string v4, "UTF-8"
    invoke-virtual {v3, v4}, Ljava/lang/String;->getBytes(Ljava/lang/String;)[B
    move-result-object v3
    invoke-virtual {v1}, Ljava/net/HttpURLConnection;->getOutputStream()Ljava/io/OutputStream;
    move-result-object v4
    invoke-virtual {v4, v3}, Ljava/io/OutputStream;->write([B)V
    invoke-virtual {v4}, Ljava/io/OutputStream;->close()V
    :request_read
    invoke-virtual {v1}, Ljava/net/HttpURLConnection;->getResponseCode()I
    move-result v2
    const/16 v3, 0x190
    if-lt v2, v3, :request_input
    invoke-virtual {v1}, Ljava/net/HttpURLConnection;->getErrorStream()Ljava/io/InputStream;
    move-result-object v3
    goto :request_reader
    :request_input
    invoke-virtual {v1}, Ljava/net/HttpURLConnection;->getInputStream()Ljava/io/InputStream;
    move-result-object v3
    :request_reader
    const-string v5, ""
    if-eqz v3, :request_deliver
    new-instance v4, Ljava/io/InputStreamReader;
    const-string v5, "UTF-8"
    invoke-direct {v4, v3, v5}, Ljava/io/InputStreamReader;-><init>(Ljava/io/InputStream;Ljava/lang/String;)V
    new-instance v5, Ljava/lang/StringBuilder;
    invoke-direct {v5}, Ljava/lang/StringBuilder;-><init>()V
    const/16 v6, 0x1000
    new-array v6, v6, [C
    :request_read_loop
    invoke-virtual {v4, v6}, Ljava/io/Reader;->read([C)I
    move-result v7
    const/4 v8, -0x1
    if-eq v7, v8, :request_read_done
    const/4 v8, 0x0
    invoke-virtual {v5, v6, v8, v7}, Ljava/lang/StringBuilder;->append([CII)Ljava/lang/StringBuilder;
    goto :request_read_loop
    :request_read_done
    invoke-virtual {v4}, Ljava/io/Reader;->close()V
    invoke-virtual {v5}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;
    move-result-object v5
    goto :request_deliver
    :invalid_request
    new-instance v0, Ljava/lang/IllegalArgumentException;
    const-string v1, "Invalid API request"
    invoke-direct {v0, v1}, Ljava/lang/IllegalArgumentException;-><init>(Ljava/lang/String;)V
    throw v0
    :request_deliver
    invoke-virtual {v1}, Ljava/net/HttpURLConnection;->disconnect()V
    new-instance v6, Lcom/ymliberty/app/YandexResponseRunnable;
    iget-object v7, p0, Lcom/ymliberty/app/YandexRequestRunnable;->mWebView:Landroid/webkit/WebView;
    iget-object v8, p0, Lcom/ymliberty/app/YandexRequestRunnable;->mId:Ljava/lang/String;
    move v9, v2
    move-object v10, v5
    const-string v11, ""
    invoke-direct/range {v6 .. v11}, Lcom/ymliberty/app/YandexResponseRunnable;-><init>(Landroid/webkit/WebView;Ljava/lang/String;ILjava/lang/String;Ljava/lang/String;)V
    invoke-virtual {v7, v6}, Landroid/webkit/WebView;->post(Ljava/lang/Runnable;)Z
    :try_end_request
    .catch Ljava/lang/Throwable; {:try_start_request .. :try_end_request} :request_error
    return-void
    :request_error
    move-exception v0
    :try_start_disconnect
    iget-object v1, p0, Lcom/ymliberty/app/YandexRequestRunnable;->mConnection:Ljava/net/HttpURLConnection;
    if-eqz v1, :request_error_deliver
    invoke-virtual {v1}, Ljava/net/HttpURLConnection;->disconnect()V
    :try_end_disconnect
    .catch Ljava/lang/Throwable; {:try_start_disconnect .. :try_end_disconnect} :request_disconnect_error
    goto :request_error_deliver
    :request_disconnect_error
    move-exception v0
    :request_error_deliver
    new-instance v6, Lcom/ymliberty/app/YandexResponseRunnable;
    iget-object v7, p0, Lcom/ymliberty/app/YandexRequestRunnable;->mWebView:Landroid/webkit/WebView;
    iget-object v8, p0, Lcom/ymliberty/app/YandexRequestRunnable;->mId:Ljava/lang/String;
    const/4 v9, 0x0
    const-string v10, ""
    const-string v11, "Запрос к Яндексу не выполнен"
    invoke-direct/range {v6 .. v11}, Lcom/ymliberty/app/YandexResponseRunnable;-><init>(Landroid/webkit/WebView;Ljava/lang/String;ILjava/lang/String;Ljava/lang/String;)V
    invoke-virtual {v7, v6}, Landroid/webkit/WebView;->post(Ljava/lang/Runnable;)Z
    return-void
.end method
