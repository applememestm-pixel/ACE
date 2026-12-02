# ACE

Общее ядро оформления для CeZeOs, Aquamarine и других приложений. Версия 0.1.0 использует формат ZIP `.aqtheme` версии 1. Ядро работает с Blob и ES-модулями. Установка npm необязательна.

## Как подключить

Подключите пакет по тегу GitHub `v0.1.0` или разместите `src/` в своём приложении. Импортируйте `createAce` из входного модуля и передайте адаптер.

```js
import { createAce } from './ace/src/index.js';

const ace = await createAce({
  read: () => themeStore.load(),
  write: record => themeStore.replaceAtomically(record),
  apply: theme => productAppearance.render(theme),
});

await ace.stage(file); // Проверка пакета и предпросмотр
await ace.commit();    // Сохранение после подтверждения
// Также доступны undo без записи (cancel) и откат версии (rollback).
```

`read` возвращает `{ current?, previous? }` с объектами Blob. `write` сохраняет запись целиком. `apply` получает проверенную тему или `null` для штатного оформления. Адаптер отображает ресурсы в своей платформе, проверяет их нативный декодер при необходимости и не меняет доверенные индикаторы. Импорт, экспорт, токены, палитры и проверка ресурсов доступны отдельно. Ресурсы, сетевые ключи, настройки аккаунта и ID принадлежат приложениям.

- Контракт архива лежит в `docs/manifest-v1.schema.json` и `docs/theme-v1.schema.json`.
- Исходные адаптеры находятся в CeZeOs `public/ace.js` и Aquamarine `crates/aqua-client-ui/ui/src/lib/theme.ts`.
- В 0.1.0 эти приложения сохраняют свои текущие внедрения. Новые интеграции используют API этого репозитория.
- Демонстрация находится в `demo/index.html`. Для разработки запустите `python3 -m http.server 8080` из корня.

Демонстрация с версии 0.1.1 использует полный редактор адаптера CeZeOs. Пересобрать её можно командой `bash tools/build-demo.sh /path/to/CeZeOs` при доступном `esbuild`. Минимальный пример подключения остался в `demo/adapter-example.js`.
