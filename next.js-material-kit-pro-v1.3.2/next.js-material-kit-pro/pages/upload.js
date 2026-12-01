import React, { useState } from "react";
import { Container, Card, CardContent, Box, Button, TextField, Select, MenuItem, FormControl, InputLabel, Alert, CircularProgress, Typography } from "@mui/material";
import { collection, addDoc } from "firebase/firestore";
import { db } from "../lib/firebase";
import Header from "components/Header/Header.js";
import HeaderLinks from "components/Header/HeaderLinks.js";
import Footer from "components/Footer/Footer.js";

export default function Upload() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Personal Digital");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        setLoading(true);
        setError(null);

        const imageData = event.target.result;

        await addDoc(collection(db, "photos"), {
          title: title.trim() || file.name,
          description: description.trim(),
          category: category,
          imageData: imageData,
          uploadedBy: "user@example.com",
          uploadedAt: new Date().toISOString(),
          flagged: false,
        });

        setSuccess(true);
        setTitle("");
        setDescription("");
        setCategory("Personal Digital");

        setTimeout(() => setSuccess(false), 3000);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    reader.readAsDataURL(file);
  };

  return (
    <>
      <Header
        brand="PhotosAI"
        rightLinks={<HeaderLinks />}
        fixed
        color="white"
      />
      <Box component="section" pt={6} pb={6} sx={{ backgroundColor: "#f4f3ef", minHeight: "80vh" }}>
        <Container maxWidth="sm">
          <Box mb={4}>
            <Typography variant="h3" component="h1" sx={{ fontWeight: 700, mb: 1 }}>
              📤 Upload Photo
            </Typography>
            <Typography variant="body1" color="textSecondary">
              Share your best moments with the community
            </Typography>
          </Box>

          <Card>
            <CardContent>
              {success && (
                <Alert severity="success" sx={{ mb: 2 }}>
                  Photo uploaded successfully!
                </Alert>
              )}

              {error && (
                <Alert severity="error" sx={{ mb: 2 }}>
                  {error}
                </Alert>
              )}

              <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                <TextField
                  label="Title"
                  placeholder="Enter photo title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  fullWidth
                  disabled={loading}
                />

                <TextField
                  label="Description"
                  placeholder="Enter photo description (optional)"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  multiline
                  rows={4}
                  fullWidth
                  disabled={loading}
                />

                <FormControl fullWidth>
                  <InputLabel>Category</InputLabel>
                  <Select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    label="Category"
                    disabled={loading}
                  >
                    <MenuItem value="Midjourney">🤖 Midjourney</MenuItem>
                    <MenuItem value="Leonardo">🎨 Leonardo</MenuItem>
                    <MenuItem value="Personal Digital">📸 Personal Digital</MenuItem>
                  </Select>
                </FormControl>

                <Button
                  variant="contained"
                  component="label"
                  fullWidth
                  sx={{ py: 2 }}
                  disabled={loading}
                >
                  {loading ? <CircularProgress size={24} /> : "Choose Photo"}
                  <input type="file" accept="image/*" onChange={handleFileChange} hidden />
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Container>
      </Box>
      <Footer />
    </>
  );
}
