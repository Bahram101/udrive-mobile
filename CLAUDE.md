@AGENTS.md

# uDrive Mobile

Мобильное приложение сервиса такси uDrive (город Чунджа, Казахстан) для **клиентов** и **водителей** (одно приложение, роль переключается).

**Всегда работай с agy** (см. раздел «Работа с agy»).

## Рабочее пространство uDrive

`D:\projects\uDrive\` содержит три отдельных репозитория:

- `uDrive-mobile` — это приложение.
- `uDrive-backend` — API (Next.js + Prisma + PostgreSQL), см. его `CLAUDE.md`. Приложение ходит в него напрямую (`EXPO_PUBLIC_API_URL`).
- `uDrive-web` — публичный сайт + админ-панель, см. его `CLAUDE.md`.

## Окружения и запуск

- Dev (`.env`) и `development`/`preview`-сборки используют `https://api-test.u-drive.kz/api`, `production`-сборка — `https://api.u-drive.kz/api` (задано в `eas.json`).
- `development`-сборка — отдельное приложение `kz.udrive.taxi.local` «uDrive (Local)» (`APP_VARIANT=development`) для работы с Metro; `preview`/`staging` — `kz.udrive.taxi.dev` «uDrive (Dev)» (`APP_VARIANT=staging`); все три ставятся рядом с основным `kz.udrive.taxi` и друг с другом. Для каждого из пакетов `.dev` и `.local` в Firebase своё Android-приложение: `GOOGLE_SERVICES_JSON` окружения development должен содержать `kz.udrive.taxi.local`, окружения preview — `kz.udrive.taxi.dev`; FCM V1 ключ в EAS Credentials нужен для каждого пакета.
- Тестировщикам — профиль `staging` (как production, но тестовый сервер): `eas build -p all --profile staging --auto-submit` → Android во внутреннее тестирование Play (приложение «uDrive (Dev)»), iOS — в TestFlight (отдельное приложение в App Store Connect). `preview` — APK по ссылке без Play.
- Metro: в одной Wi-Fi сети — `npx expo start -c`, в другой сети — `npx expo start -c --tunnel`.

## Стек

- Expo SDK 58, Expo Router, React Native 0.88, React 19, TypeScript
- Документация: https://docs.expo.dev/versions/v58.0.0/ (сверяй с версией `expo` в `package.json` — она меняется).
- TanStack Query 5, axios, NativeWind 5 + Tailwind 4, gluestack-ui (`src/components/ui`)
- `expo-location` + `expo-task-manager` (фоновая геолокация), `expo-notifications` (push), `expo-secure-store` (токены), `@maplibre/maplibre-react-native` (карты: MapLibre, стиль из `EXPO_PUBLIC_MAP_STYLE_URL`, по умолчанию OpenFreeMap `https://tiles.openfreemap.org/styles/liberty`; в планах свой тайл-сервер и маршруты через OSRM на нашем сервере; при добавлении/обновлении нативного модуля нужна новая dev-сборка)
- Только iOS и Android (web отключён: `@maplibre/maplibre-react-native` не работает на web)

## Структура

- `src/app/` — экраны Expo Router по группам: `(auth)` (телефон, OTP), `(onboarding)` (регистрация), `(client)`, `(driver)` (главная, статистика, кошелёк).
- `src/features/<feature>/` — `api/` (запросы), `hooks/` (React Query), `components/`, `*.types.ts`. Фичи: `auth`, `driver`, `orders`, `notifications`.
- `src/components/common/` — общие компоненты (`AppButton`, `AppInput`, `AppMap` / `AppMapMarker` (общая обёртка над MapLibre, конфиг стиля — в `src/constants/map.ts`), `PhoneInput`, `ScreenLayout`, `SideMenu`, `BottomSheet` — универсальная модалка снизу экрана (есть `onClosed` — срабатывает, когда анимация закрытия реально завершилась; используй его, а не `setTimeout`, для действий типа `Linking.openSettings()`, которые нельзя запускать поверх ещё закрывающегося `Modal`), `Toast` — успех-баннер сверху экрана с автозакрытием; переиспользуй их вместо нового `Modal`/самодельного уведомления); `src/components/ui/` — gluestack.
- `src/lib/` — `api/client.ts` (axios + Bearer-токен), `api/authInterceptor.ts` (refresh при 401), `storage/` (SecureStore для токенов, AsyncStorage для пользователя), `phone.ts`, `query/queryClient.ts`.
- `src/providers/` — `AuthProvider` (сессия), `AuthGate` (редирект неавторизованных), `QueryProvider`.

