export type Character = {
  id: string;
  name: string;
  species: string;
  description: string;
  portrait: number;
};

export type Relation = { parent: string; child: string };
export type Genealogy = { characters: Character[]; relations: Relation[] };

const original: Genealogy = {
  characters: [
    { id: 'spike', name: 'Шип', species: 'Угольная жаба', portrait: 0,
      description: 'Освещает путь янтарными усиками. Ночью уходит из укрытия к тёплым камням.' },
    { id: 'luma', name: 'Лума', species: 'Гребенчатая жаба', portrait: 1,
      description: 'Живёт у тёплых ключей. Во время дождя её спинной гребень светится зелёным.' },
    { id: 'spark', name: 'Искра', species: 'Веерная жаба', portrait: 2,
      description: 'Собирает светящиеся камни у тёплых ключей. В сумерках её веер светится так же ярко, как камни у входа в нору.' },
    { id: 'pix', name: 'Пикс', species: 'Жаба со световыми усиками', portrait: 3,
      description: 'У молодого Пикса четыре световых усика. Когда он замирает, их легко принять за светлячков.' },
    { id: 'ray', name: 'Лучик', species: 'Янтарная жаба', portrait: 4,
      description: 'Предпочитает открытые тёплые камни. Две тонкие перепонки за глазами улавливают движение воздуха.' },
  ],
  relations: [
    { parent: 'spike', child: 'spark' },
    { parent: 'luma', child: 'spark' },
    { parent: 'spark', child: 'pix' },
    { parent: 'spark', child: 'ray' },
  ],
};


