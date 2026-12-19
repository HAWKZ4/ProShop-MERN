import { useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { Form, Row, Col, Image, ListGroup, Card, Button } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import { addToCart } from "../slices/cartSlice";
import { useGetProductDetailsQuery, useCreateReviewMutation } from "../slices/productsApiSlice";
import { toast } from "react-toastify";
import Rating from "../components/Rating";
import Loader from "../components/Loader";
import Message from "../components/Message";
import Meta from "../components/Meta";

const ProductScreen = () => {
  const { id: productId } = useParams();

  const { data: product, refetch, isLoading, error } = useGetProductDetailsQuery(productId);

  const [createReview, { isLoading: loadingProductReview }] = useCreateReviewMutation();

  const [qty, setQty] = useState(1);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");

  const { userInfo } = useSelector((state) => state.auth);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const addToCartHandler = () => {
    dispatch(addToCart({ ...product, qty }));
    navigate("/cart");
  };

  const submitHandler = async (e) => {
    e.preventDefault();

    try {
      await createReview({
        productId,
        rating,
        comment,
      }).unwrap();
      setRating(0);
      setComment("");
      refetch();
      toast.success("Review Submitted");
    } catch (err) {
      toast.error(err?.data?.message || err?.error);
    }
  };

  return (
    <>
      <Link className="back-link" to="/">
        Back to products
      </Link>
      {isLoading ? (
        <Loader />
      ) : error ? (
        <Message variant="danger">{error?.data?.message || error.error}</Message>
      ) : (
        <>
          <Meta title={product.name} />
          <Row className="product-detail g-4">
            <Col md={5}>
              <div className="product-gallery">
                <Image src={product.image} alt={product.name} fluid />
              </div>
            </Col>
            <Col md={4}>
              <div className="product-info">
                <h1>{product.name}</h1>
                <div className="product-meta">
                  <div>
                    <Rating value={product.rating} text={`${product.numReviews} reviews`} />
                  </div>
                  <div>
                    <span className="product-meta-label">Price</span>
                    <p className="product-price">${product.price}</p>
                  </div>
                  <div>
                    <span className="product-meta-label">Description</span>
                    <p className="product-description">{product.description}</p>
                  </div>
                </div>
              </div>
            </Col>
            <Col md={3}>
              <Card className="buy-box summary-card">
                <ListGroup variant="flush">
                  <ListGroup.Item>
                    <div className="buy-box-row">
                      <span>Price</span>
                      <strong>${product.price}</strong>
                    </div>
                  </ListGroup.Item>
                  <ListGroup.Item>
                    <div className="buy-box-row">
                      <span>Status</span>
                      <strong className={product.countInStock > 0 ? "stock-in" : "stock-out"}>
                        {product.countInStock >= 0 ? "In Stock" : "Out Of Stock"}
                      </strong>
                    </div>
                  </ListGroup.Item>
                  {product.countInStock > 0 && (
                    <ListGroup.Item>
                      <div className="buy-box-row">
                        <span>Qty</span>
                        <Form.Control
                          as="select"
                          value={qty}
                          onChange={(e) => setQty(Number(e.target.value))}
                        >
                          {[...Array(product.countInStock).keys()].map((x) => (
                            <option key={x + 1} value={x + 1}>
                              {x + 1}
                            </option>
                          ))}
                        </Form.Control>
                      </div>
                    </ListGroup.Item>
                  )}
                  <ListGroup.Item>
                    <Button
                      className="w-100"
                      type="button"
                      disabled={product.countInStock === 0}
                      onClick={addToCartHandler}
                    >
                      Add To Cart
                    </Button>
                  </ListGroup.Item>
                </ListGroup>
              </Card>
            </Col>
          </Row>

          <Row className="review">
            <Col md={8} lg={7}>
              <div className="review-panel">
                <h2>Reviews</h2>
                {product.reviews.length === 0 && <Message>No Reviews</Message>}
                {product.reviews.map((review) => (
                  <div className="review-item" key={review._id}>
                    <strong>{review.name}</strong>
                    <Rating value={review.rating} />
                    <p className="review-date">{review.createdAt.substring(0, 10)}</p>
                    <p>{review.comment}</p>
                  </div>
                ))}

                <div className="review-item">
                  <h2>Write A Customer Review</h2>

                  {loadingProductReview && <Loader />}

                  {userInfo ? (
                    <Form onSubmit={submitHandler}>
                      <Form.Group controlId="rating" className="mb-3">
                        <Form.Label>Rating</Form.Label>
                        <Form.Control
                          as="select"
                          value={rating}
                          onChange={(e) => setRating(Number(e.target.value))}
                        >
                          <option value="">Select...</option>
                          <option value="1">1 - Poor</option>
                          <option value="2">2 - Fair</option>
                          <option value="3">3 - Good</option>
                          <option value="4">4 - Very Good</option>
                          <option value="5">5 - Excellent</option>
                        </Form.Control>
                      </Form.Group>

                      <Form.Group controlId="comment" className="mb-3">
                        <Form.Label>Comment</Form.Label>
                        <Form.Control
                          as="textarea"
                          rows={3}
                          value={comment}
                          onChange={(e) => setComment(e.target.value)}
                        ></Form.Control>
                      </Form.Group>
                      <Button disabled={loadingProductReview} type="submit" variant="primary">
                        Submit
                      </Button>
                    </Form>
                  ) : (
                    <Message>
                      Plase <Link to="/login">sign in</Link> to write a review
                    </Message>
                  )}
                </div>
              </div>
            </Col>
          </Row>
        </>
      )}
    </>
  );
};

export default ProductScreen;
