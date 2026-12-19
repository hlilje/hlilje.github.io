# Hampus Liljekvist's personal website

This is the source for [hlilje.com](https://hlilje.com), a personal site hosted on GitHub Pages with the custom domain recorded in `CNAME`. Jekyll renders the site from the repository root. The UI uses Foundation for Sites 6.6.3 and Motion UI.

## Where to make changes

- Edit `index.html`, `about.html`, and `404.html` for page entry points, and `_pages/` for the About and 404 copy.
- Edit `_layouts/` and `_includes/` for shared templates and `_data/` for portfolio items and links.
- Edit `scss/app.scss` and `scss/_settings.scss` for styles. The Node script in `_scripts/styles.mjs` compiles them to the tracked `css/app.css`, which Jekyll copies into the site. Include the regenerated CSS with Sass changes.
- The browser loads jQuery, What Input, and Foundation from versioned CDN URLs in `_includes/scripts.html`. The local `js/app.js` initializes Foundation. When updating a CDN dependency, synchronize its version with the dependency change and update the corresponding integrity hash.

## Local build and preview

- Work from the repository root with Ruby 3.3, Bundler, Node.js 24 LTS and npm. See [README.md](README.md) for setup. Clear any external `BUNDLE_GEMFILE` override. Use separate Windows and WSL installs.
- Run `bundle install` for the pinned GitHub Pages stack and `npm ci` for frontend dependencies. Keep Gemfile.lock and package-lock.json in sync with dependency changes. Check the [Pages dependency table](https://pages.github.com/versions/) before changing the Pages pin.
- For content changes, run `bundle exec jekyll serve --livereload` and open [localhost:4000](http://localhost:4000/). The tracked CSS is sufficient. Restart after editing `_config.yml`.
- For style changes, run `npm run build` and review the CSS diff. Use `npm start` in a second terminal to watch Sass files. Dart Sass loads Foundation and Motion UI from node_modules. Preserve the shared import order and browser targets. Foundation's print styles trigger a known Autoprefixer warning about `color-adjust`.
- For a production check, run `npm run build` followed by `JEKYLL_ENV=production bundle exec jekyll build` in a POSIX shell. Inspect `_site/` and keep it out of commits.

## Check the result and publish

- Preview the home, About, and 404 pages. For layout or script changes, check narrow and wide viewports, exercise the responsive navigation, and look for missing assets or script errors in the browser developer tools.
- For branch-based publishing, GitHub Pages builds the Jekyll source from its configured branch and folder using the checked-in CSS. The built-in Pages build skips the npm build. Confirm the active source in **Settings > Pages** and check the Pages deployment after merging. There is no custom Pages workflow in this checkout. A [custom Pages workflow](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages) could install the asset dependencies, run `npm ci` and `npm run build` before Jekyll, and deploy the resulting `_site/` artifact.

## References

- [GitHub Pages local Jekyll testing](https://docs.github.com/en/pages/setting-up-a-github-pages-site-with-jekyll/testing-your-github-pages-site-locally-with-jekyll)
- [GitHub Pages publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- [Jekyll documentation](https://jekyllrb.com/docs/)
- [Foundation 6.6.3 source](https://github.com/foundation/foundation-sites/tree/v6.6.3)
- [Foundation Sass](https://get.foundation/sites/docs/sass.html), [XY Grid](https://get.foundation/sites/docs/xy-grid.html), and [JavaScript](https://get.foundation/sites/docs/javascript.html)
