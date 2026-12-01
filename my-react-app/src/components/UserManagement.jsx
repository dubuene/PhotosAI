import { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy, setDoc, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../firebase';
import '../styles/UserManagement.css';

export function UserManagement() {
  const [users, setUsers] = useState([]);
  const [adminUsers, setAdminUsers] = useState(new Map()); // Map of uid -> email
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [updateError, setUpdateError] = useState(null);

  useEffect(() => {
    setLoading(true);

    // Get all users from users collection (by uid)
    const unsubscribeUsers = onSnapshot(
      query(collection(db, 'users'), orderBy('createdAt', 'desc')),
      (snapshot) => {
        const userList = snapshot.docs.map(doc => ({
          uid: doc.id,
          email: doc.data().email
        }));
        setUsers(userList);
        setLoading(false);
      }
    );

    // Get all admin users (by uid)
    const unsubscribeAdmins = onSnapshot(
      collection(db, 'admins'),
      (snapshot) => {
        const adminMap = new Map();
        snapshot.docs.forEach((doc) => {
          adminMap.set(doc.id, doc.data().email || doc.id);
        });
        setAdminUsers(adminMap);
      }
    );

    return () => {
      unsubscribeUsers();
      unsubscribeAdmins();
    };
  }, []);

  const handlePromoteToAdmin = async (uid, email) => {
    if (!window.confirm(`Make ${email} an admin?`)) return;

    setUpdating(true);
    setUpdateError(null);
    try {
      // Add to admins collection using uid as doc ID
      await setDoc(doc(db, 'admins', uid), {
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

  const handleDemoteToMember = async (uid, email) => {
    if (!window.confirm(`Remove admin access from ${email}?`)) return;

    setUpdating(true);
    setUpdateError(null);
    try {
      // Remove from admins collection
      await deleteDoc(doc(db, 'admins', uid));
    } catch (err) {
      setUpdateError(`Error demoting user: ${err.message}`);
    } finally {
      setUpdating(false);
    }
  };

  const isUserAdmin = (uid) => {
    return adminUsers.has(uid);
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
              {users.map((user) => {
                const admin = isUserAdmin(user.uid);
                return (
                  <tr key={user.uid} className={admin ? 'admin-row' : ''}>
                    <td className="email-cell">{user.email}</td>
                    <td className="role-cell">
                      <span className={`role-badge ${admin ? 'admin' : 'member'}`}>
                        {admin ? '👑 Admin' : '👤 Member'}
                      </span>
                    </td>
                    <td className="actions-cell">
                      {admin ? (
                        <button
                          onClick={() => handleDemoteToMember(user.uid, user.email)}
                          disabled={updating}
                          className="btn-demote"
                        >
                          Demote to Member
                        </button>
                      ) : (
                        <button
                          onClick={() => handlePromoteToAdmin(user.uid, user.email)}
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
          <strong>Members:</strong> {Math.max(0, users.length - adminUsers.size)}
        </p>
      </div>
    </div>
  );
}
