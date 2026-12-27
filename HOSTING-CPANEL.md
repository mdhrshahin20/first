# Hosting FIRSTS on cPanel

This guide has not been tried on a real cPanel account. Menu names differ a little between hosts.

In the examples, `USER` is your cPanel user name, the app is in `/home/USER/firsts`, and the data is in
`/home/USER/firsts-data`. Replace `yourdomain.com` with your domain.

## 1. Check that your plan can run it

Ask your host these before you start. If any answer is "no", use a VPS instead.

- Is there **Setup Node.js App** in cPanel, with **Node 22.13 or newer**? Older versions cannot run the app.
- Is there **Terminal** or SSH access?
- Is the home folder on the server's **own disk**, not network storage? SQLite can be damaged on network storage.
- Is there enough memory to run `npm run build`? Low shared-hosting limits often stop it (see step 5).

## 2. Upload the code

Put the project in `/home/USER/firsts`, **not** inside `public_html`. Use **Git Version Control** in cPanel, or
upload a zip with **File Manager**.

Do **not** upload `node_modules`, `.next`, `data` or `.env.local`. The server installs and builds its own.

## 3. Create the data folder

In Terminal:

```bash
mkdir -p /home/USER/firsts-data
chmod 700 /home/USER/firsts-data
```

It is outside the app folder so that uploading a new version cannot erase the profiles.

## 4. Create the Node.js app

In **Setup Node.js App**, choose **Create Application**:

| Field | Value |
| --- | --- |
| Node.js version | 22.13 or newer |
| Application mode | Production |
| Application root | `firsts` |
| Application URL | your domain |
| Application startup file | `server.js` |

Add these environment variables:

| Name | Value |
| --- | --- |
| `FIRSTS_DB_FILE` | `/home/USER/firsts-data/firsts.db` |
| `NEXT_PUBLIC_SITE_URL` | `https://yourdomain.com` |
| `NEXT_PUBLIC_SITE_HOST` | `yourdomain.com` |

The two `NEXT_PUBLIC_` values are written into the app **when it is built**. If you change them, build again.

Save. cPanel shows a command for entering the app's environment, similar to:

```bash
source /home/USER/nodevenv/firsts/22/bin/activate && cd /home/USER/firsts
```

Run that command in Terminal before every `npm` or `node` command below.

## 5. Install and build

```bash
npm install --include=dev
```

```bash
NEXT_PUBLIC_SITE_URL=https://yourdomain.com NEXT_PUBLIC_SITE_HOST=yourdomain.com npm run build
```

Then press **Restart** in Setup Node.js App.

`--include=dev` is needed because the build uses packages that production mode would skip.

**If the build is killed or runs out of memory**, ask your host to raise the limit. Another way is to build on a
Linux machine (or WSL, or a CI job) with the same Node major version and the same two `NEXT_PUBLIC_` values,
then upload the `.next` folder into `/home/USER/firsts`. A `.next` folder built on Windows may not work on a
Linux server.

## 6. Turn on HTTPS

Run **SSL/TLS Status → AutoSSL** for the domain, then turn on **Force HTTPS Redirect** under **Domains**.
The app should not be used over plain HTTP.

## 7. Check that it works

- [ ] The home page opens at `https://yourdomain.com`.
- [ ] Create a card with a photo and get a link.
- [ ] Open the link in a private window: hidden answers are absent, and the view count appears.
- [ ] `/analytics` opens. It is public and shows totals only.
- [ ] Restart the app: the card is still there.
- [ ] Edit the card, then delete it.
- [ ] Paste a live link into Facebook's sharing debugger.

"SQLite is an experimental feature" in the log is expected.

## 8. Daily backup

In **Cron Jobs**, add a job that runs once a day. Cron does not know where Node is, so give the full path
(the same folder as in the `source` command):

```cron
0 3 * * * cd /home/USER/firsts && FIRSTS_DB_FILE=/home/USER/firsts-data/firsts.db /home/USER/nodevenv/firsts/22/bin/node scripts/backup.mjs >> /home/USER/firsts-data/backup.log 2>&1
```

Backups are written to `/home/USER/firsts-data/backups/`, and the last 7 are kept. Run the command once in
Terminal to check it. **Download a copy regularly**: these backups are on the same server as the data.

To restore, press **Stop App** and follow "Backup and restore" in [README.md](README.md), then start the app.

## 9. Update to a new version

1. Run a backup.
2. Upload or pull the new code.
3. Run the commands in step 5 again.
4. Press **Restart**.

## Removing a card

If someone reports a card, run this in Terminal (after the `source` command). Without `--yes` it only shows it:

```bash
FIRSTS_DB_FILE=/home/USER/firsts-data/firsts.db node scripts/remove.mjs the-link-name
```

## Before you share the site widely

- **Rate limits can be bypassed.** The app trusts the first value of `X-Forwarded-For`, which a visitor can
  fake. The right value depends on your host (Apache, LiteSpeed, or Cloudflare in front), so `clientIp` in
  `lib/rateLimit.ts` still needs changing once you know it. Ask the host which header carries the visitor's IP.
  New cards are also capped for everyone together (`FIRSTS_MAX_CREATES_PER_HOUR`, 500 by default).
- **Several app processes.** cPanel may start more than one under load. Each keeps its own rate-limit counts, so
  the limits become looser. Ask the host whether the app can be limited to one process.

## Problems

| What you see | What to check |
| --- | --- |
| 503 or "Application failed to start" | The Node version, that the build finished, and the app's error log |
| `No such built-in module: node:sqlite` | The Node version is older than 22.13 |
| Page loads without styling | Build again, then restart |
| Links show the wrong domain | Build again with the right `NEXT_PUBLIC_` values |
| Changes do not appear | Press **Restart** |
| Creating a card fails | The `FIRSTS_DB_FILE` path, and that your user can write to that folder |
