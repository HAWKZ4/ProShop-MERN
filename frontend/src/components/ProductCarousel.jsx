import { Link } from "react-router-dom";
import { Carousel, Image } from "react-bootstrap";
import Message from "./Message";
import { useGetTopProductsQuery } from "../slices/productsApiSlice";

const ProductCarousel = () => {
  const { data: products, error, isLoading } = useGetTopProductsQuery();

  return error ? (
    <Message variant="danger">{error}</Message>
  ) : !isLoading ? (
    <Carousel pause="hover" className="hero-carousel">
      {products.map((product) => (
        <Carousel.Item key={product._id}>
          <Link to={`/product/${product._id}`}>
            <Image src={product.image} alt={product.name} fluid />
            <Carousel.Caption>
              <h2>{product.name}</h2>
              <p>${product.price}</p>
            </Carousel.Caption>
          </Link>
        </Carousel.Item>
      ))}
    </Carousel>
  ) : (
    <div className="hero-carousel-placeholder" aria-hidden="true" />
  );
};

export default ProductCarousel;
