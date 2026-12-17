# Figma (optional)

Unison works without Figma, and no Figma file comes with it. If you want the colours as Figma variables in a file of your own, there is a script. It is off until you turn it on, and it is not part of the check.

It writes two variable collections: **Primitives** (the colour scales) and **Theme** (light and dark). It creates what is missing, corrects what differs and deletes nothing. Kits, sizes and type are not included.

1. Make a Figma design file. Copy its key: the part of the address between `/design/` and the next `/`.
2. Print the script:

   ```bash
   FIGMA_FILE_KEY=<key> node scripts/figma-sync.mjs --code
   ```

   In PowerShell: `$env:FIGMA_FILE_KEY = "<key>"; node scripts/figma-sync.mjs --code`

3. Run what it printed inside that file. Figma only lets code change variables from inside the file, so use one of these:
   - An AI agent with the [Figma connector](https://developers.figma.com/docs/figma-mcp-server/): "Run this in my Figma file."
   - A small plugin of your own, with the code inside an `async` function.

It returns the names it created and changed. Run it again and both lists are empty.

The key is not a secret, but it points at your file. Keep it in your terminal, not in the repo.
