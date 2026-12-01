---
'@wireweave/core': patch
'@wireweave/cli': patch
---

Add canonical V4 document formatting and the local CLI `format` command. `--check` compares exact bytes. `--write` guards the original file and refuses changes that would invalidate known application import pins or change an explicit standalone module's declaration digest.
