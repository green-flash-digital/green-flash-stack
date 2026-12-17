---
"@keylinejs/core": patch
---

`makeReset("input")` no longer drops its range-slider rule (a stray comma made browsers discard it), and `makeText` now ends with `;` like the other declaration utils.
