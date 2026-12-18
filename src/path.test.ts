import { describe, expect, test } from 'vitest'
import { parsePath, stringifyPath } from './path'

describe('path', () => {
  test('stringifyPath', () => {
    expect(stringifyPath([])).toEqual('')
    expect(stringifyPath([''])).toEqual('[""]')
    expect(stringifyPath(['name'])).toEqual('name')
    expect(stringifyPath(['address', 'location', 0])).toEqual('address.location[0]')
    expect(stringifyPath([0, 'name'])).toEqual('[0].name')
    expect(stringifyPath(['prop.with.dot'])).toEqual('["prop.with.dot"]')
    expect(stringifyPath(['prop with space'])).toEqual('prop with space')
    expect(stringifyPath(['prop with \'"]['])).toEqual('["prop with \'\\"]["]')
    expect(stringifyPath(['prop with ."'])).toEqual('["prop with .\\""]')
    expect(stringifyPath(['prop with "'])).toEqual('prop with "')
  })

  test('should distinguish digit-only keys from array indices', () => {
    expect(stringifyPath(['a', '01'])).toEqual('a["01"]')
    for (const key of ['0', '01', ' 12 ', '5000000000']) {
      const path = [key, 'items', 0, key]
      expect(parsePath(stringifyPath(path))).toEqual(path)
    }
  })

  test('parsePath', () => {
    expect(parsePath('')).toEqual([])
    expect(parsePath('[""]')).toEqual([''])
    expect(parsePath('name')).toEqual(['name'])
    expect(parsePath('address.location[0]')).toEqual(['address', 'location', 0])
    expect(parsePath('[0].name')).toEqual([0, 'name'])
    expect(parsePath('0.name')).toEqual([0, 'name'])
    expect(parsePath('address.location.1')).toEqual(['address', 'location', 1])
    expect(parsePath('users.2.name')).toEqual(['users', 2, 'name'])
    expect(parsePath('[90].name')).toEqual([90, 'name'])
    expect(parsePath('["90"].name')).toEqual(['90', 'name'])
    expect(parsePath('["prop.with.dot"]')).toEqual(['prop.with.dot'])
    expect(parsePath('["prop with space"]')).toEqual(['prop with space'])
    expect(parsePath('["prop with \'\\"]["]')).toEqual(['prop with \'"]['])
    expect(parsePath('["prop with \\""]')).toEqual(['prop with "'])
    expect(parsePath('\\"')).toEqual(['\\"']) // we only unescape when inside a string

    // The following is a bit odd.
    // We allow it because (a) we want a forgiving parser
    // and (b) we want to keep parsePath as small as possible (number of bytes)
    expect(parsePath('[hello]')).toEqual(['hello'])
    expect(parsePath('[123a]')).toEqual(['123a'])
    expect(parsePath('[  123 ]')).toEqual([123])
  })

  test('throw an error when parsing an invalid path', () => {
    expect(() => parsePath('[12')).toThrow('Invalid JSON path: ] expected at position 3')
    expect(() => parsePath('["hello')).toThrow('Invalid JSON path: " expected at position 7')
  })
})
