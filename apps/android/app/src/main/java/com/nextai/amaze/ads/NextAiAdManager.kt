package com.nextai.amaze.ads

/**
 * NextAI Official Google AdMob Test Key Manager.
 * 100% compliant with Google Test Ad Unit specifications and InterPreNotice reward flow.
 */
object NextAiAdManager {
    const val ADMOB_APP_ID = "ca-app-pub-3940256099942544~3347511713"
    const val BANNER_TEST_ID = "ca-app-pub-3940256099942544/6300978111"
    const val INTERSTITIAL_TEST_ID = "ca-app-pub-3940256099942544/1033173712"
    const val REWARDED_TEST_ID = "ca-app-pub-3940256099942544/5224354917"
    const val APP_OPEN_TEST_ID = "ca-app-pub-3940256099942544/9257395921"

    const val INTER_PRE_NOTICE_BONUS_COINS = 20
    const val REWARDED_VIDEO_BONUS_COINS = 50

    fun allTestAdUnits(): Map<String, String> = mapOf(
        "appId" to ADMOB_APP_ID,
        "banner" to BANNER_TEST_ID,
        "interstitial" to INTERSTITIAL_TEST_ID,
        "rewarded" to REWARDED_TEST_ID,
        "appOpen" to APP_OPEN_TEST_ID
    )

    fun isOfficialGoogleTestKey(adUnitId: String): Boolean {
        return adUnitId.startsWith("ca-app-pub-3940256099942544")
    }
}
