"use client";

import { useEffect, useMemo, useState } from "react";
import type { CollectionItem, PokemonVisual, TcgCard, TcgSet } from "@/lib/types";
import { currency, getMarketPrice } from "@/lib/price";

type ApiList<T> = {
  data: T[];
  page?: number;
  pageSize?: number;
  count?: number;
  totalCount?: number;
  error?: string;
};

type StoredCollectionItem = CollectionItem & {
  card: TcgCard;
};

type StoredCollection = Record<string, StoredCollectionItem>;

const COLLECTION_KEY = "pokemon-tcg-collection-v1";

const generationOptions = [
  { value: "all", label: "Все поколения" },
  { value: "gen1", label: "Gen I / 1–151" },
  { value: "gen2", label: "Gen II / 152–251" },
  { value: "gen3", label: "Gen III / 252–386" },
  { value: "gen4", label: "Gen IV / 387–493" },
  { value: "gen5", label: "Gen V / 494–649" },
  { value: "gen6", label: "Gen VI / 650–721" },
  { value: "gen7", label: "Gen VII / 722–809" },
  { value: "gen8", label: "Gen VIII / 810–905" },
  { value: "gen9", label: "Gen IX / 906–1025" },
];

const rarityOptions = [
  "All",
  "Common",
  "Uncommon",
  "Rare",
  "Rare Holo",
  "Ultra Rare",
  "Illustration Rare",
  "Special Illustration Rare",
  "Rare Secret",
  "Rare Rainbow",
  "Rare Shiny",
  "Rare Shiny GX",
];

const sortOptions = [
  { value: "set.releaseDate,number", label: "Сначала старые внутри сетов" },
  { value: "-set.releaseDate,number", label: "Сначала новые сеты" },
  { value: "name", label: "Название A–Z" },
];

