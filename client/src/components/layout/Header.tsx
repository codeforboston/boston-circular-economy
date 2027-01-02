import { Link } from '@tanstack/react-router'
import styles from './Header.module.css'

export function Header() {
    return (
        <header className={styles.cityHeader}>
        <div className={styles.cityUtility}>
          <span>Official website of the City of Boston</span>
        </div>
        <div className={styles.cityMain}>
          <button className={styles.menuButton} type="button" aria-label="Open menu">
            <svg 
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
            >
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>
          <Link to="/" className={styles.bosLogo} aria-label="Boston home">B</Link>
          <button className={styles.languageButton} type="button">🌐 Español</button>
          <button className={styles.searchButton} type="button" aria-label="Search">⌕</button>
        </div>
      </header>
    )
}
