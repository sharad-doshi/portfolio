# Sharad Doshi portfolio

Static personal site for Sharad Doshi. The publishable files live in `docs/`.

## Preview locally

From the repository root:

```bash
python3 -m http.server 8000 --directory docs
```

Then open [http://localhost:8000](http://localhost:8000).

## Publish on GitHub Pages

Leave the site unpublished until you are ready. When you want to deploy:

1. Push this repository to GitHub.
2. Open the repository on GitHub and go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
4. Set the branch to **main** and the folder to **/docs**.
5. Save.

The site uses relative links, so it works at a GitHub Pages user domain or a project subpath.

Working Markdown, design references, and other internal materials should stay out of `docs/` and out of any public commit.
