import { useEffect, useState } from 'react';
import { copy, detectLang, saveLang, type Lang } from './i18n';
import { DepartureBoard } from './components/DepartureBoard';
import { WaitlistForm } from './components/WaitlistForm';
import { SocialLinks } from './components/SocialLinks';

const STEP_ICONS = ['/img/step-1.webp', '/img/step-2.webp', '/img/step-3.webp'];

export function App() {
  const [lang, setLang] = useState<Lang>(detectLang);
  const t = copy[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = t.meta.title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', t.meta.description);
    saveLang(lang);
  }, [lang, t]);

  const LangSwitch = (
    <div className="lang" role="group" aria-label={t.footer.lang}>
      {(['en', 'es'] as const).map((l) => (
        <button key={l} type="button" aria-pressed={lang === l} onClick={() => setLang(l)}>
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>

      <header className="nav">
        <a href="#top" className="nav__logo" aria-label="Vaiving, home">
          <img src="/img/logo.png" alt="Vaiving" width="854" height="194" />
        </a>
        <nav aria-label="Main">
          <ul className="nav__links">
            <li><a href="#how">{t.nav.how}</a></li>
            <li><a href="#budget">{t.nav.budget}</a></li>
            <li><a href="#roadmap">{t.nav.roadmap}</a></li>
          </ul>
        </nav>
        <div className="nav__end">
          {LangSwitch}
          <a className="nav__cta" href="#join">{t.nav.join}</a>
        </div>
      </header>

      <main id="main">
        <section className="hero" id="top">
          <picture className="hero__bg">
            <source type="image/webp" srcSet="/img/hero-800.webp 800w, /img/hero-1280.webp 1280w, /img/hero-1920.webp 1920w" sizes="100vw" />
            <img src="/img/hero-1280.jpg" alt="" fetchPriority="high" decoding="async" />
          </picture>
          <div className="hero__inner">
            <div className="hero__copy">
              <p className="hero__tagline">{t.hero.tagline}</p>
              <h1>{t.hero.title}</h1>
              <p className="hero__lead">{t.hero.lead}</p>
              <div id="join-hero">
                <WaitlistForm t={t.form} source="hero" />
              </div>
            </div>
            <DepartureBoard t={t.board} />
          </div>
        </section>

        <section className="how" id="how" aria-labelledby="how-title">
          <div className="wrap">
            <h2 id="how-title">{t.how.title}</h2>
            <p className="section-intro">{t.how.intro}</p>
            <ol className="steps">
              {t.how.steps.map((s, i) => (
                <li key={s.title} className="step">
                  <span className="step__num" aria-hidden="true">{i + 1}</span>
                  <img src={STEP_ICONS[i]} alt="" width="72" height="72" loading="lazy" />
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </li>
              ))}
            </ol>
            <p className="how__where">{t.how.where}</p>
          </div>
        </section>

        <section className="budget" id="budget" aria-labelledby="budget-title">
          <div className="wrap">
            <h2 id="budget-title">{t.budget.title}</h2>
            <p className="section-intro">{t.budget.intro}</p>
            <div className="tiers">
              {t.budget.tiers.map((tier) => (
                <article key={tier.name} className="tier">
                  <div className="tier__meter" aria-hidden="true">
                    {[1, 2, 3].map((n) => (
                      <span key={n} className={n <= tier.level ? 'on' : ''} />
                    ))}
                  </div>
                  <h3>{tier.name}</h3>
                  <ul>
                    {tier.points.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="roadmap" id="roadmap" aria-labelledby="roadmap-title">
          <div className="wrap">
            <h2 id="roadmap-title">{t.roadmap.title}</h2>
            <p className="section-intro">{t.roadmap.intro}</p>
            <ol className="timeline">
              {t.roadmap.stages.map((s, i) => (
                <li key={s.when} className={i === 0 ? 'is-now' : ''}>
                  <span className="timeline__dot" aria-hidden="true" />
                  <p className="timeline__when">{s.when}</p>
                  <h3>{s.title}</h3>
                  {s.text && <p className="timeline__text">{s.text}</p>}
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="cta" id="join" aria-labelledby="cta-title">
          <div className="wrap cta__inner">
            <div>
              <h2 id="cta-title">{t.cta.title}</h2>
              <p>{t.cta.text}</p>
            </div>
            <WaitlistForm t={t.form} source="footer" tone="light" />
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="wrap footer__inner">
          <img src="/img/logo-white.png" alt="Vaiving" width="854" height="194" />
          <SocialLinks />
          {LangSwitch}
          <p className="footer__legal">© {new Date().getFullYear()} {t.footer.rights}</p>
        </div>
      </footer>
    </>
  );
}
