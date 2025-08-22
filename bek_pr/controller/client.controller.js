const bd = require('../bd')

class ClientController {
  async createClient(req, res) {
      const { admin_id, discount_id, surname, name, middle_name, phone } = req.body;
      const newClient = await bd.query(
        'INSERT INTO Client (admin_id, discount_id, surname, name, middle_name, phone) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
        [admin_id, discount_id, surname, name, middle_name, phone]
      );
      res.json(newClient.rows[0]);
  }

  async getClients(req, res) {
      const clients = await bd.query('SELECT * FROM Client');
      res.json(clients.rows);
    } 

  async getOneClient(req, res) {
      const client_id = req.params.id;
      const client = await bd.query('SELECT * FROM Client WHERE client_id = $1', [client_id]);
      res.json(client.rows[0]);
  }

  async updateClient(req, res) {
      const client_id = req.params.id; // Изменено с req.body.client_id на req.params.id
      const { admin_id, discount_id, surname, name, middle_name, phone } = req.body;
      const client = await bd.query(
        'UPDATE Client SET admin_id = $1, discount_id = $2, surname = $3, name = $4, middle_name = $5, phone = $6 WHERE client_id = $7 RETURNING *',
        [admin_id, discount_id, surname, name, middle_name, phone, client_id]
      );
      if (client.rows.length === 0) {
        return res.status(404).json({ message: 'Client not found' });
      }
      res.json(client.rows[0]);
  }

  async deleteClient(req, res) {
      const client_id = req.params.id;
      const client = await bd.query('DELETE FROM Client WHERE client_id = $1 RETURNING *', [client_id]);
      res.json(client.rows[0]);
  }
}

module.exports = new ClientController();



// const bd = require('../bd')

// class ClientController {
//   async createClient(req, res) {
//       const { admin_id, discount_id, surname, name, middle_name, phone } = req.body;
//       const newClient = await bd.query(
//         'INSERT INTO Client (admin_id, discount_id, surname, name, middle_name, phone) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
//         [admin_id, discount_id, surname, name, middle_name, phone]
//       );
//       res.json(newClient.rows[0]);
//   }

//   async getClients(req, res) {
//       const clients = await bd.query('SELECT * FROM Client');
//       res.json(clients.rows);
//     } 

//   async getOneClient(req, res) {
//       const client_id = req.params.id;
//       const client = await bd.query('SELECT * FROM Client WHERE client_id = $1', [client_id]);
//       res.json(client.rows[0]);
//   }

//   async updateClient(req, res) {
//       const { client_id, admin_id, discount_id, surname, name, middle_name, phone } = req.body;
//       const client = await bd.query(
//         'UPDATE Client SET admin_id = $1, discount_id = $2, surname = $3, name = $4, middle_name = $5, phone = $6 WHERE client_id = $7 RETURNING *',
//         [admin_id, discount_id, surname, name, middle_name, phone, client_id]
//       );
//       res.json(client.rows[0]);
//   }

//   async deleteClient(req, res) {
//       const client_id = req.params.id;
//       const client = await bd.query('DELETE FROM Client WHERE client_id = $1 RETURNING *', [client_id]);
//       res.json(client.rows[0]);
//   }
// }

// module.exports = new ClientController();




