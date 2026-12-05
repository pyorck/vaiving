// Tiny server-rendered login page. The admin app itself is only sent to logged-in users.

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export function loginPage(error?: string) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="robots" content="noindex, nofollow" />
<title>Vaiving admin · Log in</title>
<style>
  body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #07364a; font-family: system-ui, sans-serif; }
  form { background: #fff; padding: 2rem; border-radius: 14px; width: min(22rem, 90vw); box-shadow: 0 20px 50px -20px rgba(0,0,0,.5); }
  h1 { margin: 0 0 1.25rem; font-size: 1.35rem; }
  h1 span { background: #ffe800; padding: 0 .25rem; }
  label { display: block; font-weight: 600; font-size: .9rem; margin-bottom: .35rem; }
  input { width: 100%; box-sizing: border-box; font: inherit; padding: .7rem .85rem; border: 1.5px solid #000; border-radius: 8px; }
  button { margin-top: 1rem; width: 100%; font: inherit; font-weight: 700; padding: .75rem; border: 0; border-radius: 8px; background: #000; color: #ffe800; cursor: pointer; }
  .err { margin: 0 0 1rem; padding: .6rem .75rem; background: #fff3f3; border-left: 3px solid #c00; font-size: .9rem; }
</style>
</head>
<body>
  <form method="post" action="/api/auth/login">
    <h1><span>Vaiving</span> admin</h1>
    ${error ? `<p class="err" role="alert">${esc(error)}</p>` : ''}
    <label for="password">Password</label>
    <input id="password" name="password" type="password" autocomplete="current-password" required autofocus />
    <button type="submit">Log in</button>
  </form>
</body>
</html>`;
}
