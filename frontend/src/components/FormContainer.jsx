import { Row, Col } from "react-bootstrap";

const FormContainer = ({ children }) => {
  return (
    <Row className="justify-content-md-center">
      <Col xs={12} md={8} lg={6}>
        <div className="form-panel auth-panel">{children}</div>
      </Col>
    </Row>
  );
};

export default FormContainer;
