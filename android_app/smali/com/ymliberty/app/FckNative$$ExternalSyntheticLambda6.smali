.class public final synthetic Lcom/ymliberty/app/FckNative$$ExternalSyntheticLambda6;
.super Ljava/lang/Object;
.source "D8$$SyntheticClass"

# interfaces
.implements Ljava/lang/Runnable;


# instance fields
.field public final synthetic f$0:Lcom/ymliberty/app/FckNative;


# direct methods
.method public synthetic constructor <init>(Lcom/ymliberty/app/FckNative;)V
    .registers 2

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/ymliberty/app/FckNative$$ExternalSyntheticLambda6;->f$0:Lcom/ymliberty/app/FckNative;

    return-void
.end method


# virtual methods
.method public final run()V
    .registers 2

    iget-object v0, p0, Lcom/ymliberty/app/FckNative$$ExternalSyntheticLambda6;->f$0:Lcom/ymliberty/app/FckNative;

    invoke-virtual {v0}, Lcom/ymliberty/app/FckNative;->lambda$clearAssets$0$com-ymliberty-app-FckNative()V

    return-void
.end method
