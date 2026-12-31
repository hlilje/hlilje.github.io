# Hampus Liljekvist's personal website

This is the source for [hlilje.com](https://hlilje.com), a personal site hosted on GitHub Pages. GitHub Actions deploys the site. When changing the custom domain in **Settings > Pages**, update both `url` in `_config.yml` and the expected `production` URL in `_scripts/check.mjs`. Jekyll renders the site from the repository root. The UI uses Foundation for Sites 6.9.0 for styles and native JavaScript for navigation.

## Where to make changes

- Edit `index.html`, `about.md`, and `404.md` directly. Keep the Markdown permalinks so Jekyll emits `about.html` and `404.html`. Update `last_modified_at` when revising the biography.
- Edit `_layouts/` and `_includes/` for shared templates and `_data/` for portfolio items, work history (`_data/work.yml`) and links.
- Prefer built-in ZURB Foundation classes for layout and styling. When the defaults need adjusting, use Foundation settings in `scss/_settings.scss` where practical. Add custom styles in `scss/app.scss` only for needs the classes and settings cannot reasonably cover.
- Edit `scss/app.scss` and `scss/_settings.scss` for styles. The build compiles them through `_scripts/styles.mjs`. Keep only site overrides in the settings file and check print preview after layout changes.
- Edit `_scripts/app.js` for JavaScript. The build in `_scripts/build.mjs` minifies the native navigation and analytics consent script with esbuild. Show the consent controls in development. Load Google Analytics only in production after explicit opt-in. Keep navigation links usable if the script fails to load. Manage dependency versions through npm.
- The build fingerprints CSS and JavaScript independently. Use `site.data.assets.css` and `site.data.assets.js` in templates. Keep the hashed files and generated `_data/assets.json` out of Git.
- Keep local WOFF2 fonts and their licenses in `fonts/`. The footer uses `_includes/social.svg` symbols keyed by `_data/links.yml`. Preserve attribution when replacing artwork. See README.md for asset sources.
- Maintain sharing metadata in `_includes/head.html`. Check the generated sitemap and robots file when adding pages or changing URLs.

## Local build and preview

- Work from the repository root with Ruby 3.3, Bundler, Node.js 24 LTS and npm. See [README.md](README.md) for setup. Clear any external `BUNDLE_GEMFILE` override. Use separate Windows and WSL installs.
- Run `bundle install` for standalone Jekyll 4.4 and `npm ci` for frontend dependencies. Keep Gemfile.lock and package-lock.json in sync with dependency changes.
- On a fresh checkout, run `npm run build` before the first preview. Run `bundle exec jekyll serve --livereload` and open [localhost:4000](http://localhost:4000/). Restart after editing `_config.yml`.
- For style changes, run `npm run build` and verify the rendered styles. Use `npm start` in a second terminal to watch Sass and JavaScript files. Dart Sass loads Foundation from node_modules. Configure Foundation through `@forward` in `scss/_settings.scss` and preserve the browser targets.
- For a production check, run `npm run build` followed by `JEKYLL_ENV=production bundle exec jekyll build` in a POSIX shell. Run `npm test` against the generated site. Install Chromium with `npx playwright install --only-shell chromium` after installing or upgrading Playwright. Keep `_site/` out of commits.

## Check the result and publish

- After every change, check `README.md`, `AGENTS.md` and any other relevant documentation against the final implementation. Correct outdated instructions and document any changes to setup, commands, behaviour, testing or deployment before finishing.
- When making substantive changes, review the copyright range in `LICENSE`. Keep 2013 as the starting year and update the ending year to the year of the latest substantive change. Leave third-party licence notices intact.
- Preview the home, About, and 404 pages. For layout or script changes, check narrow and wide viewports, exercise the responsive navigation and keyboard skip link, verify local fonts and icons, and look for missing assets or script errors in the browser developer tools.
- Check `.github/workflows/pages.yml` when changing build commands. Pull requests targeting `master` build and validate the site. Only pushes and manual runs on `master` can deploy. Keep the Pages source set to GitHub Actions so npm builds CSS and JavaScript before Jekyll runs. Verify the deployment after pushing.

## References

- [Jekyll with GitHub Actions](https://jekyllrb.com/docs/continuous-integration/github-actions/)
- [GitHub Pages publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- [Jekyll documentation](https://jekyllrb.com/docs/)
- [Foundation 6.9.0 source](https://github.com/foundation/foundation-sites/tree/v6.9.0)
- [Foundation Sass](https://get.foundation/sites/docs/sass.html), [XY Grid](https://get.foundation/sites/docs/xy-grid.html), and [JavaScript](https://get.foundation/sites/docs/javascript.html)
