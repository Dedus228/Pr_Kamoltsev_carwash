import axios from 'axios';

const apiClient = axios.create({
  baseURL: 'http://localhost:3000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

export default {
  getClients() {
    return apiClient.get('/client');
  },
  createClient(data) {
    return apiClient.post('/client', {
      surname: data.surname,
      name: data.name,
      middle_name: data.middle_name || null,
      phone: data.phone || null,
      admin_id: data.admin_id || null,
      discount_id: data.discount_id || null,
    });
  },
  deleteClient(id) {
    return apiClient.delete(`/client/${id}`);
  },
  getCleaners() {
    return apiClient.get('/cleaner');
  },
  createCleaner(data) {
    return apiClient.post('/cleaner', {
      surname: data.surname,
      name: data.name,
      middle_name: data.middle_name || null,
      admin_id: data.admin_id || null,
      box_number: data.box_number || null,
    });
  },
  updateCleanerBox(data) {
    return apiClient.put('/cleaner', data);
  },
  deleteCleaner(id) {
    return apiClient.delete(`/cleaner/${id}`);
  },
  getOrders() {
    return apiClient.get('/orders');
  },
  createOrder(data) {
    return apiClient.post('/orders', {
      client_id: data.client_id,
      cleaner_id: data.cleaner_id || null,
      box_number: data.box_number || null,
      start_time: data.start_time,
      end_time: data.end_time,
    });
  },
  deleteOrder(id) {
    return apiClient.delete(`/orders/${id}`);
  },
  getPriceList() {
    return apiClient.get('/price_list');
  },
  deleteService(id) {
    return apiClient.delete(`/service/${id}`);
  },
  getService() {
    return apiClient.get('/service');
  },
  getDiscounts() {
    return apiClient.get('/discount');
  },
  getOneDiscount(id) {
    return apiClient.get(`/discount/${id}`);
  },
  updateClient(data) {
  console.log('Отправляемые данные для обновления:', data);
  return apiClient.put(`/client/${data.client_id}`, {
    surname: data.surname,
    name: data.name,
    middle_name: data.middle_name || null,
    phone: data.phone || null,
    admin_id: data.admin_id || null,
    discount_id: data.discount_id || null,
  });
}
};