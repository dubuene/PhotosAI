import React, { useState, useEffect } from "react";
import { Container, Grid, Card, CardMedia, CardContent, Typography, Box, Dialog, DialogContent, Button } from "@mui/material";
import { collection, query, where, getDocs, onSnapshot } from "firebase/firestore";
import { db } from "../lib/firebase";
import Header from "components/Header/Header.js";
import HeaderLinks from "components/Header/HeaderLinks.js";
import Footer from "components/Footer/Footer.js";

export default function Gallery() {
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);

  useEffect(() => {
    setLoading(true);
    const q = query(collection(db, "photos"), where("flagged", "!=", true));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setPhotos(docs);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const handlePhotoClick = (photo) => {
    setSelectedPhoto(photo);
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedPhoto(null);
  };

  return (
    <>
      <Header
        brand="PhotosAI"
        rightLinks={<HeaderLinks />}
        fixed
        color="white"
      />
      <Box component="section" pt={6} pb={6} sx={{ backgroundColor: "#f4f3ef" }}>
        <Container maxWidth="lg">
          <Box mb={4}>
            <Typography variant="h3" component="h1" sx={{ fontWeight: 700, mb: 1 }}>
              📸 Photo Gallery
            </Typography>
            <Typography variant="body1" color="textSecondary">
              Browse all photos from your community
            </Typography>
          </Box>

          {loading ? (
            <Typography>Loading photos...</Typography>
          ) : photos.length === 0 ? (
            <Card>
              <CardContent sx={{ textAlign: "center", py: 4 }}>
                <Typography>No photos yet. Be the first to upload!</Typography>
              </CardContent>
            </Card>
          ) : (
            <Grid container spacing={3}>
              {photos.map((photo) => (
                <Grid item xs={12} sm={6} md={4} lg={3} key={photo.id}>
                  <Card
                    sx={{
                      cursor: "pointer",
                      transition: "transform 0.3s, box-shadow 0.3s",
                      "&:hover": {
                        transform: "translateY(-5px)",
                        boxShadow: 6,
                      },
                    }}
                    onClick={() => handlePhotoClick(photo)}
                  >
                    <CardMedia
                      component="img"
                      height="250"
                      image={photo.imageData}
                      alt={photo.title}
                      sx={{ objectFit: "cover" }}
                    />
                    <CardContent>
                      <Typography variant="h6" component="div" sx={{ mb: 1 }}>
                        {photo.title}
                      </Typography>
                      <Typography variant="caption" color="textSecondary" display="block" sx={{ mb: 1 }}>
                        By {photo.uploadedBy}
                      </Typography>
                      <Typography variant="caption" color="primary">
                        {photo.category || "Personal Digital"}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}
        </Container>
      </Box>

      {/* Photo Detail Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        {selectedPhoto && (
          <DialogContent sx={{ p: 0 }}>
            <Box component="img" src={selectedPhoto.imageData} sx={{ width: "100%", display: "block" }} />
            <Box sx={{ p: 3 }}>
              <Typography variant="h5" sx={{ mb: 1 }}>
                {selectedPhoto.title}
              </Typography>
              <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
                {selectedPhoto.description}
              </Typography>
              <Typography variant="caption" display="block" sx={{ mb: 1 }}>
                <strong>Category:</strong> {selectedPhoto.category || "Personal Digital"}
              </Typography>
              <Typography variant="caption" display="block" sx={{ mb: 1 }}>
                <strong>Uploaded by:</strong> {selectedPhoto.uploadedBy}
              </Typography>
              <Typography variant="caption" display="block">
                <strong>Date:</strong> {new Date(selectedPhoto.uploadedAt).toLocaleDateString()}
              </Typography>
              <Button onClick={handleCloseDialog} fullWidth sx={{ mt: 3 }}>
                Close
              </Button>
            </Box>
          </DialogContent>
        )}
      </Dialog>

      <Footer />
    </>
  );
}