const additions = [
  { id: 'toad-18', name: 'Рубин', species: 'Рубиновая жаба', portrait: 24, description: 'Как у Шипа, над тёмно-красной спиной покачиваются круглые огоньки.' },
  { id: 'toad-22', name: 'Сумрак', species: 'Сумеречная жаба', portrait: 28, description: 'На угольной спине особенно хорошо видны четыре светлых фонарика.' },
  { id: 'toad-3', name: 'Златик', species: 'Золотистая жаба', portrait: 9, description: 'На концах усиков горят золотые шарики. По вечерам их видно с другого берега.' },
  { id: 'toad-14', name: 'Терн', species: 'Игольчатая жаба', portrait: 20, description: 'Вместо круглых огоньков на бордовой спине светятся кончики иголок.' },
  { id: 'toad-8', name: 'Капля', species: 'Капельная жаба', portrait: 14, description: 'На тёмной коже мерцают голубые пятна в тон огонькам усиков.' },
  { id: 'toad-11', name: 'Факел', species: 'Пламенная жаба', portrait: 17, description: 'Золотые фонарики заострились и похожи на язычки пламени.' },
  { id: 'toad-28', name: 'Бусинка', species: 'Жемчужная жаба', portrait: 34, description: 'Круглые фонарики, как у Пикса, переливаются перламутром.' },
  { id: 'toad-25', name: 'Вьюнок', species: 'Вьюнковая жаба', portrait: 31, description: 'Голубые усики завиваются кольцами, когда жаба ныряет.' },
  { id: 'toad-0', name: 'Бриз', species: 'Нитчатая жаба', portrait: 6, description: 'Усы вытянулись в тонкие нити и дрожат от малейшего ветерка.' },
  { id: 'toad-6', name: 'Крошка', species: 'Крапчатая жаба', portrait: 12, description: 'Жемчужные огоньки светятся прямо на спине, без длинных стебельков.' },
  { id: 'toad-16', name: 'Иней', species: 'Снежная жаба', portrait: 22, description: 'На светлой крапчатой спине выросли тонкие ледяные веточки.' },
  { id: 'toad-21', name: 'Полоска', species: 'Полосатая жаба', portrait: 27, description: 'От Лучика достались янтарный окрас и длинные узкие перепонки за глазами.' },
  { id: 'toad-26', name: 'Топаз', species: 'Кристальная жаба', portrait: 32, description: 'На золотистой спине вдоль тёмных полос тянется ряд янтарных кристаллов.' },
  { id: 'toad-5', name: 'Медянка', species: 'Медная жаба', portrait: 11, description: 'Длинные перепонки цвета меди складываются вдоль спины перед прыжком.' },
  { id: 'toad-15', name: 'Сота', species: 'Медовая жаба', portrait: 21, description: 'Янтарные пластинки гребня плотно прилегают друг к другу, как пчелиные соты.' },
  { id: 'toad-29', name: 'Магма', species: 'Вулканическая жаба', portrait: 35, description: 'Медные перепонки стали ярко-оранжевыми. В сумерках они похожи на потоки лавы.' },
  { id: 'toad-2', name: 'Парус', species: 'Алая жаба', portrait: 8, description: 'Огненные перепонки срослись в один большой красный парус.' },
  { id: 'toad-24', name: 'Зорька', species: 'Рассветная жаба', portrait: 30, description: 'Светло-розовый веер раскрывается на рассвете, как у Искры.' },
  { id: 'toad-7', name: 'Орхидея', species: 'Цветочная жаба', portrait: 13, description: 'Лепестки на спине собираются в один крупный розовый цветок.' },
  { id: 'toad-4', name: 'Астра', species: 'Лепестковая жаба', portrait: 10, description: 'Розовый веер стал лиловым, но на нём остались светлые жилки.' },
  { id: 'toad-27', name: 'Мотылёк', species: 'Крылатая жаба', portrait: 33, description: 'Лиловые перепонки покрыты светящимися точками и напоминают крылья бабочки.' },
  { id: 'toad-20', name: 'Пёрышко', species: 'Перьевая жаба', portrait: 26, description: 'Лиловые лепестки рассеклись на мягкие перья.' },
  { id: 'toad-9', name: 'Мята', species: 'Волнистая жаба', portrait: 15, description: 'Зелёный гребень идёт волнами от затылка до самых задних лап.' },
  { id: 'toad-17', name: 'Хвоя', species: 'Хвойная жаба', portrait: 23, description: 'Зелёный гребень разделился на узкие веточки с парными листочками.' },
  { id: 'toad-23', name: 'Листок', species: 'Жилковая жаба', portrait: 29, description: 'В зелёном веере проступает золотистая сетка жилок.' },
  { id: 'toad-12', name: 'Вайя', species: 'Папоротниковая жаба', portrait: 18, description: 'Зелёные веточки на спине сворачиваются в спираль перед дождём.' },
  { id: 'toad-13', name: 'Лазурь', species: 'Златокрылая жаба', portrait: 19, description: 'Тонкие золотые жилки рассекают синие перепонки.' },
  { id: 'toad-1', name: 'Почка', species: 'Ростковая жаба', portrait: 7, description: 'На месте резных листьев весной распускаются круглые листочки.' },
  { id: 'toad-10', name: 'Скала', species: 'Скалистая жаба', portrait: 16, description: 'Острые зубцы гребня отливают синим в лунном свете.' },
  { id: 'toad-19', name: 'Прибой', species: 'Приливная жаба', portrait: 25, description: 'Между синими зубцами натянута перепонка, похожая на гребень волны.' },
];
const branches = [
  { parent: 'toad-25', child: 'toad-0' },
  { parent: 'toad-12', child: 'toad-1' },
  { parent: 'toad-29', child: 'toad-2' },
  { parent: 'toad-18', child: 'toad-3' },
  { parent: 'toad-24', child: 'toad-4' },
  { parent: 'toad-21', child: 'toad-5' },
  { parent: 'toad-28', child: 'toad-6' },
  { parent: 'toad-24', child: 'toad-7' },
  { parent: 'toad-22', child: 'toad-8' },
  { parent: 'luma', child: 'toad-9' },
  { parent: 'luma', child: 'toad-10' },
  { parent: 'toad-3', child: 'toad-11' },
  { parent: 'toad-17', child: 'toad-12' },
  { parent: 'toad-23', child: 'toad-13' },
  { parent: 'toad-18', child: 'toad-14' },
  { parent: 'toad-26', child: 'toad-15' },
  { parent: 'toad-6', child: 'toad-16' },
  { parent: 'toad-9', child: 'toad-17' },
  { parent: 'spike', child: 'toad-18' },
  { parent: 'toad-10', child: 'toad-19' },
  { parent: 'toad-4', child: 'toad-20' },
  { parent: 'ray', child: 'toad-21' },
  { parent: 'toad-18', child: 'toad-22' },
  { parent: 'toad-9', child: 'toad-23' },
  { parent: 'spark', child: 'toad-24' },
  { parent: 'toad-8', child: 'toad-25' },
  { parent: 'ray', child: 'toad-26' },
  { parent: 'toad-4', child: 'toad-27' },
  { parent: 'pix', child: 'toad-28' },
  { parent: 'toad-5', child: 'toad-29' },
];

