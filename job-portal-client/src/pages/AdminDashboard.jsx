import React, { useContext } from 'react';
import { Container, Table, Button, Badge, Card } from 'react-bootstrap';
import { AppContext } from '../context/AppContext';
import { Navigate } from 'react-router-dom';
import { toast } from 'react-toastify';

const AdminDashboard = () => {
  const { session, users, setUsers } = useContext(AppContext);

  if (!session || session.role !== 'admin') {
    return <Navigate to="/login" replace />;
  }

  const handleStatusChange = (userId, newStatus) => {
    const updatedUsers = users.map(u => 
      u.id === userId ? { ...u, status: newStatus } : u
    );
    setUsers(updatedUsers);
    toast.success(`User ${newStatus} successfully!`);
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
                  <td colSpan="5" className="text-center py-4 text-muted">
                    No users registered yet.
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default AdminDashboard;
