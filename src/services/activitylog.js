import axios from 'axios'

export const logActivity = async ({ user, action }) => {
  try {
    await axios.post('http://localhost:1337/api/activity-logs', {
      data: {
        user,
        action
      }
    })
  } catch (error) {
    console.error('Failed to log activity', error)
  }
}

import { logActivity } from '@/services/activityLog'

await logActivity('Admin', 'Updated report record')
