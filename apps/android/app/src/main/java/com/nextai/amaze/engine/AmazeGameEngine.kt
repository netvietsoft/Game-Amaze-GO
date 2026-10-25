package com.nextai.amaze.engine

enum class GameMode(
    val number: Int,
    val code: String,
    val title: String,
    val badge: String,
    val description: String
) {
    CLASSIC_2D(1, "classic_2d", "Classic 2D Arrows", "Core Puzzle", "Tap unblocked directional arrows (+ Bomb, Spring, Portal, Blackhole)."),
    ARROW_3D(2, "arrow_3d", "3D Arrow Cube", "3D Voxel", "Rotate the 3D voxel cube and clear 6-axis directional blocks."),
    ARROW_CLASH(3, "arrow_clash", "Arrow Clash (7-Slot Dock)", "25 Real Levels", "Send unblocked arrows into the 7-slot dock; 3 matching colors eliminate!"),
    CAT_ESCAPE(4, "cat_escape", "Cat Escape (Hook Rescue)", "Spine 2D Cat", "Launch perimeter fishing hooks to rescue matching color cats."),
    OCTA_ARROWS(5, "octa_arrows", "Octa 8-Way Arrows", "25 Real Levels", "8-directional arrows (0°..315°) with Portals, Rotators, and Splitters."),
    SHARK_RUSH(6, "shark_rush", "Shark Rush (100P Survival)", "Battle Royale", "Outrun 99 survivors across 7 progressive bridges!"),
    LINK_DOTS(7, "link_dots", "Link Dots (Flow Matrix)", "20 Real Levels", "Connect matching color dot pairs without intersecting pipes."),
    ONE_LINE(8, "one_line", "One Line (Eulerian Graph)", "25 Real Levels", "Draw a single continuous stroke visiting every edge once."),
    ONE_LIFE(9, "one_life", "One Life Hardcore", "1 HP Survival", "Zero-mistake hardcore mode with 1 Heart and 2.5x Coin rewards."),
    TIME_ATTACK(10, "time_attack", "Time Attack Blitz", "Speed Run", "Race against a 90s timer with +2s bonus per cleared arrow."),
    DAILY_CHALLENGE(11, "daily_challenge", "Daily Challenge Calendar", "31 Stages", "Complete daily calendar stages for the Golden Trophy."),
    TAROT_ZODIAC(12, "tarot_zodiac", "Tarot & Zodiac Collection", "24 Cards", "Reveal hidden Tarot shards and unlock 24 Zodiac cards."),
    GALLERY_DECOR(13, "gallery_decor", "Gallery & Room Decor", "Meta Studio", "Unlock jigsaw illustrations and decorate the Cat Room."),
    PINATA_PARTY(14, "pinata_party", "Pinata Party Bash", "Event Fiesta", "Chain arrow combos to fill the Bat Meter and smash the Pinata."),
    TOPIC_CHESS_GOD(15, "topic_chess_god", "Topic Events: Chess & God", "Boss Raid", "Every cleared arrow strikes the Grandmaster Chess Boss HP bar."),
    BATTLE_IQ_RANK(16, "battle_iq_rank", "1v1 Battle & IQ Radar", "PvP + 5-Axis IQ", "Real-time 1v1 duel with dynamic 5-Axis IQ Radar evaluation.")
}

enum class Direction8(val dx: Int, val dy: Int, val angleDeg: Int, val glyph: String) {
    UP(0, -1, 0, "↑"),
    UP_RIGHT(1, -1, 45, "↗"),
    RIGHT(1, 0, 90, "→"),
    DOWN_RIGHT(1, 1, 135, "↘"),
    DOWN(0, 1, 180, "↓"),
    DOWN_LEFT(-1, 1, 225, "↙"),
    LEFT(-1, 0, 270, "←"),
    UP_LEFT(-1, -1, 315, "↖")
}

enum class SpecialArrowType {
    NORMAL, BOMB, SPRING, PORTAL, BLACKHOLE, ROTATOR
}

