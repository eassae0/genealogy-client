import assert from 'node:assert/strict';
import test from 'node:test';
import { demo, directRelations, layoutTree, relationError } from '../src/genealogy.ts';

test('разрешает новую прямую связь без цикла', () => {
  assert.equal(relationError({ parent: 'pix', child: 'ray' }, demo.relations), '');
});

test('отклоняет связь с собой, дубликат и цикл', () => {
  assert.match(relationError({ parent: 'spark', child: 'spark' }, demo.relations), /другого персонажа/u);
  assert.match(relationError({ parent: 'spark', child: 'pix' }, demo.relations), /уже есть/u);
  assert.match(relationError({ parent: 'pix', child: 'spike' }, demo.relations), /в круг/u);
});

test('показывает только прямые связи между поколениями', () => {
  const shortcut = { parent: 'spike', child: 'pix' };
  assert.match(relationError(shortcut, demo.relations), /через другое поколение/u);
  assert.deepEqual(directRelations([...demo.relations, shortcut]), demo.relations);
});

test('расставляет персонажей по поколениям и строит стрелки для каждого родителя', () => {
  const tree = layoutTree(demo);
  const levels = new Map(tree.nodes.map(({ character, y }) => [character.id, y]));
  assert.equal(tree.nodes.length, demo.characters.length);
  assert.equal(tree.connectors.length, demo.relations.length);
  for (const { parent, child } of tree.connectors) {
    assert(levels.get(parent) < levels.get(child));
  }
});

test('35 уникальных портретов и семь поколений без перестановки ветвей', () => {
  const { nodes, connectors } = layoutTree(demo);
  assert.equal(new Set(nodes.map(n => n.character.portrait)).size, 35);
  assert.equal(new Set(nodes.map(n => n.character.name)).size, 35);
  const positions = new Map(nodes.map(n => [n.character.id, n]));
  const rows = Object.values(Object.groupBy(nodes, n => n.y));
  assert.deepEqual(rows.map(row => row.length), [2, 4, 9, 9, 7, 3, 1]);
  for (const row of rows.slice(1)) {
    const parents = row.flatMap(n => connectors.filter(e => e.child === n.character.id)
      .map(e => positions.get(e.parent).x));
    assert.deepEqual(parents, parents.toSorted((a, b) => a - b));
  }
});
