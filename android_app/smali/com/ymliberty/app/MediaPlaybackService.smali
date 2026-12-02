.class public Lcom/ymliberty/app/MediaPlaybackService;
.super Landroid/app/Service;
.source "MediaPlaybackService.java"

# static fields
.field public static sInstance:Lcom/ymliberty/app/MediaPlaybackService;

# instance fields
.field private mArtist:Ljava/lang/String;

.field private mCoverBitmap:Landroid/graphics/Bitmap;

.field private mCoverUrl:Ljava/lang/String;

.field private mDurationMs:J

.field private mIsPlaying:Z

.field private mLikeAction:Ljava/lang/String;

.field private mMediaSession:Landroid/media/session/MediaSession;

.field private mPositionMs:J

.field private mTitle:Ljava/lang/String;

.field private mWakeLock:Landroid/os/PowerManager$WakeLock;

.field private mIdleHandler:Landroid/os/Handler;

.field private mNoisyReceiver:Lcom/ymliberty/app/NoisyAudioReceiver;

.field private mNoisyResumePending:Z

.field private mAudioManager:Landroid/media/AudioManager;

.field private mAudioDeviceCallback:Lcom/ymliberty/app/AudioOutputDeviceCallback;

# direct methods
.method public constructor <init>()V
    .registers 4

    invoke-direct {p0}, Landroid/app/Service;-><init>()V

    const-string v0, "YM Liberty"

    iput-object v0, p0, Lcom/ymliberty/app/MediaPlaybackService;->mTitle:Ljava/lang/String;

    const-string v0, "Яндекс Музыка"

    iput-object v0, p0, Lcom/ymliberty/app/MediaPlaybackService;->mArtist:Ljava/lang/String;

    const-string v0, ""

    iput-object v0, p0, Lcom/ymliberty/app/MediaPlaybackService;->mCoverUrl:Ljava/lang/String;

    const/4 v0, 0x0

    iput-boolean v0, p0, Lcom/ymliberty/app/MediaPlaybackService;->mIsPlaying:Z

    const-wide/16 v1, 0x0

    iput-wide v1, p0, Lcom/ymliberty/app/MediaPlaybackService;->mPositionMs:J

    iput-wide v1, p0, Lcom/ymliberty/app/MediaPlaybackService;->mDurationMs:J

    return-void
.end method

.method public static onAudioOutputNoisy()V
    .registers 3

    sget-object v0, Lcom/ymliberty/app/MediaPlaybackService;->sInstance:Lcom/ymliberty/app/MediaPlaybackService;
    if-eqz v0, :cond_noisy_exit

    iget-boolean v1, v0, Lcom/ymliberty/app/MediaPlaybackService;->mIsPlaying:Z
    if-eqz v1, :cond_noisy_exit

    const/4 v1, 0x1
    iput-boolean v1, v0, Lcom/ymliberty/app/MediaPlaybackService;->mNoisyResumePending:Z
    const/4 v1, 0x0
    iput-boolean v1, v0, Lcom/ymliberty/app/MediaPlaybackService;->mIsPlaying:Z

    const-string v1, "noisy"
    invoke-static {v1}, Lcom/ymliberty/app/MainActivity;->onMediaAction(Ljava/lang/String;)V
    invoke-direct {v0}, Lcom/ymliberty/app/MediaPlaybackService;->updateNotification()V

    :cond_noisy_exit
    return-void
.end method

.method public static onAudioOutputConnected()V
    .registers 3

    sget-object v0, Lcom/ymliberty/app/MediaPlaybackService;->sInstance:Lcom/ymliberty/app/MediaPlaybackService;
    if-eqz v0, :cond_connected_exit

    iget-boolean v1, v0, Lcom/ymliberty/app/MediaPlaybackService;->mNoisyResumePending:Z
    if-eqz v1, :cond_connected_exit

    const/4 v1, 0x0
    iput-boolean v1, v0, Lcom/ymliberty/app/MediaPlaybackService;->mNoisyResumePending:Z
    const/4 v1, 0x1
    iput-boolean v1, v0, Lcom/ymliberty/app/MediaPlaybackService;->mIsPlaying:Z

    const-string v1, "output_connected"
    invoke-static {v1}, Lcom/ymliberty/app/MainActivity;->onMediaAction(Ljava/lang/String;)V
    invoke-direct {v0}, Lcom/ymliberty/app/MediaPlaybackService;->updateNotification()V

    :cond_connected_exit
    return-void
.end method

.method public static clearNoisyResume()V
    .registers 2

    sget-object v0, Lcom/ymliberty/app/MediaPlaybackService;->sInstance:Lcom/ymliberty/app/MediaPlaybackService;
    if-eqz v0, :cond_clear_exit
    const/4 v1, 0x0
    iput-boolean v1, v0, Lcom/ymliberty/app/MediaPlaybackService;->mNoisyResumePending:Z
    :cond_clear_exit
    return-void
.end method

.method static synthetic access$stopIdle(Lcom/ymliberty/app/MediaPlaybackService;)V
    .registers 1

    invoke-direct {p0}, Lcom/ymliberty/app/MediaPlaybackService;->stopForegroundAndSelf()V

    return-void
.end method

.method static synthetic access$isPlaying(Lcom/ymliberty/app/MediaPlaybackService;)Z
    .registers 2

    iget-boolean v0, p0, Lcom/ymliberty/app/MediaPlaybackService;->mIsPlaying:Z

    return v0
.end method

.method private stopForegroundAndSelf()V
    .registers 2

    :try_start_0
    const/4 v0, 0x1

    invoke-virtual {p0, v0}, Landroid/app/Service;->stopForeground(Z)V
    :try_end_0
    .catch Ljava/lang/Throwable; {:try_start_0 .. :try_end_0} :catch_fg

    :catch_fg
    :try_start_1
    invoke-virtual {p0}, Landroid/app/Service;->stopSelf()V
    :try_end_1
    .catch Ljava/lang/Throwable; {:try_start_1 .. :try_end_1} :catch_self

    :catch_self
    return-void
.end method

.method private scheduleIdleShutdown()V
    .registers 5

    iget-boolean v0, p0, Lcom/ymliberty/app/MediaPlaybackService;->mNoisyResumePending:Z
    if-nez v0, :cond_keep_for_reconnect

    invoke-direct {p0}, Lcom/ymliberty/app/MediaPlaybackService;->cancelIdleShutdown()V

    new-instance v0, Landroid/os/Handler;

    invoke-static {}, Landroid/os/Looper;->getMainLooper()Landroid/os/Looper;

    move-result-object v1

    invoke-direct {v0, v1}, Landroid/os/Handler;-><init>(Landroid/os/Looper;)V

    iput-object v0, p0, Lcom/ymliberty/app/MediaPlaybackService;->mIdleHandler:Landroid/os/Handler;

    new-instance v1, Lcom/ymliberty/app/MediaPlaybackService$IdleShutdownRunnable;

    invoke-direct {v1, p0}, Lcom/ymliberty/app/MediaPlaybackService$IdleShutdownRunnable;-><init>(Lcom/ymliberty/app/MediaPlaybackService;)V

    # 5 minutes without playback: release the notification and stop the service
    # so it does not linger (and hold a wake lock) until the process is killed.
    const-wide/32 v2, 0x493e0

    invoke-virtual {v0, v1, v2, v3}, Landroid/os/Handler;->postDelayed(Ljava/lang/Runnable;J)Z

    return-void

    :cond_keep_for_reconnect
    invoke-direct {p0}, Lcom/ymliberty/app/MediaPlaybackService;->cancelIdleShutdown()V
    return-void
