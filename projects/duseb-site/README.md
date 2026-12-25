# Duseb site

The V2 homepage and referral page are static. Edit files in `src/`. No npm install, runtime secrets, database or persistent storage are required. Newsreader fonts and their license are included.

From this directory use Node 24 to run `npm test` and `npm run build`. The build replaces the generated `out/` directory. Run `npm run preview` with Python 3 and open http://127.0.0.1:4173/. For the production server run `docker build -t duseb-site .` followed by `docker run --rm -p 127.0.0.1:8080:8080 duseb-site`.

## Coolify

After pushing the site commit to GitHub, check the Duseb site workflow. It builds the image and checks the public routes. Create a Git application using the [Dockerfile build pack](https://coolify.io/docs/applications/builds/dockerfile).

| Setting | Value |
| --- | --- |
| Repository | https://github.com/blaiseAI/duseb |
| Branch | main |
| Base Directory | /projects/duseb-site |
| Dockerfile Location | /Dockerfile |
| Ports Exposes | 8080 |
| Domain | https://duseb.pro |
| Health check | HTTP GET / on 8080 |
| Watch paths, if enabled | projects/duseb-site/** |

The Dockerfile runs the tests and builds only the agency site. Caddy serves the generated files over HTTP behind Coolify's HTTPS proxy. Leave custom build and start commands and host port mappings unset.

Point the apex A record at the Coolify server's public IPv4 address. Check any existing apex AAAA record routes to the same server over IPv6. Preserve mail records and existing product subdomains. Verify HTTPS on / and /partners/ after deployment and check /robots.txt and /sitemap.xml.

Contact and referral buttons open email drafts to seblaise@duck.com. The calculator uses dollar amounts as examples. Confirm the inbox and referral terms before launch. There is no referral tracking or demo backend.

## Automatic production deployments

Every push to main runs the Duseb site workflow. After the container checks pass, the deploy job confirms the commit is still current and sends a signed push event to Coolify for that SHA. Pull requests and manual workflow runs never deploy. A successful job means Coolify queued the deployment. Check the duseb-site deployment log for the final container health result.

Keep Auto Deploy enabled on the public-repository application so it accepts signed manual GitHub webhook events. Do not add a direct push webhook or a second deploy trigger. To rotate the signing key, update both the Coolify application’s GitHub Webhook Secret and the GitHub Actions secret `DUSEB_COOLIFY_WEBHOOK_SECRET`. Keep the key out of source control.
