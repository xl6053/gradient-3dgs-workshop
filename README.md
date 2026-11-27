# Gradient’s Gaussian Workshop

[Play online](https://gradient-gaussian-workshop.appealingmonad9.chatgpt.site) — public classroom link, no sign-in required.

An interactive 3D Gaussian Splatting lesson for classroom demonstrations and independent exploration. Help Gradient the red panda repair a rendering engine, one mathematical module at a time.

**Languages:** English (default), Portuguese (Brazil), and Simplified Chinese. Language changes preserve the current experiment and completed repairs.

## Play

Open the published GitHub Pages URL in a modern browser and choose **Let’s repair it**. Students do not need a GitHub account, Python, a terminal, or an installation to visit the published static site.

For an offline class, download the repository ZIP, extract it, and double-click the **root `index.html`**. That entry contains all code, visuals and translations and works without an internet connection. `dist/index.html` is the modular development entry; serve it over HTTP when developing.

## The five repairs

1. Explore position μ, rotation q, scale s, spherical harmonic color SH and opacity o.
2. Assemble the covariance from q and s, distinguishing shape from center position.
3. Calibrate W in a split view. The real camera and Gaussian remain fixed while predicted centers and coordinate axes update.
4. Differentiate perspective projection and watch `J Σc Jᵀ` produce a 2D covariance ellipse.
5. Reorder three fixed-color, fixed-alpha Gaussians to match a target composite pixel.

The handbook explains formulas and conventions. Progress is stored only in the current browser. No server, login, API keys, analytics, or third-party CDN is needed for the game itself.

## Publish on GitHub Pages

1. Create a **public** GitHub repository, for example `gradient-3dgs-workshop`.
2. Upload the **contents** of this folder, with `index.html` directly at the repository root.
3. Open **Settings → Pages**.
4. Choose **Deploy from a branch**, then **main** and **/(root)**, and save.
5. Wait for deployment, then use the actual URL shown by GitHub under **Visit site**. Share that URL with the class.

The usual project-site URL is `https://YOUR-USERNAME.github.io/YOUR-REPOSITORY/`. This is a format example, not an already-created website.

See [GitHub’s publishing-source documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) or the [Chinese walkthrough](发布到GitHub说明.md).

## Develop and update

Edit files in `dist/`. Rebuild the standalone root entry before uploading changes:

```bash
node scripts/export-offline.cjs index.html
```

No build dependencies are required. To preview the modular source:

```bash
python3 -m http.server 4173 --directory dist
```

Open `http://localhost:4173`. For checks:

```bash
node test-math.mjs
node tests/test-i18n.mjs
```

Browser regression tests use Playwright. See [development notes](DEVELOPMENT.zh-CN.md).

## Teaching scope

This is a pedagogical visualization of the rendering path, not a full 3DGS training implementation. The SH demonstration uses a simplified first-order directional term; projection uses the Gaussian-center Jacobian; the alpha stage fixes effective alpha at one pixel. Three-dimensional Gaussian visuals show particles and equal-weight contours.

The camera convention is x right, y up, z forward. This is a left-handed camera frame. Its orthogonal change of basis R is distinct from the Gaussian’s rotation Rq. The handbook documents the conversion to Three.js’s internal right-handed camera.

Reference: Kerbl et al., [3D Gaussian Splatting for Real-Time Radiance Field Rendering](https://repo-sam.inria.fr/fungraph/3d-gaussian-splatting/), 2023.

Third-party licensing: [Three.js MIT license](dist/vendor/THREE-LICENSE.txt).
