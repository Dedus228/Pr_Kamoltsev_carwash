const bd = require('../bd')

class CleanerController {
    // Обновление бокса для мойщика
    async updateCleanerBox(req, res) {
        const { cleaner_id, box_number } = req.body;

        // Проверка существования бокса
        const boxCheck = await bd.query('SELECT COUNT(*) FROM Box WHERE box_number = $1', [box_number]);
        if (parseInt(boxCheck.rows[0].count) === 0) {
            return res.status(400).json({ error: 'Бокс с указанным номером не существует' });
        }

        const cleaner = await bd.query(
            'UPDATE Cleaner SET box_number = $1 WHERE cleaner_id = $2 RETURNING *',
            [box_number, cleaner_id]
        );
        if (cleaner.rows.length === 0) {
            return res.status(404).json({ error: 'Мойщик с указанным ID не найден' });
        }
        res.json(cleaner.rows[0]);
    }

    async createCleaner(req, res) {
        const { admin_id, box_number, surname, name, middle_name } = req.body;
        // Проверяем обязательные поля (например, name и surname)
        if (!name || !surname) {
            return res.status(400).json({ error: 'Поля name и surname обязательны' });
        }

        // Проверка существования бокса, если box_number предоставлен
        if (box_number) {
            const boxCheck = await bd.query('SELECT COUNT(*) FROM Box WHERE box_number = $1', [box_number]);
            if (parseInt(boxCheck.rows[0].count) === 0) {
                return res.status(400).json({ error: 'Бокс с указанным номером не существует' });
            }
        }

        const newCleaner = await bd.query(
            'INSERT INTO Cleaner (box_number, admin_id, surname, name, middle_name) VALUES ($1, $2, $3, $4, $5) RETURNING *',
            [box_number || null, admin_id || null, surname, name, middle_name || null]
        );
        res.json(newCleaner.rows[0]);
    }

    // Получение всех мойщиков
    async getCleaners(req, res) {
        const cleaners = await bd.query('SELECT * FROM Cleaner');
        res.json(cleaners.rows);
    }

    // Получение одного мойщика
    async getOneCleaner(req, res) {
        const cleaner_id = req.params.id;
        const cleaner = await bd.query('SELECT * FROM Cleaner WHERE cleaner_id = $1', [cleaner_id]);
        if (cleaner.rows.length === 0) {
            return res.status(404).json({ error: 'Мойщик с указанным ID не найден' });
        }
        res.json(cleaner.rows[0]);
    }
}

module.exports = new CleanerController()