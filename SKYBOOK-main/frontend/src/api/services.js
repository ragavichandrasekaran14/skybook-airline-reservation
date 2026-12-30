import api from './axiosClient';

export const authApi = {
  register: (payload) => api.post('/auth/register', payload).then((r) => r.data),
  login: (payload) => api.post('/auth/login', payload).then((r) => r.data),
};

export const userApi = {
  getProfile: () => api.get('/users/me').then((r) => r.data),
  updateProfile: (payload) => api.put('/users/me', payload).then((r) => r.data),
  changePassword: (payload) => api.put('/users/me/password', payload).then((r) => r.data),
};

export const flightApi = {
  search: (params) => api.get('/flights', { params }).then((r) => r.data),
  getFilters: () => api.get('/flights/filters').then((r) => r.data),
  getById: (id) => api.get(`/flights/${id}`).then((r) => r.data),
  getSeats: (id, seatClass) =>
    api.get(`/flights/${id}/seats`, { params: seatClass ? { seatClass } : {} }).then((r) => r.data),
};

export const bookingApi = {
  create: (payload) => api.post('/bookings', payload).then((r) => r.data),
  getMyBookings: () => api.get('/bookings/my').then((r) => r.data),
  getById: (id) => api.get(`/bookings/${id}`).then((r) => r.data),
  getByPnr: (pnr) => api.get(`/bookings/pnr/${pnr}`).then((r) => r.data),
};

export const paymentApi = {
  pay: (payload) => api.post('/payments', payload).then((r) => r.data),
  getByBookingId: (bookingId) => api.get(`/payments/booking/${bookingId}`).then((r) => r.data),
};

export const ticketApi = {
  getByBookingId: (bookingId) => api.get(`/tickets/booking/${bookingId}`).then((r) => r.data),
  getByPnr: (pnr) => api.get(`/tickets/pnr/${pnr}`).then((r) => r.data),
};

export const cancellationApi = {
  cancel: (payload) => api.post('/cancellations', payload).then((r) => r.data),
  getByBookingId: (bookingId) => api.get(`/cancellations/booking/${bookingId}`).then((r) => r.data),
};

export const adminApi = {
  getDashboard: () => api.get('/admin/dashboard').then((r) => r.data),
  getFlights: () => api.get('/admin/flights').then((r) => r.data),
  createFlight: (payload) => api.post('/admin/flights', payload).then((r) => r.data),
  updateFlight: (id, payload) => api.put(`/admin/flights/${id}`, payload).then((r) => r.data),
  deleteFlight: (id) => api.delete(`/admin/flights/${id}`).then((r) => r.data),
  getUsers: () => api.get('/admin/users').then((r) => r.data),
  updateUser: (id, payload) => api.patch(`/admin/users/${id}`, payload).then((r) => r.data),
  getBookings: () => api.get('/admin/bookings').then((r) => r.data),
};
