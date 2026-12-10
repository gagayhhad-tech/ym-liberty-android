.class public Lcom/ymliberty/app/AndroidBackCallback;
.super Ljava/lang/Object;
.implements Landroid/webkit/ValueCallback;
.source "AndroidBackCallback.java"

# instance fields
.field private final mActivity:Landroid/app/Activity;

# direct methods
.method public constructor <init>(Landroid/app/Activity;)V
    .registers 2

    # super() first — see the note in MediaPlaybackService$IdleShutdownRunnable.
    # Assigning a field before the superclass constructor runs is a VerifyError.
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/ymliberty/app/AndroidBackCallback;->mActivity:Landroid/app/Activity;

    return-void
.end method

# virtual methods
# The WebView owns navigation. Back must not finish this Activity.
.method public onReceiveValue(Ljava/lang/Object;)V
    .registers 2
    return-void
.end method
