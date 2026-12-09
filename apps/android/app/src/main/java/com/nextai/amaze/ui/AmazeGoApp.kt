package com.nextai.amaze.ui

import android.annotation.SuppressLint
import android.app.Activity
import android.os.Build
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView
import com.nextai.amaze.ads.NextAiAdManager
import com.nextai.amaze.audio.NextAiSoundManager
import com.nextai.amaze.billing.NextAiBillingManager
import com.nextai.amaze.engine.*
import com.nextai.amaze.network.NextAiApiClient
import kotlin.math.cos
import kotlin.math.sin

private val TILE_PALETTE = listOf(
    Color(0xFFFF595E),
    Color(0xFFFFCA3A),
    Color(0xFF8AC926),
    Color(0xFF1982C4),
    Color(0xFF6A4C93),
    Color(0xFFFF924C)
)

@Composable
fun AmazeGoApp(
    soundManager: NextAiSoundManager? = null,
    billingManager: NextAiBillingManager? = null,
    activity: Activity? = null
) {
    var cohort by remember { mutableStateOf(AbCohortStyle.STYLE_1) }
    var selectedTab by remember { mutableStateOf(0) }
    var currentMode by remember { mutableStateOf(GameMode.CLASSIC_2D) }
    var level by remember { mutableStateOf(1) }
    var coins by remember { mutableStateOf(1450) }
    var hearts by remember { mutableStateOf(3) }
    var combo by remember { mutableStateOf(0) }
    var statusBanner by remember { mutableStateOf("Tap unblocked arrows to clear the board!") }
    var syncStatus by remember { mutableStateOf("Ready") }
    var iqProfile by remember { mutableStateOf(IqRadarProfile()) }

    val gridSize = if (currentMode == GameMode.ARROW_CLASH) 6 else 5
    var board by remember(currentMode, level) {
        mutableStateOf(AmazeGameEngine.generateBoard(currentMode, level, gridSize, gridSize))
    }
    var clashDock by remember(currentMode, level) { mutableStateOf(listOf<Int>()) }
    var bossHp by remember(currentMode, level) { mutableStateOf(100) }
    var sharkSurvivors by remember(currentMode, level) { mutableStateOf(100) }
    var pinataMeter by remember(currentMode, level) { mutableStateOf(0) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(cohort.bgMain)
            .systemBarsPadding()
            .padding(horizontal = if (selectedTab == 0) 0.dp else 8.dp, vertical = if (selectedTab == 0) 0.dp else 6.dp)
    ) {
        // Top HUD Bar (shown on Native Compose tabs 1..4)
        if (selectedTab != 0) {
            Card(
                colors = CardDefaults.cardColors(containerColor = cohort.bgCard),
                shape = RoundedCornerShape(16.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(12.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column {
                            Text(
                                text = "Amaze GO",
                                color = cohort.textMain,
                                fontSize = 18.sp,
                                fontWeight = FontWeight.Black
                            )
                            Text(
                                text = "com.nextai.amaze v1.35.0 • Lv.$level • $syncStatus",
                                color = cohort.textMuted,
                                fontSize = 11.sp
                            )
                        }
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            Text(text = "🪙 $coins", color = cohort.accentPrimary, fontWeight = FontWeight.Bold)
                            Text(text = "❤ $hearts", color = Color(0xFFEF4444), fontWeight = FontWeight.Bold)
                        }
                    }
                    Spacer(modifier = Modifier.height(8.dp))
                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        AbCohortStyle.values().forEach { style ->
                            Button(
                                onClick = { cohort = style },
                                colors = ButtonDefaults.buttonColors(
                                    containerColor = if (cohort == style) cohort.accentPrimary else cohort.bgMain
                                ),
                                contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp),
                                modifier = Modifier.height(30.dp)
                            ) {
                                Text(
                                    text = style.id,
                                    color = if (cohort == style) Color.Black else cohort.textMain,
                                    fontSize = 11.sp,
                                    fontWeight = FontWeight.Bold
                                )
                            }
                        }
                    }
                }
            }

            Spacer(modifier = Modifier.height(8.dp))
        }

        // Main Content Area
        Box(modifier = Modifier.weight(1f).fillMaxWidth()) {
            when (selectedTab) {
                0 -> FullRealAssetWebViewScreen()
                1 -> PlayBoardScreen(
                    cohort = cohort,
                    mode = currentMode,
                    level = level,
                    gridSize = gridSize,
                    board = board,
                    clashDock = clashDock,
                    bossHp = bossHp,
                    sharkSurvivors = sharkSurvivors,
                    pinataMeter = pinataMeter,
                    statusBanner = statusBanner,
                    onTileClick = { tile ->
                        val blocker = AmazeGameEngine.findBlockingTile(
                            tile = tile,
                            board = board,
                            rows = gridSize,
                            cols = gridSize,
                            respect3DLayer = currentMode == GameMode.ARROW_3D
                        )
                        if (blocker != null) {
                            combo = 0
                            hearts = (hearts - 1).coerceAtLeast(1)
                            statusBanner = "Blocked by (${blocker.col + 1}, ${blocker.row + 1})! -1 Heart"
                            soundManager?.playClick()
                        } else {
                            combo += 1
                            coins += if (currentMode == GameMode.ONE_LIFE) 15 else 6
                            soundManager?.playComboSound(combo)
                            var updated = board.map {
                                if (it.id == tile.id) it.copy(cleared = true) else it
                            }
                            if (tile.special == SpecialArrowType.BOMB) {
                                updated = updated.map {
                                    if (kotlin.math.abs(it.row - tile.row) <= 1 && kotlin.math.abs(it.col - tile.col) <= 1)
                                        it.copy(cleared = true)
                                    else it
                                }
                            } else if (tile.special == SpecialArrowType.ROTATOR) {
                                val dirs = Direction8.values()
                                updated = updated.map {
                                    if (!it.cleared) it.copy(direction = dirs[(it.direction.ordinal + 1) % dirs.size])
                                    else it
                                }
                            }
                            if (currentMode == GameMode.ARROW_CLASH) {
                                val res = AmazeGameEngine.processArrowClashDock(clashDock, tile.colorIndex)
                                clashDock = res.first.take(7)
                                if (res.second > 0) {
                                    coins += 25
                                    statusBanner = "Arrow Clash Triplet Eliminated! +25 Coins!"
                                }
                            }
                            if (currentMode == GameMode.TOPIC_CHESS_GOD) {
                                bossHp = (bossHp - 12).coerceAtLeast(0)
                            }
                            if (currentMode == GameMode.SHARK_RUSH) {
                                sharkSurvivors = (sharkSurvivors - 4).coerceAtLeast(1)
                            }
                            if (currentMode == GameMode.PINATA_PARTY) {
                                pinataMeter = (pinataMeter + 15) % 100
                            }

                            if (updated.all { it.cleared }) {
                                soundManager?.playVictory()
                                coins += 80
                                level += 1
                                iqProfile = iqProfile.copy(
                                    spatial = (iqProfile.spatial + 1).coerceAtMost(160),
                                    logic = (iqProfile.logic + 1).coerceAtMost(160)
                                )
                                statusBanner = "LEVEL COMPLETE! +80 Coins -> Advancing to Lv.$level"
                                NextAiApiClient.syncPlayerStateAsync("USR-ANDROID-NEXTAI", coins, cohort.id, level) { _, msg ->
                                    syncStatus = msg
                                }
                            } else {
                                board = updated
                                statusBanner = "Cleared! Combo x$combo"
                            }
                        }
                    },
                    onHint = {
                        val hintTile = AmazeGameEngine.findHintMove(board, gridSize, gridSize)
                        if (hintTile != null) {
                            board = board.map { if (it.id == hintTile.id) it.copy(cleared = true) else it }
                            statusBanner = "Hint Solver (_hintSolver) cleared (${hintTile.col + 1}, ${hintTile.row + 1})!"
                            if (board.all { it.cleared }) {
                                coins += 80
                                level += 1
                            }
                        }
                    },
                    onThunder = {
                        board = AmazeGameEngine.applyThunderBooster(board, 3)
                        statusBanner = "Thunder Booster vaporized 3 tiles!"
                        if (board.all { it.cleared }) {
                            coins += 80
                            level += 1
                        }
                    },
                    onWatchTestAd = {
                        coins += NextAiAdManager.REWARDED_VIDEO_BONUS_COINS
                        statusBanner = "Google Test Rewarded Ad (${NextAiAdManager.REWARDED_TEST_ID}): +50 Coins!"
                    }
                )
                2 -> ModesCatalogScreen(
                    cohort = cohort,
                    currentMode = currentMode,
                    onSelectMode = { mode ->
                        currentMode = mode
                        level = 1
                        selectedTab = 1
                        statusBanner = "Switched to #${mode.number} ${mode.title}"
                    }
                )
                3 -> IqAndLiveOpsScreen(cohort = cohort, iqProfile = iqProfile)
                4 -> NextAiShopScreen(
                    cohort = cohort,
                    onBuySku = { item ->
                        billingManager?.launchPurchase(activity, item)
                        coins += item.coins
                        statusBanner = "Play Billing v9.1.0: ${item.sku} (+${item.coins} Coins)"
                    }
                )
            }
        }

        if (selectedTab != 0) {
            Spacer(modifier = Modifier.height(6.dp))

            // Official Google AdMob Test Banner Strip
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(8.dp))
                    .background(cohort.bgCard)
                    .padding(6.dp),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = "AdMob Test Banner: ${NextAiAdManager.BANNER_TEST_ID}",
                    color = cohort.textMuted,
                    fontSize = 10.sp
                )
            }

            Spacer(modifier = Modifier.height(6.dp))

            // Bottom Navigation Bar
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(4.dp)
            ) {
                val tabs = listOf("🕹️ 16-in-1", "⚡ Native", "🎮 Modes", "🧠 IQ", "🛒 Shop")
                tabs.forEachIndexed { idx, label ->
                    Button(
                        onClick = { selectedTab = idx },
                        colors = ButtonDefaults.buttonColors(
                            containerColor = if (selectedTab == idx) cohort.accentPrimary else cohort.bgCard
                        ),
                        modifier = Modifier.weight(1f),
                        contentPadding = PaddingValues(vertical = 8.dp)
                    ) {
                        Text(
                            text = label,
                            color = if (selectedTab == idx) Color.Black else cohort.textMain,
                            fontSize = 10.sp,
                            fontWeight = FontWeight.Bold
                        )
                    }
                }
            }
        }
    }
}

