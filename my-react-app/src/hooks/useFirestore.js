import { useState } from 'react';
import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  updateDoc,
  query,
  where
} from 'firebase/firestore';
import { db } from '../firebase';

export function useFirestore(collectionName) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const addDocument = async (data) => {
    try {
      setLoading(true);
      setError(null);
      const docRef = await addDoc(collection(db, collectionName), {
        ...data,
        createdAt: new Date()
      });
      return docRef.id;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const getDocuments = async (whereConditions = null) => {
    try {
      setLoading(true);
      setError(null);
      let q = collection(db, collectionName);

      if (whereConditions) {
        q = query(
          collection(db, collectionName),
          where(whereConditions.field, whereConditions.operator, whereConditions.value)
        );
      }

      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateDocument = async (docId, data) => {
    try {
      setLoading(true);
      setError(null);
      await updateDoc(doc(db, collectionName, docId), data);
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deleteDocument = async (docId) => {
    try {
      setLoading(true);
      setError(null);
      await deleteDoc(doc(db, collectionName, docId));
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    addDocument,
    getDocuments,
    updateDocument,
    deleteDocument,
    loading,
    error
  };
}
