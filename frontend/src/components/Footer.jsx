import { Container } from "react-bootstrap";

const Footer = () => {
  const currentYear = new Date().getFullYear();
  return (
    <footer className="app-footer">
      <Container className="app-container">
        <p>ProShop &copy; {currentYear}</p>
      </Container>
    </footer>
  );
};

export default Footer;
