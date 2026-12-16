'use client';
import { useRef, useEffect } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation } from 'swiper/modules';
import { Unbounded } from 'next/font/google';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import 'swiper/css';
import 'swiper/css/navigation';
import styles from '../styles/Products.module.css';

const fontDisplay = Unbounded({
  subsets: ['latin'],
  weight: ['300', '400', '500'],
  variable: '--font-display',
  display: 'swap',
});

gsap.registerPlugin(ScrollTrigger);

type ProductImage = { src: string; alt: string };
type Product = {
  id: number;
  name: string;
  brand: string;
  model: string;
  price: string;
  oldPrice: string;
  discount: string;
  images: ProductImage[];
};

const productImages: ProductImage[] = [
  { src: '/products-images/cover1.png', alt: 'Anker power bank in its travel case' },
  { src: '/products-images/cover2.png', alt: 'Anker power bank shown from both sides' },
  { src: '/products-images/799d6827809748a88dfad796a0acfaf4-goods.avif', alt: 'Anker power bank product view' },
  { src: '/products-images/accss1.png', alt: 'Anker power bank with its charging accessories' },
  { src: '/products-images/accss2.png', alt: 'Anker power bank kit with case, cable, and charger' },
  { src: '/products-images/ab46ba48-c720-4588-b492-9d7b5be68304%20(1).png', alt: 'Anker power bank shown from another angle' },
];

const productImageSets = [
  productImages.slice(0, 2),
  [productImages[3], productImages[2]],
  productImages.slice(4, 6),
  [productImages[1], productImages[0]],
];

const products: Product[] = [
  {
    id: 1,
    name: 'Prime 165W',
    brand: 'Anker',
    model: 'A1340 — 24,000mAh',
    price: '$149.99',
    oldPrice: '$179.99',
    discount: '-17%',
    images: productImageSets[0],
  },
  { id: 2, name: 'Prime 100W', brand: 'Anker', model: 'A1336 — 20,000mAh', price: '$109.99', oldPrice: '$129.99', discount: '-15%', images: productImageSets[1] },
  { id: 3, name: '737 Power Bank', brand: 'Anker', model: 'A1289 — 26,800mAh', price: '$99.99', oldPrice: '$119.99', discount: '-17%', images: productImageSets[2] },
  { id: 4, name: '733 Power Bank', brand: 'Anker', model: 'A1651 — 10,000mAh', price: '$45.99', oldPrice: '$55.99', discount: '-18%', images: productImageSets[3] },
  { id: 5, name: '523 Power Bank', brand: 'Anker', model: 'A1229 — 10,000mAh', price: '$29.99', oldPrice: '$35.99', discount: '-17%', images: productImageSets[1] },
  { id: 6, name: '511 Power Bank', brand: 'Anker', model: 'A1633 — 5,000mAh', price: '$19.99', oldPrice: '$24.99', discount: '-20%', images: productImageSets[2] },
  { id: 7, name: '321 Power Bank', brand: 'Anker', model: 'A1112 — 5,200mAh', price: '$14.99', oldPrice: '$17.99', discount: '-17%', images: productImageSets[0] },
  { id: 8, name: 'MagGo 10K', brand: 'Anker', model: 'A1641 — MagSafe 10,000mAh', price: '$55.99', oldPrice: '$65.99', discount: '-15%', images: productImageSets[1] },
];

function ProductCard({ product }: { product: Product }) {
  const imageRefs = useRef<(HTMLImageElement | null)[]>([]);
  const hoverTimelineRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    return () => {
      hoverTimelineRef.current?.kill();
    };
  }, []);

  const handleMouseEnter = () => {
    const images = imageRefs.current.filter((image): image is HTMLImageElement => image !== null);
    if (images.length < 2) return;

    if (images.length > 2) {
      hoverTimelineRef.current?.kill();
      gsap.set(images.slice(1), { opacity: 0, y: 30, scale: 0.9, filter: 'blur(8px)' });
      gsap.set(images[0], { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' });
      const timeline = gsap.timeline({ repeat: -1 });
      images.forEach((image, index) => {
        const nextImage = images[(index + 1) % images.length];
        timeline.to(image, { opacity: 0, y: -30, scale: 0.9, filter: 'blur(8px)', duration: 0.45, ease: 'power3.inOut' });
        timeline.fromTo(nextImage,
          { opacity: 0, y: 30, scale: 0.9, filter: 'blur(8px)' },
          { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)', duration: 0.45, ease: 'power3.inOut' },
          '<'
        );
        timeline.to({}, { duration: 0.6 });
      });
      hoverTimelineRef.current = timeline;
      return;
    }

    const [img1, img2] = images;
    gsap.to(img1, { opacity: 0, y: -30, scale: 0.9, filter: 'blur(8px)', duration: 0.6, ease: 'power3.inOut' });
    gsap.fromTo(img2,
      { opacity: 0, y: 30, scale: 0.9, filter: 'blur(8px)' },
      { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)', duration: 0.6, ease: 'power3.inOut' }
    );
  };

  const handleMouseLeave = () => {
    const images = imageRefs.current.filter((image): image is HTMLImageElement => image !== null);
    if (images.length < 2) return;

    if (images.length > 2) {
      hoverTimelineRef.current?.kill();
      hoverTimelineRef.current = null;
      gsap.to(images[0], { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)', duration: 0.4, ease: 'power3.inOut' });
      gsap.to(images.slice(1), { opacity: 0, y: 30, scale: 0.9, filter: 'blur(8px)', duration: 0.4, ease: 'power3.inOut' });
      return;
    }

    const [img1, img2] = images;
    gsap.to(img1, { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)', duration: 0.6, ease: 'power3.inOut' });
    gsap.to(img2, { opacity: 0, y: 30, scale: 0.9, filter: 'blur(8px)', duration: 0.6, ease: 'power3.inOut' });
  };

  return (
    <div className={styles.productCard} onMouseEnter={handleMouseEnter} onMouseLeave={handleMouseLeave}>
      <div className={styles.imageWrapper}>
        {product.images.map((image, index) => (
          <img
            key={image.src}
            ref={(element) => {
              imageRefs.current[index] = element;
            }}
            src={image.src}
            alt={image.alt}
            className={`${styles.productImage} ${index > 0 ? styles.productImage2 : ''}`}
          />
        ))}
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
    <section className={`${fontDisplay.variable} ${styles.container} section`}>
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