data class ArrowTile(
    val id: Int,
    val row: Int,
    val col: Int,
    val zLayer: Int = 0,
    val direction: Direction8,
    val colorIndex: Int,
    val special: SpecialArrowType = SpecialArrowType.NORMAL,
    val cleared: Boolean = false
)

data class IapSkuItem(
    val sku: String,
    val title: String,
    val priceUsd: Double,
    val coins: Int
)

data class IqRadarProfile(
    val spatial: Int = 130,
    val logic: Int = 134,
    val speed: Int = 124,
    val memory: Int = 121,
    val focus: Int = 136
) {
    val compositeIq: Int
        get() = (spatial + logic + speed + memory + focus) / 5
}

/**
 * Core deterministic puzzle & LiveOps engine for all 16 game modes in NextAI Amaze GO!.
 */
object AmazeGameEngine {

    val NEXTAI_BRAND_DOMAINS = listOf(
        "next", "nextai", "next.ai", "nextai.solution", "nextai.technology",
        "nextai.global", "nextaiglobal", "nextaitechnology", "nextaisolution"
    )

    val NEXTAI_IAP_CATALOG = listOf(
        IapSkuItem("com.nextai.amaze.noads", "Remove Ads Forever", 4.99, 500),
        IapSkuItem("com.nextai.amaze.noadspack", "VIP No-Ads Bundle", 9.99, 2500),
        IapSkuItem("com.nextai.amaze.small", "Starter Coin Pouch", 0.99, 1000),
        IapSkuItem("com.nextai.amaze.medium", "Medium Coin Chest", 2.99, 3500),
        IapSkuItem("com.nextai.amaze.large", "Large Coin Vault", 6.99, 9000),
        IapSkuItem("com.nextai.amaze.xmas", "Holiday Special Pack", 4.99, 6000),
        IapSkuItem("com.nextai.amaze.newyear", "New Year Bundle", 4.99, 6500),
        IapSkuItem("com.nextai.amaze.easter", "Spring Festival Pack", 3.99, 4800),
        IapSkuItem("com.nextai.amaze.valentine", "Heart Festival Pack", 3.99, 4800),
        IapSkuItem("com.nextai.amaze.pass", "NextAI Season Pass", 7.99, 12000),
        IapSkuItem("com.nextai.amaze.superpass", "NextAI Super VIP Pass", 14.99, 25000),
        IapSkuItem("com.nextai.amaze.piggybank", "Golden Piggy Bank", 2.99, 5000)
    )

    fun generateBoard(mode: GameMode, level: Int, rows: Int = 5, cols: Int = 5): List<ArrowTile> {
        val isOcta = mode == GameMode.OCTA_ARROWS
        val isClash = mode == GameMode.ARROW_CLASH
        val actualRows = if (isClash) 6 else rows
        val actualCols = if (isClash) 6 else cols
        val tiles = mutableListOf<ArrowTile>()

        for (r in 0 until actualRows) {
            for (c in 0 until actualCols) {
                val candidates = mutableListOf<Direction8>()
                if (r <= actualRows / 2) candidates.add(Direction8.UP)
                if (r >= actualRows / 2) candidates.add(Direction8.DOWN)
                if (c <= actualCols / 2) candidates.add(Direction8.LEFT)
                if (c >= actualCols / 2) candidates.add(Direction8.RIGHT)
                if (isOcta) {
                    if (r <= actualRows / 2 && c >= actualCols / 2) candidates.add(Direction8.UP_RIGHT)
                    if (r >= actualRows / 2 && c >= actualCols / 2) candidates.add(Direction8.DOWN_RIGHT)
                    if (r >= actualRows / 2 && c <= actualCols / 2) candidates.add(Direction8.DOWN_LEFT)
                    if (r <= actualRows / 2 && c <= actualCols / 2) candidates.add(Direction8.UP_LEFT)
                }
                val dir = candidates[(r * 7 + c * 13 + level * 5) % candidates.size]
                val idx = r * actualCols + c
                val colorIdx = if (isClash) (idx / 3) % 4 else (r + c + level) % 6
                val seed = (idx + level) % 17
                val special = when {
                    seed == 3 -> SpecialArrowType.BOMB
                    seed == 7 && isOcta -> SpecialArrowType.ROTATOR
                    seed == 11 -> SpecialArrowType.PORTAL
                    seed == 15 -> SpecialArrowType.SPRING
                    else -> SpecialArrowType.NORMAL
                }
                val zLayer = if (mode == GameMode.ARROW_3D) (r + c) % 3 else 0
                tiles.add(
                    ArrowTile(
                        id = idx,
                        row = r,
                        col = c,
                        zLayer = zLayer,
                        direction = dir,
                        colorIndex = colorIdx,
                        special = special,
                        cleared = false
                    )
                )
            }
        }
        return tiles
    }

