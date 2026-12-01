import React from 'react';
import Container from '../../layout/index';
import classes from './Productpage.module.scss';

import { Navigate, useParams } from 'react-router-dom';
import ModalForm from '../../components/ModalForm';
const ProductPage = ({ data }) => {
  const [modal, setModal] = React.useState(false);
  const { type } = useParams();
  const product = data[type];

  // Неизвестный товар в адресе — на главную, а не белый экран
  if (!product) return <Navigate to="/" replace />;

  const productName = [product.title, product.subtitle].filter(Boolean).join(' ');

  return (
    <div className={classes['productPage']}>
      <Container>
        <div className={classes['productPage__inner']}>
          <div className={classes['productPage__item']}>
            <h2>
              {product.title} <span>{product.subtitle}</span>
            </h2>
            <p>{product.text}</p>
            <button onClick={() => setModal(true)} className={classes['productPage__btn']}>
              Buyurtma berish
            </button>
          </div>
          <div className={classes['productPage__img']}>
            <img src={product.image} alt={productName} />
          </div>
        </div>
      </Container>
      <ModalForm
        nameProduct={productName}
        modal={modal}
        setModal={setModal}></ModalForm>
    </div>
  );
};

export default ProductPage;
