# CRM Backend

Простой REST API для списка клиентов на Node.js, Express и TypeScript.
Клиенты хранятся в массиве. После перезапуска сервера в списке снова будет только Алия.

## Установка и запуск в Windows

1. Установите [Node.js LTS](https://nodejs.org/en/download) через Windows Installer и откройте новое окно PowerShell.
2. Перейдите в папку проекта, где лежит `package.json`.
3. Выполните команды:

```powershell
node --version
npm.cmd --version
npm.cmd ci
npm.cmd run build
npm.cmd start
```

Сервер доступен по адресу [http://localhost:3000/api/health](http://localhost:3000/api/health).
Оставьте окно PowerShell открытым во время работы. Для остановки нажмите Ctrl+C.
После изменения `src/server.ts` остановите сервер, повторите сборку и запустите его снова.

## Маршруты

| Метод | Путь | Успешный ответ |
| --- | --- | --- |
| GET | `/api/health` | `200 OK`, состояние сервера |
| GET | `/api/clients` | `200 OK`, массив клиентов |
| POST | `/api/clients` | `201 Created`, созданный клиент |

## Проверка в Postman

Откройте [Postman для Windows](https://www.postman.com/downloads/) и создайте запрос через **New → HTTP**.

1. Выберите **GET** в списке слева от поля URL. Вставьте `http://localhost:3000/api/health` и нажмите **Send**. Ожидаемый ответ — `200 OK` и `{"status":"ok"}`.
2. Оставьте метод **GET**, замените URL на `http://localhost:3000/api/clients` и нажмите **Send**. При первом запуске ожидается `200 OK` и `[{"id":1,"name":"Алия"}]`.
3. Для того же URL выберите **POST**. Под полем URL откройте **Body**, выберите **raw** и формат **JSON**. Postman установит заголовок `Content-Type: application/json`. Вставьте в редактор:

   ```json
   {
     "name": "Данияр"
   }
   ```

   Нажмите **Send**. Ожидается `201 Created` и `{"id":2,"name":"Данияр"}`, если это первый добавленный клиент.
4. В том же POST-запросе замените тело на `{"name":""}` и нажмите **Send**. Ожидается `400 Bad Request` и `{"error":"Имя должно быть непустой строкой."}`. Имя из одних пробелов также вернёт `400`.
5. Повторите **GET** для `/api/clients`. В списке должны быть Алия и Данияр.

Если Postman сообщает, что соединение не установлено, проверьте, что сервер запущен и URL начинается с `http://localhost:3000`.

## Публикация на GitHub

Установите [Git для Windows](https://git-scm.com/install/windows), если команда `git --version` недоступна.
Создайте на GitHub пустой репозиторий `crm-backend` и скопируйте его HTTPS-адрес.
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
