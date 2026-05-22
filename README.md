# СольОпт — Интернет-магазин оптовой продажи таблетированной соли

## Быстрый старт

### Обязательно: запускайте через сервер!
```bash
cd salt-shop
python -m http.server 8000
# Откройте http://localhost:8000
Настройка
Откройте data/config.json — замените your-username, телефоны, email, адрес
Добавьте изображения в assets/images/products/ и assets/images/certificates/
Добавьте assets/files/pricelist.pdf
Деплой на GitHub Pages
Bash

git init && git add . && git commit -m "init"
git remote add origin https://github.com/USERNAME/salt-shop.git
git branch -M main && git push -u origin main
# Settings → Pages → Branch: main → Save
Редактирование контента
Товары и цены: data/products/products.json
Категории: data/products/categories.json
Сертификаты: data/certificates/certificates.json
Контакты: data/contacts/contacts.json
Настройки: data/config.json
