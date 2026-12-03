import type { Metadata } from 'next';
import { Be_Vietnam_Pro, JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import type { ReactNode } from 'react';
import './globals.css';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin', 'vietnamese'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-jakarta',
  display: 'swap',
});

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ['latin', 'vietnamese'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-vietnam',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Firstlight — Ambient Zen Startpage',
  description:
    'Customizable Ambient Zen personal browser startpage with Circadian themes, HorizonLightField interactive backdrop, and Prism Hub cloud sync.',
};

const THEME_BOOTSTRAP_SCRIPT = `(function(){try{var raw=window.localStorage.getItem('firstlight:state:v1');if(!raw)return;var s=JSON.parse(raw);if(!s||typeof s!=='object')return;var moods={dawn:1,daylight:1,dusk:1,midnight:1};var mood=moods[s.mood]?s.mood:'dawn';if(s.autoCircadian){var d=new Date();var m=d.getHours()*60+d.getMinutes();mood=m>=300&&m<510?'dawn':m>=510&&m<1020?'daylight':m>=1020&&m<1170?'dusk':'midnight';}var root=document.documentElement;root.setAttribute('data-mood',mood);if(s.widgetVisibility&&s.widgetVisibility.locale==='en'){root.lang='en';}if(typeof s.blurPx==='number'&&isFinite(s.blurPx)){var b=Math.max(0,Math.min(40,Math.round(s.blurPx)));root.style.setProperty('--fl-blur',b+'px');}if(typeof s.surfaceOpacity==='number'&&isFinite(s.surfaceOpacity)){var o=Math.max(35,Math.min(95,Math.round(s.surfaceOpacity)));root.style.setProperty('--fl-surface-alpha',String(o/100));}}catch(e){}})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="vi"
      data-mood="dawn"
      suppressHydrationWarning
      className={`${plusJakartaSans.variable} ${beVietnamPro.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOTSTRAP_SCRIPT }} />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
