//src/data/store.js
// Store global simple (optionnel, pour l'instant tout est dans App.jsx)
export const Store = {
  user: null,
  tasks: [],
  
  setUser(user) {
    this.user = user;
  },
  
  setTasks(tasks) {
    this.tasks = tasks;
  },
  
  addTask(task) {
    this.tasks.push(task);
  },
  
  updateTask(id, updatedTask) {
    const index = this.tasks.findIndex(t => t.id === id);
    if (index !== -1) {
      this.tasks[index] = { ...this.tasks[index], ...updatedTask };
    }
  },
  
  removeTask(id) {
    this.tasks = this.tasks.filter(t => t.id !== id);
  }
};