const base = original.characters;
const characters = [
  ...base.slice(0, 2), ...additions.slice(0, 4), ...base.slice(2), ...additions.slice(4),
];
export const demo: Genealogy = { characters, relations: [...original.relations, ...branches] };

const storageKey = 'cosmic-zoo-genealogy-demo-v1';

export function loadGenealogy(): Genealogy {
  try {
    const stored = localStorage.getItem(storageKey);
    if (stored) {
      const data = JSON.parse(stored);
      if (JSON.stringify(data) === JSON.stringify(original)) return demo;
      if (Array.isArray(data.characters) && Array.isArray(data.relations)) {
        return { ...data, relations: directRelations(data.relations) };
      }
    }
  } catch {
    // The demo also works when browser storage is unavailable.
  }
  return demo;
}

export function saveGenealogy(data: Genealogy) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(data));
  } catch {
    // Keep the active tree usable even when browser storage is full or disabled.
  }
}

function reaches(from: string, to: string, relations: Relation[], ignore?: Relation) {
  const descendants = [from];
  const visited = new Set<string>();
  while (descendants.length) {
    const current = descendants.pop()!;
    if (current === to) return true;
    if (visited.has(current)) continue;
    visited.add(current);
    for (const relation of relations) {
      if (relation !== ignore && relation.parent === current) descendants.push(relation.child);
    }
  }
  return false;
}

export function directRelations(relations: Relation[]) {
  const unique = [...new Map(relations.map((relation) => [
    JSON.stringify([relation.parent, relation.child]), relation,
  ])).values()];
  return unique.filter((relation) => !reaches(relation.parent, relation.child, unique, relation));
}

export function relationError({ parent, child }: Relation, relations: Relation[]) {
  if (parent === child) return 'Выберите другого персонажа.';
  if (relations.some((relation) => relation.parent === parent && relation.child === child)) {
    return 'Эта связь уже есть в дереве.';
  }
  if (reaches(child, parent, relations)) return 'Такая связь замкнёт родословную в круг.';
  if (reaches(parent, child, relations)) {
    return 'Эти персонажи уже связаны через другое поколение. Выберите прямого ребёнка.';
  }
  return '';
}

export const cardWidth = 164;
const cardHeight = 126;
const columnPitch = 196;
const top = 29;

type TreeNode = { character: Character; x: number; y: number };
type Connector = { path: string; head: string; parent: string; child: string };

