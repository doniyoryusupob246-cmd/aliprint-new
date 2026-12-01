import React from 'react';
import classes from './ModalForm.module.scss';
import { faClose } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import classNames from 'classnames';
import axios from 'axios';
import ResultModal from '../ResultModal';

// Заявка уходит на нашу serverless-функцию (api/send.js), а она уже пишет в Telegram.
// Токен бота в браузер не попадает.
const SEND_URL = '/api/send';
const PHONE_RE = /^(\+?998\d{9}|\d{9})$/;

const normalizePhone = (value) => value.replace(/[^\d+]/g, '');

const ModalForm = ({ modal, setModal, nameProduct }) => {
  const [nameForm, setNameForm] = React.useState('');
  const [phoneForm, setPhoneForm] = React.useState('');
  const [descForm, setDescForm] = React.useState('');
  const [errors, setErrors] = React.useState({});
  const [sending, setSending] = React.useState(false);
  const [modalSucces, setModalSucces] = React.useState(false);
  const [modalError, setModalError] = React.useState(false);
  const [sentProduct, setSentProduct] = React.useState('');

  const validate = () => {
    const errors = {};
    const phone = normalizePhone(phoneForm);
    if (!nameForm.trim()) errors.nameForm = 'Ism yozishingiz shart';
    if (!phone) {
      errors.phoneForm = 'Telefon raqam yozishingiz shart';
    } else if (!PHONE_RE.test(phone)) {
      errors.phoneForm = 'Telefon raqamingiz notogri';
    }
    if (!descForm.trim()) errors.descForm = 'Habar yozishingiz shart';
    return errors;
  };

  const clearError = (field) =>
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });

  const closeModal = () => {
    setModal(false);
    setErrors({});
  };

  const send = async () => {
    if (sending) return;
    setSending(true);
    try {
      await axios.post(SEND_URL, {
        name: nameForm.trim(),
        phone: normalizePhone(phoneForm),
        message: descForm.trim(),
        product: nameProduct,
      });
      setSentProduct(nameProduct);
      setNameForm('');
      setPhoneForm('');
      setDescForm('');
      setErrors({});
      setModal(false);
      setModalSucces(true);
    } catch (error) {
      console.error('Ошибка отправки сообщения', error);
      setModalError(true);
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    send();
  };

  const retry = () => {
    setModalError(false);
    send();
  };

  return (
    <>
      <div
        className={modal ? classNames(classes['wrapper'], classes['active']) : classes['wrapper']}>
        <div className={modal ? classNames(classes['modal'], classes['active']) : classes['modal']}>
          <span
            className={classNames(classes['progress'], sending && classes['progress--active'])}
            aria-hidden="true"
          />
          <FontAwesomeIcon onClick={closeModal} className={classes['modal__close']} icon={faClose} />
          <form
            onSubmit={handleSubmit}
            className={classNames(classes['modal__form'], sending && classes['sending'])}
            aria-busy={sending}
            noValidate>
            <p>{nameProduct}</p>
            <label className={classes['input']}>
              <p>
                Ism* {errors.nameForm && <span className={classes['error']}>{errors.nameForm}</span>}
              </p>

              <input
                name="name"
                value={nameForm}
                onChange={(e) => {
                  setNameForm(e.target.value);
                  clearError('nameForm');
                }}
                type="text"
                autoComplete="name"
                maxLength={100}
                readOnly={sending}
              />
            </label>
            <label className={classes['input']}>
              <p>
                Telefon*{' '}
                {errors.phoneForm && <span className={classes['error']}>{errors.phoneForm}</span>}
              </p>

              <input
                name="phone"
                value={phoneForm}
                onChange={(e) => {
                  setPhoneForm(e.target.value);
                  clearError('phoneForm');
                }}
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="+998 90 123 45 67"
                maxLength={30}
                readOnly={sending}
              />
            </label>
            <label className={classes['message']}>
              <p>
                Xabaringizni qoldiring*
                {errors.descForm && <span className={classes['error']}>{errors.descForm}</span>}
              </p>

              <textarea
                name="desc"
                value={descForm}
                onChange={(e) => {
                  setDescForm(e.target.value);
                  clearError('descForm');
                }}
                maxLength={1000}
                readOnly={sending}></textarea>
            </label>
            <button
              type="submit"
              className={classNames(classes['modal__btn'], sending && classes['loading'])}
              disabled={sending}>
              {sending && <span className={classes['spinner']} aria-hidden="true" />}
              <span>{sending ? 'Yuborilmoqda' : 'Yuborish'}</span>
            </button>
          </form>
        </div>
      </div>
      {/* Окна результата рендерятся после формы, чтобы оказаться поверх неё */}
      <ResultModal
        type="success"
        open={modalSucces}
        onClose={() => setModalSucces(false)}
        productName={sentProduct}
      />
      <ResultModal
        type="error"
        open={modalError}
        onClose={() => setModalError(false)}
        onRetry={retry}
      />
    </>
  );
};

export default ModalForm;
