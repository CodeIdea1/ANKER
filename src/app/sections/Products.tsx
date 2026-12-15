'use client';
import { useRef, useEffect } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation } from 'swiper/modules';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import 'swiper/css';
import 'swiper/css/navigation';
import styles from '../styles/Products.module.css';

gsap.registerPlugin(ScrollTrigger);

const products = [
  { id: 1, name: 'Prime 165W', brand: 'Anker', model: 'A1340 — 24,000mAh', price: '$149.99', oldPrice: '$179.99', discount: '-17%', image1: '/anker-prime-165w-power-bank-wide.png', image2: '/prod1_2.avif' },
  { id: 2, name: 'Prime 100W', brand: 'Anker', model: 'A1336 — 20,000mAh', price: '$109.99', oldPrice: '$129.99', discount: '-15%', image1: '/anker-prime-165w-power-bank-square.png', image2: '/prod2_2.avif' },
  { id: 3, name: '737 Power Bank', brand: 'Anker', model: 'A1289 — 26,800mAh', price: '$99.99', oldPrice: '$119.99', discount: '-17%', image1: '/anker-prime-165w-power-bank-wide.png', image2: '/prod3_2.avif' },
  { id: 4, name: '733 Power Bank', brand: 'Anker', model: 'A1651 — 10,000mAh', price: '$45.99', oldPrice: '$55.99', discount: '-18%', image1: '/prod4_1.avif', image2: '/prod4_2.avif' },
  { id: 5, name: '523 Power Bank', brand: 'Anker', model: 'A1229 — 10,000mAh', price: '$29.99', oldPrice: '$35.99', discount: '-17%', image1: '/prod5_1.avif', image2: '/prod5_2.avif' },
  { id: 6, name: '511 Power Bank', brand: 'Anker', model: 'A1633 — 5,000mAh', price: '$19.99', oldPrice: '$24.99', discount: '-20%', image1: '/prod6_1.avif', image2: '/prod6_2.avif' },
  { id: 7, name: '321 Power Bank', brand: 'Anker', model: 'A1112 — 5,200mAh', price: '$14.99', oldPrice: '$17.99', discount: '-17%', image1: '/prod7_1.avif', image2: '/prod7_2.avif' },
  { id: 8, name: 'MagGo 10K', brand: 'Anker', model: 'A1641 — MagSafe 10,000mAh', price: '$55.99', oldPrice: '$65.99', discount: '-15%', image1: '/prod8_1.avif', image2: '/prod8_2.avif' },
];

function ProductCard({ product }: { product: typeof products[0] }) {
  const img1Ref = useRef<HTMLImageElement>(null);
  const img2Ref = useRef<HTMLImageElement>(null);

  const handleMouseEnter = () => {
    if (!img1Ref.current || !img2Ref.current) return;
    gsap.to(img1Ref.current, { opacity: 0, y: -30, scale: 0.9, filter: 'blur(8px)', duration: 0.6, ease: 'power3.inOut' });
    gsap.fromTo(img2Ref.current,
      { opacity: 0, y: 30, scale: 0.9, filter: 'blur(8px)' },
      { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)', duration: 0.6, ease: 'power3.inOut' }
    );
  };

  const handleMouseLeave = () => {
    if (!img1Ref.current || !img2Ref.current) return;
    gsap.to(img1Ref.current, { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)', duration: 0.6, ease: 'power3.inOut' });
    gsap.to(img2Ref.current, { opacity: 0, y: 30, scale: 0.9, filter: 'blur(8px)', duration: 0.6, ease: 'power3.inOut' });
  };

  return (
    <div className={styles.productCard} onMouseEnter={handleMouseEnter} onMouseLeave={handleMouseLeave}>
      <div className={styles.imageWrapper}>
        <img ref={img1Ref} src={product.image1} alt={product.name} className={styles.productImage} />
        <img ref={img2Ref} src={product.image2} alt={product.name} className={`${styles.productImage} ${styles.productImage2}`} />
      </div>
      <p className={styles.productModel}>{product.model}</p>
      <h3 className={styles.productBrand}>{product.brand}</h3>
      <p className={styles.productName}>{product.name}</p>
      <div className={styles.priceContainer}>
        <span className={styles.oldPrice}>{product.oldPrice}</span>
        <span className={styles.productPrice}>{product.price}</span>
        <span className={styles.discount}>{product.discount}</span>
      </div>
    </div>
  );
}

export default function Products() {
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (!titleRef.current) return;
    gsap.fromTo(titleRef.current,
      { y: 150, opacity: 0, filter: 'blur(20px)' },
      {
        y: 0, opacity: 1, filter: 'blur(0px)', duration: 1.2, ease: 'power3.out',
        scrollTrigger: { trigger: titleRef.current, start: 'top 80%', toggleActions: 'play none none reverse' },
      }
    );
  }, []);

  return (
    <section className={`${styles.container} section`}>
      <h2 ref={titleRef} className={styles.title}>The Full Anker Lineup</h2>
      <div className={styles.swiperContainer}>
        <button className={`${styles.navButton} ${styles.navPrev}`}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>
        <Swiper
          modules={[Navigation]}
          spaceBetween={30}
          slidesPerView={1}
          navigation={{ prevEl: `.${styles.navPrev}`, nextEl: `.${styles.navNext}` }}
          loop={true}
          breakpoints={{ 640: { slidesPerView: 2 }, 1024: { slidesPerView: 3 }, 1280: { slidesPerView: 4 } }}
          className={styles.swiper}
        >
          {products.map((product) => (
            <SwiperSlide key={product.id}>
              <ProductCard product={product} />
            </SwiperSlide>
          ))}
        </Swiper>
        <button className={`${styles.navButton} ${styles.navNext}`}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M9 18l6-6-6-6" />
          </svg>
        </button>
      </div>
    </section>
  );
}
