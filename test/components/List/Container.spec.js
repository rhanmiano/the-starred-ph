import Popover from 'vue-js-popover'

import { createLocalVue } from '@vue/test-utils'
import Vuex from 'vuex'
import { createTestWrapper } from '../../factory'
import { initWindow } from '../../store/mock.window'
import { getRepos } from '../../mocks.data'
import { colors as customColors } from '../../../config'
import { resourceType } from '@/helpers/constants'
import Container from '@/components/List/Container'
import ListItem from '@/components/List/Item'
import ListItemDimmer from '@/components/List/ItemDimmer'
import ListProfile from '@/components/List/Profile'
import Dimmer from '@/components/Dimmer'

const localVue = createLocalVue()
localVue.use(Popover)
localVue.use(Vuex)

const { mockWindow } = initWindow(768, 1000)
const options = {
  localVue,
  mocks: {
    $store: {
      state: {
        window: mockWindow,
      },
      getters: {
        github: {
          loading: () => false,
        },
      },
    },
  },
  stubs: {
    ListItem,
    ListItemDimmer,
    Dimmer,
    ListProfile,
  },
}

describe('Container', () => {
  let actions
  let store

  beforeEach(() => {
    localStorage.clear()
    actions = {
      ...actions,
      getCollectedRepos: jest.fn(),
      setTopRepos: jest.fn(),
    }

    const github = {
      namespaced: true,
      actions,
      getters: {
        loading: () => false,
        type: () => resourceType.USER,
      },
    }

    const window = {
      namespaced: true,
      state: {
        window: mockWindow,
      },
    }

    const colors = {
      namespaced: true,
      state: {
        colors: {
          colors: customColors,
        },
      },
    }

    store = new Vuex.Store({
      modules: {
        github,
        window,
        colors,
      },
    })
  })

  test('is a Vue instance', () => {
    const wrapper = createTestWrapper(Container, { ...options, store })
    expect(wrapper.vm).toBeTruthy()
  })

  it('renders ItemDimmer if repos length is zero', () => {
    const wrapper = createTestWrapper(Container, {
      ...options,
      propsData: {
        repos: [],
      },
      store,
    })

    const itemDimmer = wrapper.findAllComponents(ListItemDimmer)
    expect(itemDimmer).toHaveLength(10)
  })

  it('renders ListItem if repos length is greater than zero', () => {
    const size = 10
    const repos = getRepos(size)
    const wrapper = createTestWrapper(Container, {
      ...options,
      propsData: {
        repos,
      },
      store,
    })

    const listItem = wrapper.findAllComponents(ListItem)
    expect(listItem).toHaveLength(size)
  })

  it('renders list and grid view toggles with list view active by default', () => {
    const repos = getRepos(3)
    const wrapper = createTestWrapper(Container, {
      ...options,
      propsData: {
        repos,
      },
      store,
    })

    const listBtn = wrapper.find('.ui-card-view-type .--list-view')
    const gridBtn = wrapper.find('.ui-card-view-type .--grid-view')

    expect(listBtn.exists()).toBe(true)
    expect(gridBtn.exists()).toBe(true)
    expect(listBtn.classes()).toContain('-active')
    expect(gridBtn.classes()).not.toContain('-active')
    expect(wrapper.find('.ui-card--list-view').exists()).toBe(true)
    expect(wrapper.find('.ui-card--grid-view').exists()).toBe(false)
  })

  it('switches to grid view when grid toggle is clicked and saves preference', async () => {
    const repos = getRepos(3)
    const wrapper = createTestWrapper(Container, {
      ...options,
      propsData: {
        repos,
      },
      store,
    })

    const gridBtn = wrapper.find('.ui-card-view-type .--grid-view')
    await gridBtn.trigger('click')

    expect(wrapper.vm.viewType).toBe(false)
    expect(gridBtn.classes()).toContain('-active')
    expect(
      wrapper.find('.ui-card-view-type .--list-view').classes()
    ).not.toContain('-active')
    expect(wrapper.find('.ui-card--grid-view').exists()).toBe(true)
    expect(wrapper.find('.ui-card--list-view').exists()).toBe(false)
    expect(localStorage.getItem('tph-view-type')).toBe('grid')
  })

  it('switches back to list view when list toggle is clicked and updates preference', async () => {
    localStorage.setItem('tph-view-type', 'grid')
    const repos = getRepos(3)
    const wrapper = createTestWrapper(Container, {
      ...options,
      propsData: {
        repos,
      },
      store,
    })

    const listBtn = wrapper.find('.ui-card-view-type .--list-view')
    await listBtn.trigger('click')

    expect(wrapper.vm.viewType).toBe(true)
    expect(listBtn.classes()).toContain('-active')
    expect(
      wrapper.find('.ui-card-view-type .--grid-view').classes()
    ).not.toContain('-active')
    expect(wrapper.find('.ui-card--list-view').exists()).toBe(true)
    expect(wrapper.find('.ui-card--grid-view').exists()).toBe(false)
    expect(localStorage.getItem('tph-view-type')).toBe('list')
  })

  it('restores saved grid view preference from localStorage on mount', () => {
    localStorage.setItem('tph-view-type', 'grid')
    const repos = getRepos(3)
    const wrapper = createTestWrapper(Container, {
      ...options,
      propsData: {
        repos,
      },
      store,
    })

    expect(wrapper.vm.viewType).toBe(false)
    expect(wrapper.find('.ui-card-view-type .--grid-view').classes()).toContain(
      '-active'
    )
    expect(wrapper.find('.ui-card--grid-view').exists()).toBe(true)
  })

  it('falls back to list view when localStorage has an invalid value', () => {
    localStorage.setItem('tph-view-type', 'invalid')
    const repos = getRepos(3)
    const wrapper = createTestWrapper(Container, {
      ...options,
      propsData: {
        repos,
      },
      store,
    })

    expect(wrapper.vm.viewType).toBe(true)
    expect(wrapper.find('.ui-card-view-type .--list-view').classes()).toContain(
      '-active'
    )
    expect(wrapper.find('.ui-card--list-view').exists()).toBe(true)
  })
})