    /**
     * Raycasts along the tile's direction to check if another active tile on the same layer blocks its exit.
     */
    fun findBlockingTile(
        tile: ArrowTile,
        board: List<ArrowTile>,
        rows: Int = 6,
        cols: Int = 6,
        respect3DLayer: Boolean = false
    ): ArrowTile? {
        if (tile.special == SpecialArrowType.PORTAL) return null
        var cr = tile.row + tile.direction.dy
        var cc = tile.col + tile.direction.dx
        while (cr in 0 until rows && cc in 0 until cols) {
            val blocker = board.firstOrNull {
                !it.cleared &&
                    it.row == cr &&
                    it.col == cc &&
                    (!respect3DLayer || it.zLayer == tile.zLayer)
            }
            if (blocker != null) return blocker
            cr += tile.direction.dy
            cc += tile.direction.dx
        }
        return null
    }

    /**
     * Equivalent to original _hintSolver: finds the next unblocked tile id on the board.
     */
    fun findHintMove(board: List<ArrowTile>, rows: Int = 6, cols: Int = 6): ArrowTile? {
        return board.firstOrNull { !it.cleared && findBlockingTile(it, board, rows, cols) == null }
            ?: board.firstOrNull { !it.cleared }
    }

    /**
     * Applies Thunder Booster: clears up to 3 remaining tiles immediately.
     */
    fun applyThunderBooster(board: List<ArrowTile>, maxCount: Int = 3): List<ArrowTile> {
        var remainingToClear = maxCount
        return board.map { tile ->
            if (!tile.cleared && remainingToClear > 0) {
                remainingToClear--
                tile.copy(cleared = true)
            } else {
                tile
            }
        }
    }

    /**
     * Arrow Clash 7-Slot Dock triplet elimination logic.
     * Returns Pair(updatedDockColors, tripletsEliminatedCount).
     */
    fun processArrowClashDock(currentDock: List<Int>, newColorIndex: Int): Pair<List<Int>, Int> {
        val updated = currentDock.toMutableList()
        updated.add(newColorIndex)
        val counts = updated.groupingBy { it }.eachCount()
        var eliminatedTriplets = 0
        val tripletColor = counts.entries.firstOrNull { it.value >= 3 }?.key
        if (tripletColor != null) {
            var toRemove = 3
            val iter = updated.iterator()
            while (iter.hasNext() && toRemove > 0) {
                if (iter.next() == tripletColor) {
                    iter.remove()
                    toRemove--
                }
            }
            eliminatedTriplets = 1
        }
        return Pair(updated, eliminatedTriplets)
    }

    /**
     * Validates One Line Eulerian path completion.
     */
    fun isOneLineSolved(totalEdges: Int, visitedEdgeIndices: Set<Int>): Boolean {
        return totalEdges > 0 && visitedEdgeIndices.size == totalEdges
    }

    /**
     * Validates Link Dots matrix completion (100% cells covered with non-null pipe color).
     */
    fun isLinkDotsSolved(gridPipeColors: List<Int?>): Boolean {
        return gridPipeColors.isNotEmpty() && gridPipeColors.all { it != null }
    }
}
