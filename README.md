# Hampus Liljekvist’s personal website

[hlilje.com](https://hlilje.com) is a GitHub Pages site built with Jekyll, Foundation for Sites 6.6.3 and Motion UI 2.0.3.

## Editing pages

Edit `index.html`, `about.md` and `404.md` directly. The frontpage and page layouts share `_layouts/default.html`. Set `last_modified_at` in `about.md` when you revise the biography. The sidebar, footer and biography use named links from `_data/links.yml`.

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

Inspect `_site/` and check the home, About and 404 pages on mobile and desktop. Keep `_site/` out of Git.

[The Pages workflow](.github/workflows/pages.yml) builds and checks pull requests targeting `master`. Pushes and manual runs on `master` also upload and deploy `_site/` to GitHub Pages. Only the deploy job has Pages write access.

Git ignores `css/app.css` and `js/app.min.js`. Commit changes to the source files and the workflow will regenerate both assets before Jekyll builds the site.

## Dependencies

- Local previews and GitHub Actions use standalone [Jekyll 4.4](https://jekyllrb.com/docs/continuous-integration/github-actions/) through Bundler. GitHub Pages serves the generated site. Commit `Gemfile.lock` and `package-lock.json` when their dependencies change.
- `_scripts/styles.mjs` uses Dart Sass and PostCSS with Autoprefixer. Browser targets live in `package.json`. Foundation 6.6.3 still uses legacy Sass imports and emits a warning about `color-adjust` in its print styles. Motion UI 2.0.3 is deprecated and retained for visual compatibility.
- `_scripts/build.mjs` uses esbuild to bundle [the JavaScript entry point](_scripts/app.js), jQuery, What Input and Foundation into `js/app.min.js`. The [scripts include](_includes/scripts.html) loads this file from the site. Update browser dependencies through npm and check the responsive menu after upgrades.

[Validate HTML](https://validator.w3.org/nu/?doc=https%3A%2F%2Fhlilje.com%2F) · [Check links](https://validator.w3.org/checklink?uri=https%3A%2F%2Fhlilje.com%2F&hide_type=all&depth=&check=Check)
