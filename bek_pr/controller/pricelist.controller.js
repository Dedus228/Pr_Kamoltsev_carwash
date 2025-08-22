const bd = require('../bd')

class PriceListController {
    // Создание новой услуги в прайс-листе
    async createPriceList(req, res) {
        const { service_id, price } = req.body;
        const newPrice = await bd.query(
            'INSERT INTO Price_List (service_id, price) VALUES ($1, $2) RETURNING *',
            [service_id, price]
        );
        res.json(newPrice.rows[0]);
    }

    // Получение всех цен
    async getPriceList(req, res) {
        const prices = await bd.query('SELECT * FROM Price_List');
        res.json(prices.rows);
    }

    // Получение одной записи прайс-листа
    async getOnePrice(req, res) {
        const price_list_id = req.params.id;
        const price = await bd.query('SELECT * FROM Price_List WHERE price_list_id = $1', [price_list_id]);
        res.json(price.rows[0]);
    }

    // Обновление цены услуги
    async updatePriceList(req, res) {
        const { price_list_id, service_id, price } = req.body;
        const prices = await bd.query(
            'UPDATE Price_List SET service_id = $1, price = $2 WHERE price_list_id = $3 RETURNING *',
            [service_id, price, price_list_id]
        );
        res.json(prices.rows[0]);
    }

    // Удаление записи из прайс-листа
    async deletePriceList(req, res) {
        const price_list_id = req.params.id;
        const price = await bd.query('DELETE FROM Price_List WHERE price_list_id = $1', [price_list_id]);
        res.json(price.rows[0]);
    }
}

module.exports = new PriceListController()