# Локальное развёртывание

## 1. Подготовка

Установите [Node.js 24](https://nodejs.org/dist/latest-v24.x/) с npm и [Docker Desktop](https://www.docker.com/products/docker-desktop/) с Compose v2 либо Docker Engine с плагином Compose на Linux. Запустите Docker. Из корня репозитория выполните команды в PowerShell, Bash или Zsh.

```sh
node --version
npm --version
docker info
docker compose version
cd server
npm ci
```

Команда node должна показать v24.x. Если Docker не отвечает, дождитесь запуска движка. По умолчанию нужны свободные порты 5432, 3000 и 5173.

## 2. Настройка сервера

В каталоге server создайте .env из [образца](../server/.env.example), сохранив существующий файл.

**Windows PowerShell**

```powershell
if (!(Test-Path .env)) { Copy-Item .env.example .env }
```

**macOS и Linux**

```sh
test -f .env || cp .env.example .env
```

Для нового файла замените значение JWT_SECRET случайной строкой. Команда генерации для обеих оболочек

```sh
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

| Переменная | Назначение |
|---|---|
| DATABASE_URL | Строка подключения к базе из [Compose](../server/compose.yaml). Для локальной установки оставьте значение образца |
| JWT_SECRET | Секрет подписи токенов длиной от 32 символов. Сохраните между запусками |
| CLIENT_ORIGIN | Адрес браузерного клиента, по умолчанию http://localhost:5173 |
| PORT | Порт API, по умолчанию 3000 |
| VITE_API_URL | Только в [client/.env](../client/.env.example). По умолчанию http://localhost:3000/api, при стандартных настройках файл необязателен |

Не публикуйте .env и не переносите секрет сервера в клиент.

## 3. База и начальные данные

Из server запустите PostgreSQL 17 и примените миграции.

```sh
docker compose up -d --wait db
npm run migrate
```

При первом запуске создайте администратора. Укажите свои email, ФИО, дату рождения в формате ГГГГ-ММ-ДД и пол M или F. Выберите пароль длиной от 8 до 256 символов. Команда создаёт аккаунт и действующий профиль. Остальные данные администратор и участники вводят через интерфейс.

**Windows PowerShell**

```powershell
$env:ADMIN_EMAIL = 'admin@example.com'
$env:ADMIN_FULL_NAME = 'Анна Волкова'
$env:ADMIN_BIRTH_DATE = '1997-01-05'
$env:ADMIN_SEX = 'F'
$env:ADMIN_PASSWORD = (Get-Credential -UserName $env:ADMIN_EMAIL -Message 'Пароль администратора').GetNetworkCredential().Password
try { npm run admin:create } finally { Remove-Item Env:ADMIN_PASSWORD }
```

**macOS и Linux** (Bash или Zsh)

```sh
printf 'Пароль администратора: '
read -rs ADMIN_PASSWORD
printf '\n'
ADMIN_EMAIL='admin@example.com' ADMIN_FULL_NAME='Анна Волкова' \
ADMIN_BIRTH_DATE='1997-01-05' ADMIN_SEX=F ADMIN_PASSWORD="$ADMIN_PASSWORD" \
npm run admin:create
unset ADMIN_PASSWORD
```

Дождитесь сообщения о создании администратора и профиля. При ошибке проверьте параметры, доступность базы и уникальность email.

## 4. Запуск приложения

В первом терминале из server выполните `npm run dev`. Во втором терминале из корня проекта выполните

```sh
cd client
npm ci
npm run dev
```

Оставьте оба процесса запущенными. Откройте в браузере

- [Состояние сервера](http://localhost:3000/health/live) — ожидается `{"status":"ok"}`.
- [Соединение с БД](http://localhost:3000/health/ready) — ожидается `{"status":"ready"}`. При ответе 503 проверьте `docker compose ps` из server и DATABASE_URL. Этот адрес проверяет подключение, наличие таблиц проверяется отдельно при входе.
- [Интерфейс](http://localhost:5173) — войдите с указанными данными администратора и откройте [руководство](user-guide.md).

Если порт 5432 занят, измените опубликованный порт в compose.yaml и DATABASE_URL согласованно. При смене PORT обновите VITE_API_URL. Если Vite запустился на другом порту, укажите точный адрес в CLIENT_ORIGIN. После изменений перезапустите соответствующие процессы.

## 5. Остановка и повторный запуск

Нажмите Ctrl+C в обоих терминалах. Из server выполните `docker compose stop db`. Данные остаются в томе runclub_data.

Для повторного запуска из server выполните `docker compose up -d --wait db`, затем `npm run migrate` и `npm run dev`. В отдельном терминале из client выполните `npm run dev`. Повторно создавать администратора не нужно. После изменения зависимостей сначала выполните npm ci в соответствующем каталоге.

## 6. Демонстрация на отдельной базе

Используйте обычный локальный PostgreSQL из раздела 3. Создавать администратора вручную для демонстрации не требуется. Основная база должна существовать. Для первого запуска роли PostgreSQL нужно право создавать базы либо заранее созданная пустая база runclub_demo.

1. В server/.env задайте `DEMO_PASSWORD` длиной от 8 до 256 символов. Используйте отдельный пароль для вымышленных аккаунтов. Он общий для всех демонстрационных пользователей.
2. Убедитесь, что DATABASE_URL указывает на **основную** локальную базу, например runclub. Скрипт сам заменяет имя на runclub_demo. Поддерживаются localhost, 127.0.0.1 и [::1], простое имя базы из латинских букв, цифр, дефисов и подчёркиваний, без параметров URL.
3. Остановите обычный API сочетанием Ctrl+C. В server выполните

```sh
docker compose up -d --wait db
npm run seed
npm run dev:demo
```

4. Запустите клиент как в разделе 4. Войдите под одним из [демоаккаунтов](testing.md). Для возврата к основным данным остановите демосервер и выполните `npm run dev`. После переключения режима или перезапуска демосервера войдите заново. При каждом запуске dev:demo создаётся новый секрет подписи токенов.

Команда seed отказывается заполнять базу с посторонними таблицами в public без служебной отметки. При первой подготовке она создаёт таблицу runclub_demo_seed. После миграций все предметные записи и время успешной загрузки сохраняются одной транзакцией. Если загрузка прервалась, исправьте причину ошибки и повторите команду. После успешного заполнения повторный запуск сохраняет данные, даты и исходные пароли. Изменение DEMO_PASSWORD в файле не меняет пароли созданных аккаунтов.
