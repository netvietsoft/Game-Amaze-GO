package com.nextai.amaze.audio

import android.content.Context
import android.media.MediaPlayer

/**
 * Plays extracted audio cues from assets/audio (bgm.mp3, click.mp3, win.mp3, combo_1..7.mp3).
 */
class NextAiSoundManager(private val context: Context) {
    var soundEnabled: Boolean = true
    var bgmEnabled: Boolean = true
    private var bgmPlayer: MediaPlayer? = null

    fun playComboSound(comboStep: Int) {
        if (!soundEnabled) return
        val clamped = comboStep.coerceIn(1, 7)
        playAsset("audio/combo_${clamped}.mp3")
    }

    fun playClick() {
        if (soundEnabled) playAsset("audio/click.mp3")
    }

    fun playVictory() {
        if (soundEnabled) playAsset("audio/win.mp3")
    }

    private fun playAsset(assetPath: String) {
        try {
            val afd = context.assets.openFd(assetPath)
            val mp = MediaPlayer()
            mp.setDataSource(afd.fileDescriptor, afd.startOffset, afd.length)
            afd.close()
            mp.setOnCompletionListener { it.release() }
            mp.prepare()
            mp.start()
        } catch (_: Exception) {
        }
    }

    fun release() {
        try {
            bgmPlayer?.release()
            bgmPlayer = null
        } catch (_: Exception) {
        }
    }
}
