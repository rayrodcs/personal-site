import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { currentProject, projectIds, projects, projectUrl, rooms, workshop } from '../src/data/neighborhood.ts'
import { currentChapter, tours } from '../src/data/chapters.ts'
import { brief } from '../src/exhibits/courier.ts'

test('all projects and rooms have stable Work URLs and chapters stay inside their room', () => {
  assert.deepEqual([...projectIds].sort(), Object.keys(projects).sort())
  for (const id of [...projectIds, workshop]) {
    assert.equal(currentProject(projectUrl(id)), id)
    if (id !== 'neighborhood') assert.ok(rooms[id])
    for (const chapter of tours[id]?.pages ?? []) {
      const hash = projectUrl(id) + '?chapter=' + chapter
      assert.equal(currentProject(hash), id)
      assert.equal(currentChapter(id, hash), chapter)
    }
    assert.equal(currentChapter(id, projectUrl(id)), undefined)
  }
  assert.equal(currentProject('#work/unknown'), undefined)
  assert.equal(currentChapter('software-distribution', '#work/software-distribution?chapter=throw'), undefined)
  assert.equal(currentChapter('neighborhood', '#work/neighborhood?chapter=frames'), undefined)
})

test('courier suggestions stay within both controls and always allow the return trip', () => {
  for (let distance = 1; distance <= 4; distance++) {
    for (let battery = 2; battery <= 9; battery++) {
      const { suggestion, reachable, required } = brief({ distance, battery })
      assert.equal(required, distance * 2)
      assert.equal(reachable, battery >= distance * 2)
      assert.ok(suggestion.distance >= 1 && suggestion.distance <= 4)
      assert.ok(suggestion.battery >= 2 && suggestion.battery <= 9)
      assert.ok(brief(suggestion).reachable)
      if (!reachable) assert.equal(suggestion.battery, battery)
    }
  }
})

test('the public exhibit folder contains only prepared media and descriptive sidecars', () => {
  const dir = new URL('../public/exhibits/', import.meta.url)
  for (const file of readdirSync(dir)) {
    assert.match(file, /^[a-z0-9-]+\.(webp(\.json)?|mp4)$/)
    if (file.endsWith('.webp')) {
      const meta = JSON.parse(readFileSync(new URL(file + '.json', dir)))
      assert.ok(meta.prompt)
    }
    if (file.endsWith('.mp4')) assert.ok(['selection.mp4', 'carousel.mp4'].includes(file))
  }
  for (const product of ['standard','xl','arrowz','axes']) {
    for (const state of ['before','after']) assert.ok(existsSync(new URL(product + '-' + state + '.webp',dir)))
  }
})
