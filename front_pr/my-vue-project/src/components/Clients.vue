
<template>
  <div class="carwash-app">
    <div class="header">
      <div class="container-fluid">
        <div class="row align-items-center">
          <div class="col-2"></div>
          <div class="col-8 text-center">
            <h3 class="mb-0">CarWash</h3>
          </div>
        </div>
      </div>
    </div>
    <div class="container-fluid">
      <div class="row">
        <div class="col-2 p-0">
          <div class="sidebar">
            <div 
              class="sidebar-item" 
              :class="{ active: activeMenuItem === 'schedule' }"
              @click="setActiveMenuItem('schedule')"
            >
              Календарь-расписание
            </div>
            <div 
              class="sidebar-item"
              :class="{ active: activeMenuItem === 'clients' }"
              @click="setActiveMenuItem('clients')"
            >
              Клиентская база
            </div>
          </div>
        </div>
        <div class="col-10 p-4">
          <h2 class="kk">Клиентская база</h2>
          <div class="control-panel">
            <div class="row align-items-center">
          <div class="client-stats mb-3">
            <div class="d-flex align-items-center gap-2">
              <span class="clients-count">Всего клиентов: {{ clients.length }}</span>
              <button class="btn btn-purple" @click="showCreateClientModal">Добавить клиента</button>
            </div>
            <input type="text" class="form-control w-25 search-input" v-model="searchQuery" placeholder="Поиск..." @input="filterClients">
          </div>
            </div>
          </div>
          <table class="table">
            <thead>
              <tr>
                <th>Клиент</th>
                <th>Количество посещений</th>
                <th>Процент скидки</th>
                <th>Номер телефона</th>
                <th>Действия</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="client in filteredClients" :key="client.client_id">
                <td>{{ client.surname }} {{ client.name }} {{ client.middle_name || '' }}</td>
                <td>{{ getVisitCount(client.client_id) }}</td>
                <td>{{ getOneDiscount(client.client_id) || '-' }}</td>
                <td>{{ client.phone || '-' }}</td>
                <td>
                  <button class="btn btn-warning btn-sm mr-2" @click="editClient(client)">Редактировать</button>
                  <button class="btn btn-danger btn-sm" @click="deleteClient(client.client_id)">Удалить</button>
                </td>
              </tr>
            </tbody>
          </table>

          <div v-if="showClientModal" class="modal" >
            <div class="modal-content">
              <h4>{{ isEditing ? 'Редактировать клиента' : 'Добавить клиента' }}</h4>
              <form @submit.prevent="isEditing ? updateClient() : createClient()">
                <div class="mb-3">
                  <label>Фамилия</label>
                  <input v-model="editedClient.surname" class="form-control" required />
                </div>
                <div class="mb-3">
                  <label>Имя</label>
                  <input v-model="editedClient.name" class="form-control" required />
                </div>
                <div class="mb-3">
                  <label>Отчество</label>
                  <input v-model="editedClient.middle_name" class="form-control" />
                </div>
                <div class="mb-3">
                  <label>Телефон</label>
                  <input v-model="editedClient.phone" class="form-control" />
                </div>
                <button type="submit" class="btn btn-purple">{{ isEditing ? 'Сохранить' : 'Создать' }}</button>
                <button type="button" class="btn btn-secondary" @click="closeModal">Отмена</button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import api from '@/api/api';

