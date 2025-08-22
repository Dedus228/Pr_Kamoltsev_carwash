

<template>
  <div class="carwash-app">
    <!-- Header -->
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
        <!-- Sidebar -->
        <div class="col-2 p-0">
          <div class="sidebar">
            <div class="sidebar-item" :class="{ active: activeMenuItem === 'schedule' }"
              @click="setActiveMenuItem('schedule')">
              Календарь-расписание
            </div>
            <div class="sidebar-item" :class="{ active: activeMenuItem === 'clients' }"
              @click="setActiveMenuItem('clients')">
              Клиентская база
            </div>
          </div>
        </div>

        <!-- Main Content -->
        <div class="col-10 p-4">
          <div class="control-panel">
            <div class="row align-items-center">
              <div class="col-3 d-flex justify-content-start">
                <button class="btn btn-purple" @click="showAssignWorkerModal">
                  Назначить мойщика
                </button>
              </div>
              <div class="col-9 d-flex justify-content-end">
                <div class="d-flex align-items-center gap-2">
                  <button class="nav-btn" @click="previousDay">◄</button>
                  <button class="btn btn-today" @click="goToToday">
                    Сегодня
                  </button>
                  <button class="nav-btn" @click="nextDay">►</button>
                  <input type="date" class="form-control date-input" v-model="selectedDate" style="width: 150px;"
                    @change="fetchOrders">
                </div>
              </div>
            </div>
          </div>

       
          <div class="debug-info" style="background: #f0f0f0; padding: 10px; margin-bottom: 20px; border-radius: 5px;">
            <p><strong>Выбранная дата:</strong> {{ selectedDate }}</p>
            <p><strong>Всего заказов на дату:</strong> {{ orders.length }}</p>
            <div v-if="orders.length > 0">
              <p><strong>Заказы на выбранную дату:</strong></p>
              <ul>
                <li v-for="order in orders" :key="order.order_id">
                  <strong>Заказ #{{ order.order_id }}:</strong><br>
                  - Клиент: {{ order.client_name || 'Не указан' }}<br>
                  - Дата: {{ order.order_date }}<br>
                  - Время: {{ order.start_time }} - {{ order.end_time }}<br>
                  - Место: {{ order.place }} (тип: {{ typeof order.place }})<br>
                  - Бокс: {{ order.box_number }} (тип: {{ typeof order.box_number }})
                </li>
              </ul>
              <p><strong>Места в таблице:</strong></p>
              <ul>
                <li>Место 1 (Бокс 1) - Заказ: {{ getBookingStart('10:00', 1) ? `#${getBookingStart('10:00', 1).order_id} ${getBookingStart('10:00', 1).client_name}` : 'Нет' }}</li>
                <li>Место 2 (Бокс 1) - Заказ: {{ getBookingStart('10:00', 2) ? `#${getBookingStart('10:00', 2).order_id} ${getBookingStart('10:00', 2).client_name}` : 'Нет' }}</li>
                <li>Место 3 (Бокс 2) - Заказ: {{ getBookingStart('10:00', 3) ? `#${getBookingStart('10:00', 3).order_id} ${getBookingStart('10:00', 3).client_name}` : 'Нет' }}</li>
                <li>Место 4 (Бокс 2) - Заказ: {{ getBookingStart('10:00', 4) ? `#${getBookingStart('10:00', 4).order_id} ${getBookingStart('10:00', 4).client_name}` : 'Нет' }}</li>
              </ul>
            </div>
            <div v-else>
              <p><strong>На выбранную дату заказов нет</strong></p>
            </div>
          </div>

         
          <div class="schedule-table">
            <table class="table">
              <thead>
                <tr>
                  <th></th>
                  <th colspan="2">Бокс №1</th>
                  <th colspan="2">Бокс №2</th>
                </tr>
                <tr>
                  <th></th>
                  <th class="place-header" 
                      @mouseenter="showPlaceTooltip(1)"
                      @mouseleave="hidePlaceTooltip(1)">
                    {{ placeDisplayText[1] }}
                  </th>
                  <th class="place-header"
                      @mouseenter="showPlaceTooltip(2)"
                      @mouseleave="hidePlaceTooltip(2)">
                    {{ placeDisplayText[2] }}
                  </th>
                  <th class="place-header"
                      @mouseenter="showPlaceTooltip(3)"
                      @mouseleave="hidePlaceTooltip(3)">
                    {{ placeDisplayText[3] }}
                  </th>
                  <th class="place-header"
                      @mouseenter="showPlaceTooltip(4)"
                      @mouseleave="hidePlaceTooltip(4)">
                    {{ placeDisplayText[4] }}
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="time in timeSlots" :key="time">
                  <td class="time-column">{{ time }}</td>
                  <td v-for="place in 4" :key="place" 
                      @click="showCreateOrderModal(time, place)" 
                      class="slot-cell"
                      :class="{ 'occupied-slot': isSlotOccupied(time, place) }">
                    <div v-if="getBookingStart(time, place)" class="booking" 
                         :style="getBookingStyle(getBookingStart(time, place))">
                      <div class="booking-name">
                        {{ getBookingStart(time, place).client_name }}
                      </div>
                      <div class="booking-car">
                        {{ getBookingStart(time, place).car }}
                      </div>
                      <div class="booking-service">
                        {{ getServiceName(getBookingStart(time, place).service_id) }}
                      </div>
                      <button class="btn btn-danger btn-sm delete-btn" 
                              @click.stop="deleteOrder(getBookingStart(time, place).order_id)">
                        Удалить
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

         
          <div v-if="showModal" class="modal">
            <div class="modal-content">
              <h4>Создать заказ</h4>
              <form @submit.prevent="createOrder">
                <div class="mb-3">
                  <label>Клиент</label>
                  <select v-model="newOrder.client_id" class="form-select" required>
                    <option value="">Выберите клиента</option>
                    <option v-for="client in clients" :key="client.client_id" :value="client.client_id">
                      {{ client.surname }} {{ client.name }}
                    </option>
                  </select>
                </div>
                <div class="mb-3">
                  <label>Место</label>
                  <input 
                    :value="`Место №${newOrder.place}`" 
                    type="text" 
                    class="form-control" 
                    readonly 
                    style="background-color: #f8f9fa;"
                  />
                  <small class="text-muted">Место выбрано автоматически при клике на ячейку</small>
                </div>
                <div class="mb-3">
                  <label>Услуга</label>
                  <select v-model="newOrder.service_id" class="form-select">
                    <option value="">Без услуги</option>
                    <option v-for="service in services" :key="service.service_id" :value="service.service_id">
                      {{ service.service_name || 'Неизвестная услуга' }}
                    </option>
                  </select>
                </div>
                <div class="mb-3">
                  <label>Дата</label>
                  <input v-model="newOrder.order_date" type="date" class="form-control" required />
                </div>
                <div class="mb-3">
                  <label>Время начала</label>
                  <input v-model="newOrder.start_time" type="time" class="form-control" required />
                </div>
                <div class="mb-3">
                  <label>Время окончания</label>
                  <input v-model="newOrder.end_time" type="time" class="form-control" required />
                </div>
                <button type="submit" class="btn btn-purple">Создать</button>
                <button type="button" class="btn btn-secondary" @click="showModal = false">Отмена</button>
              </form>
            </div>
          </div>

         
          <div v-if="showAssignModal" class="modal">
            <div class="modal-content">
              <h4>Назначить мойщика</h4>
              <form @submit.prevent="assignWorker">
                <div class="mb-3">
                  <label>Мойщик</label>
                  <select v-model="selectedCleaner" class="form-select" required>
                    <option value="">Выберите мойщика</option>
                    <option v-for="cleaner in cleaners" :key="cleaner.cleaner_id" :value="cleaner.cleaner_id">
                      {{ cleaner.surname }} {{ cleaner.name }} {{ cleaner.middle_name || '' }}
                    </option>
                  </select>
                </div>
                <div class="mb-3">
                  <label>Бокс и место</label>
                  <select v-model="selectedBox" class="form-select" required>
                    <option value="">Выберите бокс и место</option>
                    <option value="1">Бокс №1 Место №1</option>
                    <option value="2">Бокс №1 Место №2</option>
                    <option value="3">Бокс №2 Место №3</option>
                    <option value="4">Бокс №2 Место №4</option>
                  </select>
                </div>
                <button type="submit" class="btn btn-purple">Назначить</button>
                <button type="button" class="btn btn-secondary" @click="showAssignModal = false">Отмена</button>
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
  name: 'CalendarSchedule',
  data() {
    return {
      activeMenuItem: 'schedule',
      selectedDate: new Date().toISOString().split('T')[0],
      timeSlots: [
        '10:00', '10:10', '10:20', '10:30', '10:40',
        '10:50', '11:00', '11:10', '11:20', '11:30',
        '11:40', '11:50', '12:00', '12:10', '12:20',
        '12:30', '12:40', '12:50', '13:00', '13:10',
        '13:20', '13:30', '13:40', '13:50', '14:00',
        '14:10', '14:20', '14:30', '14:40',
        '14:50', '15:00', '15:10', '15:20', '15:30',
        '15:40', '15:50', '16:00',
      ],
      orders: [],
      clients: [],
      cleaners: [],
      services: [],
      showModal: false,
      newOrder: {
        client_id: null,
        service_id: null,
        order_date: '',
        start_time: '',
        end_time: '',
        box_number: null,
        place: null,
      },
      showAssignModal: false,
      selectedCleaner: null,
      selectedBox: null,
      placeDisplayText: {
        1: 'Место №1',
        2: 'Место №2', 
        3: 'Место №3',
        4: 'Место №4',
      },
    };
  },
  methods: {
    setActiveMenuItem(item) {
      this.activeMenuItem = item;
      if (item === 'schedule') {
        this.$router.push('/calendar');
      } else if (item === 'clients') {
        this.$router.push('/clients');
      }
    },
    getServiceName(serviceId) {
      if (!serviceId) return 'Без услуги';
      const service = this.services.find(s => s.service_id === parseInt(serviceId));
      return service ? service.service_name : 'Неизвестная услуга';
    },
    async fetchOrders() {
      try {
        const response = await api.getOrders();
        console.log('Все заказы с сервера:', response.data);
        
        this.orders = response.data.filter(order => {
    
          let orderDate = order.order_date;
          if (orderDate && orderDate.includes('T')) {
            orderDate = orderDate.split('T')[0];
          }
          
          return orderDate === this.selectedDate;
        }).map(order => ({
          ...order,
          place: parseInt(order.place), 
          box_number: parseInt(order.box_number) 
        }));
        
        console.log('Отфильтрованные и обработанные заказы:');
        this.orders.forEach(order => {
          console.log(`Заказ #${order.order_id}: место=${order.place} (тип: ${typeof order.place}), время=${order.start_time}`);
        });
      } catch (error) {
        console.error('Ошибка при получении заказов:', error);
      }
    },
    async fetchClients() {
      try {
        const response = await api.getClients();
        this.clients = response.data;
        console.log('Клиенты загружены:', this.clients);
      } catch (error) {
        console.error('Ошибка при получении клиентов:', error);
      }
    },
    async fetchCleaners() {
      try {
        const response = await api.getCleaners();
        this.cleaners = response.data;
        console.log('Мойщики загружены:', this.cleaners);
      } catch (error) {
        console.error('Ошибка при получении мойщиков:', error);
      }
    },
    async fetchServices() {
      try {
        const response = await api.getService();
        this.services = response.data;
        console.log('Услуги загружены:', this.services);
      } catch (error) {
        console.error('Ошибка при получении услуг:', error);
      }
    },
    getBookingStart(time, place) {
      const booking = this.orders.find(order => {
        let startTime = order.start_time;
        if (startTime && startTime.length > 5) {
          startTime = startTime.substring(0, 5);
        }
        
        const timeMatch = startTime === time;
        const placeMatch = parseInt(order.place) === parseInt(place);
        
        console.log(`Проверяем заказ #${order.order_id}: время ${startTime} === ${time} (${timeMatch}), место ${order.place} === ${place} (${placeMatch})`);
        
        return timeMatch && placeMatch;
      });
      
      console.log(`Результат поиска для времени ${time}, место ${place}:`, booking);
      return booking;
    },
    isSlotOccupied(time, place) {
      const occupied = this.orders.some(order => {
        let startTime = order.start_time;
        let endTime = order.end_time;
        
        if (startTime && startTime.length > 5) {
          startTime = startTime.substring(0, 5);
        }
        if (endTime && endTime.length > 5) {
          endTime = endTime.substring(0, 5);
        }
        
        const orderStartTime = this.timeToMinutes(startTime);
        const orderEndTime = this.timeToMinutes(endTime);
        const currentTime = this.timeToMinutes(time);
        
        const isOccupied = parseInt(order.place) === parseInt(place) && 
               currentTime >= orderStartTime && 
               currentTime < orderEndTime;
        
        return isOccupied;
      });
      return occupied;
    },
    getBookingStyle(booking) {
      if (!booking) return {};
      
      let startTime = booking.start_time;
      let endTime = booking.end_time;
      
      if (startTime && startTime.length > 5) {
        startTime = startTime.substring(0, 5);
      }
      if (endTime && endTime.length > 5) {
        endTime = endTime.substring(0, 5);
      }
      
      const startMinutes = this.timeToMinutes(startTime);
      const endMinutes = this.timeToMinutes(endTime);
      const duration = endMinutes - startMinutes;
      
      const slotHeight = 45;
      const slotsCount = duration / 10;  
      const height = (slotsCount + 1) * slotHeight;
      
      return {
        height: `${height}px`,
        position: 'absolute',
        top: '2px',
        left: '2px',
        right: '2px',
        zIndex: 10
      };
    },
    timeToMinutes(time) {
      if (!time) return 0;
      const [hours, minutes] = time.split(':').map(Number);
      return hours * 60 + minutes;
    },
    addMinutesToTime(time, minutes) {
      const totalMinutes = this.timeToMinutes(time) + minutes;
      const hours = Math.floor(totalMinutes / 60);
      const mins = totalMinutes % 60;
      return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
    },
    previousDay() {
      const date = new Date(this.selectedDate);
      date.setDate(date.getDate() - 1);
      this.selectedDate = date.toISOString().split('T')[0];
      this.fetchOrders();
    },
    nextDay() {
      const date = new Date(this.selectedDate);
      date.setDate(date.getDate() + 1);
      this.selectedDate = date.toISOString().split('T')[0];
      this.fetchOrders();
    },
    goToToday() {
      this.selectedDate = new Date().toISOString().split('T')[0];
      this.fetchOrders();
    },
    showCreateOrderModal(time, place) {
      if (this.isSlotOccupied(time, place)) {
        return;
      }
      
      const endTime = this.addMinutesToTime(time, 30);
      
      let boxNumber;
      const placeNum = parseInt(place);
      if (placeNum === 1 || placeNum === 2) {
        boxNumber = 1;
      } else if (placeNum === 3 || placeNum === 4) {
        boxNumber = 2;
      }
      
      this.newOrder = {
        client_id: null,
        service_id: null,
        order_date: this.selectedDate,
        start_time: time,
        end_time: endTime,
        box_number: boxNumber,
        place: placeNum,
      };
      
      console.log('Создаем заказ для:', {
        date: this.selectedDate,
        time: time,
        place: placeNum,
        box_number: boxNumber,
        place_type: typeof placeNum
      });
      
      this.showModal = true;
    },
    async createOrder() {
      try {
        console.log('=== НАЧАЛО ОТЛАДКИ СОЗДАНИЯ ЗАКАЗА ===');
        console.log('Исходные данные newOrder:', this.newOrder);
        
        if (!this.newOrder.client_id) {
          alert('Выберите клиента');
          return;
        }
        
        if (this.newOrder.place === null || this.newOrder.place === undefined || this.newOrder.place === '') {
          alert('Место не выбрано. Пожалуйста, закройте окно и выберите место в таблице.');
          console.log('ОШИБКА: place не установлен');
          return;
        }
        
        if (!this.newOrder.start_time || !this.newOrder.end_time) {
          alert('Укажите время начала и окончания');
          return;
        }

        const orderData = {
          client_id: parseInt(this.newOrder.client_id),
          service_id: this.newOrder.service_id ? parseInt(this.newOrder.service_id) : null,
          order_date: this.newOrder.order_date,
          start_time: this.newOrder.start_time,
          end_time: this.newOrder.end_time,
          box_number: this.newOrder.box_number ? parseInt(this.newOrder.box_number) : null,
          place: parseInt(this.newOrder.place)
        };
        
        console.log('=== ПОДГОТОВЛЕННЫЕ ДАННЫЕ ДЛЯ ОТПРАВКИ ===');
        console.log('orderData:', orderData);
        
        if (isNaN(orderData.place)) {
          console.error('КРИТИЧЕСКАЯ ОШИБКА: place не является числом!');
          alert('Ошибка: место не может быть преобразовано в число');
          return;
        }
        
        console.log('=== ОТПРАВКА ЗАПРОСА ===');
        const response = await api.createOrder(orderData);
        console.log('=== ОТВЕТ СЕРВЕРА ===');
        console.log('Успешный ответ:', response.data);
        
        this.showModal = false;
        
        this.newOrder = {
          client_id: null,
          service_id: null,
          order_date: '',
          start_time: '',
          end_time: '',
          box_number: null,
          place: null,
        };
        
        await this.fetchOrders();
        
        alert('Заказ успешно создан!');
      } catch (error) {
        console.error('=== ОШИБКА ПРИ СОЗДАНИИ ЗАКАЗА ===');
        console.error('Основная ошибка:', error);
        console.error('Ответ сервера:', error.response);
        console.error('Данные ошибки:', error.response?.data);
        
        let errorMessage = 'Ошибка при создании заказа';
        if (error.response?.data?.error) {
          errorMessage += ': ' + error.response.data.error;
        } else if (error.message) {
          errorMessage += ': ' + error.message;
        }
        
        console.log('Показываем пользователю:', errorMessage);
        alert(errorMessage);
      }
    },
    async deleteOrder(order_id) {
      if (confirm('Вы уверены, что хотите удалить этот заказ?')) {
        try {
          await api.deleteOrder(order_id);
          this.fetchOrders();
        } catch (error) {
          console.error('Ошибка при удалении заказа:', error);
        }
      }
    },
    showAssignWorkerModal() {
      this.selectedCleaner = null;
      this.selectedBox = null;
      this.showAssignModal = true;
    },
    async assignWorker() {
      try {
        await api.updateCleanerBox({
          cleaner_id: this.selectedCleaner,
          box_number: this.selectedBox,
        });
        this.showAssignModal = false;
        this.fetchCleaners();
      } catch (error) {
        console.error('Ошибка при назначении мойщика:', error);
      }
    },
    getCleanerForPlace(place) {
      return this.cleaners.find(cleaner => cleaner.box_number === place);
    },
    showPlaceTooltip(place) {
      const cleaner = this.getCleanerForPlace(place);
      if (cleaner) {
        this.placeDisplayText[place] = `${cleaner.surname} ${cleaner.name}`;
      } else {
        this.placeDisplayText[place] = 'Мойщик не назначен';
      }
    },
    hidePlaceTooltip(place) {
      this.placeDisplayText[place] = `Место №${place}`;
    },
  },
  async mounted() {
    console.log('Компонент монтируется...');
    await this.fetchOrders();
    await this.fetchClients();
    await this.fetchCleaners();
    await this.fetchServices();
    console.log('Все данные загружены');
  },
};
</script>

