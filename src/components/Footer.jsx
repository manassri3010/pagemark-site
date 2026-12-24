import { REPO_URL } from './Nav.jsx';

export default function Footer() {
  return (
    <footer className="footer sec">
      <span className="name">Pagemark</span>
      <span>Open source · built in India</span>
      <a href={REPO_URL}>GitHub</a>
    </footer>
  );
}
