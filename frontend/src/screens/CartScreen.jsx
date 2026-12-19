import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Row, Col, Image, Form, Button, Card, ListGroup } from "react-bootstrap";
import { FaTrash } from "react-icons/fa";
import { addToCart, removeFromCart } from "../slices/cartSlice";
import Message from "../components/Message";

const CartScreen = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const cart = useSelector((state) => state.cart);
  const { cartItems } = cart;

  const addToCartHandler = async (product, qty) => {
    dispatch(addToCart({ ...product, qty }));
  };

  const removeFromCartHandler = async (id) => {
    dispatch(removeFromCart(id));
  };

  const checkoutHandler = () => {
    navigate("/login?redirect=/shipping");
  };

  return (
    <>
      <div className="page-header">
        <h1>Shopping Cart</h1>
      </div>
      <Row className="g-4">
        <Col lg={8}>
          {cartItems.length === 0 ? (
            <Message>
              Your cart is empty <Link to="/">Go Back</Link>
            </Message>
          ) : (
            <div className="surface-card p-3 p-md-4">
              {cartItems.map((item) => (
                <Row className="cart-item align-items-center g-3" key={item._id}>
                  <Col xs={3} md={2}>
                    <Image src={item.image} alt={item.name} fluid rounded />
                  </Col>
                  <Col xs={9} md={4}>
                    <Link to={`/product/${item._id}`} className="cart-item-name">
                      {item.name}
                    </Link>
                  </Col>
                  <Col xs={4} md={2}>
                    ${item.price}
                  </Col>
                  <Col xs={4} md={2}>
                    <Form.Control
                      as="select"
                      value={item.qty}
                      onChange={(e) => addToCartHandler(item, Number(e.target.value))}
                    >
                      {[...Array(item.countInStock).keys()].map((x) => (
                        <option key={x + 1} value={x + 1}>
                          {x + 1}
                        </option>
                      ))}
                    </Form.Control>
                  </Col>
                  <Col xs={4} md={2} className="text-md-end">
                    <Button
                      type="button"
                      variant="light"
                      onClick={() => removeFromCartHandler(item._id)}
                      aria-label={`Remove ${item.name}`}
                    >
                      <FaTrash />
                    </Button>
                  </Col>
                </Row>
              ))}
            </div>
          )}
        </Col>
        <Col lg={4}>
          <Card className="summary-card">
            <ListGroup variant="flush">
              <ListGroup.Item>
                <h2>Subtotal ({cartItems.reduce((a, c) => a + c.qty, 0)}) items</h2>
                <p className="summary-total mb-0 mt-2">
                  ${cartItems.reduce((a, c) => a + c.qty * c.price, 0).toFixed(2)}
                </p>
              </ListGroup.Item>
              <ListGroup.Item>
                <Button
                  type="button"
                  className="w-100"
                  disabled={cartItems.length === 0}
                  onClick={checkoutHandler}
                >
                  Proceed To Checkout
                </Button>
              </ListGroup.Item>
            </ListGroup>
          </Card>
        </Col>
      </Row>
    </>
  );
};

export default CartScreen;
