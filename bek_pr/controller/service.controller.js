const bd = require('../bd')

class ServiceController {
    async createService(req, res) {
        try {
            const { admin_id, service_name, duration } = req.body
            const newService = await bd.query(
                'INSERT INTO Service (admin_id, service_name, duration) VALUES ($1, $2, $3) RETURNING *',
                [admin_id || null, service_name, duration]
            )
            res.json(newService.rows[0])
        } catch (error) {
            console.error('Ошибка создания услуги:', error);
            res.status(500).json({ error: 'Ошибка при создании услуги: ' + error.message });
        }
    }

    async deleteService(req, res) {
        try {
            const service_id = req.params.id
            const service = await bd.query('DELETE FROM Service WHERE service_id = $1 RETURNING *', [service_id])
            
            if (service.rows.length === 0) {
                return res.status(404).json({ error: 'Услуга не найдена' });
            }
            
            res.json(service.rows[0])
        } catch (error) {
            console.error('Ошибка удаления услуги:', error);
            res.status(500).json({ error: 'Ошибка при удалении услуги: ' + error.message });
        }
    }

    async getServices(req, res) {
        try {
            const services = await bd.query('SELECT * FROM Service ORDER BY service_name')
            res.json(services.rows)
        } catch (error) {
            console.error('Ошибка получения услуг:', error);
            res.status(500).json({ error: 'Ошибка при получении услуг: ' + error.message });
        }
    }

    async getOneService(req, res) {
        try {
            const service_id = req.params.id
            const service = await bd.query('SELECT * FROM Service WHERE service_id = $1', [service_id])
            
            if (service.rows.length === 0) {
                return res.status(404).json({ error: 'Услуга не найдена' });
            }
            
            res.json(service.rows[0])
        } catch (error) {
            console.error('Ошибка получения услуги:', error);
            res.status(500).json({ error: 'Ошибка при получении услуги: ' + error.message });
        }
    }

    async updateService(req, res) {
        try {
            const service_id = req.params.id
            const { admin_id, service_name, duration } = req.body
            
            const service = await bd.query(
                'UPDATE Service SET admin_id = $1, service_name = $2, duration = $3 WHERE service_id = $4 RETURNING *',
                [admin_id, service_name, duration, service_id]
            )
            
            if (service.rows.length === 0) {
                return res.status(404).json({ error: 'Услуга не найдена' });
            }
            
            res.json(service.rows[0])
        } catch (error) {
            console.error('Ошибка обновления услуги:', error);
            res.status(500).json({ error: 'Ошибка при обновлении услуги: ' + error.message });
        }
    }
}

module.exports = new ServiceController()