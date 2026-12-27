# upchunk.github.io

Personal portfolio of **Habibul Rahman Qalbi (Habi)**, AI Engineer based in Surabaya, Indonesia.

Live: https://upchunk.github.io

## Stack

Plain HTML, CSS and vanilla JavaScript. No build step, so GitHub Pages serves it directly.

```
index.html        # content + inlined CSS (light/dark theme, layout, figures)
main.js           # figure bar animation, inline case-study deep links, theme toggle, copy email
og.png            # social preview image (LinkedIn, WhatsApp, X)
fonts/            # self-hosted Schibsted Grotesk (OFL)
robots.txt, sitemap.xml  # search engine indexing
llms.txt          # plain-text profile for AI assistants; keep its facts in step with index.html and cv.html
1ef2b5ebecb7cdd5c963114688a5147e.txt  # IndexNow key
avatar.jpg/.webp  # profile photo
Habibul_Rahman_Qalbi_CV.pdf  # public CV (no phone number), printed from cv.html
cv.html           # CV source: single column, A4, ATS-friendly text layer
```

## Updating the CV

Edit `cv.html`, then print it to PDF with headless Chrome from the repo root. Chrome needs absolute paths for both files:

```
chrome --headless=new --no-pdf-header-footer --print-to-pdf="$PWD/Habibul_Rahman_Qalbi_CV.pdf" "$PWD/cv.html"
```

Check the result reads cleanly as plain text (what an ATS sees) with `pdftotext Habibul_Rahman_Qalbi_CV.pdf -`.

## Telling search engines about an update

Update `lastmod` in `sitemap.xml`, push, then ping IndexNow (Bing, which also feeds DuckDuckGo):

```
curl "https://api.indexnow.org/indexnow?url=https://upchunk.github.io/&key=1ef2b5ebecb7cdd5c963114688a5147e"
```

## Confidentiality

Projects built for employers are described at a high level only. This repository contains no proprietary source code, internal designs, prompts or client information.
