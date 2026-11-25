import { API_MODE } from '../api.js'
import demoAdapter from './demo.js'
import httpAdapter from './http.js'

export function getAdapter() {
  return API_MODE === 'api' ? httpAdapter : demoAdapter
}

export default getAdapter()
