# CRM Backend

REST API для списка клиентов на Node.js, Express и TypeScript. Mongoose подключается к MongoDB Atlas и сохраняет клиентов в базе `mogdb`, коллекции `clients`. Записи сохраняются после перезапуска сервера.

## Установка и запуск в Windows

1. Установите [Node.js 24 LTS](https://nodejs.org/en/download) через Windows Installer и откройте новое окно PowerShell.
2. Перейдите в папку проекта, где лежит `package.json`.
3. Создайте здесь файл `.env` с переменной `MONGODB_URI`. Возьмите строку подключения в Atlas через **Connect → Drivers**. Если вы уже используете тот же кластер в соседнем проекте `MogDB`, скопируйте строку `MONGODB_URI` из его локального `.env`.
4. Выполните команды:

```powershell
npm.cmd ci
npm.cmd run build
npm.cmd start
```

Сервер подключается к MongoDB Atlas перед запуском и слушает на `127.0.0.1:3000`.
Проверить запуск можно по адресу [http://127.0.0.1:3000/api/health](http://127.0.0.1:3000/api/health).
Для остановки нажмите Ctrl+C. После изменения исходного кода остановите сервер, повторите сборку и запустите его снова.

## Безопасность подключения к Atlas

- В **IP Access List** добавьте только исходящий IP компьютера или хостинга, с которого подключается Express. Для одного IPv4-адреса используйте запись `/32`. [IP Access List в MongoDB Atlas](https://www.mongodb.com/docs/atlas/security/ip-access-list/)
- В **Database Users** создайте отдельного пользователя для CRM. Для CRUD достаточно роли `readWrite` на базе `mogdb`. При необходимости ограничьте доступ до коллекции `clients` пользовательской ролью. [Пользователи базы данных Atlas](https://www.mongodb.com/docs/atlas/security-add-mongodb-users/)
- Mongoose подключается через TLS с проверкой сертификата и имени сервера. Ошибки API возвращаются без строки подключения. Храните `MONGODB_URI` в локальном `.env` или в секретах хостинга. Git игнорирует `.env`.

## Маршруты

| Метод | Путь | Успешный ответ |
| --- | --- | --- |
| GET | `/api/health` | `200 OK`, состояние сервера |
| GET | `/api/clients` | `200 OK`, массив клиентов |
| GET | `/api/clients/:id` | `200 OK`, один клиент |
| POST | `/api/clients` | `201 Created`, созданный клиент |
| PUT или PATCH | `/api/clients/:id` | `200 OK`, обновлённый клиент |
| DELETE | `/api/clients/:id` | `204 No Content`, пустое тело |

API возвращает клиента как объект с полями `id` и `name`.
`id` — автоматически созданный MongoDB ObjectId в виде строки из 24 шестнадцатеричных символов.
Пустое имя, неверный формат ID и некорректный JSON возвращают `400 Bad Request`.
Если клиента с корректным ID нет, сервер возвращает `404 Not Found`.

## Проверка в Postman

Импортируйте [коллекцию CRM Backend](postman/CRM%20Backend.postman_collection.json) в Postman через **Import**. Переменная `baseUrl` по умолчанию указывает на `http://127.0.0.1:3000`.

1. Отправьте **GET** на `/api/health`. Ожидается `200 OK` и `{"status":"ok"}`.
2. Отправьте **POST** на `/api/clients`. В **Body → raw → JSON** укажите:

   ```json
   {
     "name": "Данияр"
   }
   ```

   Ожидается `201 Created`. Скопируйте `id` из ответа.
3. Остановите сервер через **Ctrl+C** и снова запустите его командой `npm.cmd start`. Отправьте **GET** на `/api/clients/<id>` с тем же ID. Ожидается `200 OK` с исходным именем. **GET** на `/api/clients` также вернёт `200 OK`, а созданный клиент будет в списке.
4. Отправьте **PATCH** на `/api/clients/<id>` с JSON `{"name":"Данияр А."}`. Ожидается `200 OK` с новым именем и тем же ID.
5. Отправьте **DELETE** на `/api/clients/<id>`. Ожидается `204 No Content`. Повторный **GET** по этому ID должен вернуть `404 Not Found`.
6. Отправьте **POST** на `/api/clients` с JSON `{"name":""}`. Ожидается `400 Bad Request`.

Если Postman сообщает, что соединение не установлено, проверьте окно PowerShell, в котором запущен сервер. При ошибке подключения к MongoDB проверьте локальный `.env` и доступность базы.

### Результаты проверки

В Postman CLI проверены `POST /api/clients` и оба запроса чтения. Между созданием и чтением процесс сервера был остановлен и запущен заново. Тестовая запись после проверки удалена.

![Postman CLI — создание клиента, 201 Created](docs/screenshots/postman-create.png)

![Postman CLI — получение клиента после перезапуска, 200 OK](docs/screenshots/postman-after-restart.png)

## Публикация на GitHub

Установите [Git для Windows](https://git-scm.com/install/windows), если команда `git --version` недоступна.
Чтобы опубликовать отдельную копию, создайте на GitHub пустой репозиторий `crm-backend` и скопируйте его HTTPS-адрес.
В папке проекта выполните команды, заменив `YOUR-USERNAME` на своё имя пользователя:

```powershell
git init
git add .gitignore README.md package.json package-lock.json tsconfig.json src/server.ts
git commit -m "Create CRM REST API"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/crm-backend.git
git push -u origin main
```

Если папка уже является Git-репозиторием, пропустите `git init`.
При первом коммите Git может попросить указать имя и email. Команды `git config user.name "Ваше имя"` и `git config user.email "you@example.com"` задают их для текущего проекта.
Если при отправке Git откроет окно входа, войдите в аккаунт GitHub и обновите страницу репозитория после завершения команды.
