import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

// Loads the department list from the database (sorted by name).
export function useDepartments() {
  const [departments, setDepartments] = useState([])
  const [error, setError] = useState(null)

  useEffect(() => {
    supabase
      .from('departments')
      .select('id, name')
      .order('name')
      .then(({ data, error }) => {
        if (error) setError(error.message)
        else setDepartments(data)
      })
  }, [])

  return { departments, error }
}
