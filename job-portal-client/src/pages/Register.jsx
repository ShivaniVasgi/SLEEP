import React, { useState, useContext } from 'react';
import { Form, Button, Card, Container, Row, Col, InputGroup } from 'react-bootstrap';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { AppContext } from '../context/AppContext';
import { toast } from 'react-toastify';

const Register = () => {
  const [searchParams] = useSearchParams();
  const presetRole = searchParams.get('role') || 'user';

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    role: presetRole
  });

  const { register } = useContext(AppContext);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const phone = formData.phone.replace(/[^0-9]/g, '');
    if (phone && !/^[6-9][0-9]{9}$/.test(phone)) {
      toast.error('Enter a valid 10-digit Indian mobile number.');
      return;
    }

    const result = register({ ...formData, phone });
    
    if (result.success) {
      toast.success(result.message);
      navigate('/login');
    } else {
      toast.error(result.message);
    }
  };



  return (
    <Container>
      <div className="mt-3 mb-2">
        <Link to="/" className="text-decoration-none">
          <h3 className="fw-bold" style={{ color: 'white' }}>
            <i className="bi bi-briefcase-fill me-2" style={{ color: 'var(--primary)' }}></i>JobConnect
          </h3>
        </Link>
      </div>
      <Row className="justify-content-md-center mt-3 mb-5">
        <Col xs={12} md={6}>
          <Card className="shadow-sm border-0 interactive-card">
            <Card.Body className="p-4">
              <h2 className="text-center mb-4 text-primary fw-bold">Create an Account</h2>
              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3">
                  <Form.Label>Full Name</Form.Label>
                  <Form.Control
                    type="text"
                    name="name"
                    placeholder="Enter your full name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Mobile Number</Form.Label>
                  <InputGroup>
                    <InputGroup.Text style={{ background: '#1e293b', border: '1px solid #334155', color: '#94a3b8', fontWeight: 600 }}>
                      +91
                    </InputGroup.Text>
                    <Form.Control
                      type="tel"
                      name="phone"
                      placeholder="10-digit mobile number"
                      value={formData.phone}
                      onChange={handleChange}
                      maxLength={10}
                    />
                  </InputGroup>
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Email address</Form.Label>
                  <Form.Control
                    type="email"
                    name="email"
                    placeholder="Enter email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Password</Form.Label>
                  <Form.Control
                    type="password"
                    name="password"
                    placeholder="Minimum 6 characters"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    minLength={6}
                  />
                </Form.Group>

                <Form.Group className="mb-4">
                  <Form.Label>I am a...</Form.Label>
                  <Form.Select name="role" value={formData.role} onChange={handleChange}>
                    <option value="user">🔍 Job Seeker</option>
                    <option value="employer">🏢 Employer</option>
                    <option value="admin">🛡️ System Admin</option>
                  </Form.Select>
                </Form.Group>

                <div className="d-grid gap-2">
                  <Button variant="primary" type="submit" size="lg">
                    Register
                  </Button>
                </div>


              </Form>
              <div className="text-center mt-4">
                Already have an account? <Link to="/login" className="text-decoration-none fw-bold">Login here</Link>
              </div>
           </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default Register;
