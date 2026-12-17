---
"documints": patch
---

Make the documints layout responsive, so sites no longer overflow sideways on phones. Below "tablet" the header shows an icon-only search button and moves its links into a menu. Below "laptop" the sidebar becomes a collapsible "Menu" bar, and below "desktop" the table of contents becomes a collapsible "On this page" box. Code blocks and tables now scroll inside themselves instead of widening the page. The `home: true` page renders inside a block wrapper, so a centered root with `margin: 0 auto` stretches to the page width.
