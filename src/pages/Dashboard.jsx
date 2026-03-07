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

  // Fetch subscriptions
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

      tableRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });

      handleCancelEdit();

    } catch (error) {
      console.error("Submit error:", error);
      toast.error("Error adding/updating subscription");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (sub) => {

    setFormData({
      plan_name: sub.plan_name,
      start_date: sub.start_date,
      end_date: sub.end_date,
      monthly_cost: sub.monthly_cost,
      status: sub.status,
    });

    setEditId(sub.subscription_id);
    setIsEditing(true);

    formRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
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

  const handleDeleteClick = (id) => {
    setSelectedId(id);
    setOpenDialog(true);
  };

  const confirmDelete = async () => {
    try {
      await deleteSubscription(selectedId);
      toast.success("Subscription deleted successfully");

      setSubscriptions(
        subscriptions.filter(sub => sub.subscription_id !== selectedId)
      );

      setOpenDialog(false);
      setSelectedId(null);

    } catch (error) {
      toast.error("Error deleting subscription");
    }
  };

  const calculateRemainingDays = (endDate) => {
    const diff = new Date(endDate) - new Date();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  };

  const totalSubscriptions = subscriptions.length;
  const activeSubscriptions = subscriptions.filter(
    sub => calculateRemainingDays(sub.end_date) > 0
  ).length;

  const expiredSubscriptions = subscriptions.filter(
    sub => calculateRemainingDays(sub.end_date) <= 0
  ).length;

  const totalRevenue = subscriptions.reduce(
    (sum, sub) => sum + parseFloat(sub.monthly_cost || 0), 0
  );

  return (
    <>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            Subscription Management System
          </Typography>
          <Button color="inherit" onClick={handleLogout}>
            Logout
          </Button>
        </Toolbar>
      </AppBar>

      <Container sx={{ mt: 4, pb: 6 }}>

        {/* FORM */}
        <Card sx={{ mb: 4 }} ref={formRef}>
          <CardContent>

            <Typography variant="h6" gutterBottom>
              {isEditing ? "Edit Subscription" : "Add New Subscription"}
            </Typography>

            <Box component="form" onSubmit={handleSubmit} sx={{ mt: 2 }}>

              <Grid container spacing={2}>

                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                  <TextField
                    fullWidth
                    label="Plan Name"
                    name="plan_name"
                    value={formData.plan_name}
                    onChange={handleChange}
                    required
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                  <TextField
                    fullWidth
                    label="Start Date"
                    name="start_date"
                    type="date"
                    value={formData.start_date}
                    onChange={handleChange}
                    InputLabelProps={{ shrink: true }}
                    required
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                  <TextField
                    fullWidth
                    label="End Date"
                    name="end_date"
                    type="date"
                    value={formData.end_date}
                    onChange={handleChange}
                    InputLabelProps={{ shrink: true }}
                    required
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                  <TextField
                    fullWidth
                    label="Monthly Cost"
                    name="monthly_cost"
                    type="number"
                    value={formData.monthly_cost}
                    onChange={handleChange}
                    required
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                  <TextField
                    fullWidth
                    select
                    label="Status"
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                  >
                    <MenuItem value="Active">Active</MenuItem>
                    <MenuItem value="Cancelled">Cancelled</MenuItem>
                  </TextField>
                </Grid>

                <Grid size={{ xs: 12 }}>
                  <Button
                    type="submit"
                    variant="contained"
                    sx={{ mr: 2 }}
                    disabled={loading}
                  >
                    {isEditing ? "Update Subscription" : "Add Subscription"}
                  </Button>

                  {isEditing && (
                    <Button
                      variant="outlined"
                      color="secondary"
                      onClick={handleCancelEdit}
                    >
                      Cancel
                    </Button>
                  )}
                </Grid>

              </Grid>
            </Box>
          </CardContent>
        </Card>

        {/* TABLE */}
        <TableContainer component={Paper} sx={{ mb: 4 }} ref={tableRef}>
          <Table>

            <TableHead>
              <TableRow>
                <TableCell>User Id</TableCell>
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

                const remainingDays = calculateRemainingDays(sub.end_date);

                return (
                  <TableRow key={sub.subscription_id}>

                    <TableCell>{sub.user_id}</TableCell>
                    <TableCell>{sub.plan_name}</TableCell>
                    <TableCell>{new Date(sub.start_date).toLocaleDateString()}</TableCell>
                    <TableCell>{new Date(sub.end_date).toLocaleDateString()}</TableCell>
                    <TableCell>₹ {parseFloat(sub.monthly_cost).toFixed(2)}</TableCell>
                    <TableCell>{remainingDays}</TableCell>

                    <TableCell>
                      <Chip
                        label={remainingDays < 0 ? "Expired" : sub.status}
                        color={
                          remainingDays < 0
                            ? "error"
                            : sub.status === "Active"
                            ? "success"
                            : "warning"
                        }
                      />
                    </TableCell>

                    <TableCell>
                      <Button
                        variant="outlined"
                        size="small"
                        sx={{ mr: 1 }}
                        onClick={() => handleEdit(sub)}
                      >
                        Edit
                      </Button>

                      <Button
                        variant="contained"
                        color="error"
                        size="small"
                        onClick={() => handleDeleteClick(sub.subscription_id)}
                      >
                        Delete
                      </Button>
                    </TableCell>

                  </TableRow>
                );
              })}

            </TableBody>
          </Table>
        </TableContainer>

        {/* DELETE DIALOG */}

        <Dialog open={openDialog} onClose={() => setOpenDialog(false)}>

          <DialogTitle>Confirm Delete</DialogTitle>

          <DialogContent>
            Are you sure you want to delete this subscription?
          </DialogContent>

          <DialogActions>

            <Button onClick={() => setOpenDialog(false)}>
              Cancel
            </Button>

            <Button color="error" onClick={confirmDelete}>
              Delete
            </Button>

          </DialogActions>
        </Dialog>

      </Container>

      <ToastContainer />

    </>
  );
}

export default Dashboard;