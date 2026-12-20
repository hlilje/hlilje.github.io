# Hampus Liljekvist’s personal website

[hlilje.com](https://hlilje.com) is a GitHub Pages site built with Jekyll, Foundation for Sites 6.6.3 and a small set of custom styles.

## Editing pages

Edit `index.html`, `about.md` and `404.md` directly. The frontpage and page layouts share `_layouts/default.html`. Set `last_modified_at` in `about.md` when you revise the biography. The sidebar, footer and biography use named links from `_data/links.yml`.

The shared head in `_includes/head.html` builds canonical URLs, Open Graph previews and the home page’s Schema.org Person data from front matter, `_config.yml` and `_data/links.yml`. X previews use Open Graph metadata. Keep descriptions current when adding pages. The 404 page has a noindex directive and is excluded from `sitemap.xml`. Jekyll generates the sitemap and its link in `robots.txt` using the configured site URL.

## Local assets

- The Latin 400 WOFF2 files in `fonts/` come from [Google Fonts](https://fonts.google.com/) (Roboto v51, Source Sans Pro v24 and Montserrat v31). The font faces are declared in `scss/app.scss`. Keep each family’s license with its font.
- `images/social.svg` contains the five brand icons from [Font Awesome Free 7.3.1](https://fontawesome.com/license/free). Keep the symbol IDs in sync with the link keys in `_data/links.yml` and preserve the attribution when updating icons.
- The About portrait uses 300 × 300 and 600 × 600 progressive JPEGs. Both were optimized losslessly. Lossless AVIF and WebP were larger for these photos. Compare decoded pixels and file sizes before switching formats. The larger portrait also appears in sharing metadata.
- `images/logo.svg` is both the footer mark and the SVG favicon. Keep `favicon.ico` for fallback.
- The JavaScript bundle includes Foundation’s responsive toggle. When adding interactive components, import their plugins in `_scripts/app.js` and include the corresponding Sass mixins in `scss/app.scss`.

## Local setup

Use Ruby 3.3 with Bundler and native build tools, plus Node.js 24 LTS with npm. The version files are `.ruby-version` and `.nvmrc`. On Windows, use [RubyInstaller with Devkit](https://jekyllrb.com/docs/windows/) or run the entire toolchain inside WSL with the checkout in the Linux filesystem.

Run these commands from the repository root. Clear any old `BUNDLE_GEMFILE` override so Bundler reads this project's Gemfile.

```sh
bundle install
npm ci
npm run build
bundle exec jekyll serve --livereload
```

Open [localhost:4000](http://localhost:4000/). Jekyll rebuilds pages as you edit them. Restart the server after changing `_config.yml`. On subsequent visits, you can skip the npm commands if both generated assets are present and up to date.

For Sass or JavaScript development, run `npm start` in a second terminal. It rebuilds CSS and JavaScript when files in `scss/` or `_scripts/` change. Jekyll serves both assets and handles live reload.

## Production build

After installing dependencies, run the following in a POSIX shell.

```sh
npm run build
JEKYLL_ENV=production bundle exec jekyll build
```

Inspect `_site/` and keep it out of Git. Analytics loads only in production builds. Check the home, About and 404 pages on both sides of the 640 px navigation breakpoint.

- Compare screenshots after fonts load. Check the portrait at 1× and 2× and confirm that all five footer icons appear.
- Use Tab and Enter to skip to the main content. Open and close the mobile menu with Enter and Space, then resize the window. With JavaScript disabled, the navigation should remain visible.
- Check keyboard focus, a narrow viewport at high zoom and the increased contrast preference. The default palette has known contrast issues on links and the sidebar heading.
- Confirm the sitemap contains the home and About URLs, and that development previews make no analytics requests.

[The Pages workflow](.github/workflows/pages.yml) builds and checks pull requests targeting `master`. Pushes and manual runs on `master` also upload and deploy `_site/` to GitHub Pages. Only the deploy job has Pages write access.

Git ignores `css/app.css` and `js/app.min.js`. Commit changes to the source files and the workflow will regenerate both assets before Jekyll builds the site.

## Dependencies

- Local previews and GitHub Actions use standalone [Jekyll 4.4](https://jekyllrb.com/docs/continuous-integration/github-actions/) through Bundler. GitHub Pages serves the generated site. Commit `Gemfile.lock` and `package-lock.json` when their dependencies change.
- `_scripts/styles.mjs` uses Dart Sass and PostCSS with Autoprefixer. CSS targets follow Browserslist defaults excluding Internet Explorer in `package.json`. The JavaScript target is ES2020 in `_scripts/build.mjs`. Foundation 6.6.3 still uses legacy Sass imports and emits a warning about `color-adjust` in its print styles. Motion UI 2.0.3 remains available to Sass, but the site emits no Motion UI animation classes.
- `_scripts/build.mjs` uses esbuild to bundle [the JavaScript entry point](_scripts/app.js), jQuery, What Input and Foundation into `js/app.min.js`. The [scripts include](_includes/scripts.html) loads this file from the site. Update browser dependencies through npm and check the responsive menu after upgrades.

[Validate HTML](https://validator.w3.org/nu/?doc=https%3A%2F%2Fhlilje.com%2F) · [Check links](https://validator.w3.org/checklink?uri=https%3A%2F%2Fhlilje.com%2F&hide_type=all&depth=&check=Check)
