# Hampus Liljekvist's personal website

This is the source for [hlilje.com](https://hlilje.com), a personal site hosted on GitHub Pages with the custom domain recorded in `CNAME`. Jekyll renders the site from the repository root. The UI uses Foundation for Sites 6.6.3 and Motion UI.

## Where to make changes

- Edit `index.html`, `about.html`, and `404.html` for page entry points, and `_pages/` for the About and 404 copy.
- Edit `_layouts/` and `_includes/` for shared templates and `_data/` for portfolio items and links.
- Edit `scss/app.scss` and `scss/_settings.scss` for styles. Gulp compiles them to the tracked `css/app.css`, which Jekyll copies into the site. Include the regenerated CSS with Sass changes.
- The browser loads jQuery, What Input, and Foundation from versioned CDN URLs in `_includes/scripts.html`. The local `js/app.js` initializes Foundation. When updating a CDN dependency, synchronize its version with the dependency change and update the corresponding integrity hash.

## Preview and build with Jekyll

Run the Jekyll commands from the repository root. The checked-in CSS is sufficient for content and template changes.

The repository has no Gemfile. To match the built-in GitHub Pages Jekyll stack, install Ruby and Bundler and make a local Gemfile outside the checkout with the `github-pages` version listed in the [GitHub Pages dependency table](https://pages.github.com/versions/). On Windows, see [Jekyll on Windows](https://jekyllrb.com/docs/windows/) for RubyInstaller with Devkit or WSL setup.

For a WSL setup, keep the checkout in the Linux filesystem (for example, `~/code/hlilje.github.io`) and install and run Ruby, Bundler, Node.js, and Yarn inside WSL. Use separate dependency installs for Windows and WSL. The Node version requirement below also applies in WSL.

For example, the following Gemfile uses Pages release 232. Check the dependency table before reusing the pin.

```ruby
source "https://rubygems.org"
gem "github-pages", "232"
gem "webrick"
```

Set `BUNDLE_GEMFILE` to the absolute path of that file in your shell. For example, in PowerShell, if you saved it as `hlilje-pages.Gemfile` in your user profile:

```powershell
$env:BUNDLE_GEMFILE = Join-Path $env:USERPROFILE 'hlilje-pages.Gemfile'
bundle install
bundle exec jekyll serve --livereload
```

Open [http://localhost:4000/](http://localhost:4000/). Jekyll rebuilds when source files change. Restart the server after editing `_config.yml`. For a one-off production-mode build, run `bundle exec jekyll build` with `JEKYLL_ENV` set to `production` for that command. Inspect the generated site in `_site/` and keep that directory out of commits.

## Rebuild Foundation styles

For Sass changes, use Yarn Classic and an x64 Node.js 14 environment for this legacy build. The lockfile resolves `gulp-sass` 4.0.1 and `node-sass` 4.14.1, so current Node.js versions are incompatible with the locked compiler. See the [Node Sass compatibility table](https://github.com/sass/node-sass#node-version-support-policy) and [Yarn Classic install docs](https://classic.yarnpkg.com/en/docs/cli/install/).

```sh
yarn install --frozen-lockfile
yarn build
```

`yarn build` runs the Gulp `sass` task, which compiles Foundation and Motion UI, applies Autoprefixer, and writes `css/app.css`. Check the build output for Sass errors and review the CSS diff. For continuous Sass compilation, run `yarn start` in a second terminal. Its BrowserSync server serves the raw repository files, so use the Jekyll URL to test rendered pages.

## Check the result and publish

- Preview the home, About, and 404 pages. For layout or script changes, check narrow and wide viewports, exercise the responsive navigation, and look for missing assets or script errors in the browser developer tools.
- For branch-based publishing, GitHub Pages builds the Jekyll source from its configured branch and folder using the checked-in CSS. The built-in Pages build skips the Yarn/Gulp task. Confirm the active source in **Settings > Pages** and check the Pages deployment after merging. There is no custom Pages workflow in this checkout. A [custom Pages workflow](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages) could install the asset dependencies, run the Foundation build before Jekyll, and deploy the resulting `_site/` artifact.

## References

- [GitHub Pages local Jekyll testing](https://docs.github.com/en/pages/setting-up-a-github-pages-site-with-jekyll/testing-your-github-pages-site-locally-with-jekyll)
- [GitHub Pages publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- [Jekyll documentation](https://jekyllrb.com/docs/)
- [Foundation 6.6.3 source](https://github.com/foundation/foundation-sites/tree/v6.6.3)
- [Foundation Sass](https://get.foundation/sites/docs/sass.html), [XY Grid](https://get.foundation/sites/docs/xy-grid.html), and [JavaScript](https://get.foundation/sites/docs/javascript.html)
