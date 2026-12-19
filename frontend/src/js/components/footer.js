/** Site footer with job/category/company links. */
export function footer() {
  const year = new Date().getFullYear();
  return `
  <footer class="footer"><div class="container">
    <div class="footer-grid">
      <div>
        <a class="logo" href="#/" style="color:#fff"><span class="logo-mark">C</span>Chakri<span>BD</span></a>
        <p style="margin-top:14px;font-size:14.5px">Bangladesh's friendly job portal — connecting talented
        candidates with trusted employers in IT, banking, NGO, garments, pharma and more.</p>
      </div>
      <div><h4>Find Jobs</h4>
        <a href="#/jobs?category=it">IT &amp; Software Jobs</a>
        <a href="#/jobs?category=bank">Bank Jobs</a>
        <a href="#/jobs?category=ngo">NGO Jobs</a>
        <a href="#/jobs?type=remote">Remote Jobs</a>
        <a href="#/jobs?type=internship">Internships</a>
      </div>
      <div><h4>Locations</h4>
        <a href="#/jobs?location=Dhaka">Jobs in Dhaka</a>
        <a href="#/jobs?location=Chattogram">Jobs in Chattogram</a>
        <a href="#/jobs?location=Khulna">Jobs in Khulna</a>
        <a href="#/jobs?location=Sylhet">Jobs in Sylhet</a>
        <a href="#/jobs?location=Rajshahi">Jobs in Rajshahi</a>
      </div>
      <div><h4>ChakriBD</h4>
        <a href="#/companies">Top Companies</a>
        <a href="#/register">Create Account</a>
        <a href="#/login">Employer Login</a>
        <a href="#/jobs">All Jobs</a>
      </div>
    </div>
    <div class="footer-bottom">
      <span>© ${year} ChakriBD. Built by Md Rabbi Rayhan.</span>
      <span>Dhaka, Bangladesh</span>
    </div>
  </div></footer>`;
}
