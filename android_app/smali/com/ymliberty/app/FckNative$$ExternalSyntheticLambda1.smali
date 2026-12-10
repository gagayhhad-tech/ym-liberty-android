.class public final synthetic Lcom/ymliberty/app/FckNative$$ExternalSyntheticLambda1;
.super Ljava/lang/Object;
.source "D8$$SyntheticClass"

# interfaces
.implements Ljava/lang/Runnable;


# instance fields
.field public final synthetic f$0:Lcom/ymliberty/app/FckNative;

.field public final synthetic f$1:Lorg/json/JSONObject;


# direct methods
.method public synthetic constructor <init>(Lcom/ymliberty/app/FckNative;Lorg/json/JSONObject;)V
    .registers 3

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/ymliberty/app/FckNative$$ExternalSyntheticLambda1;->f$0:Lcom/ymliberty/app/FckNative;

    iput-object p2, p0, Lcom/ymliberty/app/FckNative$$ExternalSyntheticLambda1;->f$1:Lorg/json/JSONObject;

    return-void
.end method


# virtual methods
.method public final run()V
    .registers 3

    iget-object v0, p0, Lcom/ymliberty/app/FckNative$$ExternalSyntheticLambda1;->f$0:Lcom/ymliberty/app/FckNative;

    iget-object v1, p0, Lcom/ymliberty/app/FckNative$$ExternalSyntheticLambda1;->f$1:Lorg/json/JSONObject;

    invoke-virtual {v0, v1}, Lcom/ymliberty/app/FckNative;->lambda$done$6$com-ymliberty-app-FckNative(Lorg/json/JSONObject;)V

    return-void
.end method
