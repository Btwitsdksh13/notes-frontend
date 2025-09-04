import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import { Home } from './components/Home';
import { AuthComp } from './auth/AuthCompo';
import { Navbar } from './components/Navbar';
import axios from 'axios';
import { useAlertMessage } from './components/useAlertMessage';
import { DeleteConfirmationModal } from './components/DeleteConfirmationModal';
import { NoteForm } from './components/NoteForm';
import { Modal } from "react-bootstrap"; // ✅ Correct import

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(true);

  const [showAddNoteModal, setShowAddNoteModal] = useState(false);
  const [showAllNotes, setShowAllNotes] = useState(false);
  const [notes, setNotes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const { alertMessage, alertVariant, showAlertMessage } = useAlertMessage();
  const [currentNote, setCurrentNote] = useState(null);
  const [isUpdating, setIsUpdating] = useState(false);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteId, setDeleteId] = useState();

  useEffect(() => {
    const email = sessionStorage.getItem('email');
    if (email) {
      setIsLoggedIn(true);
      setShowAuthModal(false);
    } else {
      setShowAuthModal(true);
    }
  }, []);

  useEffect(() => {
    if (isLoggedIn || showAllNotes) {
      fetchNotes();
    }
  }, [isLoggedIn, showAllNotes]);

  const fetchNotes = async () => {
    try {
      const email = sessionStorage.getItem('email');
      const resultUrl = showAllNotes
        ? 'http://localhost:8080/api/notes/'
        : `http://localhost:8080/api/notes/selectUser/${email}`;

      const response = await axios.get(resultUrl);
      setNotes(response.data);
      setIsLoggedIn(true);
    } catch (error) {
      setError(error);
      showAlertMessage(`There was an error fetching notes: ${error.message}`, 'danger');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLoginSuccess = () => {
    setIsLoggedIn(true);
    setShowAuthModal(false);
    fetchNotes();
  };

  const handleLogout = () => {
    sessionStorage.removeItem('email');
    setIsLoggedIn(false);
    window.location.reload();
  };

  const handleShowAllNotes = () => {
    setShowAllNotes(true);
    setIsLoggedIn(false);
  };

  const handleShowAddNote = (note) => {
    if (isUpdating) {
      setCurrentNote(note);
    } else {
      setCurrentNote(null);
    }
    setShowAddNoteModal(true);
  };

  const handleCloseAddNote = () => {
    setShowAddNoteModal(false);
    setCurrentNote(null);
    setIsUpdating(false);
  };

  const handleAuthCloseModal = () => setShowAuthModal(false);

  const handleAddNote = async (note) => {
    try {
      const email = sessionStorage.getItem('email');
      await axios.post(`http://localhost:8080/api/notes/create/${email}`, note);
      showAlertMessage('Note added successfully', 'success');
      fetchNotes();
    } catch (error) {
      showAlertMessage(`Error adding note: ${error.message}`, 'danger');
    }
  };

  const handleEditNote = (id) => {
    const targetNote = notes.find(note => note.id === id);
    setCurrentNote(targetNote);
    setShowAddNoteModal(true);
    setIsUpdating(true);
  };

  const handleUpdateNote = async (updatedNote) => {
    try {
      await axios.put(`http://localhost:8080/api/notes/update/${currentNote.id}`, updatedNote);
      showAlertMessage('Note updated successfully', 'success');
      fetchNotes();
    } catch (error) {
      showAlertMessage(`Error updating note: ${error.message}`, 'danger');
    }
  };

  const handleSubmitNote = async (note) => {
    try {
      if (isUpdating) {
        await handleUpdateNote(note);
      } else {
        await handleAddNote(note);
      }
      handleCloseAddNote();
    } catch (error) {
      showAlertMessage(`Error submitting note: ${error.message}`, 'danger');
    }
  };

  const handleDeleteNote = async () => {
    try {
      await axios.delete(`http://localhost:8080/api/notes/delete/${deleteId}`);
      setNotes(notes.filter(note => note.id !== deleteId));
      showAlertMessage('Note deleted successfully', 'success');
      setShowDeleteModal(false);
    } catch (error) {
      showAlertMessage(`Error deleting note: ${error.message}`, 'danger');
    }
  };

  const handleShowDeleteModal = (noteId) => {
    setDeleteId(noteId);
    setShowDeleteModal(true);
  };

  const handleCloseDeleteModal = () => {
    setShowDeleteModal(false);
    setDeleteId(null);
  };

  return (
    <Router>
      <Navbar
        handleShowAddNote={handleShowAddNote}
        handleShowSignup={() => setShowAuthModal(true)}
        handleLogout={handleLogout}
        handleShowAllNotes={handleShowAllNotes}
      />

      <Routes>
        <Route
          path="/home"
          element={
            isLoggedIn ? (
              <Home
                notes={notes}
                isLoading={isLoading}
                error={error}
                alertMessage={alertMessage}
                alertVariant={alertVariant}
                onUpdate={handleEditNote}
                onDelete={handleShowDeleteModal}
              />
            ) : (
              <Navigate to="/" />
            )
          }
        />
        <Route path="/" element={<AuthComp onLoginSuccess={handleLoginSuccess} />} />
        <Route path="*" element={<Navigate to="/home" />} />
      </Routes>

      {/* Auth Modal */}
      <Modal show={showAuthModal} onHide={handleAuthCloseModal} centered>
        <Modal.Header closeButton>
          <Modal.Title>{isLoggedIn ? 'Create Account' : 'Log In'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <AuthComp onLoginSuccess={handleLoginSuccess} />
        </Modal.Body>
      </Modal>

      {/* Add / Update Note Modal */}
      <Modal show={showAddNoteModal} onHide={handleCloseAddNote} centered>
        <Modal.Header closeButton>
          <Modal.Title>{isUpdating ? 'Update Note' : 'Add Note'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <NoteForm
            handleClose={handleCloseAddNote}
            handleSubmitNote={handleSubmitNote}
            currentExistingNote={currentNote}
            alertMessage={alertMessage}
            alertVariant={alertVariant}
          />
        </Modal.Body>
      </Modal>

      {/* Delete Confirmation Modal */}
      <DeleteConfirmationModal
        handleDeleteNote={handleDeleteNote}
        show={showDeleteModal}
        handleClose={handleCloseDeleteModal}
      />
    </Router>
  );
}

export default App;
