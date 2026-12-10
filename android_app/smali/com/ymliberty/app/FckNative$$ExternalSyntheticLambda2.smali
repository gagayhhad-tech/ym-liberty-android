.class public final synthetic Lcom/ymliberty/app/FckNative$$ExternalSyntheticLambda2;
.super Ljava/lang/Object;
.source "D8$$SyntheticClass"

# interfaces
.implements Ljava/lang/Runnable;


# instance fields
.field public final synthetic f$0:Lcom/ymliberty/app/FckNative;

.field public final synthetic f$1:Landroid/net/Uri;


# direct methods
.method public synthetic constructor <init>(Lcom/ymliberty/app/FckNative;Landroid/net/Uri;)V
    .registers 3

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/ymliberty/app/FckNative$$ExternalSyntheticLambda2;->f$0:Lcom/ymliberty/app/FckNative;

    iput-object p2, p0, Lcom/ymliberty/app/FckNative$$ExternalSyntheticLambda2;->f$1:Landroid/net/Uri;

    return-void
.end method


# virtual methods
.method public final run()V
    .registers 3

    iget-object v0, p0, Lcom/ymliberty/app/FckNative$$ExternalSyntheticLambda2;->f$0:Lcom/ymliberty/app/FckNative;

    iget-object v1, p0, Lcom/ymliberty/app/FckNative$$ExternalSyntheticLambda2;->f$1:Landroid/net/Uri;

    invoke-static {v0, v1}, Lcom/ymliberty/app/FckNative;->lambda$result$3(Lcom/ymliberty/app/FckNative;Landroid/net/Uri;)V

    return-void
.end method