## Ключевые сценарии и контракт с backend

- **Вход**: телефон → код в Telegram-боте (если Telegram не привязан — ссылка на бота) → `verify-otp`. Ответ **422** = новый пользователь → экран регистрации (имя + роль + согласие с условиями, все три обязательны) и повторная отправка того же кода. Максимум 5 попыток на код (429 — запросить новый).
- **Согласие с условиями**: `User.termsAcceptedAt` (null = не принято), без отдельных экранов — только в экранах входа/регистрации, под полем ввода. Новые пользователи принимают на экране регистрации (`register.tsx`), под полем имени. Существующие пользователи без согласия — после успешного `verify-otp` экран `(auth)/otp.tsx` сам показывает чекбокс согласия вместо формы кода (та же вкладка, без перехода на другой роут) и вызывает `POST /api/auth/accept-terms`. `AuthGate` в это не вмешивается (только редиректит неавторизованных) — проверка только при входе через `otp.tsx`. Полный текст соглашения/политики открывается по ссылке как полноэкранная `Modal` (`features/auth/components/LegalDocumentModal.tsx`, общий для `register.tsx` и `otp.tsx` через `TermsAgreement`), пока заглушка-текст, требует юридической проверки перед продакшеном.
- **Токены**: access 15 мин, refresh 30 дней, хранятся в SecureStore. При 401 interceptor один раз делает refresh (общий promise на параллельные запросы), при неудаче — выход.
- **Роль**: CLIENT ⇄ DRIVER через `switch-role` (нельзя при активном заказе), backend возвращает новые токены.
- **Заказ (клиент)**: у клиента может быть только один активный заказ (backend вернёт 409). Текущий заказ опрашивается каждые 5 с.
- **Водитель**: онлайн/офлайн (`/driver/status`, при выходе на линию нужны координаты), координаты в фоне (`/driver/location`), статусы заказа: arrive → start → complete, отмена.
- **Анкета водителя**: доступ к вкладкам `(driver)` закрыт в `(driver)/_layout.tsx`, пока `applicationStatus !== "APPROVED"` (`NOT_SUBMITTED`/`REJECTED` — форма, `PENDING` — экран ожидания с опросом каждые 15 с). Изменение данных авто из профиля открывает `/driver-application` и сбрасывает статус обратно на проверку.
- **Push**: Expo push-токен регистрируется для клиента и водителя; звуки `alarm.wav`, `arrived.wav`, каналы `orders-v2`, `order-status-v2`.
- Изменения API согласовывать с backend; не ломать существующий контракт.

## Принципы кода (обязательно)

- **Без дублирования (DRY).** Повторяющаяся логика — в одну общую функцию/хук/компонент. Перед написанием кода ищи, что уже есть (`components/common`, `lib`, хуки фич), и переиспользуй.
- **TypeScript без `any`**, типы ответов API в `*.types.ts`.
- **Данные с сервера — только через React Query** (`useQuery`/`useMutation` в `hooks/`), запросы — в `api/*.service.ts`; экраны не вызывают axios напрямую. После мутаций — `invalidateQueries`.
- **Ошибки**: через `withNormalizedError`; пользователю — понятный текст на русском, не «сырая» ошибка.
- **Без мусора**: никаких `console.log`, закомментированного кода, неиспользуемых импортов.
- **Минимальный дифф**, стиль как в соседнем коде; комментарии — только для неочевидного «почему».
- **Безопасность**: токены только в SecureStore (не в AsyncStorage); секреты и ключи — только через env/EAS secrets, не в git; не логировать токены, телефоны, коды.
- **Производительность**: без лишних ре-рендеров (`useMemo`/`useCallback` там, где это нужно), списки — через `FlatList`; геолокация — разумная частота, батарея водителя важна.
- **UX**: состояния загрузки/ошибки/пусто на каждом экране, disabled-кнопки во время запроса, safe area; отсутствие сети не должно «ронять» приложение.
- **Разрешения** (геолокация, уведомления): запрашивать с объяснением и корректно обрабатывать отказ.
- **Условная загрузка нативных модулей — через `await import(...)`, не `require(...)`.** `require` требует `eslint-disable` и это признак не современного кода. Пример: `expo-notifications` крашит Expo Go на Android уже на этапе загрузки модуля, поэтому его нельзя импортировать статически — `src/features/notifications/lib/safeNotifications.ts` (`loadNotifications()`) грузит его лениво через `await import("expo-notifications")` и возвращает `null` в неподдерживаемой среде. Это общий хелпер — переиспользуй его, не пиши вторую копию той же проверки в другом файле.
- Тексты интерфейса — на русском.

