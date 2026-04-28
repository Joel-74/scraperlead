import Link from 'next/link';

const NAV_ITEMS = [
  { href: '/leads', label: 'Leads' },
  { href: '/discovery', label: 'Discovery' },
  { href: '/inbox', label: 'Inbox' },
  { href: '/automations', label: 'Automatizaciones' },
  { href: '/admin', label: 'Ops' },
];

export function AppNavigation() {
  return (
    <nav className="top-nav">
      <Link href="/" className="brand-mark">
        Scraperlead
      </Link>
      <div className="nav-links">
        {NAV_ITEMS.map((item) => (
          <Link key={item.href} href={item.href} className="nav-link">
            {item.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
