package com.nextai.amaze.ui

import androidx.compose.ui.graphics.Color

enum class AbCohortStyle(
    val id: String,
    val label: String,
    val bgMain: Color,
    val bgCard: Color,
    val textMain: Color,
    val textMuted: Color,
    val accentPrimary: Color,
    val accentSecondary: Color
) {
    STYLE_1(
        id = "Style1",
        label = "Style1 (Tactile)",
        bgMain = Color(0xFFFFF9F0),
        bgCard = Color(0xFFFFFFFF),
        textMain = Color(0xFF1E272E),
        textMuted = Color(0xFF576574),
        accentPrimary = Color(0xFFFF8C00),
        accentSecondary = Color(0xFF2E86DE)
    ),
    STYLE_2(
        id = "Style2",
        label = "Style2 (Dark)",
        bgMain = Color(0xFF0F172A),
        bgCard = Color(0xFF1E293B),
        textMain = Color(0xFFF8FAFC),
        textMuted = Color(0xFF94A3B8),
        accentPrimary = Color(0xFF00F5D4),
        accentSecondary = Color(0xFF7B2CBF)
    ),
    STYLE_3(
        id = "Style3",
        label = "Style3 (Minimal)",
        bgMain = Color(0xFFF8F9FA),
        bgCard = Color(0xFFFFFFFF),
        textMain = Color(0xFF2B2D42),
        textMuted = Color(0xFF6C757D),
        accentPrimary = Color(0xFFEF233C),
        accentSecondary = Color(0xFF2B2D42)
    )
}
