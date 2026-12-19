/** Login page with one-click demo accounts. */
import { auth } from '../services/authService.js';
import { toast } from '../components/toast.js';

export function loginPage(root) {
  if (auth.isLoggedIn()) { location.hash = auth.dashboardPath(); return; }
  root.innerHTML = `
  <div class="auth-wrap"><div class="auth-card">
    <h1 style="font-size:28px">Welcome back</h1>
    <p class="muted" style="margin:8px 0 24px">Log in to apply for jobs, post vacancies or manage ChakriBD.</p>
    <form id="login-form">
      <div class="field"><label>Email address</label>
        <input class="input" name="email" type="email" required placeholder="you@example.com" autocomplete="email" /></div>
      <div class="field"><label>Password</label>
        <input class="input" name="password" type="password" required placeholder="Your password" autocomplete="current-password" /></div>
      <p class="form-error" id="login-error" hidden></p>
      <button class="btn btn-primary btn-block" type="submit">Log in</button>
    </form>
    <p class="muted small" style="margin-top:18px;text-align:center">New to ChakriBD?
      <a href="#/register">Create a free account</a></p>
    <div class="demo-box">
      <strong>Demo accounts</strong> (click to log in instantly)<br/>
      <button class="btn btn-outline btn-sm" data-demo="candidate@chakribd.com|candidate123">Candidate</button>
      <button class="btn btn-outline btn-sm" data-demo="employer@chakribd.com|employer123">Employer</button>
      <button class="btn btn-outline btn-sm" data-demo="admin@chakribd.com|admin123">Admin</button>
    </div>
  </div></div>`;
  const doLogin = async (email, password) => {
    try {
      const user = await auth.login(email, password);
      toast(`Welcome back, ${user.name}`);
      location.hash = auth.dashboardPath();
      location.reload();
    } catch (err) {
      const box = document.getElementById('login-error');
      box.hidden = false; box.textContent = err.message;
    }
  };
  document.getElementById('login-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target).entries());
    doLogin(data.email, data.password);
  });
  root.querySelectorAll('[data-demo]').forEach((b) => b.addEventListener('click', () => {
    const [email, password] = b.dataset.demo.split('|');
    doLogin(email, password);
  }));
}
