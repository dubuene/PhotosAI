import React, { useState, useEffect } from "react";
import { Container, Grid, Card, CardContent, Typography, Box, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Button, Chip } from "@mui/material";
import { collection, query, where, getDocs, onSnapshot, orderBy, limit } from "firebase/firestore";
import { db } from "../lib/firebase";
import Header from "components/Header/Header.js";
import HeaderLinks from "components/Header/HeaderLinks.js";
import Footer from "components/Footer/Footer.js";

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalPhotos: 0,
    activeMembers: 0,
    photosThisMonth: 0,
    flaggedPhotos: 0,
    recentPhotos: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        // Total photos
        const photosSnapshot = await getDocs(collection(db, "photos"));
        const totalPhotos = photosSnapshot.size;

        // Active members
        const usersSnapshot = await getDocs(collection(db, "users"));
        const activeMembers = usersSnapshot.size;

        // Photos this month
        const now = new Date();
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        const monthlyQ = query(
          collection(db, "photos"),
          where("uploadedAt", ">=", monthStart.toISOString())
        );
        const monthlySnapshot = await getDocs(monthlyQ);
        const photosThisMonth = monthlySnapshot.size;

        // Flagged photos
        const flaggedQ = query(collection(db, "photos"), where("flagged", "==", true));
        const flaggedSnapshot = await getDocs(flaggedQ);
        const flaggedPhotos = flaggedSnapshot.size;

        // Recent photos
        const recentQ = query(
          collection(db, "photos"),
          orderBy("uploadedAt", "desc"),
          limit(5)
        );
        const recentSnapshot = await getDocs(recentQ);
        const recentPhotos = recentSnapshot.docs.map(doc => ({
          id: doc.id,
          title: doc.data().title,
          uploadedBy: doc.data().uploadedBy,
          uploadedAt: new Date(doc.data().uploadedAt).toLocaleDateString(),
          category: doc.data().category || "Personal Digital",
        }));

        setStats({
          totalPhotos,
          activeMembers,
          photosThisMonth,
          flaggedPhotos,
          recentPhotos,
        });
      } catch (err) {
        console.error("Error fetching analytics:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();

    const unsubscribe = onSnapshot(collection(db, "photos"), () => {
      fetchAnalytics();
    });

    return unsubscribe;
  }, []);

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
          <Box mb={3}>
            <Typography variant="h3" component="h1" sx={{ fontWeight: 700, mb: 1 }}>
              📊 Gallery Analytics Dashboard
            </Typography>
            <Typography variant="body1" color="textSecondary">
              Real-time insights into your photo gallery
            </Typography>
          </Box>

          {/* KPI Cards */}
          <Grid container spacing={3} mb={4}>
            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent>
                  <Typography color="textSecondary" gutterBottom>
                    Total Photos
                  </Typography>
                  <Typography variant="h4">{stats.totalPhotos}</Typography>
                  <Typography variant="caption" color="textSecondary">
                    {stats.photosThisMonth} this month
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent>
                  <Typography color="textSecondary" gutterBottom>
                    Active Members
                  </Typography>
                  <Typography variant="h4">{stats.activeMembers}</Typography>
                  <Typography variant="caption" color="textSecondary">
                    Registered users
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent>
                  <Typography color="textSecondary" gutterBottom>
                    This Month
                  </Typography>
                  <Typography variant="h4">{stats.photosThisMonth}</Typography>
                  <Typography variant="caption" color="textSecondary">
                    New uploads
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent>
                  <Typography color="textSecondary" gutterBottom>
                    Flagged Photos
                  </Typography>
                  <Typography variant="h4">{stats.flaggedPhotos}</Typography>
                  <Typography variant="caption" color="textSecondary">
                    Pending review
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Recent Uploads Table */}
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                Recent Uploads
              </Typography>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow sx={{ backgroundColor: "#f5f5f5" }}>
                      <TableCell>Title</TableCell>
                      <TableCell>Uploader</TableCell>
                      <TableCell>Date</TableCell>
                      <TableCell>Category</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {stats.recentPhotos.map((photo) => (
                      <TableRow key={photo.id}>
                        <TableCell>{photo.title}</TableCell>
                        <TableCell>{photo.uploadedBy}</TableCell>
                        <TableCell>{photo.uploadedAt}</TableCell>
                        <TableCell>
                          <Chip label={photo.category} size="small" />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Container>
      </Box>
      <Footer />
    </>
  );
}
