# Reconstruction Overview

All 4 encrypted/salted UnityFS v8 AssetBundles (`arrowclashlevels`, `octaarrowslevels`, `linkdotslevels`, `onelinelevels`) were decompressed by stripping the 32-byte header salt and applying dual 16-byte alignment before and after `blocksInfo`.
