import { Card } from "react-bootstrap";
import { Link } from "react-router-dom";
import Rating from "./Rating";

const Product = ({ product }) => {
  return (
    <Card className="product-card">
      <Link to={`/product/${product._id}`} className="product-card-media">
        <Card.Img src={product.image} variant="top" alt={product.name} />
      </Link>

      <Card.Body>
        <Link to={`/product/${product._id}`}>
          <Card.Title className="product-title" as="div">
            {product.name}
          </Card.Title>
        </Link>

        <Rating value={product.rating} text={`${product.numReviews} Reviews`} />

        <p className="product-price">${product.price}</p>
      </Card.Body>
    </Card>
  );
};

export default Product;
