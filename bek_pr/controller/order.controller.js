const bd = require('../bd');

class OrderController {
  async createOrder(req, res) {
    try {
      const { client_id, service_id, order_date, start_time, end_time, box_number, place } = req.body;
      
      if (!client_id || !start_time || !end_time) {
        return res.status(400).json({ error: 'Поля client_id, start_time и end_time обязательны' });
      }

      const finalOrderDate = order_date || new Date().toISOString().split('T')[0];
      
      console.log('Создаем заказ с данными:', {
        service_id: service_id || null,
        client_id: parseInt(client_id),
        box_number: box_number || null,
        order_date: finalOrderDate,
        start_time,
        end_time,
        order_status: false,
        place: place
      });
const newOrder = await bd.query(
        `INSERT INTO Orders (service_id, client_id, box_number, order_date, start_time, end_time, order_status, place) 
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
        [
          service_id || null, 
          parseInt(client_id), 
          box_number || null, 
          finalOrderDate, 
          start_time, 
          end_time, 
          false, 
          place
        ]
      );
      
      console.log('Заказ создан:', newOrder.rows[0]);
      res.json(newOrder.rows[0]);
    } catch (error) {
      console.error('Ошибка создания заказа:', error);
      res.status(500).json({ error: 'Ошибка при создании заказа: ' + error.message });
    }
  }
  async getOrders(req, res) {
    try {
      const orders = await bd.query(`
        SELECT o.*, 
               COALESCE(c.surname || ' ' || c.name, 'Неизвестный клиент') as client_name,
               COALESCE(car.brand || ' ' || COALESCE(car.model, ''), 'Машина не указана') as car,
               TO_CHAR(o.order_date, 'YYYY-MM-DD') as order_date,
               TO_CHAR(o.start_time, 'HH24:MI') as start_time,
               TO_CHAR(o.end_time, 'HH24:MI') as end_time
        FROM Orders o
        LEFT JOIN Client c ON o.client_id = c.client_id
        LEFT JOIN Car car ON c.client_id = car.client_id
        ORDER BY o.order_date, o.start_time
      `);
      
    } catch (error) {
      console.error('Ошибка получения заказов:', error);
      res.status(500).json({ error: 'Ошибка при получении заказов: ' + error.message });
    }
  }

  async getOneOrder(req, res) {
    try {
      const order_id = req.params.id;
      const order = await bd.query(`
        SELECT o.*, 
               COALESCE(c.surname || ' ' || c.name, 'Неизвестный клиент') as client_name,
               COALESCE(car.brand || ' ' || COALESCE(car.model, ''), 'Машина не указана') as car,
               TO_CHAR(o.order_date, 'YYYY-MM-DD') as order_date,
               TO_CHAR(o.start_time, 'HH24:MI') as start_time,
               TO_CHAR(o.end_time, 'HH24:MI') as end_time
        FROM Orders o
        LEFT JOIN Client c ON o.client_id = c.client_id
        LEFT JOIN Car car ON c.client_id = car.client_id
        WHERE o.order_id = $1
      `, [order_id]);
      
      if (order.rows.length === 0) {
        return res.status(404).json({ error: 'Заказ не найден' });
      }
      
      res.json(order.rows[0]);
    } catch (error) {
      console.error('Ошибка получения заказа:', error);
      res.status(500).json({ error: 'Ошибка при получении заказа: ' + error.message });
    }
  }

  async updateOrder(req, res) {
    try {
      const order_id = req.params.id || req.body.order_id;
      const { service_id, client_id, box_number, order_date, start_time, end_time, order_status, place } = req.body;

      if (!order_id) {
        return res.status(400).json({ error: 'order_id обязателен' });
      }

      const order = await bd.query(
        `UPDATE Orders 
         SET service_id = $1, client_id = $2, box_number = $3, order_date = $4, 
             start_time = $5, end_time = $6, order_status = $7, place = $8
         WHERE order_id = $9 RETURNING *`,
        [
          service_id || null, 
          parseInt(client_id), 
          box_number || null, 
          order_date, 
          start_time, 
          end_time, 
          order_status || false, 
          place, 
          parseInt(order_id)
        ]
      );
      
      if (order.rows.length === 0) {
        return res.status(404).json({ error: 'Заказ не найден' });
      }
      
      res.json(order.rows[0]);
    } catch (error) {
      console.error('Ошибка обновления заказа:', error);
      res.status(500).json({ error: 'Ошибка при обновлении заказа: ' + error.message });
    }
  }

  async deleteOrder(req, res) {
    try {
      const order_id = req.params.id;
      const order = await bd.query('DELETE FROM Orders WHERE order_id = $1 RETURNING *', [order_id]);
      
      if (order.rows.length === 0) {
        return res.status(404).json({ error: 'Заказ не найден' });
      }
      
      res.json(order.rows[0]);
    } catch (error) {
      console.error('Ошибка удаления заказа:', error);
      res.status(500).json({ error: 'Ошибка при удалении заказа: ' + error.message });
    }
  }
}

module.exports = new OrderController();