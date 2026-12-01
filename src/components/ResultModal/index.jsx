import React from 'react';
import classNames from 'classnames';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faClose } from '@fortawesome/free-solid-svg-icons';
import classes from './ResultModal.module.scss';

const TELEGRAM_URL = 'https://t.me/Aliprint_official';

// Частицы «конфетти» для окна успеха: угол разлёта и дальность
const PARTICLES = Array.from({ length: 12 }, (_, i) => ({
  '--a': `${i * 30 + (i % 2) * 12}deg`,
  '--d': `${-(62 + (i % 3) * 16)}px`,
}));

const ResultModal = ({ type, open, onClose, onRetry, productName }) => {
  const isSuccess = type === 'success';
  const titleId = React.useId();
  const primaryRef = React.useRef(null);
  const onCloseRef = React.useRef(onClose);
  onCloseRef.current = onClose;

  React.useEffect(() => {
    if (!open) return undefined;
    primaryRef.current?.focus({ preventScroll: true });
    const onKey = (e) => {
      if (e.key === 'Escape') onCloseRef.current();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <div
      className={classNames(classes['wrapper'], classes[type], open && classes['active'])}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      aria-hidden={!open}>
      <div
        className={classes['card']}
        role={isSuccess ? 'dialog' : 'alertdialog'}
        aria-modal="true"
        aria-labelledby={titleId}>
        <button type="button" className={classes['close']} onClick={onClose} aria-label="Yopish">
          <FontAwesomeIcon icon={faClose} />
        </button>

        <div className={classes['icon']} aria-hidden="true">
          <span className={classes['iconBg']} />
          <span className={classes['ring']} />
          {isSuccess && (
            <span className={classes['burst']}>
              {PARTICLES.map((style, i) => (
                <i key={i} className={classes['particle']} style={style} />
              ))}
            </span>
          )}
          <svg className={classes['svg']} viewBox="0 0 52 52">
            <circle className={classes['circle']} cx="26" cy="26" r="23" pathLength="100" />
            {isSuccess ? (
              <path className={classes['mark']} d="M15.5 27.5l7 7 14-15" pathLength="100" />
            ) : (
              <>
                <path className={classes['mark']} d="M19 19l14 14" pathLength="100" />
                <path className={classes['mark']} d="M33 19L19 33" pathLength="100" />
              </>
            )}
          </svg>
        </div>

        <h3 id={titleId} className={classes['title']}>
          {isSuccess ? 'Muvaffaqiyatli yuborildi!' : 'Xato! Xabar yuborilmadi'}
        </h3>

        {isSuccess ? (
          <p className={classes['text']}>
            Xabaringiz muvaffaqiyatli yuborildi, tez orada siz bilan bog'lanamiz.
            <span className={classes['note']}>Bizni tanlaganingiz uchun raxmat!</span>
          </p>
        ) : (
          <p className={classes['text']}>
            Hech qanday xabar yuborilmadi. Xato ro'y berdi. Qayta urinib ko'ring.
          </p>
        )}

        {isSuccess && productName && (
          <span className={classes['chip']}>
            Buyurtma: <b>{productName}</b>
          </span>
        )}

        <div className={classes['actions']}>
          {isSuccess ? (
            <button
              ref={primaryRef}
              type="button"
              className={classNames(classes['btn'], classes['btnPrimary'])}
              onClick={onClose}>
              Yopish
            </button>
          ) : (
            <>
              <button
                ref={primaryRef}
                type="button"
                className={classNames(classes['btn'], classes['btnPrimary'])}
                onClick={onRetry}>
                Qayta yuborish
              </button>
              <button
                type="button"
                className={classNames(classes['btn'], classes['btnSoft'])}
                onClick={onClose}>
                Yopish
              </button>
            </>
          )}
        </div>

        {!isSuccess && (
          <p className={classes['hint']}>
            Yoki bizga{' '}
            <a href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer">
              Telegram orqali yozing
            </a>
          </p>
        )}
      </div>
    </div>
  );
};

export default ResultModal;
