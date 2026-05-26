import "../App.css";
import { useNavigate } from "react-router-dom";
import { useEffect, useState, useRef } from "react";
import {
  getSubscriptions,
  createSubscription,
  updateSubscription,
  deleteSubscription,
} from "../services/subscriptionService";

import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  Container,
  Card,
  CardContent,
  TextField,
  MenuItem,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from "@mui/material";

function Dashboard() {
  const navigate = useNavigate();

  const [subscriptions, setSubscriptions] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);

  const formRef = useRef(null);
  const tableRef = useRef(null);

  const [formData, setFormData] = useState({
    plan_name: "",
    start_date: "",
    end_date: "",
    monthly_cost: "",
    status: "Active",
  });

  const [openDialog, setOpenDialog] = useState(false);
  const [selectedId, setSelectedId] = useState(null);

  // FETCH
  const fetchSubscriptions = async () => {
    try {
      const response = await getSubscriptions();
      const subs = Array.isArray(response.data) ? response.data : [];
      setSubscriptions(subs);
    } catch (error) {
      console.error("Fetch subscriptions error:", error);
      setSubscriptions([]);
    }
  };

  useEffect(() => {
    fetchSubscriptions();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // SUBMIT
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload = {
        plan_name: formData.plan_name,
        start_date: formData.start_date,
        end_date: formData.end_date,
        monthly_cost: formData.monthly_cost,
        status: formData.status,
      };

      if (isEditing) {
        await updateSubscription(editId, payload);
        toast.success("Subscription updated successfully");
      } else {
        await createSubscription(payload);
        toast.success("Subscription added successfully");
      }

      await fetchSubscriptions();

      tableRef.current?.scrollIntoView({ behavior: "smooth" });

      handleCancelEdit();

    } catch (error) {
      console.error("Submit error:", error);
      toast.error("Error adding/updating subscription");
    } finally {
      setLoading(false);
    }
  };

  // EDIT
  const handleEdit = (sub) => {
    setFormData({
      plan_name: sub.name,
      start_date: sub.startDate?.split("T")[0],
      end_date: sub.endDate?.split("T")[0],
      monthly_cost: sub.price,
      status: sub.status,
    });

    setEditId(sub._id);
    setIsEditing(true);

    formRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditId(null);
    setFormData({
      plan_name: "",
      start_date: "",
      end_date: "",
      monthly_cost: "",
      status: "Active",
    });
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  // DELETE
  const handleDeleteClick = (id) => {
    setSelectedId(id);
    setOpenDialog(true);
  };

  const confirmDelete = async () => {
    try {
      await deleteSubscription(selectedId);
      toast.success("Deleted successfully");

      setSubscriptions(subscriptions.filter(sub => sub._id !== selectedId));

      setOpenDialog(false);
      setSelectedId(null);
    } catch {
      toast.error("Delete failed");
    }
  };

  const calculateRemainingDays = (endDate) => {
    const diff = new Date(endDate) - new Date();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  };

  return (
    <>
      <AppBar position="static">
        <Toolbar>
          <Typography sx={{ flexGrow: 1 }}>
            Subscription Management System
          </Typography>
          <Button color="inherit" onClick={handleLogout}>Logout</Button>
        </Toolbar>
      </AppBar>

      <Container sx={{ mt: 4 }}>

        {/* FORM */}
        <Card sx={{ mb: 4 }} ref={formRef}>
          <CardContent>
            <Typography variant="h6">
              {isEditing ? "Edit Subscription" : "Add Subscription"}
            </Typography>

            <Box component="form" onSubmit={handleSubmit}>
              <Grid container spacing={2} mt={1}>

                <Grid item xs={12} md={4}>
                  <TextField fullWidth label="Plan Name"
                    name="plan_name"
                    value={formData.plan_name}
                    onChange={handleChange} required />
                </Grid>

                <Grid item xs={12} md={4}>
                  <TextField fullWidth type="date"
                    name="start_date"
                    value={formData.start_date}
                    onChange={handleChange}
                    InputLabelProps={{ shrink: true }} required />
                </Grid>

                <Grid item xs={12} md={4}>
                  <TextField fullWidth type="date"
                    name="end_date"
                    value={formData.end_date}
                    onChange={handleChange}
                    InputLabelProps={{ shrink: true }} required />
                </Grid>

                <Grid item xs={12} md={4}>
                  <TextField fullWidth type="number"
                    label="Cost"
                    name="monthly_cost"
                    value={formData.monthly_cost}
                    onChange={handleChange} required />
                </Grid>

                <Grid item xs={12} md={4}>
                  <TextField select fullWidth
                    name="status"
                    value={formData.status}
                    onChange={handleChange}>
                    <MenuItem value="Active">Active</MenuItem>
                    <MenuItem value="Cancelled">Cancelled</MenuItem>
                  </TextField>
                </Grid>

                <Grid item xs={12}>
                  <Button type="submit" variant="contained">
                    {isEditing ? "Update" : "Add"}
                  </Button>
                </Grid>

              </Grid>
            </Box>
          </CardContent>
        </Card>
            
        {/*Cards*/}
        <Grid container spacing={2} sx={{ mb: 3 }}>

          <Grid item xs={12} md={3}>
            <Card>
              <CardContent>
                <Typography variant="h6">Total</Typography>
                <Typography variant="h4">{subscriptions.length}</Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={3}>
            <Card>
              <CardContent>
                <Typography variant="h6">Active</Typography>
                <Typography variant="h4">
                  {subscriptions.filter(sub => new Date(sub.endDate) > new Date()).length}
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={3}>
            <Card>
              <CardContent>
                <Typography variant="h6">Expired</Typography>
                <Typography variant="h4">
                  {subscriptions.filter(sub => new Date(sub.endDate) <= new Date()).length}
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={3}>
            <Card>
              <CardContent>
                <Typography variant="h6">Revenue</Typography>
                <Typography variant="h4">
                  ₹ {subscriptions.reduce((sum, sub) => sum + Number(sub.price || 0), 0)}
                </Typography>
              </CardContent>
            </Card>
          </Grid>

        </Grid>

        {/* TABLE */}
        <TableContainer component={Paper} ref={tableRef}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Plan</TableCell>
                <TableCell>Start</TableCell>
                <TableCell>End</TableCell>
                <TableCell>Cost</TableCell>
                <TableCell>Remaining</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {subscriptions.map(sub => {
                const days = calculateRemainingDays(sub.endDate);

                return (
                  <TableRow key={sub._id}>
                    <TableCell>{sub.name}</TableCell>
                    <TableCell>{new Date(sub.startDate).toLocaleDateString()}</TableCell>
                    <TableCell>{new Date(sub.endDate).toLocaleDateString()}</TableCell>
                    <TableCell>₹ {sub.price}</TableCell>
                    <TableCell>{days}</TableCell>

                    <TableCell>
                      <Chip
                        label={days < 0 ? "Expired" : sub.status}
                        color={days < 0 ? "error" : "success"}
                      />
                    </TableCell>

                    <TableCell>
                      <Button onClick={() => handleEdit(sub)}>Edit</Button>
                      <Button color="error" onClick={() => handleDeleteClick(sub._id)}>Delete</Button>
                    </TableCell>

                  </TableRow>
                );
              })}
            </TableBody>

          </Table>
        </TableContainer>

        <Dialog open={openDialog}>
          <DialogTitle>Delete?</DialogTitle>
          <DialogActions>
            <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
            <Button onClick={confirmDelete}>Delete</Button>
          </DialogActions>
        </Dialog>

      </Container>

      <ToastContainer />
    </>
  );
}

export default Dashboard;