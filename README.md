# rafatmomin.github.io

Source for [rafatmomin.github.io](https://rafatmomin.github.io), my engineering portfolio.

Plain HTML, CSS and a small amount of JavaScript: no framework and no build step. Every section is
readable with JavaScript disabled; scripts only add the theme toggle, the rendition switcher, the
screenshot tabs and the interactive ModelGuard chart. Project screenshots come from each project's
own repository, and every number on the page links back to the repository that measured it.

```
index.html            the page
assets/css/site.css   design tokens (light + dark), layout, components
assets/js/site.js     progressive enhancements
assets/img/           screenshots (WebP) and diagrams (SVG)
```

Preview locally with `python -m http.server` and open http://localhost:8000.