@SuppressLint("SetJavaScriptEnabled")
@Composable
private fun FullRealAssetWebViewScreen() {
    AndroidView(
        modifier = Modifier.fillMaxSize(),
        factory = { context ->
            WebView(context).apply {
                layoutParams = android.view.ViewGroup.LayoutParams(
                    android.view.ViewGroup.LayoutParams.MATCH_PARENT,
                    android.view.ViewGroup.LayoutParams.MATCH_PARENT
                )
                settings.javaScriptEnabled = true
                settings.domStorageEnabled = true
                settings.mediaPlaybackRequiresUserGesture = false
                // Security hardening for Google Play Device and Network Abuse policy compliance
                settings.allowFileAccess = false
                settings.allowContentAccess = false
                @Suppress("DEPRECATION")
                settings.allowFileAccessFromFileURLs = false
                @Suppress("DEPRECATION")
                settings.allowUniversalAccessFromFileURLs = false
                settings.mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    settings.safeBrowsingEnabled = true
                }
                settings.useWideViewPort = false
                settings.loadWithOverviewMode = false
                webViewClient = object : WebViewClient() {
                    override fun shouldOverrideUrlLoading(
                        view: WebView?,
                        request: WebResourceRequest?
                    ): Boolean {
                        val url = request?.url ?: return true
                        return !(url.scheme == "https" && url.host == "appassets.nextai.local")
                    }

                    override fun shouldInterceptRequest(
                        view: WebView?,
                        request: WebResourceRequest?
                    ): WebResourceResponse? {
                        val url = request?.url ?: return null
                        if (url.scheme != "https" || url.host != "appassets.nextai.local") return null
                        val rawPath = (url.path ?: "/").replace('\\', '/')
                        if (rawPath.contains("..") || rawPath.contains('\u0000')) return null
                        val candidates = when {
                            rawPath == "/" || rawPath == "/index.html" -> listOf("web/index.html", "index.html")
                            rawPath == "/app.js" -> listOf("web/app.js", "app.js")
                            rawPath == "/styles.css" -> listOf("web/styles.css", "styles.css")
                            rawPath.startsWith("/assets/") -> listOf(
                                rawPath.removePrefix("/"),
                                rawPath.removePrefix("/assets/")
                            )
                            else -> listOf(rawPath.removePrefix("/"))
                        }
                        val extPath = candidates.first()
                        val mime = when {
                            extPath.endsWith(".html") -> "text/html"
                            extPath.endsWith(".js") -> "application/javascript"
                            extPath.endsWith(".css") -> "text/css"
                            extPath.endsWith(".json") -> "application/json"
                            extPath.endsWith(".xml") -> "application/xml"
                            extPath.endsWith(".png") -> "image/png"
                            extPath.endsWith(".svg") -> "image/svg+xml"
                            extPath.endsWith(".wav") -> "audio/wav"
                            extPath.endsWith(".mp3") -> "audio/mpeg"
                            else -> "application/octet-stream"
                        }
                        for (candidate in candidates) {
                            if (candidate.contains("..") || candidate.startsWith("/")) continue
                            try {
                                val stream = context.assets.open(candidate)
                                return WebResourceResponse(
                                    mime,
                                    "UTF-8",
                                    200,
                                    "OK",
                                    mapOf(
                                        "Access-Control-Allow-Origin" to "https://appassets.nextai.local",
                                        "X-Content-Type-Options" to "nosniff"
                                    ),
                                    stream
                                )
                            } catch (_: Exception) {
                            }
                        }
                        return null
                    }
                }
                loadUrl("https://appassets.nextai.local/index.html")
            }
        }
    )
}

