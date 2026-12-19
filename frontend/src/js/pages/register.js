/** Registration page for candidates and employers. */
import { auth } from '../services/authService.js';
import { toast } from '../components/toast.js';
import { icon } from '../components/icons.js';

export function registerPage(root) {
  if (auth.isLoggedIn()) { location.hash = auth.dashboardPath(); return; }
  let role = 'candidate';
  root.innerHTML = `
  <div class="auth-wrap"><div class="auth-card wide">
    <h1 style="font-size:28px">Create your ChakriBD account</h1>
    <p class="muted" style="margin:8px 0 22px">Join thousands of Bangladeshi professionals and employers.</p>
    <div class="role-picker">
      <button type="button" class="role-option active" data-role="candidate">
        ${icon('users', 22)}<strong style="display:block;margin-top:6px">I am a candidate</strong>
        <span class="muted small">Find and apply for jobs</span></button>
      <button type="button" class="role-option" data-role="employer">
        ${icon('building', 22)}<strong style="display:block;margin-top:6px">I am an employer</strong>
        <span class="muted small">Post jobs and hire talent</span></button>
    </div>
    <form id="register-form">
      <div class="form-row">
        <div class="field"><label>Full name *</label><input class="input" name="name" required placeholder="e.g. Ariful Islam" /></div>
        <div class="field"><label>Mobile number</label><input class="input" name="phone" placeholder="+8801XXXXXXXXX" /></div>
      </div>
      <div class="form-row">
        <div class="field"><label>Email address *</label><input class="input" name="email" type="email" required placeholder="you@example.com" /></div>
        <div class="field"><label>Password *</label><input class="input" name="password" type="password" required minlength="6" placeholder="At least 6 characters" /></div>
      </div>
      <div class="form-row">
        <div class="field"><label>Location</label>
          <select class="input" name="location">
            ${['Dhaka', 'Chattogram', 'Khulna', 'Sylhet', 'Rajshahi', 'Barishal', 'Rangpur'].map((l) => `<option>${l}</option>`).join('')}
          </select></div>
        <div class="field" id="headline-field"><label>Professional headline</label>
          <input class="input" name="headline" placeholder="e.g. Frontend Developer (React)" /></div>
      </div>
      <div id="employer-fields" hidden>
        <div class="form-row">
          <div class="field"><label>Company name *</label><input class="input" name="companyName" placeholder="e.g. TechBD Limited" /></div>
          <div class="field"><label>Industry</label><input class="input" name="industry" placeholder="e.g. IT & Software" /></div>
        </div>
      </div>
      <p class="form-error" id="register-error" hidden></p>
      <button class="btn btn-primary btn-block" type="submit">Create account</button>
    </form>
    <p class="muted small" style="margin-top:18px;text-align:center">Already have an account?
      <a href="#/login">Log in</a></p>
  </div></div>`;
  root.querySelectorAll('.role-option').forEach((btn) => btn.addEventListener('click', () => {
    role = btn.dataset.role;
    root.querySelectorAll('.role-option').forEach((b) => b.classList.toggle('active', b === btn));
    document.getElementById('employer-fields').hidden = role !== 'employer';
    document.getElementById('headline-field').hidden = role === 'employer';
  }));
  document.getElementById('register-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target).entries());
    try {
      const user = await auth.register({ ...data, role });
      toast(`Welcome to ChakriBD, ${user.name}`);
      location.hash = auth.dashboardPath();
      location.reload();
    } catch (err) {
      const box = document.getElementById('register-error');
      box.hidden = false; box.textContent = err.message;
    }
  });
}
