import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getBrandIcon } from '../src/lib/brand-icons.ts';
import { projects } from '../src/data/resume.ts';
import { renderBrandIcon, renderProjectCard } from './render.ts';
import type { Project } from '../src/data/types.ts';

const byId = (id: string) => {
  const project = projects.find((item) => item.id === id);
  assert.ok(project, `missing project ${id}`);
  return project;
};

test('project visuals follow the project when cards are reordered', () => {
  const semestra = renderProjectCard(byId('semestra-next'), 'en', 0);
  const jsh = renderProjectCard(byId('jsh'), 'en', 1);

  assert.match(semestra, /Semestra-Next/);
  assert.match(semestra, /class="screenshot-window"/);
  assert.match(semestra, /semestra-next-grades-en\.webp/);
  assert.doesNotMatch(semestra, /terminal-window/);
  assert.match(jsh, /class="project-visual terminal-visual"/);
  assert.match(jsh, /class="terminal-window"/);
  assert.match(jsh, /02 \/ SYSTEMS/);
});

test('repo-less Reversi cards do not create null or empty links', () => {
  const html = renderProjectCard(byId('reversi'), 'en', 2);

  assert.match(html, /Reversi AI/);
  assert.doesNotMatch(html, /href=/);
  assert.doesNotMatch(html, /\/null/);
});

test('FPGA Maze Runner is listed without a source link', () => {
  const maze = byId('fpga-maze-runner');
  assert.equal(maze.openSource, false);
  assert.equal(maze.repository, undefined);
  for (const lang of ['en', 'zh'] as const) {
    const html = renderProjectCard(maze, lang, 1);
    assert.match(html, /FPGA Maze Runner/);
    assert.doesNotMatch(html, /href=/);
  }
});

test('the projects section lists Semestra-Next instead of the original Semestra', () => {
  const ids = projects.map((project) => project.id);
  assert.ok(ids.includes('semestra-next'));
  assert.ok(!ids.includes('semestra'));
  const next = projects.find((project) => project.id === 'semestra-next');
  assert.deepEqual(next?.repository, {
    owner: 'jinyuanZhou-Leo',
    name: 'Semestra-Next',
  });
});

test('projects without bespoke artwork fall back to their brand mark', () => {
  const html = renderProjectCard(byId('ischedule'), 'en', 3);

  assert.match(html, /class="project-visual monogram-visual"/);
  assert.match(html, /data-brand="Python"/);
});

test('generic repo-less projects remain semantic text content', () => {
  const generic: Project = {
    ...byId('semestra-next'),
    id: 'course-notes',
    name: 'Course Notes',
    repository: undefined,
  };
  const html = renderProjectCard(generic, 'zh', 4);

  assert.match(html, /<h3>Course Notes<\/h3>/);
  assert.match(html, /全栈应用/);
  assert.doesNotMatch(html, /<a\b/);
});

test('external repository links use the repository owner and name', () => {
  const external: Project = {
    ...byId('semestra-next'),
    id: 'external-project',
    name: 'External Project',
    repository: { owner: 'other-owner', name: 'other-repo' },
  };
  const html = renderProjectCard(external, 'en', 0);

  assert.match(html, /href="https:\/\/github\.com\/other-owner\/other-repo"/);
  assert.doesNotMatch(html, /jinyuanZhou-Leo/);
});

test('project copy renders in both supported locales', () => {
  const zh = renderProjectCard(byId('jsh'), 'zh', 0);
  const en = renderProjectCard(byId('jsh'), 'en', 0);

  assert.match(zh, /系统开发/);
  assert.match(zh, /纯 Rust 编写的 Unix Shell Demo/);
  assert.match(en, /SYSTEMS/);
  assert.match(en, /Unix Shell Demo written purely in Rust/);
});

test('React brand icons render the same path and viewBox resolved for Astro', () => {
  for (const [name, size] of [
    ['GitHub', 23],
    ['Rust', 13],
  ] as const) {
    const icon = getBrandIcon(name);
    assert.ok(icon);

    const html = renderBrandIcon(name, size);
    assert.match(html, new RegExp(`data-brand="${name}"`));
    assert.match(html, new RegExp(`width="${size}" height="${size}"`));
    assert.ok(html.includes(`viewBox="${icon.viewBox}"`));
    assert.ok(html.includes(`d="${icon.paths[0]}"`));
  }

  assert.equal(renderBrandIcon('Unknown'), '');
});
