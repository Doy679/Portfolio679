import Image from 'next/image';
import styles from './PortraitEcho.module.css';

const SIZES = '(min-width: 1280px) 60vw, (min-width: 640px) 760px, 130vw';

/** About backdrop: the owner's portrait, large and dim, fading into the page. */
export default function PortraitEcho() {
  return (
    <div aria-hidden="true" className={styles.root}>
      <div className={`${styles.frame} ${styles.echo}`}>
        <Image src="/portrait.webp" alt="" fill sizes={SIZES} className={styles.echoPhoto} />
      </div>
      <div className={`${styles.frame} ${styles.main}`}>
        <div className={styles.breathe}>
          <Image src="/portrait.webp" alt="" fill sizes={SIZES} className={styles.photo} />
        </div>
      </div>
      <div className={styles.scrim} />
      <div className={styles.edges} />
    </div>
  );
}
