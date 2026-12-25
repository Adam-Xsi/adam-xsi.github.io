# Как добавить Adam — Quiet Intelligence в GitHub

## Рекомендованное имя

- **GitHub repository:** `adam-xsi.github.io`
- **GitHub Pages address:** `https://adam-xsi.github.io`
- **Website title:** `Adam — Intelligence · Engineering · Business`
- **Short description:** `A minimal personal website exploring intelligence, engineering, and business.`

Имя `adam-xsi.github.io` соответствует формату персонального GitHub Pages-сайта для аккаунта `Adam-Xsi`. GitHub требует, чтобы репозиторий персонального сайта назывался `<username>.github.io`; регистр букв в имени аккаунта нужно привести к нижнему. Если GitHub сообщит, что имя уже занято или недоступно, не создавайте похожий репозиторий наугад — используйте project-site URL `https://adam-xsi.github.io/quiet-intelligence/` и репозиторий `quiet-intelligence`.

## Важно: GitHub Pages и Eve

GitHub Pages публикует статические HTML/CSS/JavaScript-файлы. Он **не исполняет** серверную Node-функцию `api/chat.js`. Поэтому загрузка проекта на GitHub Pages даст статическую страницу и локальные функции интерфейса, но живые ответы Eve через `/api/chat` там не заработают.

Чтобы Eve работала, используйте GitHub как хранилище исходников, а этот же репозиторий подключите к Vercel. Vercel выполнит `api/chat.js` как serverless function и будет отдавать сайт и API с одного origin. Для текущей архитектуры это рекомендуемый вариант.

- **Source code:** GitHub repository `Adam-Xsi/adam-xsi.github.io`
- **Full app hosting:** Vercel project (имя проекта можно задать `adam-quiet-intelligence`; адрес `*.vercel.app` Vercel назначит при создании, если slug доступен).
- **Eve provider:** Cloudflare Workers AI, free allocation subject to account/model quotas.

Не включайте GitHub Pages как основной хостинг, ожидая, что он запустит `/api/chat`. Если нужна именно GitHub Pages-ссылка, она может служить статическим preview, но полноценную версию с Eve следует открывать по адресу Vercel.

## Шаг 1 — создать репозиторий

1. Откройте [GitHub: New repository](https://github.com/new).
2. В поле **Owner** выберите `Adam-Xsi`.
3. В поле **Repository name** укажите `adam-xsi.github.io`.
4. Выберите **Public**.
5. Не добавляйте автоматически README, `.gitignore` или License — они уже включены в архив.
6. Нажмите **Create repository**.

## Шаг 2 — загрузить файлы архива

1. Скачайте архив `adam-quiet-intelligence-final.zip` и распакуйте его.
2. Откройте папку `adam-quiet-intelligence-final` внутри архива.
3. Загрузите **содержимое этой папки** в корень репозитория. Не загружайте внешнюю папку целиком: `index.html` должен лежать прямо в корне GitHub-репозитория.
4. На GitHub нажмите **Add file → Upload files**, перетащите файлы и папки проекта.
5. Внизу укажите commit message `Initial release — Adam Quiet Intelligence` и нажмите **Commit changes**.

В корне должны находиться как минимум `index.html`, `app.js`, `api/`, `knowledge/`, `vercel.json`, `eve-orb-premium.webp` и файлы иконок.

## Шаг 3 — подключить Vercel для живой Eve

1. Откройте [Vercel: Add New Project](https://vercel.com/new).
2. Выберите **Import Git Repository** и подключите GitHub, если Vercel попросит разрешение.
3. Выберите `Adam-Xsi/adam-xsi.github.io`.
4. Framework Preset: **Other**. Root Directory: `./`. Не перемещайте `api/` в подпапку.
5. Оставьте Build Command пустым (если Vercel автоматически определил настройки — не подменяйте их без необходимости). Файл `vercel.json` уже находится в корне.
6. В Project → Settings → Environment Variables добавьте:
   - `CLOUDFLARE_ACCOUNT_ID`
   - `CLOUDFLARE_API_TOKEN`
7. Сохраните переменные и запустите Deploy / Redeploy.
8. Откройте назначенный Vercel HTTPS URL, затем откройте Eve и проверьте статус.

**Секреты:** никогда не добавляйте Cloudflare API token в `index.html`, `app.js`, GitHub README, commit или публичный `.env` файл. В репозитории находится только безопасный `.env.example` с названиями переменных.

## Шаг 4 — проверить публикацию

- Откройте главную страницу на компьютере и телефоне.
- Проверьте внешние ссылки X, GitHub и Process Simulator.
- Откройте Eve: `/api/chat` должен отвечать на health-check, а не 404.
- Отправьте короткое сообщение и дождитесь потокового ответа.
- Проверьте, что сообщение об отсутствии API/квоты показывается честно, без выдуманного ответа.
- Проверьте, что в Developer Tools → Network нет раскрытого API token.

## Шаг 5 — дальнейшие обновления

После подключения GitHub к Vercel каждый push в production branch (обычно `main`) запускает новое развёртывание. Сначала проверяйте изменения в Preview Deployment, затем сливайте их в `main`.

## Официальная документация

- [GitHub Pages Quickstart](https://docs.github.com/en/pages/quickstart)
- [What is GitHub Pages?](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)
- [Creating a GitHub Pages site](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site)
- [Vercel: Import an existing project](https://vercel.com/docs/getting-started-with-vercel/import)
- [Vercel: Environment Variables](https://vercel.com/docs/projects/environment-variables)

---

**Рекомендация:** используйте GitHub как единственный источник кода, а Vercel — для размещения полной версии сайта с работающей Eve. GitHub Pages сам по себе не запускает backend.