## Проверка перед сдачей

```bash
npx tsc --noEmit
npm run lint
```

Изменения UI/геолокации/push проверять на устройстве или эмуляторе; если не проверено — прямо об этом сказать.

## Git

- Conventional Commits на английском: `fix(orders): ...`, `feat(driver): ...`.
- Ветки: `feature/...` → `develop` (тест: сборки development/preview/staging) → `master` (прод: сборка production). Новая работа — в отдельной ветке от `develop`; в `master` попадает только проверенное на тесте (слияние `develop` → `master`). Напрямую в `master` не коммитить.
- Коммит/пуш — только по просьбе владельца. Не коммитить `.env`.
- `google-services.json` не хранится в git (`.gitignore`). Локально — файл в корне проекта (скачать из Firebase Console → Project settings → Android app). В EAS-сборках — файловая переменная `GOOGLE_SERVICES_JSON` (есть в development, preview, production). В `.env` её добавлять не нужно.
- API-ключи Firebase ограничивать в Google Cloud Console (пакет `kz.udrive.taxi` + SHA-1). Пакет `com.udrive.mobile` в Google Play занят — не возвращать. (Google Maps не используется — карты переведены на MapLibre.)

## Общение

- Владелец пишет на узбекском или русском — отвечать на языке собеседника, коротко и простыми словами.
- **Все `.md` файлы — только на русском.**

## Работа с agy

- Задачи выполняют агенты agy (скилл `agy`), Claude — оркестратор: бриф, проверка, отчёт.
- **Всегда сначала расходуй квоту Gemini**, и только когда она исчерпана — переходи на Claude/GPT. Не наоборот.
- Перед запуском: `agy-ts status` и `agy models` — список моделей меняется со временем (уже сменился один раз, 21.10: добавился `gemini-4-argon-*`, `claude-opus-4-6-thinking`/`claude-sonnet-4-6` заменились на `claude-opus-5-5-*`/`claude-sonnet-5-5-*`), не полагайся на зафиксированные здесь названия моделей — всегда проверяй `agy models` заново. На 21.10 лучшая Gemini-модель — `gemini-4-argon-high` (вместо недоступной ранее `gemini-3.1-pro-high`).
- Настроен резервный ключ `GEMINI_FALLBACK_TOKEN` (`C:\Users\Bahrom\.config\agy-ts\tokens.env`) — подключается автоматически, когда квота Antigravity исчерпана.
- Если квота agy закончилась — сообщить время восстановления и спросить владельца.

## Текущее состояние и задачи

- **Нужен heartbeat водителя**: сейчас координаты отправляются только при движении ≥20 м (`distanceInterval: 20` в `features/driver/services/locationTask.ts`). Стоящий водитель ничего не шлёт, и backend не может отличить закрытое приложение. План: отправлять сигнал каждые 30–60 с, пока водитель онлайн; backend хранит `lastSeenAt` и считает водителя офлайн после ~2 мин тишины.
- В коде есть отладочные `console.log` (например, в `lib/api/authInterceptor.ts`) — убрать при следующей правке этих файлов.
- Цена заказа пока фиксированная (400 ₸, задаётся на backend).
