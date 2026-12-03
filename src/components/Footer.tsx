import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getSiteSetting, type SiteSetting } from '../service/settingService';

const socialLinks: {
  label: string;
  field: keyof Pick<SiteSetting, 'website' | 'facebook' | 'telegram' | 'tiktok' | 'github' | 'linkedin'>;
  icon: React.ReactNode;
}[] = [
  { label: 'Website', field: 'website', icon: <path d="M10 13a5 5 0 0 0 7.1 0l3-3A5 5 0 0 0 13 2.9l-1.7 1.7m2.7 6.4a5 5 0 0 0-7.1 0l-3 3A5 5 0 0 0 11 21.1l1.7-1.7" /> },
  { label: 'Facebook', field: 'facebook', icon: <path d="M13.5 21v-8h2.7l.4-3.1h-3.1V8c0-.9.3-1.5 1.6-1.5h1.6V3.7c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.1H7.2V13H10v8h3.5Z" /> },
  { label: 'Telegram', field: 'telegram', icon: <path d="m21.5 3.6-3.2 16.1c-.2 1.1-.8 1.4-1.7.9l-4.7-3.5-2.3 2.2c-.3.3-.5.5-1 .5l.3-4.8 8.8-8c.4-.3-.1-.5-.6-.2L6.2 13.7l-4.6-1.4c-1-.3-1-1 .2-1.5L19.7 4c.9-.3 1.6.2 1.8-.4Z" /> },
  { label: 'TikTok', field: 'tiktok', icon: <path d="M19.6 7.2a6.6 6.6 0 0 1-4.1-1.4v8.1a6.1 6.1 0 1 1-5.3-6.1v3.4a2.8 2.8 0 1 0 1.9 2.7V2.5h3.4c.2 2.1 1.9 3.8 4.1 4v.7Z" /> },
  { label: 'GitHub', field: 'github', icon: <path d="M12 2C6.5 2 2 6.5 2 12c0 4.4 2.9 8.2 6.8 9.5.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.3-3.4-1.3-.5-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.3 1.1 2.9.8.1-.6.3-1.1.6-1.3-2.2-.3-4.6-1.1-4.6-5 0-1.1.4-2 1-2.7-.1-.3-.4-1.3.1-2.7 0 0 .8-.3 2.8 1a9.6 9.6 0 0 1 5 0c1.9-1.3 2.7-1 2.7-1 .5 1.4.2 2.4.1 2.7.6.7 1 1.6 1 2.7 0 3.9-2.4 4.7-4.6 5 .4.3.7.9.7 1.9V21c0 .3.2.6.7.5A10 10 0 0 0 22 12c0-5.5-4.5-10-10-10Z" /> },
  { label: 'LinkedIn', field: 'linkedin', icon: <path d="M6.5 8.5H3V21h3.5V8.5ZM4.75 3a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM21 13.2c0-3.8-2-5.6-4.7-5.6-2.2 0-3.2 1.2-3.8 2V8.5H9V21h3.5v-6.2c0-1.6.3-3.2 2.3-3.2s2 1.9 2 3.3V21H21v-7.8Z" /> },
];

function getContactHref(field: string, value: string): string | null {
  const contact = value.trim();
  if (!contact) return null;
  if (/^https?:\/\//i.test(contact)) return contact;
  if (field === 'website') return `https://${contact}`;
  if (field === 'telegram') return `https://t.me/${contact.replace(/^@/, '')}`;
  if (field === 'tiktok') return `https://www.tiktok.com/@${contact.replace(/^@/, '')}`;
  const hosts: Record<string, string> = {
    facebook: 'https://www.facebook.com/',
    github: 'https://github.com/',
    linkedin: 'https://www.linkedin.com/company/',
  };
  return hosts[field] ? `${hosts[field]}${contact.replace(/^@/, '')}` : null;
}

export const Footer: React.FC = () => {
  const [siteSetting, setSiteSetting] = useState<SiteSetting | null>(null);

  useEffect(() => {
    let active = true;
    const loadSiteSetting = async () => {
      try {
        const setting = await getSiteSetting();
        if (active) setSiteSetting(setting);
      } catch {
        if (active) setSiteSetting(null);
      }
    };
    const handleSiteSettingUpdated = () => {
      void loadSiteSetting();
    };

    void loadSiteSetting();
    window.addEventListener('site-settings-updated', handleSiteSettingUpdated);
    return () => {
      active = false;
      window.removeEventListener('site-settings-updated', handleSiteSettingUpdated);
    };
  }, []);

  return (
    <footer className="border-t border-slate-800 bg-white text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-8 border-b border-slate-800 pb-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Link to="/" className="flex items-center gap-2 text-xl font-bold text-slate-900">
              {siteSetting?.logo_url ? (
                <img src={siteSetting.logo_url} alt="" className="h-8 w-8 rounded-lg object-contain" />
              ) : (
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-black">J</span>
              )}
              <span>{siteSetting?.title || 'JobPortal'}</span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-black">
              Find your next opportunity or connect with the right people to grow your team.
            </p>
          </div>

          <div className="lg:col-span-7 lg:flex lg:justify-end">
            <div className="w-full max-w-md">
              
              <div className="flex flex-col items-center justify-between gap-4  border-slate-800 pt-8 sm:flex-row">
             <p className="text-sm text-slate-400">
            &copy; {new Date().getFullYear()} {siteSetting?.title || 'JobPortal'}. All rights reserved.
          </p>

             <nav aria-label="Social media" className="flex items-center gap-5">
            {socialLinks.map(({ label, field, icon }) => {
              const value = siteSetting?.[field];
              const href = value ? getContactHref(field, value) : null;
              if (!href) return null;
              return (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                title={label}
                className="text-black transition-colors hover:text-indigo-600 border-2"
              >
                <svg className="h-7 w-7" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  {icon}
                </svg>
              </a>
              );
            })}
                </nav>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
