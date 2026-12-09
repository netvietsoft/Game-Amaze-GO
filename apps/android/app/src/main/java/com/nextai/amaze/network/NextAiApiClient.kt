package com.nextai.amaze.network

import org.json.JSONObject
import java.io.OutputStreamWriter
import java.net.HttpURLConnection
import java.net.URL
import javax.net.ssl.HttpsURLConnection
import kotlin.concurrent.thread

/**
 * Internal Self-Hosted NextAI Backend API Client.
 * Enforces HTTPS TLS transport and structured JSON serialization for Google Play
 * Device and Network Abuse policy compliance.
 */
object NextAiApiClient {
    var baseUrl: String = "https://api.nextai.global"

    fun syncPlayerStateAsync(
        playerId: String,
        coins: Int,
        cohort: String,
        level: Int,
        onResult: (Boolean, String) -> Unit
    ) {
        thread {
            try {
                val safeBase = baseUrl.trimEnd('/')
                if (!safeBase.startsWith("https://")) {
                    onResult(false, "Offline Safe Mode (HTTPS Required)")
                    return@thread
                }
                val url = URL("$safeBase/api/v1/players/sync")
                val conn = (url.openConnection() as HttpsURLConnection).apply {
                    requestMethod = "POST"
                    connectTimeout = 2500
                    readTimeout = 2500
                    doOutput = true
                    useCaches = false
                    setRequestProperty("Content-Type", "application/json; charset=utf-8")
                }
                val payload = JSONObject().apply {
                    put("playerId", playerId.take(64))
                    put("coins", coins.coerceAtLeast(0))
                    put("cohort", cohort.take(32))
                    put("level", level.coerceAtLeast(1))
                }.toString()
                OutputStreamWriter(conn.outputStream, Charsets.UTF_8).use { it.write(payload) }
                val code = conn.responseCode
                onResult(code in 200..299, if (code in 200..299) "Synced ($code)" else "HTTP $code")
            } catch (_: Exception) {
                onResult(false, "Offline Ready")
            }
        }
    }
}
