import { useEffect, useState, type ReactNode } from 'react';

export type PackageId = 'thai-id' | 'thai-address' | 'thai-holiday';
export type DemoLang = 'th' | 'en';

export interface UseCaseItem {
  title: string;
  description: string;
}

interface DemoLayoutProps {
  activePackage: PackageId;
  packageName: string;
  title: string;
  subtitle: string;
  badgeText?: string;
  githubUrl: string;
  useCases: UseCaseItem[];
  lang: DemoLang;
  onLangChange: (lang: DemoLang) => void;
  children: ReactNode;
}

const SUITE_LINKS: { id: PackageId; label: string; url: string; pkg: string }[] = [
  {
    id: 'thai-id',
    label: 'Thai ID',
    url: 'https://krizad.github.io/thai-id-helper-package/',
    pkg: '@krizad/thai-id-helper',
  },
  {
    id: 'thai-address',
    label: 'Thai Address',
    url: 'https://krizad.github.io/thai-address-helper-package/',
    pkg: '@krizad/thai-address-helper',
  },
  {
    id: 'thai-holiday',
    label: 'Thai Holiday',
    url: 'https://krizad.github.io/thai-financial-holiday-helper-package/',
    pkg: '@krizad/thai-financial-holiday-helper',
  },
];

function getInitialTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'light';
  const saved = window.localStorage.getItem('krizad-demo-theme');
  if (saved === 'light' || saved === 'dark') return saved;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function getInitialLang(): DemoLang {
  if (typeof window === 'undefined') return 'th';
  const saved = window.localStorage.getItem('krizad-demo-lang');
  if (saved === 'th' || saved === 'en') return saved;
  return 'th';
}

export function useDemoLang(): [DemoLang, (lang: DemoLang) => void] {
  const [lang, setLang] = useState<DemoLang>(getInitialLang);

  useEffect(() => {
    document.documentElement.setAttribute('lang', lang);
    window.localStorage.setItem('krizad-demo-lang', lang);
  }, [lang]);

  return [lang, setLang];
}

export function DemoLayout({
  activePackage,
  packageName,
  title,
  subtitle,
  badgeText = 'Zero Dependencies · TypeScript · ESM & CJS',
  githubUrl,
  useCases,
  lang,
  onLangChange,
  children,
}: DemoLayoutProps) {
  const [theme, setTheme] = useState<'light' | 'dark'>(getInitialTheme);
  const [copiedInstall, setCopiedInstall] = useState(false);

  const installCmd = `npm install ${packageName}`;

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    window.localStorage.setItem('krizad-demo-theme', theme);
  }, [theme]);

  const handleCopyInstall = async () => {
    try {
      await navigator.clipboard.writeText(installCmd);
      setCopiedInstall(true);
      setTimeout(() => setCopiedInstall(false), 1800);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const t =
    lang === 'en'
      ? {
          allPackages: 'All packages',
          playground: 'Playground',
          examples: 'Examples',
          viewGithub: 'View source on GitHub',
          toggleTheme: theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode',
          langSwitcher: 'Language',
          copy: 'Copy',
          copied: 'Copied',
          tryNow: 'Try Playground',
          builtBy: 'Built by',
        }
      : {
          allPackages: 'แพ็กเกจทั้งหมด',
          playground: 'ทดลองใช้งาน',
          examples: 'ตัวอย่างโค้ด',
          viewGithub: 'ดูซอร์สโค้ดบน GitHub',
          toggleTheme: theme === 'light' ? 'สลับเป็นโหมดมืด' : 'สลับเป็นโหมดสว่าง',
          langSwitcher: 'สลับภาษา',
          copy: 'คัดลอก',
          copied: 'คัดลอกแล้ว',
          tryNow: 'ทดลองใช้งานเลย',
          builtBy: 'สร้างโดย',
        };

  return (
    <>
      <nav className="navbar">
        <div className="navbar-inner">
          <a href="#top" className="brand">
            <span className="brand-mark">KZ</span>
            <span>Thai Helpers</span>
          </a>

          <div className="suite-switcher" role="navigation" aria-label={t.allPackages}>
            {SUITE_LINKS.map((item) => (
              <a
                key={item.id}
                href={item.url}
                className={`suite-link ${item.id === activePackage ? 'active' : ''}`}
                aria-current={item.id === activePackage ? 'page' : undefined}
              >
                {item.label}
              </a>
            ))}
          </div>

          <div className="nav-actions">
            <a href="#playground" className="nav-anchor">
              {t.playground}
            </a>
            <a href="#examples" className="nav-anchor">
              {t.examples}
            </a>

            <div className="lang-toggle" role="group" aria-label={t.langSwitcher}>
              <button
                type="button"
                className={`lang-btn ${lang === 'th' ? 'active' : ''}`}
                onClick={() => onLangChange('th')}
                aria-pressed={lang === 'th'}
              >
                TH
              </button>
              <button
                type="button"
                className={`lang-btn ${lang === 'en' ? 'active' : ''}`}
                onClick={() => onLangChange('en')}
                aria-pressed={lang === 'en'}
              >
                EN
              </button>
            </div>

            <a
              href={githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="icon-btn"
              title={t.viewGithub}
              aria-label={t.viewGithub}
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55 0-.27-.01-1.17-.02-2.13-3.2.69-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.39-5.26 5.67.41.35.78 1.05.78 2.12 0 1.53-.01 2.76-.01 3.14 0 .31.21.67.8.55A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
              </svg>
            </a>
            <button
              type="button"
              className="icon-btn"
              onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
              title={t.toggleTheme}
              aria-label={t.toggleTheme}
            >
              {theme === 'light' ? (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                </svg>
              ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="5" />
                  <line x1="12" y1="1" x2="12" y2="3" />
                  <line x1="12" y1="21" x2="12" y2="23" />
                  <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                  <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                  <line x1="1" y1="12" x2="3" y2="12" />
                  <line x1="21" y1="12" x2="23" y2="12" />
                  <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                  <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </nav>

      <main className="page-container" id="top">
        <header className="hero">
          <div className="hero-badge">{badgeText}</div>
          <div>
            <span className="hero-pkg">{packageName}</span>
          </div>
          <h1 className="hero-title">{title}</h1>
          <p className="hero-subtitle">{subtitle}</p>

          <div className="hero-controls">
            <div className="install-bar">
              <span className="install-cmd">
                <span className="install-prefix">$</span>
                {installCmd}
              </span>
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleCopyInstall}>
                {copiedInstall ? t.copied : t.copy}
              </button>
            </div>
            <a href="#playground" className="btn btn-primary">
              {t.tryNow}
            </a>
            <a href={githubUrl} target="_blank" rel="noopener noreferrer" className="btn btn-secondary">
              GitHub Repository
            </a>
          </div>

          <div className="use-cases">
            {useCases.map((item) => (
              <div key={item.title} className="use-case-card">
                <div className="use-case-title">{item.title}</div>
                <p className="use-case-desc">{item.description}</p>
              </div>
            ))}
          </div>
        </header>

        {children}

        <footer className="footer">
          <div>
            {t.builtBy}{' '}
            <a href="https://github.com/KriZad" target="_blank" rel="noopener noreferrer">
              KriZad
            </a>{' '}
            · MIT License
          </div>
          <div className="footer-links">
            {SUITE_LINKS.map((item) => (
              <a key={item.id} href={item.url}>
                {item.pkg}
              </a>
            ))}
          </div>
        </footer>
      </main>
    </>
  );
}
