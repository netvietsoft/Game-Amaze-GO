package com.nextai.amaze

import com.nextai.amaze.ads.NextAiAdManager
import com.nextai.amaze.engine.*
import com.nextai.amaze.network.NextAiApiClient
import org.junit.Assert.*
import org.junit.Test

class AmazeGameEngineTest {

    @Test
    fun testAll16GameModesCatalogPresent() {
        val modes = GameMode.values()
        assertEquals(16, modes.size)
        assertEquals("classic_2d", GameMode.CLASSIC_2D.code)
        assertEquals("arrow_3d", GameMode.ARROW_3D.code)
        assertEquals("arrow_clash", GameMode.ARROW_CLASH.code)
        assertEquals("cat_escape", GameMode.CAT_ESCAPE.code)
        assertEquals("octa_arrows", GameMode.OCTA_ARROWS.code)
        assertEquals("shark_rush", GameMode.SHARK_RUSH.code)
        assertEquals("link_dots", GameMode.LINK_DOTS.code)
        assertEquals("one_line", GameMode.ONE_LINE.code)
        assertEquals("battle_iq_rank", GameMode.BATTLE_IQ_RANK.code)
    }

    @Test
    fun testBoardGenerationAndHintSolverParity() {
        for (mode in GameMode.values()) {
            val board = AmazeGameEngine.generateBoard(mode, level = 1)
            assertTrue("Board should not be empty for mode ${mode.code}", board.isNotEmpty())
            val hint = AmazeGameEngine.findHintMove(board)
            assertNotNull("Hint solver (_hintSolver) must always return a playable tile", hint)
        }
    }

    @Test
    fun testArrowClash7SlotDockTripletElimination() {
        var dock = listOf(1, 1)
        val (updatedDock, eliminated) = AmazeGameEngine.processArrowClashDock(dock, 1)
        assertEquals(1, eliminated)
        assertTrue(updatedDock.isEmpty())
    }

    @Test
    fun testThunderBoosterClears3Tiles() {
        val board = AmazeGameEngine.generateBoard(GameMode.CLASSIC_2D, 1, 4, 4)
        val afterThunder = AmazeGameEngine.applyThunderBooster(board, 3)
        assertEquals(3, afterThunder.count { it.cleared })
    }

    @Test
    fun testOneLineAndLinkDotsValidators() {
        assertTrue(AmazeGameEngine.isOneLineSolved(5, setOf(0, 1, 2, 3, 4)))
        assertFalse(AmazeGameEngine.isOneLineSolved(5, setOf(0, 1, 2)))
        assertTrue(AmazeGameEngine.isLinkDotsSolved(listOf(0, 1, 2, 0, 1)))
        assertFalse(AmazeGameEngine.isLinkDotsSolved(listOf(0, null, 2)))
    }

    @Test
    fun testNextAiBrandAndSkuSanitization() {
        assertTrue(AmazeGameEngine.NEXTAI_BRAND_DOMAINS.contains("nextai.solution"))
        assertEquals(12, AmazeGameEngine.NEXTAI_IAP_CATALOG.size)
        for (item in AmazeGameEngine.NEXTAI_IAP_CATALOG) {
            assertTrue(item.sku.startsWith("com.nextai.amaze."))
        }
    }

    @Test
    fun testOfficialGoogleAdMobTestKeys() {
        val units = NextAiAdManager.allTestAdUnits()
        assertEquals(5, units.size)
        units.values.forEach { id ->
            assertTrue(NextAiAdManager.isOfficialGoogleTestKey(id))
        }
    }

    @Test
    fun testGooglePlaySecurityHttpsEnforcement() {
        assertTrue(
            "NextAiApiClient must enforce HTTPS transport in production",
            NextAiApiClient.baseUrl.startsWith("https://")
        )
    }
}
