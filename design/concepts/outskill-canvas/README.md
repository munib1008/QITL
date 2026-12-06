# OUTSKILL design canvas — December 2026

Source of the QITL × OUTSKILL design canvas (eight boards), kept here for reference. These are design
boards, not app code. `design/components/*.md` and `design/brand-book.md` still win where they disagree.

| Board | What it shows |
| --- | --- |
| `Main.dc.html` | Home: hero, journey, explore, connected knowledge, evidence ladder, community, footer |
| `Quran-Reader.dc.html` | Reader with Read / Study / Explore modes, text size and study tabs |
| `Timeline-Atlas.dc.html` | Relative-order and dated tracks, evidence filters, schematic atlas |
| `Story.dc.html` | Nuh story at three reading levels, marked "Draft · in scholarly review" |
| `Editorial-Console.dc.html` | Review queue with blocked-approval reasons |
| `Mobile-Reader.dc.html` | Mobile study bottom sheet |
| `Mobile-Arabic.dc.html` | Mobile home, RTL Arabic |
| `Design-Studio.dc.html` | Palette, type, evidence labels, publication states, honest states, controls |

`canvas.json` is the board layout. The boards open only inside the Claude Design canvas (they need its
`support.js` runtime). The logo `<img src="/_blob/…">` points at the canvas's copy of
`brand/source/qitl-emblem.png`.

Content: the only Quran Arabic is the Basmala sample. Every other ayah, translation, tafsir, hadith,
grader and scholar is a labelled placeholder or DEMO. The Nuh story text is a draft retelling pending
scholarly review.
