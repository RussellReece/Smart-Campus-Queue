import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { ROLE_NAVIGATION } from '../../constants/navigation.js'

describe('navigation.js role menu configuration', () => {
  it('8. navigation.js: Student dan Lecturer masing-masing 4 item; Admin 7 item (3 di bottom-nav) dan tidak ada duplikasi daftar menu di layout', () => {
    expect(ROLE_NAVIGATION.student.menus).toHaveLength(4)
    expect(ROLE_NAVIGATION.student.menus.filter((m) => m.inBottomNav)).toHaveLength(4)
    expect(ROLE_NAVIGATION.student.sheetTrigger).toBe('topbar-burger')

    expect(ROLE_NAVIGATION.lecturer.menus).toHaveLength(4)
    expect(ROLE_NAVIGATION.lecturer.menus.filter((m) => m.inBottomNav)).toHaveLength(4)
    expect(ROLE_NAVIGATION.lecturer.sheetTrigger).toBe('topbar-burger')

    expect(ROLE_NAVIGATION.admin.menus).toHaveLength(7)
    expect(ROLE_NAVIGATION.admin.menus.filter((m) => m.inBottomNav)).toHaveLength(3)
    expect(ROLE_NAVIGATION.admin.sheetTrigger).toBe('bottom-more')

    for (const layoutFile of ['StudentLayout.jsx', 'LecturerLayout.jsx', 'AdminLayout.jsx']) {
      const content = fs.readFileSync(path.join('src/layouts', layoutFile), 'utf8')
      expect(content).toContain('ROLE_NAVIGATION')
      expect(content).not.toContain('const menus = [')
    }
  })
})