<style scoped>
.debug-info {
  font-size: 12px;
}

.debug-info ul {
  margin: 0;
  padding-left: 20px;
}

.debug-info li {
  margin-bottom: 5px;
}

.carwash-app {
  background: linear-gradient(135deg, #8B5CF6 0%, #A855F7 100%);
  min-height: 100vh;
  font-family: Arial, sans-serif;
  margin: 0;
  padding: 0;
}

.header {
  background: linear-gradient(135deg, #2b0091 0%, #A855F7 100%);
  color: white;
  padding: 15px 0;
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

.control-panel {
  background: white;
  padding: 20px;
  margin-bottom: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.schedule-table {
  background: white;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.table {
  margin-bottom: 0;
  width: 100%;
  table-layout: fixed;
}

.table th {
  background-color: #f8f9fa;
  border: 1px solid #dee2e6;
  text-align: center;
  font-weight: 600;
  padding: 15px 8px;
}

.table td {
  border: 1px solid #dee2e6;
  text-align: center;
  vertical-align: middle;
  height: 45px;
  position: relative;
}

.table thead tr:nth-child(2) th:first-of-type,
.time-column {
  width: 80px;
}

.table thead tr:nth-child(2) th.place-header,
.slot-cell {
  width: calc((100% - 80px) / 4);
}

.slot-cell {
  cursor: pointer;
  transition: background-color 0.2s;
  position: relative;
}

.slot-cell:hover:not(.occupied-slot) {
  background-color: #f8f9fa;
}

.slot-cell.occupied-slot {
  cursor: not-allowed;
  background-color: transparent;
}

.time-column {
  background-color: #f8f9fa;
  font-weight: 600;
}

.booking {
  background: linear-gradient(135deg, #8B5CF6 0%, #A855F7 100%);
  color: white;
  border-radius: 4px;
  padding: 8px;
  font-size: 12px;
  font-weight: 500;
  line-height: 1.2;
  cursor: pointer;
  transition: transform 0.2s;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  box-sizing: border-box;
}

.booking:hover {
  transform: scale(1.02);
}

.booking-name {
  font-weight: 600;
  margin-bottom: 2px;
}

.booking-car {
  font-size: 11px;
  opacity: 0.9;
  margin-bottom: 4px;
}

.booking-service {
  font-size: 11px;
  opacity: 0.9;
  margin-bottom: 4px;
}

.delete-btn {
  font-size: 10px !important;
  padding: 2px 6px !important;
  margin-top: auto;
  align-self: flex-start;
}

.btn-purple {
  background: linear-gradient(135deg, #8B5CF6 0%, #A855F7 100%);
  border: none;
  color: white !important;
  border-radius: 6px;
  padding: 8px 16px;
  font-weight: 500;
  transition: background 0.3s;
  margin-right: 10px;
}

.btn-purple:hover {
  background: linear-gradient(135deg, #7C3AED 0%, #9333EA 100%);
  color: white !important;
  margin-right: 10px;
}

.btn-today {
  background: linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%);
  border: none;
  color: white !important;
  border-radius: 6px;
  padding: 8px 16px;
  font-weight: 500;
  transition: background 0.3s;
}

.btn-today:hover {
  background: linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%);
  color: white !important;
}

.nav-btn {
  background: none;
  border: none;
  color: #6c757d;
  font-size: 18px;
  padding: 5px 10px;
  cursor: pointer;
  border-radius: 4px;
  transition: color 0.3s;
}

.nav-btn:hover {
  color: #495057;
  background-color: #f8f9fa;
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

.modal-content {
  background: white;
  padding: 20px;
  border-radius: 8px;
  width: 400px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.sidebar {
  background: linear-gradient(135deg, #005a8f 0%, #A855F7 100%);
  color: white;
  min-height: 210vh;
  padding: 20px 0;
}

.place-header {
  cursor: pointer;
  transition: background-color 0.3s ease, color 0.3s ease;
  user-select: none;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.place-header:hover {
  background-color: #e9ecef !important;
  color: #495057;
}
</style>