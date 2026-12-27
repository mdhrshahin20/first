// Start file for hosts that need one, such as cPanel (Phusion Passenger). See HOSTING-CPANEL.md.
// Elsewhere, `npm start` is enough. Run `npm run build` first.
process.env.NODE_ENV = "production";
// the app reads fonts and its default data folder relative to the working directory
process.chdir(__dirname);

const { createServer } = require("node:http");
const next = require("next");

const app = next({ dev: false, dir: __dirname });
const handle = app.getRequestHandler();

app.prepare().then(
  () => createServer((req, res) => handle(req, res)).listen(process.env.PORT || 3000),
  (error) => {
    console.error(error);
    process.exit(1);
  },
);
