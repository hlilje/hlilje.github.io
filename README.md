# Hampus Liljekvist’s personal website

[hlilje.com](https://hlilje.com) is a GitHub Pages site built with Jekyll, Foundation for Sites 6.9.0 and a small set of custom styles.

## Editing pages

Edit `index.html`, `about.md` and `404.md` directly. The frontpage and page layouts share `_layouts/default.html`. Set `last_modified_at` in `about.md` when you revise the biography. The sidebar, footer and biography use named links from `_data/links.yml`.

The homepage uses Foundation Cards and the XY Grid with matching horizontal and vertical gutters. Adjust card settings in `scss/_settings.scss`. Edit homepage cards in display order in `_data/portfolio.yml`. Each entry has a `title`, a `url` and a short plain-text `description`.

Keep the About timeline in `_data/work.yml`, newest first. Each entry has an employer, URL, dates, optional role and either Markdown `highlights` or `projects` listed newest first with a `title` and Markdown `description`. Dates sit below job titles on screens narrower than 640 px. Project headings appear on all screens, with an inner timeline from 640 px. Jekyll renders the list without JavaScript.

The shared head in `_includes/head.html` builds canonical URLs, Open Graph previews and the home page’s Schema.org Person data from front matter, `_config.yml` and `_data/links.yml`. The Person data uses `alias` from `_config.yml` for the author’s public handle. X previews use Open Graph metadata. Keep descriptions current when adding pages. The 404 page has a noindex directive and is excluded from `sitemap.xml`. Jekyll generates the sitemap and its link in `robots.txt` using the configured site URL.

## Local assets

- The Latin 400 WOFF2 files in `fonts/` come from [Google Fonts](https://fonts.google.com/) (Roboto v51, Source Sans Pro v24 and Montserrat v31). Keep the preloads in `_includes/head.html` in sync with the font faces in `scss/app.scss`. With `font-display: optional`, slow loads keep the fallback font for that page view to avoid a visible swap. Keep each family’s license with its font.
- `_includes/social.svg` contains the five brand icons from [Font Awesome Free 7.3.1](https://fontawesome.com/license/free). The footer embeds the symbols in the HTML so they render without a separate request on cold loads. Keep the symbol IDs in sync with the link keys in `_data/links.yml` and preserve the attribution when updating icons.
- The About page displays one 1024 × 1024 WebP portrait at 300 × 300 CSS pixels for sharp rendering through 3× pixel density. Sharing metadata uses the same file.
- The footer embeds `_includes/logo.svg` directly. Jekyll uses the same artwork to generate the SVG favicon at `/images/logo.svg`. Keep `favicon.ico` for fallback. The 180 × 180 `apple-touch-icon.png` uses the same logo at 144 × 144 on white with 18 px padding.
- The navigation links are visible by default. The head preloads the script, which runs immediately after the header to collapse the menu below 40em before the content renders. The home link, browser titles and Open Graph site name use the full name from `author` in `_config.yml`. On mobile the home link sits beside Menu. Analytics setup waits for DOMContentLoaded. Keep the media query in `_scripts/app.js` in sync if you override that breakpoint.

## Local setup

Use Ruby 3.3 with Bundler and native build tools, plus Node.js 24 LTS with npm. The version files are `.ruby-version` and `.nvmrc`. On Windows, use [RubyInstaller with Devkit](https://jekyllrb.com/docs/windows/) or run the entire toolchain inside WSL with the checkout in the Linux filesystem.

Run these commands from the repository root. Clear any old `BUNDLE_GEMFILE` override so Bundler reads this project's Gemfile.

```sh
bundle install
npm ci
npm run build
bundle exec jekyll serve --livereload
```

Open [localhost:4000](http://localhost:4000/). Jekyll rebuilds pages as you edit them. Restart the server after changing `_config.yml`. On subsequent visits, you can skip the npm commands if the generated assets and their manifest are present and up to date.

For Sass or JavaScript development, run `npm start` in a second terminal. It rebuilds CSS and JavaScript when files in `scss/` or `_scripts/` change. Jekyll serves both assets and handles live reload.

## Production build and checks

Install the Playwright browser once after `npm ci` and again when upgrading Playwright. On Linux, add `--with-deps` if system libraries are missing.

```sh
npx playwright install --only-shell chromium
```


After installing dependencies, run the following in a POSIX shell.

```sh
npm run build
JEKYLL_ENV=production bundle exec jekyll build
npm test
```

[`npm test`](_scripts/check.mjs) expects a production build. It validates HTML, internal links, asset hashes, social icons, responsive image files and Person metadata. It checks canonical URLs, Open Graph URLs and images, the sitemap and `robots.txt` against `https://hlilje.com`. It also verifies that the 404 page has a `noindex` directive and no canonical link.

The Chromium tests block external requests and check local font loading, keyboard navigation, the fallback when JavaScript fails and print layout. They run axe accessibility checks, including colour contrast, at seven viewport widths from 320 to 1280 px. On mobile, they check both the collapsed and expanded menu.

Set `SITE_DIR` to test an alternative production build directory. When adding a page, update the page list in the check script.

Inspect `_site/` and keep it out of Git. Development and production builds show the opt-in bar, fixed to the bottom of the viewport with space below the footer. It uses Foundation’s Callout mixin and Button and Close Button classes with native JavaScript for consent and dismissal. Development previews omit the Google Analytics ID so you can test Allow, reload and change your choice without loading Google Analytics. Production loads Google Analytics only after Allow. The site tag disables Google Signals and advertising personalisation. Allow and Decline persist in local storage. Privacy details opens in a new tab and appears on its own row below the question on mobile. Close dismisses the bar for this page only and has a 44 × 44 px tap target below 640 px. Use Analytics settings in the footer to change the choice. Dismissing the reopened bar returns focus without scrolling back to the footer. Check the home, About and 404 pages on both sides of the 640 px navigation breakpoint.

- Compare screenshots after fonts load. Check the portrait at 1× and 2× and confirm that all five footer icons appear. Throttle the network and check that the icons stay in place as the menu and analytics controls initialise.
- Use Tab and Enter to skip to the main content. Test the mobile menu with Enter and Space. Tab into the open menu and press Escape to confirm it closes and focus returns to the Menu button. Resize the window across the breakpoint. With JavaScript disabled or the script request blocked, the navigation should remain visible.
- Check keyboard focus, a narrow viewport at high zoom and the increased contrast preference.
- Check print preview for full-width text, readable link URLs and sensible page breaks. The navigation, sidebar and footer are hidden in print.
- Confirm the sitemap contains the home and About URLs, and that development previews make no analytics requests.

[The Pages workflow](.github/workflows/pages.yml) builds and checks pull requests targeting `master`. Pushes and manual runs on `master` also upload and deploy `_site/` to GitHub Pages. Only the deploy job has Pages write access.

## Asset caching

`npm run build` writes `css/app.<hash>.css` and `js/app.<hash>.js`, then records their URLs in `_data/assets.json`. Each hash uses the first 12 hexadecimal characters of the file’s SHA-256 digest. Jekyll reads the manifest through `site.data.assets`. The build removes obsolete hashed files. Git ignores these outputs, so commit only source changes.

## Dependencies

- Local previews and GitHub Actions use standalone [Jekyll 4.4](https://jekyllrb.com/docs/continuous-integration/github-actions/) through Bundler. GitHub Pages serves the generated site. Commit `Gemfile.lock` and `package-lock.json` when their dependencies change.
- `_scripts/styles.mjs` uses Dart Sass and PostCSS with Autoprefixer. CSS targets follow Browserslist defaults excluding Internet Explorer in `package.json`. The JavaScript target is ES2020 in `_scripts/build.mjs`. `scss/_settings.scss` configures Foundation with `@forward` and `scss/app.scss` loads it with `@use`. Only dependency warnings are silenced. The site includes its screen typography mixins and supplies its own print rules.
- `_scripts/build.mjs` uses esbuild to minify [the native navigation and analytics consent script](_scripts/app.js) into the hashed JavaScript file. The [scripts include](_includes/scripts.html) loads this file from the site. Foundation declares jQuery, Motion UI and What Input as peer dependencies, so npm may install them. The browser loads none of these JavaScript libraries.
- [Dependabot](.github/dependabot.yml) checks npm, Bundler and GitHub Actions weekly. It groups minor and patch updates per ecosystem and leaves major upgrades separate.

[Validate HTML](https://validator.w3.org/nu/?doc=https%3A%2F%2Fhlilje.com%2F) · [Check links](https://validator.w3.org/checklink?uri=https%3A%2F%2Fhlilje.com%2F&hide_type=all&depth=&check=Check)