@Composable
private fun PlayBoardScreen(
    cohort: AbCohortStyle,
    mode: GameMode,
    level: Int,
    gridSize: Int,
    board: List<ArrowTile>,
    clashDock: List<Int>,
    bossHp: Int,
    sharkSurvivors: Int,
    pinataMeter: Int,
    statusBanner: String,
    onTileClick: (ArrowTile) -> Unit,
    onHint: () -> Unit,
    onThunder: () -> Unit,
    onWatchTestAd: () -> Unit
) {
    Card(
        colors = CardDefaults.cardColors(containerColor = cohort.bgCard),
        shape = RoundedCornerShape(16.dp),
        modifier = Modifier.fillMaxSize()
    ) {
        Column(
            modifier = Modifier.fillMaxSize().padding(14.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Text(
                text = "#${mode.number} ${mode.title} (Lv.$level)",
                color = cohort.textMain,
                fontSize = 17.sp,
                fontWeight = FontWeight.Bold
            )
            Text(text = statusBanner, color = cohort.textMuted, fontSize = 12.sp)

            if (mode == GameMode.ARROW_CLASH) {
                Spacer(modifier = Modifier.height(6.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                    for (i in 0 until 7) {
                        val colorIdx = clashDock.getOrNull(i)
                        Box(
                            modifier = Modifier
                                .size(32.dp)
                                .clip(RoundedCornerShape(6.dp))
                                .background(
                                    if (colorIdx != null) TILE_PALETTE[colorIdx % TILE_PALETTE.size]
                                    else cohort.bgMain
                                ),
                            contentAlignment = Alignment.Center
                        ) {
                            Text(text = if (colorIdx != null) "↑" else "·", color = Color.White)
                        }
                    }
                }
            } else if (mode == GameMode.TOPIC_CHESS_GOD) {
                Text(text = "♟ Grandmaster Boss HP: $bossHp%", color = Color(0xFFEF4444), fontSize = 12.sp)
            } else if (mode == GameMode.SHARK_RUSH) {
                Text(text = "🦈 Survivors Remaining: $sharkSurvivors / 100", color = Color(0xFF00B4D8), fontSize = 12.sp)
            } else if (mode == GameMode.PINATA_PARTY) {
                Text(text = "🪅 Pinata Bash Meter: $pinataMeter%", color = Color(0xFFF43F5E), fontSize = 12.sp)
            }

            Spacer(modifier = Modifier.height(12.dp))

            // Interactive Grid
            Column(
                modifier = Modifier.weight(1f),
                verticalArrangement = Arrangement.Center
            ) {
                for (r in 0 until gridSize) {
                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        for (c in 0 until gridSize) {
                            val tile = board.firstOrNull { it.row == r && it.col == c }
                            Box(
                                modifier = Modifier
                                    .size(if (gridSize == 6) 46.dp else 54.dp)
                                    .padding(2.dp)
                                    .clip(RoundedCornerShape(10.dp))
                                    .background(
                                        if (tile == null || tile.cleared) Color.Transparent
                                        else TILE_PALETTE[tile.colorIndex % TILE_PALETTE.size]
                                    )
                                    .clickable(enabled = tile != null && !tile.cleared) {
                                        if (tile != null) onTileClick(tile)
                                    },
                                contentAlignment = Alignment.Center
                            ) {
                                if (tile != null && !tile.cleared) {
                                    val prefix = if (mode == GameMode.CAT_ESCAPE) "🐱" else ""
                                    Text(
                                        text = prefix + tile.direction.glyph,
                                        color = Color.White,
                                        fontSize = 18.sp,
                                        fontWeight = FontWeight.Black
                                    )
                                }
                            }
                        }
                    }
                }
            }

            // Booster Bar
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                Button(
                    onClick = onHint,
                    colors = ButtonDefaults.buttonColors(containerColor = cohort.accentPrimary),
                    modifier = Modifier.weight(1f)
                ) {
                    Text("💡 Hint", color = Color.Black, fontSize = 11.sp, fontWeight = FontWeight.Bold)
                }
                Button(
                    onClick = onThunder,
                    colors = ButtonDefaults.buttonColors(containerColor = cohort.accentSecondary),
                    modifier = Modifier.weight(1f)
                ) {
                    Text("⚡ Thunder", color = Color.White, fontSize = 11.sp, fontWeight = FontWeight.Bold)
                }
                Button(
                    onClick = onWatchTestAd,
                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF10B981)),
                    modifier = Modifier.weight(1f)
                ) {
                    Text("🎬 +50 Ad", color = Color.White, fontSize = 11.sp, fontWeight = FontWeight.Bold)
                }
            }
        }
    }
}

