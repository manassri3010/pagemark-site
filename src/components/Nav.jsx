export const REPO_URL = 'https://github.com/manassri3010/privatecounsel';
export const BLOG_URL = 'https://manassrivastava.hashnode.dev';

export default function Nav() {
  return (
    <header className="nav">
      <a className="brand" href="#top" aria-label="Pagemark, back to top">
        <i className="mark" aria-hidden="true" />
        Pagemark
      </a>
      <nav aria-label="Main" className="links">
        <a className="l" href="#how">How it works</a>
        <a className="l" href={BLOG_URL}>Research</a>
        <a className="l" href={REPO_URL}>Open source</a>
      </nav>
      <a className="btn light small" href="#pilot">Request a pilot</a>
    </header>
  );
}
