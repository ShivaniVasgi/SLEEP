import React, { useContext, useState } from 'react';
import { Container, Table, Button, Badge, Card, Modal, Image, Row, Col } from 'react-bootstrap';
import { AppContext } from '../context/AppContext';
import { Navigate } from 'react-router-dom';
import { toast } from 'react-toastify';

const AdminDashboard = () => {
  const { session, users, updateUserStatus } = useContext(AppContext);
  const [showKycModal, setShowKycModal] = useState(false);
  const [selectedKycUser, setSelectedKycUser] = useState(null);

  if (!session || session.role !== 'admin') {
    return <Navigate to="/login" replace />;
  }

  const handleStatusChange = async (userId, newStatus) => {
    const result = await updateUserStatus(userId, newStatus);
    if (result && result.success) {
      toast.success(`User ${newStatus} successfully!`);
    } else {
      toast.error('Failed to update user status.');
    }
  };

  const handleViewKyc = (user) => {
    setSelectedKycUser(user);
    setShowKycModal(true);
  };

  return (
    <Container>
      <h2 className="mb-4">Admin Dashboard: User Verification</h2>
      <Card className="shadow-sm">
        <Card.Body>
          <Table responsive hover>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>KYC</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.filter(u => u.id !== session.id).map(user => (
                <tr key={user.id}>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td>
                    <Badge bg={user.role === 'employer' ? 'info' : 'secondary'}>
                      {user.role}
                    </Badge>
                  </td>
                  <td>
                    <Badge 
                      bg={
                        user.status === 'accepted' ? 'success' : 
                        user.status === 'rejected' ? 'danger' : 'warning'
                      }
                    >
                      {user.status}
                    </Badge>
                  </td>
                  <td>
                    {user.role === 'employer' ? (
                       <Button variant="outline-primary" size="sm" onClick={() => handleViewKyc(user)}>View KYC</Button>
                    ) : (
                       <span className="text-muted small">N/A</span>
                    )}
                  </td>
                  <td>
                    {user.status === 'pending' && (
                      <>
                        <Button 
                          variant="success" 
                          size="sm" 
                          className="me-2"
                          onClick={() => handleStatusChange(user.id, 'accepted')}
                        >
                          Approve
                        </Button>
                        <Button 
                          variant="danger" 
                          size="sm"
                          onClick={() => handleStatusChange(user.id, 'rejected')}
                        >
                          Reject
                        </Button>
                      </>
                    )}
                    {user.status !== 'pending' && (
                      <span className="text-muted small">Processed</span>
                    )}
                  </td>
                </tr>
              ))}
              {users.filter(u => u.id !== session.id).length === 0 && (
                <tr>
                  <td colSpan="6" className="text-center py-4 text-muted">
                    No users registered yet.
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </Card.Body>
      </Card>

      <Modal show={showKycModal} onHide={() => setShowKycModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>KYC Details - {selectedKycUser?.name}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedKycUser && selectedKycUser.kyc ? (
             <div>
                <Row className="mb-3">
                    <Col><strong>Company:</strong> {selectedKycUser.company_name || 'N/A'}</Col>
                    <Col><strong>Phone Verified:</strong> {selectedKycUser.kyc.phone_verified ? 'Yes ✅' : 'No ❌'}</Col>
                </Row>
                <Row className="mb-3">
                    <Col><strong>Aadhar Number:</strong> {selectedKycUser.kyc.aadhar_number}</Col>
                </Row>
                <Row>
                     <Col md={6}>
                         <h6 className="mb-2">Aadhar Document</h6>
                         <Image src={`http://localhost:5000/api/users/${selectedKycUser.id}/kyc/aadhar`} fluid className="border rounded" alt="Aadhar" />
                     </Col>
                     <Col md={6}>
                         <h6 className="mb-2">Photo Document</h6>
                         <Image src={`http://localhost:5000/api/users/${selectedKycUser.id}/kyc/photo`} fluid className="border rounded" alt="Photo" />
                     </Col>
                </Row>
             </div>
          ) : (
              <p>No KYC Information available for this user.</p>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowKycModal(false)}>
            Close
          </Button>
          {selectedKycUser?.status === 'pending' && (
              <>
                <Button variant="success" onClick={() => { handleStatusChange(selectedKycUser.id, 'accepted'); setShowKycModal(false); }}>
                    Approve Employer
                </Button>
              </>
          )}
        </Modal.Footer>
      </Modal>

    </Container>
  );
};

export default AdminDashboard;