export function layoutTree({ characters, relations }: Genealogy) {
  const characterIds = new Set(characters.map(({ id }) => id));
  const parents = new Map(characters.map(({ id }) => [
    id, relations.filter(({ parent, child }) => child === id && characterIds.has(parent)).map(({ parent }) => parent),
  ]));
  const levels = new Map<string, number>();
  function level(id: string, stack = new Set<string>()): number {
    const cached = levels.get(id);
    if (cached !== undefined) return cached;
    if (stack.has(id)) return 0;
    const next = new Set(stack).add(id);
    const generation = Math.max(0, ...(parents.get(id) ?? []).map((parent) => level(parent, next) + 1));
    levels.set(id, generation);
    return generation;
  }

  const rows: Character[][] = [];
  for (const character of characters) {
    const generation = level(character.id);
    (rows[generation] ??= []).push(character);
  }
  const routeTracks = new Map<number, number>();
  function reserveTrack(row: number) {
    const track = routeTracks.get(row) ?? 0;
    routeTracks.set(row, track + 1);
    return track;
  }
  let outerCount = 0;
  const routes = relations.flatMap(({ parent, child }) => {
    if (!characterIds.has(parent) || !characterIds.has(child)) return [];
    const parentRow = level(parent);
    const childRow = level(child);
    if (parentRow >= childRow) return [];
    reserveTrack(parentRow);
    if (childRow !== parentRow + 1) reserveTrack(childRow - 1);
    const outer = childRow === parentRow + 1 ? null : outerCount++;
    return [{ parent, child, parentRow, childRow, outer }];
  });
  const rowTops: number[] = [];
  let rowTop = top;
  for (let row = 0; row < rows.length; row++) {
    rowTops.push(rowTop);
    const tracks = routeTracks.get(row) ?? 0;
    rowTop += cardHeight + Math.max(48, 24 + tracks * 6, tracks * 10 - 12);
  }
  const widestRow = Math.max(1, ...rows.map((row) => row.length));
  const cardArea = (widestRow - 1) * columnPitch + cardWidth;
  const width = Math.max(580, cardArea + 94 + Math.ceil(outerCount / 2) * 30);
  const height = Math.max(400, (rowTops.at(-1) ?? top) + cardHeight + top);
  const nodes: TreeNode[] = rows.flatMap((row, generation) => row.map((character, index) => ({
    character,
    x: width / 2 + (index - (row.length - 1) / 2) * columnPitch,
    y: rowTops[generation],
  })));
  const byId = new Map(nodes.map((node) => [node.character.id, node]));
  type Route = typeof routes[number];
  function ports(side: 'parent' | 'child') {
    const result = new Map<Route, number>();
    const grouped = new Map<string, Route[]>();
    for (const route of routes) {
      const id = route[side];
      if (!grouped.has(id)) grouped.set(id, []);
      grouped.get(id)!.push(route);
    }
    const other = side === 'parent' ? 'child' : 'parent';
    for (const [id, group] of grouped) {
      const node = byId.get(id)!;
      group.sort((left, right) => byId.get(left[other])!.x - byId.get(right[other])!.x);
      const aligned = group.findIndex((route) => route.outer === null && byId.get(route[other])!.x === node.x);
      const center = aligned < 0 ? (group.length - 1) / 2 : aligned;
      const maxOffset = Math.max(center, group.length - 1 - center, 1);
      const spacing = Math.min(25, (cardWidth / 2 - 15) / maxOffset);
      for (const [index, route] of group.entries()) {
        result.set(route, node.x + (index - center) * spacing);
      }
    }
    return result;
  }
  const exits = ports('parent');
  const entrances = ports('child');
  const lanesByRow = new Map<number, [number, number][][]>();
  function bendHeight(row: number, from: number, to: number) {
    const interval: [number, number] = [Math.min(from, to), Math.max(from, to)];
    const lanes = lanesByRow.get(row) ?? [];
    lanesByRow.set(row, lanes);
    let index = lanes.findIndex((lane) =>
      lane.every(([left, right]) => interval[1] + 6 < left || interval[0] - 6 > right));
    if (index < 0) index = lanes.length;
    (lanes[index] ??= []).push(interval);
    const mid = (rowTops[row] + cardHeight + rowTops[row + 1]) / 2;
    const offset = Math.ceil(index / 2) * (index % 2 ? -10 : 10);
    return mid + offset;
  }
  const connectors: Connector[] = routes.map((route) => {
    const { parent, child, parentRow, childRow, outer } = route;
    const startX = exits.get(route)!;
    const startY = rowTops[parentRow] + cardHeight;
    const x = entrances.get(route)!;
    const y = rowTops[childRow] - 2;
    let path = `M ${startX} ${startY}`;
    if (outer !== null) {
      const direction = outer % 2 ? -1 : 1;
      const sideX = width / 2 + direction * (cardArea / 2 + 22 + Math.floor(outer / 2) * 15);
      path += ` V ${bendHeight(parentRow, startX, sideX)} H ${sideX} V ${bendHeight(childRow - 1, sideX, x)} H ${x}`;
    } else if (startX !== x) {
      path += ` V ${bendHeight(parentRow, startX, x)} H ${x}`;
    }
    return {
      path: `${path} V ${y}`,
      head: `M ${x - 4} ${y - 5} L ${x} ${y} L ${x + 4} ${y - 5}`,
      parent,
      child,
    };
  });
  return { width, height, nodes, connectors };
}
