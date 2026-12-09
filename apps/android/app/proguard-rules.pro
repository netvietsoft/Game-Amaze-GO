# NextAI Amaze GO! - R8 / ProGuard Security & Optimization Rules

# Keep Google Play Billing v9.1.0 classes & AIDL interfaces
-keep class com.android.vending.billing.** { *; }
-keep class com.android.billingclient.** { *; }

# Keep NextAI core domain models & billing manager
-keep class com.nextai.amaze.engine.** { *; }
-keep class com.nextai.amaze.billing.** { *; }
-keep class com.nextai.amaze.ads.** { *; }

# Strip debug/verbose logging in production release builds to prevent data leakage
-assumenosideeffects class android.util.Log {
    public static boolean isLoggable(java.lang.String, int);
    public static int v(...);
    public static int d(...);
}