.end method

.method private cancelIdleShutdown()V
    .registers 3

    iget-object v0, p0, Lcom/ymliberty/app/MediaPlaybackService;->mIdleHandler:Landroid/os/Handler;

    if-eqz v0, :cond_exit

    :try_start_0
    const/4 v1, 0x0

    invoke-virtual {v0, v1}, Landroid/os/Handler;->removeCallbacksAndMessages(Ljava/lang/Object;)V
    :try_end_0
    .catch Ljava/lang/Throwable; {:try_start_0 .. :try_end_0} :catch_0

    :catch_0
    const/4 v0, 0x0

    iput-object v0, p0, Lcom/ymliberty/app/MediaPlaybackService;->mIdleHandler:Landroid/os/Handler;

    :cond_exit
    return-void
.end method

.method private updateWakeLock()V
    .registers 3

    :try_start_0
    iget-object v0, p0, Lcom/ymliberty/app/MediaPlaybackService;->mWakeLock:Landroid/os/PowerManager$WakeLock;

    if-nez v0, :cond_check

    invoke-direct {p0}, Lcom/ymliberty/app/MediaPlaybackService;->resetIdleTimerOnly()V

    return-void

    :cond_check
    iget-boolean v1, p0, Lcom/ymliberty/app/MediaPlaybackService;->mIsPlaying:Z

    if-eqz v1, :cond_release

    invoke-virtual {v0}, Landroid/os/PowerManager$WakeLock;->isHeld()Z

    move-result v1

    if-nez v1, :cond_pause_timer

    invoke-virtual {v0}, Landroid/os/PowerManager$WakeLock;->acquire()V

    :cond_pause_timer
    # Playing: cancel any pending idle shutdown.
    invoke-direct {p0}, Lcom/ymliberty/app/MediaPlaybackService;->cancelIdleShutdown()V

    goto :cond_exit

    :cond_release
    invoke-virtual {v0}, Landroid/os/PowerManager$WakeLock;->isHeld()Z

    move-result v1

    if-eqz v1, :cond_schedule
    :try_start_1
    invoke-virtual {v0}, Landroid/os/PowerManager$WakeLock;->release()V
    :try_end_1
    .catch Ljava/lang/Throwable; {:try_start_1 .. :try_end_1} :catch_inner

    :catch_inner
    :cond_schedule
    # Paused: arm the idle shutdown so the service does not live forever.
    invoke-direct {p0}, Lcom/ymliberty/app/MediaPlaybackService;->scheduleIdleShutdown()V
    :try_end_0
    .catch Ljava/lang/Throwable; {:try_start_0 .. :try_end_0} :catch_0

    :catch_0
    :cond_exit
    return-void
.end method

.method private resetIdleTimerOnly()V
    .registers 1

    return-void
.end method

.method private startImmediateForeground()V
    .locals 5

    :try_start_imm
    sget v0, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v1, 0x1a

    if-lt v0, v1, :cond_imm_pre_o

    const-string v0, "ym_media_channel_v3"

    const-string v1, "YM Liberty Media"

    const/4 v2, 0x2

    new-instance v3, Landroid/app/NotificationChannel;

    invoke-direct {v3, v0, v1, v2}, Landroid/app/NotificationChannel;-><init>(Ljava/lang/String;Ljava/lang/CharSequence;I)V

    const/4 v0, 0x0

    invoke-virtual {v3, v0}, Landroid/app/NotificationChannel;->setShowBadge(Z)V

    const-string v0, "notification"

    invoke-virtual {p0, v0}, Landroid/app/Service;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Landroid/app/NotificationManager;

    if-eqz v0, :cond_imm_builder

    invoke-virtual {v0, v3}, Landroid/app/NotificationManager;->createNotificationChannel(Landroid/app/NotificationChannel;)V

    :cond_imm_builder
    new-instance v0, Landroid/app/Notification$Builder;

    const-string v1, "ym_media_channel_v3"

    invoke-direct {v0, p0, v1}, Landroid/app/Notification$Builder;-><init>(Landroid/content/Context;Ljava/lang/String;)V

    goto :goto_imm_build

    :cond_imm_pre_o
    new-instance v0, Landroid/app/Notification$Builder;

    invoke-direct {v0, p0}, Landroid/app/Notification$Builder;-><init>(Landroid/content/Context;)V

    :goto_imm_build
    const v1, 0x01080038

    invoke-virtual {v0, v1}, Landroid/app/Notification$Builder;->setSmallIcon(I)Landroid/app/Notification$Builder;

    const-string v1, "YM Liberty"

    invoke-virtual {v0, v1}, Landroid/app/Notification$Builder;->setContentTitle(Ljava/lang/CharSequence;)Landroid/app/Notification$Builder;

    const-string v1, "Яндекс Музыка"

    invoke-virtual {v0, v1}, Landroid/app/Notification$Builder;->setContentText(Ljava/lang/CharSequence;)Landroid/app/Notification$Builder;

    const/4 v1, 0x1

    invoke-virtual {v0, v1}, Landroid/app/Notification$Builder;->setOngoing(Z)Landroid/app/Notification$Builder;

    invoke-virtual {v0}, Landroid/app/Notification$Builder;->build()Landroid/app/Notification;

    move-result-object v0

    sget v1, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v2, 0x1d

    if-lt v1, v2, :cond_imm_pre_q

    :try_start_imm_q
    const/16 v1, 0x3e9

    const/4 v2, 0x2

    invoke-virtual {p0, v1, v0, v2}, Landroid/app/Service;->startForeground(ILandroid/app/Notification;I)V

    goto :goto_imm_done
    :try_end_imm_q
    .catch Ljava/lang/Throwable; {:try_start_imm_q .. :try_end_imm_q} :catch_imm_q

    :catch_imm_q
    :cond_imm_pre_q
    const/16 v1, 0x3e9

    invoke-virtual {p0, v1, v0}, Landroid/app/Service;->startForeground(ILandroid/app/Notification;)V

    :goto_imm_done
    :try_end_imm
    .catch Ljava/lang/Throwable; {:try_start_imm .. :try_end_imm} :catch_imm

    :catch_imm
    return-void
.end method

