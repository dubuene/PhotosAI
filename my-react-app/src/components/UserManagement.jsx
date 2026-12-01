import { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy, setDoc, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../firebase';
import '../styles/UserManagement.css';

export function UserManagement() {
  const [users, setUsers] = useState([]);
  const [adminUsers, setAdminUsers] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [updateError, setUpdateError] = useState(null);

  useEffect(() => {
    setLoading(true);

    // Get all users from photos
    const unsubscribePhotos = onSnapshot(
      query(collection(db, 'photos'), orderBy('uploadedAt', 'desc')),
      (snapshot) => {
        const userSet = new Set();
        snapshot.docs.forEach((doc) => {
          if (doc.data().uploadedBy) {
            userSet.add(doc.data().uploadedBy);
          }
        });
        setUsers(Array.from(userSet).sort());
      }
    );

    // Get all admin users
    const unsubscribeAdmins = onSnapshot(
      collection(db, 'admins'),
      (snapshot) => {
        const adminEmails = new Set();
        snapshot.docs.forEach((doc) => {
          // Try to get email from the document data
          const data = doc.data();
          if (data.email) {
            adminEmails.add(data.email);
          }
        });
        setAdminUsers(adminEmails);
        setLoading(false);
      }
    );

    return () => {
      unsubscribePhotos();
      unsubscribeAdmins();
    };
  }, []);

  const handlePromoteToAdmin = async (email) => {
    if (!window.confirm(`Make ${email} an admin?`)) return;

    setUpdating(true);
    setUpdateError(null);
    try {
      // Add to admins collection using email as doc ID
      await setDoc(doc(db, 'admins', email.replace(/[.#[\]]/g, '_')), {
        email: email,
        role: 'admin',
        addedAt: new Date().toISOString()
      });
    } catch (err) {
      setUpdateError(`Error promoting user: ${err.message}`);
    } finally {
      setUpdating(false);
    }
  };

  const handleDemoteToMember = async (email) => {
    if (!window.confirm(`Remove admin access from ${email}?`)) return;

    setUpdating(true);
    setUpdateError(null);
    try {
      // Remove from admins collection
      await deleteDoc(doc(db, 'admins', email.replace(/[.#[\]]/g, '_')));
    } catch (err) {
      setUpdateError(`Error demoting user: ${err.message}`);
    } finally {
      setUpdating(false);
    }
  };

  const isUserAdmin = (email) => {
    return adminUsers.has(email);
  };

  if (loading) {
    return <div className="loading">Loading users...</div>;
  }

  return (
    <div className="user-management">
      <h2>👥 User Management</h2>

      {updateError && (
        <div className="error-message">{updateError}</div>
      )}

      {users.length === 0 ? (
        <div className="empty-state">
          <p>No users yet</p>
        </div>
      ) : (
        <div className="users-table-container">
          <table className="users-table">
            <thead>
              <tr>
                <th>Email</th>
                <th>Current Role</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((email) => {
                const admin = isUserAdmin(email);
                return (
                  <tr key={email} className={admin ? 'admin-row' : ''}>
                    <td className="email-cell">{email}</td>
                    <td className="role-cell">
                      <span className={`role-badge ${admin ? 'admin' : 'member'}`}>
                        {admin ? '👑 Admin' : '👤 Member'}
                      </span>
                    </td>
                    <td className="actions-cell">
                      {admin ? (
                        <button
                          onClick={() => handleDemoteToMember(email)}
                          disabled={updating}
                          className="btn-demote"
                        >
                          Demote to Member
                        </button>
                      ) : (
                        <button
                          onClick={() => handlePromoteToAdmin(email)}
                          disabled={updating}
                          className="btn-promote"
                        >
                          Promote to Admin
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <div className="stats">
        <p>
          <strong>Total Users:</strong> {users.length}
        </p>
        <p>
          <strong>Admins:</strong> {adminUsers.size}
        </p>
        <p>
          <strong>Members:</strong> {users.length - adminUsers.size}
        </p>
      </div>
    </div>
  );
}
