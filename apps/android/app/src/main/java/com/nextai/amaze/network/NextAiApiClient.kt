package com.nextai.amaze.network

import java.io.OutputStreamWriter
import java.net.HttpURLConnection
import java.net.URL
import kotlin.concurrent.thread

/**
 * Internal Self-Hosted NextAI Backend API Client.
 * Replaces all external third-party SDK calls with internal /api/v1/ endpoints.
 */
object NextAiApiClient {
    var baseUrl: String = "http://10.0.2.2:4120"

    fun syncPlayerStateAsync(
        playerId: String,
        coins: Int,
        cohort: String,
        level: Int,
        onResult: (Boolean, String) -> Unit
    ) {
        thread {
            try {
                val url = URL("$baseUrl/api/v1/players/sync")
                val conn = (url.openConnection() as HttpURLConnection).apply {
                    requestMethod = "POST"
                    connectTimeout = 2500
                    readTimeout = 2500
                    doOutput = true
                    setRequestProperty("Content-Type", "application/json; charset=utf-8")
                }
                val payload = "{\"playerId\":\"$playerId\",\"coins\":$coins,\"cohort\":\"$cohort\",\"level\":$level}"
                OutputStreamWriter(conn.outputStream, Charsets.UTF_8).use { it.write(payload) }
                val code = conn.responseCode
                onResult(code in 200..299, if (code in 200..299) "Synced ($code)" else "HTTP $code")
            } catch (e: Exception) {
                onResult(false, "Offline Ready")
            }
        }
    }
}
