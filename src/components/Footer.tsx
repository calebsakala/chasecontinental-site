import { Link } from "react-router-dom";

const link = "inline-flex min-h-[44px] items-center text-[15px] text-muted-foreground transition-colors hover:text-foreground md:min-h-0 md:py-1.5";

// Our green is 4.2 to 1 on the stone, too little to read: green words stand on paper or white only.
const Footer = () => (
  <footer className="border-t border-border bg-stone">
    <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 md:py-16">
      <div className="flex flex-col gap-10 md:flex-row md:justify-between">
        <div className="max-w-xs">
          <Link to="/" className="inline-flex items-center gap-2.5 rounded-control">
            <img
              src="/static/images/cc-logo-mark.png"
              srcSet="/email/cc-mark-112.png 112w, /static/images/cc-logo-mark.png 1024w"
              sizes="40px"
              alt=""
              width={40}
              height={40}
              loading="lazy"
              className="h-10 w-10"
            />
            <span className="text-base font-semibold text-foreground">Chase Continental</span>
          </Link>
          <p className="mt-3 text-[15px] text-foreground">Building software that changes the way people work.</p>
        </div>

        <div className="grid grid-cols-2 gap-x-10 gap-y-8 sm:flex sm:gap-16">
          <div>
            <h2 className="text-[15px] font-medium leading-normal tracking-normal text-foreground">Company</h2>
            <ul className="mt-1 md:mt-2">
              <li><Link to="/products" className={link}>Products</Link></li>
              <li><Link to="/resources" className={link}>Resources</Link></li>
              <li><Link to="/blogs" className={link}>Blog</Link></li>
            </ul>
          </div>
          <div>
            <h2 className="text-[15px] font-medium leading-normal tracking-normal text-foreground">Legal</h2>
            <ul className="mt-1 md:mt-2">
              <li><Link to="/privacy" className={link}>Privacy Policy</Link></li>
              <li><Link to="/terms" className={link}>Terms of Service</Link></li>
            </ul>
          </div>
          <div className="col-span-2">
            <h2 className="text-[15px] font-medium leading-normal tracking-normal text-foreground">Talk to us</h2>
            <ul className="mt-1 md:mt-2">
              <li>
                {/* It breaks after the @ before it is ever cut off. */}
                <a href="mailto:charles@chasecontinental.com" className={link}>
                  <span>charles@<wbr />chasecontinental.com</span>
                </a>
              </li>
              <li>
                <a href="https://www.linkedin.com/company/chase-continental" target="_blank" rel="noopener noreferrer" className={link}>
                  LinkedIn
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="mt-10 border-t border-foreground/10 pt-6 text-sm leading-relaxed text-muted-foreground">
        <p>© {new Date().getFullYear()} Chase Continental (Pty) Ltd. All rights reserved.</p>
        <p>Microsoft for Startups member</p>
        <p className="text-sm text-muted-foreground">Member of the Microsoft AI Cloud Partner Program</p>
      </div>
    </div>
  </footer>
);

export default Footer;
