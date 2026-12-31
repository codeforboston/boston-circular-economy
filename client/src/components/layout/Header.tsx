import { Link } from '@tanstack/react-router'
import styles from './Header.module.css'

export function Header() {
    return (
        <header className={styles.header}>
            <Link to="/" className={styles.title}>  
              Boston Circular Economy
            </Link>
        </header>
    )
}