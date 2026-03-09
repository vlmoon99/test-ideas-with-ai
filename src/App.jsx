import { useState, useEffect } from 'react'
import { supabase } from './supabaseClient'
import { CheckCircle2, Plus, Trash2, LogOut, LayoutList, Loader2, Sparkles } from 'lucide-react'

function App() {
  const [todos, setTodos] = useState([])
  const [task, setTask] = useState('')
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Check for active session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (user) {
      fetchTodos()
    } else {
      setTodos([])
    }
  }, [user])

  async function fetchTodos() {
    const { data, error } = await supabase
      .from('todos')
      .select('*')
      .order('inserted_at', { ascending: false })

    if (error) console.error('Error fetching todos:', error)
    else setTodos(data)
  }

  async function addTodo(e) {
    e.preventDefault()
    if (!task.trim()) return

    const { error } = await supabase
      .from('todos')
      .insert([{ task: task.trim(), user_id: user.id }])

    if (error) console.error('Error adding todo:', error)
    else {
      setTask('')
      fetchTodos()
    }
  }

  async function toggleTodo(id, is_completed) {
    const { error } = await supabase
      .from('todos')
      .update({ is_completed: !is_completed })
      .eq('id', id)

    if (error) console.error('Error updating todo:', error)
    else fetchTodos()
  }

  async function deleteTodo(id) {
    const { error } = await supabase
      .from('todos')
      .delete()
      .eq('id', id)

    if (error) console.error('Error deleting todo:', error)
    else fetchTodos()
  }

  async function handleAnonymousLogin() {
    const { error } = await supabase.auth.signInAnonymously()
    if (error) alert(error.message)
  }

  async function handleLogout() {
    await supabase.auth.signOut()
  }

  if (loading) return (
    <div className="flex items-center justify-center h-screen bg-[#F2F2F7]">
      <Loader2 className="animate-spin text-[#007AFF] w-8 h-8" />
    </div>
  )

  if (!user) {
    return (
      <div className="min-h-screen bg-[#F2F2F7] flex flex-col items-center justify-center px-6">
        <div className="w-full max-w-sm text-center">
          <div className="mb-8 flex justify-center">
            <div className="relative">
              <div className="w-24 h-24 bg-white rounded-[22px] shadow-2xl flex items-center justify-center transform transition hover:rotate-3 hover:scale-105 duration-300">
                <LayoutList className="w-12 h-12 text-[#007AFF]" strokeWidth={1.5} />
              </div>
              <div className="absolute -top-2 -right-2 bg-[#FFD60A] p-2 rounded-full shadow-lg transform rotate-12 animate-bounce-slow">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
            </div>
          </div>
          <h1 className="text-4xl font-extrabold text-[#1C1C1E] tracking-tight mb-2">Todo App</h1>
          <p className="text-[#8E8E93] text-lg mb-12 font-medium">Organize your life, beautifully.</p>
          <button
            onClick={handleAnonymousLogin}
            className="w-full bg-[#007AFF] hover:bg-[#0071E3] text-white font-semibold py-4 rounded-2xl shadow-xl transition-all duration-300 active:scale-[0.97] text-lg flex items-center justify-center gap-2 group"
          >
            Continue
            <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform duration-300" />
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#F2F2F7] py-12 px-4 selection:bg-[#007AFF]/20">
      <div className="max-w-2xl mx-auto">
        <header className="flex justify-between items-end mb-10 px-2">
          <div>
            <h2 className="text-sm font-bold text-[#007AFF] uppercase tracking-widest mb-1">My Tasks</h2>
            <h1 className="text-4xl font-extrabold text-[#1C1C1E] tracking-tight">Today</h1>
          </div>
          <button
            onClick={handleLogout}
            className="text-[#007AFF] font-semibold hover:text-[#0071E3] transition-colors p-2 flex items-center gap-1.5 rounded-xl hover:bg-[#007AFF]/5"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </header>

        <main className="space-y-6">
          <form onSubmit={addTodo} className="relative group">
            <input
              type="text"
              placeholder="Add a new task..."
              value={task}
              onChange={(e) => setTask(e.target.value)}
              className="w-full bg-white border-none rounded-2xl px-6 py-5 pr-16 shadow-sm text-lg text-[#1C1C1E] placeholder-[#AEAEB2] focus:ring-2 focus:ring-[#007AFF]/40 transition-all duration-300"
            />
            <button
              type="submit"
              disabled={!task.trim()}
              className="absolute right-3 top-1/2 -translate-y-1/2 bg-[#007AFF] disabled:bg-[#C7C7CC] text-white p-3 rounded-xl shadow-lg transition-all duration-300 hover:scale-105 active:scale-95 flex items-center justify-center"
            >
              <Plus className="w-6 h-6" strokeWidth={2.5} />
            </button>
          </form>

          <div className="bg-white/80 backdrop-blur-xl rounded-[28px] shadow-sm overflow-hidden border border-white/40">
            {todos.length > 0 ? (
              <ul className="divide-y divide-[#F2F2F7]">
                {todos.map((todo) => (
                  <li
                    key={todo.id}
                    className="flex items-center gap-4 p-5 hover:bg-[#F9F9FB] transition-colors group"
                  >
                    <button
                      onClick={() => toggleTodo(todo.id, todo.is_completed)}
                      className={`flex-shrink-0 w-7 h-7 rounded-full border-2 transition-all duration-300 flex items-center justify-center ${
                        todo.is_completed
                          ? 'bg-[#34C759] border-[#34C759] shadow-inner'
                          : 'border-[#D1D1D6] hover:border-[#007AFF] bg-white'
                      }`}
                    >
                      {todo.is_completed && (
                        <CheckCircle2 className="w-4 h-4 text-white" strokeWidth={3} />
                      )}
                    </button>
                    <span
                      className={`flex-1 text-lg transition-all duration-300 font-medium ${
                        todo.is_completed ? 'text-[#8E8E93] line-through decoration-[#8E8E93]/50' : 'text-[#1C1C1E]'
                      }`}
                    >
                      {todo.task}
                    </span>
                    <button
                      onClick={() => deleteTodo(todo.id)}
                      className="opacity-0 group-hover:opacity-100 p-2.5 text-[#FF3B30] hover:bg-[#FF3B30]/10 rounded-xl transition-all duration-200"
                    >
                      <Trash2 className="w-5 h-5" strokeWidth={2} />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="py-24 text-center">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-[#F2F2F7] rounded-full mb-6">
                  <LayoutList className="w-10 h-10 text-[#AEAEB2]" strokeWidth={1.5} />
                </div>
                <p className="text-[#8E8E93] font-semibold text-lg">No tasks yet</p>
                <p className="text-[#AEAEB2] mt-1">Ready to be productive?</p>
              </div>
            )}
          </div>
        </main>

        <footer className="mt-12 text-center pb-8">
          <p className="text-[#AEAEB2] text-xs font-semibold tracking-widest uppercase">
            Logged in as {user.is_anonymous ? 'Guest User' : user.email}
          </p>
        </footer>
      </div>
    </div>
  )
}

export default App
