package com.nextai.amaze

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import com.nextai.amaze.audio.NextAiSoundManager
import com.nextai.amaze.billing.NextAiBillingManager
import com.nextai.amaze.ui.AmazeGoApp

class MainActivity : ComponentActivity() {
    private var soundManager: NextAiSoundManager? = null
    private var billingManager: NextAiBillingManager? = null

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        soundManager = NextAiSoundManager(this)
        billingManager = NextAiBillingManager(this) { _, _, _ -> }.also {
            it.startConnection()
        }
        setContent {
            AmazeGoApp(
                soundManager = soundManager,
                billingManager = billingManager,
                activity = this
            )
        }
    }

    override fun onDestroy() {
        billingManager?.release()
        soundManager?.release()
        super.onDestroy()
    }
}
