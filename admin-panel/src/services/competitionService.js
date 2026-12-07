import {api} from '../api'

export const getCompetitionsApi = status =>
  api('/api/competitions' + (status ? `?status=${encodeURIComponent(status)}` : ''))

export const getCompetitionByIdApi = id =>
  api(`/api/competitions/${id}`)

export const getAdminCompetitionsApi = () =>
  api('/api/admin/competitions')

export const createCompetitionApi = data =>
  api('/api/admin/competitions', {
    method: 'POST',
    body: data,
  })

export const updateCompetitionApi = (id, data) =>
  api(`/api/admin/competitions/${id}`, {
    method: 'PUT',
    body: data,
  })

export const deleteCompetitionApi = id =>
  api(`/api/admin/competitions/${id}`, {
    method: 'DELETE',
  })

export const updateCompetitionStatusApi = (id, status) =>
  api(`/api/admin/competitions/${id}/status`, {
    method: 'PATCH',
    body: {status},
  })