export default {
  name: 'ClientList',
  data() {
    return {
      activeMenuItem: 'clients',
      clients: [],
      orders: [],
      discounts: [],
      showClientModal: false,
      isEditing: false,
      editedClient: {
        client_id: null,
        surname: '',
        name: '',
        middle_name: '',
        phone: '',
      },
      searchQuery: '',
    };
  },
  computed: {
    filteredClients() {
      return this.clients.filter(client =>
        `${client.surname} ${client.name} ${client.middle_name || ''}`
          .toLowerCase()
          .includes(this.searchQuery.toLowerCase())
      );
    },
  },
  methods: {
    async fetchClients() {
      try {
        const response = await api.getClients();
        this.clients = response.data;
      } catch (error) {
        console.error('Ошибка при получении клиентов:', error);
      }
    },
    async fetchOrders() {
      try {
        const response = await api.getOrders();
        this.orders = response.data;
      } catch (error) {
        console.error('Ошибка при получении заказов:', error);
      }
    },
    async fetchDiscounts() {
      try {
        const response = await api.getDiscounts();
        this.discounts = response.data;
      } catch (error) {
        console.error('Ошибка при получении скидок:', error);
      }
    },
    async createClient() {
      console.log('Sending client data:', this.editedClient);
      try {
        await api.createClient(this.editedClient);
        this.showClientModal = false;
        this.editedClient = { client_id: null, surname: '', name: '', middle_name: '', phone: '' };
        this.fetchClients();
      } catch (error) {
        console.error('Ошибка при создании клиента:', error);
      }
    },
    async updateClient() {
      try {
        await api.updateClient(this.editedClient);
        this.showClientModal = false;
        this.isEditing = false;
        this.editedClient = { client_id: null, surname: '', name: '', middle_name: '', phone: '' };
        this.fetchClients();
      } catch (error) {
        console.error('Ошибка при обновлении клиента:', error);
      }
    },
    async deleteClient(id) {
      try {
        await api.deleteClient(id);
        this.fetchClients();
        this.fetchOrders();
      } catch (error) {
        console.error('Ошибка при удалении клиента:', error);
      }
    },
    editClient(client) {
      this.editedClient = { ...client };
      this.isEditing = true;
      this.showClientModal = true;
    },
    closeModal() {
      this.showClientModal = false;
      this.isEditing = false;
      this.editedClient = { client_id: null, surname: '', name: '', middle_name: '', phone: '' };
    },
    showCreateClientModal() {
      this.editedClient = { client_id: null, surname: '', name: '', middle_name: '', phone: '' };
      this.isEditing = false;
      this.showClientModal = true;
    },
    getVisitCount(client_id) {
      return this.orders.filter(order => order.client_id === client_id).length;
    },
   getOneDiscount(client_id) {
      const visitCount = this.getVisitCount(client_id);
      if (visitCount <= 5) return '0%';
      if (visitCount <= 10) return '5%';
      if (visitCount <= 15) return '10%';
      return '15%';
    },
    setActiveMenuItem(item) {
      console.log('Clicked menu item:', item);
      this.activeMenuItem = item;
      if (item === 'schedule') {
        this.$router.push('/calendar');
      } else if (item === 'clients') {
        this.$router.push('/clients');
      }
    },
  },
  mounted() {
    this.fetchClients();
    this.fetchOrders();
    this.fetchDiscounts();
  },
};
</script>

<style scoped>
.carwash-app {
  background: linear-gradient(135deg, #8B5CF6 0%, #A855F7 100%);
  min-height: 100vh;
  font-family: Arial, sans-serif;
}

.header {
  background: linear-gradient(135deg, #2b0091 0%, #A855F7 100%);
  color: white;
  padding: 15px 0;
}

.sidebar {
  background: linear-gradient(135deg, #005a8f 0%, #A855F7 100%);
  color: white;
  min-height: calc(100vh - 70px);
  padding: 20px 0;
}

.sidebar-item {
  padding: 10px 20px;
  margin: 5px 0;
  cursor: pointer;
  border-radius: 5px;
  transition: background-color 0.3s;
}

.sidebar-item:hover {
  background-color: rgba(255, 255, 255, 0.1);
}

.sidebar-item.active {
  background-color: rgba(255, 255, 255, 0.2);
}

.client-stats .search-input {
  position: absolute;
  left: 87%; /* Или другое значение */
  width: 25%;
  transform: translateX(-50%);
}

.btn-purple {
  background: linear-gradient(135deg, #8B5CF6 0%, #A855F7 100%);
  border: none;
  color: white;
  border-radius: 6px;
  padding: 6px 16px;
  font-weight: 500;
  margin-right: 10px;
}

.btn-purple:hover {
  background: linear-gradient(135deg, #7C3AED 0%, #9333EA 100%);
  color: white;
  margin-right: 10px;
}

.btn-warning {
  background-color: #ffc107;
  border: none;
  color: white;
  border-radius: 6px;
  padding: 5px 16px;
  font-weight: 500;
}

.btn-warning:hover {
  background-color: #e0a800;
  color: white;
}

.modal {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.kk {
  color: white;
}

.modal-content {
  background: white;
  padding: 20px;
  border-radius: 8px;
  width: 400px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.client-stats {
  display: flex;
  align-items: center;
  color: #333;
  justify-content: space-between;
  margin-top: 15px;
}

.client-stats input {
  max-width: 200px;
}

.clients-count {
  font-size: 20px;
  font-weight: bold;
  margin-right: 10px;
}

.control-panel {
  background: white;
  padding: 8px;
  margin-bottom: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.mr-2 {
  margin-right: 0.5rem;
}

</style>