function readStoredCollection(): StoredCollection {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(COLLECTION_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeStoredCollection(collection: StoredCollection) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(COLLECTION_KEY, JSON.stringify(collection));
}

function classNames(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

function getPokemonId(card: TcgCard) {
  return card.nationalPokedexNumbers?.[0] ?? null;
}

function getTypeStyle(type?: string) {
  const map: Record<string, string> = {
    Fire: "bg-orange-100 text-orange-700 ring-orange-200",
    Water: "bg-sky-100 text-sky-700 ring-sky-200",
    Grass: "bg-emerald-100 text-emerald-700 ring-emerald-200",
    Lightning: "bg-yellow-100 text-yellow-700 ring-yellow-200",
    Psychic: "bg-fuchsia-100 text-fuchsia-700 ring-fuchsia-200",
    Fighting: "bg-amber-100 text-amber-800 ring-amber-200",
    Darkness: "bg-slate-200 text-slate-800 ring-slate-300",
    Metal: "bg-zinc-100 text-zinc-700 ring-zinc-200",
    Dragon: "bg-indigo-100 text-indigo-700 ring-indigo-200",
    Colorless: "bg-slate-100 text-slate-700 ring-slate-200",
  };
  return type ? map[type] ?? "bg-slate-100 text-slate-700 ring-slate-200" : "bg-slate-100 text-slate-700 ring-slate-200";
}

function CardImage({ src, alt, className }: { src?: string; alt: string; className: string }) {
  const [error, setError] = useState(false);

  if (!src || error) {
    return (
      <div className={classNames("flex items-center justify-center rounded-2xl bg-slate-100 text-3xl text-slate-400", className)}>
        🖼️
      </div>
    );
  }

  return <img src={src} alt={alt} className={className} onError={() => setError(true)} loading="lazy" />;
}

function StatCard({ label, value, helper, icon }: { label: string; value: string | number; helper: string; icon: string }) {
  return (
    <div className="rounded-3xl border border-white/70 bg-white/80 p-4 shadow-sm backdrop-blur-xl">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-slate-500">{label}</p>
          <p className="mt-1 text-2xl font-black text-slate-950">{value}</p>
          <p className="mt-1 text-sm text-slate-500">{helper}</p>
        </div>
        <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-violet-100 text-lg">{icon}</span>
      </div>
    </div>
  );
}

function SelectField({ label, value, onChange, options }: { label: string; value: string; onChange: (value: string) => void; options: Array<string | { value: string; label: string }> }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-500">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-3 text-sm font-semibold text-slate-800 outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
      >
        {options.map((option) => {
          const value = typeof option === "string" ? option : option.value;
          const label = typeof option === "string" ? option : option.label;
          return <option key={value} value={value}>{label}</option>;
        })}
      </select>
    </label>
  );
}

function CardTile({ card, owned, onAdd, onSelect, selected }: { card: TcgCard; owned: number; onAdd: (card: TcgCard) => void; onSelect: (card: TcgCard) => void; selected: boolean }) {
  const price = getMarketPrice(card);
  const firstType = card.types?.[0];

  return (
    <article className={classNames(
      "group overflow-hidden rounded-3xl border bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl",
      selected ? "border-violet-400 ring-4 ring-violet-100" : "border-slate-200"
    )}>
      <button type="button" onClick={() => onSelect(card)} className="block w-full text-left">
        <div className="relative bg-gradient-to-br from-slate-100 to-slate-200 p-4">
          <CardImage src={card.images?.large || card.images?.small} alt={card.name} className="mx-auto h-72 object-contain drop-shadow-xl transition duration-300 group-hover:scale-105" />
          <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-slate-700 shadow-sm">{card.set.name}</span>
          {owned > 0 ? <span className="absolute right-4 top-4 rounded-full bg-violet-600 px-3 py-1 text-xs font-black text-white shadow-sm">Owned ×{owned}</span> : null}
        </div>
      </button>
      <div className="space-y-4 p-4">
        <div>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="truncate text-lg font-black text-slate-950">{card.name}</h3>
              <p className="mt-1 text-sm text-slate-500">#{card.number} · {card.rarity || "No rarity"}</p>
            </div>
            <p className="shrink-0 rounded-xl bg-emerald-50 px-2.5 py-1 text-sm font-black text-emerald-700">{currency(price)}</p>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {firstType ? <span className={classNames("rounded-full px-2.5 py-1 text-xs font-bold ring-1", getTypeStyle(firstType))}>{firstType}</span> : null}
            {card.subtypes?.slice(0, 2).map((subtype) => (
              <span key={subtype} className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600">{subtype}</span>
            ))}
          </div>
        </div>
        <button
          type="button"
          onClick={() => onAdd(card)}
          className="w-full rounded-2xl bg-slate-950 px-4 py-3 text-sm font-black text-white transition hover:bg-violet-700"
        >
          + Добавить в коллекцию
        </button>
      </div>
    </article>
  );
}

function PokemonPanel({ card, owned, onAdd, onRemove }: { card: TcgCard | null; owned: number; onAdd: (card: TcgCard) => void; onRemove: (cardId: string) => void }) {
  const [pokemon, setPokemon] = useState<PokemonVisual | null>(null);
  const [loading, setLoading] = useState(false);
  const pokemonId = card ? getPokemonId(card) : null;

  useEffect(() => {
    let cancelled = false;
    setPokemon(null);

    if (!pokemonId) return;

    setLoading(true);
    fetch(`/api/pokemon/${pokemonId}`)
      .then((response) => response.json())
      .then((payload) => {
        if (!cancelled) setPokemon(payload.data ?? null);
      })
      .catch(() => {
        if (!cancelled) setPokemon(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [pokemonId]);

  if (!card) {
    return (
      <section className="rounded-3xl border border-white/70 bg-white/80 p-5 shadow-sm backdrop-blur-xl">
        <p className="text-sm text-slate-500">Выбери карту, чтобы увидеть визуал покемона.</p>
      </section>
    );
  }

  const price = getMarketPrice(card);
  const firstType = card.types?.[0];

  return (
    <section className="overflow-hidden rounded-3xl border border-white/70 bg-white/85 shadow-xl backdrop-blur-xl">
      <div className="bg-gradient-to-br from-violet-100 via-white to-orange-100 p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-black uppercase tracking-wide text-violet-600">Pokémon visualizer</p>
            <h2 className="mt-1 text-2xl font-black text-slate-950">{card.name}</h2>
            <p className="text-sm text-slate-500">{pokemonId ? `National Dex #${pokemonId}` : "Нет National Dex ID"}</p>
          </div>
          {firstType ? <span className={classNames("rounded-full px-3 py-1 text-xs font-black ring-1", getTypeStyle(firstType))}>{firstType}</span> : null}
        </div>
        <div className="mt-5 grid grid-cols-[1fr_120px] items-end gap-3">
          <CardImage src={card.images?.large || card.images?.small} alt={card.name} className="h-72 object-contain drop-shadow-2xl" />
          {loading ? (
            <div className="h-32 animate-pulse rounded-3xl bg-white/70" />
          ) : (
            <CardImage src={pokemon?.artwork ?? undefined} alt={pokemon?.name ?? card.name} className="h-32 object-contain drop-shadow-xl" />
          )}
        </div>
      </div>

      <div className="space-y-4 p-5">
        <div className="grid grid-cols-2 gap-3">
          <InfoBox label="Set" value={card.set.name} />
          <InfoBox label="Market" value={currency(price)} accent="green" />
          <InfoBox label="Rarity" value={card.rarity || "—"} />
          <InfoBox label="Owned" value={`×${owned}`} accent="violet" />
        </div>

        {pokemon ? (
          <div className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
            <p className="font-black capitalize text-slate-900">{pokemon.name}</p>
            <p className="mt-1">Types: {pokemon.types.join(", ")} · Height: {pokemon.height} · Weight: {pokemon.weight}</p>
          </div>
        ) : null}

        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={() => onAdd(card)} className="rounded-2xl bg-violet-600 px-4 py-3 text-sm font-black text-white transition hover:bg-violet-700">+ В коллекцию</button>
          <button type="button" onClick={() => onRemove(card.id)} disabled={!owned} className="rounded-2xl bg-slate-100 px-4 py-3 text-sm font-black text-slate-700 transition hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-40">− Убрать</button>
        </div>
      </div>
    </section>
  );
}

function InfoBox({ label, value, accent }: { label: string; value: string; accent?: "green" | "violet" }) {
  return (
    <div className="rounded-2xl bg-slate-100 p-3">
      <p className="text-xs font-bold uppercase tracking-wide text-slate-500">{label}</p>
      <p className={classNames("mt-1 line-clamp-2 font-black", accent === "green" && "text-emerald-700", accent === "violet" && "text-violet-700", !accent && "text-slate-950")}>{value}</p>
    </div>
  );
}

function CollectionPanel({ collection, onSelect, onAdd, onRemove, onClear }: { collection: StoredCollection; onSelect: (card: TcgCard) => void; onAdd: (card: TcgCard) => void; onRemove: (cardId: string) => void; onClear: () => void }) {
  const items = Object.values(collection).sort((a, b) => b.quantity - a.quantity);

  return (
    <section className="rounded-3xl border border-white/70 bg-white/85 p-5 shadow-sm backdrop-blur-xl">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-black text-slate-950">Моя коллекция</h2>
          <p className="text-sm text-slate-500">Карты сохраняются в браузере</p>
        </div>
        {items.length ? <button type="button" onClick={onClear} className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-black text-rose-700 hover:bg-rose-100">Очистить</button> : null}
      </div>

      <div className="mt-4 space-y-3">
        {items.length ? items.map((item) => {
          const card = item.card;
          return (
            <div key={card.id} className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
              <button type="button" onClick={() => onSelect(card)} className="shrink-0">
                <CardImage src={card.images?.small || card.images?.large} alt={card.name} className="h-20 w-14 object-contain" />
              </button>
              <div className="min-w-0 flex-1">
                <p className="truncate font-black text-slate-950">{card.name}</p>
                <p className="truncate text-sm text-slate-500">{card.set.name} · {currency(getMarketPrice(card))}</p>
                <p className="mt-1 text-xs font-bold text-emerald-700">Total: {currency(getMarketPrice(card) * item.quantity)}</p>
              </div>
              <div className="flex items-center gap-2 rounded-full bg-slate-100 p-1">
                <button type="button" onClick={() => onRemove(card.id)} className="rounded-full bg-white px-2 py-1 font-black shadow-sm">−</button>
                <span className="w-6 text-center text-sm font-black">{item.quantity}</span>
                <button type="button" onClick={() => onAdd(card)} className="rounded-full bg-white px-2 py-1 font-black shadow-sm">+</button>
              </div>
            </div>
          );
        }) : (
          <div className="rounded-2xl bg-slate-100 p-5 text-center text-sm text-slate-500">Пока коллекция пустая. Найди карту в каталоге и нажми «Добавить».</div>
        )}
      </div>
    </section>
  );
}

export default function CollectionApp() {
  const [sets, setSets] = useState<TcgSet[]>([]);
  const [cards, setCards] = useState<TcgCard[]>([]);
  const [selectedCard, setSelectedCard] = useState<TcgCard | null>(null);
  const [collection, setCollection] = useState<StoredCollection>({});
  const [loadingSets, setLoadingSets] = useState(true);
  const [loadingCards, setLoadingCards] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const [search, setSearch] = useState("");
  const [series, setSeries] = useState("Scarlet & Violet");
  const [setId, setSetId] = useState("");
  const [generation, setGeneration] = useState("all");
  const [rarity, setRarity] = useState("All");
  const [artMode, setArtMode] = useState("all");
  const [orderBy, setOrderBy] = useState("-set.releaseDate,number");

  useEffect(() => {
    setCollection(readStoredCollection());
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoadingSets(true);
    fetch("/api/tcg/sets?pageSize=250")
      .then((response) => response.json())
      .then((payload: ApiList<TcgSet>) => {
        if (!cancelled) setSets(payload.data ?? []);
      })
      .catch(() => {
        if (!cancelled) setSets([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingSets(false);
      });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      void loadCards(1);
    }, 250);
    return () => window.clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, series, setId, generation, rarity, artMode, orderBy]);

  async function loadCards(nextPage = page) {
    setLoadingCards(true);
    setError(null);
    setPage(nextPage);

    const params = new URLSearchParams({
      page: String(nextPage),
      pageSize: "24",
      orderBy,
    });

    if (search.trim()) params.set("search", search.trim());
    if (setId) params.set("setId", setId);
    else if (series !== "All") params.set("series", series);
    if (generation !== "all") params.set("generation", generation);
    if (rarity !== "All") params.set("rarity", rarity);
    if (artMode !== "all") params.set("artMode", artMode);

    try {
      const response = await fetch(`/api/tcg/cards?${params.toString()}`);
      const payload: ApiList<TcgCard> = await response.json();
      if (!response.ok || payload.error) throw new Error(payload.error || "Не удалось загрузить карты");
      setCards(payload.data ?? []);
      setTotalCount(payload.totalCount ?? 0);
      setSelectedCard((current) => current ?? payload.data?.[0] ?? null);
    } catch (event) {
      const message = event instanceof Error ? event.message : "Не удалось загрузить карты";
      setError(message);
      setCards([]);
    } finally {
      setLoadingCards(false);
    }
  }

  function addCard(card: TcgCard) {
    setSelectedCard(card);
    setCollection((current) => {
      const next: StoredCollection = {
        ...current,
        [card.id]: {
          cardId: card.id,
          card,
          quantity: (current[card.id]?.quantity ?? 0) + 1,
          condition: current[card.id]?.condition ?? "Near Mint",
          note: current[card.id]?.note,
        },
      };
      writeStoredCollection(next);
      return next;
    });
  }

  function removeCard(cardId: string) {
    setCollection((current) => {
      const existing = current[cardId];
      if (!existing) return current;
      const next = { ...current };
      const quantity = existing.quantity - 1;
      if (quantity <= 0) delete next[cardId];
      else next[cardId] = { ...existing, quantity };
      writeStoredCollection(next);
      return next;
    });
  }

  function clearCollection() {
    setCollection({});
    writeStoredCollection({});
  }

  const seriesOptions = useMemo(() => {
    return ["All", ...Array.from(new Set(sets.map((set) => set.series))).sort()];
  }, [sets]);

  const visibleSets = useMemo(() => {
    return sets.filter((set) => series === "All" || set.series === series);
  }, [sets, series]);

  const collectionItems = Object.values(collection);
  const collectionCardsCount = collectionItems.reduce((sum, item) => sum + item.quantity, 0);
  const collectionValue = collectionItems.reduce((sum, item) => sum + getMarketPrice(item.card) * item.quantity, 0);
  const uniqueSets = new Set(collectionItems.map((item) => item.card.set.id)).size;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950">
      <div className="fixed inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,_#ede9fe,_transparent_38%),linear-gradient(135deg,_#f8fafc,_#eef2ff_45%,_#fff7ed)]" />

      <header className="border-b border-white/70 bg-white/75 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 py-7 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-violet-100 px-3 py-1 text-sm font-black text-violet-700">✨ Pokémon TCG Collection</div>
            <h1 className="mt-3 max-w-3xl text-3xl font-black tracking-tight md:text-5xl">Каталог карт, сеты, поколения и твоя личная коллекция</h1>
            <p className="mt-3 max-w-2xl text-base text-slate-600">Ищи карты из разных серий, добавляй их в коллекцию, смотри стоимость и визуал покемона из PokeAPI.</p>
          </div>
          <div className="grid grid-cols-3 gap-3 lg:w-[520px]">
            <StatCard icon="💳" label="Cards" value={collectionCardsCount} helper="в коллекции" />
            <StatCard icon="💰" label="Value" value={currency(collectionValue)} helper="market estimate" />
            <StatCard icon="🧩" label="Sets" value={uniqueSets} helper="покрыто" />
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-7xl gap-6 px-5 py-6 lg:grid-cols-[1fr_390px]">
        <section className="space-y-5">
          <div className="rounded-3xl border border-white/70 bg-white/85 p-4 shadow-sm backdrop-blur-xl">
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
              <label className="block xl:col-span-2">
                <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-500">Поиск</span>
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Charizard, Pikachu, Lugia..."
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
                />
              </label>
              <SelectField label="Series" value={series} onChange={(value) => { setSeries(value); setSetId(""); }} options={seriesOptions} />
              <SelectField label="Set" value={setId} onChange={setSetId} options={[{ value: "", label: loadingSets ? "Загрузка сетов..." : "Все сеты" }, ...visibleSets.map((set) => ({ value: set.id, label: set.name }))]} />
              <SelectField label="Generation" value={generation} onChange={setGeneration} options={generationOptions} />
              <SelectField label="Rarity" value={rarity} onChange={setRarity} options={rarityOptions} />
              <SelectField label="Art mode" value={artMode} onChange={setArtMode} options={[{ value: "all", label: "Все карты" }, { value: "fullart", label: "Full Art / Illustration" }]} />
              <SelectField label="Sort" value={orderBy} onChange={setOrderBy} options={sortOptions} />
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-slate-500">Найдено в API: {totalCount || "—"}</p>
              <button
                type="button"
                onClick={() => { setSearch(""); setSeries("Scarlet & Violet"); setSetId(""); setGeneration("all"); setRarity("All"); setArtMode("all"); setOrderBy("-set.releaseDate,number"); }}
                className="rounded-2xl bg-slate-100 px-4 py-2 text-sm font-black text-slate-700 hover:bg-slate-200"
              >
                Сбросить фильтры
              </button>
            </div>
          </div>

          {error ? <div className="rounded-3xl border border-rose-200 bg-rose-50 p-4 text-sm font-bold text-rose-700">{error}</div> : null}

          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-black">Каталог карт</h2>
              <p className="text-sm text-slate-500">Клик по карте открывает карточку и покемона справа.</p>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => loadCards(Math.max(1, page - 1))} disabled={page <= 1 || loadingCards} className="rounded-2xl bg-white px-4 py-2 text-sm font-black shadow-sm ring-1 ring-slate-200 disabled:opacity-40">Назад</button>
              <button type="button" onClick={() => loadCards(page + 1)} disabled={loadingCards || cards.length < 24} className="rounded-2xl bg-white px-4 py-2 text-sm font-black shadow-sm ring-1 ring-slate-200 disabled:opacity-40">Дальше</button>
            </div>
          </div>

          {loadingCards ? (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => <div key={index} className="h-[460px] animate-pulse rounded-3xl bg-white/70" />)}
            </div>
          ) : cards.length ? (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {cards.map((card) => (
                <CardTile key={card.id} card={card} owned={collection[card.id]?.quantity ?? 0} onAdd={addCard} onSelect={setSelectedCard} selected={selectedCard?.id === card.id} />
              ))}
            </div>
          ) : (
            <div className="rounded-3xl bg-white/80 p-8 text-center text-slate-500 shadow-sm">Карт не найдено. Попробуй убрать часть фильтров.</div>
          )}
        </section>

        <aside className="space-y-5 lg:sticky lg:top-5 lg:self-start">
          <PokemonPanel card={selectedCard} owned={selectedCard ? collection[selectedCard.id]?.quantity ?? 0 : 0} onAdd={addCard} onRemove={removeCard} />
          <CollectionPanel collection={collection} onSelect={setSelectedCard} onAdd={addCard} onRemove={removeCard} onClear={clearCollection} />
          <section className="rounded-3xl border border-slate-200 bg-slate-950 p-5 text-white shadow-sm">
            <h3 className="font-black">Git roadmap</h3>
            <p className="mt-1 text-sm text-slate-300">MVP хранит коллекцию локально. Следующий шаг — Supabase/Auth, чтобы коллекция была доступна с любого устройства.</p>
          </section>
        </aside>
      </main>
    </div>
  );
}
