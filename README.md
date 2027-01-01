# littlebluemarble.com, until the shop opens

A static "coming soon" page in the storefront's style. Plain HTML, CSS and
JavaScript, with no build step, cookies or trackers. GitHub Pages serves the
`main` branch as it is, so pushing to `main` publishes.

    python3 -m http.server 4174    # then open http://localhost:4174

The design, photos, fonts and globe are copied from the shop's repository as of
31 December 2026. If the home page there changes, copy them again.

`404.html` is a copy of `index.html`, so any address shows the page. After
editing one, run `cp index.html 404.html`.

## Pointing littlebluemarble.com here

1. Check that Settings → Pages in this repository shows `littlebluemarble.com`
   as the custom domain.
2. In Squarespace: Domains → `littlebluemarble.com` → DNS. Delete only the
   website records (the four `A` records for `@` and the `www` `CNAME`), then add:

   | Type | Host | Value |
   |---|---|---|
   | A | @ | 185.199.108.153 |
   | A | @ | 185.199.109.153 |
   | A | @ | 185.199.110.153 |
   | A | @ | 185.199.111.153 |
   | CNAME | www | null-jones.github.io |

   Keep everything else. `MX` and `TXT` carry the email, and `staging` is the
   test shop.
3. Once GitHub's DNS check passes, tick **Enforce HTTPS** on the same page. Until
   the certificate arrives, usually within an hour, visitors may see a security
   warning.

## When the shop opens

Follow the DNS step in the shop's `infra/runbooks/launch-plan.md`: point `@` and
`www` at its load balancer instead. Then remove the custom domain here and
archive this repository.

## Credits

The print shows modified EUMETSAT data, used under CC BY 4.0, with NASA Black
Marble night lights. Coastlines are from NASA Blue Marble. Fraunces and Inter are
under the [SIL Open Font License](fonts/OFL.txt).
