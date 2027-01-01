import { useEffect, useState, type ReactNode } from 'react';
import {
  IconCalendar,
  IconCalendarCheck,
  IconCheck,
  IconCoins,
  IconCopy,
  IconGithub,
  IconIdCard,
  IconMapPin,
  IconMoon,
  IconPhone,
  IconPlay,
  IconSun,
} from './Icons';

export type PackageId =
  | 'thai-id'
  | 'thai-address'
  | 'thai-holiday'
  | 'thai-baht'
  | 'thai-phone'
  | 'thai-date';
export type DemoLang = 'th' | 'en';

export interface UseCaseItem {
  title: string;
  description: string;
  icon?: ReactNode;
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

const SUITE_LINKS: { id: PackageId; label: string; url: string; pkg: string; icon: ReactNode }[] = [
  {
    id: 'thai-id',
    label: 'ID',
    url: 'https://krizad.github.io/thai-id-helper-package/',
    pkg: '@krizad/thai-id-helper',
    icon: <IconIdCard size={14} />,
  },
  {
    id: 'thai-address',
    label: 'Address',
    url: 'https://krizad.github.io/thai-address-helper-package/',
    pkg: '@krizad/thai-address-helper',
    icon: <IconMapPin size={14} />,
  },
  {
    id: 'thai-holiday',
    label: 'Holiday',
    url: 'https://krizad.github.io/thai-financial-holiday-helper-package/',
    pkg: '@krizad/thai-financial-holiday-helper',
    icon: <IconCalendar size={14} />,
  },
  {
    id: 'thai-baht',
    label: 'Baht',
    url: 'https://krizad.github.io/thai-baht-text-package/',
    pkg: '@krizad/thai-baht-text',
    icon: <IconCoins size={14} />,
  },
  {
    id: 'thai-phone',
    label: 'Phone',
    url: 'https://krizad.github.io/thai-phone-helper-package/',
    pkg: '@krizad/thai-phone-helper',
    icon: <IconPhone size={14} />,
  },
  {
    id: 'thai-date',
    label: 'Date',
    url: 'https://krizad.github.io/thai-date-helper-package/',
    pkg: '@krizad/thai-date-helper',
    icon: <IconCalendarCheck size={14} />,
  },
];

const ACTIVE_BRAND_ICON: Record<PackageId, ReactNode> = {
  'thai-id': <IconIdCard size={16} />,
  'thai-address': <IconMapPin size={16} />,
  'thai-holiday': <IconCalendar size={16} />,
  'thai-baht': <IconCoins size={16} />,
  'thai-phone': <IconPhone size={16} />,
  'thai-date': <IconCalendarCheck size={16} />,
};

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
            <span className="brand-mark">{ACTIVE_BRAND_ICON[activePackage]}</span>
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
                {item.icon}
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
              <IconGithub size={17} />
            </a>
            <button
              type="button"
              className="icon-btn"
              onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
              title={t.toggleTheme}
              aria-label={t.toggleTheme}
            >
              {theme === 'light' ? <IconMoon size={16} /> : <IconSun size={16} />}
            </button>
          </div>
        </div>
      </nav>

      <main className="page-container" id="top">
        <header className="hero">
          <div className="hero-badge">
            {ACTIVE_BRAND_ICON[activePackage]}
            {badgeText}
          </div>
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
                {copiedInstall ? <IconCheck size={14} /> : <IconCopy size={14} />}
                {copiedInstall ? t.copied : t.copy}
              </button>
            </div>
            <a href="#playground" className="btn btn-primary">
              <IconPlay size={15} />
              {t.tryNow}
            </a>
            <a href={githubUrl} target="_blank" rel="noopener noreferrer" className="btn btn-secondary">
              <IconGithub size={15} />
              GitHub Repository
            </a>
          </div>

          <div className="use-cases">
            {useCases.map((item) => (
              <div key={item.title} className="use-case-card">
                {item.icon && <div className="use-case-icon">{item.icon}</div>}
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
              <a key={item.id} href={item.url} className="inline-heading">
                {item.icon}
                {item.pkg}
              </a>
            ))}
          </div>
        </footer>
      </main>
    </>
  );
}
