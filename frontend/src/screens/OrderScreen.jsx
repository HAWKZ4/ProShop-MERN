import { useEffect } from "react";
import { useSelector } from "react-redux";
import { Row, Col, ListGroup, Image, Button, Card } from "react-bootstrap";
import { Link, useParams } from "react-router-dom";
import {
  useGetOrderDetailsQuery,
  useGetPayPalClientIdQuery,
  usePayOrderMutation,
} from "../slices/ordersApiSlice";
import { PayPalButtons, usePayPalScriptReducer } from "@paypal/react-paypal-js";
import { useDeliverOrderMutation } from "../slices/ordersApiSlice";
import { toast } from "react-toastify";
import Message from "../components/Message";
import Loader from "../components/Loader";

const OrderScreen = () => {
  const { id: orderId } = useParams();

  const { data: order, refetch, isLoading, error } = useGetOrderDetailsQuery(orderId);

  const [payOrder, { isLoading: loadingPay }] = usePayOrderMutation();

  const [deliverOrder, { isLoading: loadingDeliver }] = useDeliverOrderMutation();

  const {
    data: paypal,
    isLoading: loadingPayPal,
    error: errorPayPal,
  } = useGetPayPalClientIdQuery();

  const [{ isPending }, paypalDispatch] = usePayPalScriptReducer();

  const { userInfo } = useSelector((state) => state.auth);

  const deliverOrderHandler = async () => {
    try {
      await deliverOrder(orderId);
      refetch();
      toast.success("Order delivered");
    } catch (err) {
      toast.error(err?.data?.message || err.message);
    }
  };

  useEffect(() => {
    if (!errorPayPal && !loadingPayPal && paypal.clientId) {
      const loadPaypalScript = async () => {
        paypalDispatch({
          type: "resetOptions",
          value: {
            "client-id": paypal.clientId,
            currency: "USD",
          },
        });
        paypalDispatch({ type: "setLoadingStatus", value: "pending" });
      };
      if (order && !order.isPaid) {
        if (!window.paypal) {
          loadPaypalScript();
        }
      }
    }
  }, [errorPayPal, loadingPayPal, order, paypal, paypalDispatch]);

  function onApprove(data, actions) {
    return actions.order.capture().then(async function (details) {
      try {
        console.log(details);
        await payOrder(orderId, details);
        refetch();
        toast.success("Payment Successful");
      } catch (err) {
        toast.error(err?.data?.message || err.message);
      }
    });
  }

  /* For Testing Purposes */
  // async function onApproveTest() {
  //   await payOrder({ orderId, details: { payer: {} } });
  //   refetch();
  //   toast.success("Payment Successful");
  // }
  function createOrder(data, actions) {
    return actions.order
      .create({
        purchase_units: [
          {
            amount: {
              value: order.totalPrice,
            },
          },
        ],
      })
      .then((orderId) => {
        return orderId;
      });
  }
  function onError(err) {
    toast.error(err.message);
  }

  return isLoading ? (
    <Loader />
  ) : error ? (
    <Message variant="danger">error</Message>
  ) : (
    <>
      <div className="page-header">
        <div>
          <p className="page-kicker">Order details</p>
          <h1>Order {order._id}</h1>
        </div>
      </div>
      <Row className="g-4">
        <Col lg={8}>
          <div className="order-panel">
            <ListGroup variant="flush">
              <ListGroup.Item>
                <h2>Shipping</h2>
                <p>
                  <strong>Name: </strong> {order.user.name}
                </p>
                <p>
                  <strong>Email: </strong> {order.user.email}
                </p>
                <p>
                  <strong>Address: </strong>
                  {order.shippingAddress.address}, {""}
                  {order.shippingAddress.city}, {""}
                  {order.shippingAddress.postalCode}, {""}
                  {order.shippingAddress.coutnry}, {""}
                </p>
                {order.isDelivered ? (
                  <Message variant="success">Delivered On {order.deliveredAt}</Message>
                ) : (
                  <Message variant="danger">Not Delivered</Message>
                )}
              </ListGroup.Item>

              <ListGroup.Item>
                <h2>Payment Method</h2>

                <p>
                  <strong>Payment: </strong>
                  {order.paymentMethod}
                </p>
                {order.isPaid ? (
                  <Message variant="success">Paid on {order.paidAt}</Message>
                ) : (
                  <Message variant="danger">Not Paid</Message>
                )}
              </ListGroup.Item>

              <ListGroup.Item>
                <h2>Order Items</h2>
                {order.orderItems.map((item, index) => (
                  <Row className="order-item align-items-center g-3" key={index}>
                    <Col xs={3} md={2}>
                      <Image src={item.image} alt={item.name} fluid rounded />
                    </Col>
                    <Col xs={9} md={6}>
                      <Link to={`/product/${item.product}`} className="order-item-name">
                        {item.name}
                      </Link>
                    </Col>
                    <Col md={4} className="text-md-end">
                      {item.qty} x ${item.price} = ${item.qty * item.price}
                    </Col>
                  </Row>
                ))}
              </ListGroup.Item>
            </ListGroup>
          </div>
        </Col>
        <Col lg={4}>
          <Card className="summary-card">
            <ListGroup variant="flush">
              <ListGroup.Item>
                <h2>Order Summary</h2>
              </ListGroup.Item>
              <ListGroup.Item>
                <div className="summary-row mb-2">
                  <span>Items</span>
                  <span>${order.itemsPrice}</span>
                </div>
                <div className="summary-row mb-2">
                  <span>Shipping</span>
                  <span>${order.shippingPrice}</span>
                </div>
                <div className="summary-row mb-2">
                  <span>Tax</span>
                  <span>${order.taxPrice}</span>
                </div>
                <div className="summary-row summary-total">
                  <span>Total</span>
                  <span>${order.totalPrice}</span>
                </div>
              </ListGroup.Item>
              {!order.isPaid && (
                <ListGroup.Item>
                  {loadingPay && <Loader />}
                  {isPending ? (
                    <Loader />
                  ) : (
                    <div className="paypal-box">
                      {/* For Testing Purposes */}
                      {/* <Button onClick={onApproveTest} style={{ marginBottom: "10px" }}>
                        Test Pay Order
                      </Button> */}
                      <div>
                        <PayPalButtons
                          createOrder={createOrder}
                          onApprove={onApprove}
                          onError={onError}
                        ></PayPalButtons>
                      </div>
                    </div>
                  )}
                </ListGroup.Item>
              )}
              {loadingDeliver && <Loader />}

              {userInfo && userInfo.isAdmin && order.isPaid && !order.isDelivered && (
                <ListGroup.Item>
                  <Button type="button" className="w-100" onClick={deliverOrderHandler}>
                    Mark As Delivered
                  </Button>
                </ListGroup.Item>
              )}
            </ListGroup>
          </Card>
        </Col>
      </Row>
    </>
  );
};

export default OrderScreen;
