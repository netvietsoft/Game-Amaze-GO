package com.nextai.amaze

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import com.nextai.amaze.audio.NextAiSoundManager
import com.nextai.amaze.ui.AmazeGoApp

class MainActivity : ComponentActivity() {
    private var soundManager: NextAiSoundManager? = null

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        soundManager = NextAiSoundManager(this)
        setContent {
            AmazeGoApp(soundManager = soundManager)
        }
    }

    override fun onDestroy() {
        soundManager?.release()
        super.onDestroy()
    }
}
