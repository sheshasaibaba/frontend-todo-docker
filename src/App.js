import { useState, useEffect } from 'react';

function App() {
  const [todos, setTodos] = useState([]);
  const [newTodo, setNewTodo] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Fetch todos from the backend
  useEffect(() => {
    const fetchTodos = async () => {
      try {
        setLoading(true);
        const response = await fetch('http://localhost:5000/todos');
        if (!response.ok) {
          throw new Error('Failed to fetch todos');
        }
        const data = await response.json();
        // Convert MongoDB _id to id for frontend consistency
        const formattedData = data.map(todo => ({
          id: todo._id,
          text: todo.text,
          completed: todo.completed,
          createdAt: todo.createdAt
        }));
        setTodos(formattedData);
        setError('');
      } catch (error) {
        console.error('Error fetching todos:', error);
        setError('Failed to load todos. Please check if the server is running.');
      } finally {
        setLoading(false);
      }
    };

    fetchTodos();
  }, []);

  // Add a new todo
  const addTodo = async () => {
    if (newTodo.trim() === '') return;

    try {
      const response = await fetch('http://localhost:5000/todos', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text: newTodo, completed: false }),
      });

      if (!response.ok) {
        throw new Error('Failed to add todo');
      }

      const addedTodo = await response.json();
      // Convert MongoDB _id to id for frontend consistency
      const formattedTodo = {
        id: addedTodo._id,
        text: addedTodo.text,
        completed: addedTodo.completed,
        createdAt: addedTodo.createdAt
      };
      setTodos([...todos, formattedTodo]);
      setNewTodo('');
      setError('');
    } catch (error) {
      console.error('Error adding todo:', error);
      setError('Failed to add todo. Please try again.');
    }
  };

  // Toggle todo completion status
  const toggleTodo = async (id) => {
    try {
      const todoToUpdate = todos.find(todo => todo.id === id);
      const response = await fetch(`http://localhost:5000/todos/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          completed: !todoToUpdate.completed 
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to update todo');
      }

      const updatedTodo = await response.json();
      // Convert MongoDB _id to id for frontend consistency
      const formattedTodo = {
        id: updatedTodo._id,
        text: updatedTodo.text,
        completed: updatedTodo.completed,
        createdAt: updatedTodo.createdAt
      };
      setTodos(todos.map(todo => todo.id === id ? formattedTodo : todo));
      setError('');
    } catch (error) {
      console.error('Error updating todo:', error);
      setError('Failed to update todo. Please try again.');
    }
  };

  // Delete a todo
  const deleteTodo = async (id) => {
    try {
      const response = await fetch(`http://localhost:5000/todos/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete todo');
      }

      setTodos(todos.filter(todo => todo.id !== id));
      setError('');
    } catch (error) {
      console.error('Error deleting todo:', error);
      setError('Failed to delete todo. Please try again.');
    }
  };

  // Clear all completed todos
  const clearCompleted = async () => {
    try {
      // Get all completed todos
      const completedTodos = todos.filter(todo => todo.completed);
      
      // Delete each completed todo
      for (const todo of completedTodos) {
        const response = await fetch(`http://localhost:5000/todos/${todo.id}`, {
          method: 'DELETE',
        });

        if (!response.ok) {
          throw new Error('Failed to delete todo');
        }
      }

      // Update the UI by removing completed todos
      setTodos(todos.filter(todo => !todo.completed));
      setError('');
    } catch (error) {
      console.error('Error clearing completed todos:', error);
      setError('Failed to clear completed todos. Please try again.');
    }
  };

  // Filter todos based on status
  const [filter, setFilter] = useState('all');
  const filteredTodos = todos.filter(todo => {
    if (filter === 'active') return !todo.completed;
    if (filter === 'completed') return todo.completed;
    return true;
  });

  // Count remaining active todos
  const activeTodosCount = todos.filter(todo => !todo.completed).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md mx-auto bg-white rounded-xl shadow-md overflow-hidden md:max-w-2xl">
        <div className="p-8">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-indigo-600 mb-2">To-Do List</h1>
            <p className="text-gray-500 mb-6">Organize your tasks efficiently</p>
          </div>

          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
              {error}
            </div>
          )}

          <div className="flex mb-6">
            <input
              type="text"
              value={newTodo}
              onChange={(e) => setNewTodo(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addTodo()}
              placeholder="What needs to be done?"
              className="flex-grow px-4 py-2 border border-gray-300 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
            <button 
              onClick={addTodo}
              className="bg-indigo-500 hover:bg-indigo-600 text-white px-4 py-2 rounded-r-lg transition duration-200"
            >
              Add
            </button>
          </div>

          {/* Filter buttons */}
          <div className="flex justify-center mb-4">
            <button
              onClick={() => setFilter('all')}
              className={`px-3 py-1 mx-1 rounded ${filter === 'all' ? 'bg-indigo-500 text-white' : 'bg-gray-200 text-gray-700'}`}
            >
              All
            </button>
            <button
              onClick={() => setFilter('active')}
              className={`px-3 py-1 mx-1 rounded ${filter === 'active' ? 'bg-indigo-500 text-white' : 'bg-gray-200 text-gray-700'}`}
            >
              Active
            </button>
            <button
              onClick={() => setFilter('completed')}
              className={`px-3 py-1 mx-1 rounded ${filter === 'completed' ? 'bg-indigo-500 text-white' : 'bg-gray-200 text-gray-700'}`}
            >
              Completed
            </button>
          </div>

          {loading ? (
            <div className="flex justify-center items-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500"></div>
            </div>
          ) : (
            <>
              <ul className="divide-y divide-gray-200">
                {filteredTodos.length === 0 ? (
                  <li className="py-4 text-center text-gray-500">
                    {filter === 'completed' 
                      ? 'No completed tasks yet' 
                      : filter === 'active' 
                        ? 'No active tasks' 
                        : 'No tasks yet. Add a task to get started!'}
                  </li>
                ) : (
                  filteredTodos.map((todo) => (
                    <li key={todo.id} className="py-4 flex items-center justify-between">
                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          checked={todo.completed}
                          onChange={() => toggleTodo(todo.id)}
                          className="h-5 w-5 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                        />
                        <span
                          className={`ml-3 text-gray-700 ${todo.completed ? 'line-through text-gray-400' : ''}`}
                        >
                          {todo.text}
                        </span>
                      </div>
                      <button
                        onClick={() => deleteTodo(todo.id)}
                        className="text-red-500 hover:text-red-700 transition duration-200"
                        title="Delete todo"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </li>
                  ))
                )}
              </ul>

              {todos.length > 0 && (
                <div className="mt-6 flex justify-between items-center text-sm text-gray-500">
                  <span>{activeTodosCount} item{activeTodosCount !== 1 ? 's' : ''} left</span>
                  
                  {todos.some(todo => todo.completed) && (
                    <button
                      onClick={clearCompleted}
                      className="text-indigo-600 hover:text-indigo-800 transition duration-200"
                    >
                      Clear completed
                    </button>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;