.method private updateNotification()V
    .locals 12

    # Battery: the wake lock used to be acquired in onCreate and released only in
    # onDestroy, so it stayed held for the entire process lifetime after the very
    # first playback. Tie it to the actual playback state instead.
    invoke-direct {p0}, Lcom/ymliberty/app/MediaPlaybackService;->updateWakeLock()V

    :try_start_0
    # 1. Update MediaSession
    invoke-direct {p0}, Lcom/ymliberty/app/MediaPlaybackService;->updatePlaybackState()V

    iget-object v4, p0, Lcom/ymliberty/app/MediaPlaybackService;->mMediaSession:Landroid/media/session/MediaSession;

    if-eqz v4, :cond_skip_session

    new-instance v5, Landroid/media/MediaMetadata$Builder;

    invoke-direct {v5}, Landroid/media/MediaMetadata$Builder;-><init>()V

    const-string v6, "android.media.metadata.TITLE"

    iget-object v7, p0, Lcom/ymliberty/app/MediaPlaybackService;->mTitle:Ljava/lang/String;

    if-eqz v7, :cond_title

    invoke-virtual {v5, v6, v7}, Landroid/media/MediaMetadata$Builder;->putString(Ljava/lang/String;Ljava/lang/String;)Landroid/media/MediaMetadata$Builder;

    :cond_title
    const-string v6, "android.media.metadata.ARTIST"

    iget-object v7, p0, Lcom/ymliberty/app/MediaPlaybackService;->mArtist:Ljava/lang/String;

    if-eqz v7, :cond_artist

    invoke-virtual {v5, v6, v7}, Landroid/media/MediaMetadata$Builder;->putString(Ljava/lang/String;Ljava/lang/String;)Landroid/media/MediaMetadata$Builder;

    :cond_artist
    # Duration for seekbar
    const-string v6, "android.media.metadata.DURATION"

    iget-wide v7, p0, Lcom/ymliberty/app/MediaPlaybackService;->mDurationMs:J

    invoke-virtual {v5, v6, v7, v8}, Landroid/media/MediaMetadata$Builder;->putLong(Ljava/lang/String;J)Landroid/media/MediaMetadata$Builder;

    # Cover art bitmap
    iget-object v6, p0, Lcom/ymliberty/app/MediaPlaybackService;->mCoverBitmap:Landroid/graphics/Bitmap;

    if-eqz v6, :cond_no_bitmap

    const-string v7, "android.media.metadata.ALBUM_ART"

    invoke-virtual {v5, v7, v6}, Landroid/media/MediaMetadata$Builder;->putBitmap(Ljava/lang/String;Landroid/graphics/Bitmap;)Landroid/media/MediaMetadata$Builder;

    const-string v7, "android.media.metadata.ART"

    invoke-virtual {v5, v7, v6}, Landroid/media/MediaMetadata$Builder;->putBitmap(Ljava/lang/String;Landroid/graphics/Bitmap;)Landroid/media/MediaMetadata$Builder;

    :cond_no_bitmap
    invoke-virtual {v5}, Landroid/media/MediaMetadata$Builder;->build()Landroid/media/MediaMetadata;

    move-result-object v5

    invoke-virtual {v4, v5}, Landroid/media/session/MediaSession;->setMetadata(Landroid/media/MediaMetadata;)V

    :cond_skip_session
    # 2. Notification Channel
    sget v0, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v1, 0x1a

    if-lt v0, v1, :cond_skip_channel

    const-string v0, "ym_media_channel_v3"

    const-string v1, "YM Liberty Media"

    const/4 v2, 0x2

    new-instance v11, Landroid/app/NotificationChannel;

    invoke-direct {v11, v0, v1, v2}, Landroid/app/NotificationChannel;-><init>(Ljava/lang/String;Ljava/lang/CharSequence;I)V

    const/4 v0, 0x0

    invoke-virtual {v11, v0}, Landroid/app/NotificationChannel;->setShowBadge(Z)V

    const/4 v0, 0x1

    invoke-virtual {v11, v0}, Landroid/app/NotificationChannel;->setLockscreenVisibility(I)V

    const-string v0, "notification"

    invoke-virtual {p0, v0}, Landroid/app/Service;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object v10

    check-cast v10, Landroid/app/NotificationManager;

    if-eqz v10, :cond_skip_channel

    invoke-virtual {v10, v11}, Landroid/app/NotificationManager;->createNotificationChannel(Landroid/app/NotificationChannel;)V

    :cond_skip_channel
    # 3. PendingIntents
    new-instance v0, Landroid/content/Intent;

    const-class v1, Lcom/ymliberty/app/MainActivity;

    invoke-direct {v0, p0, v1}, Landroid/content/Intent;-><init>(Landroid/content/Context;Ljava/lang/Class;)V

    const/high16 v1, 0x14000000

    invoke-virtual {v0, v1}, Landroid/content/Intent;->setFlags(I)Landroid/content/Intent;

    const/4 v1, 0x0

    const/high16 v2, 0x4000000

    invoke-static {p0, v1, v0, v2}, Landroid/app/PendingIntent;->getActivity(Landroid/content/Context;ILandroid/content/Intent;I)Landroid/app/PendingIntent;

    move-result-object v0

    new-instance v1, Landroid/content/Intent;

    const-class v2, Lcom/ymliberty/app/MediaPlaybackService;

    invoke-direct {v1, p0, v2}, Landroid/content/Intent;-><init>(Landroid/content/Context;Ljava/lang/Class;)V

    const-string v2, "com.ymliberty.app.ACTION_PREV"

    invoke-virtual {v1, v2}, Landroid/content/Intent;->setAction(Ljava/lang/String;)Landroid/content/Intent;

    const/4 v2, 0x1

    const/high16 v3, 0x4000000

    invoke-static {p0, v2, v1, v3}, Landroid/app/PendingIntent;->getService(Landroid/content/Context;ILandroid/content/Intent;I)Landroid/app/PendingIntent;

    move-result-object v1

    new-instance v2, Landroid/content/Intent;

    const-class v3, Lcom/ymliberty/app/MediaPlaybackService;

    invoke-direct {v2, p0, v3}, Landroid/content/Intent;-><init>(Landroid/content/Context;Ljava/lang/Class;)V

    const-string v3, "com.ymliberty.app.ACTION_PLAY_PAUSE"

    invoke-virtual {v2, v3}, Landroid/content/Intent;->setAction(Ljava/lang/String;)Landroid/content/Intent;

    const/4 v3, 0x2

    const/high16 v4, 0x4000000

    invoke-static {p0, v3, v2, v4}, Landroid/app/PendingIntent;->getService(Landroid/content/Context;ILandroid/content/Intent;I)Landroid/app/PendingIntent;

    move-result-object v2

    new-instance v3, Landroid/content/Intent;

    const-class v4, Lcom/ymliberty/app/MediaPlaybackService;

    invoke-direct {v3, p0, v4}, Landroid/content/Intent;-><init>(Landroid/content/Context;Ljava/lang/Class;)V

    const-string v4, "com.ymliberty.app.ACTION_NEXT"

    invoke-virtual {v3, v4}, Landroid/content/Intent;->setAction(Ljava/lang/String;)Landroid/content/Intent;

    const/4 v4, 0x3

    const/high16 v5, 0x4000000

    invoke-static {p0, v4, v3, v5}, Landroid/app/PendingIntent;->getService(Landroid/content/Context;ILandroid/content/Intent;I)Landroid/app/PendingIntent;

    move-result-object v3

    # 4. Notification.Builder
    sget v4, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v5, 0x1a

    if-lt v4, v5, :cond_notif_pre_o

    new-instance v4, Landroid/app/Notification$Builder;

    const-string v5, "ym_media_channel_v3"

    invoke-direct {v4, p0, v5}, Landroid/app/Notification$Builder;-><init>(Landroid/content/Context;Ljava/lang/String;)V

    goto :goto_notif_builder

    :cond_notif_pre_o
    new-instance v4, Landroid/app/Notification$Builder;

    invoke-direct {v4, p0}, Landroid/app/Notification$Builder;-><init>(Landroid/content/Context;)V

    :goto_notif_builder
    new-instance v5, Landroid/app/Notification$MediaStyle;

    invoke-direct {v5}, Landroid/app/Notification$MediaStyle;-><init>()V

    iget-object v6, p0, Lcom/ymliberty/app/MediaPlaybackService;->mMediaSession:Landroid/media/session/MediaSession;

    if-eqz v6, :cond_skip_ms_token

    invoke-virtual {v6}, Landroid/media/session/MediaSession;->getSessionToken()Landroid/media/session/MediaSession$Token;

    move-result-object v6

    invoke-virtual {v5, v6}, Landroid/app/Notification$MediaStyle;->setMediaSession(Landroid/media/session/MediaSession$Token;)Landroid/app/Notification$MediaStyle;

    :cond_skip_ms_token
    const/4 v6, 0x3

    new-array v6, v6, [I

    fill-array-data v6, :array_compact

    invoke-virtual {v5, v6}, Landroid/app/Notification$MediaStyle;->setShowActionsInCompactView([I)Landroid/app/Notification$MediaStyle;

    invoke-virtual {v4, v5}, Landroid/app/Notification$Builder;->setStyle(Landroid/app/Notification$Style;)Landroid/app/Notification$Builder;

    iget-object v5, p0, Lcom/ymliberty/app/MediaPlaybackService;->mTitle:Ljava/lang/String;

    invoke-virtual {v4, v5}, Landroid/app/Notification$Builder;->setContentTitle(Ljava/lang/CharSequence;)Landroid/app/Notification$Builder;

    iget-object v5, p0, Lcom/ymliberty/app/MediaPlaybackService;->mArtist:Ljava/lang/String;

    invoke-virtual {v4, v5}, Landroid/app/Notification$Builder;->setContentText(Ljava/lang/CharSequence;)Landroid/app/Notification$Builder;

    const-string v5, "YM Liberty"

    invoke-virtual {v4, v5}, Landroid/app/Notification$Builder;->setSubText(Ljava/lang/CharSequence;)Landroid/app/Notification$Builder;

    # Small Icon: getIdentifier "ic_notification"
    invoke-virtual {p0}, Landroid/app/Service;->getResources()Landroid/content/res/Resources;

    move-result-object v5

    const-string v6, "ic_notification"

    const-string v7, "drawable"

    invoke-virtual {p0}, Landroid/app/Service;->getPackageName()Ljava/lang/String;

    move-result-object v8

    invoke-virtual {v5, v6, v7, v8}, Landroid/content/res/Resources;->getIdentifier(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)I

    move-result v5

    if-nez v5, :cond_small_icon

    const v5, 0x01080038

    :cond_small_icon
    invoke-virtual {v4, v5}, Landroid/app/Notification$Builder;->setSmallIcon(I)Landroid/app/Notification$Builder;

    # Large Icon: Cover Art
    iget-object v5, p0, Lcom/ymliberty/app/MediaPlaybackService;->mCoverBitmap:Landroid/graphics/Bitmap;

    if-eqz v5, :cond_skip_large_icon

    invoke-virtual {v4, v5}, Landroid/app/Notification$Builder;->setLargeIcon(Landroid/graphics/Bitmap;)Landroid/app/Notification$Builder;

    :cond_skip_large_icon
    invoke-virtual {v4, v0}, Landroid/app/Notification$Builder;->setContentIntent(Landroid/app/PendingIntent;)Landroid/app/Notification$Builder;

    const/4 v0, 0x1

    invoke-virtual {v4, v0}, Landroid/app/Notification$Builder;->setVisibility(I)Landroid/app/Notification$Builder;

    const/4 v0, 0x1

    invoke-virtual {v4, v0}, Landroid/app/Notification$Builder;->setOngoing(Z)Landroid/app/Notification$Builder;

    const/4 v0, 0x0

    invoke-virtual {v4, v0}, Landroid/app/Notification$Builder;->setShowWhen(Z)Landroid/app/Notification$Builder;

    const/4 v0, 0x1

    invoke-virtual {v4, v0}, Landroid/app/Notification$Builder;->setOnlyAlertOnce(Z)Landroid/app/Notification$Builder;

    # Action Prev
    invoke-virtual {p0}, Landroid/app/Service;->getResources()Landroid/content/res/Resources;

    move-result-object v5

    const-string v6, "ic_prev"

    const-string v7, "drawable"

    invoke-virtual {p0}, Landroid/app/Service;->getPackageName()Ljava/lang/String;

    move-result-object v8

    invoke-virtual {v5, v6, v7, v8}, Landroid/content/res/Resources;->getIdentifier(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)I

    move-result v5

    if-nez v5, :cond_has_prev_icon

    const v5, 0x0108003a

    :cond_has_prev_icon
    new-instance v6, Landroid/app/Notification$Action$Builder;

    const-string v7, "Previous"

    invoke-direct {v6, v5, v7, v1}, Landroid/app/Notification$Action$Builder;-><init>(ILjava/lang/CharSequence;Landroid/app/PendingIntent;)V

    invoke-virtual {v6}, Landroid/app/Notification$Action$Builder;->build()Landroid/app/Notification$Action;

    move-result-object v1

    invoke-virtual {v4, v1}, Landroid/app/Notification$Builder;->addAction(Landroid/app/Notification$Action;)Landroid/app/Notification$Builder;

    # Action Play/Pause
    invoke-virtual {p0}, Landroid/app/Service;->getResources()Landroid/content/res/Resources;

    move-result-object v5

    invoke-virtual {p0}, Landroid/app/Service;->getPackageName()Ljava/lang/String;

    move-result-object v6

    const-string v7, "drawable"

    iget-boolean v8, p0, Lcom/ymliberty/app/MediaPlaybackService;->mIsPlaying:Z

    if-eqz v8, :cond_ic_play

    const-string v8, "ic_pause"

    const-string v9, "Pause"

    goto :goto_pp_res

    :cond_ic_play
    const-string v8, "ic_play"

    const-string v9, "Play"

    :goto_pp_res
    invoke-virtual {v5, v8, v7, v6}, Landroid/content/res/Resources;->getIdentifier(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)I

    move-result v5

    if-nez v5, :cond_act_pp

    iget-boolean v5, p0, Lcom/ymliberty/app/MediaPlaybackService;->mIsPlaying:Z

    if-eqz v5, :cond_pp_play_fallback

    const v5, 0x01080037

    goto :cond_act_pp

    :cond_pp_play_fallback
    const v5, 0x01080038

    :cond_act_pp
    new-instance v6, Landroid/app/Notification$Action$Builder;

    invoke-direct {v6, v5, v9, v2}, Landroid/app/Notification$Action$Builder;-><init>(ILjava/lang/CharSequence;Landroid/app/PendingIntent;)V

    invoke-virtual {v6}, Landroid/app/Notification$Action$Builder;->build()Landroid/app/Notification$Action;

    move-result-object v2

    invoke-virtual {v4, v2}, Landroid/app/Notification$Builder;->addAction(Landroid/app/Notification$Action;)Landroid/app/Notification$Builder;

    # Action Next
    invoke-virtual {p0}, Landroid/app/Service;->getResources()Landroid/content/res/Resources;

    move-result-object v5

    const-string v6, "ic_next"

    const-string v7, "drawable"

    invoke-virtual {p0}, Landroid/app/Service;->getPackageName()Ljava/lang/String;

    move-result-object v8

    invoke-virtual {v5, v6, v7, v8}, Landroid/content/res/Resources;->getIdentifier(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)I

    move-result v5

    if-nez v5, :cond_has_next_icon

    const v5, 0x01080039

    :cond_has_next_icon
    new-instance v6, Landroid/app/Notification$Action$Builder;

    const-string v7, "Next"

    invoke-direct {v6, v5, v7, v3}, Landroid/app/Notification$Action$Builder;-><init>(ILjava/lang/CharSequence;Landroid/app/PendingIntent;)V

    invoke-virtual {v6}, Landroid/app/Notification$Action$Builder;->build()Landroid/app/Notification$Action;

    move-result-object v3

    invoke-virtual {v4, v3}, Landroid/app/Notification$Builder;->addAction(Landroid/app/Notification$Action;)Landroid/app/Notification$Builder;

    # Android 12 and earlier derive expanded controls from notification actions.
    sget v5, Landroid/os/Build$VERSION;->SDK_INT:I
    const/16 v6, 0x21
    if-ge v5, v6, :cond_skip_like_notification

    invoke-direct {p0, v4}, Lcom/ymliberty/app/MediaPlaybackService;->addLikeNotificationAction(Landroid/app/Notification$Builder;)V

    :cond_skip_like_notification
    invoke-virtual {v4}, Landroid/app/Notification$Builder;->build()Landroid/app/Notification;

    move-result-object v0

    iget v1, v0, Landroid/app/Notification;->flags:I

    or-int/lit8 v1, v1, 0x22

    iput v1, v0, Landroid/app/Notification;->flags:I

    :try_start_fgs
    sget v1, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v2, 0x1d

    if-lt v1, v2, :cond_fgs_pre_q

    const/16 v1, 0x3e9

    const/4 v2, 0x2

    invoke-virtual {p0, v1, v0, v2}, Landroid/app/Service;->startForeground(ILandroid/app/Notification;I)V

    goto :goto_fgs_done

    :cond_fgs_pre_q
    const/16 v1, 0x3e9

    invoke-virtual {p0, v1, v0}, Landroid/app/Service;->startForeground(ILandroid/app/Notification;)V

    :goto_fgs_done
    :try_end_fgs
    .catch Ljava/lang/Throwable; {:try_start_fgs .. :try_end_fgs} :catch_fgs

    goto :goto_post_notif

    :catch_fgs
    :try_start_fgs_fallback
    const/16 v1, 0x3e9

    invoke-virtual {p0, v1, v0}, Landroid/app/Service;->startForeground(ILandroid/app/Notification;)V
    :try_end_fgs_fallback
    .catch Ljava/lang/Throwable; {:try_start_fgs_fallback .. :try_end_fgs_fallback} :catch_fgs_fallback

    :catch_fgs_fallback
    :goto_post_notif
    # Post via NotificationManager
    const-string v1, "notification"

    invoke-virtual {p0, v1}, Landroid/app/Service;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object v1

    check-cast v1, Landroid/app/NotificationManager;

    if-eqz v1, :cond_exit

    const/16 v2, 0x3e9

    invoke-virtual {v1, v2, v0}, Landroid/app/NotificationManager;->notify(ILandroid/app/Notification;)V

    :cond_exit
    :try_end_0
    .catch Ljava/lang/Throwable; {:try_start_0 .. :try_end_0} :catch_0

    :catch_0
    return-void

    :array_compact
    .array-data 4
        0x0
        0x1
        0x2
    .end array-data
.end method

# virtual methods
.method public onBind(Landroid/content/Intent;)Landroid/os/IBinder;
    .registers 3

    const/4 v0, 0x0

    return-object v0
.end method

.method public applyCoverBitmap(Landroid/graphics/Bitmap;Ljava/lang/String;)V
    .locals 1

    sget-object v0, Lcom/ymliberty/app/MediaPlaybackService;->sInstance:Lcom/ymliberty/app/MediaPlaybackService;
    if-ne p0, v0, :cond_exit

    iget-object v0, p0, Lcom/ymliberty/app/MediaPlaybackService;->mCoverUrl:Ljava/lang/String;
    invoke-virtual {v0, p2}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z
    move-result v0
    if-eqz v0, :cond_exit

    iput-object p1, p0, Lcom/ymliberty/app/MediaPlaybackService;->mCoverBitmap:Landroid/graphics/Bitmap;

    invoke-direct {p0}, Lcom/ymliberty/app/MediaPlaybackService;->updateNotification()V

    :cond_exit
    return-void
.end method

.method public onCoverLoaded(Landroid/graphics/Bitmap;Ljava/lang/String;)V
    .locals 2

    new-instance v0, Landroid/os/Handler;

    invoke-static {}, Landroid/os/Looper;->getMainLooper()Landroid/os/Looper;

    move-result-object v1

    invoke-direct {v0, v1}, Landroid/os/Handler;-><init>(Landroid/os/Looper;)V

    new-instance v1, Lcom/ymliberty/app/CoverUpdateRunnable;

    invoke-direct {v1, p0, p1, p2}, Lcom/ymliberty/app/CoverUpdateRunnable;-><init>(Lcom/ymliberty/app/MediaPlaybackService;Landroid/graphics/Bitmap;Ljava/lang/String;)V

    invoke-virtual {v0, v1}, Landroid/os/Handler;->post(Ljava/lang/Runnable;)Z

    return-void
.end method

.method public onCreate()V
    .registers 6

    invoke-super {p0}, Landroid/app/Service;->onCreate()V

    sput-object p0, Lcom/ymliberty/app/MediaPlaybackService;->sInstance:Lcom/ymliberty/app/MediaPlaybackService;

    const-string v0, "SVC"

    const-string v1, "onCreate"

    invoke-static {v0, v1}, Lcom/ymliberty/app/YMLogger;->log(Ljava/lang/String;Ljava/lang/String;)V

    invoke-direct {p0}, Lcom/ymliberty/app/MediaPlaybackService;->startImmediateForeground()V

    :try_start_0
    const-string v0, "power"

    invoke-virtual {p0, v0}, Landroid/app/Service;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Landroid/os/PowerManager;

    if-eqz v0, :cond_18

    const/4 v1, 0x1

    const-string v2, "YMLiberty:AudioLock"

    invoke-virtual {v0, v1, v2}, Landroid/os/PowerManager;->newWakeLock(ILjava/lang/String;)Landroid/os/PowerManager$WakeLock;

    move-result-object v0

    iput-object v0, p0, Lcom/ymliberty/app/MediaPlaybackService;->mWakeLock:Landroid/os/PowerManager$WakeLock;

    # The lock is intentionally NOT acquired here. updateWakeLock() acquires it
    # only while audio is actually playing.
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    :catch_0
    :cond_18

    :try_start_icon
    invoke-virtual {p0}, Landroid/app/Service;->getResources()Landroid/content/res/Resources;

    move-result-object v0

    invoke-virtual {p0}, Landroid/app/Service;->getApplicationInfo()Landroid/content/pm/ApplicationInfo;

    move-result-object v1

    iget v1, v1, Landroid/content/pm/ApplicationInfo;->icon:I

    invoke-static {v0, v1}, Landroid/graphics/BitmapFactory;->decodeResource(Landroid/content/res/Resources;I)Landroid/graphics/Bitmap;

    move-result-object v0

    iput-object v0, p0, Lcom/ymliberty/app/MediaPlaybackService;->mCoverBitmap:Landroid/graphics/Bitmap;
    :try_end_icon
    .catch Ljava/lang/Exception; {:try_start_icon .. :try_end_icon} :catch_icon

    :catch_icon
    :try_start_1
    sget v0, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v1, 0x15

    if-lt v0, v1, :cond_34

    new-instance v0, Landroid/media/session/MediaSession;

    const-string v1, "YMLiberty"

    invoke-direct {v0, p0, v1}, Landroid/media/session/MediaSession;-><init>(Landroid/content/Context;Ljava/lang/String;)V

    iput-object v0, p0, Lcom/ymliberty/app/MediaPlaybackService;->mMediaSession:Landroid/media/session/MediaSession;

    const/4 v1, 0x3

    invoke-virtual {v0, v1}, Landroid/media/session/MediaSession;->setFlags(I)V

    new-instance v1, Lcom/ymliberty/app/MediaSessionCallback;

    invoke-direct {v1}, Lcom/ymliberty/app/MediaSessionCallback;-><init>()V

    invoke-virtual {v0, v1}, Landroid/media/session/MediaSession;->setCallback(Landroid/media/session/MediaSession$Callback;)V

    # Tapping the lock-screen / Android Auto artwork used to do nothing.
    # Point the session at MainActivity so it reopens the app.
    new-instance v2, Landroid/content/Intent;

    const-class v3, Lcom/ymliberty/app/MainActivity;

    invoke-direct {v2, p0, v3}, Landroid/content/Intent;-><init>(Landroid/content/Context;Ljava/lang/Class;)V

    const/high16 v3, 0x14000000

    invoke-virtual {v2, v3}, Landroid/content/Intent;->setFlags(I)Landroid/content/Intent;

    const/4 v3, 0x0

    # FLAG_IMMUTABLE (0x4000000) is mandatory from Android 12: passing 0 makes
    # PendingIntent.getActivity throw IllegalArgumentException.
    const/high16 v4, 0x4000000

    invoke-static {p0, v3, v2, v4}, Landroid/app/PendingIntent;->getActivity(Landroid/content/Context;ILandroid/content/Intent;I)Landroid/app/PendingIntent;

    move-result-object v2

    invoke-virtual {v0, v2}, Landroid/media/session/MediaSession;->setSessionActivity(Landroid/app/PendingIntent;)V

    const/4 v1, 0x1

    invoke-virtual {v0, v1}, Landroid/media/session/MediaSession;->setActive(Z)V
    :try_end_1
    .catch Ljava/lang/Exception; {:try_start_1 .. :try_end_1} :catch_1

    :catch_1
    :cond_34
    :try_start_noisy
    new-instance v0, Lcom/ymliberty/app/NoisyAudioReceiver;

    invoke-direct {v0}, Lcom/ymliberty/app/NoisyAudioReceiver;-><init>()V

    iput-object v0, p0, Lcom/ymliberty/app/MediaPlaybackService;->mNoisyReceiver:Lcom/ymliberty/app/NoisyAudioReceiver;

    new-instance v1, Landroid/content/IntentFilter;

    const-string v2, "android.media.AUDIO_BECOMING_NOISY"

    invoke-direct {v1, v2}, Landroid/content/IntentFilter;-><init>(Ljava/lang/String;)V

    const-string v2, "android.intent.action.HEADSET_PLUG"
    invoke-virtual {v1, v2}, Landroid/content/IntentFilter;->addAction(Ljava/lang/String;)V

    invoke-virtual {p0, v0, v1}, Landroid/content/Context;->registerReceiver(Landroid/content/BroadcastReceiver;Landroid/content/IntentFilter;)Landroid/content/Intent;
    :try_end_noisy
    .catch Ljava/lang/Exception; {:try_start_noisy .. :try_end_noisy} :catch_noisy

    :catch_noisy
    :try_start_audio_callback
    const-string v0, "audio"
    invoke-virtual {p0, v0}, Landroid/app/Service;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;
    move-result-object v0
    check-cast v0, Landroid/media/AudioManager;
    iput-object v0, p0, Lcom/ymliberty/app/MediaPlaybackService;->mAudioManager:Landroid/media/AudioManager;
    new-instance v1, Lcom/ymliberty/app/AudioOutputDeviceCallback;
    invoke-direct {v1}, Lcom/ymliberty/app/AudioOutputDeviceCallback;-><init>()V
    iput-object v1, p0, Lcom/ymliberty/app/MediaPlaybackService;->mAudioDeviceCallback:Lcom/ymliberty/app/AudioOutputDeviceCallback;
    const/4 v2, 0x0
    invoke-virtual {v0, v1, v2}, Landroid/media/AudioManager;->registerAudioDeviceCallback(Landroid/media/AudioDeviceCallback;Landroid/os/Handler;)V
    :try_end_audio_callback
    .catch Ljava/lang/Exception; {:try_start_audio_callback .. :try_end_audio_callback} :catch_audio_callback
    goto :audio_callback_done
    :catch_audio_callback
    move-exception v0
    :audio_callback_done

    :try_start_init_fgs
    invoke-direct {p0}, Lcom/ymliberty/app/MediaPlaybackService;->updateNotification()V
    :try_end_init_fgs
    .catch Ljava/lang/Throwable; {:try_start_init_fgs .. :try_end_init_fgs} :catch_init_fgs

    :catch_init_fgs
    return-void
.end method

.method public onDestroy()V
    .registers 4

    invoke-direct {p0}, Lcom/ymliberty/app/MediaPlaybackService;->cancelIdleShutdown()V

    iget-object v0, p0, Lcom/ymliberty/app/MediaPlaybackService;->mNoisyReceiver:Lcom/ymliberty/app/NoisyAudioReceiver;

    if-eqz v0, :cond_noisy_skip

    :try_start_noisy_unreg
    invoke-virtual {p0, v0}, Landroid/content/Context;->unregisterReceiver(Landroid/content/BroadcastReceiver;)V

    const/4 v0, 0x0

    iput-object v0, p0, Lcom/ymliberty/app/MediaPlaybackService;->mNoisyReceiver:Lcom/ymliberty/app/NoisyAudioReceiver;
    :try_end_noisy_unreg
    .catch Ljava/lang/Exception; {:try_start_noisy_unreg .. :try_end_noisy_unreg} :catch_noisy_unreg

    :catch_noisy_unreg
    :cond_noisy_skip
    iget-object v0, p0, Lcom/ymliberty/app/MediaPlaybackService;->mAudioManager:Landroid/media/AudioManager;
    iget-object v1, p0, Lcom/ymliberty/app/MediaPlaybackService;->mAudioDeviceCallback:Lcom/ymliberty/app/AudioOutputDeviceCallback;
    if-eqz v0, :cond_audio_callback_skip
    if-eqz v1, :cond_audio_callback_skip
    :try_start_audio_unreg
    invoke-virtual {v0, v1}, Landroid/media/AudioManager;->unregisterAudioDeviceCallback(Landroid/media/AudioDeviceCallback;)V
    :try_end_audio_unreg
    .catch Ljava/lang/Exception; {:try_start_audio_unreg .. :try_end_audio_unreg} :catch_audio_unreg
    :catch_audio_unreg
    :cond_audio_callback_skip
    const/4 v0, 0x0
    iput-object v0, p0, Lcom/ymliberty/app/MediaPlaybackService;->mAudioManager:Landroid/media/AudioManager;
    iput-object v0, p0, Lcom/ymliberty/app/MediaPlaybackService;->mAudioDeviceCallback:Lcom/ymliberty/app/AudioOutputDeviceCallback;

    iget-object v0, p0, Lcom/ymliberty/app/MediaPlaybackService;->mWakeLock:Landroid/os/PowerManager$WakeLock;

    if-eqz v0, :cond_d

    :try_start_0
    invoke-virtual {v0}, Landroid/os/PowerManager$WakeLock;->isHeld()Z

    move-result v0

    if-eqz v0, :cond_d

    iget-object v0, p0, Lcom/ymliberty/app/MediaPlaybackService;->mWakeLock:Landroid/os/PowerManager$WakeLock;

    invoke-virtual {v0}, Landroid/os/PowerManager$WakeLock;->release()V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    :catch_0
    :cond_d

    iget-object v0, p0, Lcom/ymliberty/app/MediaPlaybackService;->mMediaSession:Landroid/media/session/MediaSession;

    if-eqz v0, :cond_1c

    :try_start_1
    const/4 v1, 0x0

    invoke-virtual {v0, v1}, Landroid/media/session/MediaSession;->setActive(Z)V

    iget-object v0, p0, Lcom/ymliberty/app/MediaPlaybackService;->mMediaSession:Landroid/media/session/MediaSession;

    invoke-virtual {v0}, Landroid/media/session/MediaSession;->release()V
    :try_end_1
    .catch Ljava/lang/Exception; {:try_start_1 .. :try_end_1} :catch_1

    :catch_1
    :cond_1c
    const/4 v0, 0x0

    sput-object v0, Lcom/ymliberty/app/MediaPlaybackService;->sInstance:Lcom/ymliberty/app/MediaPlaybackService;

    invoke-super {p0}, Landroid/app/Service;->onDestroy()V

    return-void
.end method

.method public onStartCommand(Landroid/content/Intent;II)I
    .registers 9

    if-eqz p1, :cond_71

    invoke-virtual {p1}, Landroid/content/Intent;->getAction()Ljava/lang/String;

    move-result-object v0

    if-eqz v0, :cond_71

    const-string v1, "com.ymliberty.app.ACTION_UPDATE"

    invoke-virtual {v1, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-eqz v1, :cond_53

    const-string v0, "title"

    invoke-virtual {p1, v0}, Landroid/content/Intent;->getStringExtra(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    if-eqz v0, :cond_1a

    iput-object v0, p0, Lcom/ymliberty/app/MediaPlaybackService;->mTitle:Ljava/lang/String;

    :cond_1a
    const-string v0, "artist"

    invoke-virtual {p1, v0}, Landroid/content/Intent;->getStringExtra(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    if-eqz v0, :cond_24

    iput-object v0, p0, Lcom/ymliberty/app/MediaPlaybackService;->mArtist:Ljava/lang/String;

    :cond_24
    const-string v0, "likeAction"

    invoke-virtual {p1, v0}, Landroid/content/Intent;->getStringExtra(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    iput-object v0, p0, Lcom/ymliberty/app/MediaPlaybackService;->mLikeAction:Ljava/lang/String;

    const-string v0, "isPlaying"

    const/4 v1, 0x0

    invoke-virtual {p1, v0, v1}, Landroid/content/Intent;->getBooleanExtra(Ljava/lang/String;Z)Z

    move-result v0

    iput-boolean v0, p0, Lcom/ymliberty/app/MediaPlaybackService;->mIsPlaying:Z

    const-string v0, "positionMs"

    const/4 v1, 0x0

    invoke-virtual {p1, v0, v1}, Landroid/content/Intent;->getIntExtra(Ljava/lang/String;I)I

    move-result v0

    int-to-long v0, v0

    iput-wide v0, p0, Lcom/ymliberty/app/MediaPlaybackService;->mPositionMs:J

    const-string v0, "durationMs"

    const/4 v1, 0x0

    invoke-virtual {p1, v0, v1}, Landroid/content/Intent;->getIntExtra(Ljava/lang/String;I)I

    move-result v0

    int-to-long v0, v0

    iput-wide v0, p0, Lcom/ymliberty/app/MediaPlaybackService;->mDurationMs:J

    const-string v0, "coverUrl"

    invoke-virtual {p1, v0}, Landroid/content/Intent;->getStringExtra(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    if-eqz v0, :cond_4f

    iget-object v1, p0, Lcom/ymliberty/app/MediaPlaybackService;->mCoverUrl:Ljava/lang/String;

    invoke-virtual {v0, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-nez v1, :cond_4f

    iput-object v0, p0, Lcom/ymliberty/app/MediaPlaybackService;->mCoverUrl:Ljava/lang/String;

    const/4 v1, 0x0
    iput-object v1, p0, Lcom/ymliberty/app/MediaPlaybackService;->mCoverBitmap:Landroid/graphics/Bitmap;

    invoke-virtual {v0}, Ljava/lang/String;->isEmpty()Z
    move-result v1
    if-nez v1, :cond_4f

    new-instance v1, Ljava/lang/Thread;

    new-instance v2, Lcom/ymliberty/app/CoverLoaderRunnable;

    invoke-direct {v2, p0, v0}, Lcom/ymliberty/app/CoverLoaderRunnable;-><init>(Lcom/ymliberty/app/MediaPlaybackService;Ljava/lang/String;)V

    invoke-direct {v1, v2}, Ljava/lang/Thread;-><init>(Ljava/lang/Runnable;)V

    invoke-virtual {v1}, Ljava/lang/Thread;->start()V

    :cond_4f
    invoke-direct {p0}, Lcom/ymliberty/app/MediaPlaybackService;->updateNotification()V

    const/4 v0, 0x1

    return v0

    :cond_53
    const-string v1, "com.ymliberty.app.ACTION_PLAY_PAUSE"

    invoke-virtual {v1, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-eqz v1, :cond_63

    const/4 v2, 0x0
    iput-boolean v2, p0, Lcom/ymliberty/app/MediaPlaybackService;->mNoisyResumePending:Z

    const-string v0, "play_pause"

    invoke-static {v0}, Lcom/ymliberty/app/MainActivity;->onMediaAction(Ljava/lang/String;)V

    iget-boolean v0, p0, Lcom/ymliberty/app/MediaPlaybackService;->mIsPlaying:Z

    xor-int/lit8 v0, v0, 0x1

    iput-boolean v0, p0, Lcom/ymliberty/app/MediaPlaybackService;->mIsPlaying:Z

    invoke-direct {p0}, Lcom/ymliberty/app/MediaPlaybackService;->updateNotification()V

    const/4 v0, 0x1

    return v0

    :cond_63
    const-string v1, "com.ymliberty.app.ACTION_NEXT"

    invoke-virtual {v1, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-eqz v1, :cond_72

    const-string v0, "next"

    invoke-static {v0}, Lcom/ymliberty/app/MainActivity;->onMediaAction(Ljava/lang/String;)V

    const/4 v0, 0x1

    return v0

    :cond_72
    invoke-virtual {p0, v0}, Lcom/ymliberty/app/MediaPlaybackService;->dispatchLikeAction(Ljava/lang/String;)Z

    move-result v1

    if-eqz v1, :cond_prev

    const/4 v0, 0x1

    return v0

    :cond_prev
    const-string v1, "com.ymliberty.app.ACTION_PREV"

    invoke-virtual {v1, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-eqz v0, :cond_71

    const-string v0, "prev"

    invoke-static {v0}, Lcom/ymliberty/app/MainActivity;->onMediaAction(Ljava/lang/String;)V

    const/4 v0, 0x1

    return v0

    :cond_71
    invoke-direct {p0}, Lcom/ymliberty/app/MediaPlaybackService;->updateNotification()V

    const/4 v0, 0x1

    return v0
.end method

.method public onSeek(J)V
    .locals 0

    iput-wide p1, p0, Lcom/ymliberty/app/MediaPlaybackService;->mPositionMs:J

    invoke-direct {p0}, Lcom/ymliberty/app/MediaPlaybackService;->updatePlaybackState()V

    return-void
.end method

.method private updatePlaybackState()V
    .locals 6

    iget-object v0, p0, Lcom/ymliberty/app/MediaPlaybackService;->mMediaSession:Landroid/media/session/MediaSession;

    if-eqz v0, :cond_exit

    new-instance v1, Landroid/media/session/PlaybackState$Builder;

    invoke-direct {v1}, Landroid/media/session/PlaybackState$Builder;-><init>()V

    # Preserve the transport controls when publishing position or like changes.
    const-wide/16 v2, 0x377

    invoke-virtual {v1, v2, v3}, Landroid/media/session/PlaybackState$Builder;->setActions(J)Landroid/media/session/PlaybackState$Builder;

    invoke-direct {p0}, Lcom/ymliberty/app/MediaPlaybackService;->buildLikeAction()Landroid/media/session/PlaybackState$CustomAction;

    move-result-object v2

    if-eqz v2, :cond_state

    invoke-virtual {v1, v2}, Landroid/media/session/PlaybackState$Builder;->addCustomAction(Landroid/media/session/PlaybackState$CustomAction;)Landroid/media/session/PlaybackState$Builder;

    :cond_state
    iget-boolean v2, p0, Lcom/ymliberty/app/MediaPlaybackService;->mIsPlaying:Z

    if-eqz v2, :cond_paused

    const/4 v2, 0x3

    const/high16 v5, 0x3f800000    # 1.0f

    goto :goto_state

    :cond_paused
    const/4 v2, 0x2

    const/4 v5, 0x0

    :goto_state
    iget-wide v3, p0, Lcom/ymliberty/app/MediaPlaybackService;->mPositionMs:J

    invoke-virtual/range {v1 .. v5}, Landroid/media/session/PlaybackState$Builder;->setState(IJF)Landroid/media/session/PlaybackState$Builder;

    invoke-virtual {v1}, Landroid/media/session/PlaybackState$Builder;->build()Landroid/media/session/PlaybackState;

    move-result-object v1

    invoke-virtual {v0, v1}, Landroid/media/session/MediaSession;->setPlaybackState(Landroid/media/session/PlaybackState;)V

    :cond_exit
    return-void
.end method

.method private buildLikeAction()Landroid/media/session/PlaybackState$CustomAction;
    .locals 6

    iget-object v0, p0, Lcom/ymliberty/app/MediaPlaybackService;->mLikeAction:Ljava/lang/String;
    invoke-static {v0}, Landroid/text/TextUtils;->isEmpty(Ljava/lang/CharSequence;)Z
    move-result v1
    if-nez v1, :cond_no_action

    const-string v1, "unlike:"
    invoke-virtual {v0, v1}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z
    move-result v1
    if-eqz v1, :cond_unliked

    const-string v1, "ic_heart_filled"
    const-string v2, "Убрать лайк"
    goto :goto_icon

    :cond_unliked
    const-string v1, "ic_heart_outline"
    const-string v2, "Поставить лайк"

    :goto_icon
    invoke-virtual {p0}, Landroid/app/Service;->getResources()Landroid/content/res/Resources;
    move-result-object v3
    invoke-virtual {p0}, Landroid/app/Service;->getPackageName()Ljava/lang/String;
    move-result-object v4
    const-string v5, "drawable"
    invoke-virtual {v3, v1, v5, v4}, Landroid/content/res/Resources;->getIdentifier(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)I
    move-result v1
    if-eqz v1, :cond_no_action

    new-instance v3, Landroid/media/session/PlaybackState$CustomAction$Builder;
    invoke-direct {v3, v0, v2, v1}, Landroid/media/session/PlaybackState$CustomAction$Builder;-><init>(Ljava/lang/String;Ljava/lang/CharSequence;I)V
    invoke-virtual {v3}, Landroid/media/session/PlaybackState$CustomAction$Builder;->build()Landroid/media/session/PlaybackState$CustomAction;
    move-result-object v0
    return-object v0

    :cond_no_action
    const/4 v0, 0x0
    return-object v0
.end method

.method private addLikeNotificationAction(Landroid/app/Notification$Builder;)V
    .locals 5

    invoke-direct {p0}, Lcom/ymliberty/app/MediaPlaybackService;->buildLikeAction()Landroid/media/session/PlaybackState$CustomAction;
    move-result-object v0
    if-eqz v0, :cond_exit

    new-instance v1, Landroid/content/Intent;
    const-class v2, Lcom/ymliberty/app/MediaPlaybackService;
    invoke-direct {v1, p0, v2}, Landroid/content/Intent;-><init>(Landroid/content/Context;Ljava/lang/Class;)V
    invoke-virtual {v0}, Landroid/media/session/PlaybackState$CustomAction;->getAction()Ljava/lang/String;
    move-result-object v2
    invoke-virtual {v1, v2}, Landroid/content/Intent;->setAction(Ljava/lang/String;)Landroid/content/Intent;

    const/4 v2, 0x4
    const/high16 v3, 0x4000000
    invoke-static {p0, v2, v1, v3}, Landroid/app/PendingIntent;->getService(Landroid/content/Context;ILandroid/content/Intent;I)Landroid/app/PendingIntent;
    move-result-object v1

    invoke-virtual {v0}, Landroid/media/session/PlaybackState$CustomAction;->getIcon()I
    move-result v2
    invoke-virtual {v0}, Landroid/media/session/PlaybackState$CustomAction;->getName()Ljava/lang/CharSequence;
    move-result-object v3

    new-instance v4, Landroid/app/Notification$Action$Builder;
    invoke-direct {v4, v2, v3, v1}, Landroid/app/Notification$Action$Builder;-><init>(ILjava/lang/CharSequence;Landroid/app/PendingIntent;)V
    invoke-virtual {v4}, Landroid/app/Notification$Action$Builder;->build()Landroid/app/Notification$Action;
    move-result-object v0
    invoke-virtual {p1, v0}, Landroid/app/Notification$Builder;->addAction(Landroid/app/Notification$Action;)Landroid/app/Notification$Builder;

    :cond_exit
    return-void
.end method

.method dispatchLikeAction(Ljava/lang/String;)Z
    .locals 1

    invoke-static {p1}, Landroid/text/TextUtils;->isEmpty(Ljava/lang/CharSequence;)Z
    move-result v0
    if-nez v0, :cond_ignored

    iget-object v0, p0, Lcom/ymliberty/app/MediaPlaybackService;->mLikeAction:Ljava/lang/String;
    invoke-virtual {p1, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z
    move-result v0
    if-eqz v0, :cond_ignored

    invoke-static {p1}, Lcom/ymliberty/app/MainActivity;->onMediaAction(Ljava/lang/String;)V
    const/4 v0, 0x1
    return v0

    :cond_ignored
    const/4 v0, 0x0
    return v0
.end method
