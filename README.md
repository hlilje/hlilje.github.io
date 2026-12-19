# Hampus Liljekvist’s personal website

[hlilje.com](https://hlilje.com) is a GitHub Pages site built with Jekyll, Foundation for Sites 6.6.3 and Motion UI 2.0.3.

## Local setup

Use Ruby 3.3 with Bundler and native build tools, plus Node.js 24 LTS with npm. The version files are `.ruby-version` and `.nvmrc`. On Windows, use [RubyInstaller with Devkit](https://jekyllrb.com/docs/windows/) or run the entire toolchain inside WSL with the checkout in the Linux filesystem.

Run these commands from the repository root. Clear any old `BUNDLE_GEMFILE` override so Bundler reads this project's Gemfile.

```sh
bundle install
npm ci
npm run build
bundle exec jekyll serve --livereload
```

Open [localhost:4000](http://localhost:4000/). Jekyll rebuilds pages as you edit them. Restart the server after changing `_config.yml`. For content-only changes, the committed stylesheet lets you skip the npm commands.

For Sass development, run `npm start` in a second terminal. It compiles `scss/app.scss` and watches the `scss/` directory. Jekyll serves the resulting `css/app.css` and handles live reload.

## Production build

After installing dependencies, run the following in a POSIX shell.

```sh
npm run build
JEKYLL_ENV=production bundle exec jekyll build
```

Inspect `_site/` and check the home, About and 404 pages on mobile and desktop. Keep `_site/` out of Git.

[The Pages workflow](.github/workflows/pages.yml) builds and checks pull requests targeting `master`. Pushes and manual runs on `master` also upload and deploy `_site/` when GitHub Pages is configured for GitHub Actions. Only the deploy job has Pages write access.

**Keep committing the regenerated `css/app.css` with style changes** until the first Actions deployment is verified. Branch-based publishing skips npm.

## Dependencies

- Bundler locks the [GitHub Pages stack](https://pages.github.com/versions/) for [local testing](https://docs.github.com/en/pages/setting-up-a-github-pages-site-with-jekyll/testing-your-github-pages-site-locally-with-jekyll). Review the Pages release before updating the Gemfile pin. Commit both lockfiles when their dependencies change.
- `_scripts/styles.mjs` uses Dart Sass and PostCSS with Autoprefixer. Browser targets live in `package.json`. Foundation 6.6.3 still uses legacy Sass imports and emits a warning about `color-adjust` in its print styles. Motion UI 2.0.3 is deprecated and retained for visual compatibility.
- The browser loads JavaScript from the CDN URLs in [the scripts include](_includes/scripts.html). When upgrading a browser dependency, update its URL and integrity hash together.

[Validate HTML](https://validator.w3.org/nu/?doc=https%3A%2F%2Fhlilje.com%2F) · [Check links](https://validator.w3.org/checklink?uri=https%3A%2F%2Fhlilje.com%2F&hide_type=all&depth=&check=Check)
