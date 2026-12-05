import { doc, setDoc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';

export async function trackUser(user) {
  if (!user || !user.email) return;

  try {
    const userRef = doc(db, 'users', user.uid);
    const userSnap = await getDoc(userRef);

    // Only update if user doesn't exist or update last login
    if (!userSnap.exists()) {
      // New user
      await setDoc(userRef, {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName || '',
        photoURL: user.photoURL || '',
        authProvider: user.providerData?.[0]?.providerId || 'email',
        createdAt: new Date().toISOString(),
        lastLogin: new Date().toISOString(),
        role: 'member' // Default role
      });
    } else {
      // Existing user - update last login
      await setDoc(userRef, {
        lastLogin: new Date().toISOString()
      }, { merge: true });
    }
  } catch (err) {
    console.error('Error tracking user:', err);
  }
}