@Composable
private fun ModesCatalogScreen(
    cohort: AbCohortStyle,
    currentMode: GameMode,
    onSelectMode: (GameMode) -> Unit
) {
    LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        items(GameMode.values().toList()) { mode ->
            Card(
                colors = CardDefaults.cardColors(containerColor = cohort.bgCard),
                shape = RoundedCornerShape(12.dp),
                modifier = Modifier
                    .fillMaxWidth()
                    .clickable { onSelectMode(mode) }
            ) {
                Row(
                    modifier = Modifier.padding(12.dp).fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = "#${mode.number} ${mode.title} [${mode.badge}]",
                            color = if (mode == currentMode) cohort.accentPrimary else cohort.textMain,
                            fontWeight = FontWeight.Bold,
                            fontSize = 14.sp
                        )
                        Text(text = mode.description, color = cohort.textMuted, fontSize = 11.sp)
                    }
                    Text(text = "Play ▶", color = cohort.accentPrimary, fontWeight = FontWeight.Bold)
                }
            }
        }
    }
}

@Composable
private fun IqAndLiveOpsScreen(cohort: AbCohortStyle, iqProfile: IqRadarProfile) {
    Card(
        colors = CardDefaults.cardColors(containerColor = cohort.bgCard),
        shape = RoundedCornerShape(16.dp),
        modifier = Modifier.fillMaxSize()
    ) {
        Column(
            modifier = Modifier.fillMaxSize().padding(16.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Text(
                text = "NextAI 5-Axis IQ Radar (Composite IQ: ${iqProfile.compositeIq})",
                color = cohort.textMain,
                fontWeight = FontWeight.Bold,
                fontSize = 16.sp
            )
            Spacer(modifier = Modifier.height(16.dp))
            val axes = listOf(
                iqProfile.spatial / 160f,
                iqProfile.logic / 160f,
                iqProfile.speed / 160f,
                iqProfile.memory / 160f,
                iqProfile.focus / 160f
            )
            Canvas(modifier = Modifier.size(200.dp)) {
                val cx = size.width / 2f
                val cy = size.height / 2f
                val radius = size.minDimension / 2.3f
                val path = Path()
                axes.forEachIndexed { idx, norm ->
                    val angle = Math.toRadians((-90.0 + idx * 72.0))
                    val px = cx + (radius * norm * cos(angle)).toFloat()
                    val py = cy + (radius * norm * sin(angle)).toFloat()
                    if (idx == 0) path.moveTo(px, py) else path.lineTo(px, py)
                }
                path.close()
                drawCircle(color = cohort.textMuted.copy(alpha = 0.25f), radius = radius, style = Stroke(width = 2f))
                drawPath(path = path, color = cohort.accentPrimary.copy(alpha = 0.45f))
                drawPath(path = path, color = cohort.accentPrimary, style = Stroke(width = 4f))
            }
            Spacer(modifier = Modifier.height(12.dp))
            Text("Spatial: ${iqProfile.spatial} • Logic: ${iqProfile.logic} • Speed: ${iqProfile.speed}", color = cohort.textMain, fontSize = 12.sp)
            Text("Memory: ${iqProfile.memory} • Focus: ${iqProfile.focus}", color = cohort.textMain, fontSize = 12.sp)
        }
    }
}

@Composable
private fun NextAiShopScreen(
    cohort: AbCohortStyle,
    onBuySku: (IapSkuItem) -> Unit
) {
    LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        items(AmazeGameEngine.NEXTAI_IAP_CATALOG) { item ->
            Card(
                colors = CardDefaults.cardColors(containerColor = cohort.bgCard),
                shape = RoundedCornerShape(12.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                Row(
                    modifier = Modifier.padding(12.dp).fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column {
                        Text(text = item.title, color = cohort.textMain, fontWeight = FontWeight.Bold)
                        Text(text = "${item.sku} • +${item.coins} Coins", color = cohort.textMuted, fontSize = 11.sp)
                    }
                    Button(
                        onClick = { onBuySku(item) },
                        colors = ButtonDefaults.buttonColors(containerColor = cohort.accentSecondary)
                    ) {
                        Text(text = "$${item.priceUsd}", color = Color.White, fontWeight = FontWeight.Bold)
                    }
                }
            }
        }
    }
}
