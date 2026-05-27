# Pokémon TCG Collection App

Web-приложение для личной коллекции Pokémon TCG:

- каталог карт из Pokémon TCG API;
- фильтры по series, set, generation, rarity, full-art/illustration режиму;
- изображения карт из Pokémon TCG API;
- визуал покемона из PokeAPI по `nationalPokedexNumbers`;
- локальная коллекция в `localStorage`;
- расчет количества карт, сетов и примерной стоимости коллекции.

## Стек

- Next.js App Router
- React
- TypeScript
- Tailwind CSS
- Pokémon TCG API
- PokeAPI

## Быстрый запуск

```bash
npm install
cp .env.example .env.local
npm run dev
```

Открой:

```text
http://localhost:3000
```

## API-ключ Pokémon TCG API

Приложение может работать без ключа, но лимиты будут ниже. Для нормальной разработки добавь ключ в `.env.local`:

```env
POKEMON_TCG_API_KEY=your_key_here
```

Ключ используется только в server route handlers:

- `src/app/api/tcg/sets/route.ts`
- `src/app/api/tcg/cards/route.ts`

Не клади API-ключ в клиентские компоненты.

## Git-команды

```bash
git init
git add .
git commit -m "Initial Pokemon TCG collection app"
```

Дальше создай репозиторий на GitHub и подключи remote:

```bash
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/pokemon-tcg-collection-app.git
git push -u origin main
```

## Структура проекта

```text
src/
  app/
    api/
      pokemon/[id]/route.ts    # proxy к PokeAPI
      tcg/cards/route.ts       # proxy к Pokémon TCG API /cards
      tcg/sets/route.ts        # proxy к Pokémon TCG API /sets
    globals.css
    layout.tsx
    page.tsx
  components/
    CollectionApp.tsx          # основной UI
  lib/
    price.ts                   # извлечение market price
    tcg-api.ts                 # сборка запросов к TCG API
    types.ts                   # типы данных
```

## Следующий этап

1. Добавить авторизацию.
2. Перенести коллекцию из `localStorage` в Supabase/PostgreSQL.
3. Добавить состояние карты: Mint / Near Mint / Played.
4. Добавить экспорт коллекции в CSV/XLSX.
5. Добавить отдельные страницы `/sets`, `/sets/[id]`, `/cards/[id]`.
6. Добавить синхронизацию цен по расписанию.
