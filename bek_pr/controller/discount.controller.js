const bd = require('../bd')

class DiscountController {
    // Создание новой скидки
    async createDiscount(req, res) {
        const { discount_conditions, discount_percentage } = req.body;
        const newDiscount = await bd.query(
            'INSERT INTO Discount (discount_conditions, discount_percentage) VALUES ($1, $2) RETURNING *',
            [discount_conditions, discount_percentage]
        );
        res.json(newDiscount.rows[0]);
    }

    // Получение всех скидок
    async getDiscounts(req, res) {
        const discounts = await bd.query('SELECT * FROM Discount');
        res.json(discounts.rows);
    }

    // Получение одной скидки
    async getOneDiscount(req, res) {
        const discount_id = req.params.id;
        const discount = await bd.query('SELECT * FROM Discount WHERE discount_id = $1', [discount_id]);
        res.json(discount.rows[0]);
    }

    // Обновление скидки
    async updateDiscount(req, res) {
        const { discount_id, discount_conditions, discount_percentage } = req.body;
        const discount = await bd.query(
            'UPDATE Discount SET discount_conditions = $1, discount_percentage = $2 WHERE discount_id = $3 RETURNING *',
            [discount_conditions, discount_percentage, discount_id]
        );
        res.json(discount.rows[0]);
    }

    // Удаление скидки
    async deleteDiscount(req, res) {
        const discount_id = req.params.id;
        const discount = await bd.query('DELETE FROM Discount WHERE discount_id = $1', [discount_id]);
        res.json(discount.rows[0]);
    }
}

module.exports = new DiscountController()