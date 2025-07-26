import { Box, Typography, Paper, Button, Dialog, DialogTitle, DialogContent, DialogActions, TextField, Snackbar, Alert, Fab } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { useState, useEffect } from 'react';
import '../../styles/PageLayout.css';
import Breadcrumb from '../../components/Breadcrumb';
import ReviewActions from '../../components/ReviewActions';

const getStars = (count) => {
  const full = '★'.repeat(count);
  const empty = '☆'.repeat(5 - count);
  return (
    <span style={{ color: '#fbc02d', fontSize: '1.1em' }}>{full}{empty}</span>
  );
};

const Reviews = () => {
  // State for dialog and form
  const [open, setOpen] = useState(false);
  const [snackbar, setSnackbar] = useState(false);
  const [errorSnackbar, setErrorSnackbar] = useState(false);
  const [form, setForm] = useState({ name: '', rating: '', text: '' });
  const [posting, setPosting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [reviews, setReviews] = useState([]);
  const [editDialog, setEditDialog] = useState(false);
  const [editForm, setEditForm] = useState({ id: null, rating: '', text: '' });
  const [deleteDialog, setDeleteDialog] = useState({ open: false, id: null });
  const [deleteSuccess, setDeleteSuccess] = useState(false);

  // Fetch reviews from backend
  const fetchReviews = async () => {
    try {
      const res = await fetch('/api/reviews');
      if (!res.ok) throw new Error('Failed to fetch reviews');
      const data = await res.json();
      setReviews(data);
    } catch (err) {
      setReviews([]);
    }
  };

  useEffect(() => {
    fetchReviews();
    const interval = setInterval(fetchReviews, 5000); // Poll every 5 seconds
    return () => clearInterval(interval);
  }, []);

  // Only allow opening the add review dialog if logged in
  const handleOpen = () => {
    const userEmail = localStorage.getItem('userEmail');
    if (!userEmail) {
      setErrorMsg('You must be logged in to add a review.');
      setErrorSnackbar(true);
      return;
    }
    setOpen(true);
  };
  const handleClose = () => setOpen(false);

  // Handle form changes
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Handle form submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    setPosting(true);
    const userEmail = localStorage.getItem('userEmail');
    if (!userEmail) {
      setPosting(false);
      setErrorMsg('Please login to review.');
      setErrorSnackbar(true);
      return;
    }
    try {
      const userEmail = localStorage.getItem('userEmail');
      console.log('Submitting review with email:', userEmail);
      const response = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rating: Number(form.rating),
          content: form.text,
          email: userEmail,
        }),
      });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to add review');
      }
      setPosting(false);
      setOpen(false);
      setSnackbar(true);
      setForm({ name: '', rating: '', text: '' });
      fetchReviews(); // Refresh reviews after posting
    } catch (err) {
      setPosting(false);
      setErrorMsg(err.message);
      setErrorSnackbar(true);
    }
  };

  // Edit review handlers
  const userEmail = localStorage.getItem('userEmail');
  const userRole = localStorage.getItem('userRole');
  const isAdmin = userRole === 'admin';

  const handleEditOpen = (review) => {
    setEditForm({ id: review.id, rating: review.rating, text: review.content });
    setEditDialog(true);
  };
  const handleEditClose = () => setEditDialog(false);

  const handleEditChange = (e) => {
    setEditForm({ ...editForm, [e.target.name]: e.target.value });
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`/api/reviews/${editForm.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rating: Number(editForm.rating),
          content: editForm.text,
          email: userEmail,
          role: userRole,
        }),
      });
      if (!response.ok) throw new Error('Failed to update review');
      setEditDialog(false);
      fetchReviews();
    } catch (err) {
      setErrorMsg(err.message);
      setErrorSnackbar(true);
    }
  };

  const handleDeleteRequest = (id) => {
    setDeleteDialog({ open: true, id });
  };
  const handleDeleteCancel = () => {
    setDeleteDialog({ open: false, id: null });
  };
  const handleDeleteConfirm = async () => {
    const id = deleteDialog.id;
    setDeleteDialog({ open: false, id: null });
    try {
      const response = await fetch(`/api/reviews/${id}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: userEmail, role: userRole }),
      });
      if (!response.ok) throw new Error('Failed to delete review');
      setDeleteSuccess(true);
      fetchReviews();
    } catch (err) {
      setErrorMsg(err.message);
      setErrorSnackbar(true);
    }
  };

  // Show error prompt if not logged in and tries to add review
  const isLoggedIn = !!localStorage.getItem('userEmail');

  // Close the dialog if the user logs out while it's open
  useEffect(() => {
    if (!isLoggedIn && open) {
      setOpen(false);
    }
  }, [isLoggedIn, open]);

  return (
    <Box>
      {/* Breadcrumb navigation */}
      <Breadcrumb
        paths={[
          { label: 'Home', to: '/' },
          { label: 'Reviews' }
        ]}
      />

      <Typography variant="h4" component="h1" className="page-title" sx={{ mb: 2 }}>
        Customer Reviews
      </Typography>
      <Typography variant="body1" className="body">
        Hear what our customers are saying about our products and service!
      </Typography>

      {/* Reviews Summary Block */}
      {reviews.length > 0 && (
        <Paper
          elevation={2}
          sx={{
            p: 2,
            mb: 3,
            maxWidth: 400,
            mx: 'auto',
            textAlign: 'center',
            background: '#f9f9f9',
            border: '1.5px solid #bbb',
            borderRadius: 3
          }}
        >
          <Typography variant="h6" sx={{ mb: 1 }}>
            Reviews Summary
          </Typography>
          <Box sx={{ display: 'flex', justifyContent: 'center' }}>
            {getStars(Math.round(reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length))}
          </Box>

          <Typography variant="body2" sx={{ color: '#555' }}>
            {reviews.length} review{reviews.length > 1 ? 's' : ''}
          </Typography>
          <Typography variant="body2" sx={{ color: '#888', mt: 1 }}>
            Average rating: {(reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)} / 5
          </Typography>
          <Typography variant="body2" sx={{ color: '#444', mt: 2 }}>
            {(() => {
              if (reviews.length === 0) return '';
              const avg = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
              if (avg >= 4.5) return 'Customers overwhelmingly love our products and service.';
              if (avg >= 3.5) return 'Most customers are happy with their experience.';
              if (avg >= 2.5) return 'Reviews are mixed, with both positive and negative feedback.';
              return 'Customers have expressed concerns. We are working to improve.';
            })()}
          </Typography>
        </Paper>
      )}

      {/* Reviews list. The Box below centers the column of review cards and sets spacing. */}
      <Box sx={{ mt: 3, display: 'flex', flexDirection: 'column', gap: 3, alignItems: 'center' }}>
        {reviews.map((review, idx) => (
          <Paper key={idx} className="review-card" elevation={0} sx={{ p: 2, border: '1.5px solid #bbb', borderRadius: 3, position: 'relative' }}>
            <div>{getStars(review.rating)}</div>
            <Typography variant="body1" sx={{ mt: 1 }}>
              {review.content}
            </Typography>
            {(isLoggedIn && (isAdmin || review.email === userEmail)) && (
              <div style={{ position: 'absolute', top: 8, right: 8 }}>
                <ReviewActions
                  onEdit={() => handleEditOpen(review)}
                  onDelete={() => handleDeleteRequest(review.id)}
                />
              </div>
            )}
          </Paper>
        ))}
      </Box>

      {/* Add Review Button - circular plus icon, below the comments, centered */}
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4, mb: 4 }}>
        <Fab
          color="primary"
          aria-label="add"
          onClick={handleOpen}
          disabled={!isLoggedIn}
        >
          <AddIcon />
        </Fab>
      </Box>
      {!isLoggedIn && (
        <Alert severity="warning" sx={{ mt: 2, mb: 2, maxWidth: 400, mx: 'auto' }}>
          Please log in to add a review.
        </Alert>
      )}

      {/* Add Review Dialog */}/
      <Dialog open={open} onClose={handleClose}>
        <DialogTitle>Add a Review</DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 350 }}>
            <TextField
              label="Name"
              name="name"
              value={form.name}
              onChange={handleChange}
              required
            />
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography>Rating:</Typography>
              {[1,2,3,4,5].map(star => (
                <span
                  key={star}
                  style={{ cursor: 'pointer', color: star <= form.rating ? '#fbc02d' : '#ccc', fontSize: '1.5em' }}
                  onClick={() => setForm({ ...form, rating: star })}
                >
                  ★
                </span>
              ))}
            </Box>
            <TextField
              label="Review"
              name="text"
              value={form.text}
              onChange={handleChange}
              multiline
              minRows={3}
              required
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={handleClose} disabled={posting}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={posting}>
              {posting ? 'Posting...' : 'Post'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Edit Review Dialog */}
      <Dialog open={editDialog} onClose={handleEditClose}>
        <DialogTitle>Edit Review</DialogTitle>
        <form onSubmit={handleEditSubmit}>
          <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 350 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography>Rating:</Typography>
              {[1,2,3,4,5].map(star => (
                <span
                  key={star}
                  style={{ cursor: 'pointer', color: star <= editForm.rating ? '#fbc02d' : '#ccc', fontSize: '1.5em' }}
                  onClick={() => setEditForm({ ...editForm, rating: star })}
                >
                  ★
                </span>
              ))}
            </Box>
            <TextField
              label="Review"
              name="text"
              value={editForm.text}
              onChange={handleEditChange}
              multiline
              minRows={3}
              required
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={handleEditClose}>Cancel</Button>
            <Button type="submit" variant="contained">Save</Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialog.open} onClose={handleDeleteCancel}>
        <DialogTitle>Delete Review</DialogTitle>
        <DialogContent>Are you sure you want to delete this review?</DialogContent>
        <DialogActions>
          <Button onClick={handleDeleteCancel}>Cancel</Button>
          <Button onClick={handleDeleteConfirm} color="error" variant="contained">Delete</Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar for success message */}
      <Snackbar open={snackbar} autoHideDuration={2500} onClose={() => setSnackbar(false)} anchorOrigin={{ vertical: 'top', horizontal: 'center' }}>
        <Alert severity="success" sx={{ width: '100%' }}>
          Review added successfully!
        </Alert>
      </Snackbar>
      {/* Snackbar for error message */}
      <Snackbar open={errorSnackbar} autoHideDuration={3500} onClose={() => setErrorSnackbar(false)} anchorOrigin={{ vertical: 'top', horizontal: 'center' }}>
        <Alert severity="error" sx={{ width: '100%' }}>
          {errorMsg}
        </Alert>
      </Snackbar>
      {/* Snackbar for delete success */}
      <Snackbar open={deleteSuccess} autoHideDuration={2500} onClose={() => setDeleteSuccess(false)} anchorOrigin={{ vertical: 'top', horizontal: 'center' }}>
        <Alert severity="success" sx={{ width: '100%' }}>
          Review deleted successfully!
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Reviews;
