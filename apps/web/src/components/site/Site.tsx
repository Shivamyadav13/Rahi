'use client';

import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  Clock3,
  Compass,
  MapPin,
  Menu,
  ShieldCheck,
  Sparkles,
  TrainFront,
  Users,
  X,
} from 'lucide-react';
import { useState } from 'react';
import styles from './site.module.css';

const features = [
  {
    icon: Clock3,
    title: 'Choose a better time',
    text: 'See when a place is likely to be busy before you head out.',
  },
  {
    icon: Compass,
    title: 'Find your own route',
    text: 'Explore places and plan a day that fits your pace.',
  },
  {
    icon: Users,
    title: 'Move beyond the rush',
    text: 'Get thoughtful alternatives instead of following the crowd.',
  },
];

export function Site() {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <div className={styles.site}>
      <header className={styles.header}>
        <Link href="/" className={styles.brand} aria-label="Rahi home">
          <span className={styles.brandIcon}>
            <img src="/icons/icon.svg" alt="" width={38} height={38} />
          </span>
          <span>
            rahi<span className={styles.brandDot}>.</span>
          </span>
        </Link>
        <button
          className={styles.menuButton}
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X /> : <Menu />}
        </button>
        <nav className={`${styles.nav} ${menuOpen ? styles.navOpen : ''}`}>
          <a href="#discover" onClick={() => setMenuOpen(false)}>
            Discover
          </a>
          <a href="#how" onClick={() => setMenuOpen(false)}>
            How it works
          </a>
          <a href="#about" onClick={() => setMenuOpen(false)}>
            Why Rahi
          </a>
          <Link href="/app" className={styles.navCta} onClick={() => setMenuOpen(false)}>
            Open Rahi <ArrowUpRight size={16} />
          </Link>
        </nav>
      </header>

      <main>
        <section className={styles.hero}>
          <div className={styles.heroCopy}>
            <div className={styles.eyebrow}>
              <span className={styles.pulse} /> A smarter way to step out
            </div>
            <h1>
              Go where you love.
              <br />
              <em>Skip the rush.</em>
            </h1>
            <p className={styles.heroText}>
              Discover places, understand the crowd, and find a better time to explore. Make every
              outing feel a little more yours.
            </p>
            <div className={styles.heroActions}>
              <Link href="/app" className={styles.primaryButton}>
                Explore with Rahi <ArrowRight size={18} />
              </Link>
              <a href="#how" className={styles.secondaryButton}>
                See how it works
              </a>
            </div>
            <div className={styles.trustLine}>
              <ShieldCheck size={16} /> Thoughtful suggestions. Your journey, your choice.
            </div>
          </div>

          <div className={styles.visual} aria-label="Illustration of a travel discovery card">
            <div className={`${styles.orbit} ${styles.orbitOne}`} />
            <div className={`${styles.orbit} ${styles.orbitTwo}`} />
            <div className={styles.sun} />
            <div className={`${styles.land} ${styles.landBack}`} />
            <div className={`${styles.land} ${styles.landFront}`} />
            <div className={`${styles.pin} ${styles.pinOne}`}>
              <MapPin size={19} fill="currentColor" />
            </div>
            <div className={`${styles.pin} ${styles.pinTwo}`}>
              <MapPin size={17} fill="currentColor" />
            </div>
            <div className={styles.floatingLabel}>
              <span className={styles.labelIcon}>
                <Sparkles size={15} />
              </span>
              <span>
                <b>Your next good day</b>
                <small>Starts with a better plan</small>
              </span>
            </div>
            <div className={styles.placeCard}>
              <div className={styles.placeTop}>
                <span className={styles.placeTag}>A little inspiration</span>
                <span className={styles.placeArrow}>
                  <ArrowUpRight size={17} />
                </span>
              </div>
              <div className={styles.placeTitle}>
                Find your
                <br />
                <i>own pace.</i>
              </div>
              <div className={styles.placeMeta}>
                <span>
                  <MapPin size={13} /> Discover nearby
                </span>
                <span>
                  <Clock3 size={13} /> Pick your time
                </span>
              </div>
            </div>
            <div className={styles.routeLine} />
            <div className={styles.miniBadge}>
              <TrainFront size={15} /> Journey-ready
            </div>
          </div>
          <div className={styles.heroBottom}>
            <span>EXPLORE WITH INTENTION</span>
            <span className={styles.bottomLine} />
            <span>01 / 03</span>
          </div>
        </section>

        <section className={styles.intro} id="discover">
          <div>
            <span className={styles.sectionKicker}>THE RAHi WAY</span>
            <h2>
              Less waiting.
              <br />
              <em>More living.</em>
            </h2>
          </div>
          <p>
            Some places are best enjoyed when you arrive at the right moment. Rahi helps you make
            more informed plans, so the journey feels as good as the destination.
          </p>
        </section>

        <section className={styles.featureSection} id="how">
          <div className={styles.sectionHeader}>
            <div>
              <span className={styles.sectionKicker}>MADE FOR THE CURIOUS</span>
              <h2>
                A better way
                <br />
                to <em>get out there.</em>
              </h2>
            </div>
            <p>Useful context for the moments when you want to explore, not just scroll.</p>
          </div>
          <div className={styles.featureGrid}>
            {features.map(({ icon: Icon, title, text }, index) => (
              <article className={styles.featureCard} key={title}>
                <div className={styles.featureIcon}>
                  <Icon size={22} />
                </div>
                <span className={styles.featureNumber}>0{index + 1}</span>
                <h3>{title}</h3>
                <p>{text}</p>
                <div className={styles.cardRule} />
              </article>
            ))}
          </div>
        </section>

        <section className={styles.about} id="about">
          <div className={styles.aboutMark}>
            <img src="/icons/icon.svg" alt="" width={72} height={72} />
          </div>
          <div>
            <span className={styles.sectionKicker}>YOUR CITY, A NEW PERSPECTIVE</span>
            <h2>
              Take the scenic
              <br />
              <em>way, every day.</em>
            </h2>
            <p>
              Whether you are finding a hidden gem or planning a familiar trip, Rahi gives you a
              clearer picture before you leave.
            </p>
            <Link href="/app" className={styles.lightButton}>
              Start exploring <ArrowRight size={17} />
            </Link>
          </div>
          <div className={styles.aboutStamp}>
            RAHI
            <br />
            <span>GO YOUR WAY</span>
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <Link href="/" className={styles.footerBrand}>
          rahi<span>.</span>
        </Link>
        <span>Make room for the moments that matter.</span>
        <Link href="/app" className={styles.footerLink}>
          Open the app <ArrowUpRight size={15} />
        </Link>
      </footer>
    </div>
  );
}
