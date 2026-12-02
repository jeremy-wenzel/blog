import "../styles/Footer.css";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container site-footer__inner">
        <p className="site-footer__copyright">&#169; {new Date().getFullYear()} Jeremy Wenzel</p>
      </div>
    </footer>
  );
}
