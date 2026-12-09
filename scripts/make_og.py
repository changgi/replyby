#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""ReplyBy 아이콘·공유 카드(og.png 1200×630)를 만든다. 화면과 같은 팔레트, Pillow 만 사용.

실행: python3 scripts/make_og.py
"""
from __future__ import annotations

import pathlib

from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"

FONT_SANS = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothic.ttf"]
FONT_SANS_B = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothicBold.ttf"]
FONT_SERIF_B = ["/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumMyeongjoBold.ttf"]
FONT_MONO = ["/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"]

PAPER = (238, 241, 242)
CARD = (253, 254, 254)
INK = (18, 24, 28)
INK2 = (30, 38, 43)
MUT = (70, 80, 90)
FAINT = (89, 99, 109)
RULE = (205, 213, 216)
NAVY = (20, 81, 79)
SIGNAL = (160, 74, 28)
GREEN = (29, 90, 60)
TRACK = (224, 230, 232)
CREAM = (240, 246, 245)


def _font(paths, size):
    for p in paths:
        if pathlib.Path(p).exists():
            try:
                return ImageFont.truetype(p, size)
            except OSError:
                continue
    return ImageFont.load_default()


def sans(size):
    return _font(FONT_SANS, size)


def sans_b(size):
    return _font(FONT_SANS_B, size)


def serif_b(size):
    return _font(FONT_SERIF_B, size)


def mono(size):
    return _font(FONT_MONO, size)


SVG = (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="ReplyBy">\n'
    '<rect width="64" height="64" rx="13" fill="#14514f"/>\n'
    '<circle cx="30" cy="31" r="16" fill="#f0f6f5"/>\n'
    '<path d="M30 21v10l7 5" stroke="#14514f" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>\n'
    '<circle cx="46" cy="46" r="11" fill="#a04a1c"/>\n'
    '<path d="M41 46l3.4 3.4 6.2-6.8" stroke="#f0f6f5" stroke-width="2.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>\n'
    '</svg>\n'
)


def clock(d, s, cx, cy, face, ring, hand):
    """시계 한 개 — s 배율, (cx, cy) 중심."""
    r = 17 * s
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=face, outline=ring, width=max(1, int(2.4 * s)))
    d.line([cx, cy, cx, cy - 9 * s], fill=ring, width=max(1, int(2.6 * s)))
    d.line([cx, cy, cx + 7 * s, cy + 4 * s], fill=hand, width=max(1, int(2.6 * s)))


def icons() -> None:
    (ASSETS / "favicon.svg").write_text(SVG, encoding="utf-8")
    for size, name in [(32, "favicon-32.png"), (180, "apple-touch-icon.png"), (192, "icon-192.png"), (512, "icon-512.png")]:
        img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        d = ImageDraw.Draw(img)
        s = size / 64
        d.rounded_rectangle([0, 0, size - 1, size - 1], radius=int(size * 13 / 64), fill=NAVY)
        clock(d, s * 1.02, 29 * s, 30 * s, CREAM, NAVY, SIGNAL)
        r = 11 * s
        cx, cy = 47 * s, 47 * s
        d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=SIGNAL)
        d.line([cx - 4.4 * s, cy, cx - 1.2 * s, cy + 3.2 * s], fill=CREAM, width=max(1, int(2.8 * s)))
        d.line([cx - 1.2 * s, cy + 3.2 * s, cx + 4.6 * s, cy - 3.4 * s], fill=CREAM, width=max(1, int(2.8 * s)))
        img.save(ASSETS / name)


def og_card() -> None:
    W, H = 1200, 630
    img = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(img)
    for x in range(0, W, 40):
        d.line([x, 0, x, H], fill=(231, 236, 237), width=1)
    for y in range(0, H, 40):
        d.line([0, y, W, y], fill=(231, 236, 237), width=1)
    d.rectangle([0, 0, W, 10], fill=NAVY)

    d.rounded_rectangle([64, 54, 118, 108], radius=12, fill=NAVY)
    clock(d, 1.45, 87, 77, CREAM, NAVY, SIGNAL)
    d.ellipse([96, 86, 116, 106], fill=SIGNAL)
    d.line([100, 96, 103, 99], fill=CREAM, width=3)
    d.line([103, 99, 112, 90], fill=CREAM, width=3)
    d.text((136, 50), "ReplyBy", font=serif_b(40), fill=INK)
    d.text((138, 106), "민원 처리기한 관리 · petition deadlines", font=sans(17), fill=MUT)

    d.text((64, 172), "이 민원,", font=serif_b(52), fill=INK)
    d.text((64, 238), "기한 안에 답했나", font=serif_b(52), fill=INK)
    d.text((64, 334), "유형별 기한·연장·보완·결과 통지·", font=sans(22), fill=INK2)
    d.text((64, 370), "30일 진행 통지를 여덟 신호로 짚습니다.", font=sans(22), fill=INK2)

    d.rounded_rectangle([742, 122, 1146, 520], radius=18, fill=CARD, outline=RULE, width=2)
    d.text((770, 146), "표본 · 한빛구청 2026년 처리대장", font=sans_b(18), fill=INK)
    d.rounded_rectangle([770, 182, 846, 260], radius=12, fill=(247, 231, 221), outline=SIGNAL, width=2)
    d.text((798, 198), "C", font=serif_b(40), fill=SIGNAL)
    d.text((866, 190), "70.7", font=serif_b(50), fill=NAVY)
    d.text((1006, 218), "/ 100", font=mono(21), fill=FAINT)

    bars = [("기한 산정", 0.83), ("연장 요건", 0.83), ("연장 통지", 0.67), ("보완 처리", 1.00),
            ("기한 준수", 0.33), ("결과 통지", 0.83), ("진행 통지", 0.83), ("접수·배정", 0.83)]
    y = 292
    for name, ratio in bars:
        d.text((770, y - 2), name, font=sans(12), fill=MUT)
        L, R = 856, 1112
        d.rounded_rectangle([L, y, R, y + 8], radius=4, fill=TRACK)
        col = SIGNAL if ratio < 0.7 else (GREEN if ratio >= 0.8 else (124, 142, 154))
        d.rounded_rectangle([L, y, L + int((R - L) * ratio), y + 8], radius=4, fill=col)
        y += 23
    d.text((770, 482), "민원 6건 · 지적 9건 · 전송 0", font=sans(15), fill=MUT)
    d.text((64, 540), "changgi.github.io/replyby · MIT · no server", font=mono(19), fill=MUT)
    img.save(ROOT / "og.png")


if __name__ == "__main__":
    icons()
    og_